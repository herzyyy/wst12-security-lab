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
Bukti:
Perbaikan:
Verifikasi Git:

## 3. Validasi dan tampilan web
Hasil `bun test` sebelum:
Masalah yang ditemukan:
Perubahan yang dibuat:
Hasil `bun test` setelah:
Penjelasan keamanan query database:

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
