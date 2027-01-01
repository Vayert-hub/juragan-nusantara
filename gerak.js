// Setelan animasi, tombol kamera, dan keterangan efek petak. Semuanya cuma tampilan: nggak ada yang ngubah state permainan.
(function (root) {
  const KUNCI = 'jn-gerak', set = { ikut: true, kamera: true, jalan: true, dadu: true, bangun: true, lama: 'sedang' };
  try { const d = JSON.parse(localStorage.getItem(KUNCI)) || {}; for (const k in set) if (typeof d[k] === typeof set[k]) set[k] = d[k]; } catch (e) { /* penyimpanan diblokir: pakai bawaan */ }
  if (!['singkat', 'sedang', 'panjang'].includes(set.lama)) set.lama = 'sedang';
  const atur = u => { Object.assign(set, u); try { localStorage.setItem(KUNCI, JSON.stringify(set)); } catch (e) { /* abaikan */ } };

  const W = { emas: '#8a5a00', hijau: '#1f7a37', merah: '#b3202a', biru: '#1763ad', ungu: '#6a3fb5', toska: '#0b7285' };
  // Keterangan efek waktu bidak mendarat di petak z. Dibaca dari state yang sudah final dan catatan transaksinya.
  function efek(T, S, i, z, fmt) {
    const x = T[z], o = S.o[z], tr = (S.tr || []).filter(q => q[0] === i), cari = w => tr.find(q => q[2] === w), duit = q => (q[1] < 0 ? '\u2212' : '+') + fmt(Math.abs(q[1]));
    if (x.k === 'mulai') return [W.emas, 'Pas di Titik Nol'];
    if (x.k === 'macet') return [W.merah, 'Kejebak macet'];
    if (x.k === 'oleh') { const q = cari('Oleh-oleh'); return [W.merah, 'Oleh-oleh' + (q ? ' ' + duit(q) : '')]; }
    if (x.k === 'kabar' || x.k === 'gotong') return [W.ungu, 'Kartu ' + x.n];
    if (x.k === 'terbang') return [W.toska, 'Bebas terbang ke mana aja'];
    if (x.k === 'festival') { const q = cari('Pasar Malam'); return [W.ungu, 'Pasar Malam' + (q ? ' ' + duit(q) : '')]; }
    const depan = x.k === 'simpul' ? 'Transportasi: ' : '';
    if (o < 0) return [x.k === 'simpul' ? W.toska : W.biru, depan + (depan ? 'belum ada yang punya' : 'Belum ada yang punya')];
    if (o === i) return [W.hijau, depan + (depan ? 'punya sendiri' : 'Punya sendiri')];
    if (S.g[z]) return [W.hijau, 'Lagi digadai, bebas sewa'];
    const q = cari('Sewa ' + x.n); return [W.merah, 'Sewa ke ' + S.pl[o].n + (q ? ' ' + duit(q) : '')];
  }
  const gaji = (S, i) => (S.tr || []).find(q => q[0] === i && q[2] === 'Lewat Titik Nol');

  // Bagian setelan di lembar Pengaturan
  const SAKLAR = [['ikut', 'Kamera ikut bidak', 'Dimatiin: papan utuh terus, geser dan zoom sendiri.'], ['kamera', 'Gerak kamera', 'Dimatiin: kamera langsung pindah tanpa meluncur.'], ['jalan', 'Animasi jalan', 'Dimatiin: bidak langsung sampai tujuan.'], ['dadu', 'Animasi dadu', 'Dimatiin: angkanya langsung keluar.'], ['bangun', 'Animasi bangunan', 'Dimatiin: rumah dan hotel langsung jadi.']];
  const pilih = (id, judul, isi, v) => `<label class="saklar">${judul}<select id="${id}">${isi.map(([n, t]) => `<option value="${n}" ${String(n) === String(v) ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
  function panel(ritme) {
    return `<section class="vol"><h3>Kamera dan animasi</h3>${SAKLAR.map(([k, j, s]) => `<label class="saklar"><span>${j}<small>${s}</small></span><input type="checkbox" data-gerak="${k}" ${set[k] ? 'checked' : ''}></label>`).join('')}`
      + pilih('glama', 'Lama pindah kamera', [['singkat', 'Singkat'], ['sedang', 'Sedang'], ['panjang', 'Panjang']], set.lama) + pilih('glaju', 'Kecepatan animasi', [[1, 'Normal'], [2, 'Cepat'], [3, 'Kilat']], ritme) + '</section>';
  }
  function pasang(isi, ubah, laju) {
    isi.querySelectorAll('[data-gerak]').forEach(e => e.onchange = () => { atur({ [e.dataset.gerak]: e.checked }); ubah(e.dataset.gerak); });
    isi.querySelector('#glama').onchange = e => atur({ lama: e.target.value }); isi.querySelector('#glaju').onchange = e => laju(+e.target.value);
  }

  // Tombol kamera di pojok papan. Panah, +, -, dan 0 di keyboard fungsinya sama.
  function tombol(layar, D) { // D: geser(x, y), zoom(f), reset()
    const g = document.createElement('style'); g.textContent = `#kam{position:absolute;right:8px;bottom:8px;z-index:2;display:grid;gap:6px;touch-action:manipulation}#kam button{width:44px;height:44px;min-height:44px;padding:0;display:grid;place-items:center;background:#07414dd9;color:#fff}@media(max-height:520px){#kam{grid-auto-flow:column}}#kam .nyala{background:#ffc917;color:#07222a}
.saklar>span{flex:1;padding-right:12px;line-height:1.25}.saklar small{display:block}.vol h3{margin:0 0 8px}.saklar{margin-top:6px}.saklar input[type=checkbox]{flex:none}.saklar select{width:auto;padding-block:4px}.ef2{position:absolute;left:50%;top:38%;transform:translateX(-50%);z-index:3;pointer-events:none}
.ef{border-radius:12px;padding:6px 12px;font:800 15px/1.15 Figtree,sans-serif;color:#fff;background:var(--c);border:2px solid #fff;box-shadow:0 3px 0 #0a2f3855;white-space:nowrap}`; document.head.append(g);
    const e = document.createElement('div'), P = { dekat: 'M12 5v14M5 12h14', jauh: 'M5 12h14', reset: 'M12 3v5M12 16v5M3 12h5M16 12h5M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8' }, N = { dekat: 'Perbesar papan', jauh: 'Perkecil papan', reset: 'Kembalikan kamera' };
    e.id = 'kam'; e.hidden = true; e.setAttribute('role', 'group'); e.setAttribute('aria-label', 'Kamera');
    e.innerHTML = ['dekat', 'jauh', 'reset'].map(k => `<button type="button" data-k="${k}" aria-label="${N[k]}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="${P[k]}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>`).join('');
    const A = { dekat: () => D.zoom(.72), jauh: () => D.zoom(1.39), reset: () => D.reset() };
    e.addEventListener('click', v => { const b = v.target.closest('button'); if (b) { v.stopPropagation(); A[b.dataset.k](); } }); layar.append(e);
    document.addEventListener('keydown', v => {
      if (e.hidden || v.ctrlKey || v.metaKey || v.altKey || v.target.closest && v.target.closest('input,select,textarea,[role=dialog],.tabir')) return;
      const s = { ArrowLeft: [70, 0], ArrowRight: [-70, 0], ArrowUp: [0, 70], ArrowDown: [0, -70] }[v.key], t = { '+': 'dekat', '=': 'dekat', '-': 'jauh', 0: 'reset' }[v.key];
      if (s && D.geser(...s) !== false) v.preventDefault(); else if (t) { v.preventDefault(); A[t](); }
    });
    // Safari iPhone: cubitan di papan jangan ikut memperbesar halaman
    ['gesturestart', 'gesturechange'].forEach(n => layar.addEventListener(n, v => { if (!v.target.closest('.tabir')) v.preventDefault(); }, { passive: false }));
    return { el: e, manual(b) { e.lastElementChild.classList.toggle('nyala', b); } };
  }
  root.Gerak = { set, atur, efek, gaji, panel, pasang, tombol, W };
})(typeof window === 'undefined' ? globalThis : window);
