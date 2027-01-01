"""Kendali Chrome langsung lewat protokol debug. Playwright memaksa tab selalu visible, jadi tidak bisa dipakai buat tab tersembunyi."""
from identitas import UJI
import asyncio,json,subprocess,tempfile,urllib.request,websockets,time,os,sys,re
def cari_chrome():
    if os.environ.get('CHROME'):return os.environ['CHROME']
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:return p.chromium.executable_path
NP=[9300];CH=cari_chrome()
ST="""([aku,nama,kode,o])=>{const s=G.baru('p0',15);s.pl=[G.mk('p0','Tinus',0),G.mk('p1','Budi',0),G.mk('p2','Sari',0),G.mk('p3','Teh Rina',1)];s.pl.forEach((p,i)=>p.w=i);s.f='kocok';s.t=0;[10,12].forEach(q=>s.o[q]=0);[13,16,15].forEach(q=>s.o[q]=1);[30,31].forEach(q=>s.o[q]=2);s.r=3;s.v=50;Object.assign(s,o||{});if(!localStorage.getItem('jn-tampil'))localStorage.setItem('jn-tampil','"2d"');localStorage.setItem('jn-papan',JSON.stringify(UJI({mode:'online',kode,aku,namaku:nama,S:s})))}"""
K="(()=>{const q=JSON.parse(localStorage.getItem('jn-papan'));if(!q)return null;const s=q.S;return {e:s.e,v:s.v,h:NAMA(s.h),f:s.f,t:s.t,r:s.r,m:s.pl.map(p=>p.m),p:s.pl.map(p=>p.p),o:s.o,lg:s.lg.slice(-2)}})()"
INIT=UJI+"window.JN_RELAY=['ws://127.0.0.1:9001'];(()=>{const u=window.Object.defineProperty;let v;u(window,'claude',{get:()=>v,set:x=>{const a=x.use;x.use=async n=>{const r=await a(n);if(!r)return r;const j=r.join;return{join:async(...k)=>window.RUANG=await j(...k)}};v=x},configurable:true})})()"
ER=[];SEMUA=[]
async def bersihin():
    while SEMUA:
        await SEMUA.pop().tutup()
class Tab:
    async def cmd(s,m,**p):
        s.n+=1;i=s.n;f=asyncio.get_event_loop().create_future();s.w[i]=f;await s.ws.send(json.dumps({'id':i,'method':m,'params':p}));return await asyncio.wait_for(f,40)
    async def baca(s):
        try:
            async for x in s.ws:
                d=json.loads(x)
                if 'id' in d:
                    f=s.w.pop(d['id'],None)
                    if f and not f.done():f.set_result(d.get('result') or d)
                elif d.get('method')=='Runtime.exceptionThrown':ER.append(s.nama+': '+str(d['params']['exceptionDetails'].get('exception',{}).get('description'))[:200])
        except Exception:pass
    async def js(s,e,arg=None):
        if arg is not None or e.lstrip().startswith(('(aku','([','()=>','async()')):e=f'({e})({json.dumps(arg) if arg is not None else ""})'
        r=await s.cmd('Runtime.evaluate',expression=e,returnByValue=True,awaitPromise=True,userGesture=True)
        if 'exceptionDetails' in r:raise Exception(str(r['exceptionDetails'].get('exception',{}).get('description'))[:300])
        return r.get('result',{}).get('value')
    async def sampai(s,e,batas=30):
        t=time.time()
        while time.time()-t<batas:
            try:
                if await s.js(e):return round(time.time()-t,1)
            except Exception:pass
            await asyncio.sleep(.03)
        return None
    async def klik(s,q):return await s.js(f"(()=>{{const e=document.querySelector({json.dumps(q)});if(!e||e.disabled)return false;e.click();return true}})()")
    async def umpet(s):await s.br.cmd('Target.activateTarget',targetId=s.lain);r=await s.sampai("document.visibilityState==='hidden'",5);assert r is not None,'tab nggak jadi hidden'
    async def lihat(s):await s.br.cmd('Target.activateTarget',targetId=s.id);r=await s.sampai("document.visibilityState==='visible'",5);assert r is not None
    async def tutup(s):
        s.p.terminate()
        try:s.p.wait(5)
        except Exception:s.p.kill()
async def sambung(u,nama):
    t=Tab();t.nama=nama;t.n=0;t.w={};t.ws=await websockets.connect(u,max_size=None);t.task=asyncio.create_task(t.baca());return t
async def buka(nama,port,init='',url='/index.html'):
    NP[0]+=1;d=tempfile.mkdtemp();g='--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist'.split()
    p=subprocess.Popen([CH,f'--remote-debugging-port={NP[0]}',f'--user-data-dir={d}','--no-sandbox','--no-first-run','--no-proxy-server','--window-size=420,900',f'--window-position={20+(NP[0]%2)*520},10','--remote-allow-origins=*',*g,'about:blank'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    for _ in range(60):
        try:v=json.load(urllib.request.urlopen(f'http://127.0.0.1:{NP[0]}/json/version'));break
        except Exception:await asyncio.sleep(.2)
    br=await sambung(v['webSocketDebuggerUrl'],'br');L=[]
    for _ in range(100): # Chrome sudah menjawab sebelum tab pertamanya ada
        L=json.load(urllib.request.urlopen(f'http://127.0.0.1:{NP[0]}/json'))
        if L:break
        await asyncio.sleep(.1)
    lain=L[0]['id']
    i=(await br.cmd('Target.createTarget',url='about:blank'))['targetId'];t=await sambung(f'ws://127.0.0.1:{NP[0]}/devtools/page/{i}',nama);t.p,t.br,t.lain,t.id=p,br,lain,i;SEMUA.append(t)
    await t.cmd('Page.enable');await t.cmd('Runtime.enable');await t.cmd('Page.addScriptToEvaluateOnNewDocument',source=INIT+";window.JN_THREE='/three.local.js';"+init);t.url=f'http://127.0.0.1:{port}{url}';await t.cmd('Page.navigate',url=t.url);await t.sampai("document.readyState==='complete'&&!!document.querySelector('#lagi')");return t
async def main_online(nama,aku,kode,port,o=None,tiga=True,init=''):
    t=await buka(nama,port,init);await t.lihat();await t.js("t=>localStorage.setItem('jn-tampil',JSON.stringify(t))" if 0 else f"localStorage.setItem('jn-tampil',JSON.stringify('{'3d' if tiga else '2d'}'))")
    await t.js(ST,[aku,nama,kode,o]);await t.cmd('Page.navigate',url=t.url+'?x');await t.sampai("location.search==='?x'&&document.readyState==='complete'")
    if tiga:assert await t.sampai('window.Iso&&Iso.aktif',60) is not None,'3D nggak nyala'
    await t.klik('#lagi');assert await t.js('document.visibilityState')=='visible';return t
