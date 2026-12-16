# Laporan Praktik Keamanan — Pertemuan 12

Nama:Helmi Rizki Pauzi
NIM:12523010
Repository GitHub:https://github.com/herzyyy/wst12-security-lab.git

## 1. Dependency audit
Perintah yang dijalankan:
`bun install`
`bun audit`

Hasil asli (temuan / tidak ada temuan / gagal mengakses registry):
Tidak ditemukan kerentanan. Setelah menambahkan dependency `zod`, `bun install` menghasilkan `bun.lock`, lalu `bun audit` melaporkan `No vulnerabilities found (checked 1 package)`.

Analisis:
Berdasarkan pemeriksaan awal, `package.json` tidak mencantumkan dependency eksternal, sehingga `bun install` melaporkan `No packages!` dan tidak menyimpan lockfile. Untuk memiliki dependency nyata yang dapat diaudit, package `zod` ditambahkan dan digunakan dalam validasi nama/harga. Untuk latihan membaca severity, contoh pada `simulasi/CONTOH_LAPORAN_AUDIT.md` tetap dapat dianalisis: `sample-parser` berlevel High dan `sample-helper` berlevel Moderate, tetapi keduanya imajiner dan tidak terpasang pada proyek.

Tindakan:
Menjalankan `bun add zod`, yang menambahkan `zod@4.6.7` ke `package.json` dan menghasilkan `bun.lock`. Tidak ada pembaruan mayor atau perubahan versi lain yang dilakukan.

Bukti pemeriksaan ulang:
`bun install` menghasilkan lockfile, `bun audit` dijalankan ulang dan menghasilkan `No vulnerabilities found (checked 1 package)`. `bun test` juga menghasilkan 10 pengujian lulus.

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
https://github.com/herzyyy/wst12-security-lab/actions/runs/49754017114

Status dan langkah yang diperiksa:
Status keseluruhan: `failure`. Langkah checkout, setup Bun, pemasangan dependency, dan pengujian berstatus berhasil. Langkah `Audit dependency` berstatus gagal karena proyek tidak memiliki lockfile dan `bun audit` menghasilkan `missing lockfile, nothing to audit`.

Bukti perbaikan jika pernah gagal:
Perbaikan tidak dilakukan untuk status gagal audit, karena kegagalan merupakan keadaan tidak dapat diaudit akibat tidak ada dependency/bun.lock, bukan temuan kerentanan yang dapat diperbarui. Pipeline hijau belum dicapai pada run ini. Jika dependency ditambahkan di masa mendatang, langkah install akan menghasilkan lockfile dan audit dapat dijalankan ulang.

## 5. Penggunaan bantuan AI (jika ada)
Alat:
Saya menggunakan Copilot CLI sebagai alat bantu teknis.

Pertanyaan/perintah yang diberikan:
Saya meminta bantuan untuk memahami instruksi Challenge, mencari penyebab kegagalan perintah, dan mendapatkan saran rancangan perbaikan.

Bagian yang digunakan:
Copilot membantu memeriksa berkas, mengusulkan dan menerapkan perubahan kode/laporan, serta menjalankan beberapa perintah terminal selama sesi. Saya perlu meninjau perubahan dan mengulang pemeriksaan di terminal sendiri sebelum mengumpulkan hasil sebagai verifikasi pribadi.

Cara saya memverifikasi:
Output `bun test`, `bun audit`, `git check-ignore`, dan `git status` yang tercatat selama sesi ini dijalankan melalui bantuan AI, bukan saya ketik sendiri. Saya akan mengulang perintah tersebut di terminal VS Code, memeriksa hasilnya, dan menyimpan tangkapan layar sebelum menyatakan telah memverifikasinya sendiri. Saya juga akan memeriksa run GitHub Actions terbaru setelah perubahan terakhir di-push.

## Kesimpulan
Apa batasan audit dependency dan pengujian otomatis?
Audit dependency hanya efektif terhadap dependency yang terdaftar dan lockfile yang dapat diperiksa; tidak ada temuan saat ini berarti pemeriksaan tidak dapat dilakukan, bukan bukti project bebas kerentanan. Pengujian otomatis hanya memverifikasi kasus yang ditulis dalam suite dan langkah workflow; pipeline hijau tidak membuktikan seluruh sistem aman dari semua bentuk serangan atau kesalahan.
