# Penjelasan program

Kode sengaja tidak memakai komentar. Semua penjelasannya ada di sini.

## Gambaran besar

Amba Network adalah situs statis: tidak ada server, database, atau login. Python berjalan di komputer pengunjung lewat Pyodide.

```
Pengguna mengetik
   -> CodeEditor
   -> engine.analyze()        membaca kode tanpa menjalankannya
   -> worker (Pyodide)        mengurai kode dengan modul ast
   -> visual dan status baris diperbarui

Pengguna menekan Run code
   -> engine.run()
   -> worker                  memuat pustaka, menjalankan kode, memeriksa jawaban
   -> terminal, visual, status, dan riwayat diperbarui
```

Python berjalan di Web Worker, yaitu proses terpisah dari halaman. Karena itu perulangan tanpa akhir tidak membekukan situs: worker-nya cukup dimatikan lalu dibuat ulang.

## Isi folder

| Lokasi | Isi |
|---|---|
| `src/content/` | Materi: 8 jalur, 40 pelajaran, 8 tantangan |
| `src/engine/` | Penghubung halaman dengan Python |
| `src/scenes/` | Gambar dan animasi pelajaran |
| `src/components/` | Bagian antarmuka: editor, status, otak 3D, rumus |
| `src/pages/` | Halaman Home, jalur belajar, pelajaran, History, Challenge, Donate |
| `src/theme/` | Tiga tema warna dan penyimpanannya |
| `src/motion/` | Sunset scroll, zoom antar halaman, dan latar neuron |
| `src/state/progress.ts` | Penyimpanan progres |
| `src/i18n/ui.ts` | Semua teks antarmuka dalam dua bahasa |
| `src/config/` | Data donasi dan pemeriksaannya |
| `python/` | Kode Python yang dimuat ke dalam worker |
| `public/models/` | Bobot dua model Hugging Face |
| `public/pyodide/` | Pustaka Python hasil unduhan, tidak ikut ke GitHub |
| `scripts/` | Unduhan pustaka, pemeriksaan, dan pengujian |

## Materi (`src/content`)

Satu pelajaran adalah satu objek dengan bentuk yang ditetapkan `types.ts`. Bagian pentingnya:

- `brief`: langkah pengantar beranimasi
- `formula`: rumus LaTeX, langkah penurunan, dan slider
- `starter`: kode awal; `___` menandai bagian yang harus diisi
- `solution`: jawaban acuan
- `checks`: ekspresi Python yang harus bernilai benar
- `probe`: kode yang mengambil data dari hasil pengguna untuk digambar
- `live`: fungsi yang menggambar dari kode yang belum dijalankan

Soal kuis ada di `src/content/quizzes/`, satu file per jalur. Tiap pelajaran punya empat soal; jumlah yang diterima pemeriksa adalah 3 sampai 5. Tantangan tidak punya kuis.

Setiap teks ditulis dengan `t('English', 'Indonesia')`. TypeScript menolak teks yang hanya punya satu bahasa, dan `check-content.mjs` mencari kata dari bahasa yang salah. Istilah baku seperti "dot product" dan "random forest" sengaja tidak diterjemahkan.

`index.ts` membekukan seluruh materi dengan `Object.freeze`, sehingga materi tidak bisa diubah dari dalam halaman.

### Menambah pelajaran

1. Tambahkan objek pelajaran di file `track-*.ts` yang sesuai, dengan `id` yang unik.
2. Pilih salah satu dari 25 gambar yang ada di `SceneName`.
3. Tambahkan 3 sampai 5 soal dengan `id` yang sama di `src/content/quizzes/`.
4. Jalankan `npm run test:content`.

## Mesin Python (`src/engine`)

- `engine.ts` mengatur worker dan batas waktunya: 90 detik untuk memulai, 120 detik untuk memuat pustaka, dan 45 detik untuk menjalankan kode.
- `worker.ts` memuat Pyodide, menyalin isi `python/`, memuat pustaka sesuai `import`, lalu menjalankan kode. Output dibatasi 20.000 karakter. Jika file inti gagal diunduh, halaman langsung menampilkan tombol "Coba lagi".
- `sandbox.ts` mencabut akses jaringan dan penyimpanan dari worker sebelum kode pengguna berjalan. Permintaan ke alamat selain situs ini ditolak.
- `protocol.ts` menetapkan bentuk pesan antara halaman dan worker.

