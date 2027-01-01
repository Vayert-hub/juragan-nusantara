"""Keamanan room: penyadap wildcard, pesan palsu, ngaku jadi orang lain, rekaman lama, dan rebutan tuan rumah. Semuanya di relay lokal. Gagal: kode 1."""
import asyncio,pathlib,re,sys,time
from playwright.async_api import async_playwright
from identitas import PEMAIN
from ruang import *
# Serangannya pakai versi yang sama dengan gamenya. Kalau beda, pesannya ditolak gara-gara versi dan tesnya lolos palsu.
VERSI=re.search(r"const VERSI='([\d.]+)'",(pathlib.Path(__file__).resolve().parents[2]/'src/index.html').read_text('utf-8'))[1]
# Klien penyerang, ditulis terpisah dari online.js. sadap: semua pesan di relay. masuk(kode): punya kode, jadi bisa baca dan nulis isi room.
SERANG="""(()=>{
const B=s=>new TextEncoder().encode(s),u8=x=>new Uint8Array(x),b64=b=>btoa(String.fromCharCode(...u8(b))).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=/g,''),S=crypto.subtle,EC={name:'ECDSA',namedCurve:'P-256'},TT={name:'ECDSA',hash:'SHA-256'};
const sambung=(...a)=>u8(a.flatMap(x=>[...u8(x)]));window.SADAP=[];window.ISI=[];
window.K=mqtt.connect('ws://127.0.0.1:9001',{clientId:'penyadap'+Math.random()});K.on('connect',()=>K.subscribe('#'));
window.kunciBaru=async jwk=>{const p=jwk?await S.importKey('jwk',jwk,EC,true,['sign']):(await S.generateKey(EC,true,['sign','verify'])).privateKey,j=await S.exportKey('jwk',p),pub=u8(await S.exportKey('raw',await S.importKey('jwk',{kty:j.kty,crv:j.crv,x:j.x,y:j.y},EC,true,['verify'])));return{p,pub,id:b64(await S.digest('SHA-256',pub)).slice(0,20),c:b64(crypto.getRandomValues(u8(6)))}};
window.masuk=async kode=>{const pk=await S.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:B('juragan-nusantara/v2'),iterations:600000},await S.importKey('raw',B(kode),'PBKDF2',false,['deriveBits']),256),h=await S.importKey('raw',pk,'HKDF',false,['deriveBits','deriveKey']),i=x=>({name:'HKDF',hash:'SHA-256',salt:u8(32),info:B(x)});
  window.TP='juragan-nusantara/v2/'+[...u8(await S.deriveBits(i('topik'),h,128))].map(x=>x.toString(16).padStart(2,'0')).join('');window.KA=await S.deriveKey(i('isi'),h,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])};
K.on('message',async(t,m)=>{const b=u8(m);SADAP.push({t,b,w:Date.now()});if(!window.KA||t!==TP)return;try{const x=u8(await S.decrypt({name:'AES-GCM',iv:b.slice(0,12),additionalData:B(t)},KA,b.slice(12)));ISI.push({pub:x.slice(64,129),...JSON.parse(new TextDecoder().decode(x.slice(129)))})}catch(e){}});
const sesi=()=>[...new Set(ISI.slice(-60).map(x=>x.c))];
// pakai: kunci buat tanda tangan; muka: kunci publik yang dipajang (boleh punya orang lain)
window.kirim=async(pakai,d,o={})=>{const isi=sambung(o.muka||pakai.pub,B(JSON.stringify({n:o.n||Date.now()+5,c:o.c||pakai.c,g:sesi(),d}))),tt=await S.sign(TT,pakai.p,sambung(B(TP+'\\n'),isi)),iv=crypto.getRandomValues(u8(12));K.publish(TP,sambung(iv,await S.encrypt({name:'AES-GCM',iv,additionalData:B(TP)},KA,sambung(tt,isi))))};
window.ulangi=(f,ms)=>{clearInterval(window.JAM);window.JAM=setInterval(f,ms);f()};window.berhenti=()=>clearInterval(window.JAM);
window.stateAsli=()=>ISI.filter(x=>x.d&&x.d.s).slice(-1)[0].d.s})()"""
ID={k:v['id'] for k,v in PEMAIN.items()};KODE='KRABKRAB'
PUTUS="document.querySelector('[data-o=\"2\"]').innerText.includes('putus')"
async def penyusup(b):
    c=await b.new_context();q=await c.new_page();await q.goto('http://127.0.0.1:8766/CHANGELOG.md');await q.add_script_tag(url='/mqtt.local.js');await q.evaluate('v=>{window.VERSIKU=v}',VERSI);await q.evaluate(SERANG);await q.wait_for_function('K.connected');return q
