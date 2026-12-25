import { quiz, t } from '../helpers';
import type { Quiz } from '../types';

export const dataQuizzes: Readonly<Record<string, readonly Quiz[]>> = {
  arrays: [
    quiz(
      t('A dataset has shape (150, 4). How many features does it have?', 'Sebuah dataset punya shape (150, 4). Ada berapa fiturnya?'),
      [t('150', '150'), t('4', '4'), t('600', '600')],
      1,
      t('Columns are features, so 4 features measured on 150 samples.', 'Kolom adalah fitur, jadi ada 4 fitur dari 150 sampel.'),
    ),
    quiz(
      t('np.arange(12).reshape(3, 4) has how many rows?', 'np.arange(12).reshape(3, 4) punya berapa baris?'),
      [
        t('4', '4'),
        t('3', '3'),
        t('12', '12'),
      ],
      1,
      t('The first number in a shape is the row count.', 'Angka pertama pada shape adalah jumlah baris.'),
    ),
    quiz(
      t('What is np.array([1, 2, 3]) * 2?', 'Apa hasil np.array([1, 2, 3]) * 2?'),
      [
        t('[1 2 3 1 2 3]', '[1 2 3 1 2 3]'),
        t('An error', 'Error'),
        t('[2 4 6]', '[2 4 6]'),
      ],
      2,
      t('Arrays multiply item by item. A plain list would repeat instead.', 'Array mengalikan tiap item. List biasa justru akan mengulang isinya.'),
    ),
    quiz(
      t('Can 10 values be reshaped to (3, 4)?', 'Bisakah 10 angka diubah menjadi shape (3, 4)?'),
      [
        t('No, it needs 12', 'Tidak, butuh 12'),
        t('Yes, the rest becomes 0', 'Bisa, sisanya menjadi 0'),
        t('Yes, it is cut', 'Bisa, isinya dipotong'),
      ],
      0,
      t('Reshape never adds or removes values.', 'Reshape tidak pernah menambah atau membuang angka.'),
    ),
  ],
  broadcasting: [
    quiz(
      t('X has shape (100, 5). What is the shape of X.mean(axis=0)?', 'X punya shape (100, 5). Apa shape dari X.mean(axis=0)?'),
      [t('(100,)', '(100,)'), t('(5,)', '(5,)'), t('(1,)', '(1,)')],
      1,
      t('Axis 0 disappears, so only the 5 columns are left.', 'Axis 0 hilang, jadi yang tersisa hanya 5 kolom.'),
    ),
    quiz(
      t('After standardizing a column, what are its mean and deviation?', 'Setelah kolom distandarkan, berapa rata-rata dan simpangan bakunya?'),
      [
        t('1 and 0', '1 dan 0'),
        t('0.5 and 1', '0.5 dan 1'),
        t('0 and 1', '0 dan 1'),
      ],
      2,
      t('Subtracting the mean centers it at 0, dividing by the deviation makes the spread 1.', 'Dikurangi rata-rata membuat pusatnya 0, dibagi simpangan baku membuat sebarannya 1.'),
    ),
    quiz(
      t('Shapes (3, 4) and (4,) are added. What is the result shape?', 'Shape (3, 4) dan (4,) dijumlahkan. Apa shape hasilnya?'),
      [
        t('(3, 4)', '(3, 4)'),
        t('(4,)', '(4,)'),
        t('An error', 'Error'),
      ],
      0,
      t('The row of 4 is reused for all 3 rows.', 'Baris berisi 4 angka dipakai ulang untuk ketiga baris.'),
    ),
    quiz(
      t('Shapes (3, 4) and (3,) are added. What happens?', 'Shape (3, 4) dan (3,) dijumlahkan. Apa yang terjadi?'),
      [
        t('The result is (3, 4)', 'Hasilnya (3, 4)'),
        t('An error, 4 and 3 differ', 'Error, 4 dan 3 berbeda'),
        t('The result is (3,)', 'Hasilnya (3,)'),
      ],
      1,
      t('Shapes are compared starting at the last axis, and 4 does not match 3.', 'Shape dibandingkan mulai dari axis terakhir, dan 4 tidak cocok dengan 3.'),
    ),
  ],
  dataframe: [
    quiz(
      t('What does df["score"] >= 80 return?', 'Apa hasil dari df["score"] >= 80?'),
      [t('The matching rows', 'Baris yang cocok'), t('A True or False for every row', 'True atau False untuk setiap baris'), t('The number of matches', 'Jumlah yang cocok')],
      1,
      t('It is only the mask. The rows appear after you index the table with it.', 'Itu baru mask-nya. Barisnya muncul setelah mask dipakai untuk mengindeks tabel.'),
    ),
    quiz(
      t('How do you combine two masks so both must hold?', 'Bagaimana menggabungkan dua mask agar keduanya harus terpenuhi?'),
      [
        t('(a)&(b)', '(a)&(b)'),
        t('a+b', 'a+b'),
        t('(a)|(b)', '(a)|(b)'),
      ],
      0,
      t('The & sign means both. Each condition needs its own brackets.', 'Tanda & berarti keduanya. Tiap syarat perlu kurungnya sendiri.'),
    ),
    quiz(
      t('What does df[["name", "age"]] return?', 'Apa hasil df[["name", "age"]]?'),
      [
        t('Two rows', 'Dua baris'),
        t('A table with two columns', 'Tabel dengan dua kolom'),
        t('One value', 'Satu nilai'),
      ],
      1,
      t('A list of names inside the brackets picks columns.', 'Daftar nama di dalam kurung memilih kolom.'),
    ),
    quiz(
      t('Which one selects by row label?', 'Mana yang memilih berdasarkan label baris?'),
      [
        t('df.iloc', 'df.iloc'),
        t('df.shape', 'df.shape'),
        t('df.loc', 'df.loc'),
      ],
      2,
      t('loc uses labels, iloc uses positions.', 'loc memakai label, iloc memakai posisi.'),
    ),
  ],
  groupby: [
    quiz(
      t('Why prefer the median over the mean for filling?', 'Kenapa memilih median daripada rata-rata untuk mengisi?'),
      [t('It is always larger', 'Selalu lebih besar'), t('Outliers barely move it', 'Pencilan hampir tidak menggesernya'), t('It is faster', 'Lebih cepat')],
      1,
      t('One extreme value can drag the mean far away, while the median stays near the middle.', 'Satu nilai ekstrem bisa menyeret rata-rata jauh, sedangkan median tetap di tengah.'),
    ),
    quiz(
      t('What does df.isna().sum() tell you?', 'Apa yang ditunjukkan df.isna().sum()?'),
      [
        t('The total of each column', 'Total tiap kolom'),
        t('The number of rows', 'Jumlah baris'),
        t('Missing values per column', 'Jumlah nilai kosong per kolom'),
      ],
      2,
      t('True counts as 1, so the sum counts the gaps.', 'True dihitung 1, jadi totalnya adalah jumlah yang kosong.'),
    ),
    quiz(
      t('A table has 3 cities. How many rows does a groupby on city with mean give?', 'Sebuah tabel punya 3 kota. Berapa baris hasil groupby kota dengan mean?'),
      [
        t('3', '3'),
        t('1', '1'),
        t('As many as before', 'Sama seperti semula'),
      ],
      0,
      t('One row per group.', 'Satu baris untuk tiap kelompok.'),
    ),
    quiz(
      t('Where should the filling value for test data come from?', 'Dari mana nilai pengisi untuk data uji diambil?'),
      [
        t('The test data', 'Data uji'),
        t('The training data', 'Data latih'),
        t('Both together', 'Gabungan keduanya'),
      ],
      1,
      t('Using test data would leak information you should not have yet.', 'Memakai data uji berarti membocorkan informasi yang seharusnya belum kamu punya.'),
    ),
  ],
};
