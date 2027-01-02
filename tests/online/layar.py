"""Layar HP 360 x 640: menu, 2 sampai 6 pemain, lembar, dan dua ketukan sampai dadu pertama. Desktop ikut dicek. Gagal: kode 1."""
import asyncio,os,sys
from playwright.async_api import async_playwright
from ruang import INIT,ER,nilai,rekap,sampai
FOTO=os.environ.get('FOTO') # folder buat menyimpan tangkapan layar
NAMA=['Juragan Kopi','Bu Sri','Bang Ucok Jaya','Teh Rina','Daeng Ali','MamaYosefinaXX']
MASUK="""([n,o])=>{const s=G.baru('p0',15);s.pl=NAMA.slice(0,n).map((x,i)=>G.mk('p'+i,x,i?2:0,i));s.pl.forEach((p,i)=>{p.m=i%2?12345:1050;p.p=i*4});s.f='kocok';s.v=50;s.r=12;Object.assign(s,o);localStorage.setItem('jn-tampil','"2d"');localStorage.setItem('jn-nama','"Juragan Kopi"');localStorage.setItem('jn-papan',JSON.stringify({mode:'lokal',kode:'',aku:'p0',namaku:'Juragan Kopi',S:s}))}"""
# Semua tombol yang kelihatan: ukuran, keluar layar, dan saling tumpuk. Tombol di belakang lembar yang lagi kebuka nggak dihitung.
TOMBOL="""()=>{const buka=['lembar','lelang','dagang','awal','atur','lobi'].map(i=>document.getElementById(i)).find(e=>!e.hidden),L=[...document.querySelectorAll('button,select,input:not([type=checkbox])')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&(!buka||buka.contains(e)||e.closest('#atas')&&!e.closest('[inert]'))).map(e=>{const r=e.getBoundingClientRect();return{n:e.id||e.dataset.a||e.dataset.o||e.dataset.k||e.textContent.slice(0,14),x:r.left,y:r.top,w:r.width,h:r.height,g:!!e.closest('.tabir,.chips')}}),kecil=L.filter(a=>a.w<43.9||a.h<43.9).map(a=>[a.n,+a.w.toFixed(1),+a.h.toFixed(1)]),tumpuk=[];
L.forEach((a,i)=>L.slice(i+1).forEach(b=>{if(a.g!==b.g)return;const w=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x),h=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);if(w>1&&h>1)tumpuk.push([a.n,b.n])}));return{kecil,tumpuk,keluar:L.filter(a=>!a.g&&(a.x<-.5||a.x+a.w>innerWidth+.5||a.y+a.h>innerHeight+.5)).map(a=>a.n),jml:L.length,lebar:document.documentElement.scrollWidth}}"""
ORANG="""()=>[...document.querySelectorAll('.org')].map(e=>{const utuh=x=>{const r=x.getBoundingClientRect(),o=e.getBoundingClientRect(),p=document.createRange();p.selectNodeContents(x);const t=p.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&t.right<=o.right+.5&&t.bottom<=o.bottom+.5&&x.scrollWidth<=x.clientWidth+1&&x.scrollHeight<=x.clientHeight+2};return[e.querySelector('b').textContent,utuh(e.querySelector('b')),utuh(e.querySelector('.sal'))]})"""
JUDUL="(()=>{const e=document.querySelector('#atas h1');return!!e.getClientRects().length&&e.scrollWidth<=e.clientWidth})()"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-proxy-server'])
        async def hal(w=360,h=640,awal=True):
            c=await b.new_context(viewport={'width':w,'height':h});await c.add_init_script(INIT);q=await c.new_page();q.on('pageerror',lambda e:ER.append(str(e)[:200]));await q.goto('http://127.0.0.1:8766/index.html')
            await q.evaluate("localStorage.clear();localStorage.setItem('jn-tampil','\"2d\"');localStorage.setItem('jn-ajar','{\"mati\":1,\"ok\":{}}')");await q.reload();return q
        async def foto(q,n):
            if FOTO:await q.screenshot(path=f'{FOTO}/{n}.png')
        def cek(nm,z,ket=''):nilai(nm,not z['kecil'] and not z['tumpuk'] and not z['keluar'] and z['jml']>0 and z['lebar']<=360,ket or {k:z[k] for k in('kecil','tumpuk','keluar') if z[k]} or f"{z['jml']} tombol")
        # Dua ketukan dari halaman kosong
        q=await hal();await foto(q,'menu');nilai('menu: judul utuh',await q.evaluate(JUDUL));nilai('menu: Main sekarang kelihatan tanpa geser',await q.evaluate("(()=>{const r=document.querySelector('#sekarang').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight})()"));cek('menu: ukuran dan susunan tombol',await q.evaluate(TOMBOL))
        await q.click('#sekarang');await q.click('[data-a=kocok]');d=await sampai(q,"(()=>{const s=JSON.parse(localStorage.getItem('jn-papan')).S;return s.d[0]>0||s.dk.length>0||s.v>2})()",5);nilai('dua ketukan dari halaman kosong sampai dadu pertama',d is not None);await q.context.close()
        q=await hal();await q.click('#satu');cek('pengaturan enam kursi',await q.evaluate(TOMBOL));await q.context.close()
        for n in(2,3,4,5,6):
            q=await hal();await q.evaluate(MASUK.replace('NAMA.slice',repr(NAMA)+'.slice'),[n,{}]);await q.reload();await q.click('#lagi');await asyncio.sleep(.6)
            O=await q.evaluate(ORANG);h=await q.evaluate("document.querySelector('#layar').getBoundingClientRect().height");await foto(q,f'giliran{n}')
            nilai(f'{n} pemain: semua nama dan saldo utuh tanpa geser',len(O)==n and all(x[1] and x[2] for x in O),[x for x in O if not(x[1] and x[2])]);nilai(f'{n} pemain: papan minimal 280 px',h>=280,round(h));cek(f'{n} pemain: ukuran dan susunan tombol',await q.evaluate(TOMBOL));await q.context.close()
        # HP yang hurufnya lebih lebar, misalnya huruf Google gagal dimuat
        for n in(3,6):
            q=await hal();await q.evaluate(MASUK.replace('NAMA.slice',repr(NAMA)+'.slice'),[n,{}]);await q.reload();await q.add_style_tag(content="*{font-family:'DejaVu Sans',Verdana,sans-serif!important}");await q.click('#lagi');await asyncio.sleep(.6)
            O=await q.evaluate(ORANG);await foto(q,f'lebar{n}');nilai(f'huruf lebar, {n} pemain: nama dan saldo utuh',len(O)==n and all(x[1] and x[2] for x in O),[x for x in O if not(x[1] and x[2])]);cek(f'huruf lebar, {n} pemain: ukuran dan susunan tombol',await q.evaluate(TOMBOL));await q.context.close()
        # Keterangan terpanjang, dan lembar yang tombolnya paling padat
        o=[-1]*36;o[1]=o[2]=o[6]=0;o[7]=o[8]=1
        for nm,z,buka in(('beli uang kurang',{'f':'beli','pos0':8},None),('pengaturan',{},'#suara'),('aturan',{},'#aturan'),('gadai',{'o':o},'[data-a=aset]'),('tukar aset',{'o':o},'[data-a=dagang]'),('kartu pemain',{'o':o},'[data-o="1"]')):
            q=await hal();x={k:v for k,v in z.items() if k!='pos0'};await q.evaluate(MASUK.replace('NAMA.slice',repr(NAMA)+'.slice').replace("Object.assign(s,o)","Object.assign(s,o);"+(f"s.pl[0].p={z['pos0']};s.pl[0].m=300;s.o[1]=0;s.o[2]=0;" if 'pos0' in z else '')),[6,x]);await q.reload();await q.click('#lagi');await asyncio.sleep(.5)
            if buka:await q.click(buka);await asyncio.sleep(.4)
            cek(f'{nm}: ukuran dan susunan tombol',await q.evaluate(TOMBOL))
            if not buka:nilai(f'{nm}: papan minimal 280 px',await q.evaluate("document.querySelector('#layar').getBoundingClientRect().height")>=280)
            await q.context.close()
        # Desktop: kartu pemain tetap satu baris, tinggi tombol atas tetap
        q=await hal(1280,800);await q.evaluate(MASUK.replace('NAMA.slice',repr(NAMA)+'.slice'),[6,{}]);await q.reload();await q.click('#lagi');await asyncio.sleep(.5)
        z=await q.evaluate("(()=>{const L=[...document.querySelectorAll('.org')].map(e=>e.getBoundingClientRect());return{baris:new Set(L.map(r=>Math.round(r.top))).size,lebar:Math.round(L[0].width),tinggi:Math.round(L[0].height),atas:Math.round(document.querySelector('#aturan').getBoundingClientRect().height),bawah:Math.round(document.querySelector('#bawah').getBoundingClientRect().height)}})()");nilai('desktop: susunannya sama dengan 1.12.1',z==DESKTOP,z);await q.context.close();await b.close()
    sys.exit(rekap())
DESKTOP={'baris':1,'lebar':132,'tinggi':54,'atas':38,'bawah':112}
asyncio.run(main())
