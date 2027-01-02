# Catatan perubahan

Versi terbaru di atas. Angka ketiga naik untuk perbaikan, angka kedua untuk fitur baru. Kalau main online, semua pemain harus pakai dua angka depan yang sama.

## 1.14.0 (2 Januari 2027)

**Baru**
- Bot Medium ke atas bisa mengajak tukar aset kalau itu melengkapi kompleknya dan kedua pihak untung. Paling banyak sekali per giliran. Orang yang baru menolak tidak diajak lagi selama tiga ronde.
- Lawan bot jalan tanpa internet setelah halaman pernah dibuka sekali, termasuk papan 3D dan hurufnya.

**Perubahan**
- Unlimited lebih cepat selesai: sewa mulai naik setelah ronde 15 (tadinya 20), 15% tiap ronde (tadinya 10%).
- Unlimited: tambahan modal per urutan jalan ikut jumlah pemain, Rp100 jt sampai Rp250 jt. Mode beronde tetap Rp100 jt.
- Bot lebih mau melepas satu kota kalau tukarannya bikin dia sendiri punya komplek baru.
- Papan 3D: aset yang sudah dibeli jadi lahan cokelat berbendera. Rumah adat baru berdiri kalau satu komplek lengkap. Rumah dan hotel tetap sama.
- Pustaka online baru diunduh waktu bikin atau masuk room, jadi unduhan awal turun dari sekitar 218 KB ke 130 KB (gzip, di luar Three.js dan huruf).

**Pengembangan**
- `tools/simulasi.js` buat mengukur keseimbangan bot lawan bot.
- Kode layar dipecah: `sinkron.js`, `putar.js`, dan `menu.js`. `src/index.html` sekarang langsung versi web, tambalan pratinjau di `tools/build.py` dihapus.
- Tes baru: `ajakan` (aturan), `ajak` dan `offline` (online).

## 1.13.0 (2 Januari 2027)

**Baru**
- Tombol Main sekarang di menu: satu ketukan langsung main lawan 3 bot Medium, 10 ronde. Kalau halaman dibuka dari undangan, tombol utamanya jadi Gabung.
- Petunjuk main bisa dimatikan dan diulang dari Pengaturan.
- Layar akhir: peringkat dengan rincian uang, kota, dan bangunan, sebab menang dari angka permainan, serta kota paling cuan.
- Main lagi: pemain dan setelannya sama. Di room online, tuan rumah membawa semua orang balik ke lobi room yang sama.
- Bagikan hasil: gambar PNG lewat menu bagikan HP, atau diunduh kalau menu itu tidak ada.
- Catatan anonim buat tahu bagian mana yang bermasalah. Isinya tanpa nama, kode room, atau ID pemain. Bisa dimatikan di Pengaturan, dan ikut mati kalau browser meminta tidak dilacak.

**Perbaikan**
- Layar HP 360 px: nama dan uang 2 sampai 6 pemain kelihatan semua tanpa digeser, judul tidak terpotong, dan semua tombol minimal 44 px.

**Pengembangan**
- Tes online baru: `layar`, `lagi`, dan `catat`. Tes aturan baru: `rincian`.
- Tes `bajak` membaca nomor versi dari sumber, supaya serangannya tidak ditolak cuma karena beda versi.

## 1.12.1 (1 Januari 2027)

Room 1.12.1 tidak bisa digabung dengan versi sebelumnya, walau dua angka depannya sama. Semua pemain perlu refresh, dan room lama tidak bisa dilanjutkan.

**Perbaikan**
- Giliran pemain yang nyambung tapi diam sekarang ada batasnya: 60 detik per keputusan, 120 detik waktu krisis uang. Hitung mundur muncul di semua HP mulai 15 detik terakhir. Habis itu bot yang jalan sampai pemainnya menekan "Gue balik". Berlaku juga buat tuan rumah.
- Room online tidak bisa lagi ditemukan, dibaca, atau diubah orang yang tidak punya kodenya. Kode room jadi 8 huruf, ditulis XXXX-XXXX.
- Pemain lain di room tidak bisa menyamar atau merebut peran tuan rumah selama tuan rumahnya masih aktif.
- Tuan rumah yang sempat putus lalu balik ikut tuan rumah baru, jadi tidak ada dua permainan yang jalan bersamaan.
- Browser tanpa WebCrypto ditolak main online dengan pesan jelas. Main satu layar tetap bisa.

**Pengembangan**
- Tes jalan otomatis di GitHub tiap push dan pull request. Ada dua tes online baru: `diam` dan `bajak`.

## 1.12.0 (1 Januari 2027)

