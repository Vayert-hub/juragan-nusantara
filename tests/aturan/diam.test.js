// Pemain diam: tanda diam dan balik, patokan hitung mundur (kp), dan bot selalu bisa memutuskan buat pemain manusia.
require('../../engine.js');const assert=require('assert'),{aksi}=G;
const papan=()=>{const S=G.baru('a',10);S.pl=[G.mk('a','A',0),G.mk('b','B',0),G.mk('c','C',1)];return aksi(S,'mulai')};
let S=papan(),beku=JSON.stringify(S),D=aksi(S,'diam',0);
assert.equal(JSON.stringify(S),beku,'state lama nggak boleh berubah');
assert.equal(D.pl[0].dm,D.v);assert.equal(D.v,S.v+1);assert.equal(D.kp,S.kp,'tanda diam bukan keputusan');assert.equal(D.t,S.t);assert.equal(D.f,S.f);assert.deepEqual(D.pl.map(p=>p.m),S.pl.map(p=>p.m));
assert.equal(aksi(D,'diam',0),null,'nggak bisa diam dua kali');assert.equal(aksi(S,'hadir',0),null,'yang aktif nggak perlu balik');assert.equal(aksi(S,'diam',2),null,'bot nggak bisa diam');assert.equal(aksi(S,'diam',9),null);assert.equal(aksi(S,'diam'),null);
const H=aksi(D,'hadir',0);assert.equal(H.pl[0].dm,0);assert.equal(H.kp,H.v,'yang balik di gilirannya dapat waktu penuh');
const B=aksi(aksi(S,'diam',1),'hadir',1);assert.equal(B.kp,S.kp,'orang lain balik nggak memperpanjang waktu yang lagi giliran');
const K=aksi(D,'kocok');assert.equal(K.kp,K.v);assert.equal(K.pl[0].dm,D.pl[0].dm,'aksi bot nggak nyabut tanda diam');
// Ikut lelang sendiri berarti orangnya ada
let L=aksi(S,'diam',1);L={...L,f:'beli',pl:L.pl.map((p,i)=>i?p:{...p,p:1})};L=aksi(L,'lewat');assert.equal(L.f,'lelang');assert.equal(aksi(L,'tawarlelang',G.minLelang(L),1).pl[1].dm,0);
// Semua orang diam sampai tamat: bot nggak pernah mentok
let langkah=0;for(let n=0;n<60;n++){let Q=papan();Q=aksi(aksi(Q,'diam',0),'diam',1);for(let k=0;k<4000&&Q.f!=='tamat';k++){const q=Q.f==='lelang'?G.botLelang(Q,i=>Q.pl[i].b>0)||['tutuplelang']:Q.f==='dagang'&&!Q.pl[Q.dg.g].b?['habistukar']:G.bot(Q),R=aksi(Q,...q);assert(R,`mentok di ${Q.f} dengan ${JSON.stringify(q)}`);assert(R.f==='lelang'||R.pl.every((p,i)=>p.b||p.x||p.dm),'tanda diam hilang sendiri');Q=R;langkah++}assert.equal(Q.f,'tamat')}
console.log('beres,',langkah,'langkah');
