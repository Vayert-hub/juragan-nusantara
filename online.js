// Room online tanpa server sendiri. Pesan lewat beberapa relay MQTT publik sekaligus, jadi satu mati game tetap jalan.
// Relay pertama di port 443 karena sebagian jaringan memblokir port lain.
// Relaynya terbuka, jadi isi pesan dienkripsi dan topiknya nggak bisa ditebak tanpa kode room. Semua kriptografi dari WebCrypto.
//   kode room -> PBKDF2 -> HKDF -> ID topik dan kunci AES-GCM, dua-duanya terpisah
//   tiap pemain punya kunci ECDSA P-256; ID pemain = sidik jari kunci publiknya
//   pesan = IV (12 byte) + AES-GCM( tanda tangan (64) + kunci publik (65) + JSON {n, c, g, d} )
//   n nomor urut yang selalu naik, c nomor sesi pengirim, g sesi-sesi yang dia dengar, d isi
// Isi baru dipakai kalau g memuat sesi kita. Rekaman lama nggak mungkin memuatnya, jadi HP yang baru masuk pun nggak ketipu.
// Pustaka MQTT baru diunduh waktu pertama kali bikin atau masuk room. Kalau gagal, boleh dicoba lagi.
const muatMqtt = () => {
  if (window.mqtt) return Promise.resolve();
  return new Promise((ok, gagal) => {
    const s = document.createElement('script'); s.src = window.JN_MQTT || 'https://cdn.jsdelivr.net/npm/mqtt@5.10.1/dist/mqtt.min.js';
    if (!window.JN_MQTT) { s.integrity = 'sha384-u4uqeACkFcoKl57rBQJHVGDd1pqhW4w8X3WjTu1ZksPdxoLqdt34jpoNkJisE25W'; s.crossOrigin = 'anonymous'; }
    s.onload = ok; s.onerror = () => { s.remove(); gagal(Error('pustaka online gagal dimuat')); }; document.head.append(s);
  });
};
window.claude = {
  use: async nama => {
    const SUB = window.crypto && crypto.subtle;
    if (nama !== 'room' || !SUB) return null;
    await muatMqtt();
    const RELAY = window.JN_RELAY || ['wss://mqtt.eclipseprojects.io:443/mqtt', 'wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
    // MAKS: pesan terbesar di simulasi 5.529 byte (6 pemain, nego dua pihak, nama huruf tiga byte)
    const DETAK = 2500, HILANG = 9000, MAKS = 7000, EC = { name: 'ECDSA', namedCurve: 'P-256' }, TTD = { name: 'ECDSA', hash: 'SHA-256' };
    const byte = s => new TextEncoder().encode(s), acak = n => crypto.getRandomValues(new Uint8Array(n));
    const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
    const gabung = (...L) => { const h = new Uint8Array(L.reduce((a, x) => a + x.length, 0)); let i = 0; for (const x of L) { h.set(x, i); i += x.length; } return h; };
    const sidik = async pub => b64(await SUB.digest('SHA-256', pub)).slice(0, 20);
    async function turunkan(kode) {
      const pokok = await SUB.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: byte('juragan-nusantara/v2'), iterations: 600000 }, await SUB.importKey('raw', byte(kode), 'PBKDF2', false, ['deriveBits']), 256);
      const k = await SUB.importKey('raw', pokok, 'HKDF', false, ['deriveBits', 'deriveKey']), info = x => ({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(32), info: byte(x) });
      const id = new Uint8Array(await SUB.deriveBits(info('topik'), k, 128));
      return { topik: 'juragan-nusantara/v2/' + [...id].map(x => x.toString(16).padStart(2, '0')).join(''), kunci: await SUB.deriveKey(info('isi'), k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']) };
    }
    // Kunci pemain. jwk dari simpanan dipakai lagi supaya orangnya tetap dikenali setelah reload.
    async function identitas(jwk) {
      let priv = null;
      if (jwk) try { priv = await SUB.importKey('jwk', jwk, EC, true, ['sign']); } catch (e) { jwk = null; }
      if (!jwk) { const q = await SUB.generateKey(EC, true, ['sign', 'verify']); priv = q.privateKey; jwk = await SUB.exportKey('jwk', priv); }
      const pub = new Uint8Array(await SUB.exportKey('raw', await SUB.importKey('jwk', { kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y }, EC, true, ['verify'])));
      return { jwk, priv, pub, id: await sidik(pub) };
    }
    const URUT = 'jn-urut', bacaUrut = () => { try { return +localStorage.getItem(URUT) || 0; } catch (e) { return 0; } }, simpanUrut = n => { try { localStorage.setItem(URUT, n); } catch (e) { /* penyimpanan diblokir */ } };
    return {
      join: async (kode, jwk) => {
        const [{ topik, kunci }, diri] = await Promise.all([turunkan(kode), identitas(jwk)]), saya = diri.id, sesi = b64(acak(6)), dasar = byte(topik + '\n'), aad = { additionalData: byte(topik) };
        return new Promise((beres, gagal) => {
          const lain = {}, nomor = {}, terbuka = {}, dengar = new Set(), ivKu = new Map(), ivLihat = new Set();
          const tidur = Date.now() - bacaUrut(); // jarak dari pesan terakhir HP ini, buat tahu reloadnya sebentar atau lama
          let aku = {}, urut = bacaUrut(), siap = false, detak = 0, gema = Date.now(), mau = false, sedang = null, antre = 0, baris = Promise.resolve();
          const orang = (p, d, k) => ({ peer: k, sameTab: k === sesi, isMe: p === saya, kind: 'viewer', guest: false, by: null, presence: d });
          const peers = () => [orang(saya, aku, sesi), ...Object.entries(lain).filter(([, v]) => v.hidup && v.d && Date.now() - v.t < HILANG).map(([k, v]) => orang(v.p, v.d, k))];
          const umumkan = () => dengar.forEach(f => f({ peers: peers() }));
          const ingat = (S, x) => { S.add(x); if (S.size > 400) S.delete(S.keys().next().value); };
          async function bungkus() {
            urut = Math.max(urut + 1, Date.now()); simpanUrut(urut);
            const g = Object.entries(lain).filter(([, v]) => Date.now() - v.t < HILANG).map(([k]) => k);
            const isi = gabung(diri.pub, byte(JSON.stringify({ n: urut, c: sesi, g, d: aku }))), ttd = new Uint8Array(await SUB.sign(TTD, diri.priv, gabung(dasar, isi)));
            const iv = acak(12); ivKu.set(b64(iv), Date.now()); if (ivKu.size > 40) ivKu.delete(ivKu.keys().next().value);
            return gabung(iv, new Uint8Array(await SUB.encrypt({ name: 'AES-GCM', iv, ...aad }, kunci, gabung(ttd, isi))));
          }
          // Permintaan kirim yang numpuk digabung: yang berangkat selalu isi terbaru
          const kirim = () => { mau = true; return sedang || (sedang = (async () => { while (mau) { mau = false; const m = await bungkus(); klien.forEach(k => { if (k.connected) k.publish(topik, m); }); } })().finally(() => { sedang = null; })); };
          // Buka dan periksa satu pesan. Balikan null kalau kuncinya, tanda tangannya, atau pemiliknya nggak cocok.
          async function buka(b) {
            const isi = new Uint8Array(await SUB.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12), ...aad }, kunci, b.subarray(12))), ttd = isi.subarray(0, 64), sisa = isi.subarray(64), pub = sisa.subarray(0, 65), kp = b64(pub);
            const o = terbuka[kp] || { p: await sidik(pub), k: await SUB.importKey('raw', pub, EC, false, ['verify']) };
            if (!await SUB.verify(TTD, o.k, ttd, gabung(dasar, sisa))) return null;
            if (Object.keys(terbuka).length < 60) terbuka[kp] = o;
            const m = JSON.parse(new TextDecoder().decode(sisa.subarray(65)));
            return m && Number.isSafeInteger(m.n) && typeof m.c === 'string' && m.c.length === 8 && Array.isArray(m.g) ? { ...m, p: o.p } : null;
          }
          async function olah(b) {
            const m = await buka(b); if (!m || m.c === sesi || m.n <= (nomor[m.p] || 0)) return;
            const t = Date.now(), d = m.d && typeof m.d === 'object' ? m.d : null; if (d && d.id !== undefined && d.id !== m.p) return; // ngaku jadi orang lain
            for (const k in lain) if (t - lain[k].t > 30000) delete lain[k];
            const ada = lain[m.c]; if (ada ? ada.p !== m.p : Object.keys(lain).length > 40) return;
            nomor[m.p] = m.n;
            const hidup = ada && ada.hidup || m.g.includes(sesi), baru = !ada || hidup && !ada.hidup || !ada.d;
            lain[m.c] = { p: m.p, t, hidup, d: hidup ? d : null };
            if (baru) kirim().catch(() => {});
            if (hidup) umumkan();
          }
          const klien = RELAY.map(url => {
            const k = window.mqtt.connect(url, { clientId: 'jn-' + b64(acak(9)), clean: true, keepalive: 20, connectTimeout: 8000, reconnectPeriod: 2000, queueQoSZero: false });
            k.on('connect', () => k.subscribe(topik, e => {
              if (e) return;
              kirim().catch(() => {});
              if (!siap) { siap = true; gema = Date.now(); detak = setInterval(() => { kirim().catch(() => {}); umumkan(); }, DETAK); beres(room); }
            }));
            k.on('message', (_, isi) => {
              if (isi.length > MAKS || isi.length < 170) return;
              const b = new Uint8Array(isi), iv = b64(b.subarray(0, 12)); // pesan kembar dari relay kedua diabaikan
              if (ivKu.has(iv)) { gema = Math.max(gema, ivKu.get(iv)); return; }
              if (ivLihat.has(iv) || antre > 200) return;
              ingat(ivLihat, iv); antre++; baris = baris.then(() => olah(b)).catch(() => {}).then(() => { antre--; });
            });
            k.on('error', () => {});
            return k;
          });
          const berhenti = () => { clearInterval(detak); klien.forEach(k => k.end(true)); dengar.clear(); };
          const room = {
            peers, connected: () => klien.some(k => k.connected), id: saya, kunci: diri.jwk, tidur,
            gema: () => gema, // jam kirim pesan kita yang terakhir balik dari relay: bukti kita kedengeran orang lain
            presence: async u => { for (const k in u) if (u[k] === null) delete aku[k]; else aku[k] = u[k]; aku = JSON.parse(JSON.stringify(aku)); setTimeout(umumkan); await kirim(); },
            onPeers: f => { dengar.add(f); setTimeout(umumkan); return () => dengar.delete(f); },
            leave: async () => { clearInterval(detak); dengar.clear(); aku = null; await kirim().catch(() => {}); setTimeout(berhenti, 300); }
          };
          setTimeout(() => { if (!siap) { berhenti(); gagal(Error('waktu habis')); } }, 20000);
        });
      }
    };
  }
};
