// Jalankan semua tests/aturan/*.test.js. Tanpa pustaka tambahan.
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');let gagal=[];
for(const f of fs.readdirSync(__dirname).filter(f=>f.endsWith('.test.js')).sort()){const t=Date.now(),r=spawnSync(process.execPath,[path.join(__dirname,f)],{encoding:'utf8'}),ok=r.status===0;console.log(ok?'LOLOS':'GAGAL',f,((Date.now()-t)/1000).toFixed(1)+' dtk');if(!ok){gagal.push(f);console.log((r.stdout+r.stderr).slice(-1500))}}
console.log(gagal.length?'GAGAL: '+gagal.join(', '):'Semua tes aturan lolos.');process.exit(gagal.length?1:0);
