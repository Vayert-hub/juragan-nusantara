"""Bot ngajak orang tukar aset di layar HP: tawarannya muncul, bisa diterima, dan nggak diulang waktu ditolak. Gagal: kode 1."""
import asyncio,sys
from playwright.async_api import async_playwright
from ruang import INIT,ER,nilai,rekap,sampai
S="JSON.parse(localStorage.getItem('jn-papan')).S"
# Giliran Bu Sri. Dia punya 2 kota Jogja dan 1 Priangan, orangnya kebalikannya.
PASANG="""()=>{const L=c=>G.T.map((x,i)=>x.r===c?i:-1).filter(i=>i>=0),A=L('jog'),B=L('pri'),s=G.baru('p0',15);s.pl=[G.mk('p0','Tinus',0,0),G.mk('p1','Bu Sri',3,1),G.mk('p2','Bang Ucok',2,2)];s.v=60;s.r=5;s.t=1;s.f='akhir';s.d=[1,2];s.pl.forEach(p=>{p.m=900});A.forEach((t,i)=>s.o[t]=i?1:0);B.forEach((t,i)=>s.o[t]=i?0:1);
localStorage.setItem('jn-tampil','"2d"');localStorage.setItem('jn-ajar','{"mati":1,"ok":{}}');localStorage.setItem('jn-papan',JSON.stringify({mode:'lokal',kode:'',aku:'p0',namaku:'Tinus',S:s}));return[A[0],B[0]]}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-proxy-server'])
        async def buka():
            c=await b.new_context(viewport={'width':360,'height':740});await c.add_init_script(INIT);q=await c.new_page();q.on('pageerror',lambda e:ER.append(str(e)[:200]));await q.goto('http://127.0.0.1:8766/index.html');t=await q.evaluate(PASANG);await q.reload();await q.click('#lagi');w=await sampai(q,"!!document.querySelector('#dagang:not([hidden]) [data-k=terima]')",15);return q,t,w
        q,t,w=await buka();x=await q.inner_text('#dagang');nilai('ajakan bot muncul dengan tombol jawab',w is not None and 'Bu Sri' in x,x[:160].replace('\n',' | '))
        await q.click('[data-k=terima]');w=await sampai(q,f"[0,1].every(i=>G.T.some((x,t)=>x.r&&{S}.o[t]===i&&G.lengkap({S},t)))",8);nilai('diterima: dua-duanya jadi punya komplek',w is not None);await q.context.close()
        q,t,w=await buka();await q.click('[data-k=tolak]');w=await sampai(q,f"{S}.f!=='dagang'",6);nilai('ditolak: asetnya tetap',w is not None and await q.evaluate(f"{S}.o[{t[0]}]===0&&{S}.o[{t[1]}]===1"))
        w=await sampai(q,f"{S}.t!==1",15);x=await q.evaluate(f"[{S}.rw.filter(r=>r[1].includes('Tukar aset')).length,{S}.tl]");nilai('ditolak: giliran lanjut, nggak diulang',w is not None and x==[1,{'6':5}],x);await q.context.close();await b.close()
    sys.exit(rekap())
asyncio.run(main())
