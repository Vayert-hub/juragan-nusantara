#!/usr/bin/env python3
"""Jalankan tes online: python3 tests/online/jalan.py [lelang dagang gadai krisis tersembunyi kamera bangunan tutorial diam bajak layar lagi catat ajak offline]
Menyalakan relay dan server lokal sendiri, lalu mematikannya lagi. 'tersembunyi' butuh layar; tanpa layar dipakai xvfb-run."""
import os,pathlib,re,shutil,socket,subprocess,sys,time,urllib.request
D=pathlib.Path(__file__).resolve().parent;AKAR=D.parents[1];SEMUA=['lelang','dagang','gadai','krisis','tersembunyi','kamera','bangunan','tutorial','diam','bajak','layar','lagi','catat','ajak','offline']
pilih=sys.argv[1:] or SEMUA
if set(pilih)-set(SEMUA):sys.exit('Pilihan: '+' '.join(SEMUA))
for p in('mqtt/dist/mqtt.min.js','three/build/three.min.js','aedes','ws'):
    if not(AKAR/'node_modules'/p).exists():sys.exit('Jalankan npm ci dulu, '+p+' belum ada.')
for port in(9001,8766):
    with socket.socket() as k:
        if k.connect_ex(('127.0.0.1',port))==0:sys.exit(f'Port {port} lagi dipakai program lain. Matikan dulu, supaya tesnya tidak nyasar.')
L=[subprocess.Popen(['node',str(D/'relay.js')]),subprocess.Popen([sys.executable,str(D/'server.py'),'8766'])];gagal=[]
try:
    for _ in range(50):
        try:urllib.request.urlopen('http://127.0.0.1:8766/',timeout=1);break
        except OSError:time.sleep(.2)
    if any(p.poll() is not None for p in L):sys.exit('Relay atau server uji nggak bisa nyala.')
    for n in pilih:
        c=[sys.executable,str(D/(n+'.py'))]+(['8766'] if n=='tersembunyi' else [])
        if n=='tersembunyi' and not os.environ.get('DISPLAY') and sys.platform.startswith('linux'):
            if not shutil.which('xvfb-run'):sys.exit('Butuh xvfb-run buat tes tersembunyi.')
            c=['xvfb-run','-a','-s','-screen 0 1100x950x24']+c
        print('==',n,flush=True);r=subprocess.run(c,cwd=D,capture_output=True,text=True);o=r.stdout;print(o,end='')
        rekap=re.search(r'REKAP (\d+) / (\d+)',o)
        ok=r.returncode==0 and (rekap and rekap[1]==rekap[2] if n in('tersembunyi','kamera','bangunan','tutorial','diam','bajak','layar','lagi','catat','ajak','offline') else 'err []' in o and not re.search(r'sama(?: di semua HP)?: (?:True )?False',o))
        if not ok:gagal.append(n);print(r.stderr[-1500:])
finally:
    for p in L:p.terminate()
print('GAGAL: '+', '.join(gagal) if gagal else 'Semua tes online lolos: '+', '.join(pilih));sys.exit(bool(gagal))
