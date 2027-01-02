# Panduan pengembangan

## Susunan repo

| Berkas | Jenis | Keterangan |
| --- | --- | --- |
| `src/index.html` | Sumber asli | Halaman, gaya, data peta, dan kode layar. **Ubah di sini, bukan di `index.html`** |
| `engine.js` | Sumber asli | Semua aturan permainan dan bot |
| `iso.js` | Sumber asli | Papan 3D |
| `tutorial.js` | Sumber asli | Petunjuk pemain baru. Daftar langkah ada di `LANGKAH` |
| `hasil.js` | Sumber asli | Layar akhir dan gambar hasil. Angkanya dari `G.rincian` |
| `catat.js` | Sumber asli | Catatan anonim. Alamat dan kunci layanannya di `SETELAN` |
| `bangunan.js` | Sumber asli | Tata letak dan model bangunan kota. Lama animasi ada di `ATUR` |
| `kamera.js` | Sumber asli | Hitungan kamera papan 3D. Lama transisi ada di `ATUR` |
| `gerak.js` | Sumber asli | Setelan animasi, tombol kamera, dan keterangan efek petak |
| `online.js` | Sumber asli | Room online lewat relay MQTT: enkripsi, tanda tangan, dan nomor urut pesan |
| `lelang.js`, `dagang.js`, `gadai.js`, `krisis.js`, `suara.js` | Sumber asli | Layar tiap fitur dan suara |
| `manifest.webmanifest`, `ikon-*.png`, `thumbnail.jpg` | Aset | `thumbnail.jpg` tangkapan layar game, dibuat manual |
| `index.html`, `gaya.css`, `peta.js` | **Hasil build** | Jangan diubah langsung, akan tertimpa |
| `tools/build.py` | Skrip build | Membuat tiga berkas di atas |
| `tests/` | Tes | Aturan (Node) dan online (Python). Kunci pemain di `tests/online/identitas.py` cuma buat relay lokal |
| `.github/workflows/tes.yml` | CI | Semua tes, tiap push dan pull request |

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

Satu tes saja: `python3 tests/online/jalan.py lelang`. Pilihannya `lelang`, `dagang`, `gadai`, `krisis`, `tersembunyi`, `kamera`, `bangunan`, `tutorial`, `diam`, `bajak`, `layar`, `lagi`, dan `catat`. Tes `tersembunyi` membuka Chrome berjendela. Di Linux tanpa layar, pasang `xvfb`.

Tes `diam` menunggu batas waktu sungguhan, jadi makan sekitar 5 menit. Tes `bajak` menjalankan serangan, dan hanya boleh diarahkan ke relay lokal. Di mesin tanpa GPU, jalankan `kamera` dengan `LAMBAT=4` supaya frame-nya cukup.

Tes `layar` menyimpan tangkapan layar 360x640 kalau dijalankan dengan `FOTO=<folder>`. Tes `catat` mengganti `SETELAN` ke server lokal, jadi tidak pernah mengirim ke layanan sungguhan.

Waktu menambah tes online, tambahkan juga namanya ke matrix di `.github/workflows/tes.yml`. Syarat merge ke `main` adalah job `Semua tes`.

## Room online

Kode room 8 huruf diturunkan (PBKDF2 lalu HKDF) jadi ID topik dan kunci AES-GCM yang terpisah. Kodenya sendiri tidak pernah dikirim. Tiap pemain punya kunci ECDSA P-256, dan ID pemain adalah 20 karakter pertama sidik jari kunci publiknya. Format pesannya ada di kepala `online.js`. Kunci pemain disimpan di `jn-papan`, nomor urut pesan di `jn-urut`.

Batas waktu giliran dihitung tuan rumah sejak HP pemainnya mengabarkan animasinya selesai (`sp`), paling lama menunggu 12 detik. `kp` di state adalah versi waktu keputusan terakhir, `dm` di pemain adalah tanda diam.

Pergantian tuan rumah:

