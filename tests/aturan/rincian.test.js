// Rincian layar akhir: jumlahnya sama dengan harta, dan sewa yang dicatat sama dengan uang sewa yang benar-benar pindah.
require('../../engine.js');const assert=require('assert'),{aksi,T,N}=G;
// Hitungan pembanding dari catatan saldo, terpisah dari S.sw
let gim=0,sewaan=0,gadai=0;
for(let g=0;g<150;g++){
  let S=G.baru('a',g%5?10+g%3*5:0);for(let i=0;i<2+g%5;i++)S.pl.push(G.mk('p'+i,'P'+i,1+(i+g)%3,i));S=aksi(S,'mulai');
  const terima={};
  for(let k=0;k<4000&&S.f!=='tamat';k++){
    const q=S.f==='lelang'?G.botLelang(S)||['tutuplelang']:G.bot(S),beku=JSON.stringify(S.sw),n=aksi(S,...q);assert(n,S.f);assert.equal(JSON.stringify(S.sw),beku,'state lama nggak boleh berubah');S=n;
    S.tr.forEach(([i,m,w])=>{if(!w.startsWith('Sewa '))return;const t=T.findIndex(x=>x.n===w.slice(5));if(m>0)terima[i*N+t]=(terima[i*N+t]||0)+m});
  }
  assert.equal(S.f,'tamat');gim++;assert.deepEqual(Object.entries(S.sw).sort(),Object.entries(terima).sort(),'sewa per kota');
  S.pl.forEach((p,i)=>{const r=G.rincian(S,i);if(!p.x){assert.equal(r.uang+r.kota+r.bangunan,r.total);assert.equal(r.total,G.harta(S,i));}
    const mine=Object.entries(terima).filter(([k])=>Math.floor(k/N)===i).map(([k,n])=>[k%N,n]);assert.equal(r.sewa,mine.reduce((a,x)=>a+x[1],0));if(mine.length){assert.equal(r.cuan[1],Math.max(...mine.map(x=>x[1])));sewaan++}else assert.equal(r.cuan,null);if(S.g.some((x,t)=>x&&S.o[t]===i))gadai++});
}
// Plafon 60 rincian: pesan online tetap kecil, total sewa dan kota paling cuan tetap benar
{const K=T.map((x,t)=>t).filter(t=>T[t].p);let S=G.baru('a',0);for(let i=0;i<6;i++)S.pl.push(G.mk('p'+i,'P'+i,0,i));S=aksi(S,'mulai');let isi=0;for(let i=0;i<6;i++)for(const t of K)if(isi<60){S.sw[i*N+t]=90000+isi++;S.pl[i].st+=S.sw[i*N+t]}
 const t=K.find(t=>!S.sw[5*N+t]);assert(t!==undefined);S.o[t]=5;S.t=0;const sr=G.rincian(S,5).sewa;let n=null;for(let k=0;k<400&&!n;k++){const r=Math.random,P=S.pl[0];P.p=(t-2+N)%N;const z=[0,0];Math.random=()=>z.length?z.shift():r();try{n=aksi(S,'kocok')}finally{Math.random=r}}
 assert(G.rincian(n,5).sewa>sr,'sewanya kecatat');assert.equal(Object.keys(n.sw).length,60);assert(n.sw[5*N+t]>0);assert(JSON.stringify(n.sw).length<800)}
// Simpanan lama yang belum punya catatannya tetap jalan
const L=G.baru('a',10);L.pl=[G.mk('a','A',1),G.mk('b','B',1)];delete L.sw;L.pl.forEach(p=>delete p.st);let Z=aksi(L,'mulai');for(let k=0;k<900&&Z.f!=='tamat';k++)Z=aksi(Z,...(Z.f==='lelang'?G.botLelang(Z)||['tutuplelang']:G.bot(Z)));assert(Z.pl.every((p,i)=>Number.isFinite(G.rincian(Z,i).sewa)));
assert(sewaan>100&&gadai>0);console.log('beres,',gim,'gim,',sewaan,'pemain narik sewa');
