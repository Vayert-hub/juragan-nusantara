// Layar menu: nama, bidak, room, pengaturan kursi, catatan versi, dan Main sekarang.
const ambilNama = () => {
  namaku = $('nama').value.trim().slice(0, 14);
  if (!namaku) {
    $('pesan').textContent = 'Isi nama dulu.';
    $('nama').focus();
    return false;
  }
  simpan('localStorage', 'jn-nama', namaku);
  return true;
};
$('nama').value = simpan('localStorage', 'jn-nama') || '';
$('versi').textContent = 'Versi ' + VERSI + ' · yang baru';
const BARU = [
  [
    '1.14.0',
    'Bot sekarang bisa ngajak lo tukar aset buat ngelengkapin komplek.',
    'Mode Unlimited lebih cepat kelar, dan yang jalan belakangan dapat modal lebih.',
    'Lawan bot bisa dimainin tanpa internet, asal udah pernah dibuka sekali.',
    'Aset yang dibeli jadi lahan berbendera. Rumah adatnya baru berdiri kalau satu komplek lengkap.',
    'Buka halamannya lebih enteng. Semua HP harus refresh dulu kalau mau main online.'
  ],
  [
    '1.13.0',
    'Main sekarang: sekali pencet langsung lawan 3 bot, 10 ronde.',
    'Layar akhir baru: kenapa menang, kekayaannya dari mana, main lagi bareng orang yang sama, dan gambar hasil buat dibagikan.',
    'Di HP kecil semua pemain dan uangnya kelihatan tanpa geser.',
    'Petunjuk main bisa dimatiin dan diulang dari Pengaturan.',
    'Semua HP harus refresh dulu kalau mau main online.'
  ],
  [
    '1.12.1',
    'Giliran online dibatasi 60 detik, 120 detik kalau lagi krisis uang. Kelamaan diam, bot yang jalan dulu sampai lo pencet Gue balik.',
    'Room online dikunci: kodenya sekarang 8 huruf, dan isinya cuma kebaca yang punya kode.',
    'Semua HP harus refresh dulu, room versi lama nggak bisa disambung.'
  ],
  ['1.12.0', 'Petunjuk bergambar buat pemain baru, muncul sambil main. Bisa diputar ulang dari Aturan.', 'Tombol Coba main: langsung masuk lawan dua bot.'],
  ['1.11.2', 'Papan 3D nggak kedip lagi waktu panel bawah berubah tinggi.'],
  ['1.11.1', 'Kota yang belum dibeli balik polos dengan pita warna kompleknya.', 'Nama pemain yang giliran nggak nutupin tombol di atas lagi.'],
  [
    '1.11.0',
    'Kota sekarang tumbuh: rumah adat, rumah, sampai hotel. Model hotelnya beda sesuai harga kota.',
    'Bangun dan jual bangunan ada animasinya. Bisa dimatiin di Pengaturan.',
    'Kota yang digadai warnanya luntur dan ada gemboknya.',
    'Kartu kota nampilin pemilik, bangunan, sewa, dan isi kompleknya.'
  ],
  [
    '1.10.0',
    'Kamera 3D sekarang fokus ke pemain yang giliran, ngikutin bidak, lalu mendekat ke petak tujuan.',
    'Geser, cubit, atau pakai tombol + dan − buat ngatur kamera sendiri.',
    'Tiap petak ngasih tahu apa yang terjadi waktu bidak mendarat.',
    'Animasi kamera, jalan, dan dadu bisa dimatiin di Pengaturan.'
  ],
  ['1.9.2', 'Room online nggak macet lagi kalau tuan rumah buka tab atau app lain.'],
  ['1.9.1', 'Tampilan 3D nggak lagi kesimpen jadi 2D gara-gara lo buka app lain.'],
  [
    '1.9.0',
    'Uang kurang buat bayar? Sekarang ada layar krisis: gadai, jual bangunan, jual kota, atau tukar aset dulu.',
    'Bangkrut gara-gara sewa: semua aset pindah ke yang punya kota. Gara-gara denda: balik ke bank.'
  ],
  ['1.8.1', 'Burung sekarang hijau stabilo, biar nggak ketuker sama Perahu yang merah.'],
  [
    '1.8.0',
    'Tombol Gadai di giliran lo, lengkap dengan rincian biaya sebelum lo setuju.',
    'Bangunan bisa dijual ke bank tanpa ngelepas kotanya.',
    'Uang kurang buat beli? Bisa gadai dulu sebelum dilelang.'
  ],
  ['1.7.0', 'Tukar aset antarpemain: properti, uang, dan kartu jalan tikus, bisa tawar balik.', 'Riwayat transaksi di kartu pemain.'],
  ['1.6.0', 'Gadai dan tebus kota.'],
  ['1.5.0', 'Lelang buat petak yang nggak dibeli.'],
  ['1.4.0', 'Mode Unlimited, main sampai ada yang bangkrut.'],
  ['1.3.0', 'Pita warna komplek, bendera pemilik, dan tempo jalan yang lebih santai.']
];
$('versi').onclick = () => lembar(`<h2>Yang baru</h2><ol class="rw">${BARU.map(([v, ...s]) => `<li><small>Versi ${v}</small>${s.join('<br>')}</li>`).join('')}</ol>`);
const NAMABIDAK = ['Perahu', 'Becak', 'Pesawat', 'Komodo', 'Angkot', 'Burung'];
let bidakku = Math.min(5, Math.max(0, simpan('localStorage', 'jn-bidak') | 0));
const gambarPilihan = () =>
  ($('pilihbidak').innerHTML = NAMABIDAK.map(
    (n, i) => `<button type="button" role="radio" aria-checked="${i === bidakku}" aria-label="${n}" data-w="${i}">${spr(i)}</button>`
  ).join(''));
