import numpy as np
import tiny_bert

_CLASSIFIER = "philschmid/tiny-bert-sst2-distilled"
_TOKENIZERS = {
    _CLASSIFIER,
    "bert-base-uncased",
    "google-bert/bert-base-uncased",
    "sentence-transformers/all-MiniLM-L6-v2",
}


def _reject(name, choices):
    listed = ", ".join(sorted(choices))
    raise OSError(f"{name} is not bundled with this site. Available: {listed}")


class AutoTokenizer:
    def __init__(self):
        self._vocabulary = tiny_bert.load("vocab")

    @classmethod
    def from_pretrained(cls, name):
        if name not in _TOKENIZERS:
            _reject(name, _TOKENIZERS)
        return cls()

    def tokenize(self, text):
        return self._vocabulary.tokenize(text)

    def encode(self, text):
        return self._vocabulary.encode(text)[1]

    def __call__(self, text):
        ids = self.encode(text)
        return {"input_ids": ids, "attention_mask": [1] * len(ids)}

    def convert_ids_to_tokens(self, ids):
        return [self._vocabulary.tokens[index] for index in ids]

    def convert_tokens_to_ids(self, tokens):
        unknown = self._vocabulary.ids["[UNK]"]
        return [self._vocabulary.ids.get(token, unknown) for token in tokens]

    def decode(self, ids):
        return " ".join(self.convert_ids_to_tokens(ids)).replace(" ##", "")


class TextClassificationPipeline:
    def __init__(self):
        self._model = tiny_bert.load("tinybert")
        self._vocabulary = tiny_bert.load("vocab")

    def _classify(self, text):
        _, ids = self._vocabulary.encode(text)
        hidden, _ = self._model.forward(ids)
        logits = self._model.dense(self._model.pooled(hidden), "classifier")
        probability = tiny_bert.softmax(logits)
        index = int(np.argmax(probability))
        label = ("negative", "positive")[index]
        return {"label": label, "score": float(probability[index])}

    def __call__(self, texts):
        texts = [texts] if isinstance(texts, str) else list(texts)
        return [self._classify(text) for text in texts]


def pipeline(task, model=None):
    if task not in ("text-classification", "sentiment-analysis"):
        raise KeyError(f"Task {task} is not bundled with this site. Use text-classification")
    if model not in (None, _CLASSIFIER):
        _reject(model, {_CLASSIFIER})
    return TextClassificationPipeline()
