require('../../engine.js');
// aksi ngawur dari semua fase: nggak boleh bikin error, uang negatif, petak ganda, atau uang muncul tanpa catatan
const A=['mulai','kocok','tol','tikus','loncat','tunggu','beli','tawar','setuju','balas','tolak','lewat','tawarlelang','mundur','tutuplelang','terbang','festival','bangun','incar','jual','gadai','bongkar','bongkarsemua','tebus','ajak','terima','tolaktukar','bataltukar','balik','habistukar','akhiri','pailit','__proto__','toString'];
const R=n=>Math.random()*n|0,arg=()=>[undefined,null,-1,NaN,Infinity,1e9,'13',{},[],R(36),R(36),R(36),R(400)*5,{b:R(4),t:[R(36)],u:R(50)*5,c:0,tt:[R(36)],uu:0,cc:0},{b:R(4),t:[],u:5,c:0,tt:[R(36)],uu:0,cc:0,n:1}][R(15)];
let n=0,ok=0,err={},bad={};for(let g=0;g<400;g++){let S=G.baru('a',g%5?15:0);for(let i=0;i<2+g%5;i++)S.pl.push(G.mk('p'+i,'P'+i,g%2?0:1+i%3));S=G.aksi(S,'mulai');for(let k=0;k<1500&&S.f!=='tamat';k++){let a=A[R(A.length)],b=arg(),o=R(5)-1;const snap=JSON.stringify(S);let q;try{q=G.aksi(S,a,b,o)}catch(e){err[a+':'+e.message]=(err[a+':'+e.message]||0)+1;q=null}n++;if(JSON.stringify(S)!==snap)bad.mutasi=(bad.mutasi||0)+1;
 if(q){ok++;if(q.pl.some(p=>!(p.m>=0)||!Number.isInteger(p.m)))bad.uang=(bad.uang||0)+1;const d=q.pl.map((p,i)=>p.m-S.pl[i].m);if(a!=='mulai'){q.tr.forEach(([i,x])=>d[i]-=x);if(d.some(x=>x))bad.catatan=(bad.catatan||0)+1}if(q.o.some(o=>o>=0&&q.pl[o].x))bad.milikmati=(bad.milikmati||0)+1;if(q.g.some((x,t)=>x&&q.o[t]<0)||q.l.some((x,t)=>x&&q.o[t]<0))bad.sisa=(bad.sisa||0)+1;S=q}
 else if(k%3===0){const z=G.aksi(S,...(G.bot({...S,pl:S.pl.map(p=>({...p,b:p.b||2}))})||['tutuplelang']));if(z)S=z;else bad['bot buntu '+S.f]=(bad['bot buntu '+S.f]||0)+1}}}
console.log('aksi ngawur',n,'diterima',ok,'| error',err,'| pelanggaran',bad);

if(Object.keys(err).length||Object.keys(bad).length)process.exit(1);
