// Aturan Juragan Nusantara. Murni logika: state masuk, state baru keluar. Uang dalam juta rupiah.
(function (root) {
  // Komplek: tiga kota yang berdekatan
  const REG = {
    min: { n: 'Ranah Minang', c: '#f2994a' }, jkt: { n: 'Jakarta Raya', c: '#e5484d' }, pri: { n: 'Priangan', c: '#2b9a66' },
    jog: { n: 'Joglosemar', c: '#b7598f' }, jtm: { n: 'Jawa Timur', c: '#3e7bd6' }, bal: { n: 'Bali', c: '#e3b505' }, ktm: { n: 'Kalimantan Timur', c: '#8a63d2' }
  };
  const c = (n, r, p, lo, la) => ({ k: 'kota', n, r, p, lo, la }), sim = n => ({ k: 'simpul', n, p: 150 }), uti = n => ({ k: 'utilitas', n, p: 130 });
  const kb = { k: 'kabar', n: 'Kabar' }, gr = { k: 'gotong', n: 'Gotong Royong' };
  const T = [
    { k: 'mulai', n: 'Titik Nol Sabang' }, c('Padang', 'min', 120, 100.4, -.9), c('Bukittinggi', 'min', 110, 100.4, -.3), kb, c('Payakumbuh', 'min', 100, 100.6, -.2),
    sim('Pelabuhan Belawan'), c('Depok', 'jkt', 280, 106.8, -6.4), c('Bekasi', 'jkt', 270, 107, -6.2), c('Jakarta', 'jkt', 340, 106.8, -6.2),
    { k: 'macet', n: 'Macet Total' }, c('Bogor', 'pri', 200, 106.8, -6.6), gr, c('Garut', 'pri', 180, 107.9, -7.2), c('Bandung', 'pri', 240, 107.6, -6.9),
    sim('Stasiun Tugu'), c('Solo', 'jog', 190, 110.8, -7.6), c('Semarang', 'jog', 210, 110.4, -7), c('Yogyakarta', 'jog', 220, 110.4, -7.8),
    { k: 'festival', n: 'Pasar Malam' }, c('Batu', 'jtm', 170, 112.5, -7.9), c('Malang', 'jtm', 200, 112.6, -8), uti('Listrik'), c('Surabaya', 'jtm', 260, 112.7, -7.3),
    sim('Pelabuhan Makassar'), c('Singaraja', 'bal', 210, 115.1, -8.1), kb, c('Gianyar', 'bal', 230, 115.3, -8.5),
    { k: 'terbang', n: 'Tiket Kejutan' }, c('Denpasar', 'bal', 300, 115.2, -8.7), uti('Air Bersih'), c('Bontang', 'ktm', 140, 117.5, .1), c('Samarinda', 'ktm', 160, 117.1, -.5),
    sim('Bandara Sentani'), c('Balikpapan', 'ktm', 180, 116.8, -1.2), gr, { k: 'oleh', n: 'Oleh-oleh' }
  ];
  const N = T.length, GAJI = 200, MODAL = 1500, SUSUL = 100, WNI = 4, BEKAL = 500, TOL = 50, MULT = [.25, .9, 1.6, 2.6], MACET = 9, MAKS = 3;
  const LV = ['Lahan', '1 rumah', '2 rumah', 'Hotel'];
  // m: uang, e: per pemain lain, s: langkah, g: tujuan, r: biaya per tingkat bangunan, j: kartu jalan tikus, mc: ke Macet Total, ks: ambil kas, sm: tiap pemain iuran ke kas
  const KABAR = [
    { t: 'Kopi racikan lo viral. Pesanan membludak.', m: 150 },
    { t: 'Video jalan-jalan lo ditonton sejuta orang.', m: 100 },
    { t: 'Juara lomba balap karung antar RT.', m: 60 },
    { t: 'Panen cabai pas harga lagi pedas.', m: 120 },
    { t: 'Koper ketinggalan di kapal. Beli baju baru.', m: -70 },
    { t: 'Kondangan tiga kali dalam seminggu.', m: -90 },
    { t: 'Ban bocor, bensin habis, dompet ikut tipis.', m: -60 },
    { t: 'Undangan mantu tetangga satu kampung.', m: -120 },
    { t: 'Ulang tahun lo! Semua juragan nyumbang 40 jt.', e: 40 },
    { t: 'Lo kalah taruhan karaoke. Traktir tiap juragan 30 jt.', e: -30 },
    { t: 'Angin buritan. Kapal melaju 3 petak.', s: 3 },
    { t: 'Salah naik bus. Mundur 2 petak.', s: -2 },
    { t: 'Kangen rumah. Balik ke Titik Nol dan ambil bekal.', g: 0 },
    { t: 'Ada rapat dadakan di Jakarta.', g: 8 },
    { t: 'Diajak lihat lumba-lumba di Singaraja.', g: 24 },
    { t: 'Abang ojek ngajarin jalan tikus. Simpan buat lolos macet.', j: 1 },
    { t: 'Salah ikut rombongan konvoi. Langsung ke Macet Total.', mc: 1 },
    { t: 'Atap bocor musim hujan. Bayar 25 jt per tingkat bangunan.', r: 25 }
  ];
  const GOTONG = [
    { t: 'Arisan RT cair. Seluruh isi kas buat lo!', ks: 1 },
    { t: 'Warga patungan benerin rumah lo. Ambil seluruh kas.', ks: 1 },
    { t: 'Iuran 17 Agustus. Semua juragan setor 30 jt ke kas.', sm: 30 },
    { t: 'Jembatan kampung dibangun bareng. Semua setor 40 jt ke kas.', sm: 40 },
    { t: 'Lo jadi donatur pos ronda. Setor 60 jt ke kas.', m: -60 },
    { t: 'Giliran lo nyumbang konsumsi kerja bakti. Setor 40 jt.', m: -40 },
    { t: 'Koperasi warga bagi hasil. Dapat 100 jt.', m: 100 },
    { t: 'Tetangga bayar utang lama. Dapat 70 jt.', m: 70 },
    { t: 'Pak RT nitip denah gang. Simpan buat lolos macet.', j: 1 },
    { t: 'Bank sampah kampung untung besar. Dapat 80 jt.', m: 80 }
  ];
  const rnd = n => Math.floor(Math.random() * n), r5 = n => Math.round(n / 5) * 5;
  const mk = (id, n, b) => ({ id, n, b: b | 0, m: MODAL, p: 0, k: 0, j: 0, x: 0 });
  const baru = (host, max) => ({ v: 1, e: 1, h: host, f: 'lobi', max: max || 15, r: 1, t: 0, pl: [], o: T.map(() => -1), l: T.map(() => 0), fs: -1, d: [0, 0], dd: 0, bl: 0, ks: 100, mv: [], cd: '', cj: 0, lg: [] });
  const milik = (S, i) => T.map((_, t) => t).filter(t => S.o[t] === i);
  const lengkap = (S, t) => !!T[t].r && S.o[t] >= 0 && T.every((x, j) => x.r !== T[t].r || S.o[j] === S.o[t]);
  const nilai = (t, l) => T[t].p * (1 + l * .5);
  const jual = (S, t) => r5(nilai(t, S.l[t]) * .6);
  const rebut = (S, t) => r5(nilai(t, S.l[t]) * 2);
  const biaya = t => r5(T[t].p * .5);
  const bangunan = S => S.l.reduce((a, b) => a + b, 0);
  const sewa = (S, t, l = S.l[t]) => T[t].k === 'simpul' ? 75 : T[t].k === 'utilitas' ? 30 + 15 * bangunan(S)
    : r5(T[t].p * MULT[l] * (!l && lengkap(S, t) ? 2 : 1) * (S.fs === t ? 2 : 1));
  // Komplek yang sudah ada bangunannya kebal ambil alih
  const bisaRebut = (S, t) => !T.some((x, j) => (j === t || T[t].r && x.r === T[t].r) && S.l[j] > 0);
  const harta = (S, i) => S.pl[i].m + milik(S, i).reduce((a, t) => a + nilai(t, S.l[t]), 0);
  const bisaBangun = (S, t) => S.o[t] === S.t && S.bl < MAKS && S.l[t] < 3 && lengkap(S, t) && S.pl[S.t].m >= biaya(t);
  // Punya dua dari tiga kota: kota terakhir yang masih kosong bisa dibeli dari jauh seharga 1,5 kali
  const hargaIncar = t => r5(T[t].p * 1.5);
  const bisaIncar = (S, t) => !!T[t].r && S.o[t] < 0 && T.every((x, j) => x.r !== T[t].r || j === t || S.o[j] === S.t) && S.pl[S.t].m >= hargaIncar(t);
  const fmt = n => n >= 1000 ? 'Rp' + String(Math.round(n) / 1000).replace('.', ',') + ' M' : 'Rp' + Math.round(n) + ' jt';
  const log = (S, s) => { S.lg.push(s); if (S.lg.length > 7) S.lg.shift(); };
  const hidup = S => S.pl.filter(p => !p.x).length;

  function lepas(S, t) { S.o[t] = -1; S.l[t] = 0; if (S.fs === t) S.fs = -1; }
  function bayar(S, i, n, ke) {
    const P = S.pl[i];
    while (P.m < n) {
      const a = milik(S, i).sort((x, y) => nilai(x, S.l[x]) - nilai(y, S.l[y]))[0];
      if (a === undefined) break;
      P.m += jual(S, a); log(S, `${P.n} terpaksa jual ${T[a].n}`); lepas(S, a);
    }
    const b = Math.min(P.m, n); P.m -= b;
    if (ke >= 0) S.pl[ke].m += b; else S.ks += b;
    if (b < n) { P.x = 1; log(S, `${P.n} bangkrut`); }
  }
  function pindah(S, i, ke, cara) {
    const P = S.pl[i], dari = P.p; P.p = ke; S.mv.push([i, dari, ke, cara]);
  }
  function jalan(S, i, n) {
    const P = S.pl[i], raw = P.p + n;
    if (raw >= N) { const gj = P.b === WNI ? GAJI * 2 : GAJI; P.m += gj; log(S, `${P.n} lewat Titik Nol, dapat ${fmt(gj)}`); }
    pindah(S, i, (raw + N) % N, n < 0 ? 'mundur' : 'jalan'); mendarat(S, i);
  }
  function mendarat(S, i) {
    const P = S.pl[i], t = P.p, x = T[t]; S.f = 'akhir';
    if (x.p) {
      const o = S.o[t];
      if (o < 0) { if (P.m >= x.p) S.f = 'beli'; }
      else if (o !== i) {
        const s = sewa(S, t); log(S, `${P.n} bayar sewa ${x.n} ${fmt(s)} ke ${S.pl[o].n}`); bayar(S, i, s, o);
        if (!P.x && bisaRebut(S, t) && P.m >= rebut(S, t)) S.f = 'rebut';
      }
      else if (x.k === 'simpul' && milik(S, i).filter(q => T[q].k === 'simpul').length > 1) S.f = 'loncat';
    } else if (x.k === 'macet') { P.k = 1; log(S, `${P.n} kejebak macet`); }
    else if (x.k === 'terbang') S.f = 'terbang';
    else if (x.k === 'festival') { if (milik(S, i).some(q => T[q].r)) S.f = 'festival'; else { P.m += 80; log(S, `${P.n} jualan di pasar malam, dapat ${fmt(80)}`); } }
    else if (x.k === 'oleh') { const n = Math.max(40, r5(P.m * .1)); log(S, `${P.n} borong oleh-oleh ${fmt(n)}`); bayar(S, i, n, -1); }
    else if (x.k === 'kabar' || x.k === 'gotong') {
      const D = x.k === 'kabar' ? KABAR : GOTONG, k = D[rnd(D.length)]; S.cd = k.t; S.cj = x.k === 'kabar' ? 0 : 1;
      if (k.ks) { log(S, `${P.n} ambil kas ${fmt(S.ks)}`); P.m += S.ks; S.ks = 0; }
      if (k.sm) S.pl.forEach((q, j) => { if (!q.x) bayar(S, j, k.sm, -1); });
      if (k.j) P.j++;
      if (k.mc) { P.k = 1; pindah(S, i, MACET, 'terbang'); log(S, `${P.n} kejebak macet`); }
      if (k.m > 0) P.m += k.m;
      if (k.m < 0) bayar(S, i, -k.m, -1);
      if (k.e) S.pl.forEach((_, j) => { if (j !== i && !S.pl[j].x && !P.x) k.e > 0 ? bayar(S, j, k.e, i) : bayar(S, i, -k.e, j); });
      if (k.r) bayar(S, i, k.r * milik(S, i).reduce((a, q) => a + S.l[q], 0), -1);
      if (k.s) jalan(S, i, k.s);
      if (k.g !== undefined) jalan(S, i, (k.g - P.p + N) % N || N);
    }
  }
  function selesai(S) { S.f = 'tamat'; log(S, 'Permainan selesai'); }
  function lanjut(S) {
    if (hidup(S) <= 1) return selesai(S);
    const P = S.pl[S.t]; S.bl = 0;
    if (!P.x && !P.k && S.d[0] && S.d[0] === S.d[1] && S.dd < 2) { S.dd++; S.f = 'kocok'; S.d = [0, 0]; log(S, `${P.n} dadu kembar, jalan lagi`); return; }
    S.dd = 0; S.d = [0, 0];
    do { S.t++; if (S.t >= S.pl.length) { S.t = 0; S.r++; } } while (S.pl[S.t].x);
    if (S.r > S.max) { S.r = S.max; return selesai(S); }
    S.f = S.pl[S.t].k ? 'macet' : 'kocok';
  }
  // Balikin state baru, atau null kalau aksinya nggak sah.
  const salin = S => ({ ...S, pl: S.pl.map(p => ({ ...p })), o: S.o.slice(), l: S.l.slice(), d: S.d.slice(), mv: [], lg: S.lg.slice() });
  const aksi = (S, a, arg) => laku(salin(S), a, arg);
  function laku(S, a, arg) { // mengubah S langsung, dipakai juga oleh simulasi bot
    const i = S.t, P = S.pl[i]; S.mv = []; S.cd = '';
    const t = Number.isInteger(arg) && arg >= 0 && arg < N ? arg : -1, sini = P && P.p;
    if (a === 'mulai' && S.f === 'lobi' && S.pl.length > 1) { S.f = 'kocok'; S.pl.forEach((q, j) => q.m += j * SUSUL + (q.b === WNI ? BEKAL : 0)); log(S, 'Permainan dimulai'); }
    else if (a === 'kocok' && S.f === 'kocok') { S.d = [1 + rnd(6), 1 + rnd(6)]; jalan(S, i, S.d[0] + S.d[1]); }
    else if (a === 'tol' && S.f === 'macet' && P.m >= TOL) { P.m -= TOL; S.ks += TOL; P.k = 0; S.f = 'kocok'; log(S, `${P.n} lewat tol`); }
    else if (a === 'tikus' && S.f === 'macet' && P.j > 0) { P.j--; P.k = 0; S.f = 'kocok'; log(S, `${P.n} lolos lewat jalan tikus`); }
    else if (a === 'loncat' && S.f === 'loncat' && t >= 0 && t !== sini && S.o[t] === i && T[t].k === 'simpul') { pindah(S, i, t, 'terbang'); S.f = 'akhir'; log(S, `${P.n} loncat ke ${T[t].n}`); }
    else if (a === 'tunggu' && S.f === 'macet') { P.k = 0; log(S, `${P.n} nunggu macet reda`); S.d = [0, 0]; lanjut(S); }
    else if (a === 'beli' && S.f === 'beli' && P.m >= T[sini].p) { P.m -= T[sini].p; S.o[sini] = i; S.f = 'akhir'; log(S, `${P.n} beli ${T[sini].n}`); }
    else if (a === 'rebut' && S.f === 'rebut' && P.m >= rebut(S, sini)) {
      const h = rebut(S, sini), o = S.o[sini]; P.m -= h; S.pl[o].m += h; S.o[sini] = i; S.f = 'akhir'; log(S, `${P.n} ambil alih ${T[sini].n} dari ${S.pl[o].n}`);
    }
    else if (a === 'lewat' && ['beli', 'rebut', 'festival', 'terbang', 'loncat'].includes(S.f)) S.f = 'akhir';
    else if (a === 'terbang' && S.f === 'terbang' && t >= 0 && T[t].k === 'kota') { log(S, `${P.n} terbang ke ${T[t].n}`); pindah(S, i, t, 'terbang'); mendarat(S, i); }
    else if (a === 'festival' && S.f === 'festival' && t >= 0 && S.o[t] === i && T[t].r) { S.fs = t; S.f = 'akhir'; log(S, `Pasar malam digelar di ${T[t].n}, sewa dobel`); }
    else if (a === 'bangun' && ['kocok', 'akhir'].includes(S.f) && t >= 0 && bisaBangun(S, t)) { P.m -= biaya(t); S.l[t]++; S.bl++; log(S, `${P.n} bangun ${LV[S.l[t]]} di ${T[t].n}`); }
    else if (a === 'incar' && ['kocok', 'akhir'].includes(S.f) && t >= 0 && bisaIncar(S, t)) { P.m -= hargaIncar(t); S.o[t] = i; log(S, `${P.n} beli ${T[t].n}, komplek ${REG[T[t].r].n} lengkap`); }
    else if (a === 'jual' && ['kocok', 'akhir'].includes(S.f) && t >= 0 && S.o[t] === i) { P.m += jual(S, t); log(S, `${P.n} jual ${T[t].n}`); lepas(S, t); }
    else if (a === 'akhiri' && S.f === 'akhir') lanjut(S);
    else return null;
    if (S.f !== 'tamat' && S.f !== 'lobi' && (hidup(S) <= 1 || S.pl[S.t].x)) lanjut(S);
    S.v++; return S;
  }

  // ---------- otak bot ----------
  const TINGKAT = ['Easy', 'Medium', 'Hard', 'WNI'];
  const puncak = (a, f) => { let b, n = -Infinity; for (const x of a) { const v = f(x); if (v > n) { n = v; b = x; } } return b; };
  const KOTA = T.map((_, t) => t).filter(t => T[t].r), KAWAN = T.map((x, t) => x.r ? KOTA.filter(j => j !== t && T[j].r === x.r) : []);
  const genap = (S, i, t) => KAWAN[t].length > 0 && KAWAN[t].every(j => S.o[j] === i);

  function mudah(S) { // asal main: sering lewatin kesempatan bagus
    const i = S.t, P = S.pl[i], r = Math.random();
    if (S.f === 'macet') return P.j ? ['tikus'] : ['tunggu'];
    if (S.f === 'kocok') return ['kocok'];
    if (S.f === 'beli') return r < .5 ? ['beli'] : ['lewat'];
    if (S.f === 'festival') { const a = milik(S, i).filter(t => T[t].r); return ['festival', a[rnd(a.length)]]; }
    if (S.f === 'terbang') return r < .5 ? ['lewat'] : ['terbang', KOTA[rnd(KOTA.length)]];
    if (S.f !== 'akhir') return ['lewat'];
    const b = milik(S, i).filter(t => bisaBangun(S, t)); return b.length && r < .3 ? ['bangun', b[rnd(b.length)]] : ['akhiri'];
  }
  function sedang(S) {
    const i = S.t, P = S.pl[i], t = P.p, kota = milik(S, i).filter(x => T[x].r);
    if (S.f === 'loncat') return ['lewat'];
    if (S.f === 'macet') return P.j ? ['tikus'] : P.m > 400 ? ['tol'] : ['tunggu'];
    if (S.f === 'kocok') return ['kocok'];
    if (S.f === 'beli') return P.m - T[t].p >= 80 ? ['beli'] : ['lewat'];
    if (S.f === 'rebut') return P.m - rebut(S, t) >= (genap(S, i, t) ? 60 : 350) ? ['rebut'] : ['lewat'];
    if (S.f === 'festival') return ['festival', puncak(kota, x => sewa(S, x))];
    if (S.f === 'terbang') {
      const a = KOTA.filter(j => S.o[j] < 0 && T[j].p + 80 <= P.m), g = a.length ? puncak(a, x => T[x].p + (genap(S, i, x) ? 999 : 0)) : puncak(kota, x => T[x].p);
      return g === undefined ? ['lewat'] : ['terbang', g];
    }
    const inc = T.findIndex((_, q) => bisaIncar(S, q) && P.m - hargaIncar(q) >= 60);
    if (inc >= 0) return ['incar', inc];
    const b = puncak(kota.filter(x => bisaBangun(S, x) && P.m - biaya(x) >= 120), x => T[x].p);
    return b === undefined ? ['akhiri'] : ['bangun', b];
  }
  // Rata-rata sewa yang mungkin kena di kocokan berikutnya, dibobot peluang jumlah dua dadu
  const ancaman = (S, i) => { let a = 0; for (let n = 2; n <= 12; n++) { const t = (S.pl[i].p + n) % N, o = S.o[t]; if (o >= 0 && o !== i) a += sewa(S, t) * (6 - Math.abs(n - 7)) / 36; } return a; };
  function jago(S) {
    const i = S.t, P = S.pl[i], t = P.p, kota = milik(S, i).filter(x => T[x].r), aman = Math.min(450, 30 + ancaman(S, i) * 2);
    const jegal = q => KAWAN[q].length > 0 && KAWAN[q].every(j => S.o[j] >= 0 && S.o[j] === S.o[KAWAN[q][0]]) && S.o[KAWAN[q][0]] !== i;
    const bobot = q => T[q].p + (genap(S, i, q) ? 900 : 0) + (jegal(q) ? 450 : 0) + KAWAN[q].filter(j => S.o[j] === i).length * 160;
    if (S.f === 'loncat') return ['lewat'];
    if (S.f === 'macet') return P.j ? ['tikus'] : P.m >= TOL + 60 && ancaman(S, i) < 130 ? ['tol'] : ['tunggu'];
    if (S.f === 'kocok') return ['kocok'];
    if (S.f === 'beli') return P.m - T[t].p >= (genap(S, i, t) || jegal(t) ? 0 : Math.min(60, aman * .4)) ? ['beli'] : ['lewat'];
    // Ambil alih itu mahal dan uangnya masuk ke lawan, jadi cuma sepadan kalau melengkapi komplek
    if (S.f === 'rebut') return P.m - rebut(S, t) >= (genap(S, i, t) && S.max - S.r > 3 ? 40 : Infinity) ? ['rebut'] : ['lewat'];
    if (S.f === 'festival') return ['festival', puncak(kota, x => sewa(S, x) / (S.fs === x ? 2 : 1))];
    if (S.f === 'terbang') {
      const a = KOTA.filter(j => S.o[j] < 0 && T[j].p + 20 <= P.m), g = a.length ? puncak(a, bobot) : puncak(kota, x => T[x].p);
      return g === undefined ? ['lewat'] : ['terbang', g];
    }
    const inc = puncak(KOTA.filter(q => bisaIncar(S, q) && P.m - hargaIncar(q) >= 20), q => T[q].p);
    if (inc !== undefined) return ['incar', inc];
    const sisa = S.max - S.r, b = sisa < 1 ? undefined : puncak(kota.filter(x => bisaBangun(S, x) && P.m - biaya(x) >= aman), x => (sewa(S, x, S.l[x] + 1) - sewa(S, x)) / biaya(x) * 100 + T[x].p * .1);
    return b === undefined ? ['akhiri'] : ['bangun', b];
  }
  function pilihan(S) { // langkah sah yang layak dipikirin
    const i = S.t, P = S.pl[i], L = [['lewat']], usul = jago(S);
    if (S.f === 'kocok') return [['kocok']];
    if (S.f === 'macet') return P.j ? [['tikus'], ['tunggu']] : P.m >= TOL ? [['tol'], ['tunggu']] : [['tunggu']];
    if (S.f === 'beli' || S.f === 'rebut') return [[S.f], ['lewat']];
    if (S.f === 'festival') return milik(S, i).filter(t => T[t].r).sort((a, b) => sewa(S, b) - sewa(S, a)).slice(0, 4).map(t => ['festival', t]);
    if (S.f === 'loncat') return L.concat(milik(S, i).filter(t => T[t].k === 'simpul' && t !== P.p).map(t => ['loncat', t]));
    if (S.f === 'terbang') {
      const a = KOTA.filter(t => S.o[t] === i || S.o[t] < 0 && T[t].p <= P.m || genap(S, i, t) && bisaRebut(S, t) && P.m > sewa(S, t) + rebut(S, t));
      return L.concat(a.sort((x, y) => T[y].p + (genap(S, i, y) ? 900 : 0) - T[x].p - (genap(S, i, x) ? 900 : 0)).slice(0, 5).map(t => ['terbang', t]));
    }
    const b = milik(S, i).filter(t => bisaBangun(S, t)).sort((x, y) => T[y].p - T[x].p).slice(0, 4).map(t => ['bangun', t]);
    return [usul].concat([['akhiri']], KOTA.filter(q => bisaIncar(S, q)).map(q => ['incar', q]), b).filter((x, k, a) => a.findIndex(y => y[0] === x[0] && y[1] === x[1]) === k);
  }
  // Kekayaan plus potensi sewa sisa permainan, dipakai kalau simulasi berhenti sebelum tamat
  function prospek(S, i) {
    if (S.pl[i].x) return 0; let v = S.pl[i].m, sisa = Math.min(8, S.max - S.r + 1) * (hidup(S) - 1);
    for (let t = 0; t < N; t++) if (S.o[t] === i) v += nilai(t, S.l[t]) + sewa(S, t) * .19 * sisa;
    return v;
  }
  function wni(S, waktu = 260, maks = 900) { // coba tiap langkah, mainkan sampai jauh ke depan, ambil yang hasilnya terbaik
    const L = pilihan(S); if (L.length < 2) return L[0];
    const i = S.t, jam = () => root.performance ? root.performance.now() : Date.now(), henti = jam() + waktu, skor = L.map(() => 0);
    const orang = S.pl.map((p, j) => p.b ? -1 : j).filter(j => j >= 0), sampai = S.r + 7; let n = 0;
    do {
      for (let c = 0; c < L.length; c++) {
        const Q = salin(S); if (!laku(Q, L[c][0], L[c][1])) { skor[c] = -1e9; continue; }
        for (let g = 0; g < 700 && Q.f !== 'tamat' && Q.r <= sampai && !Q.pl[i].x; g++) { const m = jago(Q); laku(Q, m[0], m[1]); }
        const h = Q.pl.map((p, j) => p.x ? 0 : Q.f === 'tamat' ? harta(Q, j) : prospek(Q, j)), total = h.reduce((a, b) => a + b, 0) || 1;
        const lawan = Math.max(0, ...h.filter((_, j) => j !== i)), manusia = Math.max(0, ...orang.map(j => h[j]));
        skor[c] += h[i] / total + (h[i] > lawan ? .6 : 0) - (orang.length ? .5 * manusia / total + (manusia >= Math.max(...h) ? .5 : 0) : 0);
      }
      n++;
    } while (n < maks && jam() < henti);
    return L[skor.indexOf(Math.max(...skor))];
  }
  const OTAK = [sedang, mudah, sedang, jago, wni];
  const bot = S => OTAK[S.pl[S.t].b]?.(S) || sedang(S);
  root.G = { REG, T, N, LV, GAJI, MODAL, SUSUL, BEKAL, TOL, MAKS, TINGKAT, mk, baru, aksi, bot, OTAK, wni, sewa, harta, nilai, jual, rebut, biaya, bisaBangun, bisaRebut, bisaIncar, hargaIncar, bangunan, lengkap, milik, fmt };
})(typeof window === 'undefined' ? globalThis : window);
