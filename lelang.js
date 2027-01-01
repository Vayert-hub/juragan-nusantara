// Tampilan lelang. Cuma menggambar state dan meneruskan pilihan pemain; aturan dan validasinya ada di engine.js.
(function(){
  const $=id=>document.getElementById(id);
  let D,S=null,sesi='',terakhir='',pilih=-1,jam=0;
  const kursi=()=>D.kursiku(S); // nomor pemain yang dikendalikan HP ini
  const mundur=i=>!!S.ll.m[i],bisa=i=>G.bisaLelang(S,i);
  function bangun(){
    const t=S.ll.t,x=G.T[t],r=x.r&&G.REG[x.r];
    $('isilelang').innerHTML=`<header style="background:${r?r.c:'#0b7285'}"><div><span>Lelang${r?' · Komplek '+r.n:''}</span><h2>${x.n}</h2></div><div id="llj" role="timer" aria-label="Sisa waktu"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle id="llc" cx="22" cy="22" r="19" pathLength="100"/></svg><b id="lld"></b></div></header>
      <p class="llk">Harga awal <b>${D.fmt(S.ll.a)}</b> · normal ${D.fmt(x.p)}<br>Sewa awal ${D.fmt(G.sewa(S,t))}</p>
      <div id="llt" aria-live="polite"></div><div id="llp"></div>
      <div id="llf"><div class="llr"><button type="button" data-n="-5" aria-label="Kurangi 5 juta">−</button><label><span>Rp</span><input id="lln" type="number" inputmode="numeric" step="5" aria-label="Nominal tawaran dalam juta rupiah"><span>jt</span></label><button type="button" data-n="5" aria-label="Tambah 5 juta">+</button></div>
      <div class="llq"><button type="button" data-n="10">+10 jt</button><button type="button" data-n="25">+25 jt</button><button type="button" data-n="50">+50 jt</button></div>
      <div class="dua"><button type="button" class="u" id="llb"></button><button type="button" id="llm">Mundur</button></div></div><p id="lls"></p>`;
    $('lln').value=S.ll.a;$('lln').oninput=tombol;
    $('lln').onkeydown=e=>{if(e.key==='Enter')$('llb').click()};
    $('llf').onclick=e=>{const b=e.target.closest('[data-n]');if(!b)return;const lo=G.minLelang(S),hi=S.pl[pilih]?S.pl[pilih].m:lo;$('lln').value=Math.max(lo,Math.min(hi,(+$('lln').value||lo)+ +b.dataset.n));tombol()};
    $('llb').onclick=()=>kirim('tawarlelang',Math.round(+$('lln').value));
    $('llm').onclick=()=>kirim('mundur');
    $('llp').onclick=e=>{const b=e.target.closest('[data-i]');if(b&&kursi().includes(+b.dataset.i)){pilih=+b.dataset.i;gambar()}};
  }
  function kirim(a,n){if($('llb').disabled&&a==='tawarlelang')return;$('llb').disabled=$('llm').disabled=true;D.kirim(a,n,pilih)}
  function tombol(){
    const n=+$('lln').value,lo=G.minLelang(S),P=S.pl[pilih],ya=!!P&&bisa(pilih)&&Number.isInteger(n)&&n>=lo&&n<=P.m;
    $('llb').disabled=!ya;$('llb').textContent=P&&n>P.m?'Uang nggak cukup':n<lo?`Minimal ${D.fmt(lo)}`:`Tawar ${D.fmt(n)}`;
  }
  function gambar(){
    const w=S.ll,K=kursi(),lo=G.minLelang(S);
    if(!K.includes(pilih)||!bisa(pilih)&&K.some(bisa))pilih=K.find(bisa)??K[0]??-1;
    $('llt').innerHTML=w.i<0?`<span class="kosong">Belum ada tawaran</span>`:`${D.lencana(D.rupa(w.i))}<span><small>Tawaran tertinggi</small><b>${D.fmt(w.h)}</b><em>${D.esc(D.nm(w.i))}</em></span>`;
    const kunci=w.k+':'+w.n;if(w.n&&kunci!==terakhir&&!D.tenang)$('llt').animate([{transform:'scale(.9)',background:'#ffe066'},{transform:'scale(1.06)',background:'#ffe066',offset:.45},{transform:'none'}],{duration:480,easing:'ease-out'});terakhir=kunci;
    const ganti=K.length>1;
    $('llp').innerHTML=S.pl.map((p,i)=>p.x?'':`<${ganti&&K.includes(i)?'button type="button"':'div'} class="llo ${i===w.i?'atas':''} ${mundur(i)?'mati':''} ${ganti&&i===pilih?'kini':''}" data-i="${i}">${D.lencana(D.rupa(i))}<span><b>${D.esc(p.n)}</b>${D.fmt(p.m)}<em>${i===w.i?'Tertinggi':mundur(i)?'Mundur':p.m<lo?'Uang kurang':D.putus(i)?'Putus':''}</em></span></${ganti&&K.includes(i)?'button':'div'}>`).join('');
    const ikut=K.some(i=>bisa(i)||i===w.i);$('llf').hidden=!ikut;
    if(ikut){if(+$('lln').value<lo&&document.activeElement!==$('lln'))$('lln').value=lo;$('lln').min=lo;tombol();$('llm').disabled=!bisa(pilih);if(ganti)$('llm').textContent='Mundur: '+D.nm(pilih)}
    $('lls').textContent=!K.length?'Lo lagi nonton.':!ikut?(K.every(mundur)?'Lo udah mundur. Tunggu hasilnya.':'Uang lo nggak cukup buat ikut.'):K.includes(w.i)&&!ganti?'Lo penawar tertinggi.':ganti?'Ketuk nama pemain buat ganti penawar.':'';
  }
  function detik(){
    if($('lelang').hidden||!S)return clearInterval(jam);
    const s=Math.max(0,D.sisa()),T=D.lama(S);$('lld').textContent=s>0?Math.ceil(s/1000):'0';$('llj').classList.toggle('mepet',s<4000);if(s<=0&&D.sisa()<-2500)$('lls').textContent='Nunggu tuan rumah nutup lelang.';$('llc').style.strokeDasharray=`${Math.min(100,s/T*100)} 100`;
  }
  window.Lelang={
    siap(d){D=d},
    tampil(s){
      S=s;const baru=S.ll.k+':'+S.e+':'+S.ll.t;
      if(baru!==sesi||$('lelang').hidden||!$('lln')){sesi=baru;terakhir='';pilih=-1;bangun()}
      $('lelang').hidden=false;gambar();clearInterval(jam);jam=setInterval(detik,200);detik();
    },
    // Dipanggil sekali waktu lelang selesai: w = data lelang terakhir, n = harga akhir
    async hasil(w,juara,n,pl,tunda){
      clearInterval(jam);const x=G.T[w.t],r=x.r&&G.REG[x.r],kotak=$('isilelang');$('lelang').hidden=false;sesi='';
      const P=pl[juara];
      kotak.innerHTML=`<header style="background:${r?r.c:'#0b7285'}"><div><span>Hasil lelang</span><h2>${x.n}</h2></div></header><div class="llh">${P?`${D.lencana(P.w)}<b>${D.esc(P.n)} menang!</b><div class="lla"><span>${D.fmt(P.m+n)}</span><i>−${D.fmt(n)}</i><strong>${D.fmt(P.m)}</strong></div><small>Uangnya dibayar ke bank. ${x.n} jadi milik ${D.esc(P.n)}.</small>`:`<b>Nggak ada yang nawar</b><small>${x.n} tetap belum ada yang punya.</small>`}</div>`;
      const u=kotak.querySelector('.lla i');if(u&&!D.tenang)u.animate([{opacity:0,transform:'translateY(-14px)'},{opacity:1,transform:'none',offset:.4},{opacity:1}],{duration:900});
      await tunda();this.tutup();
    },
    tutup(){clearInterval(jam);$('lelang').hidden=true;$('isilelang').replaceChildren();sesi=''}
  };
})();
