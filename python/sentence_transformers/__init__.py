import numpy as np
import tiny_bert

from . import util

_SUPPORTED = {"all-MiniLM-L6-v2", "sentence-transformers/all-MiniLM-L6-v2"}


class SentenceTransformer:
    def __init__(self, name):
        if name not in _SUPPORTED:
            raise OSError(
                f"{name} is not bundled with this site. Available model: all-MiniLM-L6-v2"
            )
        self._model = tiny_bert.load("minilm")
        self._tokenizer = tiny_bert.load("vocab")

    def encode(self, sentences, normalize_embeddings=False, **_):
        single = isinstance(sentences, str)
        rows = []
        for text in [sentences] if single else list(sentences):
            _, ids = self._tokenizer.encode(text)
            hidden, _ = self._model.forward(ids)
            vector = hidden.mean(0)
            rows.append(vector / np.linalg.norm(vector))
        result = np.asarray(rows, dtype=np.float32)
        return result[0] if single else result

    def get_sentence_embedding_dimension(self):
        return 384

    def similarity(self, left, right):
        return util.cos_sim(left, right)
