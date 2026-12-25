import { quiz, t } from '../helpers';
import type { Quiz } from '../types';

export const foundationsQuizzes: Readonly<Record<string, readonly Quiz[]>> = {
  'what-is-ml': [
    quiz(
      t('Predicting house prices from past sales is which kind?', 'Menebak harga rumah dari penjualan lama termasuk jenis apa?'),
      [t('Supervised regression', 'Supervised, regresi'), t('Supervised classification', 'Supervised, klasifikasi'), t('Unsupervised', 'Unsupervised')],
      0,
      t('Past prices are known answers, and the target is a number rather than a category.', 'Harga lama adalah jawaban yang diketahui, dan targetnya angka, bukan kategori.'),
    ),
    quiz(
      t('Grouping customers without any labels is which kind?', 'Mengelompokkan pelanggan tanpa label termasuk jenis apa?'),
      [
        t('Unsupervised', 'Unsupervised'),
        t('Supervised classification', 'Supervised, klasifikasi'),
        t('Supervised regression', 'Supervised, regresi'),
      ],
      0,
      t('There is no known answer to learn, only structure to find.', 'Tidak ada jawaban yang bisa dipelajari, hanya pola yang dicari.'),
    ),
    quiz(
      t('In X and y, what is y?', 'Pada X dan y, apa itu y?'),
      [
        t('The features', 'Fitur'),
        t('The known answers', 'Jawaban yang diketahui'),
        t('The model', 'Model'),
      ],
      1,
      t('X holds the features and y holds the target.', 'X berisi fitur dan y berisi target.'),
    ),
    quiz(
      t('Which task does not need machine learning?', 'Tugas mana yang tidak butuh machine learning?'),
      [
        t('Detecting spam', 'Mendeteksi spam'),
        t('Recognizing faces', 'Mengenali wajah'),
        t('Converting meters to feet', 'Mengubah meter menjadi kaki'),
      ],
      2,
      t('An exact formula already exists, so there is nothing to learn.', 'Rumus pastinya sudah ada, jadi tidak ada yang perlu dipelajari.'),
    ),
  ],
  split: [
    quiz(
      t('When may you look at the test score?', 'Kapan kamu boleh melihat skor data uji?'),
      [t('After every change', 'Setiap ada perubahan'), t('Once, at the end', 'Sekali, di akhir'), t('Before training', 'Sebelum pelatihan')],
      1,
      t('If you tune against the test score, it becomes training data. Use a validation set for tuning.', 'Kalau kamu menyetel model berdasarkan skor uji, data uji berubah menjadi data latih. Pakai data validasi untuk menyetel.'),
    ),
    quiz(
      t('Train score 0.99, test score 0.70. What is this?', 'Skor latih 0.99, skor uji 0.70. Apa ini?'),
      [
        t('Underfitting', 'Underfitting'),
        t('Overfitting', 'Overfitting'),
        t('A perfect model', 'Model sempurna'),
      ],
      1,
      t('The model remembers the training data but fails on new data.', 'Model mengingat data latih tetapi gagal pada data baru.'),
    ),
    quiz(
      t('When should the scaler be fitted?', 'Kapan scaler dipasang dengan fit?'),
      [
        t('Before the split, on all data', 'Sebelum dibagi, pada semua data'),
        t('On the test data', 'Pada data uji'),
        t('After the split, on training data', 'Setelah dibagi, pada data latih'),
      ],
      2,
      t('Fitting on all data leaks the test set into training.', 'Fit pada semua data membocorkan data uji ke pelatihan.'),
    ),
    quiz(
      t('What does stratify=y do?', 'Apa fungsi stratify=y?'),
      [
        t('Keeps class proportions equal', 'Menjaga proporsi kelas tetap sama'),
        t('Sorts the data', 'Mengurutkan data'),
        t('Removes duplicates', 'Membuang duplikat'),
      ],
      0,
      t('Without it, a rare class can almost vanish from one side.', 'Tanpa itu, kelas yang langka bisa hampir hilang di salah satu sisi.'),
    ),
  ],
  'linear-regression': [
    quiz(
      t('Why square the residuals?', 'Kenapa residual dikuadratkan?'),
      [t('So positive and negative mistakes do not cancel', 'Agar kesalahan positif dan negatif tidak saling meniadakan'), t('To make the numbers larger', 'Agar angkanya lebih besar')],
      0,
      t('Squaring also punishes large mistakes more and gives a smooth curve to minimize.', 'Kuadrat juga memberi hukuman lebih pada kesalahan besar dan menghasilkan kurva mulus untuk diminimalkan.'),
    ),
    quiz(
      t('y = 7x + 27. What does the 7 mean?', 'y = 7x + 27. Apa arti angka 7?'),
      [
        t('The score when x is 0', 'Nilai saat x adalah 0'),
        t('The error', 'Besar error'),
        t('Each extra x adds 7', 'Tiap tambahan x menambah 7'),
      ],
      2,
      t('It is the slope. The 27 is the value at x = 0.', 'Itu kemiringannya. Angka 27 adalah hasil saat x = 0.'),
    ),
    quiz(
      t('The residuals are 1, -1, and 2. What is the MSE?', 'Residualnya 1, -1, dan 2. Berapa MSE-nya?'),
      [
        t('2', '2'),
        t('0.67', '0.67'),
        t('6', '6'),
      ],
      0,
      t('(1 + 1 + 4) / 3 is 2.', '(1 + 1 + 4) / 3 adalah 2.'),
    ),
    quiz(
      t('What does R² = 1 mean?', 'Apa arti R² = 1?'),
      [
        t('No better than the mean', 'Tidak lebih baik dari rata-rata'),
        t('Predictions match exactly', 'Prediksi tepat semua'),
        t('The slope is 1', 'Kemiringannya 1'),
      ],
      1,
      t('R² = 0 is what you get by always guessing the mean.', 'R² = 0 adalah hasil dari selalu menebak rata-rata.'),
    ),
  ],
  'logistic-regression': [
    quiz(
      t('Logistic regression is used for what?', 'Regresi logistik dipakai untuk apa?'),
      [t('Classification', 'Klasifikasi'), t('Predicting any number', 'Menebak angka apa pun'), t('Clustering', 'Pengelompokan')],
      0,
      t('Despite the name, its output is the probability of a class.', 'Meski namanya regresi, keluarannya adalah probabilitas sebuah kelas.'),
    ),
    quiz(
      t('What is sigmoid(0)?', 'Berapa sigmoid(0)?'),
      [
        t('0', '0'),
        t('0.5', '0.5'),
        t('1', '1'),
      ],
      1,
      t('1 / (1 + 1) is 0.5, the point of least certainty.', '1 / (1 + 1) adalah 0.5, titik paling tidak pasti.'),
    ),
    quiz(
      t('Can sigmoid output 1.2?', 'Bisakah sigmoid menghasilkan 1.2?'),
      [
        t('Yes, for large inputs', 'Bisa, untuk masukan besar'),
        t('Only during training', 'Hanya saat pelatihan'),
        t('No, it stays between 0 and 1', 'Tidak, selalu di antara 0 dan 1'),
      ],
      2,
      t('That limit is why the output can be read as a probability.', 'Batas itulah yang membuat hasilnya bisa dibaca sebagai probabilitas.'),
    ),
    quiz(
      t('w = 1 and b = -4. Where is the decision boundary?', 'w = 1 dan b = -4. Di mana batas keputusannya?'),
      [
        t('x=4', 'x=4'),
        t('x=-4', 'x=-4'),
        t('x=0.5', 'x=0.5'),
      ],
      0,
      t('The boundary is where wx + b = 0.', 'Batasnya ada di titik saat wx + b = 0.'),
    ),
  ],
  evaluation: [
    quiz(
      t('For cancer screening, which matters more?', 'Untuk skrining kanker, mana yang lebih penting?'),
      [t('Recall', 'Recall'), t('Precision', 'Precision'), t('Accuracy', 'Akurasi')],
      0,
      t('Missing a sick patient costs far more than an extra check.', 'Melewatkan pasien sakit jauh lebih merugikan daripada pemeriksaan tambahan.'),
    ),
    quiz(
      t('TP = 8, FP = 2. What is the precision?', 'TP = 8, FP = 2. Berapa precision-nya?'),
      [
        t('0.8', '0.8'),
        t('0.2', '0.2'),
        t('4', '4'),
      ],
      0,
      t('8 / (8 + 2) is 0.8.', '8 / (8 + 2) adalah 0.8.'),
    ),
    quiz(
      t('99% of patients are healthy. A model always says healthy. What is its recall for the sick?', '99% pasien sehat. Sebuah model selalu menjawab sehat. Berapa recall untuk yang sakit?'),
      [
        t('0.99', '0.99'),
        t('0', '0'),
        t('0.5', '0.5'),
      ],
      1,
      t('It finds none of the sick, even though its accuracy is 99%.', 'Ia tidak menemukan satu pun yang sakit, walaupun akurasinya 99%.'),
    ),
    quiz(
      t('What does F1 combine?', 'Apa yang digabungkan oleh F1?'),
      [
        t('Accuracy and loss', 'Akurasi dan loss'),
        t('Train and test score', 'Skor latih dan uji'),
        t('Precision and recall', 'Precision dan recall'),
      ],
      2,
      t('It is their harmonic mean, so one low score pulls it down.', 'F1 adalah rata-rata harmoniknya, jadi satu skor rendah langsung menariknya turun.'),
    ),
  ],
};
