import { argument, blobs, check, findCalls, numbers, numeric, parameter, slider, t, tex } from './helpers';
import type { Track } from './types';

const groups = blobs([[2, 2], [5, 5]], 24, 0.7);
const hours = [1, 2, 3, 4, 5, 6, 7, 8];
const marks = [35, 42, 50, 55, 66, 70, 79, 86];
const study = hours.map((hour, index) => [hour, marks[index], 0]);
const splitData = 'from sklearn.datasets import load_iris\nfrom sklearn.model_selection import train_test_split\n';

export const foundationsTrack: Track = {
  id: 'foundations',
  title: t('Machine learning foundations', 'Fondasi machine learning'),
  lessons: [
    {
      id: 'what-is-ml',
      title: t('Supervised and unsupervised', 'Supervised dan unsupervised'),
      goal: t('Tell the two learning styles apart by running both.', 'Membedakan dua gaya belajar dengan menjalankan keduanya.'),
      scene: 'plane',
      data: { points: groups, bounds: [0, 7, 0, 7] },
      brief: [
        { text: t('Classic programs follow rules that people write. Machine learning finds the rules from examples.', 'Program biasa mengikuti aturan yang ditulis manusia. Machine learning menemukan aturannya dari contoh.'), tex: tex`\hat{y} = f_\theta(x)` },
        { text: t('Supervised learning sees the answers. The colors are labels, and the model learns to predict them.', 'Supervised learning melihat jawabannya. Warna adalah label, dan model belajar menebaknya.'), tex: tex`\{(x_i, y_i)\}_{i=1}^{n}` },
        { text: t('Unsupervised learning gets no labels. It has to discover the groups by itself.', 'Unsupervised learning tidak mendapat label. Ia harus menemukan kelompoknya sendiri.'), tex: tex`\{x_i\}_{i=1}^{n}`, data: { points: groups.map(([x, y]) => [x, y, -1]) } },
      ],
      formula: [
        { tex: tex`\text{supervised: } \min_\theta \frac{1}{n}\sum_i \ell(f_\theta(x_i), y_i)`, note: t('Make predictions match the known answers.', 'Buat prediksi cocok dengan jawaban yang diketahui.') },
        { tex: tex`\text{unsupervised: find structure in } x_1, \dots, x_n`, note: t('There is no y, so the goal is grouping or compressing.', 'Tidak ada y, jadi tujuannya mengelompokkan atau meringkas.') },
      ],
      probe: 'viz = {"points": np.c_[X, groups], "bounds": [X[:,0].min()-1, X[:,0].max()+1, X[:,1].min()-1, X[:,1].max()+1]}',
      task: [
        t('Train the classifier with X and the labels y.', 'Latih classifier dengan X dan label y.'),
        t('Train KMeans with X only, because it is unsupervised.', 'Latih KMeans hanya dengan X, karena ia unsupervised.'),
      ],
      starter: 'import numpy as np\nfrom sklearn.datasets import make_blobs\nfrom sklearn.neighbors import KNeighborsClassifier\nfrom sklearn.cluster import KMeans\n\nX, y = make_blobs(n_samples=120, centers=2, cluster_std=1.0, random_state=3)\n\nclassifier = KNeighborsClassifier().fit(___, ___)\npredicted = classifier.predict(X)\n\nclusterer = KMeans(n_clusters=2, n_init=10, random_state=0).fit(___)\ngroups = clusterer.labels_\n\nprint("supervised accuracy:", (predicted == y).mean())\nprint("cluster sizes:", np.bincount(groups))\n',
      solution: 'import numpy as np\nfrom sklearn.datasets import make_blobs\nfrom sklearn.neighbors import KNeighborsClassifier\nfrom sklearn.cluster import KMeans\n\nX, y = make_blobs(n_samples=120, centers=2, cluster_std=1.0, random_state=3)\n\nclassifier = KNeighborsClassifier().fit(X, y)\npredicted = classifier.predict(X)\n\nclusterer = KMeans(n_clusters=2, n_init=10, random_state=0).fit(X)\ngroups = clusterer.labels_\n\nprint("supervised accuracy:", (predicted == y).mean())\nprint("cluster sizes:", np.bincount(groups))\n',
      checks: [
        check('(predicted == y).mean() > 0.9', 'The classifier learned from the labels', 'Classifier belajar dari label'),
        check('len(groups) == len(X) and _source.replace(" ", "").count("fit(X,y)") == 1', 'KMeans received only X', 'KMeans hanya menerima X'),
      ],
      hints: [
        t('fit takes the features first, then the labels.', 'fit menerima fitur dulu, lalu label.'),
        t('KMeans gets one argument.', 'KMeans menerima satu argumen.'),
      ],
    },
    {
      id: 'split',
      title: t('Train and test split', 'Membagi data latih dan data uji'),
      goal: t('Test a model on data it has never seen.', 'Menguji model dengan data yang belum pernah dilihatnya.'),
      scene: 'bars',
      data: { labels: [t('train', 'latih'), t('test', 'uji')], values: [80, 20] },
      brief: [
        { text: t('A student who sees the exam beforehand proves nothing. The same is true for a model.', 'Murid yang sudah melihat soal ujian tidak membuktikan apa-apa. Model pun begitu.') },
        { text: t('Hide part of the data. Train on the rest, then score once on the hidden part.', 'Sembunyikan sebagian data. Latih dengan sisanya, lalu nilai sekali pada bagian yang disembunyikan.'), tex: tex`D = D_{train} \cup D_{test}` },
        { text: t('Leakage is when test information slips into training, such as fitting a scaler on all data. The score looks great and is false.', 'Leakage terjadi saat informasi data uji bocor ke pelatihan, misalnya melatih scaler dengan semua data. Skornya tampak hebat padahal palsu.') },
      ],
      formula: [
        { tex: tex`D_{train} \cap D_{test} = \varnothing`, note: t('No sample may be in both parts.', 'Tidak boleh ada sampel yang berada di kedua bagian.') },
        { tex: tex`z_{test} = \frac{x_{test} - \mu_{train}}{\sigma_{train}}`, note: t('Scale the test data with numbers learned from the training data only.', 'Skalakan data uji dengan angka yang dipelajari dari data latih saja.') },
      ],
      live: (analysis) => {
        const size = numeric(argument(findCalls(analysis, 'train_test_split')[0], 'test_size'));
        return size && size > 0 && size < 1 ? { values: [Math.round((1 - size) * 100), Math.round(size * 100)] } : {};
      },
      probe: 'viz = {"values": [len(X_train), len(X_test)]}',
      task: [
        t('Hold out 20 percent for testing and keep class balance with stratify.', 'Sisihkan 20 persen untuk pengujian dan jaga keseimbangan kelas dengan stratify.'),
        t('Fit the scaler on the training data only.', 'Latih scaler hanya dengan data latih.'),
      ],
      starter: `${splitData}from sklearn.preprocessing import StandardScaler\n\nX, y = load_iris(return_X_y=True)\n\nX_train, X_test, y_train, y_test = train_test_split(\n    X, y, test_size=___, stratify=___, random_state=0\n)\n\nscaler = StandardScaler().fit(___)\nX_train_scaled = scaler.transform(X_train)\nX_test_scaled = scaler.transform(X_test)\n\nprint(len(X_train), len(X_test))\n`,
      solution: `${splitData}from sklearn.preprocessing import StandardScaler\n\nX, y = load_iris(return_X_y=True)\n\nX_train, X_test, y_train, y_test = train_test_split(\n    X, y, test_size=0.2, stratify=y, random_state=0\n)\n\nscaler = StandardScaler().fit(X_train)\nX_train_scaled = scaler.transform(X_train)\nX_test_scaled = scaler.transform(X_test)\n\nprint(len(X_train), len(X_test))\n`,
      checks: [
        check('len(X_test) == 30 and len(X_train) == 120', 'The split is 120 and 30', 'Pembagiannya 120 dan 30'),
        check('sorted(y_test.tolist()).count(0) == 10 and y_test.tolist().count(1) == 10', 'Each class has 10 test samples', 'Setiap kelas punya 10 sampel uji'),
        check('abs(scaler.mean_ - X_train.mean(0)).max() < 1e-9', 'The scaler saw only training data', 'Scaler hanya melihat data latih'),
      ],
      hints: [
        t('test_size is a fraction, so 20 percent is 0.2.', 'test_size adalah pecahan, jadi 20 persen adalah 0.2.'),
        t('stratify receives the labels.', 'stratify menerima label.'),
      ],
    },
    {
      id: 'linear-regression',
      title: t('Linear regression', 'Regresi linear'),
      goal: t('Fit a line and read its error.', 'Mencocokkan garis dan membaca error-nya.'),
      scene: 'plane',
      data: { points: study, bounds: [0, 9, 20, 95], line: [7.3, 27.5], residuals: true, xlabel: t('study hours', 'jam belajar'), ylabel: t('score', 'nilai') },
      brief: [
        { text: t('Study hours and scores seem to follow a line. Regression looks for the line that fits best.', 'Jam belajar dan nilai tampak mengikuti garis. Regresi mencari garis yang paling pas.'), tex: tex`\hat{y} = wx + b`, data: { line: [3, 40] } },
        { text: t('Each vertical gap is a residual, the mistake for one student.', 'Setiap selisih tegak adalah residual, yaitu kesalahan untuk satu siswa.'), tex: tex`e_i = y_i - \hat{y}_i`, data: { line: [5, 34] } },
        { text: t('The best line makes the average squared mistake as small as possible.', 'Garis terbaik membuat rata-rata kuadrat kesalahan sekecil mungkin.'), tex: tex`\text{MSE} = \frac{1}{n}\sum_i e_i^2`, data: { line: [7.3, 27.5] } },
      ],
      formula: [
        { tex: tex`L(w, b) = \frac{1}{n}\sum_{i=1}^{n}(y_i - w x_i - b)^2`, note: t('Start from the mean squared error.', 'Mulai dari rata-rata kuadrat error.') },
        { tex: tex`\frac{\partial L}{\partial b} = 0 \;\Rightarrow\; b = \bar{y} - w\bar{x}`, note: t('At the lowest point the slope is zero. The best line passes through the means.', 'Di titik terendah kemiringannya nol. Garis terbaik melewati titik rata-rata.') },
        { tex: tex`w = \frac{\sum_i (x_i - \bar{x})(y_i - \bar{y})}{\sum_i (x_i - \bar{x})^2}`, note: t('Insert b and solve for w: how x and y move together, divided by how much x moves.', 'Masukkan b lalu selesaikan w: seberapa x dan y bergerak bersama, dibagi seberapa banyak x bergerak.') },
        {
          tex: ({ w, b }) => tex`\text{MSE}(${w}, ${b}) = ${(study.reduce((sum, [x, y]) => sum + (y - w * x - b) ** 2, 0) / study.length).toFixed(2)}`,
          note: t('Try to beat it by hand. The best possible value is about 1.14.', 'Coba kecilkan dengan tanganmu. Nilai terbaik yang mungkin sekitar 1.14.'),
        },
      ],
      sliders: [slider('w', t('Slope w', 'Kemiringan w'), 0, 12, 0.1, 4), slider('b', t('Intercept b', 'Titik potong b'), 0, 60, 0.5, 40)],
      fromSliders: ({ w, b }) => ({ line: [w, b] }),
      live: (analysis) => {
        const x = numbers(analysis.values?.hours);
        const y = numbers(analysis.values?.scores);
        return x && y && x.length === y.length ? { points: x.map((value, index) => [value, y[index], 0]) } : {};
      },
      probe: 'viz = {"line": [w, b], "points": [[h, s, 0] for h, s in zip(hours, scores)]}',
      task: [
        t('Fit the model on X and y.', 'Latih model dengan X dan y.'),
        t('Compute the mean squared error yourself with NumPy.', 'Hitung sendiri mean squared error dengan NumPy.'),
      ],
      starter: 'import numpy as np\nfrom sklearn.linear_model import LinearRegression\n\nhours = [1, 2, 3, 4, 5, 6, 7, 8]\nscores = [35, 42, 50, 55, 66, 70, 79, 86]\n\nX = np.array(hours).reshape(-1, 1)\ny = np.array(scores)\n\nmodel = LinearRegression().fit(___, ___)\nw = model.coef_[0]\nb = model.intercept_\n\npredicted = model.predict(X)\nmse = np.mean(___)\n\nprint(f"score = {w:.2f} * hours + {b:.2f}")\nprint(f"MSE = {mse:.2f}")\n',
      solution: 'import numpy as np\nfrom sklearn.linear_model import LinearRegression\n\nhours = [1, 2, 3, 4, 5, 6, 7, 8]\nscores = [35, 42, 50, 55, 66, 70, 79, 86]\n\nX = np.array(hours).reshape(-1, 1)\ny = np.array(scores)\n\nmodel = LinearRegression().fit(X, y)\nw = model.coef_[0]\nb = model.intercept_\n\npredicted = model.predict(X)\nmse = np.mean((y - predicted) ** 2)\n\nprint(f"score = {w:.2f} * hours + {b:.2f}")\nprint(f"MSE = {mse:.2f}")\n',
      checks: [
        check('abs(w - np.polyfit(hours, scores, 1)[0]) < 1e-6', 'The slope is the best fit', 'Kemiringannya adalah yang paling pas'),
        check('abs(mse - np.mean((y - model.predict(X)) ** 2)) < 1e-9', 'The MSE is correct', 'MSE benar'),
      ],
      hints: [
        t('X must be a table with one column. That is why reshape(-1, 1) is there.', 'X harus berupa tabel dengan satu kolom. Itu sebabnya ada reshape(-1, 1).'),
        t('Square the difference between y and predicted, then np.mean averages it.', 'Kuadratkan selisih y dan predicted, lalu np.mean merata-ratakannya.'),
      ],
    },
    {
      id: 'logistic-regression',
      title: t('Logistic regression', 'Regresi logistik'),
      goal: t('Turn a line into a probability of yes or no.', 'Mengubah garis menjadi peluang ya atau tidak.'),
      scene: 'sigmoid',
      data: { weight: 1.5, bias: -6, xmin: 0, xmax: 8, points: [[1, 0], [2, 0], [3, 0], [3.5, 1], [4.5, 0], [5, 1], [6, 1], [7, 1]] },
      brief: [
        { text: t('A line can give 1.4 or -0.3, which are not probabilities. We need to bend it into the range 0 to 1.', 'Garis bisa menghasilkan 1.4 atau -0.3, yang bukan probabilitas. Kita perlu membengkokkannya ke rentang 0 sampai 1.'), tex: tex`z = wx + b` },
        { text: t('The sigmoid does the bending. Large z approaches 1, very negative z approaches 0.', 'Sigmoid yang membengkokkannya. Nilai z besar mendekati 1, nilai z sangat negatif mendekati 0.'), tex: tex`\sigma(z) = \frac{1}{1 + e^{-z}}`, data: { weight: 3, bias: -12 } },
        { text: t('Choose a threshold, usually 0.5, to turn the probability into a decision.', 'Pilih ambang batas, biasanya 0.5, untuk mengubah probabilitas menjadi keputusan.'), tex: tex`\hat{y} = 1 \text{ if } \sigma(z) \ge 0.5` },
      ],
      formula: [
        { tex: tex`\log\frac{p}{1 - p} = wx + b`, note: t('Assume the log of the odds is a line.', 'Anggap logaritma dari odds adalah sebuah garis.') },
        { tex: tex`\frac{p}{1 - p} = e^{wx + b}`, note: t('Undo the logarithm.', 'Hilangkan logaritmanya.') },
        { tex: tex`p = \frac{1}{1 + e^{-(wx + b)}} = \sigma(wx + b)`, note: t('Solve for p and the sigmoid appears by itself.', 'Selesaikan untuk p dan sigmoid muncul dengan sendirinya.') },
        { tex: ({ weight, bias }) => tex`x_{0.5} = -\frac{b}{w} = ${(-bias / weight).toFixed(2)}`, note: t('The input where the model is exactly undecided.', 'Masukan yang membuat model tepat ragu-ragu.') },
      ],
      sliders: [slider('weight', t('Weight w', 'Bobot w'), 0.2, 5, 0.1, 1.5), slider('bias', t('Bias b', 'Bias b'), -20, 2, 0.5, -6)],
      probe: 'viz = {"weight": model.coef_[0][0], "bias": model.intercept_[0], "points": [[h, p] for h, p in zip(hours, passed)]}',
      task: [
        t('Write the sigmoid function.', 'Tulis fungsi sigmoid.'),
        t('Use the learned weight and bias to compute the chance of passing after 4 hours.', 'Pakai bobot dan bias hasil belajar untuk menghitung peluang lulus setelah 4 jam.'),
      ],
      starter: 'import numpy as np\nfrom sklearn.linear_model import LogisticRegression\n\nhours = [1, 2, 3, 3.5, 4.5, 5, 6, 7]\npassed = [0, 0, 0, 1, 0, 1, 1, 1]\n\n\ndef sigmoid(z):\n    return ___\n\n\nX = np.array(hours).reshape(-1, 1)\nmodel = LogisticRegression().fit(X, passed)\n\nz = model.coef_[0][0] * ___ + model.intercept_[0]\nprobability = sigmoid(z)\n\nprint(probability)\nprint(model.predict_proba([[4]])[0][1])\n',
      solution: 'import numpy as np\nfrom sklearn.linear_model import LogisticRegression\n\nhours = [1, 2, 3, 3.5, 4.5, 5, 6, 7]\npassed = [0, 0, 0, 1, 0, 1, 1, 1]\n\n\ndef sigmoid(z):\n    return 1 / (1 + np.exp(-z))\n\n\nX = np.array(hours).reshape(-1, 1)\nmodel = LogisticRegression().fit(X, passed)\n\nz = model.coef_[0][0] * 4 + model.intercept_[0]\nprobability = sigmoid(z)\n\nprint(probability)\nprint(model.predict_proba([[4]])[0][1])\n',
      checks: [
        check('sigmoid(0) == 0.5 and sigmoid(20) > 0.99 and sigmoid(-20) < 0.01', 'The sigmoid bends to 0 and 1', 'Sigmoid membengkok ke 0 dan 1'),
        check('abs(probability - model.predict_proba([[4]])[0][1]) < 1e-9', 'Your result equals scikit-learn', 'Hasilmu sama dengan scikit-learn'),
      ],
      hints: [
        t('np.exp(-z) is e to the power of minus z.', 'np.exp(-z) adalah e pangkat minus z.'),
        t('The input is the number of hours: 4.', 'Masukannya adalah jumlah jam: 4.'),
      ],
    },
    {
      id: 'evaluation',
      title: t('Precision, recall, and F1', 'Precision, recall, dan F1'),
      goal: t('See why accuracy alone can fool you.', 'Memahami kenapa akurasi saja bisa menipu.'),
      scene: 'confusion',
      data: { tp: 40, fp: 10, fn: 5, tn: 45 },
      brief: [
        { text: t('A confusion matrix counts four outcomes: right and wrong, for each class.', 'Confusion matrix menghitung empat hasil: benar dan salah, untuk tiap kelas.') },
        { text: t('Precision asks: of everything flagged, how much was right? Recall asks: of everything real, how much was found?', 'Precision bertanya: dari semua yang ditandai, berapa yang benar? Recall bertanya: dari semua yang nyata, berapa yang ditemukan?'), tex: tex`P = \frac{TP}{TP + FP} \quad R = \frac{TP}{TP + FN}` },
        { text: t('If 95 of 100 patients are healthy, always answering healthy is 95 percent accurate and finds nobody who is sick.', 'Kalau 95 dari 100 pasien sehat, selalu menjawab sehat punya akurasi 95 persen dan tidak menemukan satu pun yang sakit.'), data: { tp: 0, fp: 0, fn: 5, tn: 95 } },
      ],
      formula: [
        { tex: tex`\text{accuracy} = \frac{TP + TN}{TP + TN + FP + FN}`, note: t('The share of correct answers. Misleading when classes are unbalanced.', 'Porsi jawaban benar. Menyesatkan jika kelasnya tidak seimbang.') },
        { tex: ({ tp, fp, fn }) => tex`P = \frac{${tp}}{${tp + fp}} = ${tp + fp ? (tp / (tp + fp)).toFixed(3) : tex`\text{?}`} \quad R = \frac{${tp}}{${tp + fn}} = ${tp + fn ? (tp / (tp + fn)).toFixed(3) : tex`\text{?}`}`, note: t('Move the sliders and watch them trade places.', 'Geser slider dan lihat keduanya saling bertukar.') },
        { tex: tex`F_1 = \frac{2PR}{P + R}`, note: t('The harmonic mean is high only when both are high.', 'Rata-rata harmonik hanya tinggi jika keduanya tinggi.') },
      ],
      sliders: [slider('tp', t('True positives', 'True positive'), 0, 60, 1, 40), slider('fp', t('False positives', 'False positive'), 0, 60, 1, 10), slider('fn', t('False negatives', 'False negative'), 0, 60, 1, 5)],
      probe: 'viz = {"tp": tp, "fp": fp, "fn": fn, "tn": int(np.sum((actual == 0) & (predicted == 0)))}',
      task: [
        t('Count the false positives and false negatives.', 'Hitung false positive dan false negative.'),
        t('Compute precision, recall, and F1.', 'Hitung precision, recall, dan F1.'),
      ],
      starter: 'import numpy as np\nfrom sklearn.metrics import f1_score\n\nactual = np.array([1, 1, 1, 1, 0, 0, 0, 0, 0, 1])\npredicted = np.array([1, 1, 0, 1, 0, 1, 0, 0, 0, 0])\n\ntp = int(np.sum((actual == 1) & (predicted == 1)))\nfp = int(np.sum((actual == ___) & (predicted == ___)))\nfn = int(np.sum((actual == ___) & (predicted == ___)))\n\nprecision = tp / ___\nrecall = tp / ___\nf1 = 2 * precision * recall / (precision + recall)\n\nprint(precision, recall, f1)\nprint(f1_score(actual, predicted))\n',
      solution: 'import numpy as np\nfrom sklearn.metrics import f1_score\n\nactual = np.array([1, 1, 1, 1, 0, 0, 0, 0, 0, 1])\npredicted = np.array([1, 1, 0, 1, 0, 1, 0, 0, 0, 0])\n\ntp = int(np.sum((actual == 1) & (predicted == 1)))\nfp = int(np.sum((actual == 0) & (predicted == 1)))\nfn = int(np.sum((actual == 1) & (predicted == 0)))\n\nprecision = tp / (tp + fp)\nrecall = tp / (tp + fn)\nf1 = 2 * precision * recall / (precision + recall)\n\nprint(precision, recall, f1)\nprint(f1_score(actual, predicted))\n',
      checks: [
        check('(tp, fp, fn) == (3, 1, 2)', 'The counts are 3, 1, and 2', 'Hitungannya 3, 1, dan 2'),
        check('precision == 0.75 and recall == 0.6', 'Precision is 0.75 and recall is 0.6', 'Precision 0.75 dan recall 0.6'),
        check('abs(f1 - f1_score(actual, predicted)) < 1e-9', 'F1 equals scikit-learn', 'F1 sama dengan scikit-learn'),
      ],
      hints: [
        t('A false positive is predicted 1 while the truth is 0.', 'False positive berarti ditebak 1 padahal sebenarnya 0.'),
        t('Precision divides by tp + fp, recall by tp + fn. Keep the parentheses.', 'Precision dibagi tp + fp, recall dibagi tp + fn. Jangan lupa tanda kurung.'),
      ],
    },
  ],
  challenge: {
    id: 'challenge-foundations',
    title: t('Honest first model', 'Model pertama yang jujur'),
    goal: t('Split, scale, train, and score without leakage.', 'Membagi, menskalakan, melatih, dan menilai tanpa kebocoran.'),
    scene: 'confusion',
    data: { tp: 0, fp: 0, fn: 0, tn: 0 },
    brief: [{ text: t('The breast cancer dataset has 30 features. Build the complete path from raw data to a test score.', 'Dataset kanker payudara punya 30 fitur. Bangun jalur lengkap dari data mentah sampai skor uji.') }],
    formula: [{ tex: tex`\text{split} \rightarrow \text{fit scaler} \rightarrow \text{fit model} \rightarrow \text{score}`, note: t('A pipeline keeps this order for you.', 'Pipeline menjaga urutan ini untukmu.') }],
    live: parameter('train_test_split', 'random_state', 'seed'),
    probe: 'from sklearn.metrics import confusion_matrix as _cm\n_m = _cm(y_test, model.predict(X_test), labels=[1, 0])\nviz = {"tp": _m[0][0], "fn": _m[0][1], "fp": _m[1][0], "tn": _m[1][1]}',
    task: [
      t('Split with test_size 0.25 into X_train, X_test, y_train, y_test.', 'Bagi dengan test_size 0.25 menjadi X_train, X_test, y_train, y_test.'),
      t('Create model as a pipeline of StandardScaler and LogisticRegression, then fit it.', 'Buat model berupa pipeline StandardScaler dan LogisticRegression, lalu latih.'),
      t('Store the test accuracy in accuracy. It must exceed 0.95.', 'Simpan akurasi uji di accuracy. Nilainya harus lebih dari 0.95.'),
    ],
    starter: 'from sklearn.datasets import load_breast_cancer\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.preprocessing import StandardScaler\n\nX, y = load_breast_cancer(return_X_y=True)\n\naccuracy = 0\nprint(accuracy)\n',
    solution: 'from sklearn.datasets import load_breast_cancer\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.preprocessing import StandardScaler\n\nX, y = load_breast_cancer(return_X_y=True)\nX_train, X_test, y_train, y_test = train_test_split(\n    X, y, test_size=0.25, stratify=y, random_state=0\n)\n\nmodel = make_pipeline(StandardScaler(), LogisticRegression())\nmodel.fit(X_train, y_train)\n\naccuracy = model.score(X_test, y_test)\nprint(accuracy)\n',
    checks: [
      check('len(X_test) == 143 and len(X_train) == 426', 'A quarter of the data is held out', 'Seperempat data disisihkan'),
      check('[type(s).__name__ for _, s in model.steps] == ["StandardScaler", "LogisticRegression"]', 'The scaler sits inside the pipeline', 'Scaler berada di dalam pipeline'),
      check('accuracy > 0.95 and abs(accuracy - model.score(X_test, y_test)) < 1e-9', 'The real test accuracy is above 0.95', 'Akurasi uji yang sebenarnya di atas 0.95'),
    ],
    hints: [
      t('make_pipeline(StandardScaler(), LogisticRegression()) behaves like one model.', 'make_pipeline(StandardScaler(), LogisticRegression()) berperilaku seperti satu model.'),
      t('If the score is just below, add stratify=y to keep the classes balanced.', 'Kalau skornya sedikit di bawah, tambahkan stratify=y agar kelasnya seimbang.'),
    ],
  },
};

