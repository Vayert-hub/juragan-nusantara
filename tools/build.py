#!/usr/bin/env python3
"""Bangun berkas siap terbit dari src/index.html.

  python3 tools/build.py              tulis index.html, gaya.css, dan peta.js di akar repo
  python3 tools/build.py --cek        bandingkan dengan yang ada di akar repo, tanpa menulis
  python3 tools/build.py --keluar D   tulis situs lengkap ke folder D

Cuma butuh Python 3.8+ tanpa pustaka tambahan. Berkas .js lain di akar repo adalah sumber asli dan tidak diubah.
"""
import argparse,hashlib,pathlib,re,shutil,sys
AKAR=pathlib.Path(__file__).resolve().parent.parent
SKRIP=('engine.js','online.js','suara.js','kamera.js','gerak.js','bangunan.js','iso.js','lelang.js','dagang.js','gadai.js','krisis.js','tutorial.js','hasil.js','catat.js','sinkron.js','putar.js','menu.js')
STATIS=('manifest.webmanifest','ikon-192.png','ikon-512.png','thumbnail.jpg','CHANGELOG.md')
def sub(s,a,b):
    if s.count(a)!=1:sys.exit('Build berhenti: penanda ini harus ada tepat sekali di src/index.html, ketemu %d: %r'%(s.count(a),a[:90]))
    return s.replace(a,b)
sidik=lambda b:hashlib.sha256(b).hexdigest()[:8]
baca=lambda p:p.read_bytes().decode('utf-8')

def bangun():
    s=baca(AKAR/'src/index.html')
    # 1. Nomor versi dari isi berkas, supaya browser tidak memakai cache lama
    for f in SKRIP:s=sub(s,'<script src="%s">'%f,'<script src="%s?v=%s">'%(f,sidik((AKAR/f).read_bytes())))
    # 2. CSS dipisah ke gaya.css
    css='\n'.join(b.strip('\n') for b in re.findall(r'[ \t]*<style>\n?(.*?)</style>\n?',s,re.S))+'\n'
    s=re.sub(r'[ \t]*<style>\n?.*?</style>\n?','',s,flags=re.S)
    s=sub(s,'<script src="engine.js','<link rel="stylesheet" href="gaya.css?v=%s">\n<script src="engine.js'%sidik(css.encode()))
    # 3. Buang baris komentar dan spasi di awal baris
    s=re.sub(r'(?m)^[ \t]*//[^\n]*\n','',s);s=re.sub(r'(?m)^[ \t]+','',s)
    # 4. Data garis pantai dipisah ke peta.js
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
