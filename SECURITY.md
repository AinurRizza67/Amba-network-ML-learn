# Keamanan dan ketahanan

## Yang dilindungi

| Ancaman | Perlindungan |
|---|---|
| Skrip disisipkan untuk mengganti alamat donasi | CSP hanya mengizinkan skrip dari situs sendiri |
| Alamat atau QRIS di kode diganti | Hash diperiksa saat build dan saat halaman dibuka |
| File di hosting diganti | `npm run verify:live` membandingkan semua file dengan build lokal |
| Situs dibingkai situs lain untuk mengecoh klik | Header `frame-ancestors`, hanya di hosting yang membaca `_headers` |
| Kode Python pengunjung mengambil atau mengirim data | Worker tanpa akses jaringan luar dan penyimpanan |
| Tautan atau progres berisi data jahat | Alamat dan data hanya diterima bila cocok dengan materi yang ada |
| Pustaka Python diganti saat diunduh | SHA-256 diperiksa saat unduh dan saat dimuat |

## Batasnya

- Siapa pun yang menguasai akun GitHub atau hosting bisa mengganti alamat donasi beserta hash-nya. Pemeriksaan di browser tidak bisa mencegah itu. Pakai autentikasi dua langkah di kedua akun dan jalankan `verify:live` secara rutin.
- Pengunjung selalu bisa mengubah tampilan di browsernya sendiri, misalnya lewat DevTools atau ekstensi. Itu tidak memengaruhi pengunjung lain.
- Tidak ada nilai atau sertifikat resmi, jadi progres yang dipalsukan hanya berdampak pada pemiliknya.
- Pengujian di sini otomatis dan dijalankan pembuatnya, bukan audit pihak ketiga.

## Prosedur perbaikan bug

1. Tulis langkah yang memunculkan bug.
2. Tambahkan uji yang gagal karena bug itu di `e2e.mjs`, `pentest.mjs`, atau `chaos.mjs`.
3. Perbaiki penyebabnya, bukan gejalanya.
4. Jalankan `npm test` sampai semuanya lulus.
5. Publikasikan, lalu jalankan `npm run verify:live -- https://alamat-situs`.

## Uji penetrasi

Jalankan `npm run build`, lalu `npm run test:security`. Ulangi setiap kali mengubah donasi, CSP, worker, atau dependensi. Tambahkan `npm audit` untuk celah pada dependensi.

Skrip ini hanya menyerang server lokal yang dibuatnya sendiri. Uji situs orang lain hanya dengan izin.

## Uji chaos

Jalankan `npm run test:chaos`. Setiap uji merusak satu hal, lalu memastikan halaman tetap hidup dan bisa dipakai lagi:

- perulangan tanpa akhir, rekursi terlalu dalam, memori habis, dan output berlebihan
- Python gagal dimuat, pustaka rusak, dan file model hilang
- internet terputus, penyimpanan diblokir, dan WebGL mati
- berpindah pelajaran ketika kode masih berjalan

## Jika alamat donasi diretas

1. Hapus alamat dari `src/config/donate.json`, atau nonaktifkan situsnya dari hosting.
2. Ganti kata sandi, cabut token, dan periksa riwayat commit serta deployment.
3. Pasang kembali dengan `npm run donate:solana -- ALAMAT`, lalu build dan publikasikan.
4. Jalankan `verify:live`.
