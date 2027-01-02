// Aksi pemain, giliran bot, dan sinkronisasi room online. Tuan rumah pegang state, lainnya kirim permintaan lewat presence.
/* ---------- aksi ---------- */
function main(a, g, i) {
  if (sibuk || !S) return;
  if (tuan()) {
    sadar();
    return ditahan() ? kabar('Lagi ngecek room sebentar.', 'Nyambung ulang') : jalankan(a, g, i);
  }
  if (!rumahan) return;
  const v = S.v;
  rumahan
    .presence({ a: { e: S.e, v, a, g: g === undefined ? null : g, k: S.ll ? S.ll.k : S.dg ? S.dg.k : 0 } })
    .catch(() => kabar('Coba lagi sebentar.', 'Koneksi putus'));
  kunci();
  setTimeout(() => {
    if (S && S.v === v && !sibuk) tampil();
  }, 2500);
}
// Aksi selalu dihitung dari state resmi terakhir (terbaru), bukan dari yang lagi diputar di layar
function jalankan(a, g, i) {
  sadar();
  if (ditahan()) {
    tertahan = true;
    return;
  }
  const n = G.aksi(terbaru(), a, g, i);
  if (!n) return;
  terima(n);
  siar();
}
function siar() {
  if (online() && rumahan && tuan() && !ditahan()) {
    const s = terbaru();
    rumahan.presence({ s, ik: [aku, s.e] }).catch(() => {});
  }
}
// Batas waktu mikir, khusus online. Dihitung sejak animasinya beres; lelang dan dagang punya batas sendiri.
// Tuan rumah mulai ngitung giliran tamu waktu HP tamu itu ngabarin layarnya siap (sp), paling lama ditunggu 12 detik.
const batasMikir = s => (['lobi', 'tamat', 'lelang', 'dagang'].includes(s.f) ? 0 : s.f === 'utang' ? 120000 : 60000),
  SIAPMAKS = 12000,
  saya = () => (S && online() && S.pl.find(p => p.id === aku)) || {};
let kpId = '',
  kpAkhir = 0,
  kpTunggu = 0,
  siapKp = {},
  jamG = 0,
  mauBalik = 0;
