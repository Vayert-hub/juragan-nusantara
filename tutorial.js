// Petunjuk buat pemain baru: nunjuk tombol atau mutar gambar kecil, sekali saja, waktu hal itu pertama kali kejadian.
// Cuma membaca state dan layar. Nggak pernah menekan tombol, menahan giliran, atau mengirim apa pun ke pemain lain.
(function (root) {
  const KUNCI = 'jn-ajar'; // {mati: 0 atau 1, ok: {id langkah: 1}}
  const baca = () => { try { return JSON.parse(localStorage.getItem(KUNCI)); } catch (e) { return null; } }, tulis = d => { try { localStorage.setItem(KUNCI, JSON.stringify(d)); } catch (e) { /* penyimpanan diblokir */ } };
  // Urutan = prioritas. f(S, D) menentukan kapan muncul; t: tombol yang ditunjuk; k: kata singkatnya.
  // luas: sorot semua pilihan tanpa jari, buat keputusan yang bukan urusan petunjuk. atas: balonnya di atas layar.
  const LANGKAH = [
    { id: 'kocok', t: '#tombol [data-a=kocok]', k: 'Ketuk buat ngocok', f: S => S.f === 'kocok' },
    { id: 'komplek', g: 'komplek', k: '3 kota sewarna = boleh bangun', f: (S, D) => S.f === 'kocok' && D.kotaku() > 0 },
    { id: 'beli', t: '#tombol [data-a=beli]', k: 'Beli, biar jadi punya lo', f: S => S.f === 'beli' },
    { id: 'gadai', t: '#tombol [data-a=aset]', k: 'Uang kurang? Gadai dulu', f: S => S.f === 'beli' },
    { id: 'bangun', t: '#tombol [data-a=pbangun]', k: 'Bangun rumah, sewa naik', f: S => S.f === 'akhir' },
    { id: 'lengkapi', t: '#tombol [data-a=pincar]', k: 'Kurang satu, beli sekarang', f: S => S.f === 'akhir' },
    { id: 'akhiri', t: '#tombol [data-a=akhiri]', k: 'Udah? Kasih giliran', f: S => S.f === 'akhir' },
    { id: 'macet', t: '#tombol [data-a=tol]', k: 'Bayar, langsung bebas', f: S => S.f === 'macet' },
    { id: 'tawar', t: '#tombol [data-a=pbid]', k: 'Mau kotanya? Tawar aja', f: S => S.f === 'tawar' },
    { id: 'jawab', t: '#tombol [data-a=setuju]', luas: '#tombol', k: 'Ada yang mau beli. Pilih aja', f: S => S.f === 'jawab' },
    { id: 'pilih', t: '#tombol .chips [data-g]', k: 'Pilih kotanya', f: S => ['terbang', 'festival', 'loncat'].includes(S.f) },
    { id: 'lelang', t: '#llf .u', k: 'Tawaran tertinggi menang', f: S => S.f === 'lelang', bersama: true, atas: true },
    { id: 'tukar', t: '#isidagang [data-k=terima]', luas: '#isidagang .dua', atas: true, k: 'Ada tawaran tukar. Pilih aja', f: S => S.f === 'dagang' },
    { id: 'krisis', t: '#isi .kr button', k: 'Cari uang dari aset lo', f: S => S.f === 'utang' }
  ];
  const TANGAN = '<svg viewBox="0 0 48 56" width="54" height="63" aria-hidden="true"><path d="M17 26V8a5 5 0 0 1 10 0v15l11 3c4 1 6 4 5 8l-3 12c-1 5-4 8-9 8h-8c-4 0-7-2-9-5L5 35c-2-3 1-7 5-5z" fill="#fff" stroke="#07222a" stroke-width="3" stroke-linejoin="round"/><path d="M27 23v9M33 25v8" stroke="#07222a" stroke-width="2.4" stroke-linecap="round"/></svg>';
  const petak = (x, c) => `<g transform="translate(${x} 0)"><rect y="34" width="54" height="50" rx="8" fill="#f3ead8" stroke="#07222a" stroke-width="2.5"/><path d="M1.500 70h51v6a7 7 0 0 1-7 7h-37a7 7 0 0 1-7-7z" fill="${c}"/></g>`;
  // Gambar bergerak: satu per satu kota dapat bendera, lalu rumah berdiri
  const KOMPLEK = (c, w) => `<svg viewBox="0 0 190 92" class="ajg" aria-hidden="true">${[0, 1, 2].map(i => petak(8 + i * 60, c)).join('')}${[0, 1, 2].map(i => `<g transform="translate(${18 + i * 60} 62)"><g class="bd" style="animation-delay:${.2 + i * .45}s"><path d="M0 0V-34" stroke="#07222a" stroke-width="3"/><path d="M1-34l20 7-20 7z" fill="${w}" stroke="#07222a" stroke-width="1.500"/></g></g>`).join('')}${[0, 1, 2].map(i => `<g transform="translate(${43 + i * 60} 66)"><g class="rm" style="animation-delay:${1.75 + i * .18}s"><path d="M-10 0v-12h20V0z" fill="#fff" stroke="#07222a" stroke-width="2"/><path d="M-14-11L0-24l14 13z" fill="${w}" stroke="#07222a" stroke-width="2" stroke-linejoin="round"/></g></g>`).join('')}</svg>`;
  // Koin jalan dari yang bayar ke yang punya kota
  const SEWA = (a, b) => `<div class="ajs">${a}<span><i></i><i></i><i></i></span>${b}</div>`;

  let D = null, kini = null, jam = 0, ikut = 0, mulai = 0, kilasV = '', akhir = null; const el = {};
  const data = () => baca() || { mati: 1, ok: {} }, nyala = () => !data().mati;
  function siap(d) { // d: {giliranku, kotaku, warna, bidak, aku, layar, state}
    D = d;
    // Yang sudah pernah main sebelum fitur ini ada nggak diganggu petunjuk
    if (!baca()) { let lama = true; try { lama = !!(localStorage.getItem('jn-nama') || localStorage.getItem('jn-papan')); } catch (e) { /* penyimpanan diblokir: jangan muncul terus */ } tulis({ mati: lama ? 1 : 0, ok: {} }); }
    const s = document.createElement('style'); s.textContent = `#ajar{position:fixed;inset:0;z-index:40;pointer-events:none}#ajl{position:absolute;border-radius:18px;box-shadow:0 0 0 9999px #03181f8c,0 0 0 5px #ffc917}#ajar.g{background:#03181f8c}
#ajt{position:absolute;animation:ajk 1s infinite ease-in-out;filter:drop-shadow(0 3px 0 #07222a66)}@keyframes ajk{0%,100%{transform:translate(0,12px)}45%{transform:translate(0,-3px) scale(.92)}}
#ajb{position:absolute;left:50%;transform:translateX(-50%);width:max-content;max-width:calc(100% - 24px);background:#fff;color:#07222a;border:3px solid #07222a;border-radius:18px;padding:10px 16px;font:800 20px/1.2 "Baloo 2",Figtree,sans-serif;text-align:center;box-shadow:0 5px 0 #07222a;display:grid;justify-items:center;gap:4px}
#ajb button{pointer-events:auto;min-height:44px;padding:4px 14px;font-size:14px}#ajb button.u{font-size:18px;width:100%;margin-top:6px}#ajb [data-lewat]{background:none;color:#3b6069;text-decoration:underline;min-height:36px}.ajg{width:min(300px,74vw);display:block}
.ajg .bd{animation:ajb 3.6s infinite both}.ajg .rm{animation:ajr 3.6s infinite both}@keyframes ajb{0%{transform:translateY(-16px);opacity:0}9%,92%{transform:none;opacity:1}100%{opacity:0}}@keyframes ajr{0%{transform:scale(0)}9%{transform:scale(1.15)}14%,44%{transform:scale(1)}50%,100%{transform:scale(1);opacity:0}}
#ajk{position:absolute;left:50%;top:62px;transform:translateX(-50%);z-index:4;width:max-content;background:#fff;border:3px solid #07222a;border-radius:18px;padding:8px 14px 9px;font:800 17px/1.2 "Baloo 2",Figtree,sans-serif;text-align:center;box-shadow:0 4px 0 #07222a;pointer-events:none}.ajs{display:flex;align-items:center;gap:6px;justify-content:center;margin-bottom:3px}.ajs .ik{width:44px;height:44px}.ajs>span:not(.ik){position:relative;width:78px;height:30px;overflow:hidden}.ajs i{position:absolute;left:0;top:6px;width:18px;height:18px;border-radius:50%;background:#ffc917;border:2.5px solid #07222a;animation:ajc 1s infinite linear both}.ajs i:nth-child(2){animation-delay:.33s}.ajs i:nth-child(3){animation-delay:.66s}@keyframes ajc{from{transform:translateX(-20px)}to{transform:translateX(80px)}}
@media(prefers-reduced-motion:reduce){.ajs i:nth-child(1){left:8px}.ajs i:nth-child(2){left:30px}.ajs i:nth-child(3){left:52px}}`; document.head.append(s);
    el.a = document.createElement('div'); el.a.id = 'ajar'; el.a.hidden = true; el.a.innerHTML = `<div id="ajl"></div><div id="ajt">${TANGAN}</div><div id="ajb" role="status"></div>`; document.body.append(el.a);
    [el.l, el.t, el.b] = el.a.children;
    el.b.addEventListener('click', e => { if (e.target.closest('[data-lewat]')) { tulis({ ...data(), mati: 1 }); tutup(); } else if (e.target.closest('[data-oke]')) { selesai(); cek(akhir); } });
    // Tombolnya ditekan: petunjuk itu beres. Fase capture, supaya jalan sebelum layar berubah.
    document.addEventListener('click', e => { if (kini && kini.t && e.target.closest(kini.luas ? kini.luas + ' button' : kini.t)) selesai(); else if (!kini && nyala()) setTimeout(() => { const S = D.state(); if (!kini && S) cek(S); }, 350); }, true);
    root.addEventListener('resize', () => kini && tempel());
  }
  function tutup() { clearTimeout(jam); clearInterval(ikut); jam = 0; kini = null; if (el.a) el.a.hidden = true; }
  function selesai() { if (!kini) return; const d = data(); d.ok[kini.id] = 1; tulis(d); tutup(); }
  // Layar berganti sebelum tombolnya ditekan. Kalau sudah sempat kebaca, anggap beres.
  function sembunyi() { if (kini && Date.now() - mulai > 1500) selesai(); else tutup(); }
  const cariT = (q, asalAda) => [...document.querySelectorAll(q)].find(e => { if (e.disabled || !e.getClientRects().length) return false; if (asalAda) return true; const r = e.getBoundingClientRect(), x = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!x && e.contains(x); }); // yang ketutup lembar lain belum boleh ditunjuk
  function tempel() {
    const T = innerHeight; if (kini.g) { el.b.style.top = Math.max(70, T * .22) + 'px'; el.b.style.bottom = ''; return; }
    const e = cariT(kini.t); if (!e) { tutup(); return cek(D.state()); }
    const r = (kini.luas ? e.closest(kini.luas) : e).getBoundingClientRect(), p = 6; Object.assign(el.l.style, { left: r.left - p + 'px', top: r.top - p + 'px', width: r.width + p * 2 + 'px', height: r.height + p * 2 + 'px' });
    Object.assign(el.t.style, { left: Math.min(innerWidth - 62, r.left + r.width * .74) + 'px', top: Math.min(T - 58, r.top + r.height * .55) + 'px' });
    const ket = document.querySelector('#kata'), y = ket && e.closest('#tombol') ? Math.min(r.top, ket.getBoundingClientRect().top) : r.top; // jangan nutupin keterangan harga
    el.b.style.top = kini.atas ? '10px' : y > 150 ? '' : r.bottom + 78 + 'px'; el.b.style.bottom = !kini.atas && y > 150 ? T - y + 12 + 'px' : '';
  }
  function cek(S) { // dipanggil tiap layar selesai digambar
    akhir = S; clearTimeout(jam); if (!D || !S || !nyala()) return tutup();
    sewa(S); const ok = data().ok, giliran = D.giliranku();
    const q = LANGKAH.find(x => !ok[x.id] && (giliran || x.bersama) && x.f(S, D) && (x.g || cariT(x.t, true)));
    if (!q) return sembunyi(); if (kini === q) return tempel(); sembunyi();
    const muncul = () => {
      if (!q.g && !cariT(q.t)) { jam = setTimeout(muncul, 400); return; } // tunggu lembarnya ditutup
      kini = q; mulai = Date.now(); el.a.hidden = false; el.a.className = q.g ? 'g' : ''; el.l.hidden = !!q.g; el.t.hidden = !!(q.g || q.luas);
      el.b.innerHTML = (q.g ? KOMPLEK(...D.warna()) : '') + `<span>${q.k}</span>` + (q.g ? '<button class="u" data-oke>Oke</button>' : '<button data-lewat>Lewati petunjuk</button>'); tempel(); ikut = setInterval(() => kini && tempel(), 300);
    }; jam = setTimeout(muncul, 420);
  }
  // Sewa pertama yang dibayar dan yang diterima. Lewat sendiri, nggak nahan permainan.
  function sewa(S) {
    const i = D.aku(S); if (i < 0) return; const t = (S.tr || []).find(x => x[0] === i && String(x[2]).startsWith('Sewa ')); if (!t || kilasV === S.e + ':' + S.v) return;
    const id = t[1] < 0 ? 'bayar' : 'dapat', d = data(), l = S.tr.find(x => x[0] !== i && x[2] === t[2]); if (d.ok[id] || !l) return; kilasV = S.e + ':' + S.v; d.ok[id] = 1; tulis(d);
    document.querySelectorAll('#ajk').forEach(x => x.remove()); const e = document.createElement('div'); e.id = 'ajk'; e.setAttribute('role', 'status'); const a = D.bidak(i), b = D.bidak(l[0]);
    e.innerHTML = (id === 'bayar' ? SEWA(a, b) : SEWA(b, a)) + (id === 'bayar' ? 'Mampir ke kota orang: bayar' : 'Ada yang mampir: lo dapat!'); D.layar.append(e); setTimeout(() => e.remove(), 3800);
  }
  root.Ajar = { siap, cek, sembunyi, tutup, nyala, LANGKAH, atur(b) { tulis({ ...data(), mati: b ? 0 : 1 }); if (!b) tutup(); }, ulang() { tulis({ mati: 0, ok: {} }); kilasV = ''; } };
})(typeof window === 'undefined' ? globalThis : window);
