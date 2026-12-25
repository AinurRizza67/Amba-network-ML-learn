import { argument, check, compact, findCalls, grid, numeric, t, tex } from './helpers';
import type { Track } from './types';

const people = [
  ['Ayu', 21, 88, 'ML'],
  ['Bima', 23, 65, 'Web'],
  ['Citra', 20, 92, 'ML'],
  ['Dewa', 22, 74, 'Web'],
  ['Eka', 24, 81, 'ML'],
];
const frame = 'import pandas as pd\n\ndf = pd.DataFrame({\n    "name": ["Ayu", "Bima", "Citra", "Dewa", "Eka"],\n    "age": [21, 23, 20, 22, 24],\n    "score": [88, 65, 92, 74, 81],\n    "track": ["ML", "Web", "ML", "Web", "ML"],\n})\n\n';

export const dataTrack: Track = {
  id: 'data',
  title: t('NumPy and pandas', 'NumPy dan pandas'),
  lessons: [
    {
      id: 'arrays',
      title: t('Arrays and shape', 'Array dan shape'),
      goal: t('Read the shape of a dataset at a glance.', 'Membaca bentuk dataset dalam sekali lihat.'),
      scene: 'matrix',
      data: { rows: [[1, 2, 3], [4, 5, 6]], axis: -1 },
      brief: [
        { text: t('A NumPy array is a grid of numbers of one type. Rows are samples and columns are features.', 'Array NumPy adalah kisi angka dengan satu tipe. Baris adalah sampel dan kolom adalah fitur.') },
        { text: t('Shape is written as rows, then columns. This grid is 2 by 3.', 'Shape ditulis baris dulu, lalu kolom. Kisi ini berukuran 2 kali 3.'), tex: tex`X \in \mathbb{R}^{2 \times 3}` },
        { text: t('Reshape rearranges the same numbers. The total count must stay equal.', 'Reshape menyusun ulang angka yang sama. Jumlah totalnya harus tetap sama.'), tex: tex`2 \times 3 = 3 \times 2 = 6`, data: { rows: [[1, 2], [3, 4], [5, 6]] } },
      ],
      formula: [
        { tex: tex`X = \begin{bmatrix} x_{11} & x_{12} & x_{13} \\ x_{21} & x_{22} & x_{23} \end{bmatrix}`, note: t('The first index is the row, the second is the column.', 'Indeks pertama adalah baris, indeks kedua adalah kolom.') },
        { tex: tex`\text{size} = n_{rows} \times n_{cols}`, note: t('Reshape is valid only when this product does not change.', 'Reshape hanya sah jika hasil kali ini tidak berubah.') },
      ],
      live: (analysis) => compact({ rows: grid(analysis.values?.X) }),
      probe: 'viz = {"rows": tall}',
      task: [
        t('Store the shape of X in shape.', 'Simpan bentuk X ke dalam shape.'),
        t('Reshape X into 3 rows and 2 columns.', 'Ubah X menjadi 3 baris dan 2 kolom.'),
      ],
      starter: 'import numpy as np\n\nX = np.array([[1, 2, 3], [4, 5, 6]])\n\nshape = X.___\ntall = X.reshape(___, ___)\n\nprint(shape)\nprint(tall)\n',
      solution: 'import numpy as np\n\nX = np.array([[1, 2, 3], [4, 5, 6]])\n\nshape = X.shape\ntall = X.reshape(3, 2)\n\nprint(shape)\nprint(tall)\n',
      checks: [
        check('tuple(shape) == X.shape', 'shape matches the array', 'shape sesuai dengan array'),
        check('tall.shape == (3, 2) and tall.sum() == X.sum()', 'tall is 3 by 2 with the same numbers', 'tall berukuran 3 kali 2 dengan angka yang sama'),
      ],
      hints: [
        t('shape is an attribute, so it has no parentheses.', 'shape adalah atribut, jadi tidak memakai tanda kurung.'),
        t('reshape takes rows first, then columns.', 'reshape menerima jumlah baris dulu, lalu kolom.'),
      ],
    },
    {
      id: 'broadcasting',
      title: t('Axis and broadcasting', 'Axis dan broadcasting'),
      goal: t('Standardize every column without a loop.', 'Menstandarkan setiap kolom tanpa perulangan.'),
      scene: 'matrix',
      data: { rows: [[1, 200], [2, 400], [3, 600]], axis: 0 },
      brief: [
        { text: t('axis=0 squeezes the rows, leaving one result per column.', 'axis=0 meringkas baris, sehingga tersisa satu hasil per kolom.'), data: { axis: 0 } },
        { text: t('axis=1 squeezes the columns, leaving one result per row.', 'axis=1 meringkas kolom, sehingga tersisa satu hasil per baris.'), data: { axis: 1 } },
        { text: t('Broadcasting stretches a small array to match a large one, so one line subtracts the mean from every row.', 'Broadcasting melebarkan array kecil agar cocok dengan yang besar, sehingga satu baris kode mengurangi rata-rata dari semua baris data.'), tex: tex`z = \frac{x - \mu}{\sigma}`, data: { axis: 0 } },
      ],
      formula: [
        { tex: tex`\mu_j = \frac{1}{n}\sum_{i=1}^{n} x_{ij}`, note: t('The mean of column j.', 'Rata-rata kolom j.') },
        { tex: tex`\sigma_j = \sqrt{\frac{1}{n}\sum_{i=1}^{n}(x_{ij} - \mu_j)^2}`, note: t('How far the values of column j usually sit from the mean.', 'Seberapa jauh nilai kolom j biasanya dari rata-ratanya.') },
        { tex: tex`z_{ij} = \frac{x_{ij} - \mu_j}{\sigma_j}`, note: t('Every column now has mean 0 and deviation 1, so no feature dominates by its unit.', 'Setiap kolom kini punya rata-rata 0 dan simpangan 1, sehingga tidak ada fitur yang mendominasi karena satuannya.') },
      ],
      live: (analysis) => compact({ rows: grid(analysis.values?.X), axis: numeric(argument(findCalls(analysis, 'mean')[0], 'axis', 0)) }),
      probe: 'viz = {"rows": np.round(Z, 2), "axis": 0}',
      task: [
        t('Compute the mean and standard deviation of each column.', 'Hitung rata-rata dan simpangan baku tiap kolom.'),
        t('Standardize X into Z with one expression.', 'Standarkan X menjadi Z dengan satu ekspresi.'),
      ],
      starter: 'import numpy as np\n\nX = np.array([[1, 200], [2, 400], [3, 600]])\n\nmean = X.mean(axis=___)\nstd = X.std(axis=___)\nZ = ___\n\nprint(mean, std)\nprint(Z)\n',
      solution: 'import numpy as np\n\nX = np.array([[1, 200], [2, 400], [3, 600]])\n\nmean = X.mean(axis=0)\nstd = X.std(axis=0)\nZ = (X - mean) / std\n\nprint(mean, std)\nprint(Z)\n',
      checks: [
        check('mean.shape == (2,) and np.allclose(mean, X.mean(0))', 'mean has one value per column', 'mean punya satu nilai per kolom'),
        check('np.allclose(Z.mean(0), 0) and np.allclose(Z.std(0), 1)', 'Every column of Z has mean 0 and deviation 1', 'Setiap kolom Z punya rata-rata 0 dan simpangan 1'),
      ],
      hints: [
        t('You want one number per column, so the rows must be squeezed.', 'Kamu ingin satu angka per kolom, jadi barislah yang harus diringkas.'),
        t('Subtract the mean from X inside parentheses, then divide by std.', 'Kurangi X dengan mean di dalam tanda kurung, lalu bagi dengan std.'),
      ],
    },
    {
      id: 'dataframe',
      title: t('Filter a DataFrame', 'Menyaring DataFrame'),
      goal: t('Pick rows and columns from a table.', 'Memilih baris dan kolom dari tabel.'),
      scene: 'table',
      data: { columns: ['name', 'age', 'score', 'track'], rows: people, marked: [] },
      brief: [
        { text: t('A DataFrame is a table with named columns. Each row is one record.', 'DataFrame adalah tabel dengan kolom bernama. Setiap baris adalah satu catatan.') },
        { text: t('A comparison on a column gives a True or False per row. This is called a mask.', 'Perbandingan pada kolom menghasilkan True atau False per baris. Ini disebut mask.'), tex: tex`m_i = [\,\text{score}_i \ge 80\,]`, data: { marked: [0, 2, 4] } },
        { text: t('Put the mask in square brackets and only the True rows remain.', 'Taruh mask di dalam kurung siku dan hanya baris True yang tersisa.'), data: { rows: [people[0], people[2], people[4]], marked: [0, 1, 2] } },
      ],
      formula: [
        { tex: tex`D' = \{\, r \in D \mid r_{score} \ge 80 \,\}`, note: t('A filter is the set of rows that satisfy a condition.', 'Filter adalah himpunan baris yang memenuhi syarat.') },
        { tex: tex`m = m_1 \land m_2`, note: t('Join two masks with & and wrap each one in parentheses.', 'Gabungkan dua mask dengan & dan beri tanda kurung pada masing-masing.') },
      ],
      probe: 'viz = {"columns": list(top.columns), "rows": top.values.tolist(), "marked": list(range(len(top)))}',
      task: [t('Keep only the rows with a score of at least 80.', 'Ambil hanya baris dengan score minimal 80.')],
      starter: `${frame}top = df[___]\n\nprint(top)\nprint(top["score"].mean())\n`,
      solution: `${frame}top = df[df["score"] >= 80]\n\nprint(top)\nprint(top["score"].mean())\n`,
      checks: [
        check('list(top["name"]) == ["Ayu", "Citra", "Eka"]', 'top holds Ayu, Citra, and Eka', 'top berisi Ayu, Citra, dan Eka'),
        check('list(top.columns) == list(df.columns)', 'All columns are kept', 'Semua kolom tetap ada'),
      ],
      hints: [
        t('Select the column first: df["score"].', 'Pilih kolomnya dulu: df["score"].'),
        t('The mask goes inside the brackets: df[df["score"] >= 80].', 'Mask ditaruh di dalam kurung siku: df[df["score"] >= 80].'),
      ],
    },
    {
      id: 'groupby',
      title: t('Missing values and groupby', 'Nilai kosong dan groupby'),
      goal: t('Clean a table, then compare groups.', 'Membersihkan tabel, lalu membandingkan kelompok.'),
      scene: 'table',
      data: { columns: ['name', 'age', 'score', 'track'], rows: people.map((row, index) => (index === 1 ? ['Bima', 23, null, 'Web'] : row)), marked: [1] },
      brief: [
        { text: t('Real data has holes. pandas shows them as NaN, and most models refuse to train on them.', 'Data nyata punya lubang. pandas menampilkannya sebagai NaN, dan kebanyakan model menolak dilatih dengannya.') },
        { text: t('One simple repair is filling the hole with the median, which is not pulled by extreme values.', 'Perbaikan sederhana adalah mengisi lubang dengan median, yang tidak tertarik oleh nilai ekstrem.'), data: { rows: people.map((row, index) => (index === 1 ? ['Bima', 23, 84.5, 'Web'] : row)) } },
        { text: t('groupby splits the table by a column, computes on each part, and joins the results.', 'groupby memecah tabel menurut kolom, menghitung tiap bagian, lalu menggabungkan hasilnya.'), data: { rows: people.map((row, index) => (index === 1 ? ['Bima', 23, 84.5, 'Web'] : row)), marked: [0, 2, 4], result: { labels: ['ML', 'Web'], values: [87, 79.25] } } },
      ],
      formula: [
        { tex: tex`\tilde{x} = \operatorname{median}(74, 81, 88, 92) = \frac{81 + 88}{2} = 84.5`, note: t('Sort the known values and take the middle.', 'Urutkan nilai yang diketahui lalu ambil yang di tengah.') },
        { tex: tex`\bar{x}_g = \frac{1}{n_g} \sum_{i:\, g_i = g} x_i`, note: t('groupby followed by mean computes this for every group g.', 'groupby diikuti mean menghitung ini untuk setiap kelompok g.') },
      ],
      probe: 'viz = {"rows": [[None if v != v else v for v in r] for r in df.values.tolist()], "marked": [1], "result": {"labels": list(by_track.index), "values": by_track.tolist()}}',
      task: [
        t('Fill the empty score with the median of the column.', 'Isi score yang kosong dengan median kolomnya.'),
        t('Compute the mean score of each track.', 'Hitung rata-rata score untuk setiap track.'),
      ],
      starter: `${frame.replace('65, 92', 'None, 92')}median = df["score"].median()\ndf["score"] = df["score"].fillna(___)\nby_track = df.groupby(___)["score"].mean()\n\nprint(df)\nprint(by_track)\n`,
      solution: `${frame.replace('65, 92', 'None, 92')}median = df["score"].median()\ndf["score"] = df["score"].fillna(median)\nby_track = df.groupby("track")["score"].mean()\n\nprint(df)\nprint(by_track)\n`,
      checks: [
        check('df["score"].isna().sum() == 0 and df["score"][1] == 84.5', 'The hole is filled with the median', 'Lubang terisi dengan median'),
        check('abs(by_track["ML"] - 87) < 1e-9 and abs(by_track["Web"] - 79.25) < 1e-9', 'The mean per track is correct', 'Rata-rata per track benar'),
      ],
      hints: [
        t('The median is already stored in a variable.', 'Median sudah tersimpan di sebuah variabel.'),
        t('groupby needs the column name as text: "track".', 'groupby butuh nama kolom sebagai teks: "track".'),
      ],
    },
  ],
  challenge: {
    id: 'challenge-data',
    title: t('Repair a sales table', 'Perbaiki tabel penjualan'),
    goal: t('Clean, compute, and rank in one function.', 'Membersihkan, menghitung, dan mengurutkan dalam satu fungsi.'),
    scene: 'table',
    data: { columns: ['city', 'units', 'price'], rows: [['Surabaya', 10, 5], ['Malang', null, 8], ['Surabaya', 4, 5], ['Malang', 6, 8]], marked: [1] },
    brief: [{ text: t('This is daily work for a data scientist: missing values out, a new column in, then a ranking.', 'Ini pekerjaan harian data scientist: nilai kosong dibuang, kolom baru dibuat, lalu diurutkan.') }],
    formula: [{ tex: tex`\text{revenue}_i = \text{units}_i \times \text{price}_i`, note: t('Compute it per row before summing per city.', 'Hitung per baris sebelum dijumlahkan per kota.') }],
    probe: '_r = city_revenue(df)\nviz = {"result": {"labels": list(_r.index), "values": _r.tolist()}}',
    task: [
      t('Drop rows with missing units.', 'Buang baris yang units-nya kosong.'),
      t('Return the total revenue per city, sorted from largest to smallest.', 'Kembalikan total pendapatan per kota, urut dari terbesar ke terkecil.'),
    ],
    starter: 'import pandas as pd\n\ndf = pd.DataFrame({\n    "city": ["Surabaya", "Malang", "Surabaya", "Malang"],\n    "units": [10, None, 4, 6],\n    "price": [5, 8, 5, 8],\n})\n\n\ndef city_revenue(table):\n    return None\n\n\nprint(city_revenue(df))\n',
    solution: 'import pandas as pd\n\ndf = pd.DataFrame({\n    "city": ["Surabaya", "Malang", "Surabaya", "Malang"],\n    "units": [10, None, 4, 6],\n    "price": [5, 8, 5, 8],\n})\n\n\ndef city_revenue(table):\n    clean = table.dropna(subset=["units"])\n    clean = clean.assign(revenue=clean["units"] * clean["price"])\n    totals = clean.groupby("city")["revenue"].sum()\n    return totals.sort_values(ascending=False)\n\n\nprint(city_revenue(df))\n',
    checks: [
      check('city_revenue(df).to_dict() == {"Surabaya": 70.0, "Malang": 48.0}', 'Totals are correct', 'Totalnya benar'),
      check('list(city_revenue(pd.DataFrame({"city": ["A", "B"], "units": [1, 9], "price": [1, 1]})).index) == ["B", "A"]', 'The largest city comes first', 'Kota terbesar berada di urutan pertama'),
      check('"revenue" not in df.columns', 'The original table is unchanged', 'Tabel asli tidak berubah'),
    ],
    hints: [
      t('dropna(subset=["units"]) checks only that column.', 'dropna(subset=["units"]) hanya memeriksa kolom itu.'),
      t('assign returns a new table, so the original stays safe.', 'assign mengembalikan tabel baru, jadi tabel asli tetap aman.'),
    ],
  },
};
