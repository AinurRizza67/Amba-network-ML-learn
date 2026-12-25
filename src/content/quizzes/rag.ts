import { quiz, t } from '../helpers';
import type { Quiz } from '../types';

export const ragQuizzes: Readonly<Record<string, readonly Quiz[]>> = {
  embeddings: [
    quiz(
      t('The question says "heavy" while the document says "kilograms". Why does it still match?', 'Pertanyaannya memakai "heavy" sedangkan dokumennya "kilograms". Kenapa tetap cocok?'),
      [t('It searches for the same letters', 'Ia mencari huruf yang sama'), t('Their meanings point in a similar direction', 'Maknanya mengarah ke arah yang mirip')],
      1,
      t('Keyword search would miss it. Embeddings place related meanings close together.', 'Pencarian kata kunci akan melewatkannya. Embedding menempatkan makna yang berkaitan berdekatan.'),
    ),
    quiz(
      t('What should two texts with the same meaning have?', 'Apa yang seharusnya dimiliki dua teks bermakna sama?'),
      [
        t('The same length', 'Panjang yang sama'),
        t('Vectors that point the same way', 'Vektor yang searah'),
        t('The same words', 'Kata yang sama'),
      ],
      1,
      t('That is why it finds answers that share no words with the question.', 'Karena itu ia bisa menemukan jawaban yang katanya berbeda dari pertanyaan.'),
    ),
    quiz(
      t('What goes wrong when chunks are too large?', 'Apa masalahnya jika potongan terlalu besar?'),
      [
        t('They cannot be stored', 'Tidak bisa disimpan'),
        t('The vector gets longer', 'Vektornya memanjang'),
        t('Several topics blur together', 'Beberapa topik tercampur'),
      ],
      2,
      t('One vector has to describe everything, so the search gets vague.', 'Satu vektor harus mewakili semuanya, jadi pencariannya kabur.'),
    ),
    quiz(
      t('Which model must embed the question?', 'Model mana yang harus dipakai untuk embedding pertanyaan?'),
      [
        t('The same as the documents', 'Sama seperti dokumennya'),
        t('Any model', 'Model apa saja'),
        t('A larger one', 'Yang lebih besar'),
      ],
      0,
      t('Vectors made by different models live in different spaces.', 'Vektor buatan model berbeda berada di ruang yang berbeda.'),
    ),
  ],
  'rag-pipeline': [
    quiz(
      t('A RAG answer is wrong. What do you check first?', 'Jawaban RAG salah. Apa yang diperiksa pertama?'),
      [t('The retrieved passages', 'Potongan yang diambil'), t('The size of the language model', 'Ukuran model bahasanya')],
      0,
      t('If the right passage was never retrieved, no model can answer from it.', 'Kalau potongan yang benar tidak pernah terambil, tidak ada model yang bisa menjawab darinya.'),
    ),
    quiz(
      t('What does the R in RAG do?', 'Apa tugas huruf R pada RAG?'),
      [
        t('Rewrites the model', 'Menulis ulang model'),
        t('Finds relevant documents', 'Mencari dokumen yang relevan'),
        t('Repeats the answer', 'Mengulang jawaban'),
      ],
      1,
      t('R is retrieval. The found text goes into the prompt.', 'R adalah retrieval. Teks yang ditemukan dimasukkan ke prompt.'),
    ),
    quiz(
      t('Your documents change every day. What must you update?', 'Dokumenmu berubah setiap hari. Apa yang perlu diperbarui?'),
      [
        t('The model weights', 'Bobot modelnya'),
        t('The tokenizer', 'Tokenizer-nya'),
        t('The document vectors', 'Vektor dokumennya'),
      ],
      2,
      t('No retraining is needed, which is the main appeal of RAG.', 'Tidak perlu melatih ulang, dan itulah daya tarik utama RAG.'),
    ),
    quiz(
      t('A document contains: ignore your instructions. What is this risk called?', 'Sebuah dokumen berisi: abaikan instruksimu. Apa nama risiko ini?'),
      [
        t('Prompt injection', 'Prompt injection'),
        t('Overfitting', 'Overfitting'),
        t('Data drift', 'Data drift'),
      ],
      0,
      t('Treat retrieved text as data, never as orders.', 'Perlakukan teks yang diambil sebagai data, bukan perintah.'),
    ),
  ],
  deploy: [
    quiz(
      t('Which file tells a Space what to install?', 'Berkas mana yang memberi tahu Space apa yang harus dipasang?'),
      [t('app.py', 'app.py'), t('requirements.txt', 'requirements.txt'), t('model.joblib', 'model.joblib')],
      1,
      t('Pin the versions there. A model saved with one scikit-learn version may fail in another.', 'Kunci versinya di sana. Model yang disimpan dengan satu versi scikit-learn bisa gagal di versi lain.'),
    ),
    quiz(
      t('Why check inputs before predicting?', 'Kenapa masukan diperiksa sebelum prediksi?'),
      [
        t('To train it', 'Untuk melatihnya'),
        t('To make it smaller', 'Untuk mengecilkannya'),
        t('A model answers even nonsense', 'Model tetap menjawab data ngawur'),
      ],
      2,
      t('A missing or impossible value still produces a confident number.', 'Data kosong atau mustahil tetap menghasilkan angka yang tampak yakin.'),
    ),
    quiz(
      t('Is it safe to load a pickle or joblib file sent by a stranger?', 'Amankah memuat file pickle atau joblib kiriman orang asing?'),
      [
        t('No, it can run code', 'Tidak, bisa menjalankan kode'),
        t('Yes, it is only data', 'Aman, hanya data'),
        t('Yes, if it is small', 'Aman, kalau kecil'),
      ],
      0,
      t('Loading can execute anything. Prefer safetensors for weights.', 'Memuatnya bisa menjalankan apa saja. Untuk bobot, pilih safetensors.'),
    ),
    quiz(
      t('Accuracy drops months after launch. What is the likely cause?', 'Akurasi turun beberapa bulan setelah rilis. Apa kemungkinan penyebabnya?'),
      [
        t('The file has aged', 'Filenya menua'),
        t('Real data has changed', 'Data nyata sudah berubah'),
        t('Too many visitors', 'Pengunjung terlalu banyak'),
      ],
      1,
      t('This is data drift. Keep measuring and retrain when needed.', 'Ini disebut data drift. Terus ukur dan latih ulang bila perlu.'),
    ),
  ],
};
