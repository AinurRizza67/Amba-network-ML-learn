import json
import math
import unicodedata

import numpy as np

MODEL_DIR = "/models"
_cache = {}


def gelu(value):
    from scipy.special import erf

    return 0.5 * value * (1 + erf(value / math.sqrt(2)))


def softmax(value):
    shifted = np.exp(value - value.max(-1, keepdims=True))
    return shifted / shifted.sum(-1, keepdims=True)


class WordPiece:
    def __init__(self):
        with open(f"{MODEL_DIR}/vocab.txt", encoding="utf-8") as file:
            self.tokens = file.read().rstrip("\n").split("\n")
        self.ids = {token: index for index, token in enumerate(self.tokens)}

    def words(self, text):
        text = unicodedata.normalize("NFD", text.lower())
        buffer = ""
        for char in text:
            if unicodedata.category(char) == "Mn":
                continue
            symbol = unicodedata.category(char).startswith("P") or char in "$+<=>^`|~"
            if char.isspace() or symbol:
                if buffer:
                    yield buffer
                buffer = ""
                if symbol:
                    yield char
            else:
                buffer += char
        if buffer:
            yield buffer

    def split_word(self, word):
        pieces, start = [], 0
        while start < len(word):
            end = len(word)
            while end > start:
                piece = ("##" if start else "") + word[start:end]
                if piece in self.ids:
                    break
                end -= 1
            if end == start:
                return ["[UNK]"]
            pieces.append(piece)
            start = end
        return pieces

    def tokenize(self, text):
        return [piece for word in self.words(text) for piece in self.split_word(word)]

    def encode(self, text, limit=256):
        pieces = ["[CLS]", *self.tokenize(text)[: limit - 2], "[SEP]"]
        return pieces, [self.ids[piece] for piece in pieces]


class TinyBert:
    def __init__(self, name):
        archive = np.load(f"{MODEL_DIR}/{name}.npz")
        self.config = json.loads(archive["config"].tobytes().decode())
        self.weights = {}
        for key in archive.files:
            if key.endswith("|q"):
                base = key[:-2]
                self.weights[base] = archive[key].astype(np.float32) * archive[f"{base}|s"]
            elif not key.endswith("|s") and key != "config":
                self.weights[key] = archive[key]

    def dense(self, value, name):
        return value @ self.weights[f"{name}.weight"].T + self.weights[f"{name}.bias"]

    def norm(self, value, name):
        centered = value - value.mean(-1, keepdims=True)
        scaled = centered / np.sqrt((centered**2).mean(-1, keepdims=True) + 1e-12)
        return scaled * self.weights[f"{name}.weight"] + self.weights[f"{name}.bias"]

    def forward(self, ids):
        count = len(ids)
        heads = self.config["heads"]
        width = self.config["hidden"] // heads
        value = (
            self.weights["embeddings.word_embeddings.weight"][ids]
            + self.weights["embeddings.position_embeddings.weight"][:count]
            + self.weights["embeddings.token_type_embeddings.weight"][0]
        )
        value = self.norm(value, "embeddings.LayerNorm")
        attentions = []
        for index in range(self.config["layers"]):
            layer = f"encoder.layer.{index}"
            query, key, content = (
                self.dense(value, f"{layer}.attention.self.{part}")
                .reshape(count, heads, width)
                .transpose(1, 0, 2)
                for part in ("query", "key", "value")
            )
            weights = softmax(query @ key.transpose(0, 2, 1) / math.sqrt(width))
            attentions.append(weights)
            mixed = (weights @ content).transpose(1, 0, 2).reshape(count, -1)
            mixed = self.dense(mixed, f"{layer}.attention.output.dense")
            value = self.norm(value + mixed, f"{layer}.attention.output.LayerNorm")
            inner = gelu(self.dense(value, f"{layer}.intermediate.dense"))
            inner = self.dense(inner, f"{layer}.output.dense")
            value = self.norm(value + inner, f"{layer}.output.LayerNorm")
        return value, attentions

    def pooled(self, value):
        return np.tanh(self.dense(value[0], "pooler.dense"))


def load(name):
    if name not in _cache:
        _cache[name] = WordPiece() if name == "vocab" else TinyBert(name)
    return _cache[name]