function mulaiMikir() {
  if (!online() || !S || sibuk) return;
  const p = S.pl[G.pelaku(S)],
    id = batasMikir(S) && p && !p.b && !p.dm ? S.e + ':' + S.kp : '';
  if (id === kpId) return;
  kpId = id;
  if (!id) return;
  kpAkhir = Date.now() + batasMikir(S);
  kpTunggu = tuan() && p.id !== aku ? Date.now() + SIAPMAKS : 0;
  if (p.id === aku && !tuan() && rumahan) rumahan.presence({ sp: id }).catch(() => {});
}
function detikMikir() {
  const e = $('sisa'),
    t = Date.now();
  if (!S || sibuk || !kpId) {
    e.hidden = true;
    return;
  }
  const i = G.pelaku(S),
    p = S.pl[i];
  if (kpTunggu && (t > kpTunggu || siapKp[p.id] === kpId)) {
    kpTunggu = 0;
    kpAkhir = t + batasMikir(S);
  }
  const sisa = kpAkhir - t;
  e.hidden = !!kpTunggu || sisa > 15000;
  if (!e.hidden) e.textContent = `${p.id === aku ? 'Lo' : p.n} · ${Math.max(0, Math.ceil(sisa / 1000))} dtk`;
  if (tuan() && !kpTunggu && sisa <= 0) jalankan('diam', i);
}
// Permintaan balik dikirim terus sampai tuan rumah mencabut tanda diamnya. g = nomor tandanya, jadi kiriman lama nggak kepakai lagi.
const mintaBalik = s => {
  const p = s.pl.find(p => p.id === aku);
  if (!p || !p.dm || p.dm !== mauBalik) {
    mauBalik = 0;
    return null;
  }
  return { e: s.e, v: s.v, a: 'hadir', g: p.dm, k: 0 };
};
$('balik').lastElementChild.onclick = () => {
  const s = terbaru(),
    i = s ? s.pl.findIndex(p => p.id === aku && p.dm) : -1;
  if (i < 0) return;
  if (tuan()) return jalankan('hadir', i);
  mauBalik = s.pl[i].dm;
  $('balik').lastElementChild.disabled = true;
  if (rumahan) rumahan.presence({ a: mintaBalik(s) }).catch(() => {});
};
function jadwal() {
  // bot jalan otomatis; pemain yang putus digantiin bot setelah 20 detik
  clearTimeout(botT);
  mulaiMikir();
  if (online() && S && !sibuk && tuan() && batasMikir(S) && S.pl[G.pelaku(S)].dm) {
    const v = S.v;
    botT = setTimeout(() => {
      if (S && S.v === v && !sibuk && tuan()) jalankan(...G.bot(S));
    }, 2000);
    return;
  }
  // Tuan rumah yang jalanin; pemain lain cuma ngingetin kalau tuan rumahnya masih pakai versi lama
  const oto = S && !sibuk && G.otomatis(S),
    orang = oto && S.pl[G.pelaku(S)];
  if (oto && !orang.b && (tuan() ? !online() || orang.id === aku || lihat[orang.id] : orang.id === aku)) {
    const v = S.v;
    botT = setTimeout(
      () => {
        if (S && S.v === v && !sibuk) tuan() ? jalankan(oto) : main(oto);
      },
      900 / cepat() + (tuan() ? 0 : 2500)
    );
    return;
  }
  // Tawaran opsional: kalau didiemin 7 detik, dilewat. Selama lembar nawar kebuka, nggak dihitung.
  if (S && !sibuk && S.f === 'tawar' && !S.tw.n && !S.tw.c && giliranku()) {
    const v = S.v,
      cek = () => {
        if (!S || S.v !== v || sibuk) return;
        if ($('lembar').hidden) main('lewat');
        else botT = setTimeout(cek, 1500);
      };
    botT = setTimeout(cek, 7000);
    return;
  }
  if (!S || sibuk || !tuan() || S.f === 'lobi' || S.f === 'tamat') return;
  if (S.f === 'dagang') {
    // bot menjawab sendiri; orang dibatasi waktu, yang putus cuma ditunggu 10 detik
    waktuLelang(S);
    const v = S.v,
      g = S.pl[S.dg.g],
      sisa = Math.max(0, lelAkhir - Date.now()),
      putus = online() && !g.b && g.id !== aku && !lihat[g.id];
    botT = setTimeout(
      () => {
        if (S && S.v === v && !sibuk && tuan()) g.b ? jalankan(...G.bot(S)) : !putus || !lihat[g.id] ? jalankan('habistukar') : jadwal();
      },
      g.b ? 1400 + Math.random() * 900 : putus ? Math.min(sisa, 10000) : sisa
    );
    return;
  }
  if (S.f === 'lelang') {
    // bot menawar duluan; kalau semua bot diam, tunggu waktu habis
    waktuLelang(S);
    const v = S.v,
      q = G.botLelang(S, i => S.pl[i].b > 0),
      sisa = Math.max(0, lelAkhir - Date.now()),
      t = q ? (q[0] === 'mundur' ? 500 : 900 + Math.random() * 900) : sisa;
    botT = setTimeout(
      () => {
        if (S && S.v === v && !sibuk && tuan()) q && Date.now() < lelAkhir ? jalankan(...q) : jalankan('tutuplelang');
      },
      Math.min(t, sisa)
    );
    return;
  }
  const p = S.pl[G.pelaku(S)],
    v = S.v;
  if (p.b || (online() && p.id !== aku && !lihat[p.id]))
    botT = setTimeout(
      () => {
        if (S && S.v === v && !sibuk && tuan() && (p.b || !lihat[p.id])) jalankan(...G.bot(S));
      },
      p.b ? (ritme === 3 ? 450 : 750 / cepat()) : 20000
    );
}

