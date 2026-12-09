# Design

## Context

Proyek kosong tanpa build step dan tanpa backend. Aplikasi harus bisa didemokan dengan membuka satu halaman statis, lalu di-deploy ke hosting statis (mis. GitHub Pages). Lihat `proposal.md` untuk motivasi.

## Goals / Non-Goals

**Goals:**
- Satu halaman statis tanpa dependency dan tanpa proses build.
- Perilaku dapat diuji manual: katalog, baca, kuis, simpan progress.
- Tampilan responsif dari layar ponsel sampai desktop.

**Non-Goals:**
- Login, sinkronisasi antar perangkat, backend, API, konten real-time.
- Framework UI atau sistem routing pihak ketiga.
- Penyimpanan terpusat untuk penilaian dosen.

## Decisions

**Vanilla JS dengan tiga view di satu halaman.** Katalog, materi/kuis, dan progress dirender oleh fungsi JS dan ditukar dengan menyembunyikan section. Alternate: multi-halaman terpisah. Ditolak karena duplikasi markup dan state localStorage tetap harus dibaca di tiap halaman; satu halaman lebih sederhana dan tidak butuh konfigurasi server.

**Data materi sebagai file JS, bukan JSON yang di-fetch.** `data/materi.js` mengekspos array `MATERI` lewat `<script>` biasa. Alternate: `fetch('data/materi.json')`. Ditolak karena fetch gagal saat dibuka langsung via `file://` dan menambah kegagalan jaringan; JS global tetap bekerja dengan HTTP server maupun file lokal.

**Pengacakan Fisher-Yates saat katalog dirender.** Urutan hasil acak disimpan di variabel sesi sehingga navigasi kembali ke katalog tidak mengubah urutan. Alternate: `sort(() => Math.random() - 0.5)` — distribusi tidak seragam, ditolak. (Koreksi: di sesi baru urutan boleh berubah.)

**Penyimpanan localStorage satu key berversi.** Key `literasi-digital-progress-v1` berisi `{ version: 1, materi: { [id]: { skor, selesai, percobaan } } }`. Skor disimpan sebagai persentase 0-100, dan skor tertinggi dipertahankan. Pembacaan dibungkus `try/catch` + validasi bentuk; data rusak dianggap kosong dan ditimpa saat penyimpanan berikutnya.

**Penilaian kuis dihitung proporsional.** Skor = `round(benar / total * 100)`. Kuis belum lengkap tidak bisa dikirim; soal yang kosong ditandai dan halaman menggulir ke soal pertama yang kosong.

**Umpan balik diaksesibel.** Hasil kuis diumumkan lewat `aria-live="polite"`, tombol dan input punya label, navigasi bisa dilakukan dengan keyboard, dan warna tidak menjadi satu-satunya penanda benar/salah (ada ikon/teks).

## Risks / Trade-offs

- **[localStorage diblokir atau penuh]** → fallback ke state in-memory; aplikasi tetap berfungsi, progress hilang saat ditutup, tanpa pesan error keras.
- **[Konten seed terasa sedikit]** → 8 materi × 3-5 soal, acak urutan, dan skor tertinggi memberi alasan mengulang.
- **[Skor lokal bisa dimanipulasi]** → diterima; ini alat belajar, bukan ujian. Tidak ada klaim integritas data.
- **[Urutan acak menyulitkan demo konsisten]** → tombol "Acak ulang" eksplisit di samping judul katalog, dan urutan sesi stabil saat navigasi.
- **[Materi JS global bisa bentrok]** → satu namespace `window.MATERI`, tanpa library lain.
