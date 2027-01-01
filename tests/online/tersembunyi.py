from chrome import *
PORT=int(sys.argv[1]);HANYA=sys.argv[2].split(',') if len(sys.argv)>2 else None
# rekam semua state yang disiarkan tuan rumah + paksa dadu/kartu lewat Math.random khusus selama aksi 'kocok'
REK="""window.REK=[];window.PAKSA=null;document.addEventListener('DOMContentLoaded',()=>{const A=G.aksi;G.aksi=(S,a,...x)=>{if(a!=='kocok'||!PAKSA||S.f!=='kocok')return A(S,a,...x);const q=PAKSA.slice(),r=Math.random;Math.random=()=>q.length?q.shift():r();try{PAKSA=null;return A(S,a,...x)}finally{Math.random=r}}});
(()=>{let v;Object.defineProperty(window,'RUANG',{get:()=>v,set:x=>{const p=x.presence.bind(x);x.presence=u=>{if(u&&u.s&&u.s.f!=='lobi'){const s=u.s,l=REK[REK.length-1];if(!l||l.v!==s.v||l.e!==s.e)REK.push(JSON.parse(JSON.stringify(s)));else if(JSON.stringify(l)!==JSON.stringify(s))REK.push({...JSON.parse(JSON.stringify(s)),KEMBAR:1})}return p(u)};v=x},configurable:true})})();"""
CEK="""(()=>{const e=[];let pindah=0;for(let i=1;i<REK.length;i++){const a=REK[i-1],b=REK[i];if(b.KEMBAR)e.push('isi beda di versi sama '+b.v);if(b.e===a.e&&b.v!==a.v+1)e.push('loncat versi '+a.v+'>'+b.v);const d=b.pl.map((p,k)=>p.m-a.pl[k].m);b.tr.forEach(([k,n])=>d[k]-=n);if(d.some(x=>x))e.push('uang nggak cocok catatan v'+b.v);if(b.t!==a.t){pindah++;const n=a.pl.length;let k=a.t;do k=(k+1)%n;while(b.pl[k].x);if(b.t!==k)e.push('giliran loncat v'+b.v)}}return{langkah:REK.length,pindah,salah:e}})()"""
LAYAR="(()=>{const q=JSON.parse(localStorage.getItem('jn-papan'));const s=q.S;const f=n=>G.fmt(n);return{saldo:[...document.querySelectorAll('#orang .sal')].every((e,i)=>e.textContent===(s.pl[i].x?'bangkrut':f(s.pl[i].m))),bidak:Iso.aktif?Iso.x.info().kini===s.pl[s.t].p:s.pl.every((p,i)=>{const e=document.querySelector('#b'+i);return p.x||e&&e.style.transform!==''})}})()"
PENUH="JSON.stringify(JSON.parse(localStorage.getItem('jn-papan')).S)"
JALAN="(()=>{const v=s=>{const e=document.querySelector(s);if(e&&!e.disabled){e.click();return s}};return v('#dagang:not([hidden]) [data-k=tolak]')||v('#lelang:not([hidden]) #llm')||v('#tombol [data-a=lewat]')||v('#tombol [data-a=akhiri]')||v('#tombol [data-a=tunggu]')||v('#tombol [data-a=kocok]')||v('#tombol .chips button')})()"
HAS=[]
async def main():
    no=0
    async def siap(o,tigaA=True,tigaD=False,paksa=None):
        nonlocal no;await bersihin();no+=1;kd='SK'+chr(65+no//26)+chr(65+no%26);a=await main_online('Tinus','p0',kd,PORT,o,tigaA,REK);d=await main_online('Budi','p1',kd,PORT,o,tigaD,REK);await asyncio.sleep(5)
        if paksa:await a.js(f"(PAKSA={json.dumps(paksa)},1)")
        return a,d
    async def majukan(d,batas,ulang):
        # tamu main terus; balikan: waktu terlama tanpa kemajuan state
        t0=time.time();l=(await d.js(K))['v'];tl=t0;mx=0;n=0
        while time.time()-t0<batas and n<ulang:
            await d.js(JALAN);await asyncio.sleep(.5);v=(await d.js(K))['v']
            if v!=l:n+=1;mx=max(mx,time.time()-tl);l=v;tl=time.time()
        return n,round(max(mx,time.time()-tl) if n<ulang else mx,1)
    async def nilai(nm,a,d,maju,hid=None):
        sama=await a.sampai('true');t=time.time();ok=False
        while time.time()-t<8:
            x,y=await a.js(PENUH),await d.js(PENUH)
            if x==y:ok=True;break
            await asyncio.sleep(.1)
        r=await a.js(CEK);ly=None
        # layar boleh telat selama animasi giliran berikutnya jalan, tapi harus nyusul
        if await a.js('document.visibilityState')=='visible':
            t=time.time()
            while True:
                ly=await a.js(LAYAR)
                if all(ly.values()) or time.time()-t>15:break
                await asyncio.sleep(.1)
            if time.time()-t>1:print('   layar nyusul dalam',round(time.time()-t,1),'dtk |',await a.js("document.querySelector('#kata').innerText.slice(0,60)"))
        lulus=ok and maju[0]>0 and not r['salah'] and (ly is None or all(ly.values())) and not ER
        HAS.append((nm,lulus));print(('LULUS ' if lulus else 'GAGAL ')+nm,'| maju',maju,'| G: state sama',ok,'|',r,'| layar',ly,'| err',ER[:2],flush=True);ER.clear();await a.tutup();await d.tutup()
    D=lambda a,b:[(a-.5)/6,(b-.5)/6]
    pl0=lambda p0,p1:{'t':0,'pl':[dict(id=f'p{i}',n=n,b=b,w=i,m=1500,p=p,k=0,j=0,x=0) for i,(n,b,p) in enumerate([('Tinus',0,p0),('Budi',0,p1),('Teh Rina',1,20)])]}
    o=[-1]*36
    for q in(10,12):o[q]=0
    for q in(13,15,16):o[q]=1
    dasar=lambda t,p0=9,p1=10:{**pl0(p0,p1),'t':t,'o':o,'g':[0]*36}
    async def A1(m3):
        a,d=await siap(dasar(0),m3,False,D(1,2));await a.klik('#tombol [data-a=kocok]');assert await a.sampai("document.querySelector('#kata').innerText.includes('ngocok dadu')",5) is not None;await a.umpet();m=await majukan(d,40,2);h=await a.js('document.visibilityState');await a.lihat();await asyncio.sleep(2);await nilai(f'A1 dadu tuan rumah sendiri, {"3D" if m3 else "2D"} ({h})',a,d,m)
    async def A2(m3):
        a,d=await siap(dasar(1),m3,False,D(2,3));await d.klik('#tombol [data-a=kocok]');assert await a.sampai("document.querySelector('#kata').innerText.includes('ngocok dadu')",5) is not None;await a.umpet();m=await majukan(d,40,2);await a.lihat();await asyncio.sleep(2);await nilai(f'A2 dadu tamu, {"3D" if m3 else "2D"}',a,d,m)
    async def B(m3,lama=0,nm='B langkah bidak'):
        a,d=await siap(dasar(1),m3,False,D(5,6));await d.klik('#tombol [data-a=kocok]');assert await a.sampai("document.querySelector('#tombol').innerText.includes('Langkah')",10) is not None;await a.umpet();t=time.time();m=await majukan(d,max(40,lama),2 if not lama else 999)
        if lama:
            s=time.time()-t;assert s>=lama;nm+=f' hidden {round(s)} dtk'
        await a.lihat();await asyncio.sleep(2)
        if lama:m2=await majukan(d,25,1);m=(m[0]+m2[0],m[1]);await asyncio.sleep(1)
        await nilai(f'{nm}, {"3D" if m3 else "2D"}',a,d,m)
    async def C1(m3):
        a,d=await siap(dasar(1,9,0),m3,False,D(1,2)+[.37]);await d.klik('#tombol [data-a=kocok]');r=await a.sampai("!document.querySelector('#kabar').hidden",15);assert r is not None;k=await a.js("document.querySelector('#kabar').innerText.slice(0,40)");await a.umpet();m=await majukan(d,40,2);await a.lihat();await asyncio.sleep(2);await nilai(f'C1 kartu Kabar "{k!r}", {"3D" if m3 else "2D"}',a,d,m)
    async def C2(m3):
        s=dasar(1);s.update(f='beli');s['pl'][1]['p']=17;s['pl'][2]['m']=0;s['o'][17]=-1
        a,d=await siap(s,m3);await d.klik('#tombol [data-a=lewat]');await d.sampai("!document.querySelector('#lelang').hidden",8);await d.klik('#llb');await a.sampai("!!document.querySelector('#llm')",5);await a.klik('#llm');r=await a.sampai("document.querySelector('#lelang').innerText.includes('Hasil lelang')",25);assert r is not None,await a.js("document.querySelector('#lelang').innerText");await a.umpet();m=await majukan(d,40,2);await a.lihat();await asyncio.sleep(2);await nilai(f'C2 hasil lelang, {"3D" if m3 else "2D"}',a,d,m)
    async def C3(m3):
        s=dasar(1);s.update(f='utang',ut=[[3000,0,'Sewa Jakarta']]);a,d=await siap(s,m3);await d.sampai("!!document.querySelector('[data-a=cekpailit]')",5);await d.klik('[data-a=cekpailit]');await d.klik('[data-a=pailit]');r=await a.sampai("document.querySelector('#isi').innerText.includes('Budi bangkrut')",8);assert r is not None;v0=(await a.js(K))['v'];await a.umpet();await asyncio.sleep(12);v1=(await a.js(K))['v'];await a.lihat();await asyncio.sleep(3);await nilai(f'C3 pengumuman bangkrut (bot jalan waktu hidden), {"3D" if m3 else "2D"}',a,d,(v1-v0,0))
    async def E(m3):
        a,d=await siap(dasar(1),m3,True,D(5,6));await d.klik('#tombol [data-a=kocok]');assert await a.sampai("document.querySelector('#tombol').innerText.includes('Langkah')",10) is not None;await asyncio.gather(a.umpet(),d.umpet());h=[await a.js('document.visibilityState'),await d.js('document.visibilityState')];await asyncio.sleep(20);ses=await d.js("document.querySelector('#kata').innerText.includes('jalan ke')");await asyncio.gather(a.lihat(),d.lihat());m=await majukan(d,30,2);await asyncio.sleep(2);await nilai(f'E dua-duanya {h} 20 dtk, tamu masih nyangkut di animasi={ses}, {"3D" if m3 else "2D"}',a,d,m)
    async def F(m3):
        a,d=await siap(dasar(1),m3,False,D(5,6));await d.klik('#tombol [data-a=kocok]');assert await a.sampai("document.querySelector('#tombol').innerText.includes('Langkah')",10) is not None
        for _ in range(6):await a.js("(()=>{for(let i=0;i<5;i++)document.dispatchEvent(new Event('visibilitychange'))})()");await a.umpet();await a.lihat()
        m=await majukan(d,40,2);await asyncio.sleep(3);await nilai(f'F bolak-balik hidden 6x + event dobel 30x, {"3D" if m3 else "2D"}',a,d,m)
    for f,x in [(A1,1),(A1,0),(A2,1),(A2,0),(B,1),(B,0),(C1,1),(C1,0),(C2,1),(C2,0),(C3,1),(C3,0)]:
        if HANYA and f.__name__ not in HANYA:continue
        try:await f(bool(x))
        except Exception as e:print('GAGAL TES',f.__name__,x,repr(e)[:250],flush=True);HAS.append((f.__name__,False))
    if not HANYA or 'D' in HANYA:
        for x in(1,0):await B(bool(x),60,'D')
    for f,x in[(E,1),(E,0),(F,1),(F,0)]:
        if HANYA and f.__name__ not in HANYA:continue
        try:await f(bool(x))
        except Exception as e:print('GAGAL TES',f.__name__,x,repr(e)[:250],flush=True);HAS.append((f.__name__,False))
    await bersihin()
    print('REKAP',sum(b for _,b in HAS),'/',len(HAS))
asyncio.run(main())
