import ast
import base64
import builtins
import importlib.util
import io
import json
import math
import sys
import traceback
import warnings

FILE_NAME = "main.py"
MAX_ITEMS = 4000

warnings.filterwarnings("ignore", message=".*non-interactive.*")

BINARY = {
    ast.Add: lambda a, b: a + b,
    ast.Sub: lambda a, b: a - b,
    ast.Mult: lambda a, b: a * b,
    ast.Div: lambda a, b: a / b,
}


def _literal(node, known):
    if isinstance(node, ast.Constant):
        return node.value
    if isinstance(node, ast.Name) and node.id in known:
        return known[node.id]
    if isinstance(node, (ast.List, ast.Tuple)):
        return [_literal(item, known) for item in node.elts]
    if isinstance(node, ast.UnaryOp) and isinstance(node.op, ast.USub):
        return -_number(node.operand, known)
    if isinstance(node, ast.BinOp) and type(node.op) in BINARY:
        left, right = _number(node.left, known), _number(node.right, known)
        return BINARY[type(node.op)](left, right)
    if isinstance(node, ast.Call) and len(node.args) == 1 and _dotted(node.func).endswith(
        (".array", ".tensor")
    ):
        return _literal(node.args[0], known)
    raise ValueError("not a literal")


def _number(node, known):
    value = _literal(node, known)
    if isinstance(value, bool) or not isinstance(value, (int, float)) or abs(value) > 1e12:
        raise ValueError("not a number")
    return value


def _try_literal(node, known):
    try:
        return _literal(node, known)
    except (ValueError, ZeroDivisionError, TypeError, OverflowError, RecursionError):
        return None


def _dotted(node):
    parts = []
    while isinstance(node, ast.Attribute):
        parts.append(node.attr)
        node = node.value
    parts.append(node.id if isinstance(node, ast.Name) else "")
    return ".".join(reversed(parts))


def _bound_names(tree):
    names = set(dir(builtins)) | {"__name__", "__file__"}
    for node in ast.walk(tree):
        if isinstance(node, ast.Name) and not isinstance(node.ctx, ast.Load):
            names.add(node.id)
        elif isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            names.add(node.name)
        elif isinstance(node, ast.arg):
            names.add(node.arg)
        elif isinstance(node, (ast.Import, ast.ImportFrom)):
            names.update((a.asname or a.name).split(".")[0] for a in node.names)
        elif isinstance(node, ast.ExceptHandler) and node.name:
            names.add(node.name)
        elif isinstance(node, (ast.MatchAs, ast.MatchStar)) and node.name:
            names.add(node.name)
    return names


def _imports(tree):
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                yield node.lineno, alias.name.split(".")[0]
        elif isinstance(node, ast.ImportFrom) and node.module and not node.level:
            yield node.lineno, node.module.split(".")[0]


def _module_exists(name, bundled):
    if name in bundled or name in sys.modules:
        return True
    try:
        return importlib.util.find_spec(name) is not None
    except (ImportError, ValueError):
        return False


def _find_problems(tree, bundled):
    problems = []
    names = _bound_names(tree)
    star = any(
        isinstance(node, ast.ImportFrom) and any(a.name == "*" for a in node.names)
        for node in ast.walk(tree)
    )
    for node in ast.walk(tree):
        if not isinstance(node, ast.Name) or not isinstance(node.ctx, ast.Load):
            continue
        if node.id == "___":
            problems.append({"line": node.lineno, "code": "blank", "detail": ""})
        elif node.id not in names and not star:
            problems.append({"line": node.lineno, "code": "undefined", "detail": node.id})
    for line, name in _imports(tree):
        if not _module_exists(name, bundled):
            problems.append({"line": line, "code": "module", "detail": name})
    unique = {(item["line"], item["code"], item["detail"]): item for item in problems}
    return sorted(unique.values(), key=lambda item: item["line"])


