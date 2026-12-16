# Laporan Praktik Keamanan — Pertemuan 12

Nama:Helmi Rizki Pauzi
NIM:12523010
Repository GitHub:

## 1. Dependency audit
Perintah yang dijalankan:
`bun install`
`bun audit`

Hasil asli (temuan / tidak ada temuan / gagal mengakses registry):
Tidak dapat dilakukan audit karena proyek belum memiliki dependency dan tidak menghasilkan `bun.lock`. Hasil `bun audit` adalah `error: missing lockfile, nothing to audit` beserta catatan untuk menjalankan `bun install` terlebih dahulu.

Analisis:
Berdasarkan `package.json`, proyek tidak mencantumkan dependency/package eksternal. Setelah `bun install`, Bun melaporkan `No packages!` dan menghapus lockfile kosong, sehingga tidak ada lockfile atau grafik dependency yang dapat diperiksa oleh `bun audit`. Kondisi ini bukan bukti bahwa proyek bebas kerentanan; audit dependency belum dapat diselesaikan. Untuk latihan membaca severity, saya membandingkan contoh pada `simulasi/CONTOH_LAPORAN_AUDIT.md`: `sample-parser` berlevel High dan `sample-helper` berlevel Moderate, tetapi kedua package tersebut imajiner dan tidak terpasang pada proyek.

Tindakan:
Tidak ada pembaruan dependency mayor/minor yang perlu dilakukan karena tidak ada dependency yang terdaftar. Lockfile baru belum tersedia, jadi tidak dilakukan perubahan package atau pembaruan versi yang spekulatif.

Bukti pemeriksaan ulang:
`bun audit` dijalankan kembali dan hasilnya masih `missing lockfile, nothing to audit`. Pemeriksaan versi dependency yang sebenarnya tidak dapat dilakukan sampai proyek memiliki dependency dan `bun.lock`.

## 2. Konfigurasi rahasia
Temuan:
`config/demo-credentials.txt` berisi token dan password dummy, tetapi disimpan sebagai berkas dalam repository. Berkas ini berisiko menjadi pola penyimpanan rahasia sungguhan. `.env.example` berisi hanya contoh dummy dan seharusnya tetap dapat dilacak, sedangkan nilai aktif disediakan melalui `.env` dan dibaca oleh `compose.yaml`.

Bukti:
Pencarian menemukan `DEMO_API_TOKEN` dan `DEMO_PASSWORD` pada `config/demo-credentials.txt`; variabel password juga muncul pada `.env.example` dan `compose.yaml`. `.gitignore` sudah memiliki pola `.env` dan `.env.*`, dengan `.env.example` dikecualikan agar contoh tetap tersedia.

Perbaikan:
Menghapus `config/demo-credentials.txt` agar tidak ada berkas kredensial dummy yang dilacak, menambahkan pola file tersebut ke `.gitignore`, menandai `.env.example` dengan komentar bahwa nilainya hanya dummy, dan mempertahankan pembacaan rahasia lewat environment variable di `compose.yaml`.

Verifikasi Git:
Pemeriksaan dengan `git check-ignore -v .env` menghasilkan `.gitignore:1:.env`, sehingga `.env` terbukti diabaikan. `.env.example` tetap merupakan contoh yang boleh dilacak melalui pengecualian `!.env.example`. Perubahan dapat dilihat dengan `git status --short`.

## 3. Validasi dan tampilan web
Hasil `bun test` sebelum:
Ada 2 pengujian lulus dan 8 pengujian gagal. Nama belum dinormalisasi atau dibatasi, sedangkan harga negatif, pecahan, nol, NaN, dan harga di atas satu miliar masih diterima.

Masalah yang ditemukan:
`validateProductName` mengembalikan mentah input tanpa trim dan pemeriksaan panjang. `validatePrice` mengembalikan semua nilai bertipe number tanpa memeriksa bilangan bulat, batas, atau NaN. Halaman juga menggunakan `innerHTML` untuk menampilkan teks pengguna, sehingga berpotensi mengeksekusi HTML dari data pengguna.

Perubahan yang dibuat:
Memangkas spasi luar nama, menolak nama kosong atau lebih dari 60 karakter, serta menolak harga yang bukan bilangan bulat positif dan tidak berada dalam batas 1 sampai 1.000.000.000. Mengganti `innerHTML` dengan `textContent` agar nama dan harga ditampilkan sebagai teks biasa, bukan markup HTML.

Hasil `bun test` setelah:
Berhasil: 10 pengujian lulus dan 0 pengujian gagal. Pengujian mencakup normalisasi nama, nama kosong, panjang maksimal 60 karakter, serta aturan harga positif, bulat, dan maksimal satu miliar.

Penjelasan keamanan query database:
Query pada `src/index.ts` menggunakan parameterized query Bun SQL: nilai `${name}` dan `${price}` dikirim sebagai parameter terpisah, bukan dirangkai menjadi struktur SQL. Dengan demikian input pengguna tidak dapat mengubah struktur perintah SQL.

Bukti uji browser/lokal:
Server berhasil dijalankan secara lokal dan `GET /health` mengembalikan HTTP 200 dengan `{"status":"ok"}`. Halaman `/` berhasil dimuat dan hanya menggunakan `textContent` untuk menampilkan data produk, tanpa `innerHTML`. Docker Compose tidak dapat dijalankan karena Docker Desktop/daemon Linux tidak aktif di lingkungan ini, sehingga pengujian browser penuh dengan MySQL tidak dapat diselesaikan.

## 4. GitHub Actions
URL workflow run:
Status dan langkah yang diperiksa:
Bukti perbaikan jika pernah gagal:

## 5. Penggunaan bantuan AI (jika ada)
Alat:
Pertanyaan/perintah yang diberikan:
Bagian yang digunakan:
Cara saya memverifikasi:

## Kesimpulan
Apa batasan audit dependency dan pengujian otomatis?
