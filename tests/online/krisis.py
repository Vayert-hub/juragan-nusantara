import asyncio,time
from identitas import UJI
from playwright.async_api import async_playwright
ST="""([aku,nama,kode,t])=>{const s=G.baru('p0',15);s.pl=[G.mk('p0','Tinus',0),G.mk('p1','Budi',0),G.mk('p2','Sari',0),G.mk('p3','Teh Rina',1)];s.pl.forEach((p,i)=>p.w=i);s.f='kocok';s.t=t;[10,12].forEach(q=>s.o[q]=0);[13,16,15].forEach(q=>s.o[q]=1);[30,31].forEach(q=>s.o[q]=2);s.r=3;s.v=50;const X=kode[3];if(X!=='Z'){s.f='utang';s.pl[t].p=10;s.pl[t].m=20;s.ut=[[X==='A'?250:1900,0,'Sewa Bogor']];s.g[16]=1;s.l[10]=0}localStorage.setItem('jn-tampil','"2d"');localStorage.setItem('jn-papan',JSON.stringify(UJI({mode:'online',kode,aku,namaku:nama,S:s})))}"""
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
        K="(()=>{const s=JSON.parse(localStorage.getItem('jn-papan')).S;return {v:s.v,m:s.pl.map(p=>p.m),g:s.g,l:s.l,o:s.o,rw:s.rw,f:s.f,t:s.t,ut:s.ut,bk:s.bk,x:s.pl.map(p=>p.x),h:NAMA(s.h)}})()"
        async def semua(H,ket):
            await asyncio.sleep(4);X=[await h[0].evaluate(K) for h in H];print(ket,'| sama:',all(x==X[0] for x in X),X[0]['m'],'fase',X[0]['f'],'giliran',X[0]['t'],'x',X[0]['x'],'bk',len(X[0]['bk']),'petak tamu',[i for i,o in enumerate(X[0]['o']) if o==1],'gadai',[i for i,g in enumerate(X[0]['g']) if g],[r[1] for r in X[0]['rw']][-3:])
        print('== A: tamu krisis, selamat')
        H=await room('QBZA',1);a,d,s=[h[0] for h in H];print('dasbor kebuka di tamu',await tunggu(d,"!!document.querySelector('.kr')"),'| di tuan',await a.evaluate("!!document.querySelector('.kr')"),'|',(await a.inner_text('#kata')).split('\n')[0])
        v=(await a.evaluate(K))['v'];await d.evaluate("v=>RUANG.presence({a:{e:1,v,a:'pailit',g:null}})",v);await semua(H,'tamu maksa pailit padahal masih mampu')
        v=(await a.evaluate(K))['v'];await s.evaluate("v=>RUANG.presence({a:{e:1,v,a:'jual',g:13}})",v);await semua(H,'orang lain maksa jual')
        await d.click('[data-j=jual][data-g="13"]');await d.dblclick('#isi [data-a=jual]');await semua(H,'jual Bandung, klik dobel')
        await d.click('[data-j=gadai][data-g="15"]');await d.click('#isi [data-a=gadai]');await semua(H,'gadai Solo, lunas');[await h[1].close() for h in H]
        print('== B: tamu bangkrut ke tuan, reload')
        H=await room('QBZB',1);a,d,s=[h[0] for h in H];await tunggu(d,"!!document.querySelector('.kr')");await d.click('[data-a=cekpailit]');await d.dblclick('[data-a=pailit]');print('pengumuman di tuan',await tunggu(a,"document.querySelector('#isi').innerText.includes('Budi bangkrut')"),'di Sari',await tunggu(s,"document.querySelector('#isi').innerText.includes('Budi bangkrut')"))
        await asyncio.sleep(5);await semua(H,'habis bangkrut');await d.reload();await d.click('#lagi');await asyncio.sleep(6);await semua(H,'yang bangkrut reload')
        v=(await a.evaluate(K))['v'];await d.evaluate("v=>RUANG.presence({a:{e:1,v,a:'kocok',g:null}})",v);await semua(H,'yang bangkrut maksa kocok');print('kartu pemain',(await s.evaluate("document.querySelector('[data-o=\"1\"]').innerText")).replace('\n',' '));[await h[1].close() for h in H]
        print('== C: tamu krisis lalu putus')
        H=await room('QBZC',1);a,d,s=[h[0] for h in H];await tunggu(d,"!!document.querySelector('.kr')");await H[1][1].close();print('beres setelah',await tunggu(a,f"({K}).f!=='utang'",60));H.pop(1);await semua(H,'sisa pemain');[await h[1].close() for h in H]
        print('== D: tuan krisis lalu putus')
        H=await room('QBZD',0);a,d,s=[h[0] for h in H];await tunggu(a,"!!document.querySelector('.kr')");await H[0][1].close();print('beres setelah',await tunggu(d,f"({K}).f!=='utang'",90));H.pop(0);await asyncio.sleep(5);await semua(H,'sisa pemain');print('tuan',(await d.evaluate(K))['h'])
        print('err',er);await b.close()
asyncio.run(main())
