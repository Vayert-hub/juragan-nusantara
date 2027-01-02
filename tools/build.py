#!/usr/bin/env python3
"""Bangun berkas siap terbit dari src/index.html.

  python3 tools/build.py              tulis index.html, gaya.css, dan peta.js di akar repo
  python3 tools/build.py --cek        bandingkan dengan yang ada di akar repo, tanpa menulis
  python3 tools/build.py --keluar D   tulis situs lengkap ke folder D

Cuma butuh Python 3.8+ tanpa pustaka tambahan. Berkas .js lain di akar repo adalah sumber asli dan tidak diubah.
"""
import argparse,hashlib,pathlib,re,shutil,sys
AKAR=pathlib.Path(__file__).resolve().parent.parent
SKRIP=('engine.js','online.js','suara.js','kamera.js','gerak.js','bangunan.js','iso.js','lelang.js','dagang.js','gadai.js','krisis.js','tutorial.js','hasil.js','catat.js')
STATIS=('manifest.webmanifest','ikon-192.png','ikon-512.png','thumbnail.jpg','CHANGELOG.md')
def sub(s,a,b):
    if s.count(a)!=1:sys.exit('Build berhenti: penanda ini harus ada tepat sekali di src/index.html, ketemu %d: %r'%(s.count(a),a[:90]))
    return s.replace(a,b)
sidik=lambda b:hashlib.sha256(b).hexdigest()[:8]
baca=lambda p:p.read_bytes().decode('utf-8')

