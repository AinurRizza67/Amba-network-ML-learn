import numpy as np


class Optimizer:
    def __init__(self, params, lr, weight_decay=0.0):
        self.params = list(params)
        if not self.params:
            raise ValueError("optimizer got an empty parameter list")
        self.lr = lr
        self.weight_decay = weight_decay

    def zero_grad(self):
        for param in self.params:
            param.grad = None

    def step(self):
        for index, param in enumerate(self.params):
            if param.grad is None:
                continue
            grad = param.grad.data
            if self.weight_decay:
                grad = grad + self.weight_decay * param.data
            update = self._update(index, grad)
            param.data = (param.data - self.lr * update).astype(param.data.dtype)

    def _update(self, index, grad):
        raise NotImplementedError


class SGD(Optimizer):
    def __init__(self, params, lr=0.001, momentum=0.0, weight_decay=0.0):
        super().__init__(params, lr, weight_decay)
        self.momentum = momentum
        self.velocity = {}

    def _update(self, index, grad):
        if not self.momentum:
            return grad
        previous = self.velocity.get(index)
        velocity = grad if previous is None else self.momentum * previous + grad
        self.velocity[index] = velocity
        return velocity


class Adam(Optimizer):
    def __init__(self, params, lr=0.001, betas=(0.9, 0.999), eps=1e-8, weight_decay=0.0):
        super().__init__(params, lr, weight_decay)
        self.betas = betas
        self.eps = eps
        self.moments = {}

    def _update(self, index, grad):
        first, second, count = self.moments.get(index, (0.0, 0.0, 0))
        beta1, beta2 = self.betas
        count += 1
        first = beta1 * first + (1 - beta1) * grad
        second = beta2 * second + (1 - beta2) * grad**2
        self.moments[index] = (first, second, count)
        corrected = first / (1 - beta1**count)
        scale = np.sqrt(second / (1 - beta2**count)) + self.eps
        return corrected / scale
