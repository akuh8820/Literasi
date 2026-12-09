# Literasi Digital

Aplikasi web statis untuk latihan literasi digital: baca materi singkat, kerjakan kuis pilihan ganda, dan pantau progress belajar. Dibuat tanpa build step, tanpa dependency, dan tanpa backend.

## Menjalankan

Disarankan untuk menggunakan HTTP agar perilakunya sama dengan saat di-deploy. Aplikasi tidak memerlukan build step.

```bash
python3 -m http.server 8000
```

Lalu buka <http://localhost:8000> di browser.

## Isi proyek

| Berkas | Keterangan |
| --- | --- |
| `index.html` | Kerangka tiga view: katalog, materi, progress; navigasi dan dialog konfirmasi. |
| `styles.css` | Seluruh tampilan: palet, tipografi, layout responsif 360/768/1280px. |
| `app.js` | Data materi, pengacakan, render view, kuis, dan penyimpanan progress. |
| `data/materi.js` | Konten materi dan soal; mengisi `window.MATERI`. |

## Kontrak data materi

`data/materi.js` mengisi variabel global:

```js
window.MATERI = [{
  id: "kebab-case-unik",
  judul: "Judul materi",
  topik: "Hoaks" | "Privasi" | "Etika Digital" | "Jejak Digital",
  ringkasan: "Ringkasan satu-dua kalimat.",
  artikel: ["Paragraf pertama.", "Paragraf kedua."],
  kuis: [{
    soal: "Pertanyaan?",
    opsi: ["Pilihan A", "Pilihan B", "Pilihan C"],
    jawaban: 0,            // indeks opsi yang benar
    penjelasan: "Alasan jawaban benar."
  }]
}];
```

`app.js` tetap berjalan bila `MATERI` kosong atau tidak ada: katalog menampilkan empty state.

## Progress

- Key `localStorage`: `literasi-digital-progress-v1`
- Bentuk: `{ version: 1, materi: { [id]: { skor, selesai, percobaan } } }`
- Skor disimpan sebagai persentase 0–100; skor tertinggi dipertahankan saat kuis diulang.
- Data rusak atau tidak valid diabaikan tanpa pesan error.
- Bila `localStorage` diblokir, progress disimpan di memori dan bertahan selama tab terbuka.

Progress bisa dihapus dari halaman **Progress** lewat tombol *Hapus progress* (dengan konfirmasi).

## Catatan

- Tanpa CDN, font eksternal, atau dependency npm; aman dijalankan offline.
- Urutan katalog diacak Fisher–Yates sekali per sesi. Tombol *Acak ulang* mengocok ulang tanpa reload.
- Hasil kuis diumumkan lewat `aria-live="polite"`; semua kontrol punya label dan bisa dicapai dengan Tab.

### Credit

Gibran Fathur Rohman | 4125031