**Baru**
- Petunjuk bergambar buat pemain baru: tombol yang perlu ditekan disorot dan ditunjuk, sekali saja, waktu hal itu pertama kali terjadi. Ada gambar bergerak buat komplek dan sewa.
- Tombol "Coba main sekarang" di layar awal buat yang belum pernah main: langsung masuk lawan dua bot Easy, 10 ronde.
- Petunjuk bisa dilewati, dan bisa diputar ulang dari Aturan. Pemain lama tidak otomatis melihatnya.

## 1.11.2 (1 Januari 2027)

**Perbaikan**
- Papan 3D tidak berkedip lagi saat tinggi panel bawah berubah.

## 1.11.1 (1 Januari 2027)

**Perubahan**
- Kota yang belum dimiliki tampil polos dengan pita warna komplek, seperti sebelum 1.11.0.

**Perbaikan**
- Nama pemain yang giliran tidak lagi menutupi tombol di atas papan.

## 1.11.0 (1 Januari 2027)

**Baru**
- Petak kota di papan 3D berkembang sesuai tingkatnya: lahan kosong, bangunan adat kawasan, 1 rumah, 2 rumah, lalu hotel. Model rumah dan hotel berbeda menurut harga kota.
- Animasi membangun (fondasi, rangka kerja, naik bertahap), berubah jadi hotel, dan menjual bangunan. Bisa dimatikan di Pengaturan.
- Tapak dan bendera berwarna pemilik di tiap kota yang dimiliki. Hotel membawa bendera pemilik di atapnya.
- Kota yang digadai warnanya luntur dan diberi gembok. Bangunannya tetap terlihat.
- Kartu kota menampilkan pemilik, bangunan, sewa sekarang, biaya bangun, status gadai, dan pemilik kota lain di kompleknya. Isinya mengikuti state permainan selama kartu terbuka.

**Perubahan**
- Bidak tidak lagi berdiri di area bangunan. Lima atau enam bidak di satu petak berbaris tiga.

## 1.10.0 (1 Januari 2027)

**Baru**
- Kamera 3D punya lima mode: papan utuh, pemain yang giliran, ikut bidak, petak tujuan, dan nampan dadu. Habis urusan petak selesai, kamera balik ke papan utuh.
- Kamera manual: geser, cubit, tombol perbesar, perkecil, dan kembalikan, atau panah di keyboard. Selama dipegang pemain, kamera otomatis tidak ikut campur sampai kocokan berikutnya.
- Bidak yang giliran diberi penanda dan nama. Petak memberi keterangan waktu bidak mendarat: kosong, punya sendiri, sewa, kartu, macet, transportasi, atau oleh-oleh.
- Lewat Titik Nol menampilkan koin dan jumlah bekalnya.
- Pengaturan: kamera ikut bidak, gerak kamera, animasi jalan, animasi dadu, lama pindah kamera, dan kecepatan animasi.

**Perubahan**
- Bidak memantul kecil di petak tujuan, dan bidak di petak yang sama saling memberi tempat.
- Jumlah dadu ditulis di sebelah dadunya.

## 1.9.2 (1 Januari 2027)

**Perbaikan**
- Room online tidak macet lagi kalau tab tuan rumah tersembunyi saat animasi berjalan. Permainan tidak lagi menunggu animasi selesai.

## 1.9.1 (1 Januari 2027)

**Perbaikan**
- Tampilan 3D yang terputus (misalnya setelah membuka aplikasi lain) tidak lagi tersimpan sebagai pilihan 2D.

**Perubahan**
- Gambar pratinjau link memakai papan 3D.

## 1.9.0 (1 Januari 2027)

**Baru**
- Layar krisis keuangan waktu uang kurang buat bayar: saldo, utang, kekurangan, dan dana yang masih bisa dicairkan.
- Tukar aset bisa dipakai selama krisis, asal tidak bikin yang berutang makin jauh dari lunas.
- Rincian penyebab, kreditur, aset, dan pembagiannya sebelum bangkrut diterapkan.
- Pengumuman bangkrut di semua HP, dan catatannya tetap bisa dibuka dari kartu pemain dan riwayat transaksi.

**Perubahan**
- Aset tidak cukup tidak lagi otomatis bangkrut. Pemain masih bisa mencoba tukar aset dulu.
- Bangkrut karena utang ke pemain lain: bangunan dijual ke bank, lalu uang, kota, dan kartu pindah ke kreditur. Status gadai ikut pindah.
- Bangkrut karena utang ke bank: kota jadi kosong lagi dan uangnya masuk kas.
- Jual kota sekarang minta konfirmasi dan masuk riwayat.

