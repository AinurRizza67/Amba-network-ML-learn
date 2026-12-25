import json
import sys
import urllib.request
from pathlib import Path

import numpy as np
import torch
from safetensors.torch import load_file

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "public" / "models"
CACHE = Path(sys.argv[1])

MODELS = {
    "minilm": {
        "repo": "sentence-transformers/all-MiniLM-L6-v2",
        "revision": "1110a243fdf4706b3f48f1d95db1a4f5529b4d41",
        "weights": "model.safetensors",
    },
    "tinybert": {
        "repo": "philschmid/tiny-bert-sst2-distilled",
        "revision": "874eb28543ea7a7df80b6158bbf772d203efcab6",
        "weights": "pytorch_model.bin",
    },
}


def download(spec, name):
    file = CACHE / f"{spec['repo'].replace('/', '--')}--{name}"
    if not file.exists():
        url = f"https://huggingface.co/{spec['repo']}/resolve/{spec['revision']}/{name}"
        urllib.request.urlretrieve(url, file)
    return file


def load_weights(file):
    if file.suffix == ".safetensors":
        return load_file(str(file))
    return torch.load(file, map_location="cpu", weights_only=True)


def quantize(matrix):
    scale = np.abs(matrix).max(axis=1, keepdims=True) / 127.0
    scale[scale == 0] = 1.0
    return np.round(matrix / scale).astype(np.int8), scale.astype(np.float32)


def convert(name, spec):
    config = json.loads(download(spec, "config.json").read_text(encoding="utf-8"))
    weights = load_weights(download(spec, spec["weights"]))
    arrays = {}
    for key, tensor in weights.items():
        key = key.removeprefix("bert.")
        if key.endswith("position_ids"):
            continue
        values = tensor.float().numpy()
        if values.ndim == 2:
            arrays[f"{key}|q"], arrays[f"{key}|s"] = quantize(values)
        else:
            arrays[key] = values
    arrays["config"] = np.frombuffer(
        json.dumps(
            {
                "heads": config["num_attention_heads"],
                "layers": config["num_hidden_layers"],
                "hidden": config["hidden_size"],
                "repo": spec["repo"],
            }
        ).encode(),
        dtype=np.uint8,
    )
    file = OUTPUT / f"{name}.npz"
    np.savez(file, **arrays)
    print(name, round(file.stat().st_size / 1e6, 1), "MB")


if __name__ == "__main__":
    OUTPUT.mkdir(parents=True, exist_ok=True)
    CACHE.mkdir(parents=True, exist_ok=True)
    for model_name, model_spec in MODELS.items():
        convert(model_name, model_spec)
    vocabulary = download(MODELS["minilm"], "vocab.txt").read_text(encoding="utf-8")
    (OUTPUT / "vocab.txt").write_text(vocabulary, encoding="utf-8", newline="\n")
