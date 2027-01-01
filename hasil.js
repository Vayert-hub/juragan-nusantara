// Layar akhir: peringkat, rincian kekayaan, sebab menang, dan gambar buat dibagikan.
// Semua angkanya dari G.rincian, jadi nggak ada hitungan sendiri di sini.
(function (root) {
  const T = G.T; let D = null, siapan = null; // siapan: {id, janji} gambar yang lagi atau sudah dibuat
  const BAGIAN = [['uang', 'uang tunai'], ['kota', 'nilai kota'], ['bangunan', 'bangunan']];
  // Yang bangkrut di bawah; yang bangkrutnya belakangan lebih tinggi
  function urut(S) {
    const gugur = i => S.bk.findIndex(b => b.i === i);
    return S.pl.map((p, i) => ({ i, p, ...G.rincian(S, i) })).sort((a, b) => a.p.x - b.p.x || (a.p.x ? gugur(b.i) - gugur(a.i) : b.total - a.total));
  }
  function sebab(S, L = urut(S)) {
    const [a, b] = L, K = [], f = D.fmt;
    if (b && b.p.x) K.push(`${a.p.n} satu-satunya yang nggak bangkrut.`);
    else if (b && a.total > b.total) { const [k, nama] = BAGIAN.slice().sort((x, y) => (a[y[0]] - b[y[0]]) - (a[x[0]] - b[x[0]]))[0]; K.push(`Unggul ${f(a.total - b.total)} dari ${b.p.n}. Beda terbesarnya di ${nama}: ${f(a[k])} lawan ${f(b[k])}.`); }
    if (a.sewa) K.push(`Sewa diterima ${f(a.sewa)}${L.slice(1).every(x => x.sewa < a.sewa) ? ', paling banyak di gim ini' : ''}.`);
    if (a.cuan) K.push(`Paling cuan: ${T[a.cuan[0]].n}, ngasilin ${f(a.cuan[1])}.`);
    return K;
  }
  const isiRinci = x => BAGIAN.map(([k], j) => `${['Uang', 'Kota', 'Bangunan'][j]} ${D.fmt(x[k])}`);
  function panel(S) {
    const L = urut(S), e = D.esc;
    D.lembar(`<div data-hasil><h2>${e(L[0].p.n)} menang!</h2></div>${sebab(S, L).map(s => `<p>${e(s)}</p>`).join('')}<ol class="hsl">${L.map((x, k) => `<li><b>${k + 1}</b>${D.spr(D.rupa(x.i))}<span>${e(x.p.n)}</span><b>${x.p.x ? '' : D.fmt(x.total)}</b><small>${(x.p.x ? ['Bangkrut'] : isiRinci(x)).map(s => `<i>${s}</i>`).join('')}</small></li>`).join('')}</ol>`
      + (D.tuan() ? '<div class="aksih"><button class="u" data-a="lagi">Main lagi</button>' : '<div class="aksih"><p>Nunggu tuan rumah ngajak main lagi.</p>') + '<div class="dua"><button data-a="bagikan">Bagikan hasil</button><button data-a="pulang">Menu awal</button></div></div>');
    siapkan(S);
  }
  // Gambarnya dibuat waktu layar hasil kebuka, karena menu bagikan cuma boleh muncul tepat setelah tombolnya ditekan
  function siapkan(S) { const id = S.e + ':' + S.v + ':' + S.pl.map(p => p.id).join(); if (!siapan || siapan.id !== id) { siapan = { id, janji: gambar(S) }; siapan.janji.catch(() => {}); } return siapan.janji; }
  const muat = s => new Promise((ya, tidak) => { const g = new Image(); g.onload = () => ya(g); g.onerror = tidak; g.src = 'data:image/svg+xml,' + encodeURIComponent(s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" ')); });
  async function gambar(S) {
    const L = urut(S), W = 1080, H = 1350, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H;
    const J = '"Baloo 2",Figtree,sans-serif', B = 'Figtree,system-ui,sans-serif'; try { await Promise.all([document.fonts.load('800 60px "Baloo 2"'), document.fonts.load('700 30px Figtree')]); } catch (e) { /* huruf cadangan */ }
    const ikon = await Promise.all(L.map(q => muat(D.spr(D.rupa(q.i)))));
    const tulis = (s, px, py, huruf, warna, lebar, rata = 'left') => { x.font = huruf; x.fillStyle = warna; x.textAlign = rata; x.fillText(s, px, py, lebar); };
    const bungkus = (s, px, py, huruf, warna, lebar, jarak) => { x.font = huruf; let baris = ''; for (const k of s.split(' ')) { if (baris && x.measureText(baris + ' ' + k).width > lebar) { tulis(baris, px, py, huruf, warna); py += jarak; baris = k; } else baris = baris ? baris + ' ' + k : k; } tulis(baris, px, py, huruf, warna); return py + jarak; };
    x.fillStyle = '#0b7285'; x.fillRect(0, 0, W, H); x.fillStyle = '#07414d'; x.fillRect(0, 0, W, 120);
    tulis('Juragan Nusantara', 60, 80, '800 50px ' + J, '#fff'); tulis(`Ronde ${S.r}`, W - 60, 78, '700 32px ' + B, '#fff', 300, 'right');
    tulis(`${L[0].p.n} menang!`, 60, 222, '800 84px ' + J, '#ffd43b', W - 120);
    let y = 286; for (const s of sebab(S, L)) y = bungkus(s, 60, y, '700 32px ' + B, '#fff', W - 120, 42);
    y += 6; const tinggi = Math.min(150, (H - 90 - y) / L.length);
    L.forEach((q, k) => {
      x.fillStyle = k ? '#e3f4f5' : '#fff'; x.beginPath(); if (x.roundRect) x.roundRect(60, y, W - 120, tinggi - 14, 26); else x.rect(60, y, W - 120, tinggi - 14); x.fill();
      const t = y + (tinggi - 14) / 2; tulis(String(k + 1), 108, t + 15, '800 44px ' + J, '#0a2f38', 60, 'center'); x.drawImage(ikon[k], 145, t - 42, 84, 84);
      tulis(q.p.n, 250, t - 4, '800 40px ' + J, '#0a2f38', 430); tulis(q.p.x ? 'Bangkrut' : isiRinci(q).join(' · '), 250, t + 36, '400 26px ' + B, '#3b6069', 520);
      if (!q.p.x) tulis(D.fmt(q.total), W - 90, t + 14, '800 42px ' + J, '#0a2f38', 230, 'right'); y += tinggi;
    });
    tulis('vayert-hub.github.io/juragan-nusantara', W / 2, H - 36, '700 30px ' + B, '#fff', W - 120, 'center');
    return new Promise((ya, tidak) => c.toBlob(b => b ? ya(b) : tidak(Error('gambar kosong')), 'image/png'));
  }
  async function bagikan(S, tombol) {
    tombol.disabled = true;
    try {
      const b = await siapkan(S), f = new File([b], 'juragan-nusantara.png', { type: 'image/png' });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: 'Juragan Nusantara' }); tombol.disabled = false; return; } catch (e) { if (e.name === 'AbortError') { tombol.disabled = false; return; } } }
      const a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 10000); tombol.textContent = 'Gambar tersimpan';
    } catch (e) { tombol.textContent = 'Gagal bikin gambar'; }
    tombol.disabled = false;
  }
  root.Hasil = { siap: d => { D = d; }, urut, sebab, panel, gambar, bagikan }; // d: {fmt, esc, rupa, spr, lembar, tuan}
})(typeof window === 'undefined' ? globalThis : window);
