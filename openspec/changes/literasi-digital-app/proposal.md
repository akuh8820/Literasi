# Proposal

## Why

Tugas mata kuliah Literasi Digital membutuhkan aplikasi berbasis web untuk melatih pemahaman literasi digital. Belum ada media latihan interaktif yang bisa dipakai dosen untuk menilai pemahaman mahasiswa secara mandiri.

## What Changes

- Web app statis (HTML/CSS/JS murni, tanpa build step, tanpa backend) untuk belajar literasi digital.
- Beranda menampilkan daftar materi per topik: hoaks, privasi, etika digital, jejak digital.
- 8 materi seed, masing-masing berisi artikel pendek dan kuis pilihan ganda.
- Urutan tampil materi diacak setiap kali beranda dibuka.
- Skor kuis dan status materi selesai disimpan di `localStorage`.
- Halaman ringkasan progress: skor per materi, jumlah materi selesai, rata-rata skor.
- Tanpa login, tanpa API, tanpa konten real-time.

## Capabilities

### New Capabilities

- `learning-content`: daftar materi literasi digital, pengacakan urutan, isi artikel, dan kuis pilihan ganda beserta penilaian jawaban.
- `learning-progress`: pencatatan skor kuis dan status penyelesaian materi per pengguna di penyimpanan lokal, serta ringkasan progress.

### Modified Capabilities

<!-- Tidak ada capability existing; proyek masih kosong. -->

## Impact

- File baru: `index.html`, `styles.css`, `app.js`, `data/materi.js` (atau setara).
- Tidak ada dependency eksternal, API, atau perubahan backend.
- Penyimpanan: `localStorage` browser.
- Dijalankan lewat HTTP server statis (mis. `python3 -m http.server`).
