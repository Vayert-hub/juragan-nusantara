"""Petunjuk pemain baru: muncul sekali, nunjuk tombol yang benar, bisa dilewati dan diulang, nggak ganggu pemain lama. Gagal: kode 1."""
import asyncio,json,sys,time
from playwright.async_api import async_playwright
S="JSON.parse(localStorage.getItem('jn-papan')).S";ER=[];HAS=[]
MASUK="""([o,nama])=>{const s=G.baru('p0',15);s.pl=[G.mk('p0','Tinus',0),G.mk('p1','Budi',o.b2||0),G.mk('p2','Sari',0)];s.pl.forEach((p,i)=>p.w=i);s.f='kocok';s.v=50;s.r=2;const{pos,punya,uang,b2,...z}=o;(pos||[]).forEach((x,i)=>s.pl[i].p=x);Object.assign(s,z);for(const t in punya||{})s.o[t]=punya[t];if(uang!==undefined)s.pl[0].m=uang;localStorage.setItem('jn-papan',JSON.stringify({mode:'lokal',kode:'',aku:'p0',namaku:nama,S:s}))}"""
def nilai(nm,ok,ket=''):HAS.append((nm,bool(ok)));print('LULUS' if ok else 'GAGAL',nm,ket,flush=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-proxy-server'])
        async def hal(url='',awal=None,w=360,h=740):
            c=await b.new_context(viewport={'width':w,'height':h});q=await c.new_page();q.on('pageerror',lambda e:ER.append(str(e)[:200]));await q.goto('http://127.0.0.1:8766/index.html'+url)
            await q.evaluate("o=>{localStorage.clear();localStorage.setItem('jn-tampil','\"2d\"');for(const k in o||{})localStorage.setItem(k,JSON.stringify(o[k]))}",awal);await q.reload();return q
        teks=lambda q:q.evaluate("(()=>{const a=document.querySelector('#ajar');return a.hidden?null:document.querySelector('#ajb span').textContent})()")
        async def tunggu(q,isi,batas=12):
            t=time.time()
            while time.time()-t<batas:
                x=await teks(q)
                if x and isi in x:return x
                await asyncio.sleep(.1)
            return None
        async def sampai2(q): # tunggu animasi dadu dan jalan selesai
            for _ in range(200):
                if await q.evaluate("!!document.querySelector('#tombol button:not(:disabled)')||JSON.parse(localStorage.getItem('jn-papan')).S.t!==0"):return
                await asyncio.sleep(.1)
        async def main_state(o,ok=None):
            q=await hal(awal={'jn-ajar':{'mati':0,'ok':ok or {}}});await q.evaluate(MASUK,[o,'Tinus']);await q.reload();await q.click('#lagi');return q
        q=await hal();nilai('Main sekarang ada dan paling menonjol',await q.is_visible('#sekarang') and await q.evaluate("[...document.querySelectorAll('#awal button.u')].map(e=>e.id).join()==='sekarang'"))
        await q.click('#sekarang');s=await q.evaluate(S);nilai('Main sekarang: 1 orang, 3 bot Medium, 10 ronde',[x['b'] for x in s['pl']]==[0,2,2,2] and s['max']==10 and s['f']=='kocok')
        x=await tunggu(q,'ngocok');r=await q.evaluate("(()=>{const a=document.querySelector('#ajl').getBoundingClientRect(),b=document.querySelector('[data-a=kocok]').getBoundingClientRect(),t=document.querySelector('#ajb').getBoundingClientRect(),k=document.querySelector('#kata').getBoundingClientRect();return[a.left<b.left&&a.right>b.right&&a.top<b.top&&a.bottom>b.bottom,t.bottom<=k.top+1&&t.left>=0&&t.right<=innerWidth]})()");nilai('kocok: sorotan pas di tombol, balon nggak nutupin keterangan',x and all(r),r)
        v=await q.evaluate(S+'.v');await q.click('[data-a=kocok]');nilai('tombolnya tetap bisa ditekan lewat sorotan',await q.evaluate(S+'.v')==v+1 and await teks(q) is None);await q.context.close()
        q=await hal(awal={'jn-nama':'Tinus'});nilai('pemain lama: nggak dikasih petunjuk', (await q.evaluate("JSON.parse(localStorage.getItem('jn-ajar')).mati"))==1);await q.evaluate(MASUK,[{},'Tinus']);await q.reload();await q.click('#lagi');await asyncio.sleep(1.5);nilai('pemain lama: main tanpa diganggu',await teks(q) is None)
        await q.click('#aturan');await q.click('[data-ajar]');nilai('Aturan: petunjuk bisa diputar ulang',await tunggu(q,'ngocok'));await q.click('[data-lewat]');await asyncio.sleep(1);nilai('Lewati petunjuk: hilang dan nggak balik',await teks(q) is None and not await q.evaluate('Ajar.nyala()'));await q.context.close()
        # Pengaturan: dimatikan, dinyalakan, diulang
        q=await main_state({'pos':[3,2,2]});await tunggu(q,'ngocok');await q.click('#suara');ada=await q.is_checked('#sajar');await q.uncheck('#sajar');await q.click('[data-tutup]');await asyncio.sleep(1.2);mati=await teks(q);await q.click('#suara');await q.check('#sajar');await q.click('[data-tutup]');lagi=await tunggu(q,'ngocok',4);nilai('Pengaturan: petunjuk bisa dimatikan dan dinyalakan lagi',ada and mati is None and lagi)
        await q.click('[data-a=kocok]');awal=await q.evaluate("JSON.parse(localStorage.getItem('jn-ajar')).ok.kocok");await sampai2(q);await q.click('#suara');await q.click('#isi [data-ajar]');nilai('Pengaturan: petunjuk bisa diulang dari awal',awal==1 and await q.evaluate("(()=>{const d=JSON.parse(localStorage.getItem('jn-ajar'));return!d.mati&&!d.ok.kocok})()"));await q.context.close()
        q=await hal('?room=ABCD');nilai('datang dari undangan: tombol utamanya Gabung, bukan Main sekarang',await q.evaluate("[...document.querySelectorAll('#awal button.u')].map(e=>e.id).join()==='gabung'&&document.querySelector('#gabung').getBoundingClientRect().top<document.querySelector('#sekarang').getBoundingClientRect().top"));await q.context.close()
        for nm,o,ok,isi in(('beli',{'f':'beli','pos':[8,2,2]},{},'Beli'),('uang kurang',{'f':'beli','pos':[8,2,2],'uang':200,'punya':{'1':0,'2':0}},{},'Gadai dulu'),('bangun',{'f':'akhir','pos':[3,2,2],'punya':{'1':0,'2':0,'4':0}},{},'Bangun rumah'),('macet',{'f':'macet','pos':[9,2,2]},{},'bebas'),('tawar kota lawan',{'f':'tawar','pos':[8,2,2],'punya':{'8':1},'tw':{'n':0,'h':0,'c':0,'r':300}},{},'Tawar'),('tawaran masuk',{'f':'jawab','t':1,'pos':[2,8,2],'punya':{'8':0},'tw':{'n':1,'h':300,'c':0,'r':300}},{},'Pilih aja'),('pilih kota',{'f':'terbang','pos':[27,2,2]},{},'Pilih kotanya'),('komplek',{'pos':[3,2,2],'punya':{'1':0}},{'kocok':1},'3 kota'),('lelang',{'f':'lelang','pos':[8,2,2],'ll':{'t':8,'h':0,'i':-1,'n':0,'k':1,'x':[0,0,0]}},{},'tertinggi')):
            try:
                q=await main_state(o,ok);x=await tunggu(q,isi,6);d=await q.evaluate("(()=>{const t=document.querySelector('#ajb').getBoundingClientRect();return t.left>=0&&t.right<=innerWidth&&t.top>=0&&t.bottom<=innerHeight})()");nilai('muncul waktu '+nm,x and d,x or await q.inner_text('#kata'));await q.context.close()
            except Exception as e:nilai('muncul waktu '+nm,False,repr(e)[:200])
        q=await main_state({'pos':[3,2,2],'punya':{'1':0}},{'kocok':1});await tunggu(q,'3 kota');a=await q.evaluate(S);await q.click('[data-oke]');await asyncio.sleep(1);nilai('komplek: Oke nutup petunjuk, state nggak berubah, nggak muncul lagi',a==await q.evaluate(S) and await teks(q) is None);await q.context.close()
        q=await main_state({'pos':[3,2,2]});await tunggu(q,'ngocok');await q.click('#aturan');await asyncio.sleep(.8);t1=await teks(q);await q.click('[data-tutup]');nilai('lembar lain kebuka: petunjuk ngalah, lalu balik',t1 is None and await tunggu(q,'ngocok',4));await q.context.close();await b.close()
    print('err',ER[:3]);g=[n for n,k in HAS if not k];print('REKAP',len(HAS)-len(g),'/',len(HAS));sys.exit(bool(g or ER))
asyncio.run(main())
