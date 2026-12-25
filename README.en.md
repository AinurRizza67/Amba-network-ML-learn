<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/logo/amba-ocean.png">
  <img src="docs/logo/amba-light-background.png" alt="Amba Network" width="420">
</picture>

**Learn machine learning by watching the model work.**

Free, no login, right in your browser.

[Indonesia](README.md) | **English**

</div>

![Amba Network home page](docs/screenshots/en/home.jpg)

## About

I built Amba Network to help myself and other people understand how machine learning models work. Formulas often feel far away from the code. Here they share one screen: you write Python, and the picture above the editor changes with it.

There is no account to create. Your progress is kept in your browser and is never sent anywhere.

More lessons on artificial intelligence and robotics will be added over time.

## A look inside

Run the code, watch the line reach the lowest point, and your answer is checked right away.

![Gradient descent lesson with its live visual](docs/screenshots/en/lesson-gradient.jpg)

Each page sits inside the one you are on, and the camera flies into it.

![Zoom from Home to the learning path](docs/screenshots/en/zoom.gif)

| Learning path | Quiz |
|---|---|
| ![Learning path](docs/screenshots/en/tracks.jpg) | ![Quiz](docs/screenshots/en/quiz.jpg) |
| **History** | **Neural network** |
| ![History](docs/screenshots/en/history.jpg) | ![PyTorch layers lesson](docs/screenshots/en/lesson-layers.jpg) |

The colours change as you scroll Home: blue, sunset, then green. The last one stays with you on the other pages.

![Home page in the green theme](docs/screenshots/en/home-toxin.jpg)

## What you learn

There are 8 tracks, 40 lessons, and 8 challenges. You can start from zero, because the first track covers basic Python.

| No | Track | Lessons | Challenge |
|---|---|---|---|
| 1 | Python essentials | Variables, data types, if and else, lists, for, while, dictionaries, functions | Count the words |
| 2 | NumPy and pandas | Arrays, broadcasting, DataFrames, groupby | Repair a sales table |
| 3 | Math | Vectors, Euclidean distance, matrix multiplication, gradient descent, probability | Find the closest vector |
| 4 | Machine learning foundations | Supervised and unsupervised, train and test, linear and logistic regression, evaluation | Honest first model |
| 5 | Classic models | KNN, decision tree, random forest, XGBoost, LightGBM, K-means, PCA | Pick a model with cross-validation |
| 6 | Neural networks | Neuron, layers, softmax, backpropagation, training loop, convolution | Classify iris |
| 7 | Transformers | Tokens, self-attention, running a model | Causal attention |
| 8 | RAG and deployment | Embeddings, document retrieval, prompts, deployment | A RAG that admits it does not know |

## How to use it

1. **Watch** the short briefing, then drag the numbers in the formula to see what they do.
2. **Write** the code. Each `___` is replaced with your answer.
3. **Run** it. The line that needs fixing is pointed out, and hints open one at a time.
4. **Answer** four quiz questions, then move on to the next lesson.

You can stop at any time. Your code and cursor position will still be there. One lesson or the whole history can be removed from the History page.

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
git clone https://github.com/AinurRizza67/Amba-network-ML-learn.git
cd Amba-network-ML-learn
npm install
npm run dev
```

About 38 MB of Python libraries are downloaded on the first run, and each file is checked against its SHA-256 hash. After that the website works offline.

For the production version, run `npm run build` and then `npm run preview`. Hosting steps and the test list are in the [Indonesian README](README.md#menjalankan-di-komputer-sendiri).

## What is real and what is simplified

- NumPy, pandas, SciPy, scikit-learn, matplotlib, XGBoost, and LightGBM are the real libraries, run in the browser by [Pyodide](https://pyodide.org).
- PyTorch is not available in Pyodide. `import torch` loads a small NumPy version made for these lessons. It matches PyTorch 2.4.1 in 52 of 52 comparisons, but it is not the full library.
- `transformers` and `sentence_transformers` are small versions too, using the real weights of two Hugging Face models.
- H2O is only explained, because it needs a Java server.
- The RAG lessons stop once the prompt is built. A large language model is too heavy to run here.

## Donate

Every lesson stays free. If the website helped you and you want to support it, donations are accepted through QRIS with any Indonesian bank or e-wallet app.

<img src="public/donate/qris.jpg" alt="QRIS Amba Network, Konter" width="300">

Check that the receiver is **Amba Network, Konter** before you pay. If it is not, cancel the payment and let me know.

## Contact

Have a question, found a mistake, or want a certain topic? Reach me here.

<img src="docs/icons/github.svg" alt="GitHub" width="20" align="center"> [AinurRizza67](https://github.com/AinurRizza67)

<img src="docs/icons/email.svg" alt="Email" width="20" align="center"> [nexusexd@gmail.com](mailto:nexusexd@gmail.com)
