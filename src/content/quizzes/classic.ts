import { quiz, t } from '../helpers';
import type { Quiz } from '../types';

export const classicQuizzes: Readonly<Record<string, readonly Quiz[]>> = {
  knn: [
    quiz(
      t('What happens with k = 1?', 'Apa yang terjadi jika k = 1?'),
      [t('It memorizes the noise', 'Ia menghafal derau'), t('It always predicts one class', 'Ia selalu menebak satu kelas')],
      0,
      t('Every training point owns its own island, which is overfitting.', 'Setiap titik latih punya pulaunya sendiri, dan itulah overfitting.'),
    ),
    quiz(
      t('What does KNN do during training?', 'Apa yang dilakukan KNN saat pelatihan?'),
      [
        t('It stores the data', 'Menyimpan data'),
        t('It fits a line', 'Mencocokkan garis'),
        t('It grows a tree', 'Menumbuhkan pohon'),
      ],
      0,
      t('The real work happens at prediction time, when distances are measured.', 'Pekerjaan sebenarnya terjadi saat prediksi, ketika jarak diukur.'),
    ),
    quiz(
      t('With k = 5, the neighbors are A, A, B, A, B. What is predicted?', 'Dengan k = 5, tetangganya A, A, B, A, B. Apa tebakannya?'),
      [
        t('B', 'B'),
        t('A', 'A'),
        t('A tie', 'Seri'),
      ],
      1,
      t('A wins the vote 3 to 2.', 'A menang suara 3 lawan 2.'),
    ),
    quiz(
      t('Why is k often odd for two classes?', 'Kenapa k sering ganjil untuk dua kelas?'),
      [
        t('To run faster', 'Agar lebih cepat'),
        t('To save memory', 'Menghemat memori'),
        t('To avoid ties', 'Menghindari seri'),
      ],
      2,
      t('An odd number of votes cannot split evenly between two classes.', 'Jumlah suara ganjil tidak bisa terbagi rata untuk dua kelas.'),
    ),
  ],
  'decision-tree': [
    quiz(
      t('A leaf holds 10 cats and 10 dogs. What is its Gini?', 'Sebuah daun berisi 10 kucing dan 10 anjing. Berapa Gini-nya?'),
      [t('0', '0'), t('0.5', '0.5'), t('1', '1')],
      1,
      t('1 minus (0.25 + 0.25) is 0.5, the worst case for two classes.', '1 dikurangi (0.25 + 0.25) adalah 0.5, kondisi terburuk untuk dua kelas.'),
    ),
    quiz(
      t('A leaf holds only cats. What is its Gini?', 'Sebuah daun hanya berisi kucing. Berapa Gini-nya?'),
      [
        t('0', '0'),
        t('1', '1'),
        t('0.5', '0.5'),
      ],
      0,
      t('A pure leaf has no mix at all.', 'Daun yang murni tidak punya campuran sama sekali.'),
    ),
    quiz(
      t('What does a smaller max_depth do?', 'Apa akibat max_depth yang lebih kecil?'),
      [
        t('Always raises test score', 'Selalu menaikkan skor uji'),
        t('Reduces overfitting', 'Mengurangi overfitting'),
        t('Adds more leaves', 'Menambah daun'),
      ],
      1,
      t('A shallow tree is simpler. Too shallow and it underfits.', 'Pohon dangkal lebih sederhana. Kalau terlalu dangkal, ia underfit.'),
    ),
    quiz(
      t('Does a decision tree need scaled features?', 'Apakah decision tree butuh fitur yang diskalakan?'),
      [
        t('Yes, always', 'Ya, selalu'),
        t('Only for text', 'Hanya untuk teks'),
        t('No', 'Tidak'),
      ],
      2,
      t('Each question compares one feature with a limit, so units do not matter.', 'Tiap pertanyaan membandingkan satu fitur dengan sebuah batas, jadi satuan tidak berpengaruh.'),
    ),
  ],
  'random-forest': [
    quiz(
      t('Does adding more trees cause overfitting?', 'Apakah menambah pohon menyebabkan overfitting?'),
      [t('Yes, quickly', 'Ya, dengan cepat'), t('Generally no, it only costs time', 'Umumnya tidak, hanya menambah waktu')],
      1,
      t('The average settles as trees are added. Depth is the setting that controls overfitting.', 'Rata-ratanya makin stabil saat pohon ditambah. Kedalamanlah yang mengatur overfitting.'),
    ),
    quiz(
      t('What makes the trees differ?', 'Apa yang membuat pohon-pohonnya berbeda?'),
      [
        t('Different labels', 'Label berbeda'),
        t('Random rows and random features', 'Baris acak dan fitur acak'),
        t('Different languages', 'Bahasa berbeda'),
      ],
      1,
      t('Each tree sees its own sample, and each split sees only some features.', 'Tiap pohon melihat sampelnya sendiri, dan tiap percabangan hanya melihat sebagian fitur.'),
    ),
    quiz(
      t('100 trees vote, 72 say yes. What probability is reported?', '100 pohon memilih, 72 menjawab ya. Berapa probabilitasnya?'),
      [
        t('1', '1'),
        t('0.28', '0.28'),
        t('0.72', '0.72'),
      ],
      2,
      t('With pure leaves, the share of votes becomes the probability.', 'Dengan daun murni, porsi suara menjadi probabilitasnya.'),
    ),
    quiz(
      t('What does bootstrap sampling mean?', 'Apa arti bootstrap sampling?'),
      [
        t('Drawing rows with replacement', 'Mengambil baris dengan pengembalian'),
        t('Deleting outliers', 'Menghapus pencilan'),
        t('Sorting rows', 'Mengurutkan baris'),
      ],
      0,
      t('The same row can be drawn twice, while others are left out.', 'Baris yang sama bisa terambil dua kali, sementara yang lain tidak ikut.'),
    ),
  ],
  boosting: [
    quiz(
      t('Train loss falls but test loss starts to rise. What now?', 'Loss latih turun tetapi loss uji mulai naik. Apa yang harus dilakukan?'),
      [t('Add more rounds', 'Tambah putaran'), t('Stop early', 'Berhenti lebih awal'), t('Raise the learning rate', 'Naikkan learning rate')],
      1,
      t('That turning point is where overfitting begins. Early stopping uses it, measured on validation data.', 'Titik balik itu adalah awal overfitting. Early stopping memanfaatkannya, diukur pada data validasi.'),
    ),
    quiz(
      t('How does boosting differ from a random forest?', 'Apa beda boosting dengan random forest?'),
      [
        t('Trees are independent', 'Pohon saling bebas'),
        t('It has a single tree', 'Hanya ada satu pohon'),
        t('Trees are built one after another', 'Pohon dibuat berurutan'),
      ],
      2,
      t('Every new tree works on the errors left by the ones before it.', 'Tiap pohon baru mengerjakan kesalahan yang tersisa dari pohon sebelumnya.'),
    ),
    quiz(
      t('You lower the learning rate. What do you usually need?', 'Kamu menurunkan learning rate. Apa yang biasanya dibutuhkan?'),
      [
        t('More trees', 'Lebih banyak pohon'),
        t('Fewer trees', 'Lebih sedikit pohon'),
        t('Deeper trees', 'Pohon lebih dalam'),
      ],
      0,
      t('Smaller steps need more of them to go the same distance.', 'Langkah yang lebih kecil butuh jumlah lebih banyak untuk menempuh jarak yang sama.'),
    ),
    quiz(
      t('On which data do XGBoost and LightGBM usually shine?', 'Pada data apa XGBoost dan LightGBM biasanya unggul?'),
      [
        t('Raw images', 'Gambar mentah'),
        t('Tables', 'Tabel'),
        t('Raw audio', 'Audio mentah'),
      ],
      1,
      t('Images and audio are usually better served by neural networks.', 'Gambar dan audio biasanya lebih cocok untuk neural network.'),
    ),
  ],
  kmeans: [
    quiz(
      t('Can you choose k by picking the lowest inertia?', 'Bolehkah memilih k dengan mengambil inertia terendah?'),
      [t('Yes', 'Boleh'), t('No, it always falls as k grows', 'Tidak, karena selalu turun saat k bertambah')],
      1,
      t('With one center per point inertia is 0. Look for the elbow or use the silhouette score.', 'Kalau tiap titik punya pusat sendiri, inertia menjadi 0. Cari titik siku atau pakai silhouette score.'),
    ),
    quiz(
      t('What are the two repeating steps of k-means?', 'Apa dua langkah berulang pada k-means?'),
      [
        t('Assign points, move centers', 'Tetapkan titik, geser pusat'),
        t('Split, then merge', 'Pecah, lalu gabung'),
        t('Train, then test', 'Latih, lalu uji'),
      ],
      0,
      t('It repeats until the centers stop moving.', 'Ini diulang sampai pusatnya berhenti bergerak.'),
    ),
    quiz(
      t('Where does a center move to?', 'Ke mana sebuah pusat berpindah?'),
      [
        t('The farthest point', 'Titik terjauh'),
        t('The mean of its points', 'Rata-rata titiknya'),
        t('A random point', 'Titik acak'),
      ],
      1,
      t('The mean is the spot with the lowest total squared distance.', 'Rata-rata adalah tempat dengan total kuadrat jarak terkecil.'),
    ),
    quiz(
      t('Why run k-means several times?', 'Kenapa k-means dijalankan beberapa kali?'),
      [
        t('To find labels', 'Untuk mencari label'),
        t('To add features', 'Untuk menambah fitur'),
        t('The start is random', 'Titik awalnya acak'),
      ],
      2,
      t('A bad start can end in a poor grouping, so the best run is kept.', 'Awal yang buruk bisa berakhir pada kelompok yang buruk, jadi hasil terbaik yang disimpan.'),
    ),
  ],
  pca: [
    quiz(
      t('Should you scale features before PCA when units differ?', 'Perlukah menskalakan fitur sebelum PCA jika satuannya berbeda?'),
      [t('Yes', 'Perlu'), t('No', 'Tidak')],
      0,
      t('PCA chases variance, and a feature in millimeters would win over one in kilometers for no good reason.', 'PCA mengejar varians, dan fitur dalam milimeter akan mengalahkan fitur dalam kilometer tanpa alasan yang benar.'),
    ),
    quiz(
      t('What does the first component follow?', 'Apa yang diikuti komponen pertama?'),
      [
        t('The first column', 'Kolom pertama'),
        t('The labels', 'Label'),
        t('The direction of most variance', 'Arah dengan varians terbesar'),
      ],
      2,
      t('PCA never sees the labels.', 'PCA tidak pernah melihat label.'),
    ),
    quiz(
      t('The variance ratios are 0.92 and 0.05. How much do two components keep?', 'Rasio variansnya 0.92 dan 0.05. Berapa yang disimpan dua komponen?'),
      [
        t('97%', '97%'),
        t('92%', '92%'),
        t('87%', '87%'),
      ],
      0,
      t('The ratios add up.', 'Rasionya tinggal dijumlahkan.'),
    ),
    quiz(
      t('What is the angle between two components?', 'Berapa sudut antara dua komponen?'),
      [
        t('45°', '45°'),
        t('90°', '90°'),
        t('0°', '0°'),
      ],
      1,
      t('Components are perpendicular, so each adds new information.', 'Komponen saling tegak lurus, jadi masing-masing menambah informasi baru.'),
    ),
  ],
};
