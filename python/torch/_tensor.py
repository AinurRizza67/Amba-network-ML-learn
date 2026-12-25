import contextlib

import numpy as np

float32 = np.dtype("float32")
float64 = np.dtype("float64")
int64 = np.dtype("int64")
bool_ = np.dtype("bool")

_state = {"grad": True}


@contextlib.contextmanager
def no_grad():
    previous = _state["grad"]
    _state["grad"] = False
    try:
        yield
    finally:
        _state["grad"] = previous


def _unbroadcast(grad, shape):
    while grad.ndim > len(shape):
        grad = grad.sum(axis=0)
    for axis, size in enumerate(shape):
        if size == 1 and grad.shape[axis] != 1:
            grad = grad.sum(axis=axis, keepdims=True)
    return grad


def _to_array(value, dtype=None):
    if isinstance(value, Tensor):
        value = value.data
    elif isinstance(value, (list, tuple)):
        value = [item.data if isinstance(item, Tensor) else item for item in value]
    source_is_numpy = isinstance(value, (np.ndarray, np.generic))
    array = np.asarray(value)
    if dtype is not None:
        return array.astype(dtype)
    if array.dtype == np.float64 and not source_is_numpy:
        return array.astype(np.float32)
    if array.dtype.kind == "i":
        return array.astype(np.int64)
    return array


def _dims(args):
    if len(args) == 1 and isinstance(args[0], (tuple, list)):
        return tuple(args[0])
    return tuple(args)


class Size(tuple):
    def __repr__(self):
        return f"torch.Size({list(self)})"

    def numel(self):
        return int(np.prod(self)) if self else 1


