// Service worker: gim lawan bot tetap jalan tanpa internet setelah kunjungan pertama.
// Halaman mengutamakan jaringan. Berkas .js dan .css diambil dari simpanan berdasarkan nama?v=sidik, dan isinya dicocokkan dengan sidiknya.
// Halaman baru disimpan paling akhir, setelah semua berkasnya lengkap. Jadi salinan offline selalu satu versi utuh.
// Nggak pernah memuat ulang halaman yang lagi dipakai main. Satu-satunya muat ulang terjadi waktu halaman baru dibuka dan berkas di server belum seragam.
const GUDANG = 'jn-berkas', HALAMAN = new URL('./', self.registration.scope).href, TUNGGU = 4000;
const FONT = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//, TIGA = /https:\/\/cdn\.jsdelivr\.net\/npm\/three@[^'"]+/;
let tahanSampai = 0; // selama ini halaman diambil dari simpanan, karena berkas di server lagi campur

const sidik = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 8);
const daftar = html => [...html.matchAll(/(?:src|href)="([\w-]+\.(?:js|css)\?v=([0-9a-f]{8}))"/g)].map(m => [new URL(m[1], HALAMAN).href, m[2]]);

// Ambil satu berkas dan pastikan isinya memang versi yang diminta. Percobaan kedua melewati simpanan HTTP browser.
async function ambil(url, v) {
  for (const cache of ['default', 'reload']) {
    const r = await fetch(url, { cache });
    if (r.ok && (await sidik(await r.clone().arrayBuffer())) === v) return r;
  }
  throw Error('campur');
}
async function luar(g, url) { // Three.js dan huruf dari situs lain
  const ada = await g.match(url); if (ada) return ada;
  const r = await fetch(url, { mode: 'cors', credentials: 'omit' }); if (r.ok) await g.put(url, r.clone());
  return r;
}
// Simpan satu versi utuh dari halaman yang baru diterima
async function siapkan(r) {
  const html = await r.clone().text(), L = daftar(html), g = await caches.open(GUDANG); if (!L.length) return;
  await Promise.all(L.map(async ([u, v]) => { if (!(await g.match(u))) await g.put(u, await ambil(u, v)); }));
  await g.put(HALAMAN, r);
  const iso = L.find(([u]) => u.includes('/iso.js')), tiga = iso && ((await (await g.match(iso[0])).text()).match(TIGA) || [])[0];
  for (const k of await g.keys()) if (k.url !== HALAMAN && k.url !== tiga && !FONT.test(k.url) && !L.some(([u]) => u === k.url)) await g.delete(k);
  // Pelengkap: kalau gagal, gimnya tetap jalan dengan tampilan 2D atau huruf bawaan, dan dicoba lagi di kunjungan berikutnya
  await Promise.allSettled([tiga && luar(g, tiga), ...(html.match(/https:\/\/fonts\.googleapis\.com\/[^"]+/g) || []).map(async u => {
    const css = await (await luar(g, u)).text(); // cuma potongan huruf latin yang dipakai
    await Promise.allSettled(css.split('@font-face').filter(x => x.includes('U+0000-00FF')).map(x => luar(g, x.match(/https:\/\/[^)'"]+/)[0])));
  })]);
}
async function halaman(jaring) {
  const ada = await (await caches.open(GUDANG)).match(HALAMAN);
  if (!ada) return jaring;
  if (Date.now() < tahanSampai) return ada;
  const r = await Promise.race([jaring.catch(() => null), new Promise(f => setTimeout(f, TUNGGU, null))]);
  return r && r.ok ? r : ada;
}
async function berkas(url, v, idKlien) {
  const g = await caches.open(GUDANG), ada = await g.match(url); if (ada) return ada;
  try { return await ambil(url, v); } catch (e) {
    if (e.message !== 'campur') throw e;
    const baru = Date.now() > tahanSampai, k = baru && (await g.match(HALAMAN)) && (await self.clients.get(idKlien));
    tahanSampai = Date.now() + 60000; if (k) k.navigate(k.url).catch(() => {}); // balik ke versi utuh terakhir
    return Response.error();
  }
}

self.addEventListener('install', e => e.waitUntil(fetch(HALAMAN, { cache: 'no-cache' }).then(r => { if (!r.ok) throw Error('halaman ' + r.status); return siapkan(r); }).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET') return;
  if (u.href.startsWith(HALAMAN)) {
    const sisa = u.href.slice(HALAMAN.length), v = (/^[\w-]+\.(?:js|css)\?v=([0-9a-f]{8})$/.exec(sisa) || [])[1];
    if (v) e.respondWith(berkas(u.href, v, e.clientId || e.resultingClientId));
    else if (q.mode === 'navigate' && /^(index\.html)?([?#]|$)/.test(sisa)) {
      const jaring = fetch(HALAMAN, { cache: 'no-cache' }), salinan = jaring.then(r => r.clone());
      e.respondWith(halaman(jaring)); e.waitUntil(salinan.then(r => r.ok && siapkan(r)).catch(() => {}));
    }
  } else if (FONT.test(u.href) || TIGA.test(u.href)) e.respondWith(caches.open(GUDANG).then(g => luar(g, u.href)));
});
