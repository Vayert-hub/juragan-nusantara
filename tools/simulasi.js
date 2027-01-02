#!/usr/bin/env node
/* Simulasi bot lawan bot, buat ngecek keseimbangan aturan. Tanpa dependensi.

  node tools/simulasi.js --gim 2000 --ronde 15 --bot hard
  node tools/simulasi.js --gim 2000 --ronde 0 --bot hard        ronde 0 = Unlimited

  --gim N       jumlah gim (bawaan 2000)
  --ronde N     lama main, 0 = Unlimited (bawaan 15)
  --bot T       easy, medium, hard, wni, atau campuran per kursi: hard,medium,hard,easy (bawaan hard)
  --pemain N    2 sampai 6 (bawaan 4), nggak dipakai kalau --bot berisi daftar
  --benih N     angka awal dadu. Benih sama, hasil sama, kecuali WNI karena dia mikir pakai jam (bawaan 1)
  --mesin F     engine.js lain buat dibandingin (bawaan engine.js di akar repo)
  --json        keluarkan angka mentah
*/
const path = require('path'), arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
require(path.resolve(arg('mesin', path.join(__dirname, '..', 'engine.js'))));
const GIM = +arg('gim', 2000), RONDE = +arg('ronde', 15), NAMA = ['easy', 'medium', 'hard', 'wni'];
const daftar = arg('bot', 'hard').toLowerCase().split(','), KURSI = daftar.length > 1 ? daftar : Array(+arg('pemain', 4)).fill(daftar[0]), BOT = KURSI.map(x => NAMA.indexOf(x) + 1);
if (!(GIM > 0) || !(RONDE >= 0) || BOT.includes(0) || BOT.length < 2 || BOT.length > 6) { console.error('Setelannya salah. Contoh: node tools/simulasi.js --gim 2000 --ronde 15 --bot hard'); process.exit(1); }
const TENGAH = Math.ceil(RONDE / 2), BATAS = 200000;

// Dadu dan kartu engine pakai Math.random, jadi diganti dengan pengacak berbenih (mulberry32)
let benih = +arg('benih', 1) >>> 0;
Math.random = () => { benih = benih + 0x6D2B79F5 | 0; let t = Math.imul(benih ^ benih >>> 15, 1 | benih); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const unggul = S => S.pl.map((p, i) => [p.x ? -1 : G.harta(S, i), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1])[0][1];
function satuGim() {
  let S = G.baru('p0', RONDE); S.pl = BOT.map((b, i) => G.mk('p' + i, 'Bot ' + (i + 1), b, i)); S = G.aksi(S, 'mulai');
  const h = { komplek: 0, krisis: 0, jualbeli: 0, ajak: 0, tukar: 0, pemimpin: -1, langkah: 0 };
  while (S.f !== 'tamat') {
    if (++h.langkah > BATAS) throw Error('Gim nggak selesai setelah ' + BATAS + ' langkah, fase ' + S.f);
    const q = S.f === 'lelang' ? G.botLelang(S) || ['tutuplelang'] : G.bot(S), f = S.f, n = G.aksi(S, ...q);
    if (!n) throw Error('Langkah bot ditolak engine: ' + JSON.stringify([f, q]));
    if (q[0] === 'setuju') h.jualbeli++; if (q[0] === 'ajak') h.ajak++; if (q[0] === 'terima') h.tukar++;
    if (n.f === 'utang') h.krisis = 1;
    if (!h.komplek && n.o.some((o, t) => o >= 0 && G.T[t].r && G.lengkap(n, t))) h.komplek = 1;
    if (RONDE && h.pemimpin < 0 && n.r >= TENGAH && n.f !== 'tamat') h.pemimpin = unggul(n);
    S = n;
  }
  return { ...h, menang: unggul(S), ronde: S.r };
}

const mulai = Date.now(), H = Array.from({ length: GIM }, satuGim), persen = f => +(H.filter(f).length / GIM * 100).toFixed(1);
const R = H.map(h => h.ronde).sort((a, b) => a - b), di = p => R[Math.min(GIM - 1, Math.ceil(GIM * p) - 1)], jumlah = k => H.reduce((a, h) => a + h[k], 0);
const A = {
  gim: GIM, ronde: RONDE, bot: KURSI, komplek: persen(h => h.komplek), krisis: persen(h => h.krisis), jualbeli: persen(h => h.jualbeli), tukar: persen(h => h.tukar),
  ajakan: jumlah('ajak'), diterima: jumlah('tukar'), pemimpin: RONDE ? persen(h => h.pemimpin === h.menang) : null,
  median: di(.5), p90: di(.9), terpanjang: R[GIM - 1], menang: BOT.map((_, i) => H.filter(h => h.menang === i).length), detik: +((Date.now() - mulai) / 1000).toFixed(1)
};
if (process.argv.includes('--json')) console.log(JSON.stringify(A));
else console.log([
  `${GIM} gim, ${RONDE ? RONDE + ' ronde' : 'Unlimited'}, ${KURSI.join(', ')} (${A.detik} detik)`,
  `Komplek lengkap            ${A.komplek}% gim`, `Krisis keuangan            ${A.krisis}% gim`, `Jual beli antarpemain      ${A.jualbeli}% gim`,
  `Tukar aset                 ${A.tukar}% gim (${A.diterima} dari ${A.ajakan} ajakan diterima)`,
  RONDE ? `Pemimpin ronde ${TENGAH} menang    ${A.pemimpin}%` : `Lama main                  median ${A.median}, persentil 90 ${A.p90}, terpanjang ${A.terpanjang} ronde`,
  `Menang per kursi           ${A.menang.map(n => `${n} (${(n / GIM * 100).toFixed(1)}%)`).join(', ')}`
].join('\n'));
