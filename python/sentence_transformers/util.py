import numpy as np


def cos_sim(left, right):
    from torch import Tensor

    left = np.atleast_2d(np.asarray(left))
    right = np.atleast_2d(np.asarray(right))
    left = left / np.linalg.norm(left, axis=1, keepdims=True)
    right = right / np.linalg.norm(right, axis=1, keepdims=True)
    return Tensor(left @ right.T)
