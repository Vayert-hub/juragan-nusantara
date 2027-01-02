// Catatan anonim: kejadian apa, bukan siapa. Selama alamat atau kunci kosong, nggak ada permintaan jaringan sama sekali.
(function (root) {
  // Alamat dan kunci publik layanan analitik diisi di sini, dua-duanya wajib. Kuncinya ikut kebuka di halaman, jadi pakai kunci publik (kirim saja), bukan kunci rahasia.
  const SETELAN = { alamat: 'https://us.i.posthog.com/i/v0/e/', kunci: 'phc_BAQw4hUJFE7zbWyiGzTdShaGb64g8TxQPJBB7QiqAbjw' };

  // Cuma isi di daftar ini yang boleh lewat; sisanya dibuang. Nama, kode room, kunci, ID pemain, isi state, dan URL nggak boleh masuk daftar.
  const angka = x => Number.isFinite(x) ? Math.round(x) : undefined, pilihan = (...L) => x => L.includes(x) ? x : undefined;
  const DASAR = {
    versi: x => /^\d+\.\d+\.\d+$/.test(x) ? x : undefined, mode: pilihan('bot', 'satu_layar', 'online_tuan', 'online_tamu', 'menu'), tampilan: pilihan('2D', '3D'),
    orang: angka, bot: angka, tingkat_bot: pilihan('tanpa_bot', 'easy', 'medium', 'hard', 'wni', 'campur'), ronde: angka, durasi: angka
  };
  const KEJADIAN = {
    gim_mulai: DASAR, gim_selesai: DASAR, gim_ditinggal: DASAR,
    room_gagal: { versi: DASAR.versi, alasan: pilihan('browser_lama', 'online_mati', 'gagal_masuk', 'nggak_ketemu') },
    error: { versi: DASAR.versi, mode: DASAR.mode, tampilan: DASAR.tampilan, pesan: bersihkan, berkas: x => (/([\w-]+\.js)(?:[?#:]|$)/.exec(String(x)) || [, 'index.html'])[1] }
  };
  const SESI = [...crypto.getRandomValues(new Uint8Array(12))].map(x => x.toString(16).padStart(2, '0')).join(''); // baru tiap halaman dibuka, nggak disimpan
  const dilarang = () => navigator.doNotTrack === '1' || root.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  const lokal = h => /^(localhost|127\.0\.0\.1|\[::1\])$/.test(h);
  let D = { rahasia: () => [] }, sudah = new Set();

  function dimatikan() { try { return localStorage.getItem('jn-catat') === 'false'; } catch (e) { return false; } }
  // Pesan error bisa kebawa isi halaman, jadi tautan, teks dalam kutip, kode panjang, dan nama pemain dibuang dulu
  function bersihkan(x) {
    let s = String(x).slice(0, 400);
    D.rahasia().filter(Boolean).map(String).sort((a, b) => b.length - a.length).forEach(r => { s = s.split(r).join('*'); });
    return s.replace(/\b[a-z][a-z+.-]*:\/\/\S+/gi, '*').replace(/"[^"]*"|'[^']*'|`[^`]*`|“[^”]*”/g, '*').replace(/\?\S+/g, '*').replace(/[\w-]{20,}|\b[A-Z0-9]{4}-?[A-Z0-9]{4}\b/g, '*').slice(0, 120);
  }
  function aktif() { if (!SETELAN.alamat || !SETELAN.kunci || dilarang() || dimatikan()) return false; try { return !lokal(location.hostname) || lokal(new URL(SETELAN.alamat).hostname); } catch (e) { return false; } }
  // Satu-satunya jalan keluar. Gagal kirim didiamkan: gimnya nggak boleh keganggu.
  function kirim(nama, isi) {
    try {
      const daftar = KEJADIAN[nama]; if (!daftar || !aktif()) return;
      const properties = {}; for (const k in daftar) { const v = isi && isi[k] !== undefined ? daftar[k](isi[k]) : undefined; if (v !== undefined) properties[k] = v; }
      if (nama === 'error') { const id = properties.pesan + properties.berkas; if (sudah.has(id) || sudah.size >= 5) return; sudah.add(id); }
      // $...: minta PostHog nggak bikin profil orang, nggak nebak lokasi, dan nggak nyimpen alamat IP
      Object.assign(properties, { $process_person_profile: false, $geoip_disable: true, $ip: '0.0.0.0' });
      fetch(SETELAN.alamat, { method: 'POST', body: JSON.stringify({ api_key: SETELAN.kunci, event: nama, distinct_id: SESI, properties }), headers: { 'Content-Type': 'text/plain' }, keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' }).catch(() => {});
    } catch (e) { /* diam */ }
  }
  root.Catat = {
    kirim, siap: d => { D = d; }, // d: {rahasia()} daftar teks yang wajib dicoret dari pesan error
    panel: () => `<section class="vol"><label class="saklar"><span>Catatan anonim<small>${dilarang() ? 'Mati, karena browser lo minta nggak dilacak.' : 'Ngirim jalannya gim tanpa nama dan kode room, biar ketahuan bagian mana yang perlu dibenerin.'}</small></span><input type="checkbox" id="scatat" ${dilarang() || dimatikan() ? '' : 'checked'} ${dilarang() ? 'disabled' : ''}></label></section>`,
    atur: b => { try { b ? localStorage.removeItem('jn-catat') : localStorage.setItem('jn-catat', 'false'); } catch (e) { /* mode privat */ } }
  };
})(window);