**Perbaikan**
- Permainan online tetap jalan kalau tuan rumah keluar dan manusia yang tersisa sudah bangkrut.

## 1.8.1 (1 Januari 2027)

**Perbaikan**
- Warna Burung jadi hijau stabilo, sebelumnya merah muda dan mirip Perahu.

## 1.8.0 (1 Januari 2027)

**Baru**
- Panel gadai di layar giliran: semua kota milik sendiri, statusnya, nilai gadai, dan biaya tebus.
- Rincian biaya dan saldo sebelum gadai, tebus, atau jual bangunan disetujui.
- Bangunan bisa dijual ke bank tanpa melepas kotanya, dibayar 60% dari biaya bangun.
- Riwayat transaksi mencatat gadai, tebus, dan jual bangunan beserta jam dan saldo sebelum dan sesudahnya.
- Info gadai, bunga pindah, dan biaya tebus waktu menukar kota yang digadai.

**Perubahan**
- Gadai bisa dipakai waktu mau membeli kota dan waktu kejebak macet.
- Uang kurang untuk membeli kota tidak langsung dilelang kalau masih bisa ditutup dengan gadai.
- Bot menjual bangunan sebelum melepas komplek, dan bot Hard serta WNI bisa menggadai demi melengkapi komplek.
- Persentase gadai dan bunga diatur di satu tempat, `ATURAN` di `engine.js`.

## 1.7.0 (1 Januari 2027)

**Baru**
- Tukar aset antarpemain: properti, uang, dan kartu jalan tikus dalam satu tawaran. Bisa diterima, ditolak, atau ditawar balik.
- Waktu menjawab 45 detik, maksimal 4 tawaran per nego, dan 3 ajakan per giliran.
- Riwayat transaksi yang sama di semua HP, dibuka dari kartu pemain.
- Bot menilai kelengkapan komplek, kondisi kas, sisa ronde, dan posisi lawan sebelum menjawab.
- Daftar "Yang baru" di menu awal.

**Aturan**
- Bangunan ikut pindah bersama kotanya.
- Kota yang digadai pindah beserta gadainya, dan penerimanya membayar bunga 5% dari harga kota.

## 1.6.0 (1 Januari 2027)

**Baru**
- Gadai kota untuk 50% harga, tebus dengan 55%. Kota yang digadai tidak menarik sewa dan kompleknya tidak bisa dibangun.
- Pilihan gadai muncul waktu uang tidak cukup untuk membayar.

## 1.5.0 (1 Januari 2027)

**Baru**
- Lelang untuk petak kosong yang tidak dibeli, atau yang uangnya kurang. Harga awal 60% dari harga normal.

## 1.4.0 (31 Desember 2026)

**Baru**
- Mode Unlimited: main sampai ada yang bangkrut. Mulai ronde 21 sewa naik 10% tiap ronde.

## 1.3.1 (31 Desember 2026)

**Perbaikan**
- Tempo 1x lebih santai, terutama giliran bot, dengan jeda waktu bidak mendarat.
- Kamera bergeser lebih halus dan tidak bolak-balik ke nampan dadu waktu dadu kembar.

## 1.3.0 (31 Desember 2026)

**Baru**
- Pita warna komplek di tiap kota, sama dengan warna di kartu kota.
- Bendera pemilik, atap bangunan berwarna pemilik, dan ring di bawah bidak.

**Perbaikan**
- Rumah adat yang berdiri di atas laut dipindah ke daratan.

## 1.2.1 (31 Desember 2026)

**Perubahan**
- Peta membentang utuh dari Aceh sampai Papua, sejajar layar.
- Nampan dadu pindah ke pojok atas.

## 1.2.0 (31 Desember 2026)

**Baru**
- Rumah adat, kapal, dan meja kayu di papan 3D.

**Perbaikan**
- Bentuk pulau memakai garis pantai asli, jadi tidak gepeng.

## 1.1.1 (30 Desember 2026)

**Perbaikan**
- Label kota tidak saling tindih waktu kamera bergerak.
- Penghitung langkah, lembar tawar, dan catatan giliran dirapikan.

## 1.1.0 (30 Desember 2026)

**Baru**
- Pilihan kecepatan 1x, 2x, dan Kilat.

**Perbaikan**
- Animasi diputar berurutan mengikuti fase giliran.

## 1.0.0 (30 Desember 2026)

Versi bernomor pertama: papan 36 petak bertema kota Indonesia, main online atau lawan bot, tampilan 2D dan 3D, pilihan bidak, dan empat tingkat kemampuan bot.
