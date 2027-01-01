require('../../engine.js');let n=0,tr=0,mv=0,maks=0;
for(let g=0;g<3000;g++){let S=G.baru('a',15);for(let i=0;i<2+g%5;i++)S.pl.push(G.mk('p'+i,'Nama'+i,1+(g+i)%3));S=G.aksi(S,'mulai');
while(S.f!=='tamat'){const a=G.bot(S),L=S;S=G.aksi(S,...a);n++;const d=S.pl.map((p,i)=>p.m-L.pl[i].m);S.tr.forEach(([i,x])=>d[i]-=x);tr+=S.tr.length;maks=Math.max(maks,S.tr.length);if(d.some(x=>Math.abs(x)>1e-9))throw Error('saldo '+a+JSON.stringify(d));if(S.tr.some(x=>!x[2]))throw Error('alasan kosong '+a);
if(a[0]==='kocok'){mv++;const[,p,z,c]=S.mv[0];if(c!=='jalan'||(z-p+36)%36!==(S.dk[0]+S.dk[1])%36)throw Error('langkah')}else if(S.mv.some((m,i)=>!i&&m[3]!=='terbang'))throw Error('gerak tanpa dadu '+a)}}
console.log('langkah',n,'transaksi cocok',tr,'maks/aksi',maks,'kocokan cocok',mv)
