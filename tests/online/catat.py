"""Catatan anonim: setelan kosong nggak ngirim apa pun; setelan ke server lokal cuma ngirim isi yang diizinkan. Gagal: kode 1."""
import asyncio,http.server,json,os,re,sys,threading
from urllib.parse import urlparse
from playwright.async_api import async_playwright
from ruang import *
from identitas import PEMAIN
AKAR=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..');KUNCI='kunci-uji-lokal';MASUK=[];MACET=threading.Event()
class P(http.server.BaseHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_POST(s):
        b=s.rfile.read(int(s.headers['Content-Length'])).decode();MASUK.append({'jalur':s.path,'kepala':{k.lower():v for k,v in s.headers.items()},'isi':b})
        s.send_response(500 if MACET.is_set() else 200);s.send_header('Access-Control-Allow-Origin','*');s.end_headers()
ASLI=open(os.path.join(AKAR,'catat.js'),encoding='utf-8').read();POLA=re.compile(r"const SETELAN = \{ alamat: '([^']*)', kunci: '([^']*)' \};");assert POLA.search(ASLI)
def isi(alamat,kunci):return POLA.sub(lambda m:f"const SETELAN = {{ alamat: '{alamat}', kunci: '{kunci}' }};",ASLI)
LARANG=['Tinus','Budi','Sari','Juragan Kopi','CATA','http','127.0.0.1','room=']+[x for p in PEMAIN.values() for x in(p['id'],p['jwk']['x'],p['jwk']['y'],p['jwk']['d'])]
BOLEH={'versi','mode','tampilan','orang','bot','tingkat_bot','ronde','durasi','alasan','pesan','berkas','$process_person_profile','$geoip_disable','$ip'}
S="JSON.parse(localStorage.getItem('jn-papan')).S";S0="""o=>{const s=G.baru('p0',15);s.pl=[G.mk('p0','Juragan Kopi',0,2),G.mk('p1','Bu Sri',2,0),G.mk('p2','Bang Ucok',3,1)];s.v=90;Object.assign(s,o);localStorage.setItem('jn-papan',JSON.stringify({mode:'lokal',kode:'',aku:'p0',namaku:'Juragan Kopi',S:s}))}"""
def nama(a=0):return[json.loads(x['isi'])['event'] for x in MASUK[a:]]
async def tunggu(n,a=0,batas=10):
    for _ in range(batas*10):
        if n in nama(a):return json.loads(next(x['isi'] for x in MASUK[a:] if json.loads(x['isi'])['event']==n))['properties']
        await asyncio.sleep(.1)
async def main():
    sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),P);threading.Thread(target=sv.serve_forever,daemon=True).start();alamat=f'http://127.0.0.1:{sv.server_port}/catat'
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-proxy-server']);LUAR=[]
        async def hal(a,k,awal='',url=''):
            c=await b.new_context(viewport={'width':360,'height':740});await c.add_init_script(INIT+"try{localStorage.setItem('jn-tampil','\"2d\"')}catch(e){}"+awal)
            await c.route('**/catat.js*',lambda r:r.fulfill(body=isi(a,k),content_type='text/javascript'))
            q=await c.new_page();q.on('request',lambda r:LUAR.append(r.url) if r.method!='GET' or urlparse(r.url).netloc!='127.0.0.1:8766' and not r.url.startswith(('data:','blob:')) else None);await q.goto('http://127.0.0.1:8766/index.html'+url);return q
        async def sesi(q): # mulai, error, tinggal, lalu selesai
            await q.fill('#nama','Juragan Kopi');await q.click('#sekarang');await q.evaluate("setTimeout(()=>{throw new Error('Juragan Kopi nyangkut di http://127.0.0.1:8766/?room=CATACATA')},0)");await asyncio.sleep(.3)
            await q.click('[data-a=kocok]');await asyncio.sleep(.5);await q.reload();await q.evaluate(S0,{'f':'akhir','r':15,'t':2});await q.reload();await q.click('#lagi');return await sampai(q,"!!document.querySelector('#isi [data-hasil]')",25)
        # 1. Kosong: nol permintaan. Salah satunya kosong juga nol.
        bawaan=POLA.search(ASLI);nilai('setelan bawaan lengkap atau kosong dua-duanya',bool(bawaan[1])==bool(bawaan[2]))
        for a,k in(('',''),(alamat,''),('',KUNCI)):
            q=await hal(a,k);ok=await sesi(q);nilai(f'setelan kosong ({"ada" if a else "tanpa"} alamat, {"ada" if k else "tanpa"} kunci): gim jalan, nol permintaan',ok is not None and not LUAR and not MASUK,LUAR[:2]);await q.context.close()
        # 2. Ke server lokal
        q=await hal(alamat,KUNCI);ok=await sesi(q);m=await tunggu('gim_mulai');e=await tunggu('error');t=await tunggu('gim_ditinggal');s=await tunggu('gim_selesai')
        versi=await q.evaluate('VERSI') if await q.evaluate("typeof VERSI!=='undefined'") else m and m['versi']
        nilai('gim_mulai: mode, orang, bot, tingkat, versi',m and [m.get(x) for x in('mode','orang','bot','tingkat_bot','tampilan','versi')]==['bot',1,3,'medium','2D',versi],m)
        nilai('gim_ditinggal: ronde terakhir dan durasi',t and t['ronde']==1 and t['durasi']>=0,t);nilai('gim_selesai: bot campur, ronde 15',s and s['tingkat_bot']=='campur' and s['ronde']==15 and s['bot']==2,s)
        nilai('error: nama dan tautan dicoret, berkas tanpa alamat',e and 'nyangkut' in e['pesan'] and e['berkas']=='index.html' and 'Kopi' not in e['pesan'],e)
        n=len(MASUK);await q.evaluate("Catat.kirim('gim_mulai',{versi:'1.0.0',nama:'Budi',kode:'CATACATA',mode:'Budi',orang:'Sari',state:{a:1}});Catat.kirim('asal',{versi:'1.0.0'})");await asyncio.sleep(.6)
        x=json.loads(MASUK[-1]['isi'])['properties'];nilai('isi dan kejadian di luar daftar dibuang',len(MASUK)==n+1 and {k for k in x if k[0]!='$'}=={'versi'},x)
        n=len(MASUK);await q.evaluate("for(let i=0;i<12;i++)Catat.kirim('error',{versi:'1.0.0',pesan:'x'.repeat(i%8+1),berkas:'iso.js'})");await asyncio.sleep(.6);nilai('error berulang dibatasi',len(MASUK)-n<=5,len(MASUK)-n)
        # 3. Tombol mati, langsung berlaku dan diingat
        await q.click('#isi [data-a=pulang]');await q.click('#suara');nilai('tombol mati ada di Pengaturan, bawaannya nyala',await q.is_checked('#scatat'));await q.click('#scatat');await q.click('[data-tutup]');n=len(MASUK);await q.click('#sekarang');await asyncio.sleep(.6);await q.reload();await q.click('#sekarang');await asyncio.sleep(.6)
        nilai('tombol mati: nggak ada yang dikirim, tetap mati setelah dibuka ulang',len(MASUK)==n,nama(n));await q.context.close()
        # 4. Do Not Track
        for nm,x in(('Do Not Track',"Object.defineProperty(Navigator.prototype,'doNotTrack',{get:()=>'1'});"),('Global Privacy Control',"Object.defineProperty(Navigator.prototype,'globalPrivacyControl',{get:()=>true});")):
            q=await hal(alamat,KUNCI,x);n=len(MASUK);await q.click('#sekarang');await asyncio.sleep(.6);await q.click('#suara');nilai(nm+' dihormati',len(MASUK)==n and await q.is_disabled('#scatat') and not await q.is_checked('#scatat'));await q.context.close()
        # 5. Online: room sungguhan di relay lokal
        H=[]
        for aku,nm in(('p0','Tinus'),('p1','Budi'),('p2','Sari')):
            q=await hal(alamat,KUNCI);await q.evaluate(ST,[aku,nm,'CATA',{'f':'akhir','r':15,'t':2}]);await q.reload();H.append(q)
        n=len(MASUK);[await q.click('#lagi') for q in H];w=[await sampai(q,"!!document.querySelector('#isi [data-hasil]')",40) for q in H];await asyncio.sleep(1);M=sorted(json.loads(x['isi'])['properties']['mode'] for x in MASUK[n:] if 'gim_selesai' in x['isi']);nilai('online: satu catatan per HP, tuan rumah dan tamu kebedain',None not in w and M==['online_tamu','online_tamu','online_tuan'],M)
        n=len(MASUK);await H[0].click('#isi [data-a=lagi]');await sampai(H[0],"!document.querySelector('#lobi').hidden",10);await asyncio.sleep(2);await H[0].click('#mulai2');await asyncio.sleep(3);nilai('online: gim kedua kecatat mulai di tiga HP',nama(n).count('gim_mulai')==3,nama(n));[await q.context.close() for q in H]
        q=await hal(alamat,KUNCI,url='?room=CATAZZZZ');n=len(MASUK);await q.fill('#nama','Budi');await q.click('#gabung');x=await tunggu('room_gagal',n,30);nilai('room_gagal: alasannya kode pendek, kode room nggak ikut',x and x['alasan']=='nggak_ketemu' and 'ZZZZ' not in MASUK[-1]['isi'],x)
        # 6. Servernya rusak: gim nggak keganggu
        MACET.set();await q.click('#sekarang');await q.click('[data-a=kocok]');nilai('server catatan error: gim tetap jalan',await sampai(q,S+'.v>2',5) is not None);await q.context.close()
        q=await hal('http://127.0.0.1:1/mati',KUNCI);await q.click('#sekarang');await q.click('[data-a=kocok]');nilai('server catatan mati: gim tetap jalan',await sampai(q,S+'.v>2',5) is not None);await q.context.close()
        # 7. Isi semua kiriman
        B=[x['isi']+x['jalur']+json.dumps({k:v for k,v in x['kepala'].items() if k not in('host','origin')}) for x in MASUK];kena=[(l,t[:200]) for t in B for l in LARANG if l in t];nilai(f'{len(B)} kiriman: nggak ada nama, kode room, ID pemain, kunci, atau alamat',len(B)>12 and not kena,kena[:2])
        D=[json.loads(x['isi']) for x in MASUK];nilai('semua kiriman cuma berisi kolom yang diizinkan',all(set(d)=={'api_key','event','distinct_id','properties'} and set(d['properties'])<=BOLEH for d in D));nilai('ID acak per sesi, tanpa cookie dan referer',len({d['distinct_id'] for d in D})==6 and all(re.fullmatch('[0-9a-f]{24}',d['distinct_id']) for d in D) and not any('cookie' in x['kepala'] or 'referer' in x['kepala'] for x in MASUK),[len({d['distinct_id'] for d in D}),sorted({k for x in MASUK for k in x['kepala']})])
        await b.close()
    ER[:]=[e for e in ER if 'nyangkut' not in e];sys.exit(rekap())
asyncio.run(main())
