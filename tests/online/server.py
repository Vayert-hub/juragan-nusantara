"""Server uji: berkas game apa adanya, cuma pustaka CDN dialihkan ke node_modules supaya tes tidak butuh internet."""
import functools,http.server,pathlib,re,sys
AKAR=pathlib.Path(__file__).resolve().parents[2];NM=AKAR/'node_modules'
LOKAL={'/mqtt.local.js':NM/'mqtt/dist/mqtt.min.js','/three.local.js':NM/'three/build/three.min.js'}
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
    def end_headers(s):s.send_header('Cache-Control','no-store');super().end_headers()
    def do_GET(s):
        q=s.path.split('?')[0]
        if q in LOKAL:b=LOKAL[q].read_bytes();t='text/javascript'
        elif q in('/','/index.html'):
            x=(AKAR/'index.html').read_text('utf-8');x=re.sub(r'<script src="https://cdn[^"]*mqtt[^>]*>','<script src="/mqtt.local.js">',x);x=re.sub(r'<link[^>]*fonts\.g[^>]*>','',x);b=x.encode();t='text/html; charset=utf-8'
        else:return super().do_GET()
        s.send_response(200);s.send_header('Content-Type',t);s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b)
if __name__=='__main__':http.server.ThreadingHTTPServer(('127.0.0.1',int(sys.argv[1]) if len(sys.argv)>1 else 8766),functools.partial(H,directory=str(AKAR))).serve_forever()
