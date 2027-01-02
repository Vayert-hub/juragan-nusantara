// Tata letak bangunan: isi petak ikut state, sama di semua HP, dan rumah nggak numpuk.
require('../../engine.js');require('../../bangunan.js');const A=require('assert'),{T}=G,B=Bangunan;let n=0;const uji=(nm,f)=>{f();n++;console.log('ok',nm)};
const kota=T.map((t,i)=>i).filter(i=>T[i].r),t=i=>({r:T[i].r,p:T[i].p,tengah:i%3===0}),id=(i,s)=>B.tata(i,t(i),{o:0,l:0,g:0,k:0,...s}).map(q=>q.id);
uji('belum dimiliki: petak polos',()=>kota.forEach(i=>A.deepEqual(id(i,{o:-1}),[])));
uji('sisi dekat kamera dapat alas warna komplek',()=>kota.forEach(i=>{const L=B.tata(i,{...t(i),dekat:true},{o:1,l:2});A.equal(L[0].id,'alas');A.equal(L[0].v,T[i].r)}));
uji('komplek lengkap: rumah adat kawasan, tapak dan bendera pemilik',()=>kota.forEach(i=>{const L=B.tata(i,t(i),{o:2,l:0,g:0,k:1});A.deepEqual(L.map(q=>q.id),['tapak','bendera','dasar']);A.equal(L[2].v,T[i].r);A.equal(L[0].v,0)}));
uji('dimiliki tapi komplek belum lengkap: lahan cokelat dan bendera, tanpa rumah adat',()=>kota.forEach(i=>{const L=B.tata(i,t(i),{o:2,l:0,g:0,k:0});A.deepEqual(L.map(q=>q.id),['tapak','bendera','lahan']);A.equal(L[0].v,2)}));
uji('jumlah rumah sama dengan tingkat di engine',()=>kota.forEach(i=>[1,2].forEach(l=>{const L=id(i,{l});A.equal(L.filter(q=>q.startsWith('rumah')).length,l);A(!L.includes('hotel')&&!L.includes('dasar')&&!L.includes('lahan'))})));
uji('hotel berdiri sendiri, rumahnya hilang',()=>kota.forEach(i=>{const L=id(i,{l:3});A(L.includes('hotel')&&!L.some(q=>q.startsWith('rumah')))}));
uji('G.LV dan tingkat hotel masih cocok',()=>{A.equal(G.LV.length,4);A.equal(G.LV[3],'Hotel')});
uji('digadai: gembok muncul, bangunan tetap ada',()=>kota.forEach(i=>[0,1,2,3].forEach(l=>A.deepEqual(id(i,{l,g:1}),[...id(i,{l}),'gembok']))));
uji('hasil selalu sama buat state yang sama',()=>kota.forEach(i=>[0,1,2,3].forEach(l=>A.deepEqual(B.tata(i,t(i),{o:1,l,g:0,k:1}),B.tata(i,t(i),{o:1,l,g:0,k:1})))));
uji('dua rumah punya jarak dan jenisnya beda',()=>kota.forEach(i=>{const[a,b]=B.tata(i,t(i),{o:1,l:2}).filter(q=>q.id.startsWith('rumah'));A(Math.abs(a.x-b.x)>=.33);A(a.j!==b.j)}));
uji('model bervariasi antar kota',()=>{const s=new Set();kota.forEach(i=>B.tata(i,t(i),{o:1,l:1}).forEach(q=>q.id==='rumah0'&&s.add(q.j+q.v)));A(s.size>=6,s.size);A.equal(new Set(kota.map(i=>B.kelas(T[i].p))).size,3)});
uji('simpul dan utilitas: cuma bendera pemilik dan gembok',()=>T.forEach((x,i)=>{if(!x.p||x.r)return;const f=s=>B.tata(i,{p:x.p},{o:0,l:0,g:0,...s}).map(q=>q.id);A.deepEqual(f({o:-1}),[]);A.deepEqual(f({}),['bendera']);A.deepEqual(f({g:1}),['bendera','gembok'])}));
uji('semua kawasan kebagian, state nggak diubah',()=>{const S=Object.freeze({o:1,l:2,g:0,k:1});kota.forEach(i=>B.tata(i,Object.freeze(t(i)),S));A.equal(kota.length,21)});
console.log(n+' tes lolos');
