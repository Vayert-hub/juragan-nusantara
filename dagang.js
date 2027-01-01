// Tampilan tukar aset. Cuma menyusun dan menggambar tawaran; aturan, validasi, dan eksekusinya ada di engine.js.
(function(){
  const $=id=>document.getElementById(id);
  let D,S=null,draf=null,jam=0;
  const mati=()=>clearInterval(jam),nama=i=>D.esc(D.nm(i)),warna=t=>G.T[t].r?G.REG[G.T[t].r].c:'#0b7285';
  const ket=t=>S.g[t]?'digadai':S.l[t]?G.LV[S.l[t]]:'';
  const aset=(t,x)=>`<li style="--c:${warna(t)}"><span><b>${G.T[t].n}</b><small>${[ket(t),D.fmt(G.isi(S,t))].filter(Boolean).join(' · ')}</small></span>${x===undefined?'':`<button type="button" data-x="${x}" data-t="${t}" aria-label="Keluarkan ${G.T[t].n}">×</button>`}</li>`;
  // Satu kolom penawaran. e = nomor sisi kalau bisa diedit.
  function sisi(i,judul,x,e){
    const P=S.pl[i],ed=e!==undefined,isi=x.t.map(t=>aset(t,e)).join('')+(!ed&&x.u?`<li class="uang"><b>${D.fmt(x.u)}</b></li>`:'')+(!ed&&x.c?`<li class="uang"><b>${x.c} kartu jalan tikus</b></li>`:'');
    return `<section class="dgs">${D.lencana(D.rupa(i))}<small>${judul}</small><b class="nm">${nama(i)}</b><em>Saldo ${D.fmt(P.m)}</em><ul>${isi||'<li class="nol">Belum ada</li>'}</ul>${ed?`<button type="button" data-p="${e}" aria-expanded="${draf.buka===e}">${draf.buka===e?'Tutup daftar':'+ Properti'}</button><label class="dgu"><span>Rp</span><input type="number" inputmode="numeric" min="0" max="${P.m}" step="5" value="${x.u||''}" placeholder="0" data-u="${e}" aria-label="Uang dari ${nama(i)}, juta rupiah"><span>jt</span></label>${P.j?`<button type="button" data-c="${e}">Kartu jalan tikus ${x.c}/${P.j}</button>`:''}`:''}<footer>Taksiran<b data-nt="${ed?e:''}">${D.fmt(G.taksir(S,x))}</b></footer></section>`;
  }
  const dampak=(a,b,q)=>G.dampakTukar(S,a,b,q).map(([i,r])=>`<p class="dgi">Komplek ${G.REG[r].n} jadi lengkap buat ${nama(i)}.</p>`).join('');
  // Penerima petak tergadai harus tahu utangnya
  const utang=(a,b,q)=>[[q.t,b],[q.tt,a]].flatMap(([L,i])=>L.filter(t=>S.g[t]).map(t=>`<p class="dgi pudar">${G.T[t].n} digadai ${D.fmt(G.gadai(t))}. ${nama(i)} bayar bunga pindah ${D.fmt(G.bunga(S,t))} sekarang, nebusnya ${D.fmt(G.tebus(t))}.</p>`)).join('');
  const cincin=()=>`<div class="dgj" role="timer" aria-label="Sisa waktu menjawab"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle class="c" cx="22" cy="22" r="19" pathLength="100"/></svg><b></b></div>`;
  function detik(){
    const j=$('isidagang').querySelector('.dgj');if(!j||$('dagang').hidden)return mati();
    const s=Math.max(0,D.sisa());j.querySelector('b').textContent=Math.ceil(s/1000);j.classList.toggle('mepet',s<8000);j.querySelector('.c').style.strokeDasharray=`${Math.min(100,s/D.lama(S)*100)} 100`;
  }
  const jalanJam=()=>{mati();jam=setInterval(detik,250);detik()};
  const tampilkan=h=>{const k=$('dagang'),y=k.scrollTop;$('isidagang').innerHTML=h;k.hidden=false;k.scrollTop=y};
  /* ---------- menyusun tawaran ---------- */
  // Paket selalu ditulis dari sudut pengajak: t/u/c dari dia, tt/uu/cc dari yang diajak
  function paket(){const [x,y]=draf.x,tukar=draf.balik&&S.dg.a!==draf.aku,[p,q]=tukar?[y,x]:[x,y];return{t:p.t,u:p.u,c:p.c,tt:q.t,uu:q.u,cc:q.c}}
  const pihak=()=>draf.balik?[S.dg.a,S.dg.b]:[draf.aku,draf.lawan];
  function susun(){
    const {aku,lawan,x,balik,buka}=draf,lain=S.pl.map((_,i)=>i).filter(i=>i!==aku&&!S.pl[i].x),milik=buka<0?[]:G.milik(S,buka?lawan:aku).filter(t=>!x[buka].t.includes(t));
    tampilkan(`<header class="dgh"><div><small>${balik?'Tawaran balik':'Tukar aset'}</small><h2>${balik?'Ubah tawarannya':'Mau tukar apa?'}</h2></div>${balik?cincin():''}</header>
      ${balik?'':`<div class="dgl" role="radiogroup" aria-label="Tukar dengan siapa">${lain.map(i=>`<button type="button" role="radio" aria-checked="${i===lawan}" data-l="${i}" ${D.putus(i)?'disabled':''}>${D.lencana(D.rupa(i))}${nama(i)}${D.putus(i)?' (putus)':''}</button>`).join('')}</div>`}
      <div class="dgd">${sisi(aku,'Lo kasih',x[0],0)}${sisi(lawan,'Lo minta',x[1],1)}</div>
      ${buka<0?'':`<div class="dgp"><b>Properti ${nama(buka?lawan:aku)}</b>${milik.length?milik.map(t=>`<button type="button" data-a1="${t}" style="--c:${warna(t)}"><b>${G.T[t].n}</b><small>${[ket(t),D.fmt(G.isi(S,t))].filter(Boolean).join(' · ')}</small></button>`).join(''):'<p>Nggak ada lagi.</p>'}</div>`}
      <div id="dgk"></div><div class="dua"><button type="button" class="u" data-k="kirim">${balik?'Kirim tawaran balik':'Ajukan'}</button><button type="button" data-k="urung">${balik?'Kembali':'Batal'}</button></div>`);
    hitung();if(balik)jalanJam();
  }
  function hitung(){
    const [a,b]=pihak(),q=paket(),salah=G.cekTukar(S,a,b,q)||(draf.balik&&G.samaTukar(S.dg,q)?'Tawarannya masih sama.':'');
    draf.x.forEach((x,i)=>$('isidagang').querySelector(`[data-nt="${i}"]`).textContent=D.fmt(G.taksir(S,x)));
    $('dgk').innerHTML=salah?`<p class="dgi pudar">${salah}</p>`:dampak(a,b,q)+utang(a,b,q);$('isidagang').querySelector('[data-k=kirim]').disabled=!!salah;
  }
  /* ---------- melihat tawaran ---------- */
  function lihat(){
    const d=S.dg,K=D.kursiku(S),jawab=K.includes(d.g),penunggu=d.g===d.a?d.b:d.a,nunggu=!jawab&&K.includes(penunggu),aku=jawab?d.g:nunggu?penunggu:d.a,lawan=aku===d.a?d.b:d.a;
    const A={t:d.t,u:d.u,c:d.c},B={t:d.tt,u:d.uu,c:d.cc},[x,y]=aku===d.a?[A,B]:[B,A],ikut=jawab||nunggu;
    tampilkan(`<header class="dgh"><div><small>${jawab?`Tawaran masuk buat ${nama(d.g)}`:'Menunggu jawaban'}</small><h2>${jawab?`${nama(penunggu)} ${d.n>1?'nawar balik':'ngajak tukar'}`:`${nama(d.g)} lagi mikir`}</h2></div>${cincin()}</header>
      <div class="dgd">${sisi(aku,ikut?'Lo kasih':'Kasih',x)}${sisi(lawan,ikut?'Lo dapat':'Kasih',y)}</div>${dampak(d.a,d.b,d)}${utang(d.a,d.b,d)}
      ${jawab?`<div class="dua"><button type="button" class="u" data-k="terima">Terima</button><button type="button" data-k="tolak">Tolak</button></div>${d.n<G.MAKSNEGO?`<button type="button" data-k="balik">Tawar balik</button>`:'<p class="dgi pudar">Ini tawaran terakhir, nggak bisa ditawar balik.</p>'}`:nunggu?'<button type="button" data-k="batal">Batalkan tawaran</button>':''}<p class="dgn">Tawaran ${d.n} dari ${G.MAKSNEGO}</p>`);
    jalanJam();
  }
  function klik(e){
    const b=e.target.closest('button');if(!b||b.disabled)return;const s=b.dataset,ubah=f=>{f();susun()};
    if(s.l!==undefined)return ubah(()=>{draf.lawan=+s.l;draf.x[1]={t:[],u:0,c:0};draf.buka=-1});
    if(s.p!==undefined)return ubah(()=>draf.buka=draf.buka===+s.p?-1:+s.p);
    if(s.a1!==undefined)return ubah(()=>draf.x[draf.buka].t.push(+s.a1));
    if(s.x!==undefined)return ubah(()=>{const x=draf.x[+s.x];x.t=x.t.filter(t=>t!==+s.t)});
    if(s.c!==undefined)return ubah(()=>{const i=+s.c,x=draf.x[i],P=S.pl[i?draf.lawan:draf.aku];x.c=(x.c+1)%(P.j+1)});
    if(!s.k)return;
    if(s.k==='urung'){const b=draf.balik;draf=null;return b?lihat():window.Dagang.tutup()}
    if(s.k==='balik'){const d=S.dg,A={t:d.t.slice(),u:d.u,c:d.c},B={t:d.tt.slice(),u:d.uu,c:d.cc},a=d.g===d.a;draf={balik:true,k:d.k,n:d.n,aku:d.g,lawan:a?d.b:d.a,x:a?[A,B]:[B,A],buka:-1};return susun()}
    $('isidagang').querySelectorAll('button').forEach(x=>x.disabled=true);
    if(s.k==='kirim'){const q=paket(),i=draf.aku,bl=draf.balik,n=draf.n,b2=draf.lawan;draf=null;return bl?D.kirim('balik',{...q,n},i):D.kirim('ajak',{...q,b:b2},i)}
    const d=S.dg;D.kirim({terima:'terima',tolak:'tolaktukar',batal:'bataltukar'}[s.k],d.n,s.k==='batal'?(d.g===d.a?d.b:d.a):d.g);
  }
  window.Dagang={
    siap(d){D=d;$('isidagang').onclick=klik;$('isidagang').oninput=e=>{const i=e.target.dataset.u;if(i===undefined)return;const n=Math.round(+e.target.value);draf.x[+i].u=Number.isFinite(n)?n:0;hitung()}},
    buka(s,aku,lawan){
      S=s;const bisa=S.pl.map((_,i)=>i).filter(i=>G.bisaAjak(S,i)&&!D.putus(i));if(!bisa.length)return;
      draf={balik:false,aku,lawan:bisa.includes(lawan)?lawan:bisa[0],x:[{t:[],u:0,c:0},{t:[],u:0,c:0}],buka:-1};susun();
    },
    tampil(s){
      S=s;const d=S.dg;
      if(S.f==='dagang'){if(draf&&draf.balik&&draf.k===d.k&&draf.n===d.n)return;draf=null;return lihat()}
      if(draf&&!draf.balik&&draf.aku===S.t&&D.giliranku()&&G.bisaAjak(S,draf.lawan))return;
      this.tutup();
    },
    // Hasil nego, diputar sekali di tiap HP: h = S.hs
    async hasil(s,h,tunda){
      S=s;draf=null;mati();const ok=h.s==='terima',judul={terima:'Sepakat!',tolak:'Ditolak',habis:'Waktunya habis',batal:'Dibatalin'}[h.s],kata={terima:`${nama(h.a)} dan ${nama(h.b)} tukar aset.`,tolak:'Tawarannya ditolak. Nggak ada yang berpindah.',habis:'Nggak dijawab sampai waktunya habis. Nggak ada yang berpindah.',batal:'Tawarannya ditarik lagi.'}[h.s];
      const chip=(t,u,c)=>t.map(t=>`<i style="--c:${warna(t)}">${G.T[t].n}</i>`).join('')+(u?`<i class="uang">${D.fmt(u)}</i>`:'')+(c?`<i class="uang">${c} jalan tikus</i>`:'');
      tampilkan(`<div class="dgr ${h.s}"><div class="dgo">${D.lencana(D.rupa(h.a))}<b>${nama(h.a)}</b></div><div class="dgt"><div class="ka">${chip(h.t,h.u,h.c)}</div><div class="ki">${chip(h.tt,h.uu,h.cc)}</div></div><div class="dgo">${D.lencana(D.rupa(h.b))}<b>${nama(h.b)}</b></div></div><h2 class="dgc ${h.s}">${judul}</h2><p class="dgn">${kata}</p>`);
      if(!D.tenang){
        const k=$('isidagang');
        if(ok)[['.ka i',-1],['.ki i',1]].forEach(([q,a])=>k.querySelectorAll(q).forEach((e,i)=>e.animate([{transform:`translateX(${a*70}px) scale(.8)`,opacity:0},{transform:`translateX(${a*40}px)`,opacity:1,offset:.25},{transform:`translateX(${-a*14}px)`,opacity:1,offset:.85},{transform:'none',opacity:1}],{duration:1100,delay:i*130,fill:'backwards',easing:'ease-in-out'})));
        else k.querySelector('.dgr').animate([0,-7,7,-5,5,0].map(x=>({transform:`translateX(${x}px)`})),{duration:420});
        k.querySelector('.dgc').animate([{transform:'scale(.5)',opacity:0},{transform:'scale(1.15)',opacity:1,offset:.6},{transform:'none',opacity:1}],{duration:420,delay:ok?900:0,fill:'backwards'});
      }
      await tunda(ok);this.tutup();
    },
    tutup(){mati();draf=null;if($('dagang').hidden)return;$('dagang').hidden=true;$('isidagang').replaceChildren()}
  };
})();