/* ---------- online: tuan rumah pegang state, lainnya kirim permintaan lewat presence ---------- */
// Pergantian tuan rumah. Rancangannya ada di PENGEMBANGAN.md.
// ik[id]: [tuan rumah, e] yang diikuti tiap pemain. klaimku: {dari} kalau HP ini yang ngambil alih.
let ik = {},
  hilang = 0,
  klaimku = null,
  sengketa = 0,
  diamSampai = 0,
  pulangAwal = 0,
  pulangSampai = 0,
  dengarSejak = 0,
  tertahan = false;
// Pesan sendiri nggak balik dari relay lebih dari 8 detik: berarti HP ini yang hilang, jadi dengerin dulu sebelum jadi tuan rumah lagi.
// Pengganti yang sah baru mungkin ada setelah 17 detik. Hilang kurang dari 15 detik: klaim siapa pun tetap ditolak.
function pulang(lama) {
  const t = Date.now();
  hilang = 0;
  dengarSejak = t;
  diamSampai = t + 4000;
  if (lama > 15000) {
    pulangAwal = t;
    pulangSampai = t + 20000;
  }
}
function sadar() {
  const lama = online() && rumahan ? Date.now() - rumahan.gema() : 0;
  if (lama > 8000) pulang(lama);
}
const ditahan = () => online() && tuan() && (Date.now() < diamSampai || sengketa > 0) && S.pl.some(p => !p.b && p.id !== aku);
const ikut = (id, h, e) => !!ik[id] && ik[id][0] === h && ik[id][1] === e;
// Yang baru masuk atau baru nyambung lagi harus dengerin 17 detik dulu sebelum bilang seseorang hilang
const yakinHilang = () => hilang >= 2 && Date.now() - dengarSejak > 17000;
// Boleh nggak state s dari tuan rumahnya sendiri gantiin yang sekarang. l: pemain yang lagi kedengeran.
function bolehGanti(s, kini, l) {
  if (s.h === kini.h) return s.e > kini.e || (s.e === kini.e && s.v > kini.v);
  const kursi = id => kini.pl.findIndex(p => p.id === id && !p.b);
  if (kursi(s.h) < 0) return false;
  if (kini.h !== aku) return ikut(kini.h, s.h, s.e) || (!l[kini.h] && yakinHilang() && s.e >= kini.e);
  const saksi = kini.pl.filter(p => !p.b && p.id !== aku && p.id !== s.h && l[p.id]),
    dukung = (h, e) => saksi.some(p => ikut(p.id, h, e));
  if (s.e > kini.e) return (Date.now() < pulangSampai || dukung(s.h, s.e)) && !dukung(aku, kini.e);
  return !!klaimku && !dukung(aku, kini.e) && (s.h === klaimku.dari || (s.e === kini.e && (dukung(s.h, s.e) || kursi(s.h) < kursi(aku)))) ? 'sengketa' : false;
}
function pilihState(L, kini, l) {
  if (!kini) {
    const suara = s => Object.keys(ik).filter(id => l[id] && id !== aku && id !== s.h && ikut(id, s.h, s.e)).length;
    return L.sort((a, b) => suara(b) - suara(a) || b.e - a.e || b.v - a.v)[0] || null;
  }
  let baik = null,
    ragu = null;
  for (const s of L) {
    const r = bolehGanti(s, kini, l);
    if (r === 'sengketa') ragu = s;
    else if (r && (!baik || s.e > baik.e || (s.e === baik.e && s.v > baik.v))) baik = s;
  }
  if (!ragu || baik) {
    if (sengketa) {
      sengketa = 0;
      tertahan = true;
    }
    return baik;
  }
  sengketa = sengketa || Date.now();
  return Date.now() - sengketa > 12000 ? ragu : null; // pengganti yang nggak didukung siapa-siapa ngalah
}
// Dipanggil waktu bikin atau masuk room. Yang gagal dicoba lagi di pemanggilan berikutnya.
let nyiapin = null;
const siapRoom = () => {
  nyiapin = nyiapin || window.claude.use('room').then(r => (room = r), () => null).finally(() => (nyiapin = null));
  return room ? Promise.resolve() : nyiapin;
};
const angka = (v, a, b) => {
  v = Math.round(Number(v));
  return v >= a && v <= b ? v : a;
};
function bersih(s) {
  // state dari pemain lain belum tentu bener, jadi disaring
  try {
    if (
      !s ||
      !Array.isArray(s.pl) ||
      s.pl.length > 6 ||
      !Array.isArray(s.o) ||
      !Array.isArray(s.l) ||
      !['lobi', 'kocok', 'macet', 'beli', 'tawar', 'jawab', 'utang', 'terbang', 'festival', 'loncat', 'akhir', 'tamat', 'lelang', 'dagang'].includes(s.f)
    )
      return null;
    const n = s.pl.length,
      ar = x => (Array.isArray(x) ? x : []);
    if (!n) return null;
    const pt = x => [...new Set(ar(x).filter(t => Number.isInteger(t) && t >= 0 && t < N))],
      nego = d => ({
        k: angka(d.k, 0, 1e9),
        a: angka(d.a, 0, n - 1),
        b: angka(d.b, 0, n - 1),
        t: pt(d.t),
        u: angka(d.u, 0, 1e7),
        c: angka(d.c, 0, 99),
        tt: pt(d.tt),
        uu: angka(d.uu, 0, 1e7),
        cc: angka(d.cc, 0, 99)
      });
    return {
      v: angka(s.v, 1, 1e9),
      e: angka(s.e, 1, 1e6),
      kp: angka(s.kp, 0, 1e9),
      h: String(s.h).slice(0, 20),
      f: s.f,
      max: angka(s.max, 0, 50),
      r: angka(s.r, 1, 1e6),
      t: angka(s.t, 0, n - 1),
      pl: s.pl.map((p, i) => ({
        id: String(p.id).slice(0, 20),
        n: String(p.n).slice(0, 14),
        w: Number.isInteger(p.w) ? angka(p.w, 0, 5) : i,
        b: angka(p.b, 0, 4),
        m: angka(p.m, 0, 1e7),
        p: angka(p.p, 0, N - 1),
        k: p.k ? 1 : 0,
        j: angka(p.j, 0, 99),
        x: p.x ? 1 : 0,
        dm: angka(p.dm, 0, 1e9),
        st: angka(p.st, 0, 1e7)
      })),
      o: T.map((t, i) => (t.p ? angka(s.o[i], -1, n - 1) : -1)),
      l: T.map((_, i) => angka(s.l[i], 0, 3)),
      g: T.map((t, i) => (t.p && ar(s.g)[i] ? 1 : 0)),
      fs: angka(s.fs, -1, N - 1),
      d: [angka(ar(s.d)[0], 0, 6), angka(ar(s.d)[1], 0, 6)],
      dd: angka(s.dd, 0, 2),
      bl: angka(s.bl, 0, 3),
      ks: angka(s.ks, 0, 1e7),
      cj: s.cj ? 1 : 0,
      ut: ar(s.ut)
        .slice(0, 8)
        .map(u => [angka(ar(u)[0], 0, 1e7), angka(ar(u)[1], -1, n - 1), String(ar(u)[2] || '').slice(0, 40)]),
      dk: ar(s.dk).length === 2 ? s.dk.map(x => angka(x, 1, 6)) : [],
      tr: ar(s.tr)
        .slice(0, 40)
        .map(q => [angka(ar(q)[0], 0, n - 1), angka(ar(q)[1], -1e7, 1e7), String(ar(q)[2] || '').slice(0, 40)]),
      tw: s.tw && typeof s.tw === 'object' ? { n: angka(s.tw.n, 0, 9), h: angka(s.tw.h, 0, 1e7), c: angka(s.tw.c, 0, 1e7), r: angka(s.tw.r, 0, 1e8) } : null,
      ll:
        s.ll && typeof s.ll === 'object'
          ? {
              t: angka(s.ll.t, 0, N - 1),
              k: angka(s.ll.k, 0, 1e9),
              a: angka(s.ll.a, 0, 1e7),
              h: angka(s.ll.h, 0, 1e7),
              i: angka(s.ll.i, -1, n - 1),
              n: angka(s.ll.n, 0, 1e6),
              m: s.pl.map((_, i) => (ar(s.ll.m)[i] ? 1 : 0))
            }
          : null,
      dg:
        s.dg && typeof s.dg === 'object'
          ? { ...nego(s.dg), g: angka(s.dg.g, 0, n - 1), n: angka(s.dg.n, 1, 9), f0: ['akhir', 'utang'].includes(s.dg.f0) ? s.dg.f0 : 'kocok' }
          : null,
      hs: s.hs && typeof s.hs === 'object' && ['terima', 'tolak', 'habis', 'batal'].includes(s.hs.s) ? { ...nego(s.hs), s: s.hs.s } : null,
      dj: angka(s.dj, 0, 9),
      bk: ar(s.bk)
        .slice(0, 6)
        .map(b => ({
          i: angka(b.i, 0, n - 1),
          ke: angka(b.ke, -1, n - 1),
          w: String(b.w).slice(0, 40),
          n: angka(b.n, 0, 1e7),
          m: angka(b.m, 0, 1e7),
          u: angka(b.u, 0, 1e7),
          t: pt(b.t),
          l: ar(b.l)
            .slice(0, N)
            .map(x => [angka(ar(x)[0], 0, N - 1), angka(ar(x)[1], 0, 3)]),
          g: pt(b.g),
          c: angka(b.c, 0, 99),
          r: angka(b.r, 1, 1e6),
          j: angka(b.j, 0, 1e14)
        })),
      rw: ar(s.rw)
        .slice(-16)
        .map(q => {
          const x = ar(ar(q)[3]);
          return [
            angka(ar(q)[0], 0, 1e6),
            String(ar(q)[1] || '').slice(0, 150),
            angka(ar(q)[2], 0, 1e14),
            ...(x.length === 6
              ? [[String(x[0]).slice(0, 20), angka(x[1], 0, N - 1), String(x[2]).slice(0, 12), angka(x[3], -1e7, 1e7), angka(x[4], 0, 1e7), angka(x[5], 0, 1e7)]]
              : [])
          ];
        }),
      tl: Object.fromEntries(
        Object.entries(s.tl && typeof s.tl === 'object' ? s.tl : {})
          .filter(([k]) => /^\d{1,2}$/.test(k) && +k < 36)
          .slice(0, 30)
          .map(([k, x]) => [+k, angka(x, 0, 1e6)])
      ),
      sw: Object.fromEntries(
        Object.entries(s.sw && typeof s.sw === 'object' ? s.sw : {})
          .filter(([k]) => /^\d{1,3}$/.test(k) && +k < n * N)
          .slice(0, 60)
          .map(([k, x]) => [+k, angka(x, 0, 1e7)])
      ),
      mv: ar(s.mv)
        .slice(0, 6)
        .map(m => [angka(m[0], 0, n - 1), angka(m[1], 0, N - 1), angka(m[2], 0, N - 1), String(m[3])]),
      cd: String(s.cd || '').slice(0, 120),
      lg: ar(s.lg)
        .slice(-7)
        .map(q => String(q).slice(0, 120)),
      lb: angka(s.lb, 0, 7)
    };
  } catch (e) {
    return null;
  }
}
const utuhState = s => {
  if (!s) return s;
  const t = s.pl[s.t].p,
    o = s.o[t];
  return ((s.f === 'tawar' || s.f === 'jawab') && (!s.tw || o < 0 || o === s.t)) ||
    (s.f === 'utang' && !s.ut.length) ||
    (s.f === 'dagang' && (!s.dg || (s.dg.g !== s.dg.a && s.dg.g !== s.dg.b) || !!G.cekTukar(s, s.dg.a, s.dg.b, s.dg))) ||
    (s.f === 'lelang' && (!s.ll || !T[s.ll.t].p || s.o[s.ll.t] >= 0))
    ? null
    : s;
};
const tombolAwal = mati => ['buat', 'gabung', 'lagi', 'satu'].forEach(b => ($(b).disabled = mati));
async function masuk(k, buat, saved, kunci) {
  tombolAwal(true);
  $('pesan').textContent = 'Nyambungin...';
  const gagal = (s, alasan) => {
    Catat.kirim('room_gagal', { versi: VERSI, alasan });
    tombolAwal(false);
    bukaLayar('awal');
    $('pesan').textContent = s;
  };
  if (!window.crypto || !crypto.subtle)
    return gagal(
      'Browser ini nggak bisa ngunci room, jadi nggak bisa main online. Update browser lo, atau buka lewat alamat https. Main satu layar tetap bisa.',
      'browser_lama'
    );
  await Promise.race([siapRoom(), tunda(15000)]);
  if (!room) return gagal('Bagian onlinenya gagal dimuat. Cek internet lo, terus coba lagi. Lawan bot tetap bisa.', 'online_mati');
  try {
    const d = simpan('localStorage', 'jn-papan');
    rumahan = await room.join(k, kunci || (!buat && d && d.kode === k && d.kunci) || null);
  } catch (e) {
    return gagal('Gagal nyambung. Coba lagi, atau ganti jaringan (misalnya dari WiFi ke data).', 'gagal_masuk');
  }
  aku = rumahan.id;
  kunciku = rumahan.kunci;
  ik = {};
  hilang = sengketa = diamSampai = pulangSampai = 0;
  tertahan = !!saved;
  if (!saved) klaimku = null;
  mode = 'online';
  kode = k;
  lihat = { [aku]: 1 };
  S = saved || null;
  if (saved) pulang(rumahan.tidur);
  if (buat) {
    S = G.baru(aku, 15);
    S.pl = [G.mk(aku, namaku, 0, bidakku)];
  }
  const mulai = (dengarSejak = Date.now());
  rumahan.presence({ id: aku, n: namaku, w: bidakku, ver: VERSI, ...(S ? { ik: [S.h, S.e] } : {}) }).catch(() => {});
  if (S) {
    tombolAwal(false);
    $('pesan').textContent = '';
    if (buat) siar();
    tampil();
  }
  offs = [
    rumahan.onPeers(
      c => dengar(c.peers),
      () => kabar('Balik ke menu, lalu masuk room lagi.', 'Koneksi putus')
    )
  ];
  clearInterval(jamG);
  jamG = setInterval(detikMikir, 500);
  ulang = setInterval(() => {
    if (!rumahan) return;
    sadar();
    dengar(rumahan.peers());
    if (!S) {
      if (Date.now() - mulai > 9000) {
        keluar();
        gagal(`Room ${rapiKode(k)} nggak ketemu. Cek kodenya, dan pastiin pembuat room masih buka halaman.`, 'nggak_ketemu');
      }
      return;
    }
    if (tuan()) {
      hilang = 0;
      if (ditahan()) {
        tertahan = true;
        return;
      }
      siar();
      if (tertahan) {
        tertahan = false;
        kpId = '';
        jadwal();
      }
      return;
    }
    if (!rumahan.connected() || lihat[S.h]) {
      hilang = 0;
      return;
    }
    if (++hilang < 5 || !yakinHilang()) return; // tuan rumah hilang 10 detik: pemain pertama yang masih ada ambil alih
    const calon = S.pl.find(p => !p.b && !p.x && lihat[p.id]) || S.pl.find(p => !p.b && lihat[p.id]);
    if (calon && calon.id === aku) {
      if (antre.length) {
        S = terbaru();
        antre = [];
      }
      klaimku = { dari: S.h };
      S = { ...S, h: aku, e: S.e + 1, v: S.v + 1, mv: [], tr: [], dk: [], cd: '', lg: [...S.lg.slice(-6), `${calon.n} jadi tuan rumah`] };
      hilang = 0;
      arsip();
      rumahan.presence({ a: null }).catch(() => {});
      siar();
      if (!sibuk) tampil();
      jadwal();
    }
  }, 2000);
}
function dengar(peers) {
  if (!rumahan) return;
  sadar();
  const l = { [aku]: 1 },
    L = [];
  for (const p of peers) {
    const q = p.presence || {};
    if (typeof q.id === 'string') {
      l[q.id] = 1;
      if (typeof q.sp === 'string') siapKp[q.id] = q.sp;
      if (Array.isArray(q.ik) && typeof q.ik[0] === 'string' && Number.isInteger(q.ik[1])) ik[q.id] = q.ik;
    }
    if (p.sameTab || !q.s) continue;
    const s = utuhState(bersih(q.s));
    if (s && s.h === q.id) L.push(s);
  }
  const beda = peers.some(p => {
      const q = p.presence || {};
      return !p.sameTab && typeof q.id === 'string' && seri(q.ver) !== seri(VERSI);
    }),
    ubah = beda !== bedaVersi || Object.keys(l).sort().join() !== Object.keys(lihat).sort().join();
  lihat = l;
  bedaVersi = beda;
  let kini = terbaru(); // bandingin dengan yang terakhir diterima, bukan yang lagi diputar
  // Habis hilang dan ada yang sudah ikut tuan rumah lebih baru: tunggu kabarnya dulu, paling lama 40 detik
  if (
    kini &&
    tuan() &&
    Date.now() < pulangSampai &&
    Date.now() < pulangAwal + 40000 &&
    kini.pl.some(p => !p.b && p.id !== aku && l[p.id] && ik[p.id] && ik[p.id][1] > kini.e)
  ) {
    diamSampai = Date.now() + 4000;
    pulangSampai = Date.now() + 20000;
  }
  const baik = pilihState(L, kini, l);
  if (baik) {
    if (kini && baik.h !== kini.h) {
      klaimku = null;
      sengketa = 0;
      hilang = 0;
    }
    if (baik.h !== aku) rumahan.presence({ s: null, a: mintaBalik(baik), ik: [baik.h, baik.e] }).catch(() => {});
    tombolAwal(false);
    $('pesan').textContent = '';
    terima(baik);
    return;
  }
  if (!S) return;
  if (tuan() && !ditahan()) {
    for (const p of peers) {
      const q = p.presence || {},
        a = q.a,
        i = a && a.a === 'hadir' && !p.sameTab && a.e === kini.e ? kini.pl.findIndex(x => x.id === q.id && x.dm && x.dm === a.g) : -1;
      if (i >= 0) {
        jalankan('hadir', i);
        kini = terbaru();
      }
    }
    if (S.f === 'lobi') {
      const pl = S.pl.filter(p => p.b || p.id === aku || l[p.id]);
      for (const p of peers) {
        const q = p.presence || {};
        if (typeof q.id === 'string' && q.id.length < 21 && !pl.some(x => x.id === q.id) && pl.length < 6)
          pl.push(G.mk(q.id, namaUnik(String(q.n || 'Tamu').slice(0, 14), pl), 0, bidakKosong(pl, Number.isInteger(q.w) && q.w >= 0 && q.w < 6 ? q.w : 0)));
      }
      if (pl.length !== S.pl.length || pl.some((p, i) => p.id !== S.pl[i].id)) {
        S = { ...S, pl, v: S.v + 1 };
        siar();
        tampil();
      }
    } else if (kini.f === 'dagang') {
      // Dicocokin ke sesi nego dan nomor tawarannya. Siapa boleh apa diputusin engine dari nomor pemain pengirim.
      for (const p of peers) {
        const q = p.presence || {},
          a = q.a,
          i = S.pl.findIndex(x => x.id === q.id && !x.b);
        if (
          !p.sameTab &&
          a &&
          i >= 0 &&
          a.e === kini.e &&
          a.k === kini.dg.k &&
          ['terima', 'tolaktukar', 'bataltukar', 'balik'].includes(a.a) &&
          G.aksi(kini, a.a, a.g, i)
        ) {
          jalankan(a.a, a.g, i);
          break;
        }
      }
    } else if (kini.f === 'lelang') {
      // Semua boleh nawar, jadi dicocokin ke sesi lelang, bukan ke versi state. Kiriman lama atau ganda ditolak engine.
      for (const p of peers) {
        const q = p.presence || {},
          a = q.a,
          i = S.pl.findIndex(x => x.id === q.id && !x.b);
        if (!p.sameTab && a && i >= 0 && a.e === kini.e && a.k === kini.ll.k && (a.a === 'tawarlelang' || a.a === 'mundur') && G.aksi(kini, a.a, a.g, i)) {
          jalankan(a.a, a.g, i);
          break;
        }
      }
    } else if (kini.f !== 'tamat')
      for (const p of peers) {
        const q = p.presence || {},
          a = q.a,
          g = kini.pl[G.pelaku(kini)];
        if (!p.sameTab && a && a.a !== 'diam' && a.a !== 'hadir' && a.e === kini.e && a.v === kini.v && g.id === q.id && !g.b) {
          jalankan(String(a.a), a.g === null ? undefined : a.g);
          break;
        }
      }
  }
  if (ubah && !sibuk) {
    tampil();
    jadwal();
  }
}
const namaUnik = (n, pl) => {
  let r = n || 'Tamu',
    i = 2;
  while (pl.some(p => p.n === r)) r = (n || 'Tamu').slice(0, 12) + i++;
  return r;
};
// Sisa gim sebelumnya dibersihin dari papan dan layar, state-nya nggak disentuh
function bersihPapan() {
  faseKini = kocokan = krisisV = '';
  uang = lvL = null;
  Ajar.tutup();
  clearTimeout(kabT);
  kabT = 0;
  tutupKartu();
  Lelang.tutup();
  Dagang.tutup();
  $('nota').replaceChildren();
  $('bidak').innerHTML = '';
  $('dadu').hidden = $('lembar').hidden = true;
  T.forEach((t, i) => {
    if (!t.p) return;
    const g = $('k' + i);
    g.classList.remove('pilih');
    g.querySelector('.lv').innerHTML = '';
    const c = g.querySelector('.cakram');
    c.setAttribute('stroke', '#07414d');
    c.setAttribute('stroke-width', 2);
  });
}
// Pemain, bot, dan lama main sama. Online: semua orang balik ke lobi room yang sama. v dan e melanjutkan yang lama, karena tamu menolak state yang nomornya mundur.
function mainLagi() {
  const s = terbaru();
  if (!s || s.f !== 'tamat' || !tuan()) return;
  sadar();
  if (ditahan()) return kabar('Lagi ngecek room sebentar.', 'Nyambung ulang');
  const n = { ...G.baru(s.h, s.max), v: s.v + 1, e: s.e, pl: s.pl.map(p => G.mk(p.id, p.n, p.b, p.w)) };
  clearTimeout(botT);
  antre = [];
  if (!online()) {
    bersihPapan();
    S = n;
    return jalankan('mulai');
  }
  $('ronde2').value = s.max;
  const b = n.pl.find(p => p.b);
  if (b)
    document.querySelectorAll('[data-bot]').forEach(x => {
      x.value = b.b;
      x.parentNode.querySelector('small').textContent = KEMAMPUAN[b.b];
    });
  terima(n);
  siar();
}
function keluar() {
  catatPergi();
  clearInterval(ulang);
  clearInterval(jamG);
  kpId = '';
  siapKp = {};
  mauBalik = 0;
  $('sisa').hidden = $('balik').hidden = true;
  $('tombol').hidden = false;
  clearTimeout(botT);
  offs.forEach(f => f());
  offs = [];
  if (rumahan) rumahan.leave().catch(() => {});
  rumahan = null;
  kunciku = klaimku = null;
  S = null;
  antre = [];
  bersihPapan();
  $('laju').hidden = kam.el.hidden = true;
  mode = null;
  kode = '';
  document.body.className = '';
  $('bawah').hidden = true;
  $('info').textContent = '';
  $('ganti').hidden = true;
  if (tiga()) {
    tiga().state(null);
    kunciKamera();
  }
  tombolAwal(false);
  bukaLayar('awal');
  tawar();
}
