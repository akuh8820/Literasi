# PROJECT.md

## Ringkasan

Aplikasi web statis Literasi Digital: baca materi, kuis pilihan ganda, progress di `localStorage`. Tanpa build step, tanpa dependency, tanpa backend.

## Menjalankan lokal

```bash
python3 -m http.server 8000
```

Buka http://localhost:8000.

## Deploy

- Repo: https://github.com/akuh8820/Literasi
- Live: https://akuh8820.github.io/Literasi/
- Metode: GitHub Pages legacy build langsung dari branch `main`, path `/` (tanpa Actions, tanpa build).
- Push ke `main` = deploy otomatis; tunggu build Pages selesai (±30 detik).

## Struktur

- `index.html`, `styles.css`, `app.js` — aplikasi (vanilla, global `window.MATERI`).
- `data/materi.js` — 8 materi, 30 soal, 4 topik.
- `openspec/` — proposal/design/specs/tasks untuk change `literasi-digital-app`.

## Jebakan

- Data materi dimuat sebagai script klasik (bukan `fetch`), jadi jangan ubah ke ES module tanpa cek CSP/`file://`.
- Progress key: `literasi-digital-progress-v1` (versi 1; ubah bentuk = naikkan versi + migrasi/abaikan data lama).
