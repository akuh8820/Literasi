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
- Push ke `main` = deploy otomatis; build Pages selesai ±30 detik.
- Shell ini butuh token eksplisit sebelum `gh`/`git push`:
  ```bash
  export GH_TOKEN=$(gh auth token)
  ```
  (`gh` membaca `$XDG_CONFIG_HOME/gh/hosts.yml`, bukan `~/.config/gh/hosts.yml`; token lama di sana bisa 401.)
- Cek status: `gh api repos/akuh8820/Literasi/pages/builds/latest --jq '{status,error:.error.message}'`

## Verifikasi

Skrip CDP lokal (tidak di-commit, ada di `openspec/tests/`, butuh server 8099):

```bash
python3 -m http.server 8099 &          # dari root repo
node openspec/tests/lit-test.mjs       # 49 alur utama
node openspec/tests/lit-test2.mjs      # 21 edge case (storage, data kosong, responsif, Tab)
node openspec/tests/lit-score.mjs      # 6 skor proporsional
node openspec/tests/verify-visual.mjs  # 7 pemeriksaan visual terukur
node openspec/tests/verify-live.mjs    # smoke test ke URL Pages live
```

Setiap skrip headless Chrome + CDP dan mencetak `PASS`/`FAIL`; jangan klaim lulus tanpa tempel outputnya.

## Struktur

- `index.html`, `styles.css`, `app.js` — aplikasi (vanilla, global `window.MATERI`).
- `data/materi.js` — 8 materi, 30 soal, 4 topik (2 materi/topik, 3–4 soal/materi).
- `openspec/` — perencanaan + skrip tes lokal (tidak di-commit; ada di `.gitignore`).

## Jebakan

- Data materi dimuat sebagai script klasik (bukan `fetch`), jadi jangan ubah ke ES module tanpa cek CSP/`file://`.
- Progress key: `literasi-digital-progress-v1` (versi 1; ubah bentuk = naikkan versi + migrasi/abaikan data lama).
- Progress: skor tertinggi tidak boleh turun; entri rusak difilter, skor di-clamp 0–100.
- Kuis: `.quiz-actions` disembunyikan saat submit dan dimunculkan lagi di `resetQuiz()`.
- Uji ulang setelah edit wajib `Network.setCacheDisabled`, kalau tidak browser memakai `app.js` lama (304) dan hasil tes menyesatkan.
