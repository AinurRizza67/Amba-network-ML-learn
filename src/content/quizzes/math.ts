import { quiz, t } from '../helpers';
import type { Quiz } from '../types';

export const mathQuizzes: Readonly<Record<string, readonly Quiz[]>> = {
  vectors: [
    quiz(
      t('Two vectors are perpendicular. What is their dot product?', 'Dua vektor saling tegak lurus. Berapa dot product-nya?'),
      [t('1', '1'), t('0', '0'), t('-1', '-1')],
      1,
      t('The cosine of 90 degrees is 0, so the whole product is 0.', 'Cosinus 90 derajat adalah 0, jadi seluruh hasil kalinya 0.'),
    ),
    quiz(
      t('What is the dot product of [1, 2] and [3, 4]?', 'Berapa dot product dari [1, 2] dan [3, 4]?'),
      [
        t('11', '11'),
        t('10', '10'),
        t('24', '24'),
      ],
      0,
      t('1 times 3 plus 2 times 4 is 11.', '1 kali 3 ditambah 2 kali 4 adalah 11.'),
    ),
    quiz(
      t('What is the length of [3, 4]?', 'Berapa panjang vektor [3, 4]?'),
      [
        t('7', '7'),
        t('5', '5'),
        t('25', '25'),
      ],
      1,
      t('The square root of 9 + 16 is 5.', 'Akar dari 9 + 16 adalah 5.'),
    ),
    quiz(
      t('You double a vector. What happens to its cosine similarity with others?', 'Sebuah vektor digandakan. Apa yang terjadi pada cosine similarity-nya?'),
      [
        t('It doubles', 'Menjadi dua kali'),
        t('It halves', 'Menjadi setengah'),
        t('It stays the same', 'Tetap sama'),
      ],
      2,
      t('Cosine looks only at direction, and doubling does not turn the vector.', 'Cosine hanya melihat arah, dan penggandaan tidak memutar vektor.'),
    ),
  ],
  distance: [
    quiz(
      t('Why scale the features before measuring distance?', 'Kenapa fitur perlu diskalakan sebelum mengukur jarak?'),
      [t('Large units would dominate the distance', 'Satuan besar akan mendominasi jarak'), t('Square roots need small numbers', 'Akar butuh angka kecil'), t('To remove negative values', 'Untuk membuang nilai negatif')],
      0,
      t('Salary in millions would drown out age in tens unless both use the same scale.', 'Gaji dalam jutaan akan menenggelamkan umur dalam puluhan kecuali keduanya berskala sama.'),
    ),
    quiz(
      t('What is the Euclidean distance between (0, 0) and (6, 8)?', 'Berapa jarak Euclidean antara (0, 0) dan (6, 8)?'),
      [
        t('10', '10'),
        t('14', '14'),
        t('100', '100'),
      ],
      0,
      t('The square root of 36 + 64 is 10.', 'Akar dari 36 + 64 adalah 10.'),
    ),
    quiz(
      t('Can a Euclidean distance be negative?', 'Bisakah jarak Euclidean bernilai negatif?'),
      [
        t('Yes, for negative points', 'Bisa, untuk titik negatif'),
        t('Never', 'Tidak pernah'),
        t('Only in three dimensions', 'Hanya di tiga dimensi'),
      ],
      1,
      t('Squares are never negative, so neither is the root of their sum.', 'Kuadrat tidak pernah negatif, begitu juga akar dari jumlahnya.'),
    ),
    quiz(
      t('Which model depends directly on distance?', 'Model mana yang langsung bergantung pada jarak?'),
      [
        t('Decision tree', 'Decision tree'),
        t('Random forest', 'Random forest'),
        t('KNN', 'KNN'),
      ],
      2,
      t('KNN looks for the closest points. Trees only compare one feature with a limit.', 'KNN mencari titik terdekat. Pohon hanya membandingkan satu fitur dengan sebuah batas.'),
    ),
  ],
  matmul: [
    quiz(
      t('Can a (32, 6) matrix multiply a (8, 1) matrix?', 'Bisakah matriks (32, 6) dikalikan matriks (8, 1)?'),
      [t('Yes, giving (32, 1)', 'Bisa, hasilnya (32, 1)'), t('No, 6 and 8 differ', 'Tidak, karena 6 dan 8 berbeda')],
      1,
      t('This is the most common shape error in PyTorch. The inner sizes must match.', 'Inilah error shape yang paling sering muncul di PyTorch. Ukuran dalamnya harus sama.'),
    ),
    quiz(
      t('(32, 6) times (6, 8) gives which shape?', '(32, 6) dikali (6, 8) menghasilkan shape apa?'),
      [
        t('(6, 6)', '(6, 6)'),
        t('(8, 32)', '(8, 32)'),
        t('(32, 8)', '(32, 8)'),
      ],
      2,
      t('The inner sizes meet and vanish, the outer sizes remain.', 'Ukuran dalam bertemu lalu hilang, ukuran luar tersisa.'),
    ),
    quiz(
      t('What fills one cell of the result?', 'Apa isi satu sel pada hasilnya?'),
      [
        t('A row dot a column', 'Dot product baris dan kolom'),
        t('The product of two cells', 'Hasil kali dua sel'),
        t('The sum of a row', 'Jumlah satu baris'),
      ],
      0,
      t('Each cell is the dot product of one row and one column.', 'Tiap sel adalah dot product satu baris dan satu kolom.'),
    ),
    quiz(
      t('Is A @ B always equal to B @ A?', 'Apakah A @ B selalu sama dengan B @ A?'),
      [
        t('Yes, always', 'Ya, selalu'),
        t('No, order matters', 'Tidak, urutan berpengaruh'),
        t('Only for large matrices', 'Hanya untuk matriks besar'),
      ],
      1,
      t('Swapping them changes the values, and often the shapes no longer fit.', 'Menukarnya mengubah isi, dan sering kali ukurannya tidak cocok lagi.'),
    ),
  ],
  gradient: [
    quiz(
      t('The gradient is positive. Which way should w move?', 'Gradiennya positif. Ke mana w harus bergerak?'),
      [t('Up', 'Naik'), t('Down', 'Turun'), t('Stay', 'Diam')],
      1,
      t('A positive slope means the error grows as w grows, so w must shrink.', 'Kemiringan positif berarti error naik saat w naik, jadi w harus dikecilkan.'),
    ),
    quiz(
      t('f(w) = (w - 3)². What is the slope at w = 5?', 'f(w) = (w - 3)². Berapa kemiringannya di w = 5?'),
      [
        t('4', '4'),
        t('2', '2'),
        t('0', '0'),
      ],
      0,
      t('The derivative is 2(w - 3), so 2 times 2 is 4.', 'Turunannya 2(w - 3), jadi 2 kali 2 adalah 4.'),
    ),
    quiz(
      t('The learning rate is far too large. What do you see?', 'Learning rate terlalu besar. Apa yang terlihat?'),
      [
        t('The error falls slowly', 'Error turun perlahan'),
        t('The error jumps and grows', 'Error melompat dan membesar'),
        t('Nothing moves', 'Tidak ada yang bergerak'),
      ],
      1,
      t('Each step overshoots the bottom and lands higher on the other side.', 'Tiap langkah melewati dasar lalu mendarat lebih tinggi di sisi lain.'),
    ),
    quiz(
      t('w = 2, gradient = 4, learning rate = 0.1. What is the new w?', 'w = 2, gradien = 4, learning rate = 0.1. Berapa w yang baru?'),
      [
        t('2.4', '2.4'),
        t('-2', '-2'),
        t('1.6', '1.6'),
      ],
      2,
      t('2 - 0.1 × 4 is 1.6.', '2 - 0.1 × 4 adalah 1.6.'),
    ),
  ],
  probability: [
    quiz(
      t('About how much of a normal curve lies within one deviation of the mean?', 'Kira-kira berapa bagian kurva normal yang berada dalam satu simpangan baku dari rata-rata?'),
      [t('50%', '50%'), t('68%', '68%'), t('95%', '95%')],
      1,
      t('The rule is 68, 95, 99.7 percent for one, two, and three deviations.', 'Aturannya 68, 95, 99.7 persen untuk satu, dua, dan tiga simpangan baku.'),
    ),
    quiz(
      t('160 of 1000 samples are above 80. What is the estimated chance?', '160 dari 1000 sampel berada di atas 80. Berapa perkiraan peluangnya?'),
      [
        t('0.16', '0.16'),
        t('1.6', '1.6'),
        t('0.80', '0.80'),
      ],
      0,
      t('Divide the hits by the number of samples.', 'Bagi jumlah yang memenuhi dengan jumlah sampel.'),
    ),
    quiz(
      t('What happens to the curve when the deviation grows?', 'Apa yang terjadi pada kurva saat simpangan baku membesar?'),
      [
        t('It moves right', 'Bergeser ke kanan'),
        t('It gets wider and lower', 'Melebar dan merendah'),
        t('It gets taller', 'Meninggi'),
      ],
      1,
      t('The area stays 1, so a wider curve must be lower.', 'Luasnya tetap 1, jadi kurva yang lebih lebar pasti lebih rendah.'),
    ),
    quiz(
      t('The mean is 70 and the deviation is 10. What is the z-score of 90?', 'Rata-ratanya 70 dan simpangan bakunya 10. Berapa z-score dari 90?'),
      [
        t('20', '20'),
        t('0.9', '0.9'),
        t('2', '2'),
      ],
      2,
      t('(90 - 70) / 10 is 2.', '(90 - 70) / 10 adalah 2.'),
    ),
  ],
};
