"""Layar akhir dan main lagi: rincian, gambar hasil, satu layar, dan room online dengan dua tamu. Gagal: kode 1."""
import asyncio,os,struct,sys
from playwright.async_api import async_playwright
from ruang import *
FOTO=os.environ.get('FOTO')
JALAN="(()=>{const v=s=>{const e=document.querySelector(s);if(e&&!e.disabled&&e.getClientRects().length){e.click();return s}};return v('#dagang:not([hidden]) [data-k=tolak]')||v('#lelang:not([hidden]) #llm')||v('#tombol [data-a=lewat]')||v('#tombol [data-a=tolak]')||v('#tombol [data-a=akhiri]')||v('#tombol [data-a=tunggu]')||v('#tombol [data-a=kocok]')||v('#tombol .chips button')})()"
HASIL="document.querySelector('#isi [data-hasil]')&&!document.querySelector('#lembar').hidden"
S="JSON.parse(localStorage.getItem('jn-papan')).S"
# Gim yang tinggal satu langkah lagi tamat, dengan sewa dan bangunan
O={'f':'akhir','r':15,'t':2,'pos':[5,10,3],'o':[0 if i in(1,2,4,8) else 1 if i in(10,12) else -1 for i in range(36)],'l':[3 if i==1 else 1 if i==2 else 0 for i in range(36)],'sw':{'1':640,'8':85,'46':50}}
LOKAL="""o=>{const s=G.baru('p0',15);s.pl=[G.mk('p0','Juragan Kopi',0,2),G.mk('p1','Bu Sri',2,0),G.mk('p2','Bang Ucok',2,1),G.mk('p3','Teh Rina',2,3),G.mk('p4','Daeng Ali',2,4),G.mk('p5','Mama Yos',2,5)];const{pos,...z}=o;s.v=90;Object.assign(s,z);s.t=5;for(const k in s.sw)s.pl[Math.floor(k/36)].st+=s.sw[k];s.pl[3].x=1;s.pl[3].m=0;s.bk=[{i:3,ke:0,w:'Sewa Padang',n:300,m:0,u:0,t:[],l:[],g:[],c:0,r:9,j:0}];localStorage.setItem('jn-tampil','"2d"');localStorage.setItem('jn-ajar','{"mati":1,"ok":{}}');localStorage.setItem('jn-papan',JSON.stringify({mode:'lokal',kode:'',aku:'p0',namaku:'Juragan Kopi',S:s}))}"""
async def lokal(b):
    c=await b.new_context(viewport={'width':360,'height':640},accept_downloads=True);await c.add_init_script(INIT+"delete Navigator.prototype.share;");q=await c.new_page();q.on('pageerror',lambda e:ER.append(str(e)[:200]));await q.goto('http://127.0.0.1:8766/index.html');await q.evaluate(LOKAL,O);await q.reload();await q.click('#lagi')
    nilai('tamat: layar akhir kebuka sendiri',await sampai(q,HASIL,25) is not None);t=await q.inner_text('#isi');await asyncio.sleep(.3)
    if FOTO:await q.screenshot(path=f'{FOTO}/akhir.png');await q.screenshot(path=f'{FOTO}/akhir-penuh.png')
    nilai('peringkat enam pemain, yang bangkrut paling bawah',await q.evaluate("document.querySelectorAll('#isi .hsl li').length")==6 and 'Teh Rina' in (await q.inner_text('#isi .hsl li:last-child')) and 'Bangkrut' in (await q.inner_text('#isi .hsl li:last-child')))
    r=await q.evaluate("(()=>{const L=[...document.querySelectorAll('#isi .hsl li')].slice(0,5).map(e=>({s:[...e.querySelectorAll('i')].map(y=>y.textContent),t:e.children[3].textContent}));const n=x=>x.includes(' M')?Math.round(parseFloat(x.replace('Rp','').replace(',','.'))*1000):parseInt(x.replace('Rp',''));return L.map(x=>[x.s.map(y=>n(y.slice(y.indexOf('Rp')))).reduce((a,b)=>a+b,0),n(x.t)])})()")
    nilai('uang, kota, dan bangunan dijumlah sama dengan total',all(a==b for a,b in r),r);nilai('sebab menang dari angka nyata: sewa dan kota paling cuan','Rp725 jt' in t and 'Padang' in t and 'Rp640 jt' in t and 'Unggul' in t,t[:230].replace('\n',' | '))
    async with q.expect_download(timeout=15000) as d:await q.click('[data-a=bagikan]')
    f=await(await d.value).path();B=open(f,'rb').read();w,h=struct.unpack('>II',B[16:24]);nilai('Bagikan hasil: tanpa menu bagikan, gambarnya diunduh',B[:8]==b'\x89PNG\r\n\x1a\n' and (w,h)==(1080,1350) and len(B)>40000,(w,h,len(B)))
    if FOTO:open(f'{FOTO}/bagikan.png','wb').write(B)
    await q.evaluate("window.KIRIM=null;navigator.canShare=()=>true;navigator.share=async d=>{KIRIM={n:d.files[0].name,t:d.files[0].type,z:d.files[0].size}};0");await q.click('[data-a=bagikan]');await asyncio.sleep(.5);k=await q.evaluate('KIRIM');nilai('Bagikan hasil: lewat menu bagikan HP',k and k['t']=='image/png' and k['z']==len(B),k)
    await q.click('#isi [data-a=lagi]');await asyncio.sleep(.6);s=await q.evaluate(S);nilai('satu layar, main lagi: pemain, bot, bidak, dan lama main sama',[(p['n'],p['b'],p['w']) for p in s['pl']]==[('Juragan Kopi',0,2),('Bu Sri',2,0),('Bang Ucok',2,1),('Teh Rina',2,3),('Daeng Ali',2,4),('Mama Yos',2,5)] and s['max']==15 and s['r']==1 and s['f']=='kocok' and s['v']>90)
    nilai('main lagi: papan bersih, catatan nol, nggak ada sisa selisih uang',all(o==-1 for o in s['o']) and s['sw']=={} and not any(p['x'] or p['st'] for p in s['pl']) and await q.evaluate("!document.querySelector('#nota').children.length&&document.querySelector('#lembar').hidden&&!document.querySelectorAll('.kota .lv g').length"))
    await q.click('[data-a=kocok]');nilai('main lagi: dadu langsung bisa dikocok',await sampai(q,f'{S}.v>{s["v"]}',5) is not None);await c.close()
