// Hop Strike game server: static files + WebSocket relay, no dependencies.  node server.js  (PORT env var, default 8000)
const HsHub=require('./hub.js'),feedback=require('./feedback.js');
const http=require('http'),zlib=require('zlib'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const hub=new HsHub(),ROOT=__dirname,TYPES={'.html':'text/html;charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.glb':'model/gltf-binary'};
// Only the game itself is public, never the source, tests or server files next to it.
const PUBLIC=/^\/(index\.html|dev\.html|owner-[A-Za-z0-9!*_.~-]{12,64}\.html|hs\/[\w./-]+)$/,ZIP=/\.(html|js|css|json|svg|glb)$/,zipped=new Map();
const polls=new Map(),CORS={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type'};
setInterval(()=>{const now=Date.now();for(const[k,p]of polls)if(now-p.last>30000){hub.remove(p.id);polls.delete(k)}},10000);
function body(req,cb,max=262144){let b='';req.on('data',d=>{b+=d;if(b.length>max)req.destroy()});req.on('end',()=>cb(b))}
function pollApi(req,res,u,q){const j=(o,c=200)=>{res.writeHead(c,Object.assign({'Content-Type':'application/json'},CORS));res.end(JSON.stringify(o))};
 if(u==='/poll/open'){const p={q:[],wait:null,last:Date.now()};p.id=hub.add(m=>{p.q.push(m);if(p.wait){const w=p.wait;p.wait=null;w()}});const cid=p.id+'.'+crypto.randomBytes(6).toString('hex');polls.set(cid,p);return j({cid})}
 const p=polls.get(q.cid);if(!p)return j({error:'gone'},410);p.last=Date.now();
 if(u==='/poll/send')return body(req,b=>{try{const a=JSON.parse(b);if(Array.isArray(a))for(const m of a)hub.message(p.id,m)}catch(e){}j({ok:1})});
 if(u==='/poll/recv'){const flush=()=>{const o=p.q.splice(0);p.last=Date.now();j(o)};if(p.q.length)return flush();let done=false;const t=setTimeout(()=>{if(done)return;done=true;p.wait=null;flush()},15000);p.wait=()=>{if(done)return;done=true;clearTimeout(t);setTimeout(flush,15)};return}
 j({error:'bad'},404)}
// ---------- MVP clips: each player's clip, kept in memory while they are in a room, so the others can play it when they are MVP ----------
const clips=new Map(),CMAX=4194304,CTOTAL=100663296,clipHits=new Map();setInterval(()=>clipHits.clear(),600000).unref();
const clipType=b=>b.length<16?'':b.slice(4,8).toString('latin1')=='ftyp'?'video/mp4':b[0]==0x1a&&b[1]==0x45&&b[2]==0xdf&&b[3]==0xa3?'video/webm':b.slice(0,4).toString('latin1')=='GIF8'?'image/gif':b[0]==0x89&&b[1]==0x50&&b[2]==0x4e&&b[3]==0x47?'image/png':b[0]==0xff&&b[1]==0xd8&&b[2]==0xff?'image/jpeg':b.slice(0,4).toString('latin1')=='RIFF'&&b.slice(8,12).toString('latin1')=='WEBP'?'image/webp':'';
// clips nobody in a room uses go after a while; the oldest go first when memory is full
setInterval(()=>{const use=hub.clipsInUse(),t=Date.now();for(const[k,c]of clips)if(!use.has(k)&&t-c.at>900000)clips.delete(k)},300000).unref();
function clipApi(req,res,u){const k=u.slice(6),H=Object.assign({'Cache-Control':'no-store'},CORS);if(!/^[a-f0-9]{24}$/.test(k)){res.writeHead(404,H);return res.end('not found')}
 if(req.method==='GET'){const c=clips.get(k);if(!c){res.writeHead(404,H);return res.end('not found')}res.writeHead(200,Object.assign({},CORS,{'Content-Type':c.type,'Content-Length':c.buf.length,'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox",'Cache-Control':'public, max-age=3600','Accept-Ranges':'none'}));return res.end(c.buf)}
 if(req.method!=='POST'){res.writeHead(405,H);return res.end('no')}
 const ip=String(req.headers['x-forwarded-for']||req.socket.remoteAddress||'').split(',')[0].trim(),n=(clipHits.get(ip)||0)+1;clipHits.set(ip,n);if(n>10){res.writeHead(429,H);return res.end('too many clips, try again in a few minutes')}
 const parts=[];let len=0,big=false;req.on('data',d=>{if(big)return;len+=d.length;if(len>CMAX){big=true;res.writeHead(413,H);res.end('clips can be up to 4 MB');req.destroy();return}parts.push(d)});
 req.on('end',()=>{if(big)return;const b=Buffer.concat(parts),type=clipType(b);if(!type){res.writeHead(415,H);return res.end('only videos (mp4, webm), GIFs and pictures')}const old=clips.get(k);if(old&&old.ip!==ip){res.writeHead(409,H);return res.end('taken')}
  clips.set(k,{buf:b,type,at:Date.now(),ip});let tot=0;for(const c of clips.values())tot+=c.buf.length;for(const[q,c]of clips){if(tot<=CTOTAL)break;if(q!==k){tot-=c.buf.length;clips.delete(q)}}res.writeHead(200,H);res.end('ok')})}
const server=http.createServer((req,res)=>{const sp=(req.url||'/').split('?'),q=Object.fromEntries(new URLSearchParams(sp[1]||''));let u;
 try{u=decodeURIComponent(sp[0])}catch(e){res.writeHead(400);return res.end('bad url')}
 if(req.method==='OPTIONS'){res.writeHead(204,CORS);return res.end()}
 if(u==='/health'){res.writeHead(200,CORS);return res.end('ok')}
 if(u.startsWith('/clip/'))return clipApi(req,res,u);
 if(u.startsWith('/feedback/file/')){return feedback.file(u).then(f=>{if(!f){res.writeHead(404,CORS);return res.end('not found')}const nm=f.name.replace(/[^\w .()-]/g,'_');res.writeHead(200,Object.assign({'Content-Type':f.type,'Content-Length':f.buf.length,'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox",'Cache-Control':'public, max-age=86400','Content-Disposition':(f.img?'inline':'attachment')+'; filename="'+nm+'"'},CORS));res.end(f.buf)},()=>{res.writeHead(500,CORS);res.end('error')})}
 if(u==='/feedback'||u.startsWith('/feedback/')){const ip=String(req.headers['x-forwarded-for']||req.socket.remoteAddress||'').split(',')[0].trim(),go=b=>{const[c,o]=feedback.handle(req.method,u,b,ip);res.writeHead(c,Object.assign({'Content-Type':'application/json','Cache-Control':'no-store'},CORS));res.end(JSON.stringify(o))};return req.method==='POST'?body(req,go,2400000):go('')}
 if(u.startsWith('/poll/'))return pollApi(req,res,u,q);
 if(u==='/')u='/index.html';
 if(!PUBLIC.test(u)||u.includes('..')){res.writeHead(404);return res.end('not found')}
 const f=path.join(ROOT,u);
 fs.stat(f,(e,st)=>{if(e||!st.isFile()){res.writeHead(404);return res.end('not found')}
  const tag='"'+st.size.toString(36)+'-'+Math.floor(st.mtimeMs).toString(36)+'"',h={'Content-Type':TYPES[path.extname(f)]||'application/octet-stream','ETag':tag,'Vary':'Accept-Encoding','Cache-Control':q.v&&q.v===buildNow()?'public, max-age=31536000, immutable':'no-cache'};
  if(req.headers['if-none-match']===tag){res.writeHead(304,h);return res.end()}
  fs.readFile(f,(e2,d)=>{if(e2){res.writeHead(404);return res.end('not found')}
   if(!ZIP.test(f)||!/\bgzip\b/.test(req.headers['accept-encoding']||'')){res.writeHead(200,h);return res.end(d)}
   h['Content-Encoding']='gzip';const hit=zipped.get(f);if(hit&&hit.tag===tag){res.writeHead(200,h);return res.end(hit.z)}
   zlib.gzip(d,(e3,z)=>{if(e3){delete h['Content-Encoding'];res.writeHead(200,h);return res.end(d)}zipped.set(f,{tag,z});res.writeHead(200,h);res.end(z)})})})});
// only files of the version this server really has may be kept for good: during an update an old server can be asked for the new one's files
let bN='',bT=0;function buildNow(){if(Date.now()-bT>2000){bT=Date.now();try{bN=(/HS_BUILD='([^']+)'/.exec(fs.readFileSync(path.join(ROOT,'index.html'),'utf8'))||[])[1]||''}catch(e){bN=''}}return bN}
function frame(op,data){const b=Buffer.from(data),n=b.length;let h;if(n<126)h=Buffer.from([0x80|op,n]);else if(n<65536){h=Buffer.alloc(4);h[0]=0x80|op;h[1]=126;h.writeUInt16BE(n,2)}else{h=Buffer.alloc(10);h[0]=0x80|op;h[1]=127;h.writeBigUInt64BE(BigInt(n),2)}return Buffer.concat([h,b])}
server.on('upgrade',(req,sock)=>{const u=(req.url||'').split('?')[0];if(u!=='/ws'&&u!=='/api/ws'||!req.headers['sec-websocket-key']){sock.destroy();return}
 const acc=crypto.createHash('sha1').update(req.headers['sec-websocket-key']+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
 sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+acc+'\r\n\r\n');sock.setNoDelay(true);
 let buf=Buffer.alloc(0),msg=[],alive=true;
 const id=hub.add(m=>{if(alive&&!sock.destroyed)sock.write(frame(1,JSON.stringify(m)))});
 const close=()=>{if(!alive)return;alive=false;hub.remove(id);try{sock.destroy()}catch(e){}};
 sock.on('data',d=>{buf=Buffer.concat([buf,d]);
  for(;;){if(buf.length<2)break;const fin=buf[0]&0x80,op=buf[0]&15,masked=buf[1]&0x80;let len=buf[1]&127,o=2;
   if(len===126){if(buf.length<4)break;len=buf.readUInt16BE(2);o=4}else if(len===127){if(buf.length<10)break;len=Number(buf.readBigUInt64BE(2));o=10}
   if(len>262144){close();return}const mo=masked?4:0;if(buf.length<o+mo+len)break;
   const mask=masked?buf.subarray(o,o+4):null,pay=Buffer.from(buf.subarray(o+mo,o+mo+len));if(mask)for(let i=0;i<pay.length;i++)pay[i]^=mask[i&3];buf=buf.subarray(o+mo+len);
   if(op===8){close();return}if(op===9){sock.write(frame(10,pay));continue}if(op===10)continue;
   msg.push(pay);if(fin){const s=Buffer.concat(msg).toString('utf8');msg=[];try{hub.message(id,JSON.parse(s))}catch(e){}}}});
 sock.on('close',close);sock.on('error',close)});
server.listen(process.env.PORT||8000,()=>console.log('Hop Strike server on port '+(process.env.PORT||8000)+'  (WebSocket path: /ws)'));
