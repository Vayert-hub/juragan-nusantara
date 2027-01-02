// Antrean state dan animasi satu langkah: dadu, jalan, kartu, transaksi, lalu jeda dan arsip.
// State itu data final. Kalau animasi masih jalan, state berikutnya antre dan diputar berurutan.
let antre = [],
  mauGanti = false;
const terbaru = () => (antre.length ? antre[antre.length - 1] : S);
// Tempo 1x, dalam milidetik. Semua animasi, jeda, dan kamera dibagi cepat(); bot cuma lebih gesit pas melangkah.
const PETAK = 280,
  PETAKJAUH = 170,
  GESIT = 1.25,
  MENDARAT = 320;
let kocokan = '';
const cepat = () => (antre.length > 2 ? 6 : ritme > 1 ? 2 : 1),
  jeda = (ms, min = 0) =>
    document.hidden
      ? Promise.resolve()
      : new Promise(r => {
          const f = () => {
              clearTimeout(j);
              tahan.delete(f);
              r();
            },
            j = setTimeout(f, antre.length > 2 ? ms / 6 : Math.max(min, ms / cepat()));
          tahan.add(f);
        }),
  tahan = new Set();
// Tab disembunyiin: semua jeda animasi dituntasin. Tab dibuka lagi: layar digambar ulang dari state terakhir.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) [...tahan].forEach(f => f());
  else if (S && !sibuk) tampil();
});
// Waktu lelang dihitung di tiap HP sejak kabarnya diterima; yang berhak menutup cuma tuan rumah
const LAMALELANG = [15000, 8000],
  LAMADAGANG = 45000,
  lamaLelang = s => (s.f === 'dagang' ? LAMADAGANG : LAMALELANG[s.ll.n ? 1 : 0]);
let lelId = '',
  lelAkhir = 0;