class Tensor:
    __array_priority__ = 1000
    __hash__ = object.__hash__

    def __init__(self, data, requires_grad=False, parents=(), backward=None, name=None):
        self.data = data if isinstance(data, np.ndarray) else np.asarray(data)
        self.requires_grad = requires_grad
        self.grad = None
        self._parents = parents
        self._backward = backward
        self._name = name

    @property
    def shape(self):
        return Size(self.data.shape)

    def size(self, dim=None):
        return self.shape if dim is None else self.data.shape[dim]

    @property
    def dtype(self):
        return self.data.dtype

    @property
    def ndim(self):
        return self.data.ndim

    @property
    def T(self):
        return self.transpose(0, 1) if self.ndim == 2 else self.permute(*range(self.ndim)[::-1])

    @property
    def is_leaf(self):
        return self._backward is None

    @property
    def grad_fn(self):
        return f"<{self._name}Backward0>" if self._name else None

    def dim(self):
        return self.ndim

    def numel(self):
        return int(self.data.size)

    def item(self):
        if self.data.size != 1:
            raise RuntimeError(
                f"a Tensor with {self.data.size} elements cannot be converted to Scalar"
            )
        return self.data.reshape(-1)[0].item()

    def numpy(self):
        if self.requires_grad:
            raise RuntimeError(
                "Can't call numpy() on Tensor that requires grad. "
                "Use tensor.detach().numpy() instead."
            )
        return self.data

    def tolist(self):
        return self.data.tolist()

    def detach(self):
        return Tensor(self.data)

    def clone(self):
        return _make(self.data.copy(), (self,), lambda g: (g,), "Clone")

    def cpu(self):
        return self

    def to(self, *args, **kwargs):
        for value in (*args, *kwargs.values()):
            if isinstance(value, np.dtype):
                return self.type(value)
        return self

    def type(self, dtype):
        return _make(self.data.astype(dtype), (self,), lambda g: (g,), "ToCopy")

    def float(self):
        return self.type(float32)

    def long(self):
        return Tensor(self.data.astype(np.int64))

    def int(self):
        return Tensor(self.data.astype(np.int32))

    def bool(self):
        return Tensor(self.data.astype(np.bool_))

    def requires_grad_(self, value=True):
        self.requires_grad = value
        return self

    def zero_(self):
        self.data[...] = 0
        return self

    def __len__(self):
        return len(self.data)

    def __iter__(self):
        return (self[index] for index in range(len(self.data)))

    def __bool__(self):
        return bool(self.item())

    def __float__(self):
        return float(self.item())

    def __int__(self):
        return int(self.item())

    def __format__(self, spec):
        return format(self.item() if self.ndim == 0 else str(self), spec)

    def __array__(self, dtype=None, copy=None):
        return self.numpy() if dtype is None else self.numpy().astype(dtype)

    def __repr__(self):
        return _format(self)

    def __getitem__(self, index):
        if isinstance(index, Tensor):
            index = index.data
        elif isinstance(index, tuple):
            index = tuple(i.data if isinstance(i, Tensor) else i for i in index)
        shape = self.data.shape
        dtype = self.data.dtype

        def backward(grad):
            full = np.zeros(shape, dtype=dtype)
            np.add.at(full, index, grad)
            return (full,)

        return _make(np.asarray(self.data[index]), (self,), backward, "Select")

    def __setitem__(self, index, value):
        if isinstance(index, Tensor):
            index = index.data
        self.data[index] = value.data if isinstance(value, Tensor) else value

    def __add__(self, other):
        return _binary(self, other, np.add, lambda a, b, g: (g, g), "Add")

    def __sub__(self, other):
        return _binary(self, other, np.subtract, lambda a, b, g: (g, -g), "Sub")

    def __mul__(self, other):
        return _binary(self, other, np.multiply, lambda a, b, g: (g * b, g * a), "Mul")

    def __truediv__(self, other):
        return _binary(
            self, other, np.true_divide, lambda a, b, g: (g / b, -g * a / (b * b)), "Div"
        )

    def __pow__(self, power):
        power = power.item() if isinstance(power, Tensor) else power
        data = self.data
        return _make(
            data**power, (self,), lambda g: (g * power * data ** (power - 1),), "Pow"
        )

    def __radd__(self, other):
        return self + other

    def __rsub__(self, other):
        return _wrap(other, self) - self

    def __rmul__(self, other):
        return self * other

    def __rtruediv__(self, other):
        return _wrap(other, self) / self

    def __neg__(self):
        return _make(-self.data, (self,), lambda g: (-g,), "Neg")

    def __matmul__(self, other):
        return matmul(self, other)

    def __eq__(self, other):
        return Tensor(np.asarray(self.data == _raw(other)))

    def __ne__(self, other):
        return Tensor(np.asarray(self.data != _raw(other)))

    def __lt__(self, other):
        return Tensor(np.asarray(self.data < _raw(other)))

    def __le__(self, other):
        return Tensor(np.asarray(self.data <= _raw(other)))

    def __gt__(self, other):
        return Tensor(np.asarray(self.data > _raw(other)))

    def __ge__(self, other):
        return Tensor(np.asarray(self.data >= _raw(other)))

    def matmul(self, other):
        return matmul(self, other)

    def dot(self, other):
        return matmul(self, other)

    def exp(self):
        result = np.exp(self.data)
        return _make(result, (self,), lambda g: (g * result,), "Exp")

    def log(self):
        data = self.data
        return _make(np.log(data), (self,), lambda g: (g / data,), "Log")

    def sqrt(self):
        result = np.sqrt(self.data)
        return _make(result, (self,), lambda g: (g / (2 * result),), "Sqrt")

    def abs(self):
        sign = np.sign(self.data)
        return _make(np.abs(self.data), (self,), lambda g: (g * sign,), "Abs")

    def clamp(self, min=None, max=None):
        result = np.clip(self.data, min, max)
        mask = result == self.data
        return _make(result, (self,), lambda g: (g * mask,), "Clamp")

    def relu(self):
        mask = self.data > 0
        return _make(self.data * mask, (self,), lambda g: (g * mask,), "Relu")

    def sigmoid(self):
        result = 1.0 / (1.0 + np.exp(-np.clip(self.data, -80, 80)))
        return _make(result, (self,), lambda g: (g * result * (1 - result),), "Sigmoid")

    def tanh(self):
        result = np.tanh(self.data)
        return _make(result, (self,), lambda g: (g * (1 - result**2),), "Tanh")

    def softmax(self, dim=-1):
        shifted = self.data - self.data.max(axis=dim, keepdims=True)
        weights = np.exp(shifted)
        result = weights / weights.sum(axis=dim, keepdims=True)

        def backward(grad):
            return (result * (grad - (grad * result).sum(axis=dim, keepdims=True)),)

        return _make(result, (self,), backward, "Softmax")

    def log_softmax(self, dim=-1):
        shifted = self.data - self.data.max(axis=dim, keepdims=True)
        result = shifted - np.log(np.exp(shifted).sum(axis=dim, keepdims=True))
        weights = np.exp(result)

        def backward(grad):
            return (grad - weights * grad.sum(axis=dim, keepdims=True),)

        return _make(result, (self,), backward, "LogSoftmax")

    def sum(self, dim=None, keepdim=False):
        shape = self.data.shape
        dim = tuple(dim) if isinstance(dim, list) else dim

        def backward(grad):
            if dim is not None and not keepdim:
                grad = np.expand_dims(grad, dim)
            return (np.broadcast_to(grad, shape),)

        result = np.asarray(self.data.sum(axis=dim, keepdims=keepdim))
        return _make(result, (self,), backward, "Sum")

    def mean(self, dim=None, keepdim=False):
        if self.data.dtype.kind != "f":
            raise RuntimeError(
                "mean(): could not infer output dtype. Input dtype must be either "
                "a floating point or complex dtype."
            )
        total = self.sum(dim, keepdim)
        return total / (self.data.size / max(total.data.size, 1))

    def var(self, dim=None, unbiased=True, keepdim=False):
        centered = self - self.mean(dim, keepdim=True)
        count = self.data.size if dim is None else self.data.shape[dim]
        return (centered**2).sum(dim, keepdim) / (count - int(unbiased))

    def std(self, dim=None, unbiased=True, keepdim=False):
        return self.var(dim, unbiased, keepdim).sqrt()

    def max(self, dim=None):
        return self._extreme(np.max, np.argmax, dim, "Max")

    def min(self, dim=None):
        return self._extreme(np.min, np.argmin, dim, "Min")

    def _extreme(self, pick, arg, dim, name):
        data = self.data
        if dim is None:
            result = pick(data)
            mask = data == result
            return _make(np.asarray(result), (self,), lambda g: (g * mask / mask.sum(),), name)
        indices = arg(data, axis=dim)
        expanded = np.expand_dims(indices, dim)

        def backward(grad):
            full = np.zeros_like(data)
            np.put_along_axis(full, expanded, np.expand_dims(grad, dim), dim)
            return (full,)

        values = np.take_along_axis(data, expanded, dim).squeeze(dim)
        return _make(values, (self,), backward, name), Tensor(np.asarray(indices))

    def argmax(self, dim=None):
        return Tensor(np.asarray(self.data.argmax(axis=dim)))

    def argmin(self, dim=None):
        return Tensor(np.asarray(self.data.argmin(axis=dim)))

    def reshape(self, *shape):
        original = self.data.shape
        result = self.data.reshape(_dims(shape))
        return _make(result, (self,), lambda g: (g.reshape(original),), "View")

    def view(self, *shape):
        return self.reshape(*shape)

    def flatten(self, start_dim=0):
        return self.reshape(*self.data.shape[:start_dim], -1)

    def squeeze(self, dim=None):
        if dim is not None and self.data.shape[dim] != 1:
            return self
        return self.reshape(np.squeeze(self.data, axis=dim).shape)

    def unsqueeze(self, dim):
        return self.reshape(np.expand_dims(self.data, dim).shape)

    def transpose(self, first, second):
        result = np.swapaxes(self.data, first, second)
        return _make(result, (self,), lambda g: (np.swapaxes(g, first, second),), "Transpose")

    def permute(self, *dims):
        dims = _dims(dims)
        inverse = np.argsort(dims)
        return _make(self.data.transpose(dims), (self,), lambda g: (g.transpose(inverse),), "Permute")

    def backward(self, gradient=None):
        if not self.requires_grad:
            raise RuntimeError(
                "element 0 of tensors does not require grad and does not have a grad_fn"
            )
        if gradient is None:
            if self.data.size != 1:
                raise RuntimeError("grad can be implicitly created only for scalar outputs")
            gradient = np.ones_like(self.data)
        grads = {id(self): np.asarray(_raw(gradient))}
        for node in _topological(self):
            grad = grads.pop(id(node), None)
            if grad is None:
                continue
            if node._backward is None:
                current = 0 if node.grad is None else node.grad.data
                node.grad = Tensor(np.asarray(current + grad, dtype=node.data.dtype))
                continue
            for parent, value in zip(node._parents, node._backward(grad)):
                if parent.requires_grad and value is not None:
                    value = _unbroadcast(np.asarray(value), parent.data.shape)
                    grads[id(parent)] = grads.get(id(parent), 0) + value


