// Room online tanpa server sendiri. Pemain saling tersambung lewat WebRTC (PeerJS).
// Satu pemain jadi penghubung. Kalau dia keluar, pemain lain otomatis ambil alih.
window.claude = {
  use: async nama => {
    if (nama !== 'room' || !window.Peer || !window.RTCPeerConnection) return null;
    const AWAL = 'juragan-nusantara-', DETAK = 2500, HILANG = 9000, saya = Math.random().toString(36).slice(2, 12);
    return {
      join: kode => new Promise((beres, gagal) => {
        const idHub = AWAL + kode, lain = {}, dengar = new Set(), kabel = new Set();
        let peer = null, hub = false, nyambung = false, tutup = false, aku = {}, ulangT = 0, siap = false, kabar = 0;
        const orang = (p, d) => ({ peer: p, sameTab: p === saya, isMe: p === saya, kind: 'viewer', guest: false, by: null, presence: d });
        const peers = () => [orang(saya, aku), ...Object.entries(lain).filter(([, v]) => Date.now() - v.t < HILANG).map(([k, v]) => orang(k, v.d))];
        const umumkan = () => dengar.forEach(f => f({ peers: peers() }));
        const kirim = (k, m) => { try { if (k.open) k.send(m); } catch (e) { /* kabel putus ditangani event close */ } };
        const siarkan = (m, kecuali) => kabel.forEach(k => k !== kecuali && kirim(k, m));
        const terima = (m, dari) => {
          if (!m || typeof m.p !== 'string' || m.p.length > 20 || m.p === saya) return;
          if (m.x) delete lain[m.p]; else if (m.d && typeof m.d === 'object' && JSON.stringify(m.d).length < 6000) lain[m.p] = { d: m.d, t: Date.now() }; else return;
          if (dari) dari.nama = m.p;
          if (hub) siarkan(m, dari);
          umumkan();
        };
        const pasang = k => {
          k.on('open', () => { kabel.add(k); kirim(k, { p: saya, d: aku }); if (hub) for (const p in lain) kirim(k, { p, d: lain[p].d }); else tersambung(); });
          k.on('data', m => { kabar = Date.now(); terima(m, hub ? k : null); });
          const putus = () => { if (!kabel.delete(k)) return; if (hub) { if (k.nama) { delete lain[k.nama]; siarkan({ p: k.nama, x: 1 }); umumkan(); } } else ulang(); };
          k.on('close', putus); k.on('error', putus);
        };
        function tersambung() { nyambung = true; kabar = Date.now(); if (!siap) { siap = true; beres(room); } umumkan(); }
        function ulang() { nyambung = false; clearTimeout(ulangT); if (!tutup) ulangT = setTimeout(mulai, 400 + Math.random() * 1600); }
        function baru(id) { if (peer) { const lama = peer; peer = null; lama.destroy(); } kabel.clear(); return id ? new Peer(id, window.JN_PEER) : new Peer(window.JN_PEER); }
        function mulai() { // coba jadi penghubung dulu; kalau kode sudah dipakai, sambung ke penghubungnya
          if (tutup) return;
          const p = peer = baru(idHub);
          p.on('open', () => { if (peer !== p) return; hub = true; tersambung(); });
          p.on('connection', pasang);
          p.on('disconnected', () => { if (peer === p && !tutup) setTimeout(() => { try { if (peer === p && !p.destroyed) p.reconnect(); } catch (e) { ulang(); } }, 1500); });
          p.on('error', e => { if (peer !== p) return; if (e.type === 'unavailable-id' && !hub) ikut(); else if (!hub || p.destroyed) ulang(); });
        }
        function ikut() {
          hub = false; const p = peer = baru();
          p.on('open', () => { if (peer !== p) return; pasang(p.connect(idHub, { reliable: true })); clearTimeout(ulangT); ulangT = setTimeout(() => { if (peer === p && !nyambung) ulang(); }, 7000); });
          p.on('error', () => { if (peer === p && !nyambung) ulang(); });
        }
        // Tab yang ditutup mendadak nggak selalu ngirim tanda putus, jadi penghubung yang diam dianggap hilang
        const detak = setInterval(() => { if (nyambung && !hub && Date.now() - kabar > 8000) return ulang(); siarkan({ p: saya, d: aku }); umumkan(); }, DETAK);
        const berhenti = () => { tutup = true; clearInterval(detak); clearTimeout(ulangT); if (peer) peer.destroy(); dengar.clear(); };
        const room = {
          peers, connected: () => nyambung,
          presence: async u => { for (const k in u) if (u[k] === null) delete aku[k]; else aku[k] = u[k]; aku = JSON.parse(JSON.stringify(aku)); siarkan({ p: saya, d: aku }); setTimeout(umumkan); },
          onPeers: f => { dengar.add(f); setTimeout(umumkan); return () => dengar.delete(f); },
          leave: async () => { siarkan({ p: saya, x: 1 }); setTimeout(berhenti, 150); }
        };
        setTimeout(() => { if (!siap) { berhenti(); gagal(Error('waktu habis')); } }, 20000);
        mulai();
      })
    };
  }
};
