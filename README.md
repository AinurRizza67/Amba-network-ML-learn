<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/logo/amba-ocean.png">
  <img src="docs/logo/amba-light-background.png" alt="Amba Network" width="420">
</picture>

**Belajar machine learning sambil melihat modelnya bekerja.**

Gratis, tanpa login, langsung di browser.

**Indonesia** | [English](README.en.md)

</div>

![Halaman utama Amba Network](docs/screenshots/home.jpg)

## Tentang proyek ini

Saya membuat Amba Network supaya saya sendiri, dan orang lain, lebih paham cara kerja model machine learning. Rumus sering terasa jauh dari kodenya. Di sini keduanya diletakkan di satu layar: kamu menulis Python, lalu gambar di atas editor ikut berubah mengikuti kodemu.

Tidak ada akun yang perlu dibuat. Progres belajarmu disimpan di browser dan tidak dikirim ke mana pun.

Materi baru tentang kecerdasan buatan dan robotika akan ditambahkan bertahap.

## Tampilan

Kode dijalankan, garisnya turun ke titik terendah, dan jawabannya langsung diperiksa.

![Pelajaran gradient descent dengan visual langsung](docs/screenshots/lesson-gradient.jpg)

Halaman berikutnya selalu ada di dalam halaman yang sedang dibuka. Kamera tinggal masuk ke sana.

![Animasi zoom dari Beranda ke jalur belajar](docs/screenshots/zoom.gif)

| Jalur belajar | Kuis |
|---|---|
| ![Jalur belajar](docs/screenshots/tracks.jpg) | ![Kuis](docs/screenshots/quiz.jpg) |
| **Riwayat** | **Jaringan saraf** |
| ![Riwayat belajar](docs/screenshots/history.jpg) | ![Pelajaran layer PyTorch](docs/screenshots/lesson-layers.jpg) |

Warna website berganti saat Beranda digulir: biru, senja, lalu hijau. Warna terakhir ikut terbawa ke halaman lain.

![Beranda dengan tema hijau](docs/screenshots/home-toxin.jpg)

## Yang dipelajari

Ada 8 track, 40 pelajaran, dan 8 tantangan. Kamu bisa mulai dari nol, karena track pertama membahas Python dasar.

| No | Track | Isi | Tantangan |
|---|---|---|---|
| 1 | Dasar Python | Variabel, tipe data, if dan else, list, for, while, dictionary, fungsi | Menghitung kata |
| 2 | NumPy dan pandas | Array, broadcasting, DataFrame, groupby | Memperbaiki tabel penjualan |
| 3 | Matematika | Vektor, jarak Euclidean, perkalian matriks, gradient descent, probabilitas | Mencari vektor terdekat |
| 4 | Fondasi machine learning | Supervised dan unsupervised, train dan test, regresi linear dan logistik, evaluasi | Model pertama yang jujur |
| 5 | Model klasik | KNN, decision tree, random forest, XGBoost, LightGBM, K-means, PCA | Memilih model dengan cross-validation |
| 6 | Neural network | Neuron, layer, softmax, backpropagation, training loop, konvolusi | Klasifikasi iris |
| 7 | Transformer | Token, self-attention, menjalankan model | Causal attention |
| 8 | RAG dan deployment | Embedding, pencarian dokumen, prompt, deployment | RAG yang mengaku tidak tahu |

## Cara memakai

1. **Tonton** pengantar singkatnya, lalu geser angka pada rumus untuk melihat pengaruhnya.
2. **Tulis** kodenya. Bagian `___` diganti dengan jawabanmu.
3. **Jalankan**. Baris yang keliru akan ditunjuk, dan petunjuk bisa dibuka satu per satu.
4. **Jawab** empat soal kuis, kemudian pelajaran berikutnya dibuka dari sana.

Belajar bisa dihentikan kapan saja. Kode dan posisi kursormu masih ada saat kamu kembali. Riwayat juga bisa dihapus, satu pelajaran atau semuanya, dari halaman Riwayat.

## Menjalankan di komputer sendiri