def bangun():
    s=baca(AKAR/'src/index.html')
    # 1. Ganti bagian khusus pratinjau Claude dengan versi web: meta, pustaka relay, link undangan
    desc=re.search(r'<meta name="claude:search" content="[^"]*">',s).group(0)
    s=sub(s,desc,'<meta name="description" content="Game properti bertema kota Indonesia. Beli kota, lengkapi komplek, bangun hotel. Main bareng temen atau lawan bot, gratis di browser.">\n<meta property="og:title" content="Juragan Nusantara">\n<meta property="og:description" content="Beli kota, tarik sewa, jadi juragan. Main bareng temen langsung di browser.">\n<meta property="og:type" content="website">\n<meta property="og:url" content="https://vayert-hub.github.io/juragan-nusantara/">\n<meta property="og:image" content="https://vayert-hub.github.io/juragan-nusantara/thumbnail.jpg?v=2">\n<meta property="og:image:type" content="image/jpeg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="Papan permainan Juragan Nusantara">\n<meta name="twitter:card" content="summary_large_image">\n<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 40 40\'%3E%3Crect width=\'40\' height=\'40\' rx=\'9\' fill=\'%230b7285\'/%3E%3Cpath d=\'M5 25h30l-5 8H11z\' fill=\'%23e5383b\'/%3E%3Cpath d=\'M19 5v18H7z\' fill=\'%23fff\'/%3E%3Cpath d=\'M21 8l11 15H21z\' fill=\'%23ffd43b\'/%3E%3C/svg%3E">')
    s=sub(s,'<script src="engine.js"></script>','<script src="engine.js"></script>\n<script src="https://cdn.jsdelivr.net/npm/mqtt@5.10.1/dist/mqtt.min.js" integrity="sha384-u4uqeACkFcoKl57rBQJHVGDd1pqhW4w8X3WjTu1ZksPdxoLqdt34jpoNkJisE25W" crossorigin="anonymous"></script>\n<script src="online.js"></script>')
    s=sub(s,'<claude-share></claude-share>',''); s=sub(s,'claude-share{--claude-color:#fff;--claude-background:transparent}\n','')
    s=sub(s,'<p>Undang temen ke halaman ini lewat Share, lalu suruh masukin kode di atas. Mereka perlu login Claude.</p>','<p>Kirim link ini ke temen. Kodenya otomatis keisi.</p><button id="salin">Salin link undangan</button><input id="tautan" readonly aria-label="Link undangan">')
    s=sub(s,"Online butuh login Claude dan undangan ke halaman ini. Main satu layar tetap bisa.","Browser ini nggak bisa main online. Main satu layar tetap bisa.")
    s=sub(s,"Gagal masuk room. Coba lagi sebentar.","Gagal nyambung. Coba lagi, atau ganti jaringan (misalnya dari WiFi ke data).")
    s=sub(s,"$('kode').textContent=rapiKode(kode);","$('kode').textContent=rapiKode(kode);$('tautan').value=location.href.split(/[?#]/)[0]+'?room='+rapiKode(kode);")
    s=sub(s,"\ntawar();\n","\ntawar();\nconst undangan=new URLSearchParams(location.search).get('room');if(undangan&&/^[A-Za-z]{4}-?[A-Za-z]{4}$/.test(undangan))$('kodeIn').value=rapiKode(undangan.replace('-','').toUpperCase());\n$('salin').onclick=()=>{const t=$('tautan'),ok=()=>{$('salin').textContent='Link tersalin';setTimeout(()=>$('salin').textContent='Salin link undangan',2000)};navigator.clipboard?navigator.clipboard.writeText(t.value).then(ok,()=>t.select()):t.select()};\n")
    s=sub(s,'<meta name="viewport"','<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="ikon-192.png">\n<meta name="theme-color" content="#07414d">\n<meta name="viewport"')
    # 2. Nomor versi dari isi berkas, supaya browser tidak memakai cache lama
    for f in SKRIP:s=sub(s,'<script src="%s">'%f,'<script src="%s?v=%s">'%(f,sidik((AKAR/f).read_bytes())))
    # 3. CSS dipisah ke gaya.css
    css='\n'.join(b.strip('\n') for b in re.findall(r'[ \t]*<style>\n?(.*?)</style>\n?',s,re.S))+'\n'
    s=re.sub(r'[ \t]*<style>\n?.*?</style>\n?','',s,flags=re.S)
    s=sub(s,'<script src="engine.js','<link rel="stylesheet" href="gaya.css?v=%s">\n<script src="engine.js'%sidik(css.encode()))
    # 4. Buang baris komentar dan spasi di awal baris
    s=re.sub(r'(?m)^[ \t]*//[^\n]*\n','',s);s=re.sub(r'(?m)^[ \t]+','',s)
    # 5. Data garis pantai dipisah ke peta.js
    m=re.search(r'const GUGUS=(\[\[.*?\]\]\]\]),PULAU=',s,re.S)
    peta='// Garis pantai disederhanakan dari Natural Earth (domain publik).\n// Isi: gugus, geser bujur dan lintang di papan 3D, lalu [pembesaran, garis pantai].\nwindow.GUGUS='+m[1].replace('],["','],\n["')+';\n'
    s=s[:m.start()]+'const GUGUS=window.GUGUS,PULAU='+s[m.end():]
    s=sub(s,'<script src="engine.js','<script src="peta.js?v=%s"></script>\n<script src="engine.js'%sidik(peta.encode()))
    return{'index.html':s.encode(),'gaya.css':css.encode(),'peta.js':peta.encode()}

def main():
    a=argparse.ArgumentParser();a.add_argument('--cek',action='store_true');a.add_argument('--keluar');o=a.parse_args();hasil=bangun()
    if o.cek:
        beda=[f for f,b in hasil.items() if not (AKAR/f).exists() or (AKAR/f).read_bytes()!=b]
        print('Beda dari hasil build: '+', '.join(beda)+'. Jalankan python3 tools/build.py' if beda else 'Cocok: '+', '.join(hasil)+' sama persis dengan hasil build.');sys.exit(bool(beda))
    d=pathlib.Path(o.keluar) if o.keluar else AKAR;d.mkdir(parents=True,exist_ok=True)
    for f,b in hasil.items():(d/f).write_bytes(b)
    if d.resolve()!=AKAR:
        for f in SKRIP+STATIS:shutil.copy(AKAR/f,d/f)
    print('Versi',re.search(rb"VERSI='([^']*)'",hasil['index.html'])[1].decode(),'->',d)
    for f,b in hasil.items():print('  %-11s %6d byte'%(f,len(b)))
if __name__=='__main__':main()