function waktuLelang(s) {
  const q = s.f === 'lelang' ? s.ll : s.f === 'dagang' ? s.dg : null;
  if (!q) return;
  const id = [s.e, s.f, q.k, q.n].join();
  if (id !== lelId) {
    lelId = id;
    lelAkhir = Date.now() + lamaLelang(s);
  }
}
function terima(baru) {
  waktuLelang(baru);
  if (!sibuk) return putar(baru);
  antre.push(baru);
  arsip();
  if (antre.length > 8) antre = [baru]; // ketinggalan jauh: langsung ke keadaan terakhir
}
// Catatan anonim per gim. Tiap HP di room online nyatet sendiri-sendiri, dibedain dari mode-nya.
let gimku = 0; // jam mulai gim yang lagi dicatat, 0 kalau nggak ada
function dataGim(s) {
  const b = s.pl.filter(p => p.b).map(p => p.b),
    orang = s.pl.length - b.length;
  return {
    versi: VERSI,
    mode: online() ? (tuan() ? 'online_tuan' : 'online_tamu') : orang > 1 ? 'satu_layar' : 'bot',
    orang,
    bot: b.length,
    tingkat_bot: !b.length ? 'tanpa_bot' : b.some(x => x !== b[0]) ? 'campur' : ['easy', 'medium', 'hard', 'wni'][b[0] - 1],
    ronde: s.r,
    tampilan: tiga() ? '3D' : '2D',
    ...(gimku ? { durasi: (Date.now() - gimku) / 1000 } : {})
  };
}
function catatGim(lama, baru) {
  if (lama && lama.f === 'lobi' && baru.f !== 'lobi') {
    gimku = Date.now();
    Catat.kirim('gim_mulai', { ...dataGim(baru), durasi: 0 });
  } else if (lama && lama.f !== 'tamat' && baru.f === 'tamat') {
    Catat.kirim('gim_selesai', dataGim(baru));
    gimku = 0;
  }
}
const catatPergi = () => {
  const s = terbaru();
  if (s && s.f !== 'lobi' && s.f !== 'tamat') {
    Catat.kirim('gim_ditinggal', dataGim(s));
    gimku = 0;
  }
};
addEventListener('pagehide', catatPergi);
Catat.siap({ rahasia: () => [kode, kode && rapiKode(kode), namaku, aku, ...(S ? S.pl.flatMap(p => [p.n, p.id]) : [])] });
{
  const galat = (e, f) =>
    Catat.kirim('error', {
      versi: VERSI,
      mode: S ? dataGim(S).mode : 'menu',
      tampilan: tiga() ? '3D' : '2D',
      pesan: e && e.message ? `${e.name}: ${e.message}` : String(e),
      berkas: f || ((e && /[\w-]+\.js/.exec(e.stack)) || [''])[0]
    });
  addEventListener('error', e => {
    if (e.message && e.message !== 'Script error.') galat(e.error || e.message, e.filename);
  });
  addEventListener('unhandledrejection', e => galat(e.reason));
}
async function putar(baru) {
  const lama = S,
    L = !document.hidden && lama && lama.f !== 'lobi' && baru.v === lama.v + 1 ? G.adegan(baru) : [],
    jalan = L.some(q => q.j === 'jalan' || q.j === 'terbang');
  S = baru;
  arsip();
  catatGim(lama, baru);
  if (jalan && !(ritme === 3 && baru.pl[baru.mv[0][0]].b)) {
    sibuk = true;
    kunci();
    try {
      for (const q of L) {
        if (!S) break;
        await ADEGAN[q.j](q, baru);
      }
    } finally {
      sibuk = false;
    }
    if (S && S.f === 'lelang') lelAkhir = Math.max(lelAkhir, Date.now() + 7000); // animasi jalan jangan makan waktu nawar
  }
  const ll = lama && lama.f === 'lelang' && lama.ll;
  if (S && ll && !(S.f === 'lelang' && S.ll.k === ll.k)) {
    const j = S.o[ll.t],
      q = S.tr.find(x => x[0] === j && x[1] < 0),
      n = j < 0 ? 0 : q ? -q[1] : ll.h;
    sibuk = true;
    if (j >= 0) Suara.main('beli');
    try {
      await Lelang.hasil(
        ll,
        j,
        n,
        S.pl.map((p, i) => ({ ...p, w: rupa(i) })),
        () => jeda(2600, 1600)
      );
    } finally {
      sibuk = false;
    }
  } else if (S && ll && S.ll.n > ll.n) Suara.main('langkah', Math.min(8, S.ll.n));
  if (!S) return;
  if (mauGanti) {
    mauGanti = false;
    gantiTampilan();
  }
  const hs = baru.hs;
  if (S && lama && lama.f !== 'lobi' && hs && (!lama.hs || lama.hs.k !== hs.k)) {
    // nego selesai: semua HP lihat hasil yang sama
    sibuk = true;
    Suara.main(hs.s === 'terima' ? 'beli' : 'kartu');
    try {
      await Dagang.hasil({ ...S, g: lama.g }, hs, ok => jeda(ok ? 3000 : 1900, ok ? 1900 : 1300));
    } finally {
      sibuk = false;
    }
    if (!S) return;
  }
  if (S && lama && lama.f !== 'lobi' && baru.bk.length > lama.bk.length) {
    // ada yang bangkrut: semua HP lihat pengumuman yang sama
    sibuk = true;
    Suara.main('kartu');
    try {
      for (const b of baru.bk.slice(lama.bk.length)) {
        Krisis.umum(baru, b);
        await jeda(4200, 3000);
      }
    } finally {
      sibuk = false;
      $('lembar').hidden = true;
    }
    if (!S) return;
  }
  bunyi(lama, baru);
  tampil();
  if (S.f === 'tamat' && lama && lama.f !== 'tamat') hasil();
  if (antre.length) return putar(antre.shift());
  jadwal();
  if (rumahan) dengar(rumahan.peers());
}
const isiDadu = d => ($('dadu').innerHTML = d.map(mata).join('') + `<b>${d[0] + d[1]}</b>`);
// Efek petak. Di 2D bingkai petaknya nyala dan keterangannya muncul di tengah papan.
function efek(t, isi, koin) {
  if (!isi) return;
  if (tiga()) return tiga().efek(t, isi, koin);
  const e = document.createElement('div');
  e.className = 'ef ef2';
  e.style.setProperty('--c', isi[0]);
  e.textContent = isi[1];
  document.querySelectorAll('.ef2').forEach(x => x.remove());
  $('layar').append(e);
  setTimeout(() => e.remove(), 1800 / cepat());
  if (!tenang())
    $('k' + t)
      .querySelector('.cakram')
      .animate(
        [
          { stroke: isi[0], strokeWidth: '14px' },
          { stroke: isi[0], strokeWidth: '4px' }
        ],
        { duration: 800 / cepat(), easing: 'ease-out' }
      );
}
const efekGaji = (b, i) => {
  const q = Gerak.gaji(b, i);
  if (q) {
    Suara.main('beli');
    efek(0, [Gerak.W.emas, `Lewat Titik Nol +${fmt(q[1])}`], true);
  }
};
// Bidak sampai: kamera ke petaknya, bidak mantul, dan petaknya ngasih tahu apa yang terjadi
function sampai(i, z, b) {
  const I = tiga();
  if (I) {
    I.langkah(0, 0);
    I.rute();
    I.kamera('petak', z);
    if (Gerak.set.jalan) I.mantul(i);
  }
  efek(z, Gerak.efek(T, b, i, z, fmt));
}
const ku = i => S && S.pl[i] && !S.pl[i].b && (!online() || S.pl[i].id === aku);
const ADEGAN = {
  async dadu(q, b) {
    const D = $('dadu'),
      I = tiga(),
      i = b.mv[0][0],
      aku = ku(i) && kocokan !== b.r + ':' + i,
      muter = async (n, ms) => {
        for (let k = 0; k < n; k++) {
          D.innerHTML = mata((1 + Math.random() * 6) | 0) + mata((1 + Math.random() * 6) | 0);
          await jeda(ms);
        }
      };
    fase(q.f, `${esc(nm(i))} ngocok dadu`, 'Dadu lagi muter');
    kocokan = b.r + ':' + i;
    if (I) I.otomatis();
    if (!Gerak.set.dadu) {
      if (!I) sorot(b.mv[0][1]);
      Suara.main('jatuh');
      D.className = (I ? 'kecil ' : '') + 'jatuh';
      isiDadu(q.d);
      D.hidden = false;
      return jeda(550, 350);
    }
    // dadu dobel nggak balik ke nampan, jadi kamera cukup sekali pindah per giliran
    if (I && aku) {
      I.nampan();
      await I.siaga(700);
    } else sorot(b.mv[0][1]);
    Suara.main('kocok', 0.45);
    // Kamera cuma pindah ke nampan buat kocokan sendiri. Giliran lain cukup lihat dadu di pojok.
    if (I && aku) {
      D.hidden = true;
      setTimeout(() => Suara.main('jatuh'), 480 / cepat());
      await I.dadu(q.d);
    } else {
      if (I) I.dadu(q.d, false);
      D.hidden = false;
      D.className = (I ? 'kecil ' : '') + 'goyang';
      await muter(7, 75);
      Suara.main('jatuh');
    }
    D.className = (I ? 'kecil ' : '') + 'jatuh';
    isiDadu(q.d);
    D.hidden = false;
    await jeda(450, 250);
  },
  async jalan(q, b) {
    const I = tiga(),
      { i, a, z, m, n } = q,
      arah = m ? -1 : 1,
      tj = esc(T[z].n),
      nama = esc(nm(i)),
      jauh = n > 13,
      ms = (jauh ? PETAKJAUH : PETAK) / (S.pl[i].b ? GESIT : 1);
    const awal = b.mv[0][1] === a && b.dk.length ? `Dadu ${b.dk[0]} + ${b.dk[1]}. ` : '',
      teks = `${awal}${nama} ${m ? 'mundur' : 'jalan'} ke ${tj}`;
    fase(q.f, teks, `Jalan ${n} langkah`, 0);
    if (I) I.otomatis();
    if (!Gerak.set.jalan) {
      if (I) await I.lompat(i, z, 60, 0);
      else {
        sorot(z);
        pindah2(i, z);
      }
      if (!m) efekGaji(b, i);
      fase(q.f, teks, 'Sampai', 1);
      Suara.main('sampai');
      sampai(i, z, b);
      return jeda(700, 350);
    }
    sorot(a);
    if (I) {
      I.rute(a, z, m);
      await I.siaga(900);
      await jeda(120);
    }
    let p = a;
    for (let k = 1; k <= n && S; k++) {
      p = (p + arah + N) % N;
      if (I) {
        I.fokus(p, arah);
        await I.lompat(i, p, ms);
        I.langkah(i, k, p);
      } else {
        pindah2(i, p);
        lompat(i, (ms - 20) / cepat());
        sorot(p);
        await jeda(ms);
      }
      if (!S) return;
      fase(q.f, teks, `Langkah ${k} dari ${n}`, k / n);
      if (!p && !m) efekGaji(b, i);
      if (k < n) Suara.main('langkah', k - 1);
    }
    Suara.main('sampai');
    sampai(i, z, b);
    await jeda(MENDARAT + 380, 260);
  },
  async terbang(q, b) {
    const I = tiga(),
      { i, z } = q;
    fase(q.f, `${esc(nm(i))} pergi ke ${esc(T[z].n)}`, 'Lagi di jalan');
    Suara.main('terbang');
    if (I) {
      I.otomatis();
      I.fokus(z);
      await (Gerak.set.jalan ? I.lompat(i, z, 1000, 2.4) : I.lompat(i, z, 60, 0));
    } else {
      sorot(z);
      if (Gerak.set.jalan) lompat(i, 450, 70);
      pindah2(i, z);
      await jeda(520);
    }
    if (!S) return;
    sampai(i, z, b);
    await jeda(MENDARAT + 380, 260);
  },
  async kartu(q, b) {
    const jd = b.cj ? 'Gotong Royong' : 'Kabar',
      i = b.mv[0][0];
    fase(q.f, `${esc(nm(i))} dapat kartu ${jd}`);
    kabar(b.cd, jd, 0);
    await jeda(ku(i) ? 2300 : 1500, ku(i) ? 1700 : 900);
  },
  async transaksi(q, b) {
    const w = b.tr[b.tr.length - 1][2],
      i = b.mv[0][0];
    fase(q.f, `${esc(nm(i))}: ${esc(w)}`, 'Saldo diperbarui');
    saldo();
    Suara.main(b.tr.some(x => x[0] === i && x[1] < 0) ? 'bayar' : 'beli');
    await jeda(1000, 450);
  }
};
// ms=0: kartu giliran, ditutup oleh bersihkan(). Selain itu pesan sistem dengan waktunya sendiri.
function tutupKartu() {
  if (!kabT) {
    $('kabar').hidden = true;
    if (tiga()) tiga().segar();
  }
}
function kabar(s, judul = 'Kabar', ms = 3500) {
  Suara.main('kartu');
  clearTimeout(kabT);
  kabT = ms
    ? setTimeout(() => {
        kabT = 0;
        tutupKartu();
      }, ms)
    : 0;
  $('kabar').firstElementChild.textContent = judul;
  $('kabar').lastElementChild.textContent = s;
  $('kabar').hidden = false;
  if (tiga()) tiga().segar();
}
function arsip() {
  const s = terbaru();
  if (s)
    simpan(
      'localStorage',
      'jn-papan',
      s.f === 'tamat' ? null : { mode, kode, aku, namaku, kunci: online() ? kunciku : undefined, kl: online() ? klaimku : undefined, S: s }
    );
}