Yang dibutuhkan hanya [Node.js](https://nodejs.org) 20 atau lebih baru.

```bash
git clone https://github.com/AinurRizza67/Amba-network-ML-learn.git
cd Amba-network-ML-learn
npm install
npm run dev
```

Pustaka Python sekitar 38 MB diunduh saat pertama kali dijalankan, dan setiap filenya dicocokkan dengan SHA-256. Setelah itu website bisa dipakai tanpa internet.

Versi `dev` lebih berat karena dipakai untuk pengembangan. Untuk mencoba versi aslinya:

```bash
npm run build
npm run preview
```

<details>
<summary><b>Memasangnya di Cloudflare Pages</b></summary>

1. Fork repo ini, lalu hubungkan ke Cloudflare Pages.
2. Isi build command dengan `npm run build` dan output directory dengan `dist`.
3. Tambahkan environment variable `NODE_VERSION` bernilai `24`.
4. Setelah online, jalankan `npm run verify:live -- https://alamat-websitemu` dari commit yang sama. Semua file di hosting akan dibandingkan dengan build di komputermu.

GitHub Pages juga bisa dipakai, tetapi header keamanan di `_headers` tidak dibaca di sana.

Kalau kamu memasang salinan sendiri, ganti juga isi `src/config/donate.json` dan `src/config/site.ts`.

</details>

<details>
<summary><b>Daftar pengujian</b></summary>

| Perintah | Yang diperiksa |
|---|---|
| `npm run test:content` | Semua solusi lulus, semua kode awal gagal, dan kedua bahasa lengkap |
| `npm run test:e2e` | Semua pelajaran dikerjakan di browser sungguhan |
| `npm run test:security` | Percobaan serangan ke website sendiri |
| `npm run test:chaos` | Kode macet, internet putus, dan file rusak |
| `npm run test:torch` | Versi kecil PyTorch dibandingkan dengan PyTorch asli |

Pengujian browser membutuhkan Chrome atau Edge. Jalankan `npm run build` lebih dulu.

</details>

## Yang asli dan yang disederhanakan

- NumPy, pandas, SciPy, scikit-learn, matplotlib, XGBoost, dan LightGBM adalah pustaka asli. Semuanya dijalankan di browser lewat [Pyodide](https://pyodide.org).
- PyTorch belum tersedia di Pyodide. Sebagai gantinya, `import torch` memuat versi kecil berbasis NumPy yang dibuat untuk pelajaran di sini. Hasilnya cocok dengan PyTorch 2.4.1 pada 52 dari 52 perbandingan, tetapi fiturnya tidak lengkap.
- `transformers` dan `sentence_transformers` juga versi kecil, dengan bobot asli dari dua model Hugging Face.
- H2O hanya dijelaskan karena membutuhkan server Java.
- Pelajaran RAG berhenti di penyusunan prompt. Model bahasa besar terlalu berat untuk dijalankan di sini.

## Donasi

Semua materi tetap gratis. Kalau website ini membantumu dan kamu ingin mendukungnya, donasi diterima lewat QRIS dari aplikasi bank atau dompet digital mana pun. Nominalnya bebas.

<img src="public/donate/qris.jpg" alt="QRIS Amba Network, Konter" width="300">

Pastikan nama penerima yang muncul adalah **Amba Network, Konter** sebelum membayar. Kalau berbeda, batalkan dan kabari saya.

<!-- solana:start -->
<!-- solana:end -->

## Dokumen lain

- [readprogram.md](readprogram.md) menjelaskan cara kerja kodenya, file demi file.
- [Laporan Amba Network.pdf](docs/Laporan%20Amba%20Network.pdf) membahas isi folder, hosting, dan keamanan.
- [security-notes.md](docs/security-notes.md) memuat ancaman yang diperhitungkan dan cara menanganinya.
- [REFERENCES.md](REFERENCES.md) mencatat sumber belajar, font, model, dan lisensinya.

## Kontak

Ada pertanyaan, menemukan kesalahan, atau ingin meminta materi tertentu? Hubungi saya di sini.

<img src="docs/icons/github.svg" alt="GitHub" width="20" align="center"> [AinurRizza67](https://github.com/AinurRizza67)

<img src="docs/icons/email.svg" alt="Email" width="20" align="center"> [nexusexd@gmail.com](mailto:nexusexd@gmail.com)
