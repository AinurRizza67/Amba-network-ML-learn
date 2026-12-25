import types

import numpy as np

from ._tensor import (
    Size,
    Tensor,
    _dims,
    _make,
    _to_array,
    bool_ as bool,
    float32,
    float64,
    int64,
    matmul,
    no_grad,
)

float = float32
long = int64
__version__ = "neutronlab-mini (NumPy)"
_generator = {"rng": np.random.default_rng(0)}

cuda = types.SimpleNamespace(is_available=lambda: False)


def device(name):
    return str(name)


def manual_seed(seed):
    _generator["rng"] = np.random.default_rng(seed)


def _rng():
    return _generator["rng"]


def tensor(data, dtype=None, requires_grad=False):
    array = np.array(_to_array(data, dtype))
    if requires_grad and array.dtype.kind != "f":
        raise RuntimeError(
            "Only Tensors of floating point and complex dtype can require gradients"
        )
    return Tensor(array, requires_grad)


def from_numpy(array):
    return Tensor(array)


def zeros(*shape, dtype=float32, requires_grad=False):
    return Tensor(np.zeros(_dims(shape), dtype), requires_grad)


def ones(*shape, dtype=float32, requires_grad=False):
    return Tensor(np.ones(_dims(shape), dtype), requires_grad)


def rand(*shape, requires_grad=False):
    return Tensor(_rng().random(_dims(shape)).astype(np.float32), requires_grad)


def randn(*shape, requires_grad=False):
    return Tensor(_rng().standard_normal(_dims(shape)).astype(np.float32), requires_grad)


def randint(low, high, size):
    return Tensor(_rng().integers(low, high, size))


def randperm(count):
    return Tensor(_rng().permutation(count))


def arange(*args, dtype=None):
    return Tensor(_to_array(np.arange(*args).tolist(), dtype))


def linspace(start, end, steps):
    return Tensor(np.linspace(start, end, steps, dtype=np.float32))


def eye(count):
    return Tensor(np.eye(count, dtype=np.float32))


def zeros_like(value):
    return Tensor(np.zeros_like(value.data))


def ones_like(value):
    return Tensor(np.ones_like(value.data))


def stack(tensors, dim=0):
    tensors = tuple(tensors)

    def backward(grad):
        return tuple(np.moveaxis(grad, dim, 0))

    return _make(np.stack([t.data for t in tensors], dim), tensors, backward, "Stack")


def cat(tensors, dim=0):
    tensors = tuple(tensors)
    splits = np.cumsum([t.data.shape[dim] for t in tensors])[:-1]

    def backward(grad):
        return tuple(np.split(grad, splits, dim))

    return _make(np.concatenate([t.data for t in tensors], dim), tensors, backward, "Cat")


def allclose(left, right, atol=1e-8, rtol=1e-5):
    return np.allclose(left.data, right.data, atol=atol, rtol=rtol).__bool__()


def equal(left, right):
    return np.array_equal(left.data, right.data)


def where(condition, left, right):
    mask = condition.data
    left = left if isinstance(left, Tensor) else tensor(left)
    right = right if isinstance(right, Tensor) else tensor(right)
    return _make(
        np.where(mask, left.data, right.data),
        (left, right),
        lambda g: (g * mask, g * ~mask),
        "Where",
    )


def _delegate(name):
    def function(value, *args, **kwargs):
        return getattr(value, name)(*args, **kwargs)

    function.__name__ = name
    return function


for _name in (
    "exp log sqrt abs clamp relu sigmoid tanh softmax log_softmax sum mean var std "
    "max min argmax argmin reshape flatten squeeze unsqueeze transpose permute dot"
).split():
    globals()[_name] = _delegate(_name)

mm = matmul

from . import nn, optim
