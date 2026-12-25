import { quiz, t } from '../helpers';
import type { Quiz } from '../types';

export const neuralQuizzes: Readonly<Record<string, readonly Quiz[]>> = {
  neuron: [
    quiz(
      t('What would a deep network be without activations?', 'Apa jadinya jaringan dalam tanpa aktivasi?'),
      [t('Just one linear function', 'Hanya satu fungsi linear'), t('More accurate', 'Lebih akurat')],
      0,
      t('Lines stacked on lines are still a line. The bend is what adds power.', 'Garis yang ditumpuk di atas garis tetaplah garis. Lengkungan itulah yang menambah kemampuan.'),
    ),
    quiz(
      t('Inputs [1, 2], weights [3, 1], bias 0.5. What is the sum before activation?', 'Masukan [1, 2], bobot [3, 1], bias 0.5. Berapa jumlahnya sebelum aktivasi?'),
      [
        t('5.5', '5.5'),
        t('5', '5'),
        t('7.5', '7.5'),
      ],
      0,
      t('3 + 2 + 0.5 is 5.5.', '3 + 2 + 0.5 adalah 5.5.'),
    ),
    quiz(
      t('What is ReLU(-3)?', 'Berapa ReLU(-3)?'),
      [
        t('-3', '-3'),
        t('0', '0'),
        t('3', '3'),
      ],
      1,
      t('ReLU turns every negative number into 0.', 'ReLU mengubah semua angka negatif menjadi 0.'),
    ),
    quiz(
      t('What does the bias do?', 'Apa fungsi bias?'),
      [
        t('Removes noise', 'Membuang derau'),
        t('Speeds up training', 'Mempercepat pelatihan'),
        t('Shifts when the neuron fires', 'Menggeser kapan neuron aktif'),
      ],
      2,
      t('Without it, the boundary would always pass through zero.', 'Tanpa bias, batasnya akan selalu melewati nol.'),
    ),
  ],
  layers: [
    quiz(
      t('How many weights does nn.Linear(10, 5) have, without bias?', 'Berapa bobot nn.Linear(10, 5), tanpa bias?'),
      [t('15', '15'), t('50', '50'), t('55', '55')],
      1,
      t('Every input connects to every neuron: 10 times 5. The bias adds 5 more.', 'Setiap masukan terhubung ke setiap neuron: 10 kali 5. Bias menambah 5 lagi.'),
    ),
    quiz(
      t('What must follow nn.Linear(6, 8) and nn.ReLU()?', 'Apa yang harus mengikuti nn.Linear(6, 8) dan nn.ReLU()?'),
      [
        t('nn.Linear(6, n)', 'nn.Linear(6, n)'),
        t('nn.Linear(n, 8)', 'nn.Linear(n, 8)'),
        t('nn.Linear(8, n)', 'nn.Linear(8, n)'),
      ],
      2,
      t('The next input size must equal the previous output size.', 'Ukuran masukan berikutnya harus sama dengan ukuran keluaran sebelumnya.'),
    ),
    quiz(
      t('How many parameters does nn.ReLU() have?', 'Berapa parameter yang dimiliki nn.ReLU()?'),
      [
        t('0', '0'),
        t('1', '1'),
        t('One per neuron', 'Satu per neuron'),
      ],
      0,
      t('It is a fixed function with nothing to learn.', 'Ia fungsi tetap yang tidak punya apa pun untuk dipelajari.'),
    ),
    quiz(
      t('A batch of 32 rows enters nn.Linear(6, 8). What comes out?', 'Batch berisi 32 baris masuk ke nn.Linear(6, 8). Apa keluarannya?'),
      [
        t('(6, 8)', '(6, 8)'),
        t('(32, 8)', '(32, 8)'),
        t('(8, 32)', '(8, 32)'),
      ],
      1,
      t('The batch size stays, the feature size changes.', 'Ukuran batch tetap, ukuran fitur berubah.'),
    ),
  ],
  'softmax-loss': [
    quiz(
      t('Should the model end with Softmax when you use nn.CrossEntropyLoss?', 'Perlukah model diakhiri Softmax jika memakai nn.CrossEntropyLoss?'),
      [t('Yes', 'Perlu'), t('No, the loss already applies it', 'Tidak, loss sudah menerapkannya')],
      1,
      t('It expects raw logits. Applying softmax twice flattens the gradient and slows learning.', 'Ia mengharapkan logit mentah. Softmax dua kali meratakan gradien dan memperlambat belajar.'),
    ),
    quiz(
      t('What do softmax outputs add up to?', 'Berapa jumlah semua keluaran softmax?'),
      [
        t('100', '100'),
        t('1', '1'),
        t('The number of classes', 'Jumlah kelas'),
      ],
      1,
      t('That is what makes them probabilities.', 'Itulah yang menjadikannya probabilitas.'),
    ),
    quiz(
      t('The right class got probability 1. What is the cross-entropy?', 'Kelas yang benar mendapat probabilitas 1. Berapa cross-entropy-nya?'),
      [
        t('1', '1'),
        t('Infinite', 'Tak hingga'),
        t('0', '0'),
      ],
      2,
      t('-log(1) is 0, so there is no surprise.', '-log(1) adalah 0, jadi tidak ada kejutan.'),
    ),
    quiz(
      t('Which mistake costs the most?', 'Kesalahan mana yang paling mahal?'),
      [
        t('Confident and wrong', 'Yakin tetapi salah'),
        t('Unsure and wrong', 'Ragu dan salah'),
        t('Unsure and right', 'Ragu tetapi benar'),
      ],
      0,
      t('The loss climbs steeply as the probability of the right class nears 0.', 'Loss melonjak saat probabilitas kelas yang benar mendekati 0.'),
    ),
  ],
  backprop: [
    quiz(
      t('Why call zero_grad() before each backward pass?', 'Kenapa memanggil zero_grad() sebelum tiap backward pass?'),
      [t('PyTorch adds gradients to the old ones', 'PyTorch menambahkan gradien ke yang lama'), t('To reset the weights', 'Untuk mengembalikan bobot ke awal')],
      0,
      t('Without it, the blame from earlier batches mixes into the current step.', 'Tanpa itu, kesalahan dari batch sebelumnya tercampur ke langkah sekarang.'),
    ),
    quiz(
      t('What does loss.backward() do?', 'Apa yang dilakukan loss.backward()?'),
      [
        t('Updates the weights', 'Memperbarui bobot'),
        t('Computes the gradients', 'Menghitung gradien'),
        t('Reloads the data', 'Memuat ulang data'),
      ],
      1,
      t('The update itself is done by optimizer.step().', 'Pembaruannya sendiri dilakukan oleh optimizer.step().'),
    ),
    quiz(
      t('y = 3u and u = 2x. What is dy/dx?', 'y = 3u dan u = 2x. Berapa dy/dx?'),
      [
        t('5', '5'),
        t('1.5', '1.5'),
        t('6', '6'),
      ],
      2,
      t('The chain rule multiplies the slopes: 3 times 2.', 'Aturan rantai mengalikan kemiringannya: 3 kali 2.'),
    ),
    quiz(
      t('You call backward twice without clearing. What happens to the gradients?', 'Kamu memanggil backward dua kali tanpa mengosongkan. Apa yang terjadi pada gradiennya?'),
      [
        t('They add up', 'Menumpuk'),
        t('They are replaced', 'Diganti'),
        t('They become 0', 'Menjadi 0'),
      ],
      0,
      t('PyTorch accumulates gradients until you clear them.', 'PyTorch menumpuk gradien sampai kamu mengosongkannya.'),
    ),
  ],
  'training-loop': [
    quiz(
      t('This accuracy was measured on training data. What is missing?', 'Akurasi ini diukur pada data latih. Apa yang kurang?'),
      [t('Nothing', 'Tidak ada'), t('A test set', 'Data uji'), t('A bigger model', 'Model yang lebih besar')],
      1,
      t('Only unseen data shows whether the network learned the shape or memorized the points.', 'Hanya data baru yang menunjukkan apakah jaringan mempelajari bentuknya atau sekadar menghafal titiknya.'),
    ),
    quiz(
      t('What is the correct order?', 'Mana urutan yang benar?'),
      [
        t('zero_grad, backward, step', 'zero_grad, backward, step'),
        t('step, backward, zero_grad', 'step, backward, zero_grad'),
        t('backward, zero_grad, step', 'backward, zero_grad, step'),
      ],
      0,
      t('Clear, compute, then update. Clearing after backward would erase the gradients.', 'Kosongkan, hitung, lalu perbarui. Mengosongkan setelah backward akan menghapus gradiennya.'),
    ),
    quiz(
      t('What is one epoch?', 'Apa itu satu epoch?'),
      [
        t('One batch', 'Satu batch'),
        t('One pass over all training data', 'Satu kali melewati semua data latih'),
        t('One weight update', 'Satu pembaruan bobot'),
      ],
      1,
      t('With small batches, one epoch holds many updates.', 'Dengan batch kecil, satu epoch berisi banyak pembaruan.'),
    ),
    quiz(
      t('Why use torch.no_grad() for evaluation?', 'Kenapa memakai torch.no_grad() saat evaluasi?'),
      [
        t('It raises accuracy', 'Menaikkan akurasi'),
        t('It resets the weights', 'Mengatur ulang bobot'),
        t('Gradients are not needed', 'Gradien tidak dibutuhkan'),
      ],
      2,
      t('Skipping them saves memory and time.', 'Melewatkannya menghemat memori dan waktu.'),
    ),
  ],
  convolution: [
    quiz(
      t('Why use convolution instead of a Linear layer for images?', 'Kenapa memakai konvolusi, bukan layer Linear, untuk gambar?'),
      [t('The same small filter is reused everywhere', 'Filter kecil yang sama dipakai di semua tempat'), t('Linear layers cannot read images', 'Layer Linear tidak bisa membaca gambar')],
      0,
      t('Reuse means far fewer weights, and an edge is recognized wherever it appears.', 'Pemakaian ulang membuat bobot jauh lebih sedikit, dan tepi dikenali di mana pun ia muncul.'),
    ),
    quiz(
      t('A 6×6 image meets a 3×3 kernel without padding. What size comes out?', 'Gambar 6×6 bertemu kernel 3×3 tanpa padding. Berapa ukuran hasilnya?'),
      [
        t('6×6', '6×6'),
        t('4×4', '4×4'),
        t('3×3', '3×3'),
      ],
      1,
      t('6 - 3 + 1 is 4.', '6 - 3 + 1 adalah 4.'),
    ),
    quiz(
      t('Why does a convolution need so few weights?', 'Kenapa konvolusi hanya butuh sedikit bobot?'),
      [
        t('Images are small', 'Gambarnya kecil'),
        t('It has no output', 'Tidak punya keluaran'),
        t('The kernel is reused everywhere', 'Kernel dipakai ulang di semua posisi'),
      ],
      2,
      t('The same small window slides over the whole picture.', 'Jendela kecil yang sama digeser ke seluruh gambar.'),
    ),
    quiz(
      t('What does padding=1 do for a 3×3 kernel?', 'Apa fungsi padding=1 untuk kernel 3×3?'),
      [
        t('Keeps the image size', 'Menjaga ukuran gambar'),
        t('Halves the image', 'Memperkecil gambar jadi setengah'),
        t('Adds a color channel', 'Menambah kanal warna'),
      ],
      0,
      t('One extra border on each side makes up for the lost edge.', 'Satu tepi tambahan di tiap sisi mengganti tepi yang hilang.'),
    ),
  ],
};