inti=lambda x:x and {k:x[k] for k in('v','e','h','f','t','m','p','o','dm')}
async def tetap(H,nm,ket=''):
    """State semua HP harus persis sama dengan sebelum serangan."""
    x=await sama(H);nilai(nm,x and inti(x)==inti(H_AWAL[0]),ket or (x and (x['e'],x['v'],x['h'])));return x
H_AWAL=[None]
async def serangan(b):
    z=await penyusup(b);H=await room(b,'KRAB',t=0,pos=[0,5,7],o=[1 if i==10 else -1 for i in range(36)]);a,d,s=H;H_AWAL[0]=await sama(H);nilai('room tiga pemain jalan, state sama',H_AWAL[0] and H_AWAL[0]['h']=='p0')
    await asyncio.sleep(3)
    x=await z.evaluate("()=>({n:SADAP.length,t:[...new Set(SADAP.map(x=>x.t))],isi:SADAP.map(x=>new TextDecoder('latin1').decode(x.b)).join('|'),maks:Math.max(...SADAP.map(x=>x.b.length))})")
    nilai('1 wildcard: topik cuma ID acak v2',x['n']>10 and len(x['t'])==1 and re.fullmatch(r'juragan-nusantara/v2/[0-9a-f]{32}',x['t'][0]),x['t']);bocor=[w for w in(KODE,KODE.lower(),KODE[:4]+'-'+KODE[4:],'Tinus','Budi','Sari','"pl"','"d"',*ID.values()) if w in x['isi'] or any(w in t for t in x['t'])];nilai('1 wildcard: kode, nama, ID, dan isi nggak kebaca',not bocor,bocor or f"{x['n']} pesan, terbesar {x['maks']} byte")
    # 2. Tanpa kode: rekaman, rekaman yang diubah, sampah, dan format v1
    await z.evaluate("""()=>{const t=SADAP[0].t,r=SADAP.slice();for(const m of r)K.publish(t,m.b);for(const m of r.slice(0,20)){const c=m.b.slice();c[40]^=1;K.publish(t,c)}K.publish(t,crypto.getRandomValues(new Uint8Array(3000)));K.publish(t,JSON.stringify({p:'x',n:1e15,d:{id:'x',s:{e:9}}}));K.publish('juragan-nusantara/v1/jnp-krab',JSON.stringify({p:'x',n:1,d:{}}))}""")
    await asyncio.sleep(5);await tetap(H,'2 tanpa kode: rekaman, pesan diubah, dan sampah ditolak');nilai('2 tanpa kode: semua pemain tetap kehitung nyambung',not any([await q.evaluate("document.querySelector('#orang').innerText.includes('putus')") for q in H]))
    # 3. Punya kode, tapi bukan pemain
    await z.evaluate('k=>masuk(k)',KODE);await z.wait_for_function('ISI.some(x=>x.d&&x.d.s)');await z.evaluate("async()=>{window.JAHAT=await kunciBaru()}")
    palsu="const s=JSON.parse(JSON.stringify(stateAsli()));s.pl[1].m=9e6;s.v+=50;s.e+=E;"
    for nm,kode in(('state palsu, tuan rumahnya dia sendiri',palsu.replace('E','7')+"s.h=JAHAT.id;kirim(JAHAT,{id:JAHAT.id,n:'X',ver:VERSIKU,ik:[JAHAT.id,s.e],s})"),
        ('state palsu, ngaku jadi tuan rumah asli',palsu.replace('E','0')+"kirim(JAHAT,{id:s.h,n:'Tinus',ver:VERSIKU,s})"),
        ('state palsu, pajang kunci publik tuan rumah',palsu.replace('E','0')+"const m=ISI.filter(x=>x.d&&x.d.s).slice(-1)[0];kirim(JAHAT,{id:s.h,n:'Tinus',ver:VERSIKU,s},{muka:m.pub,c:m.c})"),
        ('state palsu, pajang kunci publik tuan rumah, sesi baru',palsu.replace('E','3')+"const m=ISI.filter(x=>x.d&&x.d.s).slice(-1)[0];kirim(JAHAT,{id:s.h,n:'Tinus',ver:VERSIKU,s},{muka:m.pub})")):
        await z.evaluate("()=>{ulangi(()=>{"+kode+"},700)}");await asyncio.sleep(6);await z.evaluate('berhenti()');await tetap(H,'3 '+nm+' ditolak')
    # 4. Aksi atas nama pemain lain, waktu giliran Tinus (tuan) lalu Budi (tamu)
    await a.evaluate('PAKSA=[.1,.4]');await a.click('[data-a=kocok]');await sampai(a,f"({J}).t===0&&({J}).f!=='kocok'",10);await sampai(a,"!!document.querySelector('#tombol button:not(:disabled)')",20)
    await a.evaluate("document.querySelector('#tombol [data-a=beli],#tombol [data-a=akhiri]').click()");await sampai(a,f"({J}).t===1",15);await asyncio.sleep(3);H_AWAL[0]=await sama(H);nilai('4 giliran pindah ke Budi',H_AWAL[0] and H_AWAL[0]['t']==1 and H_AWAL[0]['f']=='kocok')
    for nm,muka in(('ID Budi, kunci penyusup','{}'),('kunci publik Budi dipajang',"{muka:ISI.find(x=>x.d&&x.d.id===ID).pub}"),('sesi Budi dibajak',"{muka:ISI.find(x=>x.d&&x.d.id===ID).pub,c:ISI.filter(x=>x.d&&x.d.id===ID).slice(-1)[0].c}")):
        await z.evaluate("()=>{const ID='"+ID['p1']+"';ulangi(()=>{const s=stateAsli();kirim(JAHAT,{id:ID,n:'Budi',ver:VERSIKU,a:{e:s.e,v:s.v,a:'kocok',g:null,k:0}},"+muka+")},700)}");await asyncio.sleep(5);await z.evaluate('berhenti()');await tetap(H,'4 aksi atas nama Budi ditolak: '+nm)
    # 5. Sari (pemain sah, punya kunci sendiri) berbuat curang selagi tuan rumah aktif
    await s.goto('about:blank');await z.evaluate("async k=>{window.SARI=await kunciBaru(k)}",PEMAIN['p2']['jwk'])
    # Kontrol: amplop buatan penyerang memang sah kalau kuncinya sah. Tanpa ini, 'ditolak' bisa cuma karena formatnya salah.
    await asyncio.sleep(10);p0=await a.evaluate(PUTUS);await z.evaluate("()=>{ulangi(()=>{const s=stateAsli();kirim(SARI,{id:SARI.id,n:'Sari',ver:VERSIKU,ik:[s.h,s.e]})},700)}");w=await sampai(a,'!'+PUTUS,8);nilai('5 kontrol: pesan sah dari kunci Sari diterima',p0 and w is not None,w)
    for nm,d_ in(('aksi di giliran orang',"const s=stateAsli();kirim(SARI,{id:SARI.id,n:'Sari',ver:VERSIKU,ik:[s.h,s.e],a:{e:s.e,v:s.v,a:'kocok',g:null,k:0}})"),
        ('nandain Budi diam',"const s=stateAsli();kirim(SARI,{id:SARI.id,n:'Sari',ver:VERSIKU,ik:[s.h,s.e],a:{e:s.e,v:s.v,a:'diam',g:1,k:0}})")):
        await z.evaluate("()=>{ulangi(()=>{"+d_+"},700)}");await asyncio.sleep(5);await z.evaluate('berhenti()');await tetap([a,d],'5 Sari: '+nm+' ditolak')
    # Budi ambil satu keputusan, supaya batas 60 detiknya nggak habis di tengah serangan
    await d.click('#tombol [data-a=aset]');await d.click('.gd [data-j=gadai]');await d.click('[data-a=gadai]');await sampai(a,f"({J}).v>{H_AWAL[0]['v']}",8);await asyncio.sleep(2);H_AWAL[0]=await sama([a,d]);await d.keyboard.press('Escape')
    await z.evaluate("()=>{window.DASAR=stateAsli();ulangi(()=>{const s=JSON.parse(JSON.stringify(DASAR));s.pl[2].m=9e6;s.e+=1;s.v+=9;s.h=SARI.id;kirim(SARI,{id:SARI.id,n:'Sari',ver:VERSIKU,ik:[SARI.id,s.e],s})},700)}");await asyncio.sleep(28)
    nilai('5 kontrol: selama ngerebut, Sari kehitung nyambung',not await a.evaluate(PUTUS));await tetap([a,d],'5 Sari ngerebut tuan rumah 28 detik selagi Tinus aktif: ditolak');await d.click('[data-a=kocok]');w=await sampai(a,f"({J}).v>{H_AWAL[0]['v']}",8);nilai('5 room tetap bisa dimainin selama direbut',w is not None and await sama([a,d]),w);await z.evaluate('berhenti()')
    [await q.context.close() for q in(*H,z)]