## Kode Python (`python/`)

- `lab_runtime.py` punya dua fungsi utama. `analyze` membaca struktur kode dan melaporkan baris bermasalah: bagian kosong, nama yang belum dibuat, modul yang tidak ada, dan salah sintaks. `execute` menjalankan kode, menerjemahkan error ke nomor baris, memeriksa jawaban, dan mengambil data visual.
- `torch/` adalah PyTorch mini di atas NumPy dengan autograd sendiri. `_tensor.py` mencatat setiap operasi, lalu `backward()` menelusurinya terbalik memakai aturan rantai.
- `tiny_bert.py` menjalankan model BERT kecil dengan NumPy, termasuk pemecah token WordPiece.
- `sentence_transformers/` dan `transformers/` meniru bentuk API aslinya dan memakai `tiny_bert.py`.

## Visual (`src/scenes`)

`painter.ts` menyediakan alat gambar dasar di atas canvas. `tween.ts` membuat perubahan data bergerak halus. File lainnya berisi gambar per topik:

| File | Gambar |
|---|---|
| `basics.ts` | variabel, perulangan, fungsi, matriks, tabel, batang, alur |
| `python.ts` | percabangan if, isi list, perulangan while |
| `mathematics.ts` | vektor, perkalian matriks, gradient descent, histogram, sigmoid |
| `models.ts` | bidang klasifikasi, confusion matrix, pohon, hutan, kurva loss |
| `neural.ts` | jaringan, konvolusi, attention, token, pencarian dokumen |

Contoh: ketika `nn.Linear(6, 8)` diketik, `analyze` mengirim daftar pemanggilan beserta angkanya. Fungsi `live` mengubahnya menjadi ukuran layer, lalu gambar jaringan menyesuaikan jumlah neuronnya.

### Otak di halaman utama

- `brain-geometry.ts` menghitung bentuknya: cangkang berpanel, neuron di dalam otak, dan jaringan luas di latar. Panel didapat dengan membagi permukaan bola menjadi sel Voronoi, lalu menekuknya menjadi bentuk otak.
- `brain-render.ts` mengatur bahannya: rangka mengilap, kaca, pantulan lampu, serta neuron yang makin buram bila jauh dari titik fokus.
- `Brain.tsx` mengurus putaran, geseran, tombol panah, dan ukuran layar.

Supaya Home ringan saat dibuka, teks tampil lebih dulu, lalu otak disiapkan sedikit demi sedikit. Shader dikompilasi di latar belakang dengan batas tunggu `PATIENCE` 2,5 detik. Setelah jadi, otak disimpan di `engine` dan dipakai lagi setiap kali pengunjung kembali ke Home. Jika tiga pengukuran berturut-turut menunjukkan frame lebih lama dari `SLOW_FRAME` 21 ms, resolusi otak diturunkan bertahap. Gerakannya tidak berubah.

Jika WebGL tidak tersedia, halaman utama tetap bisa dipakai.

### Logo

Logo digambar langsung oleh `LogoMark.tsx` sebagai SVG, sehingga warnanya ikut tema. Bentuknya huruf A dari dua bilah, cincin orbit, dan satu akson yang menghubungkan dua neuron. `public/favicon.png` dan isi `docs/logo/` dibuat dari gambar yang sama. `Amba network logo.png` adalah desain lama dan tidak dipakai situs.

## Tema (`src/theme`)

- `palettes.ts` berisi warna tiga tema: `ocean`, `sunset`, dan `toxin`.
- `theme.ts` menyimpan warna yang sedang aktif di objek `palette` dan di variabel CSS. Canvas pelajaran, editor, dan otak 3D membaca sumber yang sama.
- `showTheme(posisi)` menerima angka pecahan. Posisi 0,5 berarti setengah jalan antara tema pertama dan kedua.

## Gerakan (`src/motion`)

