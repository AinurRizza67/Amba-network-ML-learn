import { argument, check, compact, findCalls, grid, numbers, numeric, slider, t, tex } from './helpers';
import type { Track } from './types';

const twoVectors = [
  slider('ax', t('a, horizontal', 'a, mendatar'), -4, 4, 0.5, 3),
  slider('ay', t('a, vertical', 'a, tegak'), -4, 4, 0.5, 1),
  slider('bx', t('b, horizontal', 'b, mendatar'), -4, 4, 0.5, 1),
  slider('by', t('b, vertical', 'b, tegak'), -4, 4, 0.5, 3),
];
const fromVectors = (v: Readonly<Record<string, number>>) => ({ a: [v.ax, v.ay], b: [v.bx, v.by] });

export const mathTrack: Track = {
  id: 'math',
  title: t('Math for machine learning', 'Matematika untuk machine learning'),
  lessons: [
    {
      id: 'vectors',
      title: t('Vectors and the dot product', 'Vektor dan dot product'),
      goal: t('Measure how much two vectors agree.', 'Mengukur seberapa searah dua vektor.'),
      scene: 'vectors',
      data: { a: [3, 1], b: [1, 3], mode: 'angle' },
      brief: [
        { text: t('A vector is a list of numbers drawn as an arrow. One data sample is one vector.', 'Vektor adalah daftar angka yang digambar sebagai panah. Satu sampel data adalah satu vektor.'), tex: tex`\vec{a} = (3, 1)` },
        { text: t('The dot product multiplies matching parts and adds them up. A neuron does exactly this with its weights.', 'Dot product mengalikan bagian yang sepasang lalu menjumlahkannya. Neuron melakukan persis hal ini dengan bobotnya.'), tex: tex`\vec{a}\cdot\vec{b} = 3\cdot 1 + 1\cdot 3 = 6` },
        { text: t('Dividing by both lengths leaves only the direction. This cosine is how search engines compare meaning.', 'Jika dibagi kedua panjangnya, yang tersisa hanya arah. Cosinus inilah cara mesin pencari membandingkan makna.'), tex: tex`\cos\theta = \frac{\vec{a}\cdot\vec{b}}{\|\vec{a}\|\,\|\vec{b}\|}`, data: { b: [3, 2] } },
      ],
      formula: [
        { tex: tex`\vec{a}\cdot\vec{b} = \sum_{i=1}^{n} a_i b_i`, note: t('Multiply pairs, then add.', 'Kalikan tiap pasangan, lalu jumlahkan.') },
        { tex: tex`\|\vec{a}\| = \sqrt{\vec{a}\cdot\vec{a}}`, note: t('A vector dotted with itself gives its squared length.', 'Dot product vektor dengan dirinya sendiri menghasilkan kuadrat panjangnya.') },
        { tex: tex`\cos\theta = \frac{\vec{a}\cdot\vec{b}}{\|\vec{a}\|\,\|\vec{b}\|}`, note: t('1 means the same direction, 0 means perpendicular, and -1 means opposite.', '1 berarti searah, 0 berarti tegak lurus, dan -1 berarti berlawanan.') },
        {
          tex: ({ ax, ay, bx, by }) => {
            const dot = ax * bx + ay * by;
            const size = Math.hypot(ax, ay) * Math.hypot(bx, by);
            return size === 0 ? tex`\cos\theta = \text{?}` : tex`\cos\theta = \frac{${dot.toFixed(2)}}{${size.toFixed(2)}} = ${(dot / size).toFixed(3)}`;
          },
          note: t('Your own vectors. A zero vector has no direction, so its cosine is undefined.', 'Vektor buatanmu. Vektor nol tidak punya arah, jadi cosinusnya tidak terdefinisi.'),
        },
      ],
      sliders: twoVectors,
      fromSliders: fromVectors,
      live: (analysis) => compact({ a: numbers(analysis.values?.a, 2), b: numbers(analysis.values?.b, 2) }),
      probe: 'viz = {"a": a, "b": b}',
      task: [
        t('Compute the dot product of a and b.', 'Hitung dot product dari a dan b.'),
        t('Divide it by both lengths to get the cosine.', 'Bagi dengan kedua panjangnya untuk mendapat cosinus.'),
      ],
      starter: 'import numpy as np\n\na = np.array([3, 1])\nb = np.array([1, 3])\n\ndot = np.dot(___, ___)\nlength_a = np.linalg.norm(a)\nlength_b = np.linalg.norm(b)\ncosine = ___\n\nprint(dot, cosine)\n',
      solution: 'import numpy as np\n\na = np.array([3, 1])\nb = np.array([1, 3])\n\ndot = np.dot(a, b)\nlength_a = np.linalg.norm(a)\nlength_b = np.linalg.norm(b)\ncosine = dot / (length_a * length_b)\n\nprint(dot, cosine)\n',
      checks: [
        check('abs(dot - float(a @ b)) < 1e-9', 'The dot product is correct', 'Dot product benar'),
        check('abs(cosine - float(a @ b) / (np.linalg.norm(a) * np.linalg.norm(b))) < 1e-9', 'The cosine is correct', 'Cosinus benar'),
      ],
      hints: [
        t('np.dot takes the two vectors.', 'np.dot menerima kedua vektor.'),
        t('Put the product of the lengths in parentheses under the division.', 'Taruh hasil kali kedua panjang di dalam tanda kurung sebagai pembagi.'),
      ],
    },
    {
      id: 'distance',
      title: t('Euclidean distance', 'Jarak Euclidean'),
      goal: t('Derive distance from Pythagoras, then code it.', 'Menurunkan jarak dari Pythagoras, lalu menulis kodenya.'),
      scene: 'vectors',
      data: { a: [1, 1], b: [4, 5], mode: 'distance' },
      brief: [
        { text: t('How similar are two samples? Draw them as points and measure the straight line between them.', 'Seberapa mirip dua sampel? Gambarkan sebagai titik dan ukur garis lurus di antaranya.') },
        { text: t('The horizontal and vertical gaps form a right triangle, so Pythagoras gives the long side.', 'Selisih mendatar dan tegak membentuk segitiga siku-siku, jadi Pythagoras memberi sisi miringnya.'), tex: tex`d^2 = 3^2 + 4^2 = 25` },
        { text: t('With more features the same rule continues: square every gap, add them, take the root.', 'Dengan fitur lebih banyak aturannya sama: kuadratkan setiap selisih, jumlahkan, lalu akarkan.'), tex: tex`d = \sqrt{\sum_i (a_i - b_i)^2}` },
      ],
      formula: [
        { tex: tex`\Delta_1 = b_1 - a_1, \quad \Delta_2 = b_2 - a_2`, note: t('Start with the gap on each axis.', 'Mulai dari selisih pada setiap sumbu.') },
        { tex: tex`d^2 = \Delta_1^2 + \Delta_2^2`, note: t('Pythagoras on the right triangle.', 'Pythagoras pada segitiga siku-siku.') },
        { tex: tex`d = \sqrt{\Delta_1^2 + \Delta_2^2}`, note: t('Take the root to return to the original unit.', 'Akarkan agar kembali ke satuan semula.') },
        { tex: tex`d(\vec{a}, \vec{b}) = \sqrt{\sum_{i=1}^{n}(a_i - b_i)^2} = \|\vec{a} - \vec{b}\|`, note: t('The general form for n features.', 'Bentuk umum untuk n fitur.') },
        { tex: ({ ax, ay, bx, by }) => tex`d = \sqrt{(${bx - ax})^2 + (${by - ay})^2} = ${Math.hypot(bx - ax, by - ay).toFixed(3)}`, note: t('Your own points.', 'Titik buatanmu.') },
      ],
      sliders: twoVectors,
      fromSliders: fromVectors,
      live: (analysis) => compact({ a: numbers(analysis.values?.a, 2), b: numbers(analysis.values?.b, 2) }),
      probe: 'viz = {"a": a, "b": b}',
      task: [t('Complete the function without using np.linalg.norm.', 'Lengkapi fungsinya tanpa memakai np.linalg.norm.')],
      starter: 'import numpy as np\n\n\ndef euclidean(a, b):\n    gaps = ___\n    return np.sqrt(np.sum(___))\n\n\na = np.array([1, 1])\nb = np.array([4, 5])\nprint(euclidean(a, b))\n',
      solution: 'import numpy as np\n\n\ndef euclidean(a, b):\n    gaps = a - b\n    return np.sqrt(np.sum(gaps ** 2))\n\n\na = np.array([1, 1])\nb = np.array([4, 5])\nprint(euclidean(a, b))\n',
      checks: [
        check('abs(euclidean(np.array([1, 1]), np.array([4, 5])) - 5) < 1e-9', 'The 3-4-5 triangle gives 5', 'Segitiga 3-4-5 menghasilkan 5'),
        check('abs(euclidean(np.array([0, 0, 0, 0]), np.array([1, 1, 1, 1])) - 2) < 1e-9', 'It works in four dimensions', 'Berlaku juga di empat dimensi'),
        check('"norm" not in _source', 'np.linalg.norm is not used', 'np.linalg.norm tidak dipakai'),
      ],
      hints: [
        t('NumPy subtracts whole arrays at once: a - b.', 'NumPy mengurangkan seluruh array sekaligus: a - b.'),
        t('Square with ** 2 before summing.', 'Kuadratkan dengan ** 2 sebelum dijumlahkan.'),
      ],
    },
    {
      id: 'matmul',
      title: t('Matrix multiplication', 'Perkalian matriks'),
      goal: t('See a layer as rows meeting columns.', 'Melihat sebuah layer sebagai pertemuan baris dan kolom.'),
      scene: 'matmul',
      data: { left: [[1, 2], [3, 4], [5, 6]], right: [[1, 0, 2], [0, 1, 1]] },
      brief: [
        { text: t('Each output cell is one dot product: a row on the left meets a column on the right.', 'Setiap sel hasil adalah satu dot product: baris di kiri bertemu kolom di kanan.'), tex: tex`C_{ij} = \sum_k A_{ik} B_{kj}` },
        { text: t('The inner sizes must match and then vanish. The outer sizes become the result.', 'Ukuran dalam harus sama lalu hilang. Ukuran luar menjadi ukuran hasil.'), tex: tex`(3 \times \mathbf{2})(\mathbf{2} \times 3) = 3 \times 3` },
        { text: t('A neural layer is this multiplication plus a bias, for all samples at once.', 'Sebuah layer neural adalah perkalian ini ditambah bias, untuk semua sampel sekaligus.'), tex: tex`Z = XW + b` },
      ],
      formula: [
        { tex: tex`C_{ij} = \sum_{k=1}^{m} A_{ik} B_{kj}`, note: t('Row i of A dotted with column j of B.', 'Baris i dari A di-dot dengan kolom j dari B.') },
        { tex: tex`C_{11} = 1\cdot 1 + 2\cdot 0 = 1`, note: t('The top left cell.', 'Sel kiri atas.') },
        { tex: tex`C_{13} = 1\cdot 2 + 2\cdot 1 = 4`, note: t('The top right cell.', 'Sel kanan atas.') },
        { tex: tex`AB \ne BA`, note: t('Order matters. Swapping may even be impossible.', 'Urutan berpengaruh. Kalau ditukar bahkan bisa tidak sah.') },
      ],
      live: (analysis) => compact({ left: grid(analysis.values?.X), right: grid(analysis.values?.W) }),
      probe: 'viz = {"left": X, "right": W}',
      task: [
        t('Multiply X by W with the @ operator.', 'Kalikan X dengan W memakai operator @.'),
        t('Write the shape of the result as a tuple.', 'Tulis shape hasilnya sebagai tuple.'),
      ],
      starter: 'import numpy as np\n\nX = np.array([[1, 2], [3, 4], [5, 6]])\nW = np.array([[1, 0, 2], [0, 1, 1]])\n\nZ = ___\nexpected_shape = (___, ___)\n\nprint(Z)\nprint(Z.shape == expected_shape)\n',
      solution: 'import numpy as np\n\nX = np.array([[1, 2], [3, 4], [5, 6]])\nW = np.array([[1, 0, 2], [0, 1, 1]])\n\nZ = X @ W\nexpected_shape = (3, 3)\n\nprint(Z)\nprint(Z.shape == expected_shape)\n',
      checks: [
        check('np.array_equal(Z, X @ W)', 'Z is the matrix product', 'Z adalah hasil perkalian matriks'),
        check('tuple(expected_shape) == (X.shape[0], W.shape[1])', 'The predicted shape is right', 'Tebakan shape benar'),
      ],
      hints: [
        t('The * operator multiplies cell by cell. Use @ for matrices.', 'Operator * mengalikan sel dengan sel. Pakai @ untuk matriks.'),
        t('Take the rows of X and the columns of W.', 'Ambil jumlah baris X dan jumlah kolom W.'),
      ],
    },
    {
      id: 'gradient',
      title: t('Derivatives and gradient descent', 'Turunan dan gradient descent'),
      goal: t('Walk downhill to the lowest error.', 'Berjalan menuruni bukit ke error terendah.'),
      scene: 'descent',
      data: { rate: 0.1, start: -1, steps: 20 },
      brief: [
        { text: t('Picture the error as a valley. The derivative tells how steep the ground is where you stand.', 'Bayangkan error sebagai lembah. Turunan memberi tahu seberapa curam tanah di tempatmu berdiri.'), tex: tex`L(w) = (w - 3)^2` },
        { text: t('Step against the slope and the error falls. Near the bottom the slope shrinks, so the steps do too.', 'Melangkah melawan kemiringan membuat error turun. Di dekat dasar kemiringan mengecil, jadi langkahnya juga mengecil.'), tex: tex`w \leftarrow w - \eta \frac{dL}{dw}` },
        { text: t('A learning rate that is too large jumps across the valley and may never settle.', 'Learning rate yang terlalu besar membuatnya melompati lembah dan bisa tidak pernah berhenti.'), data: { rate: 0.95 } },
      ],
      formula: [
        { tex: tex`\frac{dL}{dw} = \lim_{h \to 0} \frac{L(w + h) - L(w)}{h}`, note: t('The derivative is the change in error for a tiny change in w.', 'Turunan adalah perubahan error untuk perubahan w yang sangat kecil.') },
        { tex: tex`\frac{(w+h-3)^2 - (w-3)^2}{h} = \frac{2h(w-3) + h^2}{h}`, note: t('Insert the loss and expand the square.', 'Masukkan loss lalu jabarkan kuadratnya.') },
        { tex: tex`\frac{dL}{dw} = 2(w - 3)`, note: t('Cancel h and let it go to 0.', 'Coret h lalu buat ia mendekati 0.') },
        { tex: ({ rate, start }) => tex`w_1 = ${start} - ${rate} \cdot 2(${start} - 3) = ${(start - rate * 2 * (start - 3)).toFixed(3)}`, note: t('The first step with your own settings.', 'Langkah pertama dengan pengaturanmu.') },
      ],
      sliders: [
        slider('rate', t('Learning rate', 'Learning rate'), 0.01, 1.05, 0.01, 0.1),
        slider('start', t('Starting w', 'Nilai awal w'), -2, 8, 0.5, -1),
      ],
      live: (analysis) => compact({ path: [], rate: numeric(analysis.values?.learning_rate), start: numeric(analysis.values?.w) }),
      probe: 'viz = {"path": path, "rate": learning_rate}',
      task: [
        t('Write the derivative of (w - 3) squared.', 'Tulis turunan dari (w - 3) kuadrat.'),
        t('Update w by stepping against the gradient.', 'Perbarui w dengan melangkah melawan gradien.'),
      ],
      starter: 'learning_rate = 0.1\nw = -1.0\npath = [w]\n\nfor step in range(30):\n    gradient = ___\n    w = w - ___\n    path.append(w)\n\nprint(round(w, 4))\n',
      solution: 'learning_rate = 0.1\nw = -1.0\npath = [w]\n\nfor step in range(30):\n    gradient = 2 * (w - 3)\n    w = w - learning_rate * gradient\n    path.append(w)\n\nprint(round(w, 4))\n',
      checks: [
        check('abs(w - 3) < 0.05', 'w reaches the bottom near 3', 'w mencapai dasar di dekat 3'),
        check('len(path) > 5 and abs(path[1] - (path[0] - learning_rate * 2 * (path[0] - 3))) < 1e-9', 'The first step follows the update rule', 'Langkah pertama mengikuti aturan pembaruan'),
      ],
      hints: [
        t('The derivative is 2 times (w - 3).', 'Turunannya adalah 2 kali (w - 3).'),
        t('Multiply the learning rate by the gradient.', 'Kalikan learning rate dengan gradien.'),
      ],
    },
    {
      id: 'probability',
      title: t('Probability and the normal curve', 'Probabilitas dan kurva normal'),
      goal: t('Turn random samples into a chance.', 'Mengubah sampel acak menjadi peluang.'),
      scene: 'histogram',
      data: { mean: 70, std: 10, limit: 80 },
      brief: [
        { text: t('Collect many scores and count how often each range appears. A bell shape often shows up.', 'Kumpulkan banyak skor dan hitung seberapa sering tiap rentang muncul. Bentuk lonceng sering terlihat.') },
        { text: t('Two numbers describe the bell: the mean sets its center and the deviation sets its width.', 'Dua angka menggambarkan lonceng ini: rata-rata menentukan pusatnya dan simpangan baku menentukan lebarnya.'), tex: tex`X \sim \mathcal{N}(\mu, \sigma^2)`, data: { std: 6 } },
        { text: t('Probability is area. The shaded part is the chance of scoring above 80.', 'Probabilitas adalah luas. Bagian yang diarsir adalah peluang mendapat skor di atas 80.'), tex: tex`P(X > 80) \approx 0.159`, data: { std: 10 } },
      ],
      formula: [
        { tex: tex`P(A) = \frac{\text{favorable}}{\text{total}}`, note: t('In a simulation, count the hits and divide by the number of samples.', 'Dalam simulasi, hitung kejadian yang cocok lalu bagi dengan jumlah sampel.') },
        { tex: tex`f(x) = \frac{1}{\sigma\sqrt{2\pi}}\, e^{-\frac{1}{2}\left(\frac{x - \mu}{\sigma}\right)^2}`, note: t('The height of the normal curve at x.', 'Tinggi kurva normal di titik x.') },
        { tex: ({ limit, mean, std }) => tex`z = \frac{${limit} - ${mean}}{${std}} = ${((limit - mean) / std).toFixed(2)}`, note: t('How many deviations the limit sits from the mean.', 'Berapa simpangan baku jarak batas dari rata-rata.') },
        { tex: tex`P(A \mid B) = \frac{P(B \mid A)\, P(A)}{P(B)}`, note: t('Bayes updates a belief after seeing evidence. A classifier output is this kind of conditional probability.', 'Bayes memperbarui keyakinan setelah melihat bukti. Keluaran classifier adalah peluang bersyarat seperti ini.') },
      ],
      sliders: [
        slider('mean', t('Mean', 'Rata-rata'), 50, 90, 1, 70),
        slider('std', t('Deviation', 'Simpangan baku'), 3, 18, 1, 10),
        slider('limit', t('Limit', 'Batas'), 45, 100, 1, 80),
      ],
      live: (analysis) => {
        const call = findCalls(analysis, 'normal')[0];
        return compact({ counts: [], mean: numeric(argument(call, 'loc', 0)), std: numeric(argument(call, 'scale', 1)) });
      },
      probe: '_h, _e = np.histogram(scores, bins=30)\nviz = {"counts": _h, "edges": _e, "mean": scores.mean(), "std": scores.std()}',
      task: [
        t('Draw 10000 samples with mean 70 and deviation 10.', 'Ambil 10000 sampel dengan rata-rata 70 dan simpangan baku 10.'),
        t('Estimate the probability of a score above 80.', 'Perkirakan probabilitas skor di atas 80.'),
      ],
      starter: 'import numpy as np\n\nrng = np.random.default_rng(0)\nscores = rng.normal(loc=___, scale=___, size=10000)\n\nabove = scores > ___\nprobability = above.mean()\n\nprint(round(probability, 3))\n',
      solution: 'import numpy as np\n\nrng = np.random.default_rng(0)\nscores = rng.normal(loc=70, scale=10, size=10000)\n\nabove = scores > 80\nprobability = above.mean()\n\nprint(round(probability, 3))\n',
      checks: [
        check('len(scores) == 10000 and abs(scores.mean() - 70) < 0.5 and abs(scores.std() - 10) < 0.5', 'The samples follow the requested curve', 'Sampel mengikuti kurva yang diminta'),
        check('abs(probability - 0.159) < 0.015', 'The probability is close to 0.159', 'Probabilitasnya mendekati 0.159'),
      ],
      hints: [
        t('loc is the mean and scale is the deviation.', 'loc adalah rata-rata dan scale adalah simpangan baku.'),
        t('The mean of True and False values is the share of True.', 'Rata-rata dari nilai True dan False adalah porsi nilai True.'),
      ],
    },
  ],
  challenge: {
    id: 'challenge-math',
    title: t('Find the closest vector', 'Cari vektor terdekat'),
    goal: t('Build a tiny search engine with cosine similarity.', 'Membuat mesin pencari mini dengan cosine similarity.'),
    scene: 'vectors',
    data: { a: [3, 1], b: [2, 1], mode: 'angle' },
    brief: [{ text: t('The library holds many vectors. Return the row that points most closely in the direction of the query.', 'Koleksi berisi banyak vektor. Kembalikan baris yang arahnya paling dekat dengan arah query.') }],
    formula: [{ tex: tex`i^* = \arg\max_i \frac{\vec{q}\cdot\vec{v}_i}{\|\vec{q}\|\,\|\vec{v}_i\|}`, note: t('Length must not matter, only direction.', 'Panjang tidak boleh berpengaruh, hanya arah.') }],
    probe: 'viz = {"a": query, "b": library[int(closest(query, library))]}',
    task: [
      t('Write closest(query, library) that returns the index of the most similar row.', 'Tulis closest(query, library) yang mengembalikan indeks baris paling mirip.'),
      t('Solve it without a loop.', 'Selesaikan tanpa perulangan.'),
    ],
    starter: 'import numpy as np\n\nquery = np.array([3.0, 1.0])\nlibrary = np.array([[0.0, 9.0], [2.0, 1.0], [-3.0, 1.0]])\n\n\ndef closest(query, library):\n    return 0\n\n\nprint(closest(query, library))\n',
    solution: 'import numpy as np\n\nquery = np.array([3.0, 1.0])\nlibrary = np.array([[0.0, 9.0], [2.0, 1.0], [-3.0, 1.0]])\n\n\ndef closest(query, library):\n    lengths = np.linalg.norm(library, axis=1) * np.linalg.norm(query)\n    return int(np.argmax(library @ query / lengths))\n\n\nprint(closest(query, library))\n',
    checks: [
      check('int(closest(query, library)) == 1', 'The right row is found', 'Baris yang tepat ditemukan'),
      check('int(closest(np.array([1.0, 0.0]), np.array([[50.0, 50.0], [0.1, 0.0]]))) == 1', 'Long vectors get no advantage', 'Vektor panjang tidak diuntungkan'),
      check('"for " not in _source and "while " not in _source', 'No loop is used', 'Tidak memakai perulangan'),
    ],
    hints: [
      t('library @ query gives every dot product at once.', 'library @ query menghasilkan semua dot product sekaligus.'),
      t('np.linalg.norm(library, axis=1) gives one length per row.', 'np.linalg.norm(library, axis=1) menghasilkan satu panjang per baris.'),
    ],
  },
};
