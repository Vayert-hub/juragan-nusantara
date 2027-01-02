// Aturan Juragan Nusantara. Murni logika: state masuk, state baru keluar. Uang dalam juta rupiah.
(function (root) {
  // Komplek: tiga kota yang berdekatan
  const REG = {
    min: { n: 'Ranah Minang', c: '#b9713f' }, jkt: { n: 'Jakarta Raya', c: '#ad4a50' }, pri: { n: 'Priangan', c: '#4b8468' },
    jog: { n: 'Joglosemar', c: '#96597f' }, jtm: { n: 'Jawa Timur', c: '#4f74a8' }, bal: { n: 'Bali', c: '#a8862a' }, ktm: { n: 'Kalimantan Timur', c: '#7867a3' }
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
  const N = T.length, GAJI = 200, MODAL = 1500, WNI = 4, BEKAL = [0, 0, 0, 300, 500], TOL = 50, MULT = [.25, .9, 1.6, 2.6], MACET = 9, MAKS = 3;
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
  // w = nomor bidak (0..5), nempel di pemain, bukan di urutan main
  const mk = (id, n, b, w) => ({ id, n, b: b | 0, w: w | 0, m: MODAL, p: 0, k: 0, j: 0, x: 0, dm: 0, st: 0 });
  const baru = (host, max) => ({ v: 1, e: 1, kp: 0, h: host, f: 'lobi', max: Number.isInteger(max) && max >= 0 ? max : 15, r: 1, t: 0, pl: [], o: T.map(() => -1), l: T.map(() => 0), g: T.map(() => 0), fs: -1, d: [0, 0], dd: 0, bl: 0, ks: 100, ut: [], tw: null, ll: null, dg: null, hs: null, bk: [], dj: 0, rw: [], sw: {}, tl: {}, mv: [], tr: [], dk: [], cd: '', cj: 0, lg: [], lb: 0 });
  const milik = (S, i) => T.map((_, t) => t).filter(t => S.o[t] === i);
  const lengkap = (S, t) => !!T[t].r && S.o[t] >= 0 && T.every((x, j) => x.r !== T[t].r || S.o[j] === S.o[t]);
  const nilai = (t, l) => T[t].p * (1 + l * .5);
  // ---------- gadai ----------
  // S.g[t]=1: digadai. Pemilik tetap pegang petaknya, tapi nggak narik sewa sampai ditebus (pinjaman + bunga 10%).
  // Aturan gadai, tinggal ubah di sini. gadai: bagian harga dasar yang cair (jangan di atas .6, harga jual ke bank),
  // bunga: bunga tebus dari nilai gadai, pindah: bunga yang dibayar penerima waktu petak tergadai ditukar.
  const ATURAN = { gadai: .5, bunga: .1, pindah: .1 };
  const gadai = t => r5(T[t].p * ATURAN.gadai), tebus = t => r5(T[t].p * ATURAN.gadai * (1 + ATURAN.bunga));
  const CAIR = ['kocok', 'macet', 'beli', 'akhir', 'utang']; // fase giliran sendiri yang boleh gadai dan jual bangunan
  const jual = (S, t) => S.g[t] ? Math.max(0, r5(T[t].p * .6) - tebus(t)) : r5(nilai(t, S.l[t]) * .6);
  // Seperti aturan bangunan: komplek yang ada rumahnya nggak bisa digadai
  const bisaGadai = (S, t) => S.o[t] >= 0 && !S.g[t] && (!T[t].r || T.every((x, j) => x.r !== T[t].r || !S.l[j]));
  // Waktu punya utang, gadai ditolak kalau bikin totalnya jadi nggak cukup (gadai lalu jual cuma 55%, jual langsung 60%)
  const bolehGadai = (S, t) => bisaGadai(S, t) && (S.f !== 'utang' || !bisaSelamat(S) || S.pl[S.t].m + milik(S, S.t).reduce((a, q) => a + (q === t ? gadai(t) + r5(T[t].p * .6) - tebus(t) : jual(S, q)), 0) >= S.ut.reduce((a, u) => a + u[0], 0));
  // ---------- krisis keuangan ----------
  // S.ut: antrean tagihan pemain yang lagi jalan, [jumlah, kreditur (-1 = bank), alasan]. Selama ada isinya, fasenya 'utang'.
  // mampu: uang yang terkumpul kalau semua aset dijual ke bank. Di bawah total utang berarti cuma bisa ditolong tukar aset.
  const mampu = (S, i) => S.pl[i].m + milik(S, i).reduce((a, t) => a + jual(S, t), 0);
  const totalUtang = S => S.ut.reduce((a, u) => a + u[0], 0);
  const bisaSelamat = S => mampu(S, S.t) >= totalUtang(S);
  // Jual satu tingkat bangunan ke bank, harganya sama dengan porsi bangunan di harga jual petak
  const hasilBongkar = (S, t, n = 1) => r5(nilai(t, S.l[t]) * .6) - r5(nilai(t, S.l[t] - n) * .6);
  const sekomplek = t => T[t].r ? T.map((_, j) => j).filter(j => T[j].r === T[t].r) : [t];
  const danaGadai = (S, i) => milik(S, i).reduce((a, t) => a + (bisaGadai(S, t) ? gadai(t) : 0), 0); // uang yang bisa dicairkan tanpa jual
  const isi = (S, t) => nilai(t, S.l[t]) - (S.g[t] ? tebus(t) : 0);
  // Harga minimal pemilik mau lepas, per tingkat bot (indeks 0: orang yang kursinya digantiin bot)
  const SUSAH = [1.7, 1.25, 1.7, 2.4, 3.4], PAKET = [1.3, 1.1, 1.3, 1.6, 2.2], MAKSBID = [3, 3, 3, 2, 2];
  const biaya = t => r5(T[t].p * .5);
  const bangunan = S => S.l.reduce((a, b) => a + b, 0);
  // Setelan mode Unlimited: setelah ronde AWET semua sewa naik LAJU tiap ronde, supaya pasti ada yang tumbang
  const AWET = 15, LAJU = .15, naik = S => S.max || S.r <= AWET ? 0 : (S.r - AWET) * LAJU;
  // Tambahan modal per urutan jalan. Di Unlimited jalan duluan lebih menguntungkan kalau pemainnya banyak, jadi angkanya ikut jumlah pemain (indeks = jumlah pemain).
  const SUSUL = { beronde: 100, unlimited: [0, 0, 100, 150, 250, 250, 250] }, susul = S => S.max ? SUSUL.beronde : SUSUL.unlimited[S.pl.length];
  const sewa = (S, t, l = S.l[t]) => S.g[t] ? 0 : r5(sewaDasar(S, t, l) * (1 + naik(S)));
  const sewaDasar = (S, t, l) => T[t].k === 'simpul' ? 75 : T[t].k === 'utilitas' ? 30 + 15 * bangunan(S)
    : r5(T[t].p * MULT[l] * (!l && lengkap(S, t) ? 2 : 1) * (S.fs === t ? 2 : 1));
  const harta = (S, i) => S.pl[i].m + milik(S, i).reduce((a, t) => a + isi(S, t), 0);
  const bisaBangun = (S, t) => S.o[t] === S.t && S.bl < MAKS && S.l[t] < 3 && lengkap(S, t) && !T.some((x, j) => x.r === T[t].r && S.g[j]) && S.pl[S.t].m >= biaya(t);
  // Punya dua dari tiga kota: kota terakhir yang masih kosong bisa dibeli dari jauh seharga 1,5 kali
  const hargaIncar = t => r5(T[t].p * 1.5);
  const bisaIncar = (S, t) => !!T[t].r && S.o[t] < 0 && T.every((x, j) => x.r !== T[t].r || j === t || S.o[j] === S.t) && S.pl[S.t].m >= hargaIncar(t);
  const fmt = n => n >= 1000 ? 'Rp' + String(Math.round(n) / 1000).replace('.', ',') + ' M' : 'Rp' + Math.round(n) + ' jt';
  // lb = jumlah catatan milik giliran sekarang, supaya layar nggak nampilin kejadian giliran lama
  const log = (S, s) => { S.lg.push(s); S.lb = Math.min(7, (S.lb | 0) + 1); if (S.lg.length > 7) S.lg.shift(); };
  // Riwayat transaksi antarpemain dan lelang, ikut state jadi sama di semua HP
  const catat = (S, s, x) => { S.rw.push([S.r, s.slice(0, 150), Date.now(), ...(x ? [x] : [])]); if (S.rw.length > 16) S.rw.shift(); };
  // Transaksi dengan bank: [ID pemain, petak, jenis, jumlah, saldo sebelum, saldo sesudah]
  const catatBank = (S, i, t, jenis, n, s) => { const p = S.pl[i]; catat(S, s, [p.id, t, jenis, n, p.m - n, p.m]); };
  const hidup = S => S.pl.filter(p => !p.x).length;

  // Satu-satunya pintu perubahan saldo. S.tr mencatat [pemain, jumlah, alasan] buat ditampilkan apa adanya.
  const kas = (S, i, n, w) => { if (!n) return; S.pl[i].m += n; S.tr.push([i, n, w]); };
  function lepas(S, t) { S.o[t] = -1; S.l[t] = S.g[t] = 0; if (S.fs === t) S.fs = -1; }
  // Uang pemain yang lagi jalan kurang: tagihannya antre di S.ut dan dia dikasih kesempatan cari dana dulu
  function bayar(S, i, n, ke, w) {
    const P = S.pl[i];
    if (n > 0 && i === S.t && !P.x && (S.ut.length || P.m < n)) {
      if (!S.ut.length) { const s = `${P.n} krisis keuangan, kurang ${fmt(n - P.m)} buat ${w}`; log(S, s); catat(S, s); }
      S.ut.push([n, ke, w]); return;
    }
    tagih(S, i, n, ke, w);
  }
  function lunasi(S) {
    const P = S.pl[S.t];
    while (S.ut.length && P.m >= S.ut[0][0]) { const [n, ke, w] = S.ut.shift(); tagih(S, S.t, n, ke, w); catatBank(S, S.t, P.p, 'lunas', -n, `${P.n} lunasin ${w} ${fmt(n)}${ke >= 0 ? ' ke ' + S.pl[ke].n : ''}`); }
    if (!S.ut.length) { S.f = 'akhir'; bukaTawar(S); }
  }
  // Satu-satunya jalan keluar dari permainan. Bangunan dijual ke bank dulu, lalu uang, petak, dan kartu pindah ke kreditur.
  // Kreditur pemain: petak pindah beserta status gadainya. Kreditur bank: petak balik kosong, gadainya hapus, uangnya masuk kas.
  function bangkrut(S, i, n, ke, w) {
    const P = S.pl[i], L = milik(S, i), K = ke >= 0 && ke !== i && !S.pl[ke].x ? S.pl[ke] : null, l = L.filter(t => S.l[t]).map(t => [t, S.l[t]]), g = L.filter(t => S.g[t]), m = P.m, c = P.j;
    l.forEach(([t, x]) => bongkar(S, i, t, x));
    const u = P.m; kas(S, i, -u, w); if (K) { kas(S, ke, u, 'Aset ' + P.n); K.j += c; } else S.ks += u;
    L.forEach(t => { if (K) S.o[t] = ke; else lepas(S, t); });
    P.x = 1; P.j = P.k = 0; S.bk.push({ i, ke: K ? ke : -1, w, n, m, u, t: L, l, g, c, r: S.r, j: Date.now() });
    const tujuan = K ? K.n : 'bank';
    log(S, `${P.n} bangkrut, asetnya ke ${tujuan}`); catat(S, `${P.n} gagal bayar ${w} ${fmt(n)} dan bangkrut`);
    if (L.length || u) catat(S, `Aset ${P.n} ke ${tujuan}: ${sebut(L, u, K ? c : 0)}`);
  }
  function pinjam(S, i, t) { kas(S, i, gadai(t), 'Gadai ' + T[t].n); S.g[t] = 1; log(S, `${S.pl[i].n} gadaikan ${T[t].n} ${fmt(gadai(t))}`); catatBank(S, i, t, 'gadai', gadai(t), `${S.pl[i].n} gadaikan ${T[t].n}, dapat ${fmt(gadai(t))}`); }
  function bongkar(S, i, t, n) { const h = hasilBongkar(S, t, n); kas(S, i, h, 'Jual bangunan ' + T[t].n); S.l[t] -= n; log(S, `${S.pl[i].n} jual bangunan di ${T[t].n} ${fmt(h)}`); catatBank(S, i, t, 'bongkar', h, `${S.pl[i].n} jual bangunan di ${T[t].n}, dapat ${fmt(h)}`); }
  // Buat layar akhir. st di pemain: total sewa yang benar-benar diterima. S.sw: rinciannya per kota, kuncinya pemain x 36 + petak.
  // Rinciannya dibatasi 60 terbesar supaya pesan online nggak kegedean; totalnya tetap utuh di st.
  const PETAK = Object.fromEntries(T.map((x, t) => ['Sewa ' + x.n, t]));
  function catatSewa(S, n, ke, w) {
    const t = PETAK[w]; if (t === undefined) return; const k = ke * N + t; S.pl[ke].st = (S.pl[ke].st | 0) + n; S.sw[k] = (S.sw[k] | 0) + n;
    const L = Object.keys(S.sw); if (L.length > 60) delete S.sw[L.filter(x => +x !== k).sort((a, b) => S.sw[a] - S.sw[b])[0]];
  }
  // Kekayaan dipecah tiga; jumlahnya selalu sama dengan harta()
  function rincian(S, i) {
    const m = milik(S, i), uang = S.pl[i].m, kota = m.reduce((a, t) => a + T[t].p - (S.g[t] ? tebus(t) : 0), 0), total = harta(S, i);
    const L = Object.entries(S.sw || {}).filter(([k]) => Math.floor(k / N) === i).map(([k, n]) => [k % N, n]).sort((a, b) => b[1] - a[1]);
    return { uang, kota, bangunan: total - uang - kota, total, sewa: S.pl[i].st | 0, cuan: L[0] || null };
  }
  // Tagihan langsung. Pemain yang bukan gilirannya (iuran, kado) dicarikan dananya otomatis.
  function tagih(S, i, n, ke, w) {
    const P = S.pl[i];
    if (mampu(S, i) < n) return bangkrut(S, i, n, ke, w);
    // Dibayar otomatis: gadai dulu kalau cukup, baru jual
    const G = milik(S, i).filter(t => bisaGadai(S, t)).sort((x, y) => T[x].p - T[y].p);
    if (P.m < n && P.m + G.reduce((a, t) => a + gadai(t), 0) >= n) while (P.m < n) pinjam(S, i, G.shift());
    while (P.m < n) {
      const a = milik(S, i).sort((x, y) => nilai(x, S.l[x]) - nilai(y, S.l[y]))[0];
      if (a === undefined) break;
      lepasBank(S, i, a, 'terpaksa jual');
    }
    kas(S, i, -n, w);
    if (ke >= 0) { kas(S, ke, n, w); catatSewa(S, n, ke, w); } else S.ks += n;
  }
  function lepasBank(S, i, t, kata) { const P = S.pl[i], h = jual(S, t); kas(S, i, h, 'Jual ' + T[t].n); log(S, `${P.n} ${kata} ${T[t].n}`); catatBank(S, i, t, 'jual', h, `${P.n} ${kata} ${T[t].n} ke bank, dapat ${fmt(h)}`); lepas(S, t); }
  function pindah(S, i, ke, cara) {
    const P = S.pl[i], dari = P.p; P.p = ke; S.mv.push([i, dari, ke, cara]);
  }
  function jalan(S, i, n) {
    const P = S.pl[i], raw = P.p + n;
    if (raw >= N) { const gj = P.b === WNI ? GAJI * 2 : GAJI; kas(S, i, gj, 'Lewat Titik Nol'); log(S, `${P.n} lewat Titik Nol, dapat ${fmt(gj)}`); }
    pindah(S, i, (raw + N) % N, n < 0 ? 'mundur' : 'jalan'); mendarat(S, i);
  }
  function mendarat(S, i) {
    const P = S.pl[i], t = P.p, x = T[t]; S.f = 'akhir';
    if (x.p) {
      const o = S.o[t];
      if (o < 0) { if (P.m + danaGadai(S, i) >= x.p) S.f = 'beli'; else bukaLelang(S, t); }
      else if (o !== i && S.g[t]) log(S, `${x.n} lagi digadai, ${P.n} bebas sewa`);
      else if (o !== i) {
        const s = sewa(S, t); log(S, `${P.n} bayar sewa ${x.n} ${fmt(s)} ke ${S.pl[o].n}`); bayar(S, i, s, o, 'Sewa ' + x.n);
        if (!P.x && !S.ut.length) bukaTawar(S);
      }
      else if (x.k === 'simpul' && milik(S, i).filter(q => T[q].k === 'simpul').length > 1) S.f = 'loncat';
    } else if (x.k === 'macet') { P.k = 1; log(S, `${P.n} kejebak macet`); }
    else if (x.k === 'terbang') S.f = 'terbang';
    else if (x.k === 'festival') { if (milik(S, i).some(q => T[q].r)) S.f = 'festival'; else { kas(S, i, 80, 'Pasar Malam'); log(S, `${P.n} jualan di pasar malam, dapat ${fmt(80)}`); } }
    else if (x.k === 'oleh') { const n = Math.max(40, r5(P.m * .1)); log(S, `${P.n} borong oleh-oleh ${fmt(n)}`); bayar(S, i, n, -1, 'Oleh-oleh'); }
    else if (x.k === 'kabar' || x.k === 'gotong') {
      const D = x.k === 'kabar' ? KABAR : GOTONG, k = D[rnd(D.length)]; S.cd = k.t; S.cj = x.k === 'kabar' ? 0 : 1; const w = x.n;
      if (k.ks) { log(S, `${P.n} ambil kas ${fmt(S.ks)}`); kas(S, i, S.ks, 'Isi kas'); S.ks = 0; }
      if (k.sm) S.pl.forEach((q, j) => { if (!q.x) bayar(S, j, k.sm, -1, 'Iuran'); });
      if (k.j) P.j++;
      if (k.mc) { P.k = 1; pindah(S, i, MACET, 'terbang'); log(S, `${P.n} kejebak macet`); }
      if (k.m > 0) kas(S, i, k.m, w);
      if (k.m < 0) bayar(S, i, -k.m, -1, w);
      if (k.e) S.pl.forEach((_, j) => { if (j !== i && !S.pl[j].x && !P.x) k.e > 0 ? bayar(S, j, k.e, i, w) : bayar(S, i, -k.e, j, w); });
      if (k.r) bayar(S, i, k.r * milik(S, i).reduce((a, q) => a + S.l[q], 0), -1, w);
      if (k.s) jalan(S, i, k.s);
      if (k.g !== undefined) jalan(S, i, (k.g - P.p + N) % N || N);
    }
  }
  // ---------- tawar-menawar aset lawan ----------
  const KAWAN = T.map((x, t) => x.r ? T.map((_, j) => j).filter(j => j !== t && T[j].r === x.r) : []);
  const genap = (S, i, t) => KAWAN[t].length > 0 && KAWAN[t].every(j => S.o[j] === i);
  // Harga bot mau ngelepas satu petak, sebelum acak. pas = pembeli jadi punya komplek lengkap.
  function hargaLepas(S, t, pas) {
    const o = S.o[t], b = S.pl[o].b, punya = KAWAN[t].filter(j => S.o[j] === o).length; let x = nilai(t, S.l[t]) * SUSAH[b];
    if (pas) x *= PAKET[b]; // tahu pembeli lagi ngincer komplek lengkap
    if (punya) x *= 1 + (punya === KAWAN[t].length ? .2 : .06) * (b || 2);
    return x;
  }
  const patokan = (S, t, ke) => r5(hargaLepas(S, t, genap(S, ke, t)) * (.93 + Math.random() * .14));
  function bukaTawar(S) {
    const i = S.t, t = S.pl[i].p, o = S.o[t];
    if (T[t].p && o >= 0 && o !== i && S.pl[i].m >= nilai(t, S.l[t])) { S.f = 'tawar'; S.tw = { n: 0, h: 0, c: 0, r: patokan(S, t, i) }; }
  }
  const sisaBid = S => S.tw ? MAKSBID[S.pl[S.o[S.pl[S.t].p]].b] - S.tw.n : 0;
  function jadi(S, h) {
    const P = S.pl[S.t], t = P.p, o = S.o[t], O = S.pl[o]; tukar(S, S.t, o, { t: [], u: h, c: 0, tt: [t], uu: 0, cc: 0 }, 'Beli ' + T[t].n, 'Jual ' + T[t].n); S.f = 'akhir'; S.tw = null; catat(S, `${P.n} beli ${T[t].n} dari ${O.n} ${fmt(h)}`); log(S, `${O.n} jual ${T[t].n} ke ${P.n} ${fmt(h)}`);
  }
  function ajukan(S, h) {
    const P = S.pl[S.t], t = P.p, O = S.pl[S.o[t]], w = S.tw; w.n++; w.h = h; w.c = 0; log(S, `${P.n} nawar ${T[t].n} ${fmt(h)}`);
    if (!O.b) { S.f = 'jawab'; return; }
    if (h >= w.r) return jadi(S, h);
    if (O.b >= 3 && h < w.r * .4) { w.r = r5(w.r * 1.12); log(S, `${O.n} tersinggung, harganya naik`); } // tawaran kelewat rendah
    else if (O.b < 3) w.r = r5(w.r * .96);
    w.c = Math.max(h + 5, r5(w.r * (1 + (.02 + .05 * O.b) * Math.random()))); log(S, `${O.n} minta ${fmt(w.c)}`);
  }

  // ---------- lelang ----------
  // S.ll: t petak, k nomor sesi, a harga awal, h tawaran tertinggi, i penawarnya (-1 belum ada), n banyaknya tawaran, m[i]=1 sudah mundur.
  // Harga awal = harga jual ke bank, jadi menang lelang lalu langsung jual nggak pernah untung.
  const NAIKLELANG = 5;
  const minLelang = S => S.ll.i < 0 ? S.ll.a : S.ll.h + NAIKLELANG;
  const bisaLelang = (S, i) => S.f === 'lelang' && Number.isInteger(i) && !!S.pl[i] && !S.pl[i].x && !S.ll.m[i] && i !== S.ll.i && S.pl[i].m >= minLelang(S);
  function bukaLelang(S, t) {
    S.f = 'lelang'; S.ll = { t, k: S.v, a: r5(T[t].p * .6), h: 0, i: -1, n: 0, m: S.pl.map(p => p.x ? 1 : 0) };
    log(S, `Lelang ${T[t].n} dibuka dari ${fmt(S.ll.a)}`); cekLelang(S);
  }
  // Tutup begitu nggak ada lagi yang bisa menawar lebih tinggi
  function cekLelang(S) { if (!S.pl.some((_, i) => bisaLelang(S, i))) tutupLelang(S); }
  function tutupLelang(S) {
    const { t, h, i } = S.ll; S.f = 'akhir'; S.ll = null;
    if (i < 0) return log(S, `Lelang ${T[t].n} sepi, nggak ada pemilik baru`);
    kas(S, i, -h, 'Lelang ' + T[t].n); S.o[t] = i; log(S, `${S.pl[i].n} menang lelang ${T[t].n} ${fmt(h)}`); catat(S, `${S.pl[i].n} menang lelang ${T[t].n} ${fmt(h)}`);
  }
  // Batas harga bot, tetap selama satu sesi supaya nggak berubah pikiran tiap ditanya
  function batasLelang(S, i) {
    const t = S.ll.t, b = S.pl[i].b || 2, acak = (t * 31 + i * 17 + S.ll.k * 7) % 10 / 10, lawan = KAWAN[t].length && S.o[KAWAN[t][0]];
    let v = T[t].p * ([0, .55, .7, .82, .88][b] + .3 * acak);
    if (genap(S, i, t)) v *= [0, 1.15, 1.5, 1.8, 2][b];
    else if (b > 2 && lawan >= 0 && lawan !== i && KAWAN[t].every(j => S.o[j] === lawan)) v *= 1.35;
    return Math.min(S.pl[i].m - [0, 0, 80, 50, 40][b], r5(v));
  }
  // Langkah bot berikutnya: [aksi, nominal, pemain]. ikut(i) menyaring siapa yang dijalankan; null kalau semua bot sudah diam.
  function botLelang(S, ikut = () => true) {
    const a = S.pl.map((_, i) => i).filter(i => ikut(i) && bisaLelang(S, i)); if (!a.length) return null;
    const lo = minLelang(S), mau = a.filter(i => batasLelang(S, i) >= lo); if (!mau.length) return ['mundur', undefined, a[0]];
    const i = mau[rnd(mau.length)]; return ['tawarlelang', Math.min(batasLelang(S, i), Math.max(lo, S.ll.i < 0 ? lo : r5(S.ll.h + T[S.ll.t].p * .08))), i];
  }

  // ---------- tukar aset antarpemain ----------
  // S.dg: a pengajak, b yang diajak, g yang harus menjawab, n nomor tawaran, k nomor sesi, f0 fase asal.
  // Isi paket dari sudut a: t/u/c = petak, uang, kartu jalan tikus dari a; tt/uu/cc = dari b.
  const MAKSAJAK = 3, MAKSNEGO = 4;
  const bunga = (S, t) => S.g[t] ? r5(T[t].p * ATURAN.gadai * ATURAN.pindah) : 0; // petak tergadai pindah beserta gadainya, penerima bayar bunga
  const taksir = (S, x) => x.t.reduce((a, t) => a + isi(S, t), 0) + x.u + x.c * TOL;
  // Rapikan paket dari luar; null kalau bentuknya ngawur atau ada petak dobel
  function rapikan(q) {
    if (!q || typeof q !== 'object') return null;
    const L = x => Array.isArray(x) && x.length <= N && x.every(t => Number.isInteger(t) && t >= 0 && t < N) && new Set(x).size === x.length ? x.slice().sort((a, b) => a - b) : null, B = x => Number.isInteger(x) && x >= 0 && x <= 1e6 ? x : null;
    const p = { t: L(q.t), u: B(q.u), c: B(q.c), tt: L(q.tt), uu: B(q.uu), cc: B(q.cc) };
    return Object.values(p).includes(null) ? null : p;
  }
  const samaTukar = (x, y) => ['t', 'u', 'c', 'tt', 'uu', 'cc'].every(k => String(x[k]) === String(y[k]));
  // Alasan paket nggak sah, atau '' kalau boleh. Dipakai layar, waktu diajukan, dan dicek ulang tepat sebelum dieksekusi.
  function cekTukar(S, a, b, mentah) {
    const q = rapikan(mentah), A = S.pl[a], B = S.pl[b]; if (!q) return 'Isi tawarannya nggak valid.';
    if (!A || !B || a === b || A.x || B.x) return 'Pemainnya nggak bisa diajak tukar.';
    if (!q.t.every(t => S.o[t] === a) || !q.tt.every(t => S.o[t] === b)) return 'Ada properti yang bukan miliknya.';
    if (q.u > A.m || q.uu > B.m) return `Uang ${(q.u > A.m ? A : B).n} nggak cukup.`;
    if (q.c > A.j || q.cc > B.j) return 'Kartu jalan tikusnya nggak cukup.';
    if (!q.t.length && !q.u && !q.c) return 'Isi dulu yang mau dikasih.';
    if (!q.tt.length && !q.uu && !q.cc) return 'Isi dulu yang mau diminta.';
    if (!q.t.length && !q.tt.length && !q.c && !q.cc) return 'Harus ada properti atau kartu yang ditukar.';
    const akhir = (i, p, k, lp, ms) => [p.m - k[0] + k[1] - ms.reduce((x, t) => x + bunga(S, t), 0), milik(S, i).length - lp.length + ms.length];
    for (const [p, [m, n]] of [[A, akhir(a, A, [q.u, q.uu], q.t, q.tt)], [B, akhir(b, B, [q.uu, q.u], q.tt, q.t)]]) {
      if (m < 0) return `Uang ${p.n} nggak cukup buat bunga gadai.`;
      if (m === 0 && n === 0) return `${p.n} bakal kehabisan uang dan aset.`;
    }
    // Lagi punya utang: tukarannya nggak boleh bikin dia makin jauh dari lunas (misalnya nitip aset ke temen)
    if (S.ut.length && (a === S.t || b === S.t)) {
      const i = S.t, Z = { ...setelah(S, a, b, q), pl: S.pl.map((p, j) => j === i ? { ...p, m: (i === a ? akhir(a, A, [q.u, q.uu], q.t, q.tt) : akhir(b, B, [q.uu, q.u], q.tt, q.t))[0] } : p) };
      if (mampu(Z, i) < Math.min(totalUtang(S), mampu(S, i))) return `Tukaran ini bikin ${S.pl[i].n} makin susah bayar utang.`;
    }
    return '';
  }
  // Satu-satunya pintu perpindahan aset antarpemain. Semua berubah dalam satu aksi.
  function tukar(S, a, b, q, wa, wb) {
    kas(S, a, -q.u, wa); kas(S, b, q.u, wb); kas(S, b, -q.uu, wb); kas(S, a, q.uu, wa);
    S.pl[a].j += q.cc - q.c; S.pl[b].j += q.c - q.cc;
    q.t.forEach(t => { S.o[t] = b; kas(S, b, -bunga(S, t), 'Bunga gadai ' + T[t].n); });
    q.tt.forEach(t => { S.o[t] = a; kas(S, a, -bunga(S, t), 'Bunga gadai ' + T[t].n); });
  }
  const setelah = (S, a, b, q) => ({ ...S, o: S.o.map((o, t) => q.t.includes(t) ? b : q.tt.includes(t) ? a : o) });
  const dampakTukar = (S, a, b, q) => { const Z = setelah(S, a, b, q), L = []; [...q.t, ...q.tt].forEach(t => { if (T[t].r && lengkap(Z, t) && !L.some(x => x[1] === T[t].r)) L.push([Z.o[t], T[t].r]); }); return L; };
  const bisaAjak = (S, b) => ['kocok', 'akhir', 'utang'].includes(S.f) && S.dj < MAKSAJAK && b !== S.t && !!S.pl[b] && !S.pl[b].x && !S.pl[S.t].x && [S.t, b].some(i => S.pl[i].j || S.o.includes(i));
  const sebut = (t, u, c) => [...t.map(q => T[q].n), ...(u ? [fmt(u)] : []), ...(c ? [c + ' kartu jalan tikus'] : [])].join(', ');
  // S.tl: ronde terakhir ajakan pemain a nggak jadi sama b, kuncinya a x 6 + b. Bot nggak ngajak orang yang sama lagi selama JEDA ronde.
  const JEDA = 3, barusanTolak = (S, a, b) => S.r - ((S.tl || {})[a * 6 + b] ?? -99) < JEDA;
  function ingatTolak(S, a, b) { S.tl = Object.fromEntries(Object.entries(S.tl || {}).filter(([, r]) => S.r - r < JEDA)); S.tl[a * 6 + b] = S.r; }
  function tutupTukar(S, s) {
    const d = S.dg, A = S.pl[d.a].n, B = S.pl[d.b].n, q = { a: d.a, b: d.b, t: d.t, u: d.u, c: d.c, tt: d.tt, uu: d.uu, cc: d.cc };
    S.dg = null; S.f = d.f0; S.hs = { k: d.k, s, ...q };
    if (s === 'terima') { tukar(S, d.a, d.b, q, 'Tukar dengan ' + B, 'Tukar dengan ' + A); log(S, `${A} dan ${B} tukar aset`); catat(S, `${A} kasih ${sebut(d.t, d.u, d.c)} ke ${B}, dapat ${sebut(d.tt, d.uu, d.cc)}`); }
    else { const k = { tolak: 'ditolak', habis: 'kedaluwarsa', batal: 'dibatalin' }[s]; log(S, `Tukar aset ${A} dan ${B} ${k}`); catat(S, `Tukar aset ${A} dan ${B} ${k}`); ingatTolak(S, d.a, d.b); }
    if (S.f === 'utang') lunasi(S);
  }
  const SETARA = .9;
  // Untung bersih paket buat bot i. Komplek, sisa ronde, kondisi kas, dan posisi lawan ikut dihitung, bukan cuma harga.
  function untungTukar(S, i, q) {
    const d = S.dg, lain = i === d.a ? d.b : d.a, b = S.pl[i].b || 2, P = S.pl[i], Z = setelah(S, d.a, d.b, q);
    const [masuk, um, km, keluar, uk, kk] = i === d.b ? [q.t, q.u, q.c, q.tt, q.uu, q.cc] : [q.tt, q.uu, q.cc, q.t, q.u, q.c];
    const Lp = { ...S, pl: S.pl.map((p, j) => j === i ? { ...p, b } : p) }, lama = sisaRonde(S) > 2;
    const teratas = b > 2 && S.pl.every((p, j) => p.x || harta(S, lain) >= harta(S, j));
    // Kalau dia sendiri jadi punya komplek baru, petak yang dilepas dihargai setara, bukan harga jual mahal. Komplek yang sudah jadi tetap mahal.
    const jadi = lama && masuk.some(t => T[t].r && lengkap(Z, t)), lepasin = t => jadi && !lengkap(S, t) ? nilai(t, S.l[t]) * RELA[b] * SETARA : hargaLepas(Lp, t, lengkap(Z, t));
    const biaya = keluar.reduce((a, t) => a + lepasin(t) * isi(S, t) / nilai(t, S.l[t]), 0) * (teratas ? 1.12 : 1);
    const dapat = masuk.reduce((a, t) => {
      const teman = KAWAN[t].filter(j => Z.o[j] === i).length, k = lengkap(Z, t) ? lama ? RELA[b] : 1.1 : teman && b > 1 ? 1.05 : [0, 1, .85, .8, .75][b];
      return a + Math.max(0, nilai(t, S.l[t]) * k - (S.g[t] ? tebus(t) + bunga(S, t) : 0));
    }, 0);
    const aman = b === 1 ? 0 : Math.min(400, 40 + ancaman(Z, i) * 1.5), akhir = P.m + um - uk, seret = uk > um && akhir < aman ? (aman - akhir) * 2 : 0;
    return [dapat + um * (P.m < aman ? 1.15 : 1) + km * 35 - biaya - uk - kk * 35 - seret, biaya + uk];
  }
  // Jawaban bot: terima, tolak, atau tawar balik (minta tambah uang, atau satu petak kalau uang lawan kurang)
  function botTukar(S) {
    const d = S.dg, i = d.g, b = S.pl[i].b || 2, lain = i === d.a ? d.b : d.a, [u, modal] = untungTukar(S, i, d), tolak = ['tolaktukar', d.n, i];
    if (u >= 0) return cekTukar(S, d.a, d.b, d) ? tolak : ['terima', d.n, i];
    if (d.n >= MAKSNEGO || -u > modal * [0, .9, .8, .7, .6][b]) return tolak; // kejauhan
    const q = rapikan(d), [ku, dia] = i === d.a ? ['u', 'uu'] : ['uu', 'u'], petak = i === d.a ? 'tt' : 't', sah = x => !cekTukar(S, d.a, d.b, x) && !samaTukar(d, x) && untungTukar(S, i, x)[0] >= 0;
    for (const k of [1 + [0, .03, .06, .1, .14][b], 1.3]) {
      const x = { ...q }; let minta = Math.ceil(-u * k / 5) * 5; const p = Math.min(x[ku], minta); x[ku] -= p; x[dia] += minta - p; if (sah(x)) return ['balik', { ...x, n: d.n }, i];
    }
    const L = milik(S, lain).filter(t => !q[petak].includes(t)).map(t => ({ ...q, [petak]: [...q[petak], t] })).filter(sah);
    return L.length ? ['balik', { ...rapikan(puncak(L, x => -untungTukar(S, i, x)[0])), n: d.n }, i] : tolak;
  }
  // Ajakan tukar dari bot: cuma kalau bikin kompleknya lengkap dan dua-duanya untung menurut untungTukar. null kalau nggak ada.
  // Sekali per giliran, di ujung giliran. Sengaja di luar otakJago, karena simulasi wni() memutar otakJago ribuan kali.
  function ajakan(S) {
    const i = S.t, P = S.pl[i]; if (S.f !== 'akhir' || P.b < 2 || S.dj || kembar(S)) return null;
    const L = [];
    for (const r of Object.keys(REG)) {
      const tt = T.map((_, t) => t).filter(t => T[t].r === r && S.o[t] !== i), b = tt.length ? S.o[tt[0]] : -1;
      if (!tt.length || tt.length > 2 || b < 0 || tt.some(t => S.o[t] !== b) || !bisaAjak(S, b) || barusanTolak(S, i, b)) continue;
      const punya = milik(S, i).filter(t => T[t].r !== r && !lengkap(S, t)), kurang = Object.keys(REG).map(q => T.map((_, t) => t).filter(t => T[t].r === q && S.o[t] !== b)).filter(a => a.length === 2 && a.every(t => punya.includes(t)));
      for (const t of [[], ...punya.map(t => [t]), ...kurang]) {
        const Q = { ...S, dg: { a: i, b } }, untung = (j, q) => untungTukar(Q, j, q)[0], q = { t, u: 0, c: 0, tt, uu: 0, cc: 0 }, ku = untung(i, q), dia = untung(b, q);
        if (dia <= 0) q.u = Math.ceil((5 - dia) / 5) * 5; else if (ku <= 0) q.uu = Math.ceil((5 - ku) / 5) * 5; // yang kurang ditutup uang
        const u = untung(i, q); if (u > 0 && untung(b, q) > 0 && !cekTukar(S, i, b, q)) L.push([u, { b, ...q }]);
      }
    }
    return L.length ? ['ajak', puncak(L, x => x[0])[1]] : null;
  }
  // Siapa yang harus gerak sekarang. Waktu ditawar, giliran jawab ada di pemilik aset.
  const pelaku = S => S.f === 'dagang' ? S.dg.g : S.f === 'jawab' ? S.o[S.pl[S.t].p] : S.t;

  // max 0 = tanpa batas ronde: tamat begitu ada satu pemain yang uang dan asetnya habis
  const sisaRonde = S => S.max ? S.max - S.r : 99;
  function tumbang(S) {
    if (S.max || S.ut.length || S.f === 'lobi' || S.f === 'lelang') return false;
    S.pl.forEach((p, i) => { if (!p.x && p.m <= 0 && !milik(S, i).length) bangkrut(S, i, 0, -1, 'Uang dan aset habis'); });
    return S.pl.some(p => p.x);
  }
  function selesai(S) { S.f = 'tamat'; log(S, 'Permainan selesai'); }
  function lanjut(S) {
    if (hidup(S) <= 1) return selesai(S);
    const P = S.pl[S.t]; S.bl = S.dj = 0;
    if (!P.x && !P.k && S.d[0] && S.d[0] === S.d[1] && S.dd < 2) { S.dd++; S.f = 'kocok'; S.d = [0, 0]; log(S, `${P.n} dadu kembar, jalan lagi`); return; }
    S.dd = 0; S.d = [0, 0];
    const r0 = S.r; do { S.t++; if (S.t >= S.pl.length) { S.t = 0; S.r++; } } while (S.pl[S.t].x);
    if (!S.max && S.r === AWET + 1 && S.r > r0) log(S, `Sewa mulai naik ${Math.round(LAJU * 100)}% tiap ronde`);
    if (S.max && S.r > S.max) { S.r = S.max; return selesai(S); }
    S.f = S.pl[S.t].k ? 'macet' : 'kocok';
  }
  // Balikin state baru, atau null kalau aksinya nggak sah.
  const salin = S => ({ ...S, pl: S.pl.map(p => ({ ...p })), o: S.o.slice(), l: S.l.slice(), g: S.g.slice(), d: S.d.slice(), ut: S.ut.map(u => u.slice()), bk: (S.bk || []).slice(), tw: S.tw && { ...S.tw }, ll: S.ll && { ...S.ll, m: S.ll.m.slice() }, rw: S.rw.slice(), sw: { ...S.sw }, tl: { ...S.tl }, mv: [], tr: [], dk: [], lg: S.lg.slice() });
  // Pemain online yang kelamaan mikir ditandai diam dan dimainin bot sampai dia balik. dm = versi waktu ditandai, 0 = aktif.
  function tandai(S, a, i) {
    const P = S.pl[i], diam = a === 'diam'; if (!P || P.b || P.x || !P.dm !== diam || S.f === 'lobi' || S.f === 'tamat') return null;
    const n = salin(S); n.v++; n.cd = ''; n.pl[i].dm = diam ? n.v : 0; if (!diam && pelaku(S) === i) n.kp = n.v;
    log(n, diam ? `${P.n} diam, dimainin bot dulu` : `${P.n} balik main`); return n;
  }
  // kp = versi waktu keputusan terakhir diambil, jadi patokan hitung mundur. Tanda diam dan balik nggak dihitung keputusan.
  const aksi = (S, a, arg, oleh) => {
    if (a === 'diam' || a === 'hadir') return tandai(S, a, arg);
    const n = laku(salin(S), a, arg, oleh); if (!n || n.f === 'tamat') return n;
    n.kp = n.v; if (n.pl[oleh]) n.pl[oleh].dm = 0;
    if (a === 'mulai') n.lb = 0; else if (n.t !== S.t) n.lb = Math.max(0, n.lb - (S.lb | 0)); // ganti giliran: sisakan catatan dari aksi ini saja
    return n;
  };
  function laku(S, a, arg, oleh) { // mengubah S langsung, dipakai juga oleh simulasi bot
    const i = S.t, P = S.pl[i]; S.mv = []; S.tr = []; S.dk = []; S.cd = '';
    const t = Number.isInteger(arg) && arg >= 0 && arg < N ? arg : -1, sini = P && P.p, uang = Number.isInteger(arg) && arg > 0 && arg <= 1e6 ? arg : 0;
    if (a === 'mulai' && S.f === 'lobi' && S.pl.length > 1) { S.f = 'kocok'; S.pl.forEach((q, j) => q.m += j * susul(S) + BEKAL[q.b]); log(S, 'Permainan dimulai'); }
    else if (a === 'kocok' && S.f === 'kocok') { S.d = [1 + rnd(6), 1 + rnd(6)]; S.dk = S.d.slice(); jalan(S, i, S.d[0] + S.d[1]); }
    else if (a === 'tol' && S.f === 'macet' && P.m >= TOL) { kas(S, i, -TOL, 'Tol'); S.ks += TOL; P.k = 0; S.f = 'kocok'; log(S, `${P.n} lewat tol`); }
    else if (a === 'tikus' && S.f === 'macet' && P.j > 0) { P.j--; P.k = 0; S.f = 'kocok'; log(S, `${P.n} lolos lewat jalan tikus`); }
    else if (a === 'loncat' && S.f === 'loncat' && t >= 0 && t !== sini && S.o[t] === i && T[t].k === 'simpul') { pindah(S, i, t, 'terbang'); S.f = 'akhir'; log(S, `${P.n} loncat ke ${T[t].n}`); }
    else if (a === 'tunggu' && S.f === 'macet') { P.k = 0; log(S, `${P.n} nunggu macet reda`); S.d = [0, 0]; lanjut(S); }
    else if (a === 'beli' && S.f === 'beli' && P.m >= T[sini].p) { kas(S, i, -T[sini].p, 'Beli ' + T[sini].n); S.o[sini] = i; S.f = 'akhir'; log(S, `${P.n} beli ${T[sini].n}`); }
    else if (a === 'tawar' && S.f === 'tawar' && sisaBid(S) > 0 && uang && uang <= P.m) ajukan(S, uang);
    else if (a === 'setuju' && S.f === 'tawar' && S.tw.c > 0 && P.m >= S.tw.c) jadi(S, S.tw.c);
    else if (a === 'setuju' && S.f === 'jawab') jadi(S, S.tw.h);
    else if (a === 'balas' && S.f === 'jawab' && uang > S.tw.h) { S.tw.c = uang; S.f = 'tawar'; log(S, `${S.pl[S.o[sini]].n} minta ${fmt(uang)}`); }
    else if (a === 'tolak' && S.f === 'jawab') { log(S, `${S.pl[S.o[sini]].n} nolak tawaran ${P.n}`); S.f = 'akhir'; }
    else if (a === 'lewat' && S.f === 'beli') { log(S, `${P.n} nggak beli ${T[sini].n}`); bukaLelang(S, sini); }
    else if (a === 'tawarlelang' && bisaLelang(S, oleh) && uang >= minLelang(S) && uang <= S.pl[oleh].m) { S.ll.h = uang; S.ll.i = oleh; S.ll.n++; log(S, `${S.pl[oleh].n} nawar ${fmt(uang)}`); cekLelang(S); }
    else if (a === 'mundur' && bisaLelang(S, oleh)) { S.ll.m[oleh] = 1; log(S, `${S.pl[oleh].n} mundur dari lelang`); cekLelang(S); }
    else if (a === 'tutuplelang' && S.f === 'lelang') tutupLelang(S);
    else if (a === 'lewat' && ['tawar', 'festival', 'terbang', 'loncat'].includes(S.f)) S.f = 'akhir';
    else if (a === 'terbang' && S.f === 'terbang' && t >= 0 && T[t].k === 'kota') { log(S, `${P.n} terbang ke ${T[t].n}`); pindah(S, i, t, 'terbang'); mendarat(S, i); }
    else if (a === 'festival' && S.f === 'festival' && t >= 0 && S.o[t] === i && T[t].r) { S.fs = t; S.f = 'akhir'; log(S, `Pasar malam digelar di ${T[t].n}, sewa dobel`); }
    else if (a === 'bangun' && ['kocok', 'akhir'].includes(S.f) && t >= 0 && bisaBangun(S, t)) { kas(S, i, -biaya(t), 'Bangun di ' + T[t].n); S.l[t]++; S.bl++; log(S, `${P.n} bangun ${LV[S.l[t]]} di ${T[t].n}`); }
    else if (a === 'incar' && ['kocok', 'akhir'].includes(S.f) && t >= 0 && bisaIncar(S, t)) { kas(S, i, -hargaIncar(t), 'Beli ' + T[t].n); S.o[t] = i; log(S, `${P.n} beli ${T[t].n}, komplek ${REG[T[t].r].n} lengkap`); }
    else if (a === 'jual' && ['kocok', 'akhir', 'utang'].includes(S.f) && t >= 0 && S.o[t] === i) { lepasBank(S, i, t, 'jual'); if (S.f === 'utang') lunasi(S); }
    // Cuma sah kalau semua aset dijual pun nggak nutup. Krediturnya tagihan pertama yang belum kebayar.
    else if (a === 'pailit' && S.f === 'utang' && !bisaSelamat(S)) { const [, ke, w] = S.ut[0], n = totalUtang(S); S.ut = []; S.f = 'akhir'; bangkrut(S, i, n, ke, w); }
    else if (a === 'gadai' && CAIR.includes(S.f) && t >= 0 && S.o[t] === i && bolehGadai(S, t)) { pinjam(S, i, t); if (S.f === 'utang') lunasi(S); }
    else if (a === 'bongkar' && CAIR.includes(S.f) && t >= 0 && S.o[t] === i && S.l[t] > 0) { bongkar(S, i, t, 1); if (S.f === 'utang') lunasi(S); }
    else if (a === 'bongkarsemua' && CAIR.includes(S.f) && t >= 0 && sekomplek(t).some(q => S.o[q] === i && S.l[q])) { sekomplek(t).forEach(q => { if (S.o[q] === i && S.l[q]) bongkar(S, i, q, S.l[q]); }); if (S.f === 'utang') lunasi(S); }
    else if (a === 'tebus' && ['kocok', 'macet', 'beli', 'akhir'].includes(S.f) && t >= 0 && S.o[t] === i && S.g[t] && P.m >= tebus(t)) { kas(S, i, -tebus(t), 'Tebus ' + T[t].n); S.g[t] = 0; log(S, `${P.n} tebus ${T[t].n} ${fmt(tebus(t))}`); catatBank(S, i, t, 'tebus', -tebus(t), `${P.n} tebus ${T[t].n}, bayar ${fmt(tebus(t))}`); }
    else if (a === 'ajak' && arg && Number.isInteger(arg.b) && bisaAjak(S, arg.b) && !cekTukar(S, i, arg.b, arg)) { S.dj++; S.hs = null; S.dg = { k: S.v, a: i, b: arg.b, g: arg.b, n: 1, f0: S.f, ...rapikan(arg) }; S.f = 'dagang'; log(S, `${P.n} ngajak ${S.pl[arg.b].n} tukar aset`); }
    // Jawaban wajib menyebut nomor tawaran (n), jadi jawaban buat tawaran yang sudah berubah ditolak
    else if (a === 'terima' && S.f === 'dagang' && oleh === S.dg.g && arg === S.dg.n && !cekTukar(S, S.dg.a, S.dg.b, S.dg)) tutupTukar(S, 'terima');
    else if (a === 'tolaktukar' && S.f === 'dagang' && oleh === S.dg.g && arg === S.dg.n) tutupTukar(S, 'tolak');
    else if (a === 'bataltukar' && S.f === 'dagang' && oleh === (S.dg.g === S.dg.a ? S.dg.b : S.dg.a) && arg === S.dg.n) tutupTukar(S, 'batal');
    else if (a === 'balik' && S.f === 'dagang' && oleh === S.dg.g && arg && arg.n === S.dg.n && S.dg.n < MAKSNEGO && !cekTukar(S, S.dg.a, S.dg.b, arg) && !samaTukar(S.dg, rapikan(arg))) { const d = S.dg; S.dg = { ...d, ...rapikan(arg), n: d.n + 1, g: d.g === d.a ? d.b : d.a }; log(S, `${S.pl[oleh].n} nawar balik`); }
    else if (a === 'habistukar' && S.f === 'dagang') tutupTukar(S, 'habis');
    else if (a === 'akhiri' && S.f === 'akhir') lanjut(S);
    else return null;
    if (S.ut.length && S.f !== 'tamat' && S.f !== 'dagang') S.f = 'utang';
    if (S.f !== 'tawar' && S.f !== 'jawab') S.tw = null;
    if (S.f !== 'tamat' && tumbang(S)) { S.tw = S.ll = null; selesai(S); }
    if (S.f !== 'tamat' && S.f !== 'lobi' && (hidup(S) <= 1 || S.pl[S.t].x)) lanjut(S);
    S.v++; return S;
  }

  // ---------- otak bot ----------
  const TINGKAT = ['Easy', 'Medium', 'Hard', 'WNI'];
  const puncak = (a, f) => { let b, n = -Infinity; for (const x of a) { const v = f(x); if (v > n) { n = v; b = x; } } return b; };
  const KOTA = T.map((_, t) => t).filter(t => T[t].r);
  // Batas harga yang rela dibayar bot, sebagai kelipatan nilai aset
  const RELA = [0, 1.3, 1.8, 2, 2.3];
  // Seberapa berat bot ngelepas pendapatan petak: nilai, sewa, komplek, dan peluang ngelengkapin
  const sayang = (S, i, t) => nilai(t, S.l[t]) + sewa(S, t) * 3 + (lengkap(S, t) ? 600 : 0) + KAWAN[t].filter(j => S.o[j] === i).length * 60;
  // Uang kurang buat kota terakhir di kompleknya: gadai petak lain yang paling nggak penting, asal cukup
  function gadaiDemiKomplek(S) {
    const i = S.t, P = S.pl[i], t = P.p; if (!genap(S, i, t) || sisaRonde(S) <= 2) return null;
    const L = milik(S, i).filter(q => bisaGadai(S, q) && T[q].r !== T[t].r && !lengkap(S, q)); // komplek yang sudah jadi nggak disentuh
    return P.m + L.reduce((a, q) => a + gadai(q), 0) >= T[t].p ? ['gadai', puncak(L, q => -sayang(S, i, q))] : null;
  }
  function umum(S) { // keputusan yang bentuknya sama di semua tingkat
    if (S.f === 'lelang') return botLelang(S) || ['tutuplelang'];
    if (S.f === 'dagang') return botTukar(S);
    if (S.f === 'beli' && S.pl[S.t].m < T[S.pl[S.t].p].p) return S.pl[S.t].b >= 3 && gadaiDemiKomplek(S) || ['lewat'];
    if (S.f === 'jawab') return S.tw.h >= S.tw.r ? ['setuju'] : ['tolak'];
    const i = S.t, P = S.pl[i], b = P.b || 2;
    if (S.f === 'utang') {
      if (!bisaSelamat(S)) return ['pailit'];
      const a = milik(S, i), kurang = S.ut[0][0] - P.m, gd = a.filter(t => bolehGadai(S, t)); if (b === 1) return gd.length && Math.random() < .6 ? ['gadai', gd[rnd(gd.length)]] : ['jual', a[rnd(a.length)]];
      if (gd.reduce((x, t) => x + gadai(t), 0) >= kurang) { const pas = gd.filter(t => gadai(t) >= kurang); return ['gadai', puncak(pas.length ? pas : gd, t => pas.length ? -sayang(S, i, t) : gadai(t))]; } // gadai nutup utang, nggak usah jual
      // Petak polos dijual duluan; kalau tinggal komplek berbangunan, lepas bangunannya dulu supaya kotanya selamat
      const polos = a.filter(t => !S.l[t] && !lengkap(S, t)), bang = a.filter(t => S.l[t]);
      if (!polos.length && bang.length) return ['bongkar', puncak(bang, t => hasilBongkar(S, t) / (1 + sewa(S, t) - sewa(S, t, S.l[t] - 1)))];
      const pilih = polos.length ? polos : a, cukup = pilih.filter(t => jual(S, t) >= kurang);
      return ['jual', puncak(cukup.length ? cukup : pilih, t => -sayang(S, i, t))];
    }
    if (S.f === 'tawar') {
      const t = P.p, w = S.tw, v = nilai(t, S.l[t]), pas = genap(S, i, t), mau = pas ? sisaRonde(S) > 2 || b < 3 : b < 3 && P.m > v * 2.5 && P.m > 500;
      const batas = mau ? Math.min(P.m - 40, r5(v * (pas ? RELA[b] : 1.15))) : 0;
      if (w.c && w.c <= batas) return ['setuju'];
      const h = r5(Math.min(batas, w.n ? w.h * 1.25 : v * (b === 1 ? 1.1 : 1.2)));
      return batas > 0 && sisaBid(S) > 0 && h > w.h ? ['tawar', h] : ['lewat'];
    }
  }

  // Tebus kalau uangnya lega; yang komplekan dan sewanya gede duluan
  function mauTebus(S, sisa) {
    const i = S.t, t = puncak(milik(S, i).filter(q => S.g[q] && S.pl[i].m - tebus(q) >= sisa), q => T[q].p + KAWAN[q].filter(j => S.o[j] === i).length * 200);
    return t !== undefined && sisaRonde(S) > 1 ? ['tebus', t] : null;
  }
  function mudah(S) { // asal main: sering lewatin kesempatan bagus
    const i = S.t, P = S.pl[i], r = Math.random();
    if (S.f === 'macet') return P.j ? ['tikus'] : ['tunggu'];
    if (S.f === 'kocok') return ['kocok'];
    if (S.f === 'beli') return r < .5 ? ['beli'] : ['lewat'];
    if (S.f === 'festival') { const a = milik(S, i).filter(t => T[t].r); return ['festival', a[rnd(a.length)]]; }
    if (S.f === 'terbang') return r < .5 ? ['lewat'] : ['terbang', KOTA[rnd(KOTA.length)]];
    if (S.f !== 'akhir') return ['lewat'];
    if (r < .5 && mauTebus(S, 200)) return mauTebus(S, 200);
    const b = milik(S, i).filter(t => bisaBangun(S, t)); return b.length && r < .3 ? ['bangun', b[rnd(b.length)]] : ['akhiri'];
  }
  function sedang(S) {
    const i = S.t, P = S.pl[i], t = P.p, kota = milik(S, i).filter(x => T[x].r);
    if (S.f === 'loncat') return ['lewat'];
    if (S.f === 'macet') return P.j ? ['tikus'] : P.m > 400 ? ['tol'] : ['tunggu'];
    if (S.f === 'kocok') return ['kocok'];
    if (S.f === 'beli') return P.m - T[t].p >= 80 ? ['beli'] : ['lewat'];
    if (S.f === 'festival') return ['festival', puncak(kota, x => sewa(S, x))];
    if (S.f === 'terbang') {
      const a = KOTA.filter(j => S.o[j] < 0 && T[j].p + 80 <= P.m), g = a.length ? puncak(a, x => T[x].p + (genap(S, i, x) ? 999 : 0)) : puncak(kota, x => T[x].p);
      return g === undefined ? ['lewat'] : ['terbang', g];
    }
    const tb = mauTebus(S, 200); if (tb) return tb;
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
    if (S.f === 'festival') return ['festival', puncak(kota, x => sewa(S, x) / (S.fs === x ? 2 : 1))];
    if (S.f === 'terbang') {
      const a = KOTA.filter(j => S.o[j] < 0 && T[j].p + 20 <= P.m), g = a.length ? puncak(a, bobot) : puncak(kota, x => T[x].p);
      return g === undefined ? ['lewat'] : ['terbang', g];
    }
    const tb = mauTebus(S, aman + 60); if (tb) return tb;
    const inc = puncak(KOTA.filter(q => bisaIncar(S, q) && P.m - hargaIncar(q) >= 20), q => T[q].p);
    if (inc !== undefined) return ['incar', inc];
    const sisa = sisaRonde(S), b = sisa < 1 ? undefined : puncak(kota.filter(x => bisaBangun(S, x) && P.m - biaya(x) >= aman), x => (sewa(S, x, S.l[x] + 1) - sewa(S, x)) / biaya(x) * 100 + T[x].p * .1);
    return b === undefined ? ['akhiri'] : ['bangun', b];
  }
  function pilihan(S) { // langkah sah yang layak dipikirin
    const i = S.t, P = S.pl[i], L = [['lewat']], usul = otakJago(S);
    if (S.f === 'utang') return !bisaSelamat(S) ? [['pailit']] : milik(S, i).sort((a, b) => nilai(a, S.l[a]) - nilai(b, S.l[b])).slice(0, 4).map(t => ['jual', t]).concat(milik(S, i).filter(t => bolehGadai(S, t)).slice(0, 4).map(t => ['gadai', t]), milik(S, i).filter(t => S.l[t]).slice(0, 3).map(t => ['bongkar', t]));
    if (S.f === 'tawar') {
      const v = nilai(P.p, S.l[P.p]); if (S.tw.c && S.tw.c <= P.m) L.push(['setuju']);
      if (sisaBid(S) > 0) [1.2, 1.7, 2.2].map(k => r5(v * k)).filter(h => h <= P.m && h > S.tw.h).forEach(h => L.push(['tawar', h]));
      return L;
    }
    if (S.f === 'kocok') return [['kocok']];
    if (S.f === 'macet') return P.j ? [['tikus'], ['tunggu']] : P.m >= TOL ? [['tol'], ['tunggu']] : [['tunggu']];
    if (S.f === 'beli') return P.m < T[P.p].p ? [['lewat'], ...(gadaiDemiKomplek(S) ? [gadaiDemiKomplek(S)] : [])] : [[S.f], ['lewat']];
    if (S.f === 'festival') return milik(S, i).filter(t => T[t].r).sort((a, b) => sewa(S, b) - sewa(S, a)).slice(0, 4).map(t => ['festival', t]);
    if (S.f === 'loncat') return L.concat(milik(S, i).filter(t => T[t].k === 'simpul' && t !== P.p).map(t => ['loncat', t]));
    if (S.f === 'terbang') {
      const a = KOTA.filter(t => S.o[t] === i || S.o[t] < 0 && T[t].p <= P.m || genap(S, i, t) && P.m > sewa(S, t) + nilai(t, S.l[t]) * 2);
      return L.concat(a.sort((x, y) => T[y].p + (genap(S, i, y) ? 900 : 0) - T[x].p - (genap(S, i, x) ? 900 : 0)).slice(0, 5).map(t => ['terbang', t]));
    }
    const b = milik(S, i).filter(t => bisaBangun(S, t)).sort((x, y) => T[y].p - T[x].p).slice(0, 4).map(t => ['bangun', t]);
    return [usul].concat([['akhiri']], KOTA.filter(q => bisaIncar(S, q)).map(q => ['incar', q]), b, milik(S, i).filter(q => S.g[q] && P.m >= tebus(q)).slice(0, 2).map(q => ['tebus', q])).filter((x, k, a) => a.findIndex(y => y[0] === x[0] && y[1] === x[1]) === k);
  }
  // Kekayaan plus potensi sewa sisa permainan, dipakai kalau simulasi berhenti sebelum tamat
  function prospek(S, i) {
    if (S.pl[i].x) return 0; let v = S.pl[i].m, sisa = Math.min(8, sisaRonde(S) + 1) * (hidup(S) - 1);
    for (let t = 0; t < N; t++) if (S.o[t] === i) v += isi(S, t) + sewa(S, t) * .19 * sisa;
    return v;
  }
  const otakJago = S => umum(S) || jago(S);
  function wni(S, waktu = 260, maks = 900) { // coba tiap langkah, mainkan sampai jauh ke depan, ambil yang hasilnya terbaik
    const L = pilihan(S); if (L.length < 2) return L[0];
    const i = S.t, jam = () => root.performance ? root.performance.now() : Date.now(), henti = jam() + waktu, skor = L.map(() => 0);
    const orang = S.pl.map((p, j) => p.b ? -1 : j).filter(j => j >= 0), sampai = S.r + 7; let n = 0;
    do {
      for (let c = 0; c < L.length; c++) {
        const Q = salin(S); if (!laku(Q, L[c][0], L[c][1])) { skor[c] = -1e9; continue; }
        for (let g = 0; g < 700 && Q.f !== 'tamat' && Q.r <= sampai && !Q.pl[i].x; g++) { const m = otakJago(Q); laku(Q, ...m); }
        const h = Q.pl.map((p, j) => p.x ? 0 : Q.f === 'tamat' ? harta(Q, j) : prospek(Q, j)), total = h.reduce((a, b) => a + b, 0) || 1;
        const lawan = Math.max(0, ...h.filter((_, j) => j !== i)), manusia = Math.max(0, ...orang.map(j => h[j]));
        skor[c] += h[i] / total + (h[i] > lawan ? .6 : 0) - (orang.length ? .5 * manusia / total + (manusia >= Math.max(...h) ? .5 : 0) : 0);
      }
      n++;
    } while (n < maks && jam() < henti);
    return L[skor.indexOf(Math.max(...skor))];
  }
  const OTAK = [sedang, mudah, sedang, jago, (S, ...x) => S.f === 'jawab' || S.f === 'lelang' || S.f === 'dagang' ? umum(S) : wni(S, ...x)].map((f, k) => (S, ...x) => k < 4 && umum(S) || f(S, ...x));
  const bot = S => ajakan(S) || OTAK[S.pl[pelaku(S)].b](S);
  // ---- fase giliran: satu-satunya sumber buat bar tahap, overlay, dan animasi ----
  const FASE = { ROLL: 0, MOVE: 1, RESOLVE: 2, END_TURN: 3 };
  const fase = S => S.f === 'kocok' || S.f === 'macet' ? FASE.ROLL : S.f === 'akhir' ? FASE.END_TURN : S.f === 'lobi' || S.f === 'tamat' ? -1 : FASE.RESOLVE;
  // Urutan adegan dari satu aksi. Tampilan cuma memutar daftar ini, nggak menebak sendiri.
  // Datanya sudah final sebelum adegan pertama diputar.
  function adegan(S) {
    const L = [];
    if (S.dk.length) L.push({ f: FASE.ROLL, j: 'dadu', d: S.dk, n: S.dk[0] + S.dk[1] });
    S.mv.forEach(([i, a, z, cara], k) => {
      if (k && S.cd) L.push({ f: FASE.RESOLVE, j: 'kartu' });
      if (cara === 'terbang') L.push({ f: FASE.RESOLVE, j: 'terbang', i, a, z });
      else { const m = cara === 'mundur'; L.push({ f: FASE.MOVE, j: 'jalan', i, a, z, m, n: !k && S.dk.length ? S.dk[0] + S.dk[1] : ((m ? a - z : z - a) + N) % N || N }); }
    });
    if (S.cd && S.mv.length < 2) L.push({ f: FASE.RESOLVE, j: 'kartu' });
    if (S.tr.length) L.push({ f: FASE.RESOLVE, j: 'transaksi' });
    return L;
  }
  // Aksi yang diambil sendiri kalau pemain memang nggak punya pilihan lain
  function otomatis(S) {
    const P = S.pl[S.t];
    if (S.f === 'akhir') return T.some((_, q) => bisaBangun(S, q) || bisaIncar(S, q)) ? null : 'akhiri';
    if (S.f === 'macet') return P.j || P.m >= TOL ? null : 'tunggu';
    if (S.f === 'tawar') return sisaBid(S) > 0 || S.tw.c && P.m >= S.tw.c ? null : 'lewat';
    return null;
  }
  const kembar = S => S.f === 'akhir' && !S.pl[S.t].x && !S.pl[S.t].k && !!S.d[0] && S.d[0] === S.d[1] && S.dd < 2;
  const berikut = S => { if (kembar(S)) return S.t; let i = S.t; do i = (i + 1) % S.pl.length; while (S.pl[i].x && i !== S.t); return i; };
  root.G = { FASE, fase, adegan, otomatis, kembar, berikut, REG, T, N, LV, GAJI, MODAL, SUSUL, susul, AWET, LAJU, BEKAL, TOL, MAKS, TINGKAT, mk, baru, aksi, bot, OTAK, wni, sewa, naik, harta, rincian, nilai, jual, gadai, tebus, bisaGadai, mampu, totalUtang, bisaSelamat, danaGadai, hasilBongkar, sekomplek, ATURAN, isi, bunga, taksir, cekTukar, samaTukar, dampakTukar, bisaAjak, ajakan, barusanTolak, JEDA, untungTukar, MAKSNEGO, MAKSAJAK, bolehGadai, biaya, bisaBangun, pelaku, minLelang, bisaLelang, botLelang, sisaBid, MAKSBID, bisaIncar, hargaIncar, bangunan, lengkap, milik, fmt };
})(typeof window === 'undefined' ? globalThis : window);
