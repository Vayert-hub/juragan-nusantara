import asyncio,time
from identitas import UJI
from playwright.async_api import async_playwright
ST="""([aku,nama,kode,t])=>{const s=G.baru('p0',15);s.pl=[G.mk('p0','Tinus',0),G.mk('p1','Budi',0),G.mk('p2','Sari',0),G.mk('p3','Teh Rina',1)];s.pl.forEach((p,i)=>p.w=i);s.f='kocok';s.t=t;[10,12].forEach(q=>s.o[q]=0);[13,16,15].forEach(q=>s.o[q]=1);[30,31].forEach(q=>s.o[q]=2);s.r=3;s.v=50;localStorage.setItem('jn-tampil','"2d"');localStorage.setItem('jn-papan',JSON.stringify(UJI({mode:'online',kode,aku,namaku:nama,S:s})))}"""
J="(()=>{const s=JSON.parse(localStorage.getItem('jn-papan')).S;return {v:s.v,h:NAMA(s.h),f:s.f,dg:s.dg,hs:s.hs&&s.hs.s,m:s.pl.map(p=>p.m),o:[10,12,13,15,16].map(q=>s.o[q]),g:s.g[13],rw:s.rw.map(x=>x[1])}})()"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();er=[]
        async def room(kode,t=0):
            H=[]
            for aku,nama in(('p0','Tinus'),('p1','Budi'),('p2','Sari')):
                c=await b.new_context(viewport={'width':360,'height':740});await c.add_init_script(UJI+"window.JN_RELAY=['ws://127.0.0.1:9001'];(()=>{const u=window.Object.defineProperty;let v;u(window,'claude',{get:()=>v,set:x=>{const a=x.use;x.use=async n=>{const r=await a(n);if(!r)return r;const j=r.join;return{join:async(...k)=>window.RUANG=await j(...k)}};v=x},configurable:true})})()")
                await c.route('**/mqtt.min.js',lambda r:r.fulfill(path='../../node_modules/mqtt/dist/mqtt.min.js',content_type="text/javascript",headers={"Access-Control-Allow-Origin":"*"}))
                q=await c.new_page();q.on('pageerror',lambda e:er.append(str(e)));await q.goto('http://127.0.0.1:8766/index.html');await q.evaluate(ST,[aku,nama,kode,t]);await q.reload();await q.click('#lagi');H.append((q,c))
            await asyncio.sleep(6);return H
        async def tunggu(q,f,batas=40):
            t=time.time()
            while time.time()-t<batas:
                if await q.evaluate(f):return round(time.time()-t,1)
                await asyncio.sleep(.1)
            return None
        async def ajak(q,ku,uang,minta):
            await q.click('#tombol [data-a=dagang]');await q.click('[data-p="0"]');await q.click(f'[data-a1="{ku}"]');await q.click('[data-p="1"]');await q.click(f'[data-a1="{minta}"]');await q.fill('[data-u="0"]',str(uang));await q.click('[data-k=kirim]')
        async def sama(H,ket):
            await asyncio.sleep(5);X=[await h[0].evaluate(J) for h in H];print(ket,'| sama di semua HP:',all(x==X[0] for x in X),'|',X[0]['m'],X[0]['o'],X[0]['f'],X[0]['rw'][-1:]);return X[0]
        print('== A: tuan ngajak tamu, tawar balik, pihak ketiga coba nyusup')
        H=await room('QBZA');a,d,s=[h[0] for h in H];await ajak(a,10,50,16)
        print('notifikasi di Budi (dtk)',await tunggu(d,"!!document.querySelector('[data-k=terima]')"),'| Sari lihat:',(await s.inner_text('.dgh')).replace('\n',' '),'| tombol Sari',await s.locator('#isidagang button').count())
        dg=(await a.evaluate(J))['dg'];await s.evaluate("([e,k,n])=>RUANG.presence({a:{e,v:0,a:'terima',g:n,k}})",[1,dg['k'],dg['n']]);await asyncio.sleep(3);print('Sari maksa terima -> masih nego:',(await a.evaluate(J))['f'])
        await d.evaluate("([e,k])=>RUANG.presence({a:{e,v:0,a:'balik',k,g:{t:[10],u:9999,c:0,tt:[30],uu:0,cc:0,n:1}}})",[1,dg['k']]);await asyncio.sleep(3);print('Budi kirim paket curang -> nomor tawaran tetap:',(await a.evaluate(J))['dg']['n'])
        await d.click('[data-k=balik]');await d.fill('[data-u="1"]','120');await d.click('[data-k=kirim]');print('tawar balik sampai',await tunggu(a,"!!document.querySelector('[data-k=terima]')"))
        await a.dblclick('[data-k=terima]');await sama(H,'sepakat');[await h[1].close() for h in H]
        print('== B: giliran tamu: gadai dari HP tamu, ajak tuan, tuan terima & tamu batal barengan')
        H=await room('QBZB',1);a,d,s=[h[0] for h in H];await d.evaluate("document.querySelector('#k13').dispatchEvent(new MouseEvent('click',{bubbles:true}))");await d.click('[data-a=tanya][data-j=gadai]');await d.click('[data-a=gadai]');await tunggu(a,f"({J}).g===1");x=await sama(H,'gadai tamu');print('kota 13 digadai',x['g'])
        await ajak(d,13,20,12);await tunggu(a,"!!document.querySelector('[data-k=terima]')");await asyncio.gather(*(q.evaluate(f"document.querySelector('[data-k={k}]')?.click()") for q,k in((d,'batal'),(a,'terima'))));await sama(H,'terima+batal barengan');[await h[1].close() for h in H]
        print('== C: yang diajak putus')
        H=await room('QBZC');a,d,s=[h[0] for h in H];await ajak(a,10,50,16);await tunggu(d,"!!document.querySelector('[data-k=terima]')");await H[1][1].close();print('nego ditutup setelah',await tunggu(a,f"({J}).f!=='dagang'",70),'dtk');await sama([H[0],H[2]],'putus');[await h[1].close() for h in(H[0],H[2])]
        print('== D: tuan rumah putus waktu nunggu jawaban')
        H=await room('QBZD');a,d,s=[h[0] for h in H];await ajak(a,10,50,16);await tunggu(d,"!!document.querySelector('[data-k=terima]')");await H[0][1].close();print('Budi jadi tuan setelah',await tunggu(d,f"({J}).h==='p1'",40));await asyncio.sleep(1);await d.click('[data-k=terima]');await sama(H[1:],'tetap bisa diterima')
        print('err',er);await b.close()
asyncio.run(main())