async def rekaman(b):
    """Rekaman pesan tuan rumah yang sudah pergi diputar terus ke HP yang baru masuk."""
    z=await penyusup(b);H=await room(b,'REKA',t=0,n=2);a,d=H;await asyncio.sleep(12);await a.goto('about:blank')
    await z.evaluate("()=>{window.REK=SADAP.slice();let i=0;setInterval(()=>{const m=REK[i++%REK.length];K.publish(m.t,m.b)},120)}")
    await d.reload();await d.click('#lagi');w=await sampai(d,f"({J}).h==='p1'",45);x=await d.evaluate(J);nilai('6 rekaman lama nggak bikin tuan rumah yang pergi kelihatan hidup',w is not None and x['e']==2,w)
    await a.goto('http://127.0.0.1:8766/index.html');await a.click('#lagi');w=await sampai(a,f"({J}).h==='p1'",15);nilai('7 tuan lama balik lewat "Balik ke room", ikut tuan baru',w is not None,w);await asyncio.sleep(6);x=await sama(H);nilai('7 satu state, tuan rumahnya Budi',x and x['h']=='p1' and x['e']==2,x and (x['e'],x['v'],x['h']))
    nilai('7 tuan lama tetap dikenali di kursinya',await a.evaluate("document.querySelector('#orang').innerText.startsWith('Lo')") and not await d.evaluate("document.querySelector('#orang').innerText.includes('putus')"));[await q.context.close() for q in(a,d,z)]
