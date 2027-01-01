"""Alat bersama tes diam dan bajak: satu room tiga pemain di relay lokal, tampilan 2D."""
import asyncio,time
from identitas import UJI
# PUTUS=true: kabelnya kayak dicabut. Nggak ada yang keluar atau masuk, tapi halamannya nggak tahu.
# PAKSA: isi Math.random buat satu kali kocok dadu.
INIT=UJI+"""window.JN_RELAY=['ws://127.0.0.1:9001'];window.PUTUS=false;window.PAKSA=null;
(()=>{const W=window.WebSocket;window.WebSocket=class extends W{constructor(...a){super(...a);this.addEventListener('message',e=>{if(window.PUTUS)e.stopImmediatePropagation()})}send(x){if(!window.PUTUS)super.send(x)}}})();
document.addEventListener('DOMContentLoaded',()=>{if(!window.G)return;const A=G.aksi;G.aksi=(S,a,...x)=>{if(a!=='kocok'||!PAKSA||S.f!=='kocok')return A(S,a,...x);const q=PAKSA.slice(),r=Math.random;Math.random=()=>q.length?q.shift():r();try{PAKSA=null;return A(S,a,...x)}finally{Math.random=r}}});"""
ST="""([aku,nama,kode,o])=>{const s=G.baru('p0',15);s.pl=[G.mk('p0','Tinus',0),G.mk('p1','Budi',0),G.mk('p2','Sari',0)].slice(0,o.n||3);s.pl.forEach((p,i)=>p.w=i);s.f='kocok';s.v=50;s.r=3;const{n,pos,...z}=o;(pos||[]).forEach((x,i)=>s.pl[i]&&(s.pl[i].p=x));Object.assign(s,z);localStorage.setItem('jn-tampil','"2d"');localStorage.setItem('jn-nama','"'+nama+'"');localStorage.setItem('jn-papan',JSON.stringify(UJI({mode:'online',kode,aku,namaku:nama,S:s})))}"""
J="(()=>{const q=JSON.parse(localStorage.getItem('jn-papan'));if(!q||!q.S)return null;const s=q.S;return{v:s.v,e:s.e,kp:s.kp,h:NAMA(s.h),f:s.f,t:s.t,r:s.r,m:s.pl.map(p=>p.m),p:s.pl.map(p=>p.p),o:s.o,dm:s.pl.map(p=>p.dm?1:0),id:s.pl.map(p=>NAMA(p.id))}})()"
ER=[];HAS=[]
def nilai(nm,ok,ket=''):HAS.append((nm,bool(ok)));print('LULUS' if ok else 'GAGAL',nm,ket,flush=True)
async def halaman(b):
    c=await b.new_context(viewport={'width':360,'height':740});await c.add_init_script(INIT);q=await c.new_page();q.on('pageerror',lambda e:ER.append(str(e)[:200]));await q.goto('http://127.0.0.1:8766/index.html');return q
async def room(b,kode,**o):
    H=[]
    for aku,nama in(('p0','Tinus'),('p1','Budi'),('p2','Sari'))[:o.get('n',3)]:
        q=await halaman(b);await q.evaluate(ST,[aku,nama,kode,o]);await q.reload();q.sejak=time.time();await q.click('#lagi');H.append(q)
    await asyncio.sleep(7);return H
async def sampai(q,f,batas=40,jeda=.1):
    t=time.time()
    while time.time()-t<batas:
        if await q.evaluate(f):return round(time.time()-t,1)
        await asyncio.sleep(jeda)
    return None
async def sama(H,batas=12):
    t=time.time()
    while True:
        X=[await q.evaluate(J) for q in H]
        if all(x==X[0] for x in X):return X[0]
        if time.time()-t>batas:print('   beda:',*[(x['e'],x['v'],x['h'],x['f']) for x in X]);return None
        await asyncio.sleep(.15)
def rekap():
    g=[n for n,k in HAS if not k];print('err',ER[:3]);print('REKAP',len(HAS)-len(g),'/',len(HAS));return bool(g or ER)
