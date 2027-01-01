// Tampilan krisis keuangan dan kebangkrutan. Cuma menampilkan angka; aturan, validasi, dan eksekusinya ada di engine.js.
(function(){
  const T=G.T,REG=G.REG,LV=G.LV;let fmt,esc,lembar,lencana,rupa;
  const nama=(S,i)=>esc(S.pl[i].n),ke=(S,i)=>i>=0?nama(S,i):'bank';
  const tabel=L=>`<table class="tab"><tbody>${L.map(([k,v,c])=>`<tr class="${c||''}"><td>${k}</td><td>${v}</td></tr>`).join('')}</tbody></table>`;
  const dijual=(S,L)=>L.reduce((a,t)=>a+(S.l[t]?G.hasilBongkar(S,t,S.l[t]):0),0);
  // Dasbor penyelamatan: kebuka sendiri tiap keadaan berubah selama utangnya belum lunas
  function panel(S){
    const i=S.t,P=S.pl[i],m=G.milik(S,i).sort((a,b)=>G.jual(S,a)-G.jual(S,b)),[n,k,w]=S.ut[0],total=G.totalUtang(S),bisa=G.bisaSelamat(S),tukar=(m.length||P.j)&&S.pl.some((_,j)=>G.bisaAjak(S,j));
    const tb=(j,t,isi)=>`<button data-a="tanya" data-j="${j}" data-g="${t}">${isi}</button>`;
    lembar(`<h2>Krisis keuangan</h2><p>Lo harus bayar <b>${fmt(n)}</b> ke ${ke(S,k)} buat ${esc(w)}. ${bisa?'Cari dana dulu. Begitu uangnya cukup, langsung kebayar sendiri.':`Semua aset dijual pun cuma jadi ${fmt(G.mampu(S,i))}. ${tukar?'Sisa jalannya tukar aset.':'Nggak ada jalan lagi.'}`}</p>`
      +tabel([['Saldo lo',fmt(P.m)],...(S.ut.length>1?[['Harus dibayar sekarang',fmt(n)]]:[]),['Total utang',fmt(total)],['Kekurangan',fmt(Math.max(0,total-P.m)),'kini'],['Taksiran nilai aset',fmt(G.harta(S,i)-P.m)],['Bisa cair dari gadai',fmt(G.danaGadai(S,i))],['Bisa cair dari bangunan',fmt(dijual(S,m))]])
      +(tukar?`<button class="${bisa?'':'u'}" data-a="dagang">Ajak tukar aset</button>`:'')+(bisa?'':'<button class="bahaya" data-a="cekpailit">Lihat proses bangkrut</button>')
      +`<div class="gd kr">${m.map(t=>`<div style="--c:${T[t].r?REG[T[t].r].c:'#0b7285'}"><span><b>${T[t].n}</b>${S.g[t]?'<i class="x">Digadai</i>':S.l[t]?`<i>${LV[S.l[t]]}</i>`:''}</span><p>${G.bolehGadai(S,t)?tb('gadai',t,'Gadai<br>+'+fmt(G.gadai(t))):''}${S.l[t]?tb('bongkar',t,`Jual ${S.l[t]===3?'hotel':'rumah'}<br>+${fmt(G.hasilBongkar(S,t))}`):''}${tb('jual',t,'Jual kota<br>+'+fmt(G.jual(S,t)))}</p></div>`).join('')}</div>`);
  }
  // Rincian sebelum bangkrut diterapkan. Nggak ada tombol buat ngebatalin utangnya.
  function cek(S){
    const i=S.t,P=S.pl[i],m=G.milik(S,i),[,k0,w]=S.ut[0],b=dijual(S,m),uang=P.m+b,gd=m.filter(t=>S.g[t]),bg=m.filter(t=>S.l[t]);
    lembar(`<div class="pl">${lencana(rupa(i))}<h2>${nama(S,i)} bangkrut?</h2></div>`+tabel([['Penyebab',esc(w)],['Kreditur',ke(S,k0)],['Total utang',fmt(G.totalUtang(S))],['Saldo terakhir',fmt(P.m)]])
      +`<h3>Aset lo</h3><p>${m.length?m.map(t=>T[t].n).join(', '):'Nggak ada.'}</p>${gd.length?`<h3>Lagi digadai</h3><p>${gd.map(t=>`${T[t].n}, tebusan ${fmt(G.tebus(t))}`).join('<br>')}</p>`:''}${bg.length?`<h3>Bangunan</h3><p>${bg.map(t=>`${T[t].n}, ${LV[S.l[t]]}`).join('<br>')}</p>`:''}`
      +`<h3>Dibagi ke mana</h3><p>${b?`Bangunan dijual ke bank ${fmt(b)}. `:''}${k0>=0?`Uang ${fmt(uang)}${m.length?`, ${m.length} properti`:''}${P.j?`, ${P.j} kartu jalan tikus`:''} pindah ke ${ke(S,k0)}.${gd.length?' Kota yang digadai tetap berstatus gadai.':''}`:`Uang ${fmt(uang)} masuk kas.${m.length?` ${m.length} properti balik ke bank dan bisa dibeli lagi.`:''}`}</p>`
      +`<button class="bahaya" data-a="pailit">Nyatakan bangkrut</button><button data-a="krisis">Kembali ke keuangan</button>`);
  }
  // Satu catatan kebangkrutan dari S.bk, dipakai di pengumuman, kartu pemain, dan riwayat
  const catatan=(S,b)=>tabel([['Penyebab',esc(b.w)],['Kreditur',ke(S,b.ke)],['Utang',fmt(b.n)],['Saldo terakhir',fmt(b.m)],['Uang yang diserahkan',fmt(b.u)]])+(b.t.length?`<p><b>${b.ke>=0?`Pindah ke ${nama(S,b.ke)}`:'Balik ke bank'}:</b> ${b.t.map(t=>T[t].n).join(', ')}.${b.l.length?` Bangunan di ${b.l.map(x=>T[x[0]].n).join(', ')} dijual ke bank.`:''}</p>`:'')
    +(b.ke>=0&&b.g.length?`<p><b>Masih digadai:</b> ${b.g.map(t=>`${T[t].n}, tebusan ${fmt(G.tebus(t))}`).join('; ')}.</p>`:'');
  const umum=(S,b)=>lembar(`<div class="pl">${lencana(rupa(b.i))}<h2>${nama(S,b.i)} bangkrut</h2></div>${catatan(S,b)}`);
  const riwayat=S=>S.bk.length?`<h3>Kebangkrutan</h3>${S.bk.map(b=>`<p><b>${nama(S,b.i)}</b>, ronde ${b.r}</p>${catatan(S,b)}`).join('')}`:'';
  window.Krisis={siap(d){({fmt,esc,lembar,lencana,rupa}=d)},panel,cek,catatan,umum,riwayat};
})();
