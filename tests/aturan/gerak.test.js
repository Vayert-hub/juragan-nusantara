// potongan asli dari iso.js dijalankan dengan jam dan dokumen tiruan
const s=require('fs').readFileSync(require('path').join(__dirname,'../../iso.js'),'utf8'),A=require('assert');
const pot=s.slice(s.indexOf('const tuntas=a=>'),s.indexOf('const jalurB='));const fr=s.match(/if\(tw\.length\)\{const l=tw;.*?kotor=true\}/)[0];
const buat=()=>{const L=[];const document={hidden:false,addEventListener:(n,f)=>L.push(f)};let t=0;const now=()=>t,timer=new Map();let id=0;const setTimeout=(f,ms,...a)=>{timer.set(++id,()=>f(...a));return id},clearTimeout=i=>timer.delete(i);const lembut=()=>false,D={laju:()=>1};
 return eval(`let tw=[],kotor=false;${pot};({gerak,tuntas,tuntasSemua,frame(){const n=now();${fr}},hidden(b){document.hidden=b;L.forEach(f=>f())},jam(x){t=x},semuaTimer(){[...timer.values()].forEach(f=>f())},tw:()=>tw,nTimer:()=>timer.size})`)};
(async()=>{const uji=async(nm,f)=>{const E=buat();let akhir=0,janji=0,u=[];E.gerak(100,x=>{u.push(x);if(x===1)akhir++}).then(()=>janji++);f(E);await new Promise(r=>setImmediate(r));A.equal(akhir,1,nm);A.equal(janji,1,nm);A.equal(u.at(-1),1);A.equal(E.tw().filter(a=>!a.x).length,0);A.equal(E.nTimer(),0);console.log('ok',nm,'| nilai',u.join(','))};
await uji('frame biasa lalu jam ikut nembak',E=>{const a=E.tw()[0];E.jam(50);E.frame();E.jam(100);E.frame();E.semuaTimer();E.tuntas(a);E.frame()});
await uji('jam duluan, frame telat',E=>{E.semuaTimer();E.jam(200);E.frame();E.frame()});
await uji('hidden, event dobel, lalu jam dan frame',E=>{const a=E.tw()[0];E.hidden(true);E.hidden(true);E.semuaTimer();E.hidden(false);E.jam(300);E.frame();E.tuntas(a);E.tuntasSemua()});
const E=buat();E.hidden(true);let k=0;await E.gerak(5000,x=>k++);A.equal(k,1);console.log('ok mulai waktu hidden: langsung tuntas sekali');})();
