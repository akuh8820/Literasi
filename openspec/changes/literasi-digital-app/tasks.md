# Tasks

## 1. Struktur dasar

- [x] 1.1 Buat `index.html` berisi tiga section view (katalog, materi, progress) dan navigasi; verifikasi halaman terbuka via `python3 -m http.server`
- [x] 1.2 Buat `styles.css` dengan variabel warna, tipografi, dan layout responsif dasar; verifikasi tidak ada scroll horizontal pada lebar 360px
- [x] 1.3 Buat `data/materi.js` berisi `window.MATERI = []` sebagai kontrak data; verifikasi `typeof MATERI === "object"` di console
- [x] 1.4 Buat `app.js` dengan fungsi render per view dan state sesi; verifikasi tidak ada error di console saat halaman dimuat
- [x] 1.5 Tulis `README.md` berisi cara menjalankan via HTTP server; verifikasi perintah di README berjalan apa adanya

## 2. Konten materi

- [x] 2.1 Isi 8 materi (2 per topik: hoaks, privasi, etika digital, jejak digital) dengan id, judul, topik, ringkasan, dan artikel 150-250 kata; verifikasi semua field terisi dan id unik
- [x] 2.2 Tambahkan 3-5 soal pilihan ganda per materi dengan satu jawaban benar; verifikasi setiap soal punya minimal 2 opsi dan indeks jawaban valid
- [x] 2.3 Verifikasi jumlah soal dan topik lewat skrip console satu baris; catat hasilnya di komentar `data/materi.js`

## 3. Katalog dan pengacakan

- [x] 3.1 Render katalog dari `MATERI` berisi judul, topik, ringkasan, dan status selesai; verifikasi 8 kartu tampil
- [x] 3.2 Terapkan Fisher-Yates sekali per sesi dan pertahankan urutan saat kembali dari halaman materi; verifikasi urutan identik setelah buka-tutup materi
- [x] 3.3 Tambahkan tombol "Acak ulang" yang mengacak ulang katalog tanpa reload; verifikasi urutan berubah dan tidak ada duplikasi kartu
- [x] 3.4 Klik kartu membuka halaman materi terkait; verifikasi judul dan isi artikel sesuai kartu yang dipilih

## 4. Materi dan kuis

- [x] 4.1 Render artikel lengkap dan tombol mulai kuis; verifikasi isi artikel tampil utuh
- [x] 4.2 Render soal pilihan ganda dengan radio input berlabel; verifikasi navigasi keyboard bisa memilih jawaban
- [x] 4.3 Tolak pengiriman jika ada soal kosong, tandai soal kosong, dan gulir ke soal pertama yang kosong; verifikasi kuis tidak terkirim
- [x] 4.4 Hitung skor `round(benar/total*100)` dan tampilkan benar/total beserta skor; verifikasi dengan kuis yang dijawab sebagian benar
- [x] 4.5 Tampilkan umpan balik benar/salah per soal dengan ikon/teks dan jawaban benar; verifikasi penanda tidak hanya warna
- [x] 4.6 Simpan skor kuis ke progress setelah pengiriman; verifikasi badge skor muncul di katalog tanpa reload

## 5. Progress lokal

- [x] 5.1 Implementasikan baca/tulis key `literasi-digital-progress-v1` dengan validasi bentuk data; verifikasi data rusak (string acak) tidak membuat error
- [x] 5.2 Pertahankan skor tertinggi saat kuis diulang dengan skor lebih rendah; verifikasi skor tidak turun
- [x] 5.3 Muat progress saat halaman dibuka dan tandai materi selesai; verifikasi status bertahan setelah reload
- [x] 5.4 Tangani localStorage diblokir dengan fallback in-memory; verifikasi aplikasi tetap berjalan saat `localStorage` di-throw

## 6. Ringkasan progress

- [x] 6.1 Tampilkan skor per materi, jumlah materi selesai, dan rata-rata skor di halaman progress; verifikasi angka cocok dengan data uji
- [x] 6.2 Sediakan tombol hapus progress dengan konfirmasi; verifikasi progress kembali kosong dan katalog tanpa badge
- [x] 6.3 Tampilkan empty state saat belum ada progress; verifikasi teks muncul pada penyimpanan kosong

## 7. Responsif, aksesibilitas, dan integrasi

- [x] 7.1 Periksa layout pada 360px, 768px, dan 1280px; verifikasi tidak ada elemen terpotong atau overflow
- [x] 7.2 Tambahkan `aria-live` untuk hasil kuis, label pada semua kontrol, dan landmark halaman; verifikasi dengan tab keyboard dari katalog sampai submit kuis
- [x] 7.3 Jalankan alur end-to-end: katalog → acak → buka materi → kuis tidak lengkap → kuis lengkap → progress → reload → progress tetap; verifikasi semua langkah tanpa error console
- [x] 7.4 Verifikasi aplikasi berjalan dari HTTP server bersih tanpa file yang 404 di Network tab
