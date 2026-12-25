import math

import numpy as np

from .._tensor import Tensor
from . import functional


class Parameter(Tensor):
    def __init__(self, data, requires_grad=True):
        super().__init__(data.data if isinstance(data, Tensor) else data, requires_grad)

    def __repr__(self):
        return f"Parameter containing:\n{super().__repr__()}"


class Module:
    def __init__(self):
        self.training = True

    def __call__(self, *args, **kwargs):
        return self.forward(*args, **kwargs)

    def forward(self, *args):
        raise NotImplementedError(
            f'Module [{type(self).__name__}] is missing the required "forward" function'
        )

    def __setattr__(self, name, value):
        if isinstance(value, (Module, Parameter)) and "training" not in self.__dict__:
            raise AttributeError("cannot assign module before Module.__init__() call")
        super().__setattr__(name, value)

    def named_children(self):
        return ((k, v) for k, v in self.__dict__.items() if isinstance(v, Module))

    def children(self):
        return (child for _, child in self.named_children())

    def modules(self):
        yield self
        for child in self.children():
            yield from child.modules()

    def named_parameters(self, prefix=""):
        for name, value in self.__dict__.items():
            if isinstance(value, Parameter):
                yield prefix + name, value
        for name, child in self.named_children():
            yield from child.named_parameters(f"{prefix}{name}.")

    def parameters(self):
        return (value for _, value in self.named_parameters())

    def state_dict(self):
        return {name: value.detach() for name, value in self.named_parameters()}

    def load_state_dict(self, state):
        for name, value in self.named_parameters():
            value.data = np.array(state[name].data)

    def zero_grad(self):
        for value in self.parameters():
            value.grad = None

    def train(self, mode=True):
        for module in self.modules():
            module.training = mode
        return self

    def eval(self):
        return self.train(False)

    def to(self, *args):
        return self

    def extra_repr(self):
        return ""

    def __repr__(self):
        children = list(self.named_children())
        if not children:
            return f"{type(self).__name__}({self.extra_repr()})"
        lines = [f"  ({name}): {child!r}".replace("\n", "\n  ") for name, child in children]
        return "\n".join([f"{type(self).__name__}(", *lines, ")"])


def _uniform(shape, bound):
    from .. import _rng

    return _rng().uniform(-bound, bound, shape).astype(np.float32)


class Linear(Module):
    def __init__(self, in_features, out_features, bias=True):
        super().__init__()
        self.in_features = in_features
        self.out_features = out_features
        bound = 1 / math.sqrt(in_features)
        self.weight = Parameter(_uniform((out_features, in_features), bound))
        self.bias = Parameter(_uniform((out_features,), bound)) if bias else None

    def forward(self, value):
        result = value @ self.weight.T
        return result if self.bias is None else result + self.bias

    def extra_repr(self):
        return (
            f"in_features={self.in_features}, out_features={self.out_features}, "
            f"bias={self.bias is not None}"
        )


class Conv2d(Module):
    def __init__(self, in_channels, out_channels, kernel_size, stride=1, padding=0, bias=True):
        super().__init__()
        self.settings = (in_channels, out_channels, kernel_size, stride)
        self.stride = stride
        self.padding = padding
        bound = 1 / math.sqrt(in_channels * kernel_size**2)
        shape = (out_channels, in_channels, kernel_size, kernel_size)
        self.weight = Parameter(_uniform(shape, bound))
        self.bias = Parameter(_uniform((out_channels,), bound)) if bias else None

    def forward(self, value):
        return functional.conv2d(value, self.weight, self.bias, self.stride, self.padding)

    def extra_repr(self):
        inputs, outputs, size, stride = self.settings
        return f"{inputs}, {outputs}, kernel_size=({size}, {size}), stride=({stride}, {stride})"


class MaxPool2d(Module):
    def __init__(self, kernel_size, stride=None):
        super().__init__()
        self.kernel_size = kernel_size
        self.stride = stride or kernel_size

    def forward(self, value):
        return functional.max_pool2d(value, self.kernel_size, self.stride)

    def extra_repr(self):
        return f"kernel_size={self.kernel_size}, stride={self.stride}"


class Embedding(Module):
    def __init__(self, num_embeddings, embedding_dim):
        super().__init__()
        from .. import randn

        self.sizes = (num_embeddings, embedding_dim)
        self.weight = Parameter(randn(num_embeddings, embedding_dim))

    def forward(self, indices):
        return self.weight[indices]

    def extra_repr(self):
        return f"{self.sizes[0]}, {self.sizes[1]}"


class Dropout(Module):
    def __init__(self, p=0.5):
        super().__init__()
        self.p = p

    def forward(self, value):
        if not self.training or self.p == 0:
            return value
        from .. import rand

        mask = (rand(*value.shape).data >= self.p) / (1 - self.p)
        return value * Tensor(mask.astype(np.float32))

    def extra_repr(self):
        return f"p={self.p}, inplace=False"


class Flatten(Module):
    def forward(self, value):
        return value.flatten(1)

    def extra_repr(self):
        return "start_dim=1, end_dim=-1"


class ReLU(Module):
    def forward(self, value):
        return value.relu()


class Sigmoid(Module):
    def forward(self, value):
        return value.sigmoid()


class Tanh(Module):
    def forward(self, value):
        return value.tanh()


class Softmax(Module):
    def __init__(self, dim=-1):
        super().__init__()
        self.dim = dim

    def forward(self, value):
        return value.softmax(self.dim)

    def extra_repr(self):
        return f"dim={self.dim}"


class Sequential(Module):
    def __init__(self, *layers):
        super().__init__()
        for index, layer in enumerate(layers):
            setattr(self, str(index), layer)

    def forward(self, value):
        for layer in self.children():
            value = layer(value)
        return value

    def __len__(self):
        return len(list(self.children()))

    def __iter__(self):
        return iter(self.children())

    def __getitem__(self, index):
        return list(self.children())[index]


class MSELoss(Module):
    def forward(self, prediction, target):
        return functional.mse_loss(prediction, target)


class BCELoss(Module):
    def forward(self, prediction, target):
        return functional.binary_cross_entropy(prediction, target)


class BCEWithLogitsLoss(Module):
    def forward(self, logits, target):
        return functional.binary_cross_entropy_with_logits(logits, target)


class CrossEntropyLoss(Module):
    def forward(self, logits, target):
        return functional.cross_entropy(logits, target)
