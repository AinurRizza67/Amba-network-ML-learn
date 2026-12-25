import { quiz, t } from '../helpers';
import type { Quiz } from '../types';

export const languageQuizzes: Readonly<Record<string, readonly Quiz[]>> = {
  tokens: [
    quiz(
      t('Why not give every word its own number?', 'Kenapa tidak memberi nomor untuk setiap kata utuh?'),
      [t('New and rare words would have none', 'Kata baru dan langka tidak akan punya nomor'), t('Words are too short', 'Kata terlalu pendek')],
      0,
      t('Pieces cover words that never appeared in training, with a vocabulary of limited size.', 'Potongan bisa mencakup kata yang tidak pernah muncul saat pelatihan, dengan kosakata berukuran terbatas.'),
    ),
    quiz(
      t('What does ## mean in a WordPiece token?', 'Apa arti ## pada token WordPiece?'),
      [
        t('It continues the previous piece', 'Sambungan dari potongan sebelumnya'),
        t('It is a comment', 'Sebuah komentar'),
        t('It is a rare word', 'Kata langka'),
      ],
      0,
      t('token and ##s together form tokens.', 'token dan ##s bersama-sama membentuk tokens.'),
    ),
    quiz(
      t('What does a model actually receive?', 'Apa yang sebenarnya diterima model?'),
      [
        t('Letters', 'Huruf'),
        t('Token ids', 'Nomor token'),
        t('Pixels', 'Piksel'),
      ],
      1,
      t('Each id picks one row of the embedding table.', 'Tiap nomor mengambil satu baris dari tabel embedding.'),
    ),
    quiz(
      t('Can you mix one model with another model\'s tokenizer?', 'Bolehkah model memakai tokenizer milik model lain?'),
      [
        t('Yes, always', 'Boleh, selalu'),
        t('Only for English', 'Hanya untuk bahasa Inggris'),
        t('No, the ids would not match', 'Tidak, nomornya tidak cocok'),
      ],
      2,
      t('The same id means a different piece in each vocabulary.', 'Nomor yang sama berarti potongan berbeda di tiap kosakata.'),
    ),
  ],
  attention: [
    quiz(
      t('Does attention alone know the word order?', 'Apakah attention sendiri mengetahui urutan kata?'),
      [t('Yes', 'Ya'), t('No, positions must be added', 'Tidak, posisi harus ditambahkan')],
      1,
      t('Shuffled words would give the same mix, so models add a position embedding.', 'Kata yang diacak akan menghasilkan campuran yang sama, jadi model menambahkan position embedding.'),
    ),
    quiz(
      t('Each row of attention weights adds up to what?', 'Berapa jumlah tiap baris bobot attention?'),
      [
        t('0', '0'),
        t('1', '1'),
        t('The number of tokens', 'Jumlah token'),
      ],
      1,
      t('Softmax is applied to every row.', 'Softmax diterapkan pada tiap baris.'),
    ),
    quiz(
      t('Why divide by the square root of d?', 'Kenapa dibagi akar d?'),
      [
        t('To round the numbers', 'Untuk membulatkan angka'),
        t('To shorten the text', 'Untuk memendekkan teks'),
        t('To keep softmax from saturating', 'Agar softmax tidak jenuh'),
      ],
      2,
      t('Large scores would push almost all weight onto one token and shrink the gradient.', 'Skor besar akan menumpuk hampir semua bobot pada satu token dan mengecilkan gradien.'),
    ),
    quiz(
      t('Which two are compared to get the scores?', 'Dua hal apa yang dibandingkan untuk mendapat skor?'),
      [
        t('Query and key', 'Query dan key'),
        t('Key and value', 'Key dan value'),
        t('Value and loss', 'Value dan loss'),
      ],
      0,
      t('The value is what gets mixed afterwards.', 'Value adalah yang dicampur setelahnya.'),
    ),
  ],
  pipeline: [
    quiz(
      t('What should you read before using a model from the Hub?', 'Apa yang perlu dibaca sebelum memakai model dari Hub?'),
      [t('Only the download count', 'Jumlah unduhannya saja'), t('The model card: data, limits, license', 'Model card: data, batasan, lisensi')],
      1,
      t('This model knows English reviews. On Indonesian text its answer would be a guess.', 'Model ini mengenal ulasan berbahasa Inggris. Untuk teks Indonesia jawabannya hanya tebakan.'),
    ),
    quiz(
      t('What does pretrained mean?', 'Apa arti pretrained?'),
      [
        t('It has random weights', 'Bobotnya masih acak'),
        t('It cannot be changed', 'Tidak bisa diubah'),
        t('Its weights were already learned', 'Bobotnya sudah dilatih'),
      ],
      2,
      t('You can use it directly or fine-tune it on your own data.', 'Kamu bisa langsung memakainya atau menyetelnya dengan datamu sendiri.'),
    ),
    quiz(
      t('The score is 0.98. Does that guarantee the label is right?', 'Skornya 0.98. Apakah labelnya pasti benar?'),
      [
        t('No, it can be confidently wrong', 'Tidak, ia bisa yakin tetapi salah'),
        t('Yes', 'Ya'),
        t('Only for long text', 'Hanya untuk teks panjang'),
      ],
      0,
      t('The score is the model\'s confidence, not proof.', 'Skor adalah keyakinan model, bukan bukti.'),
    ),
    quiz(
      t('What is fine-tuning?', 'Apa itu fine-tuning?'),
      [
        t('Deleting layers', 'Menghapus layer'),
        t('Training further on your data', 'Melatih lagi dengan datamu'),
        t('Changing the license', 'Mengubah lisensi'),
      ],
      1,
      t('It starts at learned weights, so it needs far less data.', 'Awalnya sudah berupa bobot terlatih, jadi datanya jauh lebih sedikit.'),
    ),
  ],
};
