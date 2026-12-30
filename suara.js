// Efek suara dan musik latar. Semua bunyi disintesis di browser, tanpa file audio.
// Musiknya dirangkai acak dari motif pentatonis, jadi tiap sesi punya melodi sendiri.
(function (root) {
  const DASAR = 293.66, NADA = [0, 2, 4, 7, 9]; // re mayor pentatonis, laras angklung diatonis
  const frek = d => DASAR * Math.pow(2, (NADA[((d % 5) + 5) % 5] + 12 * Math.floor(d / 5)) / 12);

  function alat(ctx, efek, keluar) {
    // Speaker HP bergetar sember di bawah 100 Hz, jadi nada serendah itu dibuang dari musik
    const musik = ctx.createBiquadFilter(), potong = ctx.createBiquadFilter(); [musik, potong].forEach(f => { f.type = 'highpass'; f.frequency.value = 115; f.Q.value = .6; }); const lembut = ctx.createBiquadFilter(); lembut.type = 'lowpass'; lembut.frequency.value = 4200; lembut.Q.value = .5; musik.connect(potong); potong.connect(lembut); lembut.connect(keluar);
    const derau = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), q = derau.getChannelData(0);
    for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1;
    // Gema dari dua delay ringan. Konvolusi terlalu berat buat sebagian HP dan bisa bikin suara pecah.
    const gema = ctx.createGain();
    [[.19, .24], [.31, .17]].forEach(([d, g]) => { const l = ctx.createDelay(1), u = ctx.createGain(), w = ctx.createGain(), f = ctx.createBiquadFilter(); l.delayTime.value = d; u.gain.value = .22; w.gain.value = g; f.type = 'lowpass'; f.frequency.value = 1800; gema.connect(l); l.connect(f); f.connect(u); u.connect(l); f.connect(w); w.connect(musik); });

    const nada = (t, f, g, lama, tujuan, tipe = 'sine', serang = .004) => {
      const o = ctx.createOscillator(), v = ctx.createGain(); o.type = tipe; o.frequency.setValueAtTime(f, t);
      v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + serang); v.gain.exponentialRampToValueAtTime(.0001, t + lama);
      o.connect(v); v.connect(tujuan); o.start(t); o.stop(t + lama + .02); return o;
    };
    const desis = (t, f, lebar, g, lama, tujuan) => {
      const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), v = ctx.createGain(); s.buffer = derau; b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); b.Q.value = lebar;
      v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0001, t + lama);
      s.connect(b); b.connect(v); v.connect(tujuan); s.start(t, Math.random() * .5); s.stop(t + lama + .02); return b;
    };
    const ruang = ctx.createGain(); ruang.connect(musik); ruang.connect(gema);

    // Nada atas dibuat kelipatan bulat supaya nggak bentrok dengan melodi
    const saron = (t, f, g) => { nada(t, f, g, 1.1, ruang, 'sine', .008); nada(t, f * 2, g * .16, .5, ruang, 'sine', .008); nada(t, f * 4, g * .035, .14, ruang, 'sine', .006); };
    const angklung = (t, f, lama, g) => { // bambu digoyang pelan: ayunan volume halus, tanpa hentakan
      const v = ctx.createGain(), goyang = ctx.createGain(), l = ctx.createOscillator(), d = ctx.createGain(), habis = lama + .35;
      l.frequency.value = 6.2; d.gain.value = .14; goyang.gain.value = .86; l.connect(d); d.connect(goyang.gain);
      v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .018); v.gain.setTargetAtTime(g * .55, t + .018, .12); v.gain.setTargetAtTime(0, t + lama, .07);
      const isi = [[1, 1], [2, .2], [3, .05]].map(([k, a]) => { const o = ctx.createOscillator(), h = ctx.createGain(); o.frequency.value = f * k; h.gain.value = a; o.connect(h); h.connect(goyang); return o; });
      goyang.connect(v); v.connect(ruang); isi.concat(l).forEach(o => { o.start(t); o.stop(t + habis); });
    };
    const suling = (t, f, lama, g) => {
      const o = ctx.createOscillator(), o2 = ctx.createOscillator(), h = ctx.createGain(), v = ctx.createGain(), l = ctx.createOscillator(), d = ctx.createGain(); o.frequency.value = f; o2.frequency.value = f * 2; h.gain.value = .08;
      l.frequency.value = 4.6; d.gain.setValueAtTime(0, t); d.gain.linearRampToValueAtTime(5, t + Math.min(.5, lama)); l.connect(d); d.connect(o.detune); d.connect(o2.detune);
      v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .09); v.gain.setTargetAtTime(0, t + lama * .72, lama * .09);
      o.connect(v); o2.connect(h); h.connect(v); v.connect(ruang); [o, o2, l].forEach(x => { x.start(t); x.stop(t + lama * 1.3 + .1); });
    };
    const dung = (t, g) => nada(t, 230, g, .2, musik, 'sine', .008).frequency.exponentialRampToValueAtTime(155, t + .1);
    const tak = (t, g) => { desis(t, 1500, 2.5, g, .05, musik); nada(t, 420, g * .5, .05, musik); };
    // Semua nada rendah pas kelipatannya. Selisih tipis antar nada bikin bunyi bergoyang kayak speaker kendor.
    const gong = (t, g) => { nada(t, frek(-5), g, 3.2, ruang, 'sine', .05); nada(t, frek(0), g * .5, 2.2, ruang, 'sine', .05); nada(t, frek(3), g * .16, 1.4, ruang, 'sine', .05); };
    const bas = (t, f, g, lama) => { nada(t, f, g, lama, musik, 'sine', .035); nada(t, f * 2, g * .4, lama * .7, musik, 'sine', .035); };

    // ---- perangkai musik: bentuk A A B A, tiap bagian 8 birama ----
    const R = n => Math.floor(Math.random() * n), IRAMA = [[0, 2, 3, 4, 6], [0, 1, 2, 4, 6], [0, 3, 4, 6, 7], [0, 2, 4, 5, 6], [0, 4, 6]];
    const AKOR = [[0, 2, 3], [0, 2, 3], [4, 0, 2], [4, 0, 2], [3, 1, 3], [3, 1, 3], [0, 2, 3], [0, 3, 2]], BAS = [0, 0, -1, -1, -2, -2, 0, 0];
    const motif = () => { let d = 2 + R(3); return AKOR.map((ak, b) => { const pola = b === 7 ? [0, 2, 4] : IRAMA[R(IRAMA.length)]; return pola.map((k, i) => {
      d += [-1, 1, -1, 1, 2, -2, 0][R(7)]; d = Math.max(-1, Math.min(7, d));
      if (!i) { const c = [-5, 0, 5].flatMap(o => ak.map(x => x + o)).sort((x, y) => Math.abs(x - d) - Math.abs(y - d)); d = c[0]; }
      if (b === 7 && i === 2) d = 5; return [k, d]; }); }); };
    let A = motif(), B = motif();
    const TEMPO = 88, D8 = 60 / TEMPO / 2;
    function birama(n, t) {
      const bag = Math.floor(n / 8), b = n % 8, form = bag % 4, putar = Math.floor(bag / 4), tiup = form === 2;
      if (n && n % 32 === 0) { B = motif(); if (putar % 2 === 0) A = motif(); }
      const m = (tiup ? B : A)[b];
      m.forEach(([k, d], i) => {
        const ayun = k % 2 ? D8 * .12 : 0, w = t + k * D8 + ayun, sisa = ((i + 1 < m.length ? m[i + 1][0] : 8) - k) * D8;
        if (tiup) suling(w, frek(d + 5), Math.min(sisa * .95, 1.3), .13); else if (form === 1) saron(w, frek(d + 5), .15); else angklung(w, frek(d), Math.min(sisa * .8, .6), .13);
      });
      const ak = AKOR[b]; for (let k = 0; k < 8; k++) if (k % 2 || form !== 0) saron(t + k * D8 + (k % 2 ? D8 * .12 : 0), frek(ak[(k + b) % 3] + (k % 4 === 3 ? 5 : 0)), k % 2 ? .035 : .022);
      const fb = frek(BAS[b] < 0 ? BAS[b] : BAS[b] - 5); if (b) bas(t, fb, .1, 1.1); bas(t + 4 * D8, fb, .07, .8);
      dung(t, .11); dung(t + 5 * D8, .07); tak(t + 2 * D8, .05); tak(t + 6 * D8, .06); if (b % 2) tak(t + 7 * D8 + D8 * .12, .035);
      if (b === 0) gong(t, .09);
      return t + 8 * D8;
    }

    // ---- efek ----
    const tok = (t, f, g) => { nada(t, f, g, .09, efek).frequency.exponentialRampToValueAtTime(f * .72, t + .07); desis(t, f * 3, 2, g * .6, .025, efek); };
    const FX = {
      kocok(t, lama = .72) { for (let w = 0; w < lama; w += .035 + Math.random() * .04) { desis(t + w, 1700 + Math.random() * 1800, 5, .5 + Math.random() * .35, .035, efek); nada(t + w, 480 + Math.random() * 420, .1, .04, efek, 'triangle'); } },
      jatuh(t) { [0, .075, .13, .165].forEach((w, i) => { tok(t + w, 520 - i * 40, .42 / (1 + i * .7)); desis(t + w, 2400, 3, .4 / (i + 1), .04, efek); }); },
      langkah(t, k = 0) { tok(t, 330 * Math.pow(2, NADA[k % 5] / 12), .34); },
      sampai(t) { tok(t, 260, .4); nada(t + .03, frek(5), .1, .35, efek); },
      terbang(t) { const b = desis(t, 400, 1.2, .5, .6, efek); b.frequency.exponentialRampToValueAtTime(2600, t + .5); },
      beli(t) { [5, 7, 10].forEach((d, i) => { nada(t + i * .08, frek(d), .18, .5, efek); nada(t + i * .08, frek(d) * 2.76, .04, .15, efek); }); },
      bangun(t) { [0, .16, .32].forEach(w => tok(t + w, 210, .5)); [5, 8, 10].forEach((d, i) => nada(t + .46 + i * .06, frek(d), .14, .6, efek)); },
      bayar(t) { [8, 6, 5].forEach((d, i) => nada(t + i * .1, frek(d - 3), .14, .3, efek, 'triangle')); },
      kartu(t) { desis(t, 3200, 1, .3, .12, efek); [5, 9].forEach((d, i) => nada(t + .1 + i * .1, frek(d), .14, .4, efek)); },
      giliran(t) { [5, 8].forEach((d, i) => nada(t + i * .12, frek(d), .15, .5, efek)); },
      menang(t) { [5, 6, 7, 8, 10, 8, 10].forEach((d, i) => { nada(t + i * .13, frek(d), .2, .7, efek); nada(t + i * .13, frek(d - 5), .1, .5, efek, 'triangle'); }); }
    };
    return { birama, FX, uji: { saron, angklung, suling } };
  }

  // ---- pengendali di halaman ----
  let set = { m: true, e: true, v: 50, s: 75 }; try { set = Object.assign(set, JSON.parse(localStorage.getItem('jn-suara'))); } catch (e) { /* penyimpanan diblokir: pakai bawaan */ }
  let ctx = null, gE, gM, A, n = 0, kapan = 0, jam = 0;
  const besar = () => set.m ? 1.2 * Math.pow(set.v / 100, 1.5) : 0;
  const besarEfek = () => set.e ? 1.155 * Math.pow(set.s / 100, 1.5) : 0;
  function siap() { // browser cuma mengizinkan suara setelah layar disentuh
    if (!ctx) {
      const C = root.AudioContext || root.webkitAudioContext; if (!C) return false;
      ctx = new C({ latencyHint: 'balanced' }); const tekan = ctx.createDynamicsCompressor(); tekan.threshold.value = -8; tekan.ratio.value = 3; tekan.knee.value = 12; tekan.connect(ctx.destination);
      gE = ctx.createGain(); gE.gain.value = besarEfek(); gE.connect(tekan); gM = ctx.createGain(); gM.gain.value = 0; gM.connect(tekan);
      A = alat(ctx, gE, gM); kapan = ctx.currentTime + .3; gM.gain.linearRampToValueAtTime(besar(), ctx.currentTime + 3);
      jam = setInterval(() => { if (ctx.state !== 'running' || !set.m || !set.v) { kapan = Math.max(kapan, ctx.currentTime + .1); return; } if (kapan < ctx.currentTime) kapan = ctx.currentTime + .1; while (kapan < ctx.currentTime + 1.2) kapan = A.birama(n++, kapan); }, 200);
    }
    if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
    return true;
  }
  if (root.document) {
    ['pointerup', 'keydown'].forEach(e => document.addEventListener(e, siap));
    document.addEventListener('visibilitychange', () => { if (!ctx) return; document.hidden ? ctx.suspend().catch(() => {}) : ctx.resume().catch(() => {}); });
  }
  root.Suara = {
    alat, set, taraf: () => ctx ? [gM.gain.value, gE.gain.value] : null,
    main(x, arg) { if (ctx && ctx.state === 'running' && set.e && !document.hidden) A.FX[x](ctx.currentTime + .005, arg); },
    atur(u) { Object.assign(set, u); try { localStorage.setItem('jn-suara', JSON.stringify(set)); } catch (e) { /* abaikan */ } if (siap()) { gM.gain.cancelScheduledValues(ctx.currentTime); gM.gain.setTargetAtTime(besar(), ctx.currentTime, .15); gE.gain.cancelScheduledValues(ctx.currentTime); gE.gain.setTargetAtTime(besarEfek(), ctx.currentTime, .01); } }
  };
})(window);
