"""Kamera, langkah bidak, dadu, efek petak, setelan, dan sinkron antar pemain. Gagal: keluar dengan kode 1."""
import asyncio,json,os,sys,time
from identitas import UJI
from playwright.async_api import async_playwright
ARG='--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist --no-proxy-server'.split()
INIT=UJI+"window.JN_THREE='/three.local.js';window.JN_RELAY=['ws://127.0.0.1:9001'];window.PAKSA=null;document.addEventListener('DOMContentLoaded',()=>{const A=G.aksi;G.aksi=(S,a,...x)=>{if(a!=='kocok'||!PAKSA||S.f!=='kocok')return A(S,a,...x);const q=PAKSA.slice(),r=Math.random;Math.random=()=>q.length?q.shift():r();try{PAKSA=null;return A(S,a,...x)}finally{Math.random=r}}});"
MASUK="""([o,mode,kode,aku,nama,bots])=>{const s=G.baru('p0',15);s.pl=bots.map((b,i)=>{const p=G.mk('p'+i,['Tinus','Budi','Sari','Rina','Ucok','Yos'][i],b);p.w=i;return p});s.f='kocok';s.t=0;s.v=50;s.r=2;const{pos,punya,...z}=o;(pos||[]).forEach((x,i)=>s.pl[i].p=x);Object.assign(s,z);for(const t in punya||{})s.o[t]=punya[t];localStorage.setItem('jn-papan',JSON.stringify(UJI({mode,kode,aku,namaku:nama,S:s})))}"""
S="JSON.parse(localStorage.getItem('jn-papan')).S"
REKAM="""()=>{window.RK=[];window.CP=[];const E=Iso.x.efek;Iso.x.efek=(t,q,k)=>{CP.push([t,q[1]]);return E(t,q,k)};let t0=performance.now();const f=t=>{const q=Iso.x.info(),l=document.querySelector('#iso');RK.push({t,m:q.mode,K:q.K,b:q.bidak,w:l.clientWidth,h:l.clientHeight,kata:document.querySelector('#kata').innerText});requestAnimationFrame(f)};requestAnimationFrame(f)}"""
# titik dunia ke piksel layar, rumus sama dengan kamera ortografis di iso.js
PX=lambda K,w,h,x,z,y=.3:(w/2+((x-K['x'])-(z-K['z']))*.7071*h/(2*K['h']),h/2+(((x-K['x'])+(z-K['z']))*.7071*K['y']/(K['y']**2+400)**.5-y*20/(K['y']**2+400)**.5)*h/(2*K['h']))
D=lambda a,b:[(a-.5)/6,(b-.5)/6]
# LAMBAT=4: jam di halaman jalan empat kali lebih pelan, jadi mesin tanpa GPU dapat frame empat kali lebih banyak buat gerakan yang sama.
# Waktu yang dicatat ikut pelan, jadi kecepatan, jumlah frame, dan semua batas pemeriksaan artinya tetap sama.
LAMBAT=int(os.environ.get('LAMBAT','1'))
PELAN="(()=>{const L=%d,p=performance.now.bind(performance),p0=p(),d=Date.now.bind(Date),d0=d(),T=window.setTimeout,I=window.setInterval,R=window.requestAnimationFrame;performance.now=()=>p0+(p()-p0)/L;Date.now=()=>Math.round(d0+(d()-d0)/L);window.setTimeout=(f,ms=0,...a)=>T(f,ms*L,...a);window.setInterval=(f,ms,...a)=>I(f,ms*L,...a);window.requestAnimationFrame=f=>R.call(window,t=>f(p0+(t-p0)/L))})();"%LAMBAT
ER=[];HAS=[]
def nilai(nm,ok,ket=''):HAS.append((nm,bool(ok)));print('LULUS' if ok else 'GAGAL',nm,ket,flush=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=ARG)
        async def buka(o,bots=(0,0,0),tiga=True,gerak=None,laju=1,mode='lokal',kode='',aku='p0',nama='Tinus',w=390,h=800,pelan=False):
            c=await b.new_context(viewport={'width':w,'height':h},has_touch=True);await c.add_init_script((PELAN if pelan and LAMBAT>1 else '')+INIT);q=await c.new_page();q.on('pageerror',lambda e:ER.append(str(e)[:200]))
            await q.goto('http://127.0.0.1:8766/index.html');await q.evaluate("([t,g,l])=>{localStorage.setItem('jn-tampil',JSON.stringify(t));localStorage.setItem('jn-laju',l);if(g)localStorage.setItem('jn-gerak',JSON.stringify(g))}",['3d' if tiga else '2d',gerak,laju])
            await q.evaluate(MASUK,[o,mode,kode,aku,nama,list(bots)]);await q.reload()
            if tiga:await q.wait_for_function('window.Iso&&Iso.aktif',timeout=90000)
            await q.click('#lagi');return q
        async def sampai(q,f,batas=40):
            t=time.time()
            while time.time()-t<batas:
                if await q.evaluate(f):return round(time.time()-t,2)
                await asyncio.sleep(.04)
            return None
        kocok=lambda q,a,z:q.evaluate(f"PAKSA={json.dumps(D(a,z))};document.querySelector('[data-a=kocok]').click()")
        diam="!document.querySelector('#tombol .sedang i')&&!document.querySelector('#kata').innerText.includes('jalan ke')&&!document.querySelector('#kata').innerText.includes('ngocok')"
        # 1, 2, 3, 6: jalan lewat tiap sudut
        for dari,a,z in((5,4,3),(14,5,5),(23,3,4),(32,2,4),(33,6,6)):
            q=await buka({'pos':[dari,20,20]},pelan=True);await asyncio.sleep(3*LAMBAT);await q.evaluate(REKAM);await kocok(q,a,z);await sampai(q,"RK.at(-1)?.m==='petak'",40*LAMBAT);await asyncio.sleep(.8*LAMBAT);R=await q.evaluate('RK');akhir=await q.evaluate(S+'.pl[0].p');await q.context.close()
            J=[];[J.append(r['b'][0]['t']) for r in R if not J or J[-1]!=r['b'][0]['t']];nilai(f'1-2 petak satu per satu, {dari} jalan {a+z}',J==[(dari+k)%36 for k in range(a+z+1)] and akhir==J[-1],J)
            cin=[max(abs(r['b'][0]['x']),abs(r['b'][0]['z'])) for r in R];nilai('1-2 tetap di jalur papan',min(cin)>3.55 and max(cin)<5.15,f'{min(cin):.2f}..{max(cin):.2f}')
            jl=[r for r in R if 'jalan ke' in r['kata']];luar=0
            for r in jl[6*LAMBAT:]: # rentang waktu yang sama: awal transisi dari nampan dadu
                x,y=PX(r['K'],r['w'],r['h'],r['b'][0]['x'],r['b'][0]['z']);luar+=not(0<x<r['w'] and 0<y<r['h'])
            nilai('3 bidak selalu kelihatan waktu jalan',not luar and len(jl)>20,f'{luar} dari {len(jl)} frame di luar')
            mx=0;balik=0;vl=[0,0]
            for u,v in zip(R,R[1:]):
                dt=max(.004,(v['t']-u['t'])/1000);g=[v['K'][k]-u['K'][k] for k in'xz'];mx=max(mx,(g[0]**2+g[1]**2)**.5/dt)
                for k in(0,1):
                    if abs(g[k])>.004:balik+=vl[k]*g[k]<0;vl[k]=g[k]
            nilai('6 kamera nggak getar',mx<45 and balik<=10,f'kecepatan puncak {mx:.0f} petak/dtk, balik arah {balik}x')
        # 4, 7: urutan mode satu giliran penuh, dan dadu
        q=await buka({'pos':[2,20,20]});await asyncio.sleep(3);await q.evaluate(REKAM);await asyncio.sleep(.4);await kocok(q,1,5);await sampai(q,"!!document.querySelector('[data-a=beli]')");m=await q.evaluate('Iso.x.info()');await asyncio.sleep(1);inc=(await q.evaluate('Iso.x.info()'))['incar']
        await q.evaluate("document.querySelector('[data-a=beli]').click()");await sampai(q,"RK.at(-1)?.m==='papan'",15);J=[];[J.append(r['m']) for r in await q.evaluate('RK') if not J or J[-1]!=r['m']];nilai('4 mode satu giliran: pemain, nampan, ikut, petak, papan',J[:5]==['pemain','nampan','ikut','petak','papan'],J);nilai('4 petak yang diurus disorot',m['mode']=='petak' and inc==8,inc)
        print('   efek',await q.evaluate('CP'));await q.context.close()
        for tiga in(True,False):
            beda=[]
            for a,z in((1,1),(6,6),(2,5),(3,4),(5,1),(4,6)):
                q=await buka({'pos':[10,20,20]},tiga=tiga,laju=2);await asyncio.sleep(1);await kocok(q,a,z);await sampai(q,"document.querySelector('#dadu b')&&!document.querySelector('#dadu').className.includes('goyang')&&document.querySelector('#kata').innerText.includes('jalan')")
                v=await q.evaluate("[[...document.querySelectorAll('#dadu svg')].map(e=>e.querySelectorAll('circle').length),+document.querySelector('#dadu b').textContent,"+S+".d]");await q.context.close()
                if v!=[[a,z],a+z,[a,z]]:beda.append(v)
            nilai(f'7 dadu di layar sama dengan engine, {"3D" if tiga else "2D"}',not beda,beda or '6 kocokan')
        # efek petak dan gaji
        q=await buka({'pos':[30,20,20],'punya':{'1':1,'2':0}},laju=2);await asyncio.sleep(2);await q.evaluate(REKAM);await kocok(q,3,4);await sampai(q,"CP.length>1");C=await q.evaluate('CP');g=await q.evaluate(S+'.tr');nilai('efek: lewat Titik Nol dan sewa sesuai catatan uang',C[0]==[0,'Lewat Titik Nol +Rp200 jt'] and C[1][0]==1 and C[1][1].startswith('Sewa ke Budi \u2212Rp'),str(C)+str(g));await q.context.close()
        # 5: manual waktu bidak jalan
        q=await buka({'pos':[5,20,20]});await asyncio.sleep(3);await q.evaluate(REKAM);await kocok(q,6,5);await sampai(q,"document.querySelector('#kata').innerText.includes('jalan ke')");await asyncio.sleep(.7)
        bx=await q.locator('#iso').bounding_box();cx,cy=bx['x']+180,bx['y']+260;await q.mouse.move(cx,cy);await q.mouse.down();await q.mouse.move(cx+60,cy-40,steps=6);await q.mouse.up();await asyncio.sleep(.3);k0=(await q.evaluate('Iso.x.info()'));await sampai(q,"!!document.querySelector('[data-a=beli]')||!!document.querySelector('[data-a=akhiri]')||!!document.querySelector('[data-a=lewat]')");k1=await q.evaluate('Iso.x.info()');ps=await q.evaluate(S+'.pl[0].p')
        nilai('5 geser manual ditahan, bidak tetap sampai',k0['mode']==k1['mode']=='manual' and abs(k0['K']['x']-k1['K']['x'])<.01 and ps==16 and k1['bidak'][0]['t']==16,[k1['mode'],ps])
        nyala=await q.evaluate("document.querySelector('#kam [data-k=reset]').className");await q.click('#kam [data-k=reset]');await asyncio.sleep(1.6);k2=await q.evaluate('Iso.x.info()');nilai('5 tombol reset balikin kamera',nyala=='nyala' and k2['mode']=='petak',k2['mode'])
        h=k2['K']['h'];await q.click('#kam [data-k=jauh]');await asyncio.sleep(.8);h1=(await q.evaluate('Iso.x.info().h'));await q.click('#kam [data-k=dekat]');await asyncio.sleep(.8);h2=(await q.evaluate('Iso.x.info().h'));await q.evaluate("document.activeElement.blur()");x0=(await q.evaluate('Iso.x.info().K'));await q.keyboard.press('ArrowRight');await asyncio.sleep(.6);x1=(await q.evaluate('Iso.x.info().K'));nilai('5 tombol zoom dan panah keyboard',h1>h and h2<h1 and x0!=x1,f'{h:.2f} {h1:.2f} {h2:.2f}')
        cd=await q.context.new_cdp_session(q);T=lambda t,d:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':cx-d,'y':cy,'id':1},{'x':cx+d,'y':cy,'id':2}] if t!='touchEnd' else []});z0=await q.evaluate('visualViewport.scale');h0=await q.evaluate('Iso.x.info().h');await T('touchStart',90)
        for d in(80,70,60,50,40):await T('touchMove',d);await asyncio.sleep(.05)
        await T('touchEnd',0);await asyncio.sleep(.4);h3=await q.evaluate('Iso.x.info().h');nilai('5 cubit dua jari zoom papan, halaman nggak ikut',h3>h0*1.3 and await q.evaluate('visualViewport.scale')==z0==1,f'{h0:.2f} jadi {h3:.2f}');await q.context.close()
        # 8: enam bidak satu petak
        for t in(4,18,13):
            q=await buka({'pos':[t]*6},bots=(0,)*6);await asyncio.sleep(1.5);B=await q.evaluate('Iso.x.info().bidak');dm=min(((u['x']-v['x'])**2+(u['z']-v['z'])**2)**.5 for i,u in enumerate(B) for v in B[:i]);await q.context.close();nilai(f'8 enam bidak di petak {t} punya tempat masing-masing',dm>.25,f'jarak terdekat {dm:.2f}')
        # 11: setelan
        for g,nm in(({'jalan':False},'jalan'),({'dadu':False},'dadu'),({'kamera':False},'gerak kamera'),({'ikut':False},'kamera ikut'),({'jalan':False,'dadu':False,'kamera':False,'ikut':False},'semua')):
            X=[]
            for tiga in(True,False):
                q=await buka({'pos':[2,20,20]},tiga=tiga,gerak=g);await asyncio.sleep(1.5)
                if tiga:await q.evaluate(REKAM)
                t=time.time();await kocok(q,1,5);await sampai(q,"!!document.querySelector('[data-a=beli]')");X.append((await q.evaluate(f'(({{f,d,pl,o,t,v}})=>({{f,d,pl,o,t,v}}))({S})'),round(time.time()-t,1)))
                if tiga and 'ikut' in g:nilai('11 kamera ikut mati: diam di papan utuh',await q.evaluate("RK.every(r=>r.m==='papan')"))
                await q.context.close()
            nilai(f'11 setelan {nm} mati, hasil permainan tetap sama',X[0][0]==X[1][0] and X[0][0]['pl'][0]['p']==8 and X[0][0]['d']==[1,5],[x[1] for x in X])
        # 9, 10: online. Tamu reload di tengah langkah bidak.
        o={'pos':[3,12,20],'t':1};a=await buka(o,mode='online',kode='QKAM');d=await buka(o,mode='online',kode='QKAM',aku='p1',nama='Budi',gerak={'jalan':False,'kamera':False});s=await buka(o,mode='online',kode='QKAM',aku='p2',nama='Sari',tiga=False);await asyncio.sleep(6)
        kirim=await a.evaluate("()=>{window.NK=0;const w=WebSocket.prototype.send;WebSocket.prototype.send=function(x){NK++;return w.call(this,x)};return 1}")
        await a.evaluate(f"PAKSA={json.dumps(D(6,5))}");await d.click('[data-a=kocok]');await sampai(a,"document.querySelector('#kata').innerText.includes('jalan ke')");n0=await a.evaluate('NK');await asyncio.sleep(1);await s.reload();await asyncio.sleep(.8);n1=await a.evaluate('NK');await s.click('#lagi');await sampai(a,diam);await asyncio.sleep(5)
        P=[await x.evaluate(S+'.pl.map(p=>p.p)') for x in(a,d,s)];B=[[y['t'] for y in await x.evaluate('Iso.x.info().bidak')] for x in(a,d)];s2=await s.evaluate("[0,1,2].map(i=>document.querySelector('#b'+i).style.transform)")
        harap=await a.evaluate("1");nilai('9 posisi bidak sama di tiga HP, walau setelan animasinya beda',P[0]==P[1]==P[2]==B[0]==B[1]==[3,23,20],P+B);nilai('10 habis reload, bidak tetap di posisi terakhir',P[2][1]==23 and len(set(s2))==3,s2)
        nilai('9 animasi nggak dikirim lewat jaringan',n1-n0<=6,f'{n1-n0} pesan dalam 2 detik waktu bidak jalan');await b.close()
    print('err',ER[:3]);gagal=[n for n,k in HAS if not k];print('REKAP',len(HAS)-len(gagal),'/',len(HAS));sys.exit(bool(gagal or ER))
asyncio.run(main())