gambarPilihan();
$('pilihbidak').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  bidakku = +b.dataset.w;
  simpan('localStorage', 'jn-bidak', bidakku);
  gambarPilihan();
  $('pilihbidak').children[bidakku].focus();
};
// Kursi pertama pakai bidak pilihan; yang tadinya punya bidak itu dapat perahu
const bidakKursi = i => (i === 0 ? bidakku : i === bidakku ? 0 : i);
// 8 huruf acak dari 23 huruf. Byte 230 ke atas dibuang supaya peluang tiap huruf sama.
function kodeBaru() {
  let k = '';
  while (k.length < 8) for (const b of crypto.getRandomValues(new Uint8Array(16))) if (b < 230 && k.length < 8) k += 'ABCDEFGHJKLMNPRSTUVWXYZ'[b % 23];
  return k;
}
$('buat').onclick = () => {
  if (ambilNama()) masuk(kodeBaru(), true);
};
$('gabung').onclick = () => {
  const k = $('kodeIn').value.replace(/[\s-]/g, '').toUpperCase();
  if (!/^[A-Z]{8}$/.test(k)) {
    $('pesan').textContent = 'Kode room isinya 8 huruf.';
    return;
  }
  if (ambilNama()) masuk(k, false);
};
$('kodeIn').onkeydown = e => {
  if (e.key === 'Enter') $('gabung').click();
};
const BOT = ['Bu Sri', 'Bang Ucok', 'Teh Rina', 'Daeng Ali', 'Mama Yos'];
$('satu').onclick = () => {
  $('kursi').innerHTML = [0, 1, 2, 3, 4, 5]
    .map(
      i =>
        `<div class="kursi">${spr(bidakKursi(i))}<input id="n${i}" maxlength="14" aria-label="Nama pemain ${i + 1}" value="${esc(i ? BOT[i - 1] : $('nama').value || 'Pemain 1')}"><select id="j${i}" aria-label="Jenis pemain ${i + 1}"><option value="o">Orang</option><option value="b" ${i > 0 && i < 4 ? 'selected' : ''}>Bot</option><option value="k" ${i > 3 ? 'selected' : ''}>Kosong</option></select></div>`
    )
    .join('');
  $('pesan2').textContent = '';
  bukaLayar('atur');
};
$('mulai1').onclick = () => {
  const s = G.baru(aku, +$('ronde1').value);
  for (let i = 0; i < 6; i++) {
    const j = $('j' + i).value;
    if (j !== 'k')
      s.pl.push(
        G.mk(
          'p' + i,
          namaUnik(
            $('n' + i)
              .value.trim()
              .slice(0, 14) || 'Pemain ' + (i + 1),
            s.pl
          ),
          j === 'b' ? +$('bot1').value : 0,
          bidakKursi(i)
        )
      );
  }
  if (s.pl.length < 2) {
    $('pesan2').textContent = 'Minimal dua pemain.';
    return;
  }
  mode = 'lokal';
  kode = '';
  S = s;
  jalankan('mulai');
};
$('mulai2').onclick = () => {
  if (S && tuan()) jalankan('mulai');
};
const ubahLobi = f => {
  if (!S || !tuan() || S.f !== 'lobi') return;
  const n = JSON.parse(JSON.stringify(S));
  f(n);
  n.v++;
  S = n;
  siar();
  tampil();
};
$('tbot').onclick = () =>
  ubahLobi(n => {
    if (n.pl.length < 6) {
      const w = bidakKosong(n.pl);
      n.pl.push(G.mk('bot' + acak(), namaUnik(BOT[w - 1] || 'Mas Jali', n.pl), +$('bot2').value, w));
    }
  });
$('hbot').onclick = () =>
  ubahLobi(n => {
    const i = n.pl.map(p => (p.b ? 1 : 0)).lastIndexOf(1);
    if (i >= 0) n.pl.splice(i, 1);
  });
