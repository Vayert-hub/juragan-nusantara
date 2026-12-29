// Room online tanpa server sendiri. Pesan lewat beberapa relay MQTT publik sekaligus, jadi satu mati game tetap jalan.
// Relay pertama di port 443 karena sebagian jaringan memblokir port lain.
// Relay ini terbuka: jangan pernah kirim data pribadi lewat sini, cukup nama panggilan dan keadaan papan.
window.claude = {
  use: async nama => {
    if (nama !== 'room' || !window.mqtt) return null;
    const RELAY = window.JN_RELAY || ['wss://mqtt.eclipseprojects.io:443/mqtt', 'wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
    const DETAK = 2500, HILANG = 9000, saya = Math.random().toString(36).slice(2, 12);
    return {
      join: kode => new Promise((beres, gagal) => {
        const topik = 'juragan-nusantara/v1/' + kode, lain = {}, dengar = new Set();
        let aku = {}, urut = 0, siap = false, detak = 0;
        const orang = (p, d) => ({ peer: p, sameTab: p === saya, isMe: p === saya, kind: 'viewer', guest: false, by: null, presence: d });
        const peers = () => [orang(saya, aku), ...Object.entries(lain).filter(([, v]) => v.d && Date.now() - v.t < HILANG).map(([k, v]) => orang(k, v.d))];
        const umumkan = () => dengar.forEach(f => f({ peers: peers() }));
        const nyambung = () => klien.some(k => k.connected);
        const kirim = () => { const m = JSON.stringify({ p: saya, n: ++urut, d: aku }); klien.forEach(k => { if (k.connected) k.publish(topik, m); }); };
        const klien = RELAY.map(url => {
          const k = window.mqtt.connect(url, { clientId: 'jn-' + saya + Math.random().toString(36).slice(2, 6), clean: true, keepalive: 20, connectTimeout: 8000, reconnectPeriod: 2000, queueQoSZero: false });
          k.on('connect', () => k.subscribe(topik, e => {
            if (e) return;
            kirim();
            if (!siap) { siap = true; detak = setInterval(() => { kirim(); umumkan(); }, DETAK); beres(room); }
          }));
          k.on('message', (_, isi) => {
            if (isi.length > 7000) return;
            let m; try { m = JSON.parse(isi.toString()); } catch (e) { return; }
            if (!m || typeof m.p !== 'string' || m.p.length > 20 || m.p === saya || !Number.isFinite(m.n)) return;
            const ada = lain[m.p]; // pesan kembar dari relay kedua atau yang telat diabaikan
            if (ada && m.n <= ada.n || !ada && Object.keys(lain).length > 40) return;
            const baru = !ada || !ada.d;
            lain[m.p] = { n: m.n, t: Date.now(), d: m.d && typeof m.d === 'object' ? m.d : null };
            if (baru) kirim();
            umumkan();
          });
          k.on('error', () => {});
          return k;
        });
        const berhenti = () => { clearInterval(detak); klien.forEach(k => k.end(true)); dengar.clear(); };
        const room = {
          peers, connected: nyambung,
          presence: async u => { for (const k in u) if (u[k] === null) delete aku[k]; else aku[k] = u[k]; aku = JSON.parse(JSON.stringify(aku)); kirim(); setTimeout(umumkan); },
          onPeers: f => { dengar.add(f); setTimeout(umumkan); return () => dengar.delete(f); },
          leave: async () => { clearInterval(detak); const m = JSON.stringify({ p: saya, n: ++urut, d: null }); klien.forEach(k => k.connected && k.publish(topik, m)); dengar.clear(); setTimeout(berhenti, 300); }
        };
        setTimeout(() => { if (!siap) { berhenti(); gagal(Error('waktu habis')); } }, 20000);
      })
    };
  }
};
