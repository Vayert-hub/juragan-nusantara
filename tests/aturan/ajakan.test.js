// Ajakan tukar dari bot: sah, untung buat dua pihak, melengkapi komplek, sekali per giliran, nggak ngulang yang baru ditolak, dan gim selalu selesai.
require('../../engine.js');const assert=require('assert'),{aksi,T}=G;
const gerak=S=>S.f==='lelang'?G.botLelang(S)||['tutuplelang']:G.bot(S),rnd=n=>Math.floor(Math.random()*n);
const kompleks=(S,i)=>[...new Set(T.map((x,t)=>x.r&&S.o[t]===i&&G.lengkap(S,t)?x.r:0).filter(Boolean))].length;
let ajakan=0,ditolak=0,gim=0,bolehLagi=0;
// cara: 'mau' semua dijawab bot, 'tolak' semua ajakan ditolak, 'diam' dibiarin habis waktunya
function main(ronde,bot,cara){
  let S=G.baru('p0',ronde);S.pl=bot.map((b,i)=>G.mk('p'+i,'B'+i,b,i));S=aksi(S,'mulai');
  const akhirTolak={};let giliran='',n=0,lalu=null;
  for(let k=0;S.f!=='tamat';k++){
    assert(k<60000,'gim harus selesai');const g=S.r+':'+S.t;if(g!==giliran){giliran=g;n=0}
    let q=gerak(S);
    if(S.f==='dagang'&&cara!=='mau'&&S.dg.n===1){q=cara==='tolak'?['tolaktukar',1,S.dg.g]:['habistukar'];akhirTolak[S.dg.a+'>'+S.dg.b]=S.r;ditolak++}
    if(q[0]==='ajak'){
      const a=S.t,d=q[1],b=d.b;ajakan++;n++;assert(n===1,'lebih dari satu ajakan dalam satu giliran');
      assert.equal(G.cekTukar(S,a,b,d),'');assert(S.pl[a].b>=2,'cuma Medium ke atas');const Q={...S,dg:{a,b}};
      assert(G.untungTukar(Q,a,d)[0]>0&&G.untungTukar(Q,b,d)[0]>0,'dua pihak harus untung');
      const Z={...S,o:S.o.map((o,t)=>d.t.includes(t)?b:d.tt.includes(t)?a:o)};assert(kompleks(Z,a)>kompleks(S,a),'harus melengkapi komplek');
      const r=akhirTolak[a+'>'+b];if(r!==undefined){assert(S.r-r>=G.JEDA,'ngajak lagi orang yang baru nolak');bolehLagi++}
    }
    const beku=k%50?0:JSON.stringify(S),z=aksi(S,...q);assert(z,'langkah ditolak: '+JSON.stringify([S.f,q]));if(beku)assert.equal(JSON.stringify(S),beku,'state lama nggak boleh berubah');
    if(q[0]==='ajak'){assert.equal(z.f,'dagang');if(cara==='mau')assert.equal(G.bot(z)[0],'terima','ajakan yang untung harus diterima bot')}
    assert(Object.keys(z.tl).length<=30);lalu=S;S=z;
  }
  gim++;
}
for(let i=0;i<120;i++)for(const cara of['mau','tolak','diam']){main(15,[3,3,3,3],cara);main(0,[2,3,2,3],cara);if(i%4===0)main(0,[1,2,3,1+rnd(3),2,3].slice(0,2+rnd(5)),cara)}
// Ditolak: uang dan aset nggak bergerak, lanjut normal
{let S=null;for(let k=0;k<400&&!S;k++){let Q=G.baru('p0',15);Q.pl=[0,1,2,3].map(i=>G.mk('p'+i,'B'+i,3,i));Q=aksi(Q,'mulai');for(let j=0;j<900&&Q.f!=='tamat';j++){const q=gerak(Q);if(q[0]==='ajak'){S=Q;break}Q=aksi(Q,...q)}}
 const q=G.bot(S),z=aksi(aksi(S,...q),'tolaktukar',1,q[1].b);assert.deepEqual([z.f,z.o,z.pl.map(p=>p.m)],['akhir',S.o,S.pl.map(p=>p.m)]);assert(G.barusanTolak(z,S.t,q[1].b));assert.notEqual(G.bot(z)[0],'ajak');
 // Orang yang lagi digantiin bot nggak ngajak siapa-siapa, Easy juga nggak
 for(const b of[0,1]){const x={...S,pl:S.pl.map((p,i)=>i===S.t?{...p,b}:p)};assert.equal(G.ajakan(x),null)}
 // Simulasi WNI nggak boleh lewat pencarian ajakan: dua-duanya dipanggil dari bot(), bukan dari otak yang dipakai simulasi
 const x={...S,dj:1,pl:S.pl.map((p,i)=>i===S.t?{...p,b:4}:p)};assert.equal(G.ajakan(x),null);assert(aksi(x,...G.wni(x,40,5)))}
assert(ajakan>100&&ditolak>100&&bolehLagi>0,[ajakan,ditolak,bolehLagi]+'');
// Unlimited: naiknya sewa cuma lewat AWET dan LAJU
{const S=G.baru('a',0);S.r=G.AWET;assert.equal(G.naik(S),0);S.r=G.AWET+2;assert(Math.abs(G.naik(S)-2*G.LAJU)<1e-9);S.max=50;assert.equal(G.naik(S),0)}
// Tambahan modal kursi: mode beronde tetap 100 per urutan
for(const[max,n]of[[15,4],[15,6],[50,2],[0,2],[0,4],[0,6]]){let S=G.baru('a',max);for(let i=0;i<n;i++)S.pl.push(G.mk('p'+i,'P'+i,0,i));S=aksi(S,'mulai');const s=max?100:G.SUSUL.unlimited[n];assert.deepEqual(S.pl.map(p=>p.m),S.pl.map((_,i)=>G.MODAL+i*s))}
console.log('beres,',gim,'gim,',ajakan,'ajakan,',ditolak,'ditolak');
