import importlib.util
import sys
from pathlib import Path

import numpy as np
import torch as real

ROOT = Path(__file__).resolve().parent.parent
PACKAGE = ROOT / "python" / "torch"


def load_mini():
    spec = importlib.util.spec_from_file_location(
        "minitorch", PACKAGE / "__init__.py", submodule_search_locations=[str(PACKAGE)]
    )
    module = importlib.util.module_from_spec(spec)
    sys.modules["minitorch"] = module
    spec.loader.exec_module(module)
    return module


mini = load_mini()
rng = np.random.default_rng(7)
A = rng.normal(size=(4, 3)).astype(np.float32)
B = rng.normal(size=(3, 5)).astype(np.float32)
P = np.abs(A) + 0.5
IMAGE = rng.normal(size=(2, 1, 8, 8)).astype(np.float32)
LABELS = [0, 2, 1, 2]

EXPRESSIONS = {
    "add broadcast": lambda t, x: (x + x.mean(0)).sum(),
    "mul div pow": lambda t, x: ((x * 3 - 1) / (x**2 + 2)).sum(),
    "scalar left": lambda t, x: (2 - x + 1 / (x**2 + 1)).mean(),
    "matmul": lambda t, x: (x @ t.tensor(B)).tanh().sum(),
    "vector matmul": lambda t, x: (x[0] @ t.tensor(B)).sum() + (x @ x[1]).sum(),
    "relu sigmoid": lambda t, x: (x.relu() + x.sigmoid()).sum(),
    "softmax": lambda t, x: (t.softmax(x, dim=1) ** 2).sum(),
    "log softmax": lambda t, x: (x.log_softmax(0) * x).sum(),
    "exp log sqrt": lambda t, x: ((x**2 + 1).log() + (x.exp() + 1).sqrt()).sum(),
    "max dim": lambda t, x: x.max(dim=1)[0].sum() + x.max(),
    "min dim": lambda t, x: x.min(dim=0)[0].sum(),
    "std var": lambda t, x: x.std() + x.var(dim=0).sum(),
    "reshape": lambda t, x: (x.reshape(3, 4).T @ x.view(3, 4)).sum(),
    "stack cat": lambda t, x: (t.stack([x, x * 2]).sum(0) @ t.cat([x, x]).T).sum(),
    "abs clamp": lambda t, x: x.abs().clamp(max=1.0).sum(),
    "index": lambda t, x: (x[1:3, 0] * x[0, 1:3]).sum(),
    "mse": lambda t, x: t.nn.functional.mse_loss(x, t.tensor(P)),
    "cross entropy": lambda t, x: t.nn.functional.cross_entropy(x, t.tensor(LABELS)),
    "bce": lambda t, x: t.nn.functional.binary_cross_entropy(
        x.sigmoid(), t.tensor((P > 1).astype(np.float32))
    ),
    "bce logits": lambda t, x: t.nn.functional.binary_cross_entropy_with_logits(
        x, t.tensor((P > 1).astype(np.float32))
    ),
}


def check(name, left, right, tolerance=1e-4):
    if isinstance(left, str):
        passed = left == right
    else:
        left, right = np.asarray(left), np.asarray(right)
        passed = left.shape == right.shape and np.allclose(left, right, atol=tolerance, rtol=1e-3)
    print(("PASS " if passed else "FAIL ") + name)
    if not passed:
        print(left, right, sep="\n")
    return passed


def compare_expressions():
    for name, expression in EXPRESSIONS.items():
        results = []
        for library in (mini, real):
            x = library.tensor(A.copy(), requires_grad=True)
            loss = expression(library, x)
            loss.backward()
            results.append((loss.item(), x.grad.numpy()))
        yield check(f"{name} value", results[0][0], results[1][0])
        yield check(f"{name} gradient", results[0][1], results[1][1])


def build(library):
    nn = library.nn
    return nn.Sequential(
        nn.Conv2d(1, 4, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2), nn.Flatten(), nn.Linear(64, 3)
    )


def compare_training(optimizer, options):
    models = build(mini), build(real)
    state = [value.detach().numpy().copy() for value in models[0].parameters()]
    outputs = []
    for library, model in zip((mini, real), models):
        with library.no_grad():
            for parameter, value in zip(model.parameters(), state):
                parameter.data = library.tensor(value).data
        step = getattr(library.optim, optimizer)(model.parameters(), **options)
        criterion = library.nn.CrossEntropyLoss()
        for _ in range(8):
            step.zero_grad()
            loss = criterion(model(library.tensor(IMAGE)), library.tensor([0, 2]))
            loss.backward()
            step.step()
        outputs.append((loss.item(), list(model.parameters())[0].detach().numpy()))
    yield check(f"{optimizer} {options} loss", outputs[0][0], outputs[1][0], 1e-3)
    yield check(f"{optimizer} {options} weights", outputs[0][1], outputs[1][1], 1e-3)


def compare_text():
    for value in ([1.0, 2.0], [[0.5, -1.25], [3.0, 10.0]], 3.5, [1, 2], [True, False]):
        yield check(f"repr {value}", str(mini.tensor(value)), str(real.tensor(value)))
    yield check("repr model", repr(build(mini)[4]), repr(build(real)[4]))
    for library in (mini, real):
        try:
            library.zeros(2, 3) @ library.zeros(4, 2)
        except RuntimeError as error:
            message = str(error)
        yield check("shape error", message, "mat1 and mat2 shapes cannot be multiplied (2x3 and 4x2)")


if __name__ == "__main__":
    results = [*compare_expressions(), *compare_text()]
    results += compare_training("SGD", {"lr": 0.1, "momentum": 0.9})
    results += compare_training("Adam", {"lr": 0.01, "weight_decay": 0.01})
    print(f"{sum(results)}/{len(results)} checks match PyTorch {real.__version__}")
    sys.exit(0 if all(results) else 1)