const KEMAMPUAN = [
  '',
  'Asal main dan gampang dilobi soal harga.',
  'Main wajar. Asetnya bisa dibeli dengan harga agak mahal.',
  `Hitung risiko, jarang boros, dan pelit lepas aset. Modal ditambah ${fmt(G.BEKAL[3])}.`,
  `Mikir sampai 7 ronde ke depan dan fokus jegal lo. Jual aset cuma kalau harganya selangit. Modal ditambah ${fmt(G.BEKAL[4])} dan gajinya dobel. Dadunya tetap jujur.`
];
document.querySelectorAll('[data-bot]').forEach(x => {
  const isi = () => {
    x.parentNode.querySelector('small').textContent = KEMAMPUAN[x.value];
    simpan('localStorage', 'jn-bot', +x.value);
  };
  const v = simpan('localStorage', 'jn-bot');
  if (v >= 1 && v <= 4) x.value = v;
  isi();
  x.addEventListener('change', () => {
    document.querySelectorAll('[data-bot]').forEach(y => {
      y.value = x.value;
      y.parentNode.querySelector('small').textContent = KEMAMPUAN[x.value];
    });
    isi();
    ubahLobi(n =>
      n.pl.forEach(p => {
        if (p.b) p.b = +x.value;
      })
    );
  });
});
$('ronde2').onchange = () => ubahLobi(n => (n.max = +$('ronde2').value));
function lanjutkan(d) {
  const s = utuhState(bersih(d && d.S));
  if (!s) return false;
  aku = String(d.aku);
  simpan('sessionStorage', 'jn-id', aku);
  namaku = d.namaku || '';
  s.mv = [];
  s.tr = [];
  s.dk = [];
  if (d.mode === 'online') {
    klaimku = d.kl && typeof d.kl.dari === 'string' ? { dari: d.kl.dari } : null;
    masuk(d.kode, false, s, d.kunci);
  } else {
    mode = 'lokal';
    S = s;
    tampil();
    jadwal();
  }
  return true;
}
function tawar() {
  const d = simpan('localStorage', 'jn-papan'),
    b = $('lagi');
  b.hidden = !d || !d.S || (d.mode === 'online' && !d.kunci);
  if (b.hidden) return;
  b.textContent = d.mode === 'online' ? `Balik ke room ${rapiKode(d.kode)}` : 'Lanjutin main terakhir';
  b.onclick = () => {
    if (!lanjutkan(d)) {
      simpan('localStorage', 'jn-papan', null);
      b.hidden = true;
    }
  };
}
tawar();
const undangan = new URLSearchParams(location.search).get('room');
if (undangan && /^[A-Za-z]{4}-?[A-Za-z]{4}$/.test(undangan)) $('kodeIn').value = rapiKode(undangan.replace('-', '').toUpperCase());
$('salin').onclick = () => {
  const t = $('tautan'),
    ok = () => {
      $('salin').textContent = 'Link tersalin';
      setTimeout(() => ($('salin').textContent = 'Salin link undangan'), 2000);
    };
  navigator.clipboard ? navigator.clipboard.writeText(t.value).then(ok, () => t.select()) : t.select();
};
// Main sekarang: langsung masuk lawan tiga bot Medium tanpa isi apa-apa dulu.
const akuKe = s => (online() ? s.pl.findIndex(p => p.id === aku) : s.pl.findIndex(p => !p.b));
Ajar.siap({
  giliranku,
  layar: $('layar'),
  aku: akuKe,
  bidak: i => lencana(rupa(i)),
  state: () => (S && !sibuk && S.f !== 'lobi' ? S : null),
  kotaku: () => G.milik(S, akuKe(S)).filter(t => T[t].r).length,
  warna: () => {
    const i = akuKe(S);
    return [REG[T[G.milik(S, i).find(t => T[t].r)].r].c, WARNA[rupa(i)]];
  }
});
function mainSekarang() {
  const s = G.baru(aku, 10);
  [$('nama').value.trim().slice(0, 14) || simpan('localStorage', 'jn-nama') || 'Juragan', BOT[0], BOT[1], BOT[2]].forEach((n, i) =>
    s.pl.push(G.mk('p' + i, namaUnik(n, s.pl), i ? 2 : 0, bidakKursi(i)))
  );
  mode = 'lokal';
  kode = '';
  S = s;
  jalankan('mulai');
}
$('sekarang').onclick = mainSekarang;
// Dibuka dari link undangan: yang paling atas jadi nama, kode, dan Gabung
if (/[?&]room=/.test(location.search)) {
  $('sekarang').classList.remove('u');
  $('gabung').classList.add('u');
  $('sekarang').before($('lnama'), $('masukkode'), $('pesan'));
}
document.addEventListener('click', e => {
  if (!e.target.closest('[data-ajar]')) return;
  Ajar.ulang();
  $('lembar').hidden = true;
  S && S.f !== 'lobi' ? Ajar.cek(S) : S || mainSekarang();
});
const mauTampil = simpan('localStorage', 'jn-tampil');
if (mauTampil === '3d' || (!mauTampil && !(navigator.deviceMemory <= 2))) mode3D();
// Salinan offline. Di localhost nggak dipasang, supaya perubahan kode langsung kelihatan waktu ngembangin.
if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