async def reload_tuan(b):
    H=await room(b,'RLOD',t=0);a,d,s=H;await a.reload();await a.click('#lagi');await asyncio.sleep(9);x=await sama(H);nilai('8 tuan rumah reload sebentar: tetap tuan rumah',x and x['h']=='p0' and x['e']==1,x and (x['e'],x['h']))
    await a.click('[data-a=kocok]');nilai('8 nomor urut lanjut naik: aksinya sampai ke tamu',await sampai(d,f"({J}).v>{x['v']}",8) is not None and await sama(H));[await q.context.close() for q in H]
async def reload_direbut(b):
    """Sari nunggu tuan rumah reload sebentar, lalu ngaku jadi penggantinya."""
    z=await penyusup(b);H=await room(b,'RBUT',t=0);a,d,s=H;await z.evaluate('k=>masuk(k)','RBUTRBUT');await z.wait_for_function('ISI.some(x=>x.d&&x.d.s)');await s.goto('about:blank');await z.evaluate("async k=>{window.SARI=await kunciBaru(k);window.DASAR=stateAsli();ulangi(()=>{const s=JSON.parse(JSON.stringify(DASAR));s.e+=1;s.v+=9;s.h=SARI.id;kirim(SARI,{id:SARI.id,n:'Sari',ver:VERSIKU,ik:[SARI.id,s.e],s})},400)}",PEMAIN['p2']['jwk'])
    await asyncio.sleep(14);x=await sama([a,d]);nilai('8 Sari ngerebut tepat setelah tuan rumah balik dari hilang lama: ditolak',x and x['h']=='p0' and x['e']==1,x and (x['e'],x['h']))
    await a.reload();await a.click('#lagi');await asyncio.sleep(24);x=await sama([a,d]);nilai('8 Sari ngerebut pas tuan rumah reload sebentar: ditolak',x and x['h']=='p0' and x['e']==1,x and (x['e'],x['h']));[await q.context.close() for q in(*H,z)]
