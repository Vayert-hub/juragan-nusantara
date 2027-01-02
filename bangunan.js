// Bangunan di petak kota: tata letak dan modelnya. Cuma membaca pemilik, tingkat, dan status gadai dari state;
// semua harga, syarat bangun, dan jual tetap di engine.js.
(function (root) {
  // Ukuran petak kota 0,84 x 1,34. z negatif = sisi bangunan, z positif = sisi bidak. Bangunan nggak boleh lewat garis DEPAN.
  const PETAK = { x: .42, z: .67 }, DEPAN = -.1;
  // Lama animasi dalam milidetik pada kecepatan normal
  const ATUR = { beli: 700, rumah: 1300, hotel: 1900, jual: 620, geser: 420 };
  const acak = (i, k) => { const q = Math.sin(i * 91.7 + k * 37.3) * 43758.5; return q - Math.floor(q); };
  // Kelas kota dari harga belinya: 0 kampung, 1 menengah, 2 kota besar
  const kelas = harga => harga < 180 ? 0 : harga < 250 ? 1 : 2;
  const RUMAH = [['kampung', 'joglo'], ['joglo', 'modern'], ['modern', 'ruko']];

  // Isi satu petak kota. Urutan dan variasinya dihitung dari nomor petak, jadi sama persis di semua HP.
  // s: {o: bidak pemilik atau -1, l: tingkat 0..3, g: digadai, k: komplek lengkap}, t: {r: kawasan, p: harga, tengah}
  function tata(i, t, s) {
    if (!t.r) return s.o < 0 ? [] : [{ id: 'bendera', j: 'bendera', v: 0, x: -.335, z: -.575, r: 0, s: 1 }].concat(s.g ? [{ id: 'gembok', j: 'gembok', v: 0, x: .3, z: -.05, r: 0, s: 1 }] : []);
    if (s.o < 0 && !s.l) return []; // belum dimiliki: petak polos dengan pita komplek
    // dekat: di dua sisi dekat kamera bangunan berdiri di atas pita, jadi pitanya dilebarin supaya warnanya tetap kelihatan
    const L = (t.dekat ? [{ id: 'alas', j: 'alas', v: t.r, x: 0, z: -.315, r: 0, s: 1 }] : []).concat([{ id: 'tapak', j: 'tapak', v: s.l === 3 ? 1 : s.l || s.k ? 0 : 2, x: 0, z: -.37, r: 0, s: 1 }]), kl = kelas(t.p), miring = k => [0, .12, -.12][acak(i, k) * 3 | 0];
    if (s.l < 3 && s.o >= 0) L.push({ id: 'bendera', j: 'bendera', v: 0, x: -.325, z: -.545, r: 0, s: 1 });
    if (s.l === 3) L.push({ id: 'hotel', j: 'hotel', v: kl, x: .01, z: -.37, r: 0, s: 1 });
    else if (s.l) {
      const q = acak(i, 5) < .5 ? 0 : 1, dua = s.l > 1;
      for (let k = 0; k < s.l; k++) L.push({ id: 'rumah' + k, j: RUMAH[kl][(q + k) % 2], v: (i + k * 2 + (acak(i, 7) * 4 | 0)) % 4, x: dua ? [-.14, .225][k] : -.05, z: dua ? [-.345, -.375][(q + k) % 2] : -.36, r: miring(k), s: 1 });
      if (!dua) L.push({ id: 'taman', j: 'taman', v: i % 2, x: .255, z: -.37, r: 0, s: 1 });
    } else if (s.k) L.push({ id: 'dasar', j: 'adat', v: t.r, x: .06, z: -.36, r: 0, s: t.tengah ? .86 : .68 }); // rumah adat cuma buat komplek lengkap
    else L.push({ id: 'lahan', j: 'lahan', v: i % 2, x: .03, z: -.36, r: 0, s: 1 });
    if (s.g) L.push({ id: 'gembok', j: 'gembok', v: 0, x: s.l ? .3 : .06, z: -.2, r: 0, s: 1 });
    return L;
  }

  // Model dari kotak dan limas sederhana. A: {H, kt, sil, limas, mesh, mt, bulat, adat, warna}. rinci=false buat dilihat dari jauh.
  // Titik jangkar semua model: tengah alas, di permukaan petak. Muka depan menghadap z positif.
  function model(A, j, v, atap, rinci) {
    const { H, kt, sil, limas, mesh, mt, bulat } = A, g = new H.Group(), W = ['#fff0d2', '#f9d5bd', '#d5ecdc', '#d3e4f3'][v % 4] || '#fff0d2', K = '#ffcb47', B = '#78b4c6', P = '#7a4a25';
    // jendela di tiga sisi yang bisa kelihatan kamera
    const jendela = (w, d, y, h, n, c, x = 0, z = 0) => { if (!rinci) return; for (let q = 0; q < n; q++) { const o = (q - (n - 1) / 2) * w / n; kt(g, w / n * .58, h, .01, q % 2 ? c : B, x + o, y, z + d / 2 + .002); } [-1, 1].forEach(s => kt(g, .01, h, d * .5, c, x + s * (w / 2 + .002), y, z)); };
    const pohon = (x, z, k = 1) => { sil(g, .012 * k, .016 * k, .07 * k, P, x, 0, z, 6); mesh(new H.ConeGeometry(.06 * k, .15 * k, 7), '#3f8f4f', g, x, .13 * k, z); };
    if (j === 'alas') { mesh(bulat(.8, .018, .67, .05, .006), mt(A.warna(v), 0), g);
    } else if (j === 'tapak') { // bingkai warna pemilik, isinya rumput atau ubin
      mesh(bulat(.79, .022, .53, .05, .006), mt(atap, 0), g); mesh(bulat(.7, .03, .44, .035, .006), mt(['#a9cf86', '#e6dcc8', '#b98a5b'][v], 0), g);
      if (v === 1 && rinci) for (let q = -2; q < 3; q++) kt(g, .008, .032, .42, '#cdbfa4', q * .13);
    } else if (j === 'lahan') { // tanah kosong yang sudah ada pemiliknya: patok, tali, gundukan, dan rumput liar
      const X = .25, Z = .15; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => kt(g, .026, .085, .026, '#fff3df', a * X, .0, b * Z));
      if (rinci) { [-1, 1].forEach(s => { kt(g, X * 2, .008, .008, '#fff3df', 0, .062, s * Z); kt(g, .008, .008, Z * 2, '#fff3df', s * X, .062, 0); }); [[-.1, .03, .075], [.11, -.05, .06]].forEach(([x, z, r]) => mesh(new H.SphereGeometry(r, 9, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .38, .8), '#9c6f45', g, x * (v ? -1 : 1), 0, z)); [[.02, .09], [-.17, -.07], [.17, .07]].forEach(([x, z]) => mesh(new H.ConeGeometry(.02, .06, 5), '#7fa05a', g, x, .03, z)); }
    } else if (j === 'bendera') {
      const k = rinci ? 1 : 1.7; sil(g, .05, .056, .05, '#ffffff', 0, 0, 0, 14); sil(g, .013 * k, .013 * k, .6, '#ffffff', 0, .03, 0, 8);
      const f = new H.Shape(); f.moveTo(0, 0); f.lineTo(.27 * k, -.09 * k); f.lineTo(0, -.19 * k); mesh(new H.ExtrudeGeometry(f, { depth: .02 * k, bevelEnabled: false }), mt(atap, 0), g, .01, .63, -.01 * k); mesh(new H.SphereGeometry(.024 * k, 8, 6), mt('#ffffff', 0), g, 0, .65, 0);
    } else if (j === 'taman') { pohon(0, -.1, 1.1); pohon(.045, .09, .85); if (rinci) { kt(g, .1, .035, .03, v ? '#d6336c' : '#f08c00', -.03, 0, .16); kt(g, .05, .03, .09, P, -.06, 0, 0); } }
    else if (j === 'adat') A.adat(v, g, rinci);
    else if (j === 'kampung') { // rumah kampung berteras
      kt(g, .25, .025, .25, '#cdb48d'); kt(g, .2, .14, .17, W, 0, .025, -.02); limas(g, .28, .24, .13, atap, .18, 0, -.02, .55); kt(g, .24, .014, .07, atap, 0, .125, .095); [-.1, .1].forEach(x => kt(g, .012, .1, .012, P, x, .025, .12));
      if (rinci) kt(g, .045, .09, .01, P, 0, .025, .067); jendela(.2, .17, .075, .045, 2, K, 0, -.02);
    } else if (j === 'joglo') { // rumah beratap tumpuk
      kt(g, .26, .03, .24, '#c9b08a'); kt(g, .21, .12, .19, W, 0, .03); limas(g, .29, .26, .07, atap, .165, 0, 0, .5); limas(g, .15, .13, .11, atap, .215, 0, 0, .4);
      if (rinci) kt(g, .05, .09, .01, P, 0, .03, .097); jendela(.21, .19, .075, .045, 2, K);
    } else if (j === 'modern') { // rumah modern dua lantai beratap datar
      kt(g, .27, .02, .25, '#dcd6c8'); kt(g, .25, .12, .2, '#ffffff', 0, .02, -.01); kt(g, .16, .11, .18, W, -.04, .15, -.02); kt(g, .2, .018, .22, atap, -.04, .26, -.02); kt(g, .11, .016, .21, atap, .075, .14, -.01);
      if (rinci) { kt(g, .06, .085, .01, P, .07, .02, .092); kt(g, .1, .07, .01, B, -.05, .045, .092); kt(g, .11, .055, .01, K, -.04, .175, .072); kt(g, .01, .055, .1, B, .042, .175, -.02); kt(g, .01, .055, .1, B, -.122, .175, -.02); }
    } else if (j === 'ruko') { // ruko tiga lantai
      kt(g, .25, .02, .24, '#d3ccbd'); kt(g, .22, .33, .19, W, 0, .02, -.02); kt(g, .24, .03, .21, atap, 0, .35, -.02); kt(g, .23, .018, .08, atap, 0, .125, .095); kt(g, .18, .045, .014, '#ffffff', 0, .148, .082);
      if (rinci) { kt(g, .17, .09, .01, B, 0, .025, .077); [-.05, .03].forEach(x => kt(g, .05, .02, .012, atap, x, .16, .091)); } jendela(.22, .19, .215, .045, 3, K, 0, -.02); jendela(.22, .19, .285, .04, 3, K, 0, -.02);
    } else if (j === 'hotel') hotel(A, g, v, atap, rinci, { K, B, P, jendela, pohon });
    else if (j === 'gembok') { kt(g, .03, .2, .03, '#5c6a70', 0, 0); mesh(bulat(.2, .15, .07, .03, .012), mt('#ffd43b', 0), g, 0, .2); const t = mesh(new H.TorusGeometry(.058, .016, 6, 14, Math.PI), mt('#3b4a50', 0), g, 0, .345, 0); t.castShadow = false; kt(g, .03, .06, .012, '#3b4a50', 0, .245, .034); }
    else if (j === 'perancah') { // rangka kerja waktu membangun, ukurannya 1 x 1 x 1 lalu diregangkan
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => kt(g, .05, 1, .05, '#f08c00', a * .5, 0, b * .5)); [.33, .66, .97].forEach(y => { [-1, 1].forEach(s => { kt(g, 1, .03, .04, '#ffc46b', 0, y, s * .5); kt(g, .04, .03, 1, '#ffc46b', s * .5, y, 0); }); });
    }
    return g;
  }
  // Tiga kelas hotel. Semuanya punya lobi, papan nama bertulisan H, lampu jendela, dan bendera pemilik di atap.
  function hotel(A, g, v, atap, rinci, { K, P, jendela, pohon }) {
    const { kt, sil, limas } = A, D = ['#fff3df', '#f6ead6', '#eef3f6'][v];
    const papan = (x, y, z) => { kt(g, .2, .13, .03, atap, x, y, z); kt(g, .215, .012, .034, K, x, y - .006, z); kt(g, .215, .012, .034, K, x, y + .124, z); if (rinci) { kt(g, .02, .085, .012, '#ffffff', x - .032, y + .022, z + .018); kt(g, .02, .085, .012, '#ffffff', x + .032, y + .022, z + .018); kt(g, .05, .02, .012, '#ffffff', x, y + .055, z + .018); } };
    const lantai = (w, d, y0, n, t, x, z) => { for (let q = 0; q < n; q++) jendela(w, d, y0 + q * t, t * .52, 4, K, x, z); };
    if (v === 0) { // resor: dua sayap rendah, bangunan tengah beratap limas, dan kolam
      kt(g, .6, .17, .2, D, 0, .03, -.07); limas(g, .64, .25, .07, atap, .215, 0, -.07, .8); kt(g, .24, .38, .25, D, 0, .03, -.05); limas(g, .31, .32, .15, atap, .425, 0, -.05, .4); lantai(.6, .2, .075, 1, .11, 0, -.07); lantai(.24, .25, .19, 2, .1, 0, -.05); papan(0, .3, .09); kt(g, .2, .012, .1, '#4cc0dc', -.18, .03, .12); kt(g, .15, .02, .07, atap, 0, .125, .11); pohon(.2, .12, 1); pohon(.28, .08, .85);
    } else if (v === 1) { // hotel kota: podium dan satu menara
      kt(g, .6, .13, .4, D, 0, .03); kt(g, .62, .02, .42, atap, 0, .155); kt(g, .36, .46, .27, D, -.03, .17, -.04); kt(g, .39, .03, .3, atap, -.03, .625, -.04); lantai(.36, .27, .215, 4, .1, -.03, -.04); lantai(.6, .4, .07, 1, .1, 0, 0); papan(-.03, .655, .05); kt(g, .2, .018, .07, atap, 0, .12, .215); pohon(.24, .13, .8);
    } else { // menara kembar
      kt(g, .6, .12, .41, D, 0, .03); kt(g, .62, .02, .43, atap, 0, .145); kt(g, .26, .66, .26, D, -.13, .16, -.04); kt(g, .29, .03, .29, atap, -.13, .815, -.04); kt(g, .21, .44, .24, '#c9dfea', .155, .16, -.04); kt(g, .24, .03, .27, atap, .155, .595, -.04); lantai(.26, .26, .205, 6, .1, -.13, -.04); lantai(.21, .24, .205, 4, .1, .155, -.04); lantai(.6, .41, .065, 1, .1, 0, 0); papan(.155, .625, .05); kt(g, .22, .018, .07, atap, 0, .11, .22);
    }
    const T = [[0, .57, -.05], [-.17, .65, -.12], [-.2, .84, -.1]][v]; sil(g, .008, .01, .17, '#ffffff', T[0], T[1], T[2], 6); kt(g, .1, .055, .012, atap, T[0] + .055, T[1] + .11, T[2]); if (rinci) kt(g, .06, .07, .012, P, 0, .03, [.085, .202, .207][v]);
  }
  // Tinggi model di atas petak, buat ngangkat label tetangganya
  const TINGGI = { hotel: [.74, .82, 1.01], rumah: .4 };
  const tinggi = L => L.reduce((a, q) => Math.max(a, q.j === 'hotel' ? TINGGI.hotel[q.v] : q.id.startsWith('rumah') ? TINGGI.rumah : 0), 0);
  root.Bangunan = { PETAK, DEPAN, ATUR, kelas, tata, model, tinggi };
})(typeof window === 'undefined' ? globalThis : window);
