# Panduan pengembangan

## Susunan repo

| Berkas | Jenis | Keterangan |
| --- | --- | --- |
| `src/index.html` | Sumber asli | Halaman, gaya, data peta, dan kode layar. **Ubah di sini, bukan di `index.html`** |
| `engine.js` | Sumber asli | Semua aturan permainan dan bot |
| `iso.js` | Sumber asli | Papan 3D |
| `tutorial.js` | Sumber asli | Petunjuk pemain baru. Daftar langkah ada di `LANGKAH` |
| `bangunan.js` | Sumber asli | Tata letak dan model bangunan kota. Lama animasi ada di `ATUR` |
| `kamera.js` | Sumber asli | Hitungan kamera papan 3D. Lama transisi ada di `ATUR` |
| `gerak.js` | Sumber asli | Setelan animasi, tombol kamera, dan keterangan efek petak |
| `online.js` | Sumber asli | Room online lewat relay MQTT |
| `lelang.js`, `dagang.js`, `gadai.js`, `krisis.js`, `suara.js` | Sumber asli | Layar tiap fitur dan suara |
| `manifest.webmanifest`, `ikon-*.png`, `thumbnail.jpg` | Aset | `thumbnail.jpg` tangkapan layar game, dibuat manual |
| `index.html`, `gaya.css`, `peta.js` | **Hasil build** | Jangan diubah langsung, akan tertimpa |
| `tools/build.py` | Skrip build | Membuat tiga berkas di atas |
| `tests/` | Tes | Aturan (Node) dan online (Python) |

## Cara terbit

GitHub Pages menayangkan akar branch `main` apa adanya. Tidak ada build di GitHub, jadi hasil build harus ikut di-commit.

## Build

Butuh Python 3.8 ke atas, tanpa pustaka tambahan.

```
python3 tools/build.py          # tulis index.html, gaya.css, peta.js
python3 tools/build.py --cek    # cuma bandingkan, tidak menulis
python3 -m http.server 8080     # buka http://localhost:8080
```

Jalankan build setiap habis mengubah `src/index.html` atau berkas `.js`, karena nomor versi berkas dihitung dari isinya.

## Tes

Tes aturan butuh Node 18 ke atas, tanpa pustaka:

```
npm test
```

Tes online memakai relay dan server lokal, jadi tidak menyentuh relay publik:

```
npm ci
pip install -r tests/online/requirements.txt
python3 -m playwright install chromium
npm run test:online
```

Satu tes saja: `python3 tests/online/jalan.py lelang`. Pilihannya `lelang`, `dagang`, `gadai`, `krisis`, `tersembunyi`, `kamera`, `bangunan`, dan `tutorial`. Tes `tersembunyi` membuka Chrome berjendela. Di Linux tanpa layar, pasang `xvfb`.

## Merilis versi

1. Naikkan `VERSI` dan isi `BARU` di `src/index.html`. Angka ketiga untuk perbaikan, kedua untuk fitur.
2. Tambah catatan di `CHANGELOG.md`.
3. Jalankan build, `npm test`, lalu `npm run test:online`.
4. Commit sumber dan hasil build bersamaan.

Versi 1.9.1 tersimpan di tag `v1.9.1`.