- `useSunsetScroll.ts` mengubah posisi scroll Home menjadi posisi tema. Bagian pertama Home selalu memakai tema yang terakhir tersimpan.
- `PageStage.tsx` memasang halaman lama dan halaman tujuan sekaligus selama transisi, lalu membuang halaman lama setelah selesai. Pelajaran dan kuis berpindah tanpa transisi.
- `zoom.ts` mengatur ilusi zoom. Halaman tujuan diletakkan di dalam halaman lama dengan ukuran 1/36, lalu keduanya diperbesar bersama sampai halaman tujuan memenuhi layar. Kembali ke Home memutar gerakan yang sama secara terbalik. Khusus arah ini, Home digambar dua frame pada ukuran normal dengan opacity 0,004 (`SETTLE_FRAMES`). Tanpa langkah itu, Chrome menggambar Home pada ukuran 36 kali lipat, sehingga berat dan judulnya terpotong.
- `journeys.ts` menentukan titik tuju dan putaran kamera tiap halaman.
- `NeuralField.tsx` menggambar jaringan neuron di latar semua halaman kecuali Home dan ruang belajar. Saat zoom, neuronnya ikut melewati kamera. Dua gambar pertama dibuat tersembunyi saat website dibuka, supaya shader Chrome sudah siap sebelum zoom pertama.
- `stage.ts` membagikan posisi kamera ke otak dan latar.

Di Home, `Brain.tsx` memajukan kamera 3D dengan laju zoom yang sama, jadi pengunjung benar-benar masuk ke dalam otak. Nama halaman mengorbit otak. Jika satu nama ada di depan saat geseran dilepas, halaman itu dibuka. Geseran di bawah sekitar 0,5 radian tidak membuka apa pun. Jika pengunjung meminta gerakan dikurangi, halaman langsung berganti.

### Ikon jalur

Delapan ikon digambar sendiri sebagai SVG di `TrackIcon.tsx`. Warnanya diatur di `pages.css` lewat kelas `fill`, `ink`, `line`, dan `cut`.

## Alur kuis

Setelah semua pemeriksaan kode lulus, tombol "Lanjut ke kuis" membuka `#/quiz/<id>`. Tombol Kirim aktif setelah semua soal dijawab. Setelah itu nilai dan pembahasan muncul, beserta tombol ke pelajaran atau track berikutnya. Nilai tertinggi disimpan di riwayat.

## Penyimpanan progres

Progres disimpan di `localStorage` dengan kunci `neutronlab.progress.v1`: bahasa, pelajaran terakhir, kode, posisi kursor, nilai kuis, dan status selesai. Data dibaca ulang dengan pemeriksaan ketat, sehingga data yang rusak atau diutak-atik diabaikan.

Progres hanya ada di browser itu. Menghapus data situs atau berganti perangkat akan menghilangkannya.

## Donasi

`donate.json` menyimpan alamat Solana dan gambar QRIS beserta SHA-256 masing-masing. Pemeriksaan terjadi dua kali: saat build dan saat halaman dibuka. Jika tidak cocok, alamatnya tidak ditampilkan. Batas perlindungannya dijelaskan di [security-notes.md](docs/security-notes.md).

## Skrip

| File | Tugas |
|---|---|
| `vendor-pyodide.mjs` | Mengunduh pustaka Python dan mencocokkan SHA-256 |
| `build_models.py` | Membuat ulang bobot model; tidak perlu dijalankan lagi |
| `check-content.mjs` | Menguji semua materi; `1/3` menjalankan sepertiga bagian |
| `check-donate.mjs` | Mengatur dan memeriksa donasi |
| `integrity.mjs` | Membuat daftar hash dan membandingkannya dengan situs yang tayang |
| `serve-dist.mjs` | Server lokal untuk hasil build |
| `browser.mjs` | Alat bersama untuk pengujian di browser |
| `e2e.mjs`, `pentest.mjs`, `chaos.mjs` | Pengujian fungsi, keamanan, dan kegagalan |
| `compare_torch.py` | Membandingkan torch mini dengan PyTorch asli |

Nama uji bisa disaring, misalnya `node scripts/e2e.mjs "language"`.
