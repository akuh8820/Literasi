# Spec Delta

## Purpose

Menyediakan materi literasi digital yang dapat dibaca dan diuji lewat kuis pilihan ganda, dengan urutan tampil yang diacak agar pengguna tidak selalu memulai dari materi yang sama.

## ADDED Requirements

### Requirement: Katalog materi literasi digital
Sistem SHALL menampilkan daftar materi literasi digital yang masing-masing memiliki judul, topik, ringkasan, isi artikel, dan kuis.

#### Scenario: Menampilkan katalog
- **WHEN** pengguna membuka beranda
- **THEN** sistem menampilkan seluruh materi beserta judul, topik, dan ringkasannya

#### Scenario: Topik materi
- **WHEN** katalog ditampilkan
- **THEN** materi mencakup topik hoaks, privasi, etika digital, dan jejak digital

### Requirement: Urutan materi diacak
Sistem SHALL mengacak urutan tampil materi setiap kali beranda dimuat.

#### Scenario: Urutan berbeda antar pemuatan
- **WHEN** pengguna memuat ulang beranda
- **THEN** urutan materi dapat berbeda dari pemuatan sebelumnya

#### Scenario: Semua materi tetap tampil
- **WHEN** urutan diacak
- **THEN** seluruh materi tetap muncul tepat satu kali tanpa duplikasi

### Requirement: Membaca artikel
Sistem SHALL menampilkan isi lengkap artikel saat pengguna memilih sebuah materi.

#### Scenario: Membuka materi
- **WHEN** pengguna memilih materi dari katalog
- **THEN** sistem menampilkan isi artikel materi tersebut

#### Scenario: Navigasi kembali
- **WHEN** pengguna menekan tombol kembali dari halaman materi
- **THEN** sistem menampilkan katalog dengan urutan yang tetap sama selama sesi berjalan

### Requirement: Kuis pilihan ganda
Sistem SHALL menyediakan kuis pilihan ganda untuk setiap materi dan menilai jawaban setelah pengguna mengirimkannya.

#### Scenario: Menjawab kuis
- **WHEN** pengguna memilih satu jawaban untuk setiap soal lalu mengirim kuis
- **THEN** sistem menampilkan jumlah jawaban benar, jumlah soal, dan skor

#### Scenario: Jawaban belum lengkap
- **WHEN** pengguna mengirim kuis dengan soal yang belum dijawab
- **THEN** sistem menolak pengiriman dan menandai soal yang belum dijawab

#### Scenario: Umpan balik per soal
- **WHEN** kuis telah dikirim
- **THEN** sistem menandai jawaban benar dan salah serta menampilkan jawaban yang benar
