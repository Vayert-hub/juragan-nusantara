"""Batas waktu giliran online: tamu diam, tuan rumah diam, balik lewat tombol, dan waktu utang. Waktunya sungguhan, jadi lama. Gagal: kode 1."""
import asyncio,sys,time
from playwright.async_api import async_playwright
from ruang import *
# Main satu langkah buat orang yang aktif di HP ini
JALAN="(()=>{const v=s=>{const e=document.querySelector(s);if(e&&!e.disabled&&e.getClientRects().length){e.click();return s}};return v('#dagang:not([hidden]) [data-k=tolak]')||v('#lelang:not([hidden]) #llm')||v('#tombol [data-a=lewat]')||v('#tombol [data-a=tolak]')||v('#tombol [data-a=akhiri]')||v('#tombol [data-a=tunggu]')||v('#tombol [data-a=kocok]')||v('#tombol .chips button')})()"
SISA="(()=>{const e=document.querySelector('#sisa');return e.hidden?null:e.textContent})()"
D=lambda a,b:[(a-.5)/6,(b-.5)/6]
async def satu(b,kode,i,nm):
    """Pemain i kocok dadu, mendarat di kota kosong, lalu diam."""
    H=await room(b,kode,t=i,pos=[0,0,0]);q=H[i];lain=[x for x in H if x is not q];await H[0].evaluate(f'PAKSA={D(1,3)}')
    await q.click('[data-a=kocok]');siap=await sampai(q,"!!document.querySelector('#tombol [data-a=beli]:not(:disabled)')",25);t0=time.time();s0=await q.evaluate(J)
    nilai(f'{nm}: dadu beres, pilihan beli muncul',siap is not None and s0['f']=='beli')
    awal=[];mulai={};ditandai=None
    while time.time()-t0<80:
        x=await q.evaluate(J)
        for k,h in enumerate(H):
            z=await h.evaluate(SISA)
            if z and k not in mulai:mulai[k]=(time.time()-t0,z)
        if x['dm'][i]:ditandai=time.time()-t0;break
        if time.time()-t0<40 and x['v']!=s0['v']:awal.append(x['v'])
        await asyncio.sleep(.2)
    nilai(f'{nm}: hitung mundur muncul di tiga HP, 15 detik terakhir',len(mulai)==3 and all(38<=w<=52 for w,_ in mulai.values()),{k:(round(w,1),z) for k,(w,z) in mulai.items()})
    nilai(f'{nm}: 60 detik dihitung sejak animasi beres, bukan sejak kocok',ditandai and 58<=ditandai<=67 and not awal,ditandai and round(ditandai,1))
    w=await sampai(H[0],f"({J}).kp>{s0['kp']}",12);nilai(f'{nm}: bot mutusin dalam sekitar 2 detik',w is not None and w<=5,w)
    nilai(f'{nm}: cuma yang diam lihat "Gue balik"',await q.is_visible('#balik') and not any([await x.is_visible('#balik') for x in lain]))
    # Sisanya main biasa sampai giliran pemain diam datang lagi dan lewat lagi
    async def main_lain(stop,batas):
        t=time.time()
        while time.time()-t<batas:
            x=await H[0].evaluate(J)
            if stop(x):return round(time.time()-t,1)
            for h in lain:await h.evaluate(JALAN)
            await asyncio.sleep(.25)
        return None
    a=await main_lain(lambda x:x['t']!=i,70);c=await main_lain(lambda x:x['t']==i,150);d=await main_lain(lambda x:x['t']!=i,75);x=await H[0].evaluate(J)
    nilai(f'{nm}: room jalan terus, satu giliran penuh nggak nunggu 60 detik berkali-kali',None not in(a,c,d) and d<58 and x['dm'][i]==1,(a,c,d))
    return H,q,lain,main_lain
async def tamu(b):
    H,q,lain,main_lain=await satu(b,'DMTA',1,'tamu diam')
    await main_lain(lambda x:x['t']==1 and x['f'] in('kocok','beli','akhir'),150);v=(await q.evaluate(J))['v'];await q.click('#balik button');w=await sampai(H[0],f"!({J}).dm[1]",8)
    nilai('tamu balik: tanda diam dicabut',w is not None and w<4,w);await sampai(q,"document.querySelector('#balik').hidden",6);await main_lain(lambda x:x['t']==1 and x['f'] not in('lelang','dagang'),150)
    await asyncio.sleep(5);x=await q.evaluate(J);await asyncio.sleep(6);y=await q.evaluate(J)
    nilai('tamu balik: bot nggak main lagi buat dia',x['kp']==y['kp'] and x['t']==1 and not y['dm'][1],(x['f'],y['f']));nilai('tamu: state tiga HP sama',await sama(H));[await h.context.close() for h in H]
async def tuan(b):
    H,q,lain,main_lain=await satu(b,'DMTB',0,'tuan diam')
    nilai('tuan diam: dia tetap tuan rumah',(await q.evaluate(J))['h']=='p0' and (await q.evaluate(J))['e']==1)
    await q.click('#balik button');w=await sampai(q,f"!({J}).dm[0]",5);nilai('tuan balik: kendali langsung balik',w is not None and w<2,w)
    await main_lain(lambda x:x['t']==0 and x['f'] not in('lelang','dagang'),150);await asyncio.sleep(5);x=await q.evaluate(J);await asyncio.sleep(6);y=await q.evaluate(J)
    nilai('tuan balik: bot nggak main lagi buat dia',x['kp']==y['kp'] and not y['dm'][0]);nilai('tuan: state tiga HP sama',await sama(H));[await h.context.close() for h in H]
async def utang(b):
    o=[-1]*36;o[1]=o[2]=1;H=await room(b,'DMTC',t=1,pos=[0,10,0],f='utang',o=o,ut=[[1600,0,'Sewa Bogor']]);t0=time.time();await asyncio.sleep(85);x=await H[0].evaluate(J);s=await H[2].evaluate(SISA)
    nilai('utang: detik ke-85 belum ditandai dan belum ada hitung mundur',not x['dm'][1] and x['f']=='utang' and s is None);w=await sampai(H[0],f"({J}).dm[1]",50);t=time.time()
    # Jamnya mulai di antara Budi masuk dan room siap
    nilai('utang: batasnya 120 detik',w is not None and t-H[1].sejak>=119 and t-t0<=123,(round(t-H[1].sejak,1),round(t-t0,1)));nilai('utang: bot ngurus utangnya',await sampai(H[0],f"({J}).f!=='utang'",40) is not None)
    nilai('utang: state tiga HP sama',await sama(H));[await h.context.close() for h in H]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-proxy-server'])
        for h in await asyncio.gather(tamu(b),tuan(b),utang(b),return_exceptions=True):
            if isinstance(h,BaseException):nilai('jalan sampai selesai',False,repr(h)[:300])
        await b.close()
    sys.exit(rekap())
asyncio.run(main())
