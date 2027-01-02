"""Bangunan di petak: tiap tingkat, jual, gadai, batas petak, jarak ke bidak, tiga HP, sambung ulang, dan bocor memori. Gagal: kode 1."""
import asyncio,json,sys,time
from identitas import UJI
from playwright.async_api import async_playwright
ARG='--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist --no-proxy-server'.split()
INIT=UJI+"window.JN_THREE='/three.local.js';window.JN_RELAY=['ws://127.0.0.1:9001'];"
MASUK="""([o,mode,kode,aku,nama,bots])=>{const s=G.baru('p0',15);s.pl=bots.map((b,i)=>{const p=G.mk('p'+i,['Tinus','Budi','Sari','Rina','Ucok','Yos'][i],b);p.w=i;return p});s.f='akhir';s.t=0;s.v=50;s.r=2;const{pos,punya,lv,uang,...z}=o;(pos||[]).forEach((x,i)=>s.pl[i].p=x);Object.assign(s,z);for(const t in punya||{})s.o[t]=punya[t];for(const t in lv||{})s.l[t]=lv[t];if(uang)s.pl[0].m=uang;localStorage.setItem('jn-papan',JSON.stringify(UJI({mode,kode,aku,namaku:nama,S:s})))}"""
S="JSON.parse(localStorage.getItem('jn-papan')).S"
AKSI="([a,t])=>{const k=document.createElement('button');k.dataset.a=a;k.dataset.g=t;document.body.append(k);k.click();k.remove()}"
ER=[];HAS=[]
def nilai(nm,ok,ket=''):HAS.append((nm,bool(ok)));print('LULUS' if ok else 'GAGAL',nm,ket,flush=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=ARG)
        async def buka(o,bots=(0,0,0),tiga=True,mode='lokal',kode='',aku='p0',nama='Tinus'):
            c=await b.new_context(viewport={'width':390,'height':800});await c.add_init_script(INIT);q=await c.new_page();q.on('pageerror',lambda e:ER.append(str(e)[:200]))
            await q.goto('http://127.0.0.1:8766/index.html');await q.evaluate("t=>localStorage.setItem('jn-tampil',JSON.stringify(t))",'3d' if tiga else '2d');await q.evaluate(MASUK,[o,mode,kode,aku,nama,list(bots)]);await q.reload()
            if tiga:await q.wait_for_function('window.Iso&&Iso.aktif',timeout=90000)
            await q.click('#lagi');await asyncio.sleep(1.5);return q
        isi=lambda q,t:q.evaluate(f"(()=>{{const x=Iso.x.periksa().petak[{t}];return{{id:x.isi.map(a=>a[0]),anak:x.anak,mati:x.mati,luntur:x.luntur}}}})()")
        beres=lambda q,t:q.wait_for_function(f"Iso.x.periksa().petak[{t}].mati===0",timeout=15000)
        P={'1':0,'2':0,'4':0,'5':0,'10':1}
        q=await buka({'punya':P,'pos':[20,21,22]})
        nilai('1 kota kosong tampil polos',(await isi(q,6))['id']==[]);nilai('2 komplek lengkap: rumah adat; belum lengkap: lahan kosong berbendera',(await isi(q,1))['id']==['tapak','bendera','dasar'] and (await isi(q,10))['id']==['alas','tapak','bendera','lahan'])
        for l,harap in((1,['tapak','bendera','rumah0','taman']),(2,['tapak','bendera','rumah0','rumah1']),(3,['tapak','hotel'])):
            m0=await q.evaluate(S+'.pl[0].m');await q.evaluate(AKSI,['bangun',2]);d=await q.evaluate(f"(()=>{{const s={S};return[s.l[2],s.pl[0].m,G.biaya(2)]}})()");x=await isi(q,2);await asyncio.sleep(.1);await q.wait_for_timeout(2600);y=await isi(q,2)
            nilai(f'{l+2} bangun tingkat {l}: state dulu, lalu gambar',d[0]==l and d[1]==m0-d[2] and y['id']==harap and y['anak']==len(harap) and y['mati']==0,str(y['id'])+f' waktu animasi ada {x["anak"]} benda')
        await q.evaluate(AKSI,['bangun',4]);nilai('batas bangun per giliran ditolak engine, gambar nggak berubah',(await isi(q,4))['id']==['tapak','bendera','dasar'])
        await q.context.close();q=await buka({'punya':P,'lv':{'2':3},'pos':[20,21,22],'f':'kocok'})
        for l,harap in((2,['tapak','bendera','rumah0','rumah1']),(1,['tapak','bendera','rumah0','taman']),(0,['tapak','bendera','dasar'])):
            m0=await q.evaluate(S+'.pl[0].m');await q.evaluate(AKSI,['bongkar',2]);await q.wait_for_timeout(1700);y=await isi(q,2);m1=await q.evaluate(S+'.pl[0].m');ui=await q.evaluate(f"document.querySelector('#orang .sal').textContent===G.fmt({S}.pl[0].m)");nilai(f'6 jual sampai tingkat {l}, saldo di layar ikut',y['id']==harap and y['anak']==len(harap) and m1>m0 and ui,y['id'])
        await q.evaluate(AKSI,['gadai',2]);await q.wait_for_timeout(700);y=await isi(q,2);nilai('7 digadai: warna luntur dan gembok, bangunan tetap',y['luntur'] and y['id']==['tapak','bendera','dasar','gembok']);await q.evaluate("document.querySelector('#k2').dispatchEvent(new MouseEvent('click',{bubbles:true}))");k=await q.inner_text('#isi');nilai('7 kartu kota nampilin status gadai','Digadai' in k and 'Tebus' in k);await q.click('[data-tutup]')
        await q.evaluate(AKSI,['tebus',2]);await q.wait_for_timeout(700);y=await isi(q,2);nilai('7 ditebus: normal lagi',not y['luntur'] and 'gembok' not in y['id']);await q.context.close()
        # panel dari state
        q=await buka({'punya':{**P,'10':1},'lv':{'1':2,'2':1},'pos':[20,21,22]});await q.evaluate("document.querySelector('#k1').dispatchEvent(new MouseEvent('click',{bubbles:true}))");k=await q.inner_text('#isi');c=await q.evaluate(f"(()=>{{const s={S};return[G.fmt(G.sewa(s,1)),G.fmt(G.biaya(1)),G.fmt(G.T[1].p)]}})()");nilai('kartu kota cocok dengan engine',all(x in k for x in c+['Tinus','2 rumah','Komplek lengkap','Ranah Minang']),c);await q.context.close()
        # 12, 13: aksi beruntun dan bolak-balik
        q=await buka({'punya':P,'pos':[20,21,22]})
        for _ in range(3):await q.evaluate(AKSI,['bangun',2]);await asyncio.sleep(.12)
        for _ in range(2):await q.evaluate(AKSI,['bongkar',2]);await asyncio.sleep(.12)
        await q.wait_for_timeout(2600);y=await isi(q,2);nilai('12 bangun dan jual beruntun: nggak ada benda dobel',y['id']==['tapak','bendera','rumah0','taman'] and y['anak']==4 and y['mati']==0,y)
        G0=await q.evaluate('(()=>{const x=Iso.x.periksa();return[x.geo,x.model]})()');M=await q.evaluate(f"""async()=>{{const s={S},L=[],c=()=>{{const x=Iso.x.periksa();return[x.geo,x.model,x.benda,x.petak.reduce((a,y)=>a+(y?y.anak:0),0)]}},tidur=m=>new Promise(r=>setTimeout(r,m));const acak=n=>{{const q=JSON.parse(JSON.stringify(s));for(let i=0;i<36;i++)if(G.T[i].p&&(i*7+n)%5===0){{q.o[i]=(n+i)%3;q.l[i]=G.T[i].r?(n+i)%4:0;q.g[i]=(n+i)%6===0?1:0}}return q}};
          for(let n=0;n<60;n++){{Iso.x.state(acak(n));if(n%3===0)await tidur(60)}}await tidur(2600);Iso.x.state(s);await tidur(2600);L.push(c());for(let r=0;r<5||r<30&&L.at(-1)[0]!==L.at(-2)[0];r++){{for(let n=0;n<60;n++){{Iso.x.state(acak(n));if(n%3===0)await tidur(60)}}await tidur(2600);Iso.x.state(s);await tidur(2600);L.push(c())}}return L}}""");nilai('13 minimal 360 kali ganti isi papan, diulang sampai stabil: benda tetap, geometri cuma nambah waktu model dekat/jauh pertama digambar',all(x[1:]==M[0][1:] for x in M) and M[-1][0]-M[0][0]<=2*M[0][1]-(M[0][0]-G0[0]) and M[-1][0]==M[-2][0],[G0]+M);await q.context.close()
        # 8, 9: batas petak dan jarak ke bidak, dekat dan jauh
        q=await buka({'pos':[20,21,22]});R=await q.evaluate(f"""async()=>{{const s={S},salah=[],lebar=[];let n=0;for(const jauh of[0,1]){{Iso.x.kamera(jauh?'papan':'petak',2);await new Promise(r=>setTimeout(r,3500));for(let l=0;l<4;l++)for(const g of[0,1]){{s.o=s.o.map((_,i)=>G.T[i].p?i%3:-1);s.l=s.l.map((_,i)=>G.T[i].r?l:0);s.g=s.g.map(()=>g);Iso.x.state(null);Iso.x.state(s);const x=Iso.x.periksa();if(x.jauh!==!!jauh)salah.push('lod');x.petak.forEach((p,i)=>{{if(!p)return;p.isi.forEach(([id,x0,y0,z0,x1,y1,z1])=>{{n++;const kota=G.T[i].r;if(id!=='bendera'&&(x0<-.421||x1>.421)||z0<-.68||kota&&!['gembok','alas'].includes(id)&&z1>-.095||y0<.29)salah.push([i,l,g,jauh,id,x0,x1,z0,z1])}});const r=p.isi.filter(a=>a[0].startsWith('rumah'));if(r.length>1){{const a=r.sort((a,b)=>a[1]-b[1]);lebar.push(+(a[1][1]-a[0][4]).toFixed(3))}}}})}}}}return{{n,salah:salah.slice(0,6),jml:salah.length,lebar:Math.min(...lebar)}}}}""");nilai('8 semua bangunan di dalam petak, 21 kota x 4 tingkat, dekat dan jauh',not R['jml'] and R['n']>800,R);nilai('8 dua rumah nggak numpuk',R['lebar']>=0,R['lebar']);await q.context.close()
        mn=9
        for n in(1,2,4,6):
            for t in(2,13,20,31):
                q=await buka({'pos':[t]*n+[5]*(0 if n>1 else 1),'punya':{str(t):0},'f':'kocok'},bots=(0,)*max(2,n));z=await q.evaluate(f"(()=>{{const x=G.T,s=Iso.x.info().bidak.slice(0,{n}),c=[(i=>{{const d=i/9|0,q=i%9,a=-360+(q-1)*90+45;return[[a/100,-4.3],[4.3,a/100],[-a/100,4.3],[-4.3,-a/100]][d]}})({t})][0],mendatar=({t}/9|0)%2===0;return Math.min(...s.map(b=>mendatar?b.z-c[1]:b.x-c[0]))}})()");r=.3*{1:1.1,2:.76,4:.64,6:.5}[n];mn=min(mn,z-r);await q.context.close()
        nilai('9 alas bidak nggak masuk area bangunan, 1 sampai 6 bidak',mn>=-.1,f'tepi bidak terdekat {mn:.3f}, batas bangunan -0.100')
        # 10, 11: online
        o={'punya':P,'pos':[20,21,22]};a=await buka(o,mode='online',kode='QBGN');d=await buka(o,mode='online',kode='QBGN',aku='p1',nama='Budi');s=await buka(o,mode='online',kode='QBGN',aku='p2',nama='Sari');await asyncio.sleep(6)
        ambil="JSON.stringify(Iso.x.periksa().petak.map(x=>x&&[x.isi,x.luntur]))"
        for t in(2,2,4):await a.evaluate(AKSI,['bangun',t]);await asyncio.sleep(.5)
        await asyncio.sleep(1);await s.reload();await s.wait_for_function('window.Iso&&Iso.aktif',timeout=90000);await s.click('#lagi');await asyncio.sleep(8);X=[await x.evaluate(ambil) for x in(a,d,s)];L=[await x.evaluate(S+'.l') for x in(a,d,s)];nilai('10 bangunan sama persis di tiga HP',X[0]==X[1] and L[0]==L[1]==L[2] and L[0][2]==2 and L[0][4]==1);nilai('11 habis sambung ulang, semua bangunan balik',X[2]==X[0]);print('err',ER[:3]);await b.close()
    gagal=[n for n,k in HAS if not k];print('REKAP',len(HAS)-len(gagal),'/',len(HAS));sys.exit(bool(gagal or ER))
asyncio.run(main())
