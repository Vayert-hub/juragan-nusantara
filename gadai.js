// Tampilan gadai, tebus, dan jual bangunan. Cuma menampilkan angka; validasi dan eksekusinya ada di engine.js.
(function(){
  const T=G.T,REG=G.REG,LV=G.LV;let fmt,lembar;
  // Tombol di kartu kota
  const tombol=(S,i)=>S.g[i]?S.f==='utang'?'':`<button data-a="tanya" data-j="tebus" data-g="${i}">Tebus ${fmt(G.tebus(i))}</button>`:S.l[i]?`<button data-a="tanya" data-j="bongkar" data-g="${i}">Jual satu bangunan, dapat ${fmt(G.hasilBongkar(S,i))}</button>`:G.bolehGadai(S,i)?`<button data-a="tanya" data-j="gadai" data-g="${i}">Gadai, dapat ${fmt(G.gadai(i))}</button>`:G.bisaGadai(S,i)?'<p>Gadai nggak nutup utangnya, harus dijual.</p>':'<p>Mau gadai? Jual dulu semua bangunan di komplek ini.</p>';
  // Semua kota milik pemain yang lagi giliran, dengan status dan biayanya
  function panel(S){
    const P=S.pl[S.t],m=G.milik(S,S.t).sort((a,b)=>S.g[a]-S.g[b]||T[b].p-T[a].p),kr=S.f==='beli'?T[P.p].p-P.m:0,sudah={};
    const tb=(j,t,isi,u)=>`<button class="${u||''}" data-a="tanya" data-j="${j}" data-g="${t}" data-d="1">${isi}</button>`;
    lembar(`<h2>Gadai kota</h2><p>${kr>0?`Kurang <b>${fmt(kr)}</b> buat beli ${T[P.p].n}. `:''}Uang lo ${fmt(P.m)}, bisa cair ${fmt(G.danaGadai(S,S.t))} lagi dari gadai.</p><div class="gd">${m.map(t=>{const ada=G.sekomplek(t).some(q=>S.l[q]),r=T[t].r,dulu=ada&&!sudah[r];if(ada)sudah[r]=1;
      return`<div style="--c:${r?REG[r].c:'#0b7285'}"><span><b>${T[t].n}</b><i class="${S.g[t]?'x':''}">${S.g[t]?'Digadai':'Aktif'}</i><small>Harga ${fmt(T[t].p)}${ada?S.l[t]?' · '+LV[S.l[t]]:'':`<br>Gadai ${fmt(G.gadai(t))}<br>Tebus ${fmt(G.tebus(t))}`}</small></span>${S.g[t]?S.f==='utang'?'':tb('tebus',t,'Tebus'):ada?dulu?tb('bongkarsemua',t,'Jual bangunan'):'':G.bolehGadai(S,t)?tb('gadai',t,'Gadai','u'):'<em>Nggak nutup utang</em>'}</div>`}).join('')}</div><p>Kota yang digadai tetap punya lo, tapi nggak narik sewa. Komplek yang ada bangunannya baru bisa digadai setelah bangunannya dijual.</p>`);
  }
  // Konfirmasi dengan rincian. Angkanya cuma buat dibaca: yang dihitung dan dicek tetap di engine.
  function tanya(S,j,t,d){
    const P=S.pl[S.t],x=T[t],h=G.gadai(t),b=G.tebus(t),semua=j==='bongkarsemua',q=semua?G.sekomplek(t).filter(i=>S.o[i]===S.t&&S.l[i]):[t],hb=j==='jual'?G.jual(S,t):j.startsWith('bongkar')?q.reduce((a,i)=>a+G.hasilBongkar(S,i,semua?S.l[i]:1),0):0,n=j==='gadai'?h:j==='tebus'?-b:hb,akhir=P.m+n;
    const biaya=[['Harga dasar',x.p],['Nilai gadai',h],['Bunga penebusan',b-h],[j==='tebus'?'Total yang dibayar':'Total biaya tebus nanti',b]],isi=j==='jual'?[['Harga dasar',x.p],[S.g[t]?'Sisa setelah tebusan':S.l[t]?`Harga jual, ${LV[S.l[t]]}`:'Harga jual ke bank',hb]]:j.startsWith('bongkar')?q.map(i=>[`${T[i].n}, ${LV[S.l[i]]}`,G.hasilBongkar(S,i,semua?S.l[i]:1)]):biaya;
    const judul={jual:`Jual ${x.n} ke bank?`,gadai:`Gadaikan ${x.n}?`,tebus:`Tebus ${x.n}?`,bongkar:`Jual bangunan di ${x.n}?`,bongkarsemua:`Jual semua bangunan di ${x.r?REG[x.r].n:x.n}?`}[j],ket={jual:`${x.n} jadi kosong lagi dan bisa dibeli siapa aja.`,gadai:`Lo nggak dapat sewa ${fmt(G.sewa(S,t))} dari sini sampai ditebus.`,tebus:`${x.n} langsung narik sewa lagi.`,bongkar:'Sewanya turun satu tingkat.',bongkarsemua:'Setelah ini kota-kotanya bisa digadai.'}[j];
    lembar(`<h2>${judul}</h2><p>${ket}</p><table class="tab"><tbody>${[...isi,['Saldo sekarang',P.m],['Saldo setelahnya',akhir]].map(([k,v],i,a)=>`<tr class="${i===a.length-1?(v<0?'kini':'tot'):''}"><td>${k}</td><td>${v<0?'Kurang '+fmt(-v):fmt(v)}</td></tr>`).join('')}</tbody></table><div class="dua"><button class="u" data-a="${j}" data-g="${t}" ${d?'data-d="1"':''} ${akhir<0?'disabled':''}>${akhir<0?'Uang kurang':{jual:'Jual',gadai:'Gadaikan',tebus:'Tebus',bongkar:'Jual',bongkarsemua:'Jual semua'}[j]}</button><button data-a="${S.f==='utang'?'krisis':d?'aset':'tutup'}">Kembali</button></div>`);
  }
  window.Gadai={siap(d){({fmt,lembar}=d)},panel,tanya,tombol};
})();