def _topological(root):
    order, seen, stack = [], set(), [(root, False)]
    while stack:
        node, expanded = stack.pop()
        if expanded:
            order.append(node)
            continue
        if id(node) in seen:
            continue
        seen.add(id(node))
        stack.append((node, True))
        stack.extend((p, False) for p in node._parents if p.requires_grad)
    return reversed(order)


def _raw(value):
    return value.data if isinstance(value, Tensor) else value


def _wrap(value, like):
    if isinstance(value, Tensor):
        return value
    array = np.asarray(value)
    if array.dtype.kind == "f" or like.data.dtype.kind == "f":
        array = array.astype(like.data.dtype if like.data.dtype.kind == "f" else np.float32)
    return Tensor(array)


def _make(data, parents, backward, name):
    tracked = _state["grad"] and any(parent.requires_grad for parent in parents)
    if not tracked:
        return Tensor(data)
    return Tensor(data, True, tuple(parents), backward, name)


def _binary(left, right, operation, backward, name):
    right = _wrap(right, left)
    a, b = left.data, right.data
    try:
        result = np.asarray(operation(a, b))
    except ValueError:
        raise RuntimeError(
            f"The size of tensor a {tuple(a.shape)} must match "
            f"the size of tensor b {tuple(b.shape)}"
        ) from None
    if result.dtype == np.float64 and np.float64 not in (a.dtype, b.dtype):
        result = result.astype(np.float32)
    return _make(result, (left, right), lambda g: backward(a, b, g), name)


