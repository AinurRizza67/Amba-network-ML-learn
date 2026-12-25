import { argument, blobs, boundaryProbe, check, findCalls, numeric, parameter, slider, t, tex } from './helpers';
import type { Track } from './types';

const flowers = blobs([[2, 2], [4, 4.6], [6, 2.4]], 14, 0.75);
const cancer = 'from sklearn.datasets import load_breast_cancer\nfrom sklearn.model_selection import train_test_split\n';
const cancerSplit = 'X, y = load_breast_cancer(return_X_y=True)\nX_train, X_test, y_train, y_test = train_test_split(\n    X, y, stratify=y, random_state=0\n)\n';

export const classicTrack: Track = {
  id: 'classic',
  title: t('Classic and tabular models', 'Model klasik dan tabular'),
  lessons: [
    {
      id: 'knn',
      title: t('K-nearest neighbors', 'K-nearest neighbors'),
      goal: t('Classify by asking the closest samples.', 'Mengklasifikasi dengan bertanya pada sampel terdekat.'),
      scene: 'plane',
      data: { points: flowers, bounds: [0, 8, 0, 7], query: [4, 3.2], k: 5 },
      brief: [
        { text: t('A new point arrives without a label. KNN looks at the training points around it.', 'Titik baru datang tanpa label. KNN melihat titik latih di sekitarnya.'), data: { k: 0 } },
        { text: t('It measures the distance to every point and keeps the k closest.', 'Ia mengukur jarak ke semua titik dan mengambil k yang terdekat.'), tex: tex`d(\vec{q}, \vec{x}_i) = \|\vec{q} - \vec{x}_i\|`, data: { k: 3 } },
        { text: t('The neighbors vote. A small k follows noise, a large k blurs the borders.', 'Para tetangga memberi suara. Nilai k kecil mengikuti derau, k besar mengaburkan batas.'), tex: tex`\hat{y} = \operatorname{mode}\{y_i : i \in N_k(\vec{q})\}`, data: { k: 9 } },
      ],
      formula: [
        { tex: tex`d_i = \sqrt{\sum_j (q_j - x_{ij})^2}`, note: t('Euclidean distance from the math track, for every training point.', 'Jarak Euclidean dari track matematika, untuk setiap titik latih.') },
        { tex: tex`N_k(\vec{q}) = \text{the } k \text{ smallest } d_i`, note: t('Keep the closest k.', 'Ambil k yang terdekat.') },
        { tex: tex`P(y = c \mid \vec{q}) = \frac{1}{k}\sum_{i \in N_k} \mathbb{1}[y_i = c]`, note: t('The share of votes is the predicted probability.', 'Porsi suara adalah probabilitas prediksinya.') },
      ],
      sliders: [slider('k', t('Neighbors k', 'Tetangga k'), 1, 15, 2, 5), slider('qx', t('Query, horizontal', 'Titik baru, mendatar'), 1, 7, 0.2, 4), slider('qy', t('Query, vertical', 'Titik baru, tegak'), 1, 6, 0.2, 3.2)],
      fromSliders: ({ k, qx, qy }) => ({ k, query: [qx, qy] }),
      live: parameter('KNeighborsClassifier', 'n_neighbors', 'k', 0),
      probe: `${boundaryProbe('model.predict(_G)')}\nviz.update({"query": [4.9, 1.6], "k": model.n_neighbors, "xlabel": {"en": "petal length", "id": "panjang mahkota"}, "ylabel": {"en": "petal width", "id": "lebar mahkota"}})`,
      task: [
        t('Create a classifier with 5 neighbors.', 'Buat classifier dengan 5 tetangga.'),
        t('Train it on the training data and score it on the test data.', 'Latih dengan data latih dan nilai dengan data uji.'),
      ],
      starter: 'from sklearn.datasets import load_iris\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.neighbors import KNeighborsClassifier\n\niris = load_iris()\nX, y = iris.data[:, 2:4], iris.target\nX_train, X_test, y_train, y_test = train_test_split(\n    X, y, stratify=y, random_state=0\n)\n\nmodel = KNeighborsClassifier(n_neighbors=___)\nmodel.fit(___, ___)\naccuracy = model.score(___, ___)\n\nprint(accuracy)\nprint(iris.target_names[model.predict([[4.9, 1.6]])])\n',
      solution: 'from sklearn.datasets import load_iris\nfrom sklearn.model_selection import train_test_split\nfrom sklearn.neighbors import KNeighborsClassifier\n\niris = load_iris()\nX, y = iris.data[:, 2:4], iris.target\nX_train, X_test, y_train, y_test = train_test_split(\n    X, y, stratify=y, random_state=0\n)\n\nmodel = KNeighborsClassifier(n_neighbors=5)\nmodel.fit(X_train, y_train)\naccuracy = model.score(X_test, y_test)\n\nprint(accuracy)\nprint(iris.target_names[model.predict([[4.9, 1.6]])])\n',
      checks: [
        check('model.n_neighbors == 5', 'k is 5', 'k bernilai 5'),
        check('model.n_samples_fit_ == len(X_train)', 'It trained on the training data', 'Dilatih dengan data latih'),
        check('abs(accuracy - model.score(X_test, y_test)) < 1e-9 and accuracy > 0.9', 'Scored on the test data', 'Dinilai dengan data uji'),
      ],
      hints: [
        t('fit uses X_train and y_train. score uses X_test and y_test.', 'fit memakai X_train dan y_train. score memakai X_test dan y_test.'),
        t('Change n_neighbors in the editor and watch the circle in the visual react before you run.', 'Ubah n_neighbors di editor dan lihat lingkaran di visual bereaksi sebelum kode dijalankan.'),
      ],
    },
    {
      id: 'decision-tree',
      title: t('Decision tree', 'Decision tree'),
      goal: t('Split data with yes or no questions.', 'Memecah data dengan pertanyaan ya atau tidak.'),
      scene: 'tree',
      data: {
        nodes: [
          { left: 1, right: 2, text: 'petal width <= 0.8', counts: [50, 50, 50] },
          { left: -1, right: -1, text: 'setosa', counts: [50, 0, 0] },
          { left: 3, right: 4, text: 'petal width <= 1.75', counts: [0, 50, 50] },
          { left: -1, right: -1, text: 'versicolor', counts: [0, 49, 5] },
          { left: -1, right: -1, text: 'virginica', counts: [0, 1, 45] },
        ],
        depth: 2,
      },
      brief: [
        { text: t('A tree asks one question at a time and sends each sample left or right.', 'Pohon bertanya satu per satu dan mengirim tiap sampel ke kiri atau ke kanan.'), data: { depth: 0 } },
        { text: t('It picks the question that makes the groups purest. Gini measures the remaining mix.', 'Ia memilih pertanyaan yang membuat kelompok paling murni. Gini mengukur campuran yang tersisa.'), tex: tex`G = 1 - \sum_c p_c^2`, data: { depth: 1 } },
        { text: t('A deep tree can memorize every sample. Limiting its depth keeps the rules general.', 'Pohon yang dalam bisa menghafal setiap sampel. Membatasi kedalamannya menjaga aturan tetap umum.'), data: { depth: 2 } },
      ],
      formula: [
        { tex: tex`G = 1 - \sum_c p_c^2`, note: t('0 means the group has one class only.', '0 berarti kelompok hanya berisi satu kelas.') },
        { tex: tex`G_{root} = 1 - 3\left(\tfrac{1}{3}\right)^2 = 0.667`, note: t('Three equal classes at the start.', 'Tiga kelas yang sama banyak di awal.') },
        { tex: tex`G_{split} = \tfrac{50}{150}\cdot 0 + \tfrac{100}{150}\cdot 0.5 = 0.333`, note: t('After the first question, setosa is separated completely.', 'Setelah pertanyaan pertama, setosa terpisah sepenuhnya.') },
        { tex: tex`\text{gain} = 0.667 - 0.333 = 0.333`, note: t('The tree keeps the question with the largest gain.', 'Pohon memilih pertanyaan dengan gain terbesar.') },
      ],
      live: parameter('DecisionTreeClassifier', 'max_depth', 'depth'),
      probe: '_t = model.tree_\nviz = {"depth": 9, "nodes": [{"left": int(_t.children_left[i]), "right": int(_t.children_right[i]), "text": iris.feature_names[_t.feature[i]].replace(" (cm)", "") + " <= " + str(round(float(_t.threshold[i]), 2)) if _t.children_left[i] >= 0 else str(iris.target_names[_t.value[i][0].argmax()]), "counts": (_t.value[i][0] * _t.n_node_samples[i]).round().tolist()} for i in range(min(_t.node_count, 31))]}',
      task: [
        t('Limit the tree to a depth of 2.', 'Batasi kedalaman pohon menjadi 2.'),
        t('Complete the Gini function from class proportions.', 'Lengkapi fungsi Gini dari proporsi kelas.'),
      ],
      starter: 'import numpy as np\nfrom sklearn.datasets import load_iris\nfrom sklearn.tree import DecisionTreeClassifier\n\n\ndef gini(counts):\n    p = np.array(counts) / np.sum(counts)\n    return 1 - ___\n\n\niris = load_iris()\nmodel = DecisionTreeClassifier(max_depth=___, random_state=0)\nmodel.fit(iris.data, iris.target)\n\nprint(gini([50, 50, 50]))\nprint(gini([50, 0, 0]))\nprint(model.score(iris.data, iris.target))\n',
      solution: 'import numpy as np\nfrom sklearn.datasets import load_iris\nfrom sklearn.tree import DecisionTreeClassifier\n\n\ndef gini(counts):\n    p = np.array(counts) / np.sum(counts)\n    return 1 - np.sum(p ** 2)\n\n\niris = load_iris()\nmodel = DecisionTreeClassifier(max_depth=2, random_state=0)\nmodel.fit(iris.data, iris.target)\n\nprint(gini([50, 50, 50]))\nprint(gini([50, 0, 0]))\nprint(model.score(iris.data, iris.target))\n',
      checks: [
        check('abs(gini([50, 50, 50]) - 2 / 3) < 1e-9 and gini([50, 0, 0]) == 0', 'Gini is 0.667 when mixed and 0 when pure', 'Gini 0.667 saat campur dan 0 saat murni'),
        check('model.get_depth() == 2', 'The tree has depth 2', 'Pohon punya kedalaman 2'),
      ],
      hints: [
        t('Square every proportion, then sum them with np.sum.', 'Kuadratkan setiap proporsi, lalu jumlahkan dengan np.sum.'),
        t('max_depth=2 allows two questions in a row.', 'max_depth=2 mengizinkan dua pertanyaan berurutan.'),
      ],
    },
    {
      id: 'random-forest',
      title: t('Random forest', 'Random forest'),
      goal: t('Let many different trees vote.', 'Membiarkan banyak pohon yang berbeda memberi suara.'),
      scene: 'forest',
      data: { trees: 25, votes: [1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1] },
      brief: [
        { text: t('One tree is unstable. A small change in the data can grow a very different tree.', 'Satu pohon tidak stabil. Perubahan kecil pada data bisa menumbuhkan pohon yang sangat berbeda.'), data: { trees: 1 } },
        { text: t('Give every tree a random sample of rows and let it see only some features at each question.', 'Beri setiap pohon sampel baris acak dan izinkan ia melihat hanya sebagian fitur pada tiap pertanyaan.'), data: { trees: 9 } },
        { text: t('Their mistakes differ, so the majority vote is steadier than any single tree.', 'Kesalahan mereka berbeda-beda, jadi suara terbanyak lebih stabil daripada satu pohon mana pun.'), tex: tex`\hat{y} = \operatorname{mode}(T_1(x), \dots, T_B(x))`, data: { trees: 25 } },
      ],
      formula: [
        { tex: tex`\hat{f}(x) = \frac{1}{B}\sum_{b=1}^{B} T_b(x)`, note: t('Average the trees.', 'Rata-ratakan pohon-pohonnya.') },
        { tex: tex`\operatorname{Var}(\hat{f}) = \rho\sigma^2 + \frac{1 - \rho}{B}\sigma^2`, note: t('More trees remove the second part. Randomness lowers the correlation and shrinks the first.', 'Menambah pohon menghapus bagian kedua. Keacakan menurunkan korelasi dan mengecilkan bagian pertama.') },
      ],
      live: parameter('RandomForestClassifier', 'n_estimators', 'trees', 0),
      probe: '_v = [int(tree.predict(X_test[:1])[0]) for tree in forest.estimators_]\nviz = {"trees": len(_v), "votes": _v}',
      task: [
        t('Build a forest of 100 trees.', 'Buat hutan berisi 100 pohon.'),
        t('Find the index of the most important feature.', 'Cari indeks fitur yang paling penting.'),
      ],
      starter: `import numpy as np\n${cancer}from sklearn.ensemble import RandomForestClassifier\nfrom sklearn.tree import DecisionTreeClassifier\n\n${cancerSplit}\ntree = DecisionTreeClassifier(random_state=0).fit(X_train, y_train)\nforest = RandomForestClassifier(n_estimators=___, random_state=0)\nforest.fit(X_train, y_train)\n\nbest = np.argmax(forest.___)\n\nprint("tree  :", tree.score(X_test, y_test))\nprint("forest:", forest.score(X_test, y_test))\nprint(load_breast_cancer().feature_names[best])\n`,
      solution: `import numpy as np\n${cancer}from sklearn.ensemble import RandomForestClassifier\nfrom sklearn.tree import DecisionTreeClassifier\n\n${cancerSplit}\ntree = DecisionTreeClassifier(random_state=0).fit(X_train, y_train)\nforest = RandomForestClassifier(n_estimators=100, random_state=0)\nforest.fit(X_train, y_train)\n\nbest = np.argmax(forest.feature_importances_)\n\nprint("tree  :", tree.score(X_test, y_test))\nprint("forest:", forest.score(X_test, y_test))\nprint(load_breast_cancer().feature_names[best])\n`,
      checks: [
        check('len(forest.estimators_) == 100', 'The forest has 100 trees', 'Hutannya berisi 100 pohon'),
        check('int(best) == int(np.argmax(forest.feature_importances_))', 'The most important feature is found', 'Fitur terpenting ditemukan'),
      ],
      hints: [
        t('Attributes learned during fit end with an underscore.', 'Atribut yang dipelajari saat fit diakhiri garis bawah.'),
        t('The attribute is feature_importances_.', 'Atributnya adalah feature_importances_.'),
      ],
    },
    {
      id: 'boosting',
      title: t('XGBoost and LightGBM', 'XGBoost dan LightGBM'),
      goal: t('Train trees that fix the mistakes of earlier trees.', 'Melatih pohon yang memperbaiki kesalahan pohon sebelumnya.'),
      scene: 'curves',
      data: {
        series: [
          { name: t('train', 'latih'), values: [0.52, 0.41, 0.33, 0.27, 0.22, 0.18, 0.15, 0.12, 0.1, 0.08, 0.07, 0.06] },
          { name: t('test', 'uji'), values: [0.54, 0.44, 0.37, 0.31, 0.27, 0.24, 0.21, 0.19, 0.17, 0.16, 0.155, 0.15] },
        ],
        xlabel: t('boosting round', 'putaran boosting'),
      },
      brief: [
        { text: t('A forest grows trees side by side. Boosting grows them in a line, each one correcting what is still wrong.', 'Random forest menumbuhkan pohon berdampingan. Boosting menumbuhkannya berurutan, tiap pohon memperbaiki yang masih salah.') },
        { text: t('The learning rate shrinks each correction, so the model improves in small, safe steps.', 'Learning rate mengecilkan tiap koreksi, sehingga model membaik dengan langkah kecil yang aman.'), tex: tex`F_m(x) = F_{m-1}(x) + \eta\, h_m(x)` },
        { text: t('XGBoost and LightGBM are fast versions of this idea. H2O offers it too, but needs a Java server, so it runs on your computer and not here.', 'XGBoost dan LightGBM adalah versi cepat dari ide ini. H2O juga menyediakannya, tetapi butuh server Java, jadi ia berjalan di komputermu dan tidak di sini.') },
      ],
      formula: [
        { tex: tex`r_i = -\frac{\partial \ell(y_i, F(x_i))}{\partial F(x_i)}`, note: t('The leftover mistake is the negative gradient of the loss.', 'Kesalahan yang tersisa adalah negatif gradien dari loss.') },
        { tex: tex`h_m \approx r`, note: t('A small tree learns to predict that mistake.', 'Pohon kecil belajar menebak kesalahan itu.') },
        { tex: tex`F_m = F_{m-1} + \eta\, h_m`, note: t('Add it with a small weight. This is gradient descent, made of trees.', 'Tambahkan dengan bobot kecil. Inilah gradient descent yang tersusun dari pohon.') },
      ],
      probe: '_r = booster.evals_result()\nviz = {"series": [{"name": {"en": "train", "id": "latih"}, "values": _r["validation_0"]["logloss"]}, {"name": {"en": "test", "id": "uji"}, "values": _r["validation_1"]["logloss"]}]}',
      task: [
        t('Set XGBoost to 60 trees with a learning rate of 0.1.', 'Atur XGBoost dengan 60 pohon dan learning rate 0.1.'),
        t('Train LightGBM on the same training data.', 'Latih LightGBM dengan data latih yang sama.'),
      ],
      starter: `${cancer}from lightgbm import LGBMClassifier\nfrom xgboost import XGBClassifier\n\n${cancerSplit}\nbooster = XGBClassifier(\n    n_estimators=___, learning_rate=___, max_depth=3, eval_metric="logloss"\n)\nbooster.fit(\n    X_train, y_train, eval_set=[(X_train, y_train), (X_test, y_test)], verbose=False\n)\n\nlight = LGBMClassifier(n_estimators=60, learning_rate=0.1, verbose=-1)\nlight.fit(___, ___)\n\nprint("XGBoost :", booster.score(X_test, y_test))\nprint("LightGBM:", light.score(X_test, y_test))\n`,
      solution: `${cancer}from lightgbm import LGBMClassifier\nfrom xgboost import XGBClassifier\n\n${cancerSplit}\nbooster = XGBClassifier(\n    n_estimators=60, learning_rate=0.1, max_depth=3, eval_metric="logloss"\n)\nbooster.fit(\n    X_train, y_train, eval_set=[(X_train, y_train), (X_test, y_test)], verbose=False\n)\n\nlight = LGBMClassifier(n_estimators=60, learning_rate=0.1, verbose=-1)\nlight.fit(X_train, y_train)\n\nprint("XGBoost :", booster.score(X_test, y_test))\nprint("LightGBM:", light.score(X_test, y_test))\n`,
      checks: [
        check('booster.n_estimators == 60 and booster.learning_rate == 0.1', 'XGBoost has the requested settings', 'XGBoost memakai pengaturan yang diminta'),
        check('light.score(X_test, y_test) > 0.9', 'LightGBM is trained', 'LightGBM sudah dilatih'),
      ],
      hints: [
        t('n_estimators is the number of boosting rounds.', 'n_estimators adalah jumlah putaran boosting.'),
        t('Both libraries follow scikit-learn, so fit works the same way.', 'Kedua library mengikuti scikit-learn, jadi fit bekerja dengan cara yang sama.'),
      ],
    },
    {
      id: 'kmeans',
      title: t('K-means clustering', 'K-means clustering'),
      goal: t('Find groups when nobody labeled the data.', 'Menemukan kelompok saat data tidak berlabel.'),
      scene: 'plane',
      data: { points: flowers.map(([x, y]) => [x, y, -1]), bounds: [0, 8, 0, 7], centroids: [[1, 6], [4, 1], [7, 6]] },
      brief: [
        { text: t('Drop k centers at random places.', 'Letakkan k pusat di tempat acak.') },
        { text: t('Color each point by its closest center.', 'Warnai tiap titik menurut pusat terdekatnya.'), tex: tex`c_i = \arg\min_j \|\vec{x}_i - \vec{\mu}_j\|^2`, data: { points: flowers } },
        { text: t('Move each center to the mean of its points. Repeat until nothing changes.', 'Pindahkan tiap pusat ke rata-rata titiknya. Ulangi sampai tidak ada yang berubah.'), tex: tex`\vec{\mu}_j = \frac{1}{|C_j|}\sum_{i \in C_j} \vec{x}_i`, data: { points: flowers, centroids: [[2, 2], [4, 4.6], [6, 2.4]] } },
      ],
      formula: [
        { tex: tex`J = \sum_{j=1}^{k}\sum_{i \in C_j} \|\vec{x}_i - \vec{\mu}_j\|^2`, note: t('Inertia: the total squared distance to the centers.', 'Inertia: total kuadrat jarak ke pusatnya.') },
        { tex: tex`\frac{\partial J}{\partial \vec{\mu}_j} = -2\sum_{i \in C_j}(\vec{x}_i - \vec{\mu}_j) = 0`, note: t('Ask where inertia is lowest for one center.', 'Cari titik yang membuat inertia paling rendah untuk satu pusat.') },
        { tex: tex`\vec{\mu}_j = \frac{1}{|C_j|}\sum_{i \in C_j}\vec{x}_i`, note: t('The answer is the mean, which gives the method its name.', 'Jawabannya adalah rata-rata, dan dari situlah nama metode ini berasal.') },
      ],
      live: (analysis) => {
        const count = numeric(argument(findCalls(analysis, 'KMeans')[0], 'n_clusters', 0));
        return count && count >= 1 && count <= 8 ? { centroids: Array.from({ length: count }, (_, i) => [4 + 3 * Math.cos((i * 2 * Math.PI) / count), 3.5 + 2.6 * Math.sin((i * 2 * Math.PI) / count)]) } : {};
      },
      probe: 'viz = {"points": np.c_[X, labels], "centroids": model.cluster_centers_, "bounds": [X[:,0].min()-1, X[:,0].max()+1, X[:,1].min()-1, X[:,1].max()+1]}',
      task: [
        t('Create KMeans with 3 clusters and fit it on X.', 'Buat KMeans dengan 3 klaster dan latih dengan X.'),
        t('Compute the inertia yourself.', 'Hitung sendiri inertia-nya.'),
      ],
      starter: 'import numpy as np\nfrom sklearn.cluster import KMeans\nfrom sklearn.datasets import make_blobs\n\nX, _ = make_blobs(n_samples=150, centers=3, cluster_std=1.0, random_state=6)\n\nmodel = KMeans(n_clusters=___, n_init=10, random_state=0)\nlabels = model.fit_predict(___)\n\ngaps = X - model.cluster_centers_[labels]\ninertia = np.sum(___)\n\nprint(inertia)\nprint(model.inertia_)\n',
      solution: 'import numpy as np\nfrom sklearn.cluster import KMeans\nfrom sklearn.datasets import make_blobs\n\nX, _ = make_blobs(n_samples=150, centers=3, cluster_std=1.0, random_state=6)\n\nmodel = KMeans(n_clusters=3, n_init=10, random_state=0)\nlabels = model.fit_predict(X)\n\ngaps = X - model.cluster_centers_[labels]\ninertia = np.sum(gaps ** 2)\n\nprint(inertia)\nprint(model.inertia_)\n',
      checks: [
        check('len(set(labels)) == 3', 'Three clusters are found', 'Tiga klaster ditemukan'),
        check('abs(inertia - model.inertia_) < 1e-6', 'Your inertia equals scikit-learn', 'Inertia buatanmu sama dengan scikit-learn'),
      ],
      hints: [
        t('fit_predict needs only the features.', 'fit_predict hanya butuh fitur.'),
        t('Inertia is the sum of the squared gaps.', 'Inertia adalah jumlah kuadrat selisih.'),
      ],
    },
    {
      id: 'pca',
      title: t('PCA', 'PCA'),
      goal: t('Squeeze many features into two and keep most information.', 'Memampatkan banyak fitur menjadi dua dan mempertahankan sebagian besar informasi.'),
      scene: 'plane',
      data: { points: blobs([[0, 0]], 60, 1).map(([x, y]) => [4 + x * 1.7, 3.5 + x * 0.9 + y * 0.35, 0]), bounds: [0, 8, 0, 7], line: [0.53, 1.38] },
      brief: [
        { text: t('Four features cannot be drawn. But features often move together, so some of them repeat the same story.', 'Empat fitur tidak bisa digambar. Tetapi fitur sering bergerak bersama, jadi sebagian mengulang cerita yang sama.') },
        { text: t('PCA finds the direction along which the data spreads most. That line keeps the most information.', 'PCA mencari arah tempat data paling menyebar. Garis itulah yang menyimpan informasi terbanyak.'), tex: tex`\max_{\|\vec{v}\| = 1} \operatorname{Var}(X\vec{v})` },
        { text: t('Project the data on the first two directions and you can see it on a flat screen.', 'Proyeksikan data ke dua arah pertama dan kamu bisa melihatnya di layar datar.'), tex: tex`Z = X_c V_2` },
      ],
      formula: [
        { tex: tex`X_c = X - \bar{X}`, note: t('Center the data.', 'Pusatkan datanya.') },
        { tex: tex`\Sigma = \frac{1}{n - 1} X_c^\top X_c`, note: t('The covariance matrix records how features move together.', 'Matriks kovarians mencatat bagaimana fitur bergerak bersama.') },
        { tex: tex`\Sigma \vec{v} = \lambda \vec{v}`, note: t('Its eigenvectors are the directions, its eigenvalues the spread along them.', 'Eigenvector-nya adalah arah, eigenvalue-nya adalah besarnya sebaran di arah itu.') },
        { tex: tex`\text{kept} = \frac{\lambda_1 + \lambda_2}{\sum_j \lambda_j}`, note: t('The share of variance that survives.', 'Porsi varians yang bertahan.') },
      ],
      probe: 'viz = {"points": np.c_[Z, iris.target], "line": None, "bounds": [Z[:,0].min()-0.5, Z[:,0].max()+0.5, Z[:,1].min()-0.5, Z[:,1].max()+0.5], "xlabel": {"en": "component 1", "id": "komponen 1"}, "ylabel": {"en": "component 2", "id": "komponen 2"}}',
      task: [
        t('Reduce iris from 4 features to 2.', 'Kurangi iris dari 4 fitur menjadi 2.'),
        t('Sum the explained variance to see how much is kept.', 'Jumlahkan explained variance untuk melihat berapa yang bertahan.'),
      ],
      starter: 'import numpy as np\nfrom sklearn.datasets import load_iris\nfrom sklearn.decomposition import PCA\n\niris = load_iris()\n\npca = PCA(n_components=___)\nZ = pca.fit_transform(___)\nkept = np.sum(pca.___)\n\nprint(iris.data.shape, "->", Z.shape)\nprint(f"{kept:.1%}")\n',
      solution: 'import numpy as np\nfrom sklearn.datasets import load_iris\nfrom sklearn.decomposition import PCA\n\niris = load_iris()\n\npca = PCA(n_components=2)\nZ = pca.fit_transform(iris.data)\nkept = np.sum(pca.explained_variance_ratio_)\n\nprint(iris.data.shape, "->", Z.shape)\nprint(f"{kept:.1%}")\n',
      checks: [
        check('Z.shape == (150, 2)', 'Two components remain', 'Tersisa dua komponen'),
        check('abs(kept - 0.9777) < 0.001', 'About 97.8 percent is kept', 'Sekitar 97.8 persen bertahan'),
      ],
      hints: [
        t('The features are in iris.data.', 'Fiturnya ada di iris.data.'),
        t('Use explained_variance_ratio_, the version expressed as a share.', 'Pakai explained_variance_ratio_, versi yang berupa porsi.'),
      ],
    },
  ],
  challenge: {
    id: 'challenge-classic',
    title: t('Pick a model with cross-validation', 'Pilih model dengan cross-validation'),
    goal: t('Compare models fairly and return the winner.', 'Membandingkan model dengan adil dan mengembalikan pemenangnya.'),
    scene: 'bars',
    data: { labels: ['knn', 'tree', 'forest'], values: [0, 0, 0] },
    brief: [{ text: t('One split can be lucky. Cross-validation takes turns: five parts, and each part is the exam once.', 'Satu pembagian bisa beruntung. Cross-validation bergiliran: lima bagian, dan tiap bagian menjadi ujian satu kali.'), tex: tex`\text{CV} = \frac{1}{5}\sum_{k=1}^{5} \text{score}_k` }],
    formula: [{ tex: tex`\hat{m} = \arg\max_m \frac{1}{K}\sum_{k=1}^{K} s(m, k)`, note: t('The best model has the highest average score.', 'Model terbaik punya rata-rata skor tertinggi.') }],
    probe: 'viz = {"labels": list(scores), "values": [round(v * 100, 1) for v in scores.values()]}',
    task: [
      t('Fill scores with the mean 5-fold accuracy of each model.', 'Isi scores dengan rata-rata akurasi 5-fold tiap model.'),
      t('Store the name of the best model in winner.', 'Simpan nama model terbaik di winner.'),
    ],
    starter: 'from sklearn.datasets import load_wine\nfrom sklearn.ensemble import RandomForestClassifier\nfrom sklearn.model_selection import cross_val_score\nfrom sklearn.neighbors import KNeighborsClassifier\nfrom sklearn.tree import DecisionTreeClassifier\n\nX, y = load_wine(return_X_y=True)\nmodels = {\n    "knn": KNeighborsClassifier(),\n    "tree": DecisionTreeClassifier(random_state=0),\n    "forest": RandomForestClassifier(n_estimators=60, random_state=0),\n}\n\nscores = {}\nwinner = None\n\nprint(scores, winner)\n',
    solution: 'from sklearn.datasets import load_wine\nfrom sklearn.ensemble import RandomForestClassifier\nfrom sklearn.model_selection import cross_val_score\nfrom sklearn.neighbors import KNeighborsClassifier\nfrom sklearn.tree import DecisionTreeClassifier\n\nX, y = load_wine(return_X_y=True)\nmodels = {\n    "knn": KNeighborsClassifier(),\n    "tree": DecisionTreeClassifier(random_state=0),\n    "forest": RandomForestClassifier(n_estimators=60, random_state=0),\n}\n\nscores = {}\nfor name, model in models.items():\n    scores[name] = cross_val_score(model, X, y, cv=5).mean()\nwinner = max(scores, key=scores.get)\n\nprint(scores, winner)\n',
    checks: [
      check('set(scores) == {"knn", "tree", "forest"}', 'All three models are scored', 'Ketiga model dinilai'),
      check('abs(scores["knn"] - cross_val_score(KNeighborsClassifier(), X, y, cv=5).mean()) < 1e-9', 'Scores are the 5-fold mean', 'Skor adalah rata-rata 5-fold'),
      check('winner == max(scores, key=scores.get)', 'winner has the highest score', 'winner punya skor tertinggi'),
    ],
    hints: [
      t('cross_val_score(model, X, y, cv=5) returns five numbers.', 'cross_val_score(model, X, y, cv=5) mengembalikan lima angka.'),
      t('max(scores, key=scores.get) returns the name with the largest value.', 'max(scores, key=scores.get) mengembalikan nama dengan nilai terbesar.'),
    ],
  },
};

