import numpy as np

from .._tensor import Tensor, _make


def relu(value):
    return value.relu()


def sigmoid(value):
    return value.sigmoid()


def tanh(value):
    return value.tanh()


def softmax(value, dim=-1):
    return value.softmax(dim)


def log_softmax(value, dim=-1):
    return value.log_softmax(dim)


def _check_shapes(prediction, target):
    if prediction.shape != target.shape:
        raise ValueError(
            f"Using a target size ({target.shape}) that is different to "
            f"the input size ({prediction.shape}) is deprecated. "
            "Please ensure they have the same size."
        )


def mse_loss(prediction, target):
    _check_shapes(prediction, target)
    return ((prediction - target) ** 2).mean()


def binary_cross_entropy(prediction, target):
    _check_shapes(prediction, target)
    clipped = prediction.clamp(1e-7, 1 - 1e-7)
    return -(target * clipped.log() + (1 - target) * (1 - clipped).log()).mean()


def binary_cross_entropy_with_logits(logits, target):
    _check_shapes(logits, target)
    data = logits.data
    truth = target.data
    losses = np.maximum(data, 0) - data * truth + np.log1p(np.exp(-np.abs(data)))
    probability = 1 / (1 + np.exp(-np.clip(data, -80, 80)))
    return _make(
        np.asarray(losses.mean()),
        (logits,),
        lambda g: (g * (probability - truth) / data.size,),
        "BinaryCrossEntropyWithLogits",
    )


def cross_entropy(logits, target):
    if target.data.dtype.kind != "i":
        raise RuntimeError("expected scalar type Long but found Float")
    single = logits.ndim == 1
    log_probability = (logits.unsqueeze(0) if single else logits).log_softmax(1)
    labels = target.data.reshape(-1)
    rows = np.arange(len(labels))
    return -(log_probability[Tensor(rows), Tensor(labels)]).mean()


def _windows(data, height, width, stride):
    view = np.lib.stride_tricks.sliding_window_view(data, (height, width), axis=(2, 3))
    return view[:, :, ::stride, ::stride]


def conv2d(value, weight, bias=None, stride=1, padding=0):
    if value.shape[1] != weight.shape[1]:
        raise RuntimeError(
            f"Given weight of size {list(weight.shape)}, expected input"
            f"{list(value.shape)} to have {weight.shape[1]} channels, "
            f"but got {value.shape[1]} channels instead"
        )
    data = np.pad(value.data, ((0, 0), (0, 0), (padding, padding), (padding, padding)))
    height, width = weight.shape[2:]
    windows = _windows(data, height, width, stride)
    result = np.einsum("nchwij,ocij->nohw", windows, weight.data)
    parents = [value, weight]
    if bias is not None:
        result = result + bias.data.reshape(1, -1, 1, 1)
        parents.append(bias)

    def backward(grad):
        weight_grad = np.einsum("nohw,nchwij->ocij", grad, windows)
        full = np.zeros_like(data)
        rows, columns = grad.shape[2:]
        for i in range(height):
            for j in range(width):
                target = full[:, :, i : i + rows * stride : stride, j : j + columns * stride : stride]
                target += np.einsum("nohw,oc->nchw", grad, weight.data[:, :, i, j])
        end_row = full.shape[2] - padding
        end_column = full.shape[3] - padding
        value_grad = full[:, :, padding:end_row, padding:end_column]
        return value_grad, weight_grad, grad.sum(axis=(0, 2, 3))

    return _make(result.astype(value.data.dtype), tuple(parents), backward, "Convolution")


def max_pool2d(value, kernel_size, stride=None):
    stride = stride or kernel_size
    windows = _windows(value.data, kernel_size, kernel_size, stride)
    flat = windows.reshape(*windows.shape[:4], -1)
    picked = flat.argmax(-1)
    shape = value.data.shape

    def backward(grad):
        full = np.zeros(shape, grad.dtype)
        n, c, h, w = np.indices(picked.shape)
        rows = h * stride + picked // kernel_size
        columns = w * stride + picked % kernel_size
        np.add.at(full, (n, c, rows, columns), grad)
        return (full,)

    return _make(flat.max(-1), (value,), backward, "MaxPool2D")