async def belah_tuan(b):
    """Jaringan tuan rumah mati 30 detik tanpa dia sadar, lalu nyala lagi."""
    H=await room(b,'BLHT',t=0);a,d,s=H;await a.evaluate('PUTUS=true');w=await sampai(d,f"({J}).h==='p1'",40);nilai('9 tuan rumah hilang: Budi gantiin',w is not None,w);w=await sampai(s,f"({J}).h==='p1'",10);nilai('9 Sari ikut Budi',w is not None,w)
    await a.evaluate("document.querySelector('#tombol [data-a=kocok]')?.click()");await asyncio.sleep(3);x=await a.evaluate(J);nilai('9 tuan rumah yang terputus nggak main sendirian',x['v']==50 and x['e']==1,(x['e'],x['v']))
    await a.evaluate('PUTUS=false');w=await sampai(a,f"({J}).h==='p1'",25);nilai('9 tuan lama nyambung lagi: ikut Budi',w is not None,w);await asyncio.sleep(14);x=await sama(H);nilai('9 satu state di tiga HP',x and x['h']=='p1' and x['e']==2,x and (x['e'],x['v'],x['h']));[await q.context.close() for q in H]
async def belah_tamu(b,n):
    """Tamu yang jaringannya mati 30 detik sempat ngira semua orang hilang."""
    H=await room(b,f'BLM{"AB"[n-2]}',t=0,n=n);a,d=H[:2];await d.evaluate('PUTUS=true');await asyncio.sleep(30);x=await a.evaluate(J);nilai(f'10 tamu hilang, {n} pemain: tuan rumah tetap Tinus',x['h']=='p0' and x['e']==1)
    await d.evaluate('PUTUS=false');await asyncio.sleep(25);x=await sama(H,25);nilai(f'10 tamu balik, {n} pemain: satu state, tuan rumah Tinus',x and x['h']=='p0',x and (x['e'],x['v'],x['h']));[await q.context.close() for q in H]