def matmul(left, right):
    a, b = left.data, right.data
    inner = b.shape[0] if b.ndim == 1 else b.shape[-2]
    if a.shape[-1] != inner:
        first = a.shape if a.ndim > 1 else (1, *a.shape)
        second = b.shape if b.ndim > 1 else (*b.shape, 1)
        raise RuntimeError(
            "mat1 and mat2 shapes cannot be multiplied "
            f"({first[-2]}x{first[-1]} and {second[-2]}x{second[-1]})"
        )

    def backward(grad):
        if a.ndim == 1 and b.ndim == 1:
            return grad * b, grad * a
        if b.ndim == 1:
            return np.expand_dims(grad, -1) * b, np.tensordot(grad, a, axes=(range(grad.ndim), range(grad.ndim)))
        if a.ndim == 1:
            return grad @ np.swapaxes(b, -1, -2), np.outer(a, grad)
        return grad @ np.swapaxes(b, -1, -2), np.swapaxes(a, -1, -2) @ grad

    return _make(np.asarray(a @ b), (left, right), backward, "Mm")


def _format(tensor):
    data = tensor.data
    options = {"separator": ", ", "threshold": 200, "edgeitems": 3}
    if data.dtype.kind == "f":
        finite = data[np.isfinite(data)]
        whole = bool(np.all(finite == np.round(finite)))
        large = finite.size and np.abs(finite).max() >= 1e5
        if large:
            options["formatter"] = {"float_kind": lambda v: f"{v:.4e}"}
        elif whole:
            options["formatter"] = {"float_kind": lambda v: f"{v:.0f}."}
        else:
            width = max((len(f"{v:.4f}") for v in finite.reshape(-1)[:200]), default=6)
            width = 0 if data.ndim == 0 else width
            options["formatter"] = {"float_kind": lambda v: f"{v:.4f}".rjust(width)}
    body = np.array2string(data, prefix="tensor(", **options)
    suffix = ""
    if data.dtype not in (float32, int64, bool_):
        suffix = f", dtype=torch.{data.dtype}"
    if tensor.grad_fn:
        suffix += f", grad_fn={tensor.grad_fn}"
    elif tensor.requires_grad:
        suffix += ", requires_grad=True"
    return f"tensor({body}{suffix})"
