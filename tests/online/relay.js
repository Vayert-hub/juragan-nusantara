const a=require('aedes')();const ws=require('ws');new ws.Server({port:9001,host:'127.0.0.1'}).on('connection',s=>a.handle(ws.createWebSocketStream(s)))