async def lobi(b):
    """Alur sungguhan dari tombol: kode baru, gabung pakai dan tanpa tanda hubung, reload, dan tanpa WebCrypto."""
    a=await halaman(b);await a.fill('#nama','Tinus');await a.click('#buat');await sampai(a,"!document.querySelector('#lobi').hidden",15);k=await a.inner_text('#kode');t=await a.input_value('#tautan');nilai('11 kode tampil XXXX-XXXX',re.fullmatch(r'[A-HJ-NPR-Z]{4}-[A-HJ-NPR-Z]{4}',k) and t.endswith('?room='+k),k)
    lebar=await a.evaluate("(()=>{const e=document.querySelector('#kode');return e.scrollWidth<=e.clientWidth})()");nilai('11 kode muat di layar 360 px',lebar)
    d=await halaman(b);await d.fill('#nama','Budi');await d.fill('#kodeIn',k.lower());await d.click('#gabung');s=await halaman(b);await s.goto('http://127.0.0.1:8766/index.html?room='+k);isi=await s.input_value('#kodeIn');await s.fill('#nama','Sari');await s.fill('#kodeIn',k.replace('-',''));await s.click('#gabung')
    w=await sampai(a,"document.querySelectorAll('#hadir .kursi').length===3",20);nilai('11 gabung pakai dan tanpa tanda hubung, link undangan ngisi kodenya',w is not None and isi==k,w);ids=await d.evaluate("JSON.parse(localStorage.getItem('jn-papan')).S.pl.map(p=>p.id)");nilai('11 ID pemain 20 karakter dan beda semua',len(set(ids))==3 and all(len(x)==20 for x in ids))
    await d.reload();await d.click('#lagi');await asyncio.sleep(5);nilai('11 reload di lobi: kursinya tetap, nggak dobel',await d.evaluate("JSON.parse(localStorage.getItem('jn-papan')).S.pl.map(p=>p.id)")==ids)
    await a.click('#mulai2');nilai('11 mulai: semua HP masuk papan',await sama([a,d,s]) and await sampai(s,"!document.querySelector('#bawah').hidden",8) is not None)
    salah=await halaman(b);await salah.fill('#nama','Yos');await salah.fill('#kodeIn','ABCD');await salah.click('#gabung');nilai('11 kode 4 huruf ditolak','8 huruf' in await salah.inner_text('#pesan'));await salah.fill('#kodeIn','ZZZZ-ZZZZ');await salah.click('#gabung');nilai('11 kode salah: dibilang nggak ketemu',await sampai(salah,"document.querySelector('#pesan').textContent.includes('nggak ketemu')",20) is not None)
    c=await b.new_context();await c.add_init_script(INIT+"Object.defineProperty(crypto,'subtle',{get:()=>undefined});Object.defineProperty(Crypto.prototype,'subtle',{get:()=>undefined});");q=await c.new_page();await q.goto('http://127.0.0.1:8766/index.html');await q.fill('#nama','Yos');await q.click('#buat');await asyncio.sleep(1);m=await q.inner_text('#pesan');await q.click('#satu');await q.click('#mulai1');nilai('12 tanpa WebCrypto: online ditolak jelas, satu layar tetap bisa','nggak bisa main online' in m and await q.is_visible('#bawah'),m[:60])
    [await x.context.close() for x in(a,d,s,salah,q)]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-proxy-server']);pilih=sys.argv[1:]
        L={'serangan':lambda:serangan(b),'rekaman':lambda:rekaman(b),'reload':lambda:reload_tuan(b),'rebut':lambda:reload_direbut(b),'belahtuan':lambda:belah_tuan(b),'belah3':lambda:belah_tamu(b,3),'belah2':lambda:belah_tamu(b,2),'lobi':lambda:lobi(b)}
        for G in(('serangan',),('rekaman','reload','lobi'),('rebut',),('belahtuan','belah3','belah2')):
            G=[g for g in G if not pilih or g in pilih]
            for g,h in zip(G,await asyncio.gather(*[L[g]() for g in G],return_exceptions=True)):
                if isinstance(h,BaseException):nilai(g+' jalan sampai selesai',False,repr(h)[:400])
        await b.close()
    sys.exit(rekap())
asyncio.run(main())