1. State cuma sah kalau ditandatangani pemain yang tertulis sebagai tuan rumahnya (`h`).
2. Tiap HP mengumumkan siapa yang dia ikuti lewat `ik: [h, e]`.
3. Tuan rumah dianggap hilang setelah 9 detik tidak terdengar, ditambah 10 detik pengecekan. HP yang baru masuk atau koneksinya sendiri putus harus mendengarkan 17 detik penuh dulu.
4. Penggantinya pemain manusia pertama di state terakhir yang masih ada. Dia menaikkan `e` satu.
5. Tamu menerima tuan rumah baru kalau dia pemain manusia di state terakhir dan tuan rumah lama hilang, atau tuan rumah lama sendiri mengumumkan ikut dia.
6. Tuan rumah tahu dirinya sempat hilang dari gema pesannya sendiri lewat relay, bukan dari omongan tamu.
7. Hilang lebih dari 8 detik atau habis reload: tuan rumah berhenti 4 detik dan mendengarkan. Kalau hilangnya lebih dari 15 detik, ada pengganti, dan tidak ada pemain lain yang masih ikut dia, dia ikut pengganti itu. Kurang dari itu belum mungkin ada pengganti yang sah, jadi dia lanjut.
8. Kalau tidak pernah hilang, klaim orang lain ditolak, kecuali pemain aktif lain ikut pengklaim dan tidak ada yang ikut dia.
9. Pengganti yang bertemu tuan rumah lama yang masih jalan berhenti dulu. Kalau 12 detik tidak ada yang mendukungnya, dia mengalah.
10. Dua pengganti dengan `e` sama: yang didukung pemain lain menang, kalau tidak ada, nomor kursi terkecil.

Yang tidak dijaga: tuan rumah yang curang di HP-nya sendiri, pemain baru yang dibohongi pemegang kode waktu pertama masuk, relay yang membanjiri atau membuang pesan, dan room dua pemain yang jaringannya terbelah (tuan rumah lama yang menang).

## Main lagi

`mainLagi()` membuat state baru dengan `v` melanjutkan nomor lama dan `e` tetap, karena tamu menolak state yang nomornya mundur. Field state baru wajib ikut di `salin()` pada `engine.js` dan disaring di `bersih()` pada `src/index.html`.

Sewa yang diterima dicatat di `st` (total per pemain) dan `sw` (per kota, kuncinya pemain x 36 + petak). `sw` dibatasi 60 entri supaya pesan online tetap di bawah 7.000 byte.

## Catatan anonim

Alamat dan kunci publik diisi di `SETELAN`, paling atas di `catat.js`. Kalau salah satunya kosong, tidak ada permintaan jaringan sama sekali. Kuncinya kelihatan semua orang yang membuka halaman, jadi pakai kunci yang cuma bisa mengirim. Di PostHog itu Project token (`phc_...`), dan alamatnya `https://us.i.posthog.com/i/v0/e/`. Sekarang terisi proyek PostHog 807921. Halaman yang dibuka dari localhost tidak pernah mengirim ke alamat itu, jadi pengembangan dan tes tidak mengotori datanya.

| Kejadian | Isi |
| --- | --- |
| `gim_mulai`, `gim_selesai`, `gim_ditinggal` | versi, mode, jumlah orang dan bot, tingkat bot, ronde, durasi (detik), 2D atau 3D |
| `room_gagal` | versi, alasan (`browser_lama`, `online_mati`, `gagal_masuk`, `nggak_ketemu`) |
| `error` | versi, mode, 2D atau 3D, pesan yang sudah disaring, nama berkas. Paling banyak 5 per sesi |

Semua kiriman lewat `Catat.kirim`, dan kolom di luar daftar `KEJADIAN` dibuang. Jangan menambah nama, kode room, kunci, ID pemain, isi state, atau URL. Yang perlu diingat waktu membaca angkanya:

- Di room online tiap HP mencatat sendiri, dibedakan `online_tuan` dan `online_tamu`. Untuk menghitung jumlah gim, buang `online_tamu`.
- `gim_ditinggal` juga tercatat waktu halaman di-refresh, walau gimnya dilanjutkan lagi.
- `durasi` dihitung sejak gim dimulai, dan tidak ada kalau gimnya lanjutan dari sebelum refresh.

## Merilis versi

1. Naikkan `VERSI` dan isi `BARU` di `src/index.html`. Angka ketiga untuk perbaikan, kedua untuk fitur.
2. Tambah catatan di `CHANGELOG.md`.
3. Jalankan build, `npm test`, lalu `npm run test:online`.
4. Commit sumber dan hasil build bersamaan.

Versi 1.9.1 tersimpan di tag `v1.9.1`.