def analyze(source, bundled_json):
    bundled = set(json.loads(bundled_json))
    try:
        tree = ast.parse(source, FILE_NAME)
    except (SyntaxError, ValueError, RecursionError, MemoryError) as error:
        line = getattr(error, "lineno", None) or 1
        kind = "indent" if isinstance(error, IndentationError) else "syntax"
        detail = getattr(error, "msg", None) or type(error).__name__
        return _dump({"valid": False, "problems": [{"line": line, "code": kind, "detail": detail}]})
    known = {}
    for node in tree.body:
        if isinstance(node, ast.Assign) and len(node.targets) == 1:
            target = node.targets[0]
            if isinstance(target, ast.Name):
                value = _try_literal(node.value, known)
                known.pop(target.id, None)
                if value is not None:
                    known[target.id] = value
    calls = []
    for node in ast.walk(tree):
        if isinstance(node, ast.Call):
            calls.append(
                {
                    "name": _dotted(node.func),
                    "line": node.lineno,
                    "column": node.col_offset,
                    "args": [_try_literal(arg, known) for arg in node.args],
                    "kwargs": {
                        k.arg: _try_literal(k.value, known) for k in node.keywords if k.arg
                    },
                }
            )
    calls.sort(key=lambda call: (call["line"], call["column"]))
    return _dump(
        {
            "valid": True,
            "problems": _find_problems(tree, bundled),
            "calls": calls,
            "values": known,
        }
    )


def _plain(value, depth=0):
    if depth > 6:
        return None
    if value is None or isinstance(value, (bool, str)):
        return value[:400] if isinstance(value, str) else value
    if isinstance(value, int):
        return value if abs(value) < 2**53 else float(value)
    if isinstance(value, float):
        return value if math.isfinite(value) else None
    if hasattr(value, "detach"):
        value = value.detach().numpy()
    if hasattr(value, "tolist"):
        return _plain(value.tolist(), depth + 1)
    if isinstance(value, dict):
        return {str(k): _plain(v, depth + 1) for k, v in list(value.items())[:MAX_ITEMS]}
    if isinstance(value, (list, tuple, set)):
        return [_plain(item, depth + 1) for item in list(value)[:MAX_ITEMS]]
    return str(value)[:400]


def _dump(value):
    return json.dumps(_plain(value), allow_nan=False)


def _explain(error):
    frames = traceback.extract_tb(error.__traceback__)
    lines = [frame.lineno for frame in frames if frame.filename == FILE_NAME]
    line = getattr(error, "lineno", None) if isinstance(error, SyntaxError) else None
    line = line or (lines[-1] if lines else None)
    source_line = ["Traceback (most recent call last):"]
    if line:
        source_line.append(f'  File "{FILE_NAME}", line {line}')
    message = f"{type(error).__name__}: {error}"
    return {
        "type": type(error).__name__,
        "message": str(error)[:600],
        "line": line,
        "text": "\n".join([*source_line, message[:1200]]),
    }


def _figure():
    if "matplotlib.pyplot" not in sys.modules:
        return None
    plot = sys.modules["matplotlib.pyplot"]
    if not plot.get_fignums():
        return None
    buffer = io.BytesIO()
    plot.gcf().savefig(buffer, format="png", dpi=110)
    plot.close("all")
    return base64.b64encode(buffer.getvalue()).decode()


def _passes(expression, scope):
    try:
        return bool(eval(compile(expression, "check", "eval"), scope))
    except Exception:
        return False


def _probe(source, scope):
    try:
        exec(compile(source, "probe", "exec"), scope)
        return scope.get("viz")
    except Exception as error:
        return {"probe_error": f"{type(error).__name__}: {error}"}


def _seed():
    if "torch" in sys.modules:
        sys.modules["torch"].manual_seed(0)
    if "numpy" in sys.modules:
        sys.modules["numpy"].random.seed(0)


def execute(source, probe, checks_json):
    import random

    random.seed(0)
    _seed()
    scope = {"__name__": "__main__", "__file__": FILE_NAME}
    try:
        exec(compile(source, FILE_NAME, "exec"), scope)
    except BaseException as error:
        return _dump({"ok": False, "error": _explain(error)})
    finally:
        sys.stdout.flush()
    result = {"ok": True, "checks": [], "viz": None}
    result["checks"] = [
        _passes(expression, dict(scope, _source=source)) for expression in json.loads(checks_json)
    ]
    if probe:
        result["viz"] = _probe(probe, dict(scope))
    image = _figure()
    text = _dump(result)
    if image:
        text = text[:-1] + ', "figure": ' + json.dumps(image) + "}"
    return text
