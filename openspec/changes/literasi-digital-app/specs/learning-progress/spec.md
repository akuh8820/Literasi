# Spec Delta

## Purpose

Mencatat dan menampilkan kemajuan belajar setiap pengguna di perangkat yang sama, tanpa akun atau server, sehingga skor dan materi yang sudah diselesaikan tetap tersedia setelah aplikasi ditutup.

## ADDED Requirements

### Requirement: Menyimpan progress secara lokal
Sistem SHALL menyimpan skor kuis terakhir dan status penyelesaian setiap materi di `localStorage` browser.

#### Scenario: Menyimpan setelah kuis
- **WHEN** pengguna menyelesaikan kuis suatu materi
- **THEN** sistem menyimpan skor dan menandai materi tersebut sebagai selesai

#### Scenario: Skor terbaik dipertahankan
- **WHEN** pengguna mengulang kuis dan mendapat skor lebih rendah
- **THEN** sistem mempertahankan skor tertinggi yang pernah dicapai

### Requirement: Memuat progress saat dibuka
Sistem SHALL memuat progress tersimpan saat aplikasi dibuka dan menampilkannya pada katalog.

#### Scenario: Progress tersedia lagi
- **WHEN** pengguna membuka aplikasi setelah menutup browser
- **THEN** katalog menampilkan status selesai dan skor materi yang pernah dikerjakan

#### Scenario: Belum ada progress
- **WHEN** pengguna membuka aplikasi untuk pertama kali
- **THEN** katalog tampil tanpa status selesai dan tanpa skor

### Requirement: Ringkasan progress
Sistem SHALL menampilkan halaman ringkasan berisi skor per materi, jumlah materi selesai, dan rata-rata skor.

#### Scenario: Melihat ringkasan
- **WHEN** pengguna membuka halaman progress
- **THEN** sistem menampilkan daftar skor per materi yang dikerjakan, jumlah materi selesai, dan rata-rata skor

#### Scenario: Data rusak atau tidak valid
- **WHEN** data progress tersimpan tidak dapat dibaca atau formatnya tidak valid
- **THEN** sistem memulai dengan progress kosong tanpa menampilkan error ke pengguna

### Requirement: Menghapus progress
Sistem SHALL menyediakan cara bagi pengguna untuk menghapus seluruh progress tersimpan.

#### Scenario: Reset progress
- **WHEN** pengguna memilih hapus progress dan mengonfirmasi
- **THEN** sistem menghapus data progress dan menampilkan katalog tanpa status selesai
