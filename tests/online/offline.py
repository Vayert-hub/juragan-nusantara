"""Muat ringan dan offline, di alamat aslinya. Server HTTPS lokal pura-pura jadi situs game, CDN, dan Google Fonts, jadi tidak ada yang keluar ke internet.
Diuji: lawan bot nggak mengunduh MQTT; setelah kunjungan pertama satu giliran penuh jalan tanpa jaringan termasuk 3D dan huruf; versi lama dan baru nggak tercampur. Gagal: kode 1."""
import asyncio,glob,hashlib,http.server,os,pathlib,re,ssl,subprocess,sys,tempfile,threading,time
from playwright.async_api import async_playwright
from ruang import ER,nilai,rekap,sampai
AKAR=pathlib.Path(__file__).resolve().parents[2];NM=AKAR/'node_modules';SITUS='https://vayert-hub.github.io/juragan-nusantara/'
CDN={'mqtt@5.10.1/dist/mqtt.min.js':NM/'mqtt/dist/mqtt.min.js','three@0.159.0/build/three.min.js':NM/'three/build/three.min.js'}
HURUF=next(iter(sorted(glob.glob('/usr/share/fonts/**/*.ttf',recursive=True))),None);assert HURUF,'butuh satu berkas .ttf di /usr/share/fonts'
CATAT=[];KEADAAN={'mati':False,'ganti':{}} # ganti: isi pengganti buat berkas situs, buat pura-pura terbit versi baru
class P(http.server.BaseHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_POST(s):s.do_GET()
    def do_GET(s):
        h=s.headers['Host'].split(':')[0];j=s.path.split('?')[0];CATAT.append((time.time(),h,s.path))
        if KEADAAN['mati']:s.close_connection=True;return
        b=None;t='text/javascript'
        if h=='vayert-hub.github.io' and j.startswith('/juragan-nusantara/'):
            f=j[len('/juragan-nusantara/'):] or 'index.html';b=KEADAAN['ganti'].get(f) or ((AKAR/f).read_bytes() if (AKAR/f).is_file() else None);t={'html':'text/html; charset=utf-8','css':'text/css','js':'text/javascript','png':'image/png','webmanifest':'application/manifest+json'}.get(f.rsplit('.',1)[-1],'text/plain')
        elif h=='cdn.jsdelivr.net':p=CDN.get(j[len('/npm/'):]);b=p and p.read_bytes()
        elif h=='fonts.googleapis.com':t='text/css';b=''.join(f"/* {k} */\n@font-face{{font-family:'{n}';font-style:normal;font-weight:400 800;src:url(https://fonts.gstatic.com/s/{n.replace(' ','')}-{k}.ttf) format('truetype');unicode-range:{u};}}\n" for n in('Baloo 2','Figtree') for k,u in(('latin-ext','U+0100-02BA'),('latin','U+0000-00FF, U+0131'))).encode()
        elif h=='fonts.gstatic.com':t='font/ttf';b=pathlib.Path(HURUF).read_bytes()
        s.send_response(200 if b else 404);s.send_header('Content-Type',t);s.send_header('Access-Control-Allow-Origin','*');s.send_header('Cache-Control','max-age=600');s.send_header('Content-Length',str(len(b or b'')));s.end_headers();s.wfile.write(b or b'')
SIAP="(async()=>{const r=navigator.serviceWorker.controller&&await caches.open('jn-berkas');if(!r)return 0;const k=(await r.keys()).map(x=>x.url);return k.includes('"+SITUS+"')&&k.some(x=>x.includes('/three@'))&&k.filter(x=>x.includes('gstatic')).length>=2?k.length:0})()"
S="JSON.parse(localStorage.getItem('jn-papan')).S";VERSI="document.querySelector('#versi').textContent"
async def giliran(q):
    """Satu giliran penuh: dari kocokan pemain sampai giliran pindah. Balikan: lama detiknya, None kalau macet."""
    t=time.time()
    while time.time()-t<90:
        if await q.evaluate(f"!!localStorage.getItem('jn-papan')&&{S}.t!==0"):return round(time.time()-t,1)
        await q.evaluate("(()=>{const v=s=>{const e=document.querySelector(s);if(e&&!e.disabled&&e.getClientRects().length){e.click();return 1}};return v('#dagang:not([hidden]) [data-k=tolak]')||v('#lelang:not([hidden]) #llm')||v('#tombol [data-a=beli]')||v('#tombol [data-a=lewat]')||v('#tombol [data-a=tolak]')||v('#tombol [data-a=akhiri]')||v('#tombol [data-a=tunggu]')||v('#tombol [data-a=kocok]')||v('#tombol .chips button')})()");await asyncio.sleep(.3)
async def main():
    d=tempfile.mkdtemp();subprocess.run(['openssl','req','-x509','-newkey','rsa:2048','-nodes','-days','2','-subj','/CN=uji','-keyout',d+'/k','-out',d+'/c'],check=True,capture_output=True)
    sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),P);k=ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER);k.load_cert_chain(d+'/c',d+'/k');sv.socket=k.wrap_socket(sv.socket,server_side=True,do_handshake_on_connect=False);threading.Thread(target=sv.serve_forever,daemon=True).start()
    async with async_playwright() as p:
        # Semua nama situs diarahkan ke server lokal; port lain nggak bisa dihubungi
        b=await p.chromium.launch(env={k:v for k,v in os.environ.items() if 'proxy' not in k.lower()},args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-proxy-server','--ignore-certificate-errors',f'--host-resolver-rules=MAP *:443 127.0.0.1:{sv.server_port}'])
        async def buka(tampil='3d'):
            c=await b.new_context(viewport={'width':390,'height':780},ignore_https_errors=True);await c.add_init_script(f"if(!localStorage.getItem('jn-tampil'))localStorage.setItem('jn-tampil','\"{tampil}\"');localStorage.setItem('jn-ajar','{{\"mati\":1,\"ok\":{{}}}}');localStorage.setItem('jn-catat','false')")
            q=await c.new_page();q.on('pageerror',lambda e:ER.append(str(e)[:200]));await q.goto(SITUS);return q
        minta=lambda a=0,h='':[x for x in CATAT[a:] if h in x[1]+x[2]]
        # 1. Kunjungan pertama lawan bot
        q=await buka();await q.wait_for_function('window.Iso&&Iso.aktif',timeout=90000);await q.click('#sekarang');w=await giliran(q);nilai('kunjungan pertama: satu giliran lawan bot',w is not None,w)
        w=await sampai(q,SIAP,40);nilai('salinan offline lengkap: berkas, Three.js, dan huruf',w is not None,await q.evaluate(SIAP));nilai('lawan bot nggak mengunduh MQTT',not minta(h='mqtt'),minta(h='mqtt'))
        # 2. Jaringan mati total
        KEADAAN['mati']=True;n=len(CATAT);await q.context.set_offline(True);await q.reload();nilai('tanpa jaringan: halaman kebuka',await q.evaluate("!!window.G&&!!document.querySelector('#sekarang').getClientRects().length"))
        await q.wait_for_function('window.Iso&&Iso.aktif',timeout=90000);nilai('tanpa jaringan: papan 3D jalan',True);await q.click('#sekarang');w=await giliran(q);nilai('tanpa jaringan: satu giliran penuh',w is not None,w)
        f=await q.evaluate("Promise.all(['800 20px \"Baloo 2\"','700 16px Figtree'].map(x=>document.fonts.load(x))).then(L=>L.map(x=>x.length&&x.every(y=>y.status==='loaded')))");nilai('tanpa jaringan: huruf game kepakai',f==[True,True],f)
        nilai('tanpa jaringan: bot juga tuntas jalan',await sampai(q,S+'.r>=2&&'+S+'.t===0',120) is not None or await q.evaluate(S+'.f')=='tamat')
        await q.evaluate("document.querySelector('#sekarang')");await q.goto(SITUS+'?room=ABCDEFGH');nilai('tanpa jaringan: link undangan tetap kebuka',await q.evaluate("document.querySelector('#kodeIn').value")=='ABCD-EFGH')
        await q.fill('#nama','Tinus');await q.click('#gabung');w=await sampai(q,"document.querySelector('#pesan').textContent.includes('Cek internet')",20);nilai('tanpa jaringan: gabung room kasih pesan jelas',w is not None and not await q.is_disabled('#gabung'),await q.inner_text('#pesan'))
        # 3. Jaringan balik: MQTT baru diambil waktu masuk room
        KEADAAN['mati']=False;await q.context.set_offline(False);n=len(CATAT);await q.click('#gabung');w=await sampai(q,'!!window.mqtt',15);nilai('masuk room: MQTT diunduh, lolos integrity',w is not None and len(minta(n,'mqtt@'))==1,len(minta(n,'mqtt@')));await q.context.close()
        # 4. Versi baru terbit waktu lagi main
        q=await buka('2d');await sampai(q,SIAP,40);await q.click('#sekarang');lama=await q.evaluate(VERSI);await q.evaluate('window.TANDA=1')
        baru=lambda f,s:s.replace(b"VERSI='",b"VERSI='9") if f=='index.html' else s
        h=(AKAR/'index.html').read_bytes();m=(AKAR/'hasil.js').read_bytes()+b'\nwindow.BARU9=1;\n';s8=hashlib.sha256(m).hexdigest()[:8].encode();h9=re.sub(rb'hasil\.js\?v=[0-9a-f]{8}',b'hasil.js?v='+s8,baru('index.html',h))
        KEADAAN['ganti']={'index.html':h9,'hasil.js':m};await q.evaluate("navigator.serviceWorker.getRegistration().then(r=>r.update())");w=await giliran(q);await asyncio.sleep(2)
        nilai('versi baru terbit: gim yang lagi jalan nggak dimuat ulang',w is not None and await q.evaluate('window.TANDA===1') and await q.evaluate(VERSI)==lama)
        await q.reload();x=await q.evaluate(f"[{VERSI},!!window.BARU9]");nilai('buka lagi: versi baru utuh',x[0]!=lama and x[1],x)
        w=await sampai(q,"caches.open('jn-berkas').then(async c=>{const k=(await c.keys()).map(x=>x.url).filter(x=>/hasil\\.js/.test(x));return k.length===1&&k[0].includes('"+s8.decode()+"')})",20);nilai('simpanan versi lama dibuang',w is not None)
        KEADAAN['mati']=True;await q.reload();x=await q.evaluate(f"[{VERSI},!!window.BARU9]");nilai('tanpa jaringan: yang kebuka versi baru',x[0]!=lama and x[1],x);KEADAAN['mati']=False
        # 5. Server campur: halaman sudah versi baru lagi, berkasnya belum
        KEADAAN['ganti']={'index.html':h9.replace(b"VERSI='9",b"VERSI='8").replace(s8,b'00000000'),'hasil.js':m};await q.reload();w=await sampai(q,f"!!window.BARU9&&{VERSI}.includes('Versi 9')&&!!document.querySelector('#sekarang').onclick",15);x=await q.evaluate(f"[{VERSI},!!window.BARU9]");nilai('berkas di server campur: balik ke versi utuh terakhir',w is not None,x)
        n=len(CATAT);await asyncio.sleep(3);nilai('nggak muat ulang terus-terusan',len(minta(n,'/juragan-nusantara/'))<=1,len(minta(n,'/juragan-nusantara/')));await q.click('#sekarang');nilai('tetap bisa main',await sampai(q,S+'.f==="kocok"',8) is not None)
        x={x[1] for x in CATAT}-{'vayert-hub.github.io','cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com'};x-={h for h in x if re.search('mqtt|emqx|hivemq|google|gvt1',h)};nilai('nggak ada permintaan ke situs lain',not x,x);await b.close()
    sys.exit(rekap())
asyncio.run(main())