async def online(b):
    H=await room(b,'LAGI',**O);a,d,s=H;kode='LAGILAGI';w=[await sampai(q,HASIL,25) for q in H];nilai('online tamat: layar akhir kebuka di tiga HP',None not in w,w)
    T=[await q.evaluate("[...document.querySelectorAll('#isi .hsl li')].map(e=>e.textContent).join()+[...document.querySelectorAll('#isi>p')].map(e=>e.textContent).join()") for q in H];nilai('online: peringkat dan sebab menang sama di tiga HP',T[0]==T[1]==T[2] and len(T[0])>60)
    nilai('online: cuma tuan rumah yang punya Main lagi',[await q.locator('#isi [data-a=lagi]').count() for q in H]==[1,0,0]);v0=52
    await a.click('#isi [data-a=lagi]');w=[await sampai(q,"!document.querySelector('#lobi').hidden&&document.querySelectorAll('#hadir .kursi').length===3&&document.querySelector('#lembar').hidden&&document.querySelector('#bawah').hidden",12) for q in H];nilai('main lagi: dua tamu kebawa ke lobi',None not in w,w)
    nilai('main lagi: room-nya sama',all([(await q.inner_text('#kode')).replace('-','')==kode for q in H]));x=await sama(H);nilai('main lagi: nomor state lanjut naik, kursinya sama',x and x['v']>50 and x['f']=='lobi' and x['id']==['p0','p1','p2'] and x['h']=='p0',x and (x['v'],x['id']))
    nilai('main lagi: lama main ikut kebawa',await a.input_value('#ronde2')=='15');await a.click('#mulai2');w=[await sampai(q,"!document.querySelector('#bawah').hidden",10) for q in H];x=await sama(H);nilai('gim kedua: mulai dari modal awal di tiga HP',None not in w and x and x['m']==[1500,1600,1700] and x['r']==1,x and x['m'])
    lihat=set()
    for _ in range(900):
        x=await a.evaluate(J);lihat.add(x['t'])
        if x['r']>=2 and x['t']==0:break
        for q in H:await q.evaluate(JALAN)
        await asyncio.sleep(.25)
    nilai('gim kedua: satu putaran penuh, semua kebagian giliran',x['r']>=2 and lihat=={0,1,2},(x['r'],sorted(lihat)));nilai('gim kedua: state tiga HP sama',await sama(H));[await q.context.close() for q in H]
async def tuan_pergi(b):
    """Tuan rumah keluar di layar akhir: penggantinya yang dapat tombol Main lagi."""
    H=await room(b,'PRGI',**O);a,d,s=H;await sampai(d,HASIL,25);await sampai(a,HASIL,10);await a.click('#isi [data-a=pulang]');w=await sampai(d,"!!document.querySelector('#isi [data-a=lagi]')",45);nilai('tuan rumah pulang: Budi dapat tombol Main lagi',w is not None,w)
    await d.click('#isi [data-a=lagi]');w=await sampai(s,"!document.querySelector('#lobi').hidden&&document.querySelectorAll('#hadir .kursi').length===2",15);await asyncio.sleep(1);x=[await q.inner_text('#hadir') for q in(d,s)];nilai('Budi ngajak main lagi, Sari ikut, Tinus sudah nggak ada',w is not None and all('Budi' in t and 'Sari' in t and 'Tinus' not in t for t in x),x);[await q.context.close() for q in H]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-proxy-server'])
        for h in await asyncio.gather(lokal(b),online(b),tuan_pergi(b),return_exceptions=True):
            if isinstance(h,BaseException):nilai('jalan sampai selesai',False,repr(h)[:400])
        await b.close()
    sys.exit(rekap())
asyncio.run(main())
