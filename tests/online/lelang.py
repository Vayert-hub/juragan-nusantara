import asyncio,json,time
from identitas import UJI
from playwright.async_api import async_playwright
ST="""([aku,nama,kode])=>{const s=G.baru('p0',15);s.pl=[G.mk('p0','Tinus',0),G.mk('p1','Budi',0),G.mk('p2','Sari',0),G.mk('p3','Teh Rina',1)];s.pl.forEach((p,i)=>p.w=i);s.f='beli';s.d=[2,3];s.pl[0].p=13;s.pl[3].m=90;s.r=3;s.v=50;localStorage.setItem('jn-tampil','"2d"');localStorage.setItem('jn-papan',JSON.stringify(UJI({mode:'online',kode,aku,namaku:nama,S:s})))}"""
J="(()=>{const s=JSON.parse(localStorage.getItem('jn-papan')).S;return {v:s.v,e:s.e,h:NAMA(s.h),f:s.f,ll:s.ll,m:s.pl.map(p=>p.m),o13:s.o[13],lg:s.lg}})()"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();er=[]
        async def room(kode):
            H=[]
            for aku,nama in(('p0','Tinus'),('p1','Budi'),('p2','Sari')):
                c=await b.new_context(viewport={'width':360,'height':740});await c.add_init_script(UJI+"window.JN_RELAY=['ws://127.0.0.1:9001']")
                await c.route('**/mqtt.min.js',lambda r:r.fulfill(path='../../node_modules/mqtt/dist/mqtt.min.js',content_type="text/javascript",headers={"Access-Control-Allow-Origin":"*"}))
                q=await c.new_page();q.on('pageerror',lambda e:er.append(str(e)));await q.goto('http://127.0.0.1:8766/index.html');await q.evaluate(ST,[aku,nama,kode]);await q.reload();await q.click('#lagi');H.append((q,c))
            await asyncio.sleep(6);return H
        async def tunggu(q,f,batas=40):
            t=time.time()
            while time.time()-t<batas:
                if await q.evaluate(f):return round(time.time()-t,1)
                await asyncio.sleep(.1)
            return None
        async def tawar(q,n):await q.fill('#lln',str(n));await q.click('#llb')
        print('== A: dua tamu nawar barengan, penawar tertinggi lalu putus')
        H=await room('QAZA');a,d,s=[h[0] for h in H];await a.click('[data-a=lewat]')
        print('modal muncul di tamu (dtk):',await tunggu(d,"!lelang.hidden"),await tunggu(s,"!lelang.hidden"))
        await asyncio.gather(tawar(d,200),tawar(s,210));await asyncio.sleep(3)
        for n,q in zip(('tuan','budi','sari'),(a,d,s)):x=await q.evaluate(J);print(n,x['v'],x['ll']['h'],x['ll']['i'],await q.inner_text('#lld'))
        await H[2][1].close();print('tamu Sari putus; tutup setelah',await tunggu(a,f"({J}).f!=='lelang'"))
        x=await a.evaluate(J);print('pemilik',x['o13'],'uang',x['m'],x['lg'][-4:]);await asyncio.sleep(5);y=await d.evaluate(J);print('tamu sama:',y['o13']==x['o13'],y['m'][2]==x['m'][2]);[await h[1].close() for h in H[:2]]
        print('== B: tuan rumah putus di tengah lelang')
        H=await room('QAZB');a,d,s=[h[0] for h in H];await a.click('[data-a=lewat]');await tunggu(s,"!lelang.hidden");await tawar(d,180);await tunggu(s,f"(({J}).ll||{{}}).h===180");await H[0][1].close()
        print('diambil alih & selesai setelah',await tunggu(d,f"({J}).f!=='lelang'",60),'dtk');await asyncio.sleep(5)
        for q in(d,s):x=await q.evaluate(J);print('tuan',x['h'],'pemilik',x['o13'],'uang',x['m'],x['f'])
        [await h[1].close() for h in H[1:]]
        print('== C: nggak ada yang nawar, aksi palsu dari tamu')
        H=await room('QAZC');a,d,s=[h[0] for h in H];await a.click('[data-a=lewat]');await tunggu(s,"!lelang.hidden")
        print('tutup sendiri setelah',await tunggu(a,f"({J}).f!=='lelang'"),'pemilik',(await a.evaluate(J))['o13'],(await a.evaluate(J))['m'])
        print('err',er);await b.close()
asyncio.run(main())
