// Otak kamera papan 3D. Murni hitungan: nggak kenal Three.js, DOM, aturan main, atau jaringan.
// Kamera otomatis punya lima mode. Selama pemain geser atau zoom sendiri, kamera otomatis cuma nyimpen tujuannya
// dan nggak rebutan; kendalinya balik waktu kocokan berikutnya atau waktu tombol reset ditekan.
(function (root) {
  const jepit = (v, a, b) => Math.max(a, Math.min(b, v)), R = Math.SQRT1_2;
  // Setelan gerak kamera. T: kira-kira separuh waktu tempuh dalam detik, dikali LAMA sesuai pilihan pemain.
  const ATUR = { T: { papan: .46, pemain: .42, petak: .36, ikut: .26, nampan: .26, tombol: .14 }, LAMA: { singkat: .55, sedang: 1, panjang: 1.7 }, JAUHLABEL: 6.4, TEPI: 5 };

  function buat(o) { // o.laju(): pengali kecepatan, o.tenang(): kurangi gerakan, o.set(): {kamera, lama}
    const K = { x: 0, z: .2, h: 13, y: 27 }, V = { x: 0, z: 0, h: 0, y: 0 };
    let a = 1, tinggi = 600, mode = 'papan', pusat = [0, 0], manual = null, sentuh = false, kunci = true;
    // h: separuh tinggi pandangan dalam satuan petak
    const hPapan = () => Math.max(7.35 / a, 6.9), hMin = () => Math.max(1.8, 1.75 / a);
    const hDekat = () => Math.min(ATUR.JAUHLABEL, Math.max(hMin(), 2.6, 2 / a, tinggi / 176));
    const hMode = m => m === 'papan' ? hPapan() : m === 'pemain' ? Math.min(6.1, hDekat() * 1.35) : m === 'petak' ? Math.max(hMin(), hDekat() * .84) : hDekat();
    const kemiringan = h => 17 + 10 * jepit((h - ATUR.JAUHLABEL) / Math.max(.1, hPapan() - ATUR.JAUHLABEL), 0, 1);
    // makin jauh zoom-nya, makin sempit ruang gesernya, jadi papan nggak pernah kabur dari layar
    const batas = (x, z, h) => { const l = jepit((hPapan() - h) * 1.5, 0, ATUR.TEPI); return [jepit(x, -l, l), jepit(z, -l, l)]; };
    const modeKini = () => kunci ? 'papan' : mode;
    function tujuan() {
      if (manual) return { x: manual.x, z: manual.z, h: manual.h, y: kemiringan(manual.h) };
      const m = modeKini(), h = hMode(m);
      return m === 'papan' ? { x: 0, z: .1, h, y: 27 } : { x: pusat[0], z: pusat[1], h, y: kemiringan(h) };
    }
    // geseran jari dalam piksel jadi geseran papan
    const dunia = (dx, dy) => { const s = 2 * K.h / tinggi, sp = K.y / Math.hypot(K.y, 20); return [(dx * R + dy * R / sp) * s, (-dx * R + dy * R / sp) * s]; };
    const pegang = () => manual || (manual = { x: K.x, z: K.z, h: K.h });
    return {
      K, hDekat, hPapan, hMin, tujuan,
      ukur(w, t) { a = w / t; tinggi = t; if (manual) { manual.h = jepit(manual.h, hMin(), hPapan()); [manual.x, manual.z] = batas(manual.x, manual.z, manual.h); } },
      ke(m, p) { mode = m; if (p) pusat = p; },
      pusat: () => pusat, mode: () => manual ? 'manual' : modeKini(), asli: () => mode,
      kunci(b) { if (b === kunci) return; kunci = b; manual = null; }, // true: kamera ikut dimatiin, diam di papan utuh
      sentuh(b) { sentuh = b; }, // selama jari nempel, kamera persis ngikut jari
      otomatis() { if (!sentuh && !kunci) manual = null; },
      reset() { manual = null; },
      geser(dx, dy) { const m = pegang(), [x, z] = dunia(dx, dy); [m.x, m.z] = batas(m.x - x, m.z - z, m.h); },
      // f < 1 mendekat. (dx, dy) titik yang ditahan di tempat, dihitung dari tengah layar
      zoom(f, dx = 0, dy = 0) { const m = pegang(), h = jepit(m.h * f, hMin(), hPapan()), q = 1 - h / m.h, [x, z] = dunia(dx, dy); m.h = h; [m.x, m.z] = batas(m.x + x * q, m.z + z * q, h); },
      // Pegas teredam kritis: kecepatan yang lagi jalan kebawa, jadi ganti tujuan di tengah jalan tetap mulus
      langkah(dt) {
        const g = tujuan(), s = o.set(), langsung = manual ? sentuh : !s.kamera; let beda = 0;
        const T = manual ? ATUR.T.tombol : o.tenang() ? .03 : ATUR.T[modeKini()] * (ATUR.LAMA[s.lama] || 1) / Math.min(3, o.laju());
        for (const q of ['x', 'z', 'h', 'y']) {
          const d = K[q] - g[q]; beda += Math.abs(d);
          if (langsung) { K[q] = g[q]; V[q] = 0; continue; }
          const w = 2 / T, x = w * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), m = (V[q] + w * d) * dt;
          V[q] = (V[q] - w * m) * e; K[q] = g[q] + (d + m) * e;
          if (Math.abs(K[q] - g[q]) < .002 && Math.abs(V[q]) < .02) { K[q] = g[q]; V[q] = 0; }
        }
        return beda;
      },
      dekat() { const g = tujuan(); return Math.hypot(g.x - K.x, g.z - K.z) < .25 + K.h * .03 && Math.abs(g.h - K.h) < .5; }
    };
  }
  root.Kamera = { buat, ATUR };
})(typeof window === 'undefined' ? globalThis : window);
