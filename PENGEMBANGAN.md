# Panduan pengembangan

## Susunan repo

| Berkas | Jenis | Keterangan |
| --- | --- | --- |
| `src/index.html` | Sumber asli | Halaman, gaya, data peta, tampilan papan dan panel. **Ubah di sini, bukan di `index.html`** |
| `putar.js` | Sumber asli | Antrean state dan animasi satu langkah |
| `sinkron.js` | Sumber asli | Aksi pemain, giliran bot, batas waktu, dan sinkronisasi room online |
| `menu.js` | Sumber asli | Layar menu, pengaturan kursi, catatan versi, dan pemasangan `sw.js` |
| `sw.js` | Sumber asli | Service worker buat main tanpa internet |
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
| `tools/build.py` | Skrip build | Membuat tiga berkas di atas: nomor versi berkas, pemisahan CSS, dan pemisahan data peta |
| `tools/simulasi.js` | Alat | Simulasi bot lawan bot, buat mengecek keseimbangan |
| `tests/` | Tes | Aturan (Node) dan online (Python). Kunci pemain di `tests/online/identitas.py` cuma buat relay lokal |
| `.github/workflows/tes.yml` | CI | Semua tes, tiap push dan pull request |

Kode layar dipecah jadi skrip biasa yang berbagi nama global, jadi **urutannya di `src/index.html` penting**: `src/index.html` bagian awal, `putar.js`, `sinkron.js`, bagian akhir, lalu `menu.js`. Berkas `.js` baru didaftarkan di `SKRIP` pada `tools/build.py`. Yang dikecualikan `sw.js`: dia dipasang browser, bukan lewat tag `<script>`, jadi ada di `STATIS`.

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

Satu tes saja: `python3 tests/online/jalan.py lelang`. Pilihannya `lelang`, `dagang`, `gadai`, `krisis`, `tersembunyi`, `kamera`, `bangunan`, `tutorial`, `diam`, `bajak`, `layar`, `lagi`, `catat`, `ajak`, dan `offline`. Tes `tersembunyi` membuka Chrome berjendela. Di Linux tanpa layar, pasang `xvfb`.

Tes `diam` menunggu batas waktu sungguhan, jadi makan sekitar 5 menit. Tes `bajak` menjalankan serangan, dan hanya boleh diarahkan ke relay lokal. Di mesin tanpa GPU, jalankan `kamera` dengan `LAMBAT=4` supaya frame-nya cukup.

Tes `layar` menyimpan tangkapan layar 360x640 kalau dijalankan dengan `FOTO=<folder>`. Tes `catat` mengganti `SETELAN` ke server lokal, jadi tidak pernah mengirim ke layanan sungguhan.

Tes `offline` butuh `openssl` dan satu berkas `.ttf` di `/usr/share/fonts`. Dia menjalankan server HTTPS lokal yang pura-pura jadi situs game, CDN, dan Google Fonts, jadi yang diuji berkas terbit apa adanya.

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

## Keseimbangan

```
node tools/simulasi.js --gim 2000 --ronde 15 --bot hard
node tools/simulasi.js --gim 2000 --ronde 0 --bot hard     # 0 = Unlimited
```

Pakai `--mesin <engine.js lama>` buat membandingkan, dan `--benih` buat mengganti dadu. Dengan 2000 gim, angka menang per kursi bisa meleset sekitar 2% dari nilai sebenarnya. Pakai 20.000 gim kalau hasilnya mepet.

Setelannya di `engine.js`: `AWET` dan `LAJU` (kenaikan sewa Unlimited), `SUSUL` (tambahan modal per urutan jalan), `SETARA` (seberapa mahal bot menghargai petak yang dia lepas kalau dia sendiri dapat komplek), dan `JEDA` (ronde sebelum orang yang menolak boleh diajak lagi).

Pencarian ajakan bot ada di `ajakan()`, dipanggil dari `bot()`. Jangan dipindah ke `otakJago`: simulasi `wni()` memutar fungsi itu ribuan kali, jadi bakal lambat dan bisa berputar tanpa akhir. Riwayat penolakan disimpan di `S.tl`, kuncinya pengajak x 6 + yang diajak.

## Tanpa internet

`sw.js` menyimpan satu versi utuh. Daftar berkasnya dibaca dari `index.html` yang baru diterima, tiap berkas dicocokkan dengan sidik di `?v=`, dan halamannya disimpan paling akhir. Kalau ada yang tidak cocok, versi lama tetap dipakai. Halaman selalu mencoba jaringan dulu, dan pindah ke simpanan kalau 4 detik tidak dijawab. MQTT sengaja tidak disimpan.

Pembaruan tidak pernah memuat ulang gim yang lagi jalan. Di `http://localhost` service worker tidak dipasang, jadi perubahan kode langsung kelihatan.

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

1. Naikkan `VERSI` di `src/index.html` dan isi `BARU` di `menu.js`. Angka ketiga untuk perbaikan, kedua untuk fitur.
2. Tambah catatan di `CHANGELOG.md`.
3. Jalankan build, `npm test`, lalu `npm run test:online`.
4. Commit sumber dan hasil build bersamaan.

Versi 1.9.1 tersimpan di tag `v1.9.1`.
