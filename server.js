// ---- Hop Strike room hub: the same code runs inside the host's browser (room-code mode) or in server.js ----
class HsHub{
 constructor(){this.rooms=new Map();this.peers=new Map();this.next=1}
 add(send){const id=this.next++,p={id,send,room:null,name:'Player',team:'CT',look:'CT'};this.peers.set(id,p);this.tell(p,{t:'id',id});return id}
 tell(p,m){try{p.send(m)}catch(e){}}
 botsLeft(r){return Math.max(0,r.botsReq-Math.max(0,r.players.size-1))}
 view(r){return{id:r.id,name:r.name,mode:r.mode,map:r.map,bots:this.botsLeft(r),hostId:r.hostId,started:r.started,players:[...r.players.values()].map(q=>({id:q.id,name:q.name,team:q.team,look:q.look,host:q.id===r.hostId}))}}
 list(){return[...this.rooms.values()].map(r=>({id:r.id,name:r.name,mode:r.mode,map:r.map,bots:this.botsLeft(r),players:r.players.size,started:r.started}))}
 cast(r,m,skip){for(const q of r.players.values())if(q.id!==skip)this.tell(q,m)}
 code(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let c;do{c='';for(let i=0;i<5;i++)c+=A[Math.random()*A.length|0]}while(this.rooms.has(c));return c}
 leave(p,why){const r=p.room;if(!r)return;p.room=null;r.players.delete(p.id);this.tell(p,{t:'room-left',reason:why||''});
  if(p.id===r.hostId){for(const q of r.players.values()){q.room=null;this.tell(q,{t:'room-left',reason:'The host left, so the room closed'})}this.rooms.delete(r.id)}
  else if(r.players.size){this.cast(r,{t:'left',id:p.id});this.cast(r,{t:'roomstate',room:this.view(r)})}
  else this.rooms.delete(r.id)}
 remove(id){const p=this.peers.get(id);if(!p)return;this.leave(p);this.peers.delete(id)}
 message(id,m){const p=this.peers.get(id);if(!p||!m||typeof m.t!=='string')return;
  const S=(v,n,d)=>typeof v==='string'&&v.trim()?v.trim().slice(0,n):d,T=v=>v==='T'?'T':'CT';
  switch(m.t){
   case'rooms':return this.tell(p,{t:'rooms',rooms:this.list()});
   case'room:create':{this.leave(p);let c=typeof m.code==='string'&&/^[A-Z0-9]{3,8}$/.test(m.code)&&!this.rooms.has(m.code)?m.code:this.code();
    p.name=S(m.pname,14,'Player');p.team=T(m.team);p.look=p.team;
    const r={id:c,name:S(m.name,24,'Hop Strike room'),mode:m.mode==='dm'?'dm':'bomb',map:Math.max(0,Math.min(40,m.map|0)),botsReq:Math.max(0,Math.min(10,m.bots|0)),hostId:p.id,started:false,players:new Map([[p.id,p]])};
    this.rooms.set(c,r);p.room=r;return this.tell(p,{t:'joined',room:this.view(r),host:true})}
   case'room:join':{const r=this.rooms.get(String(m.id||'').toUpperCase());if(!r)return this.tell(p,{t:'room-error',message:'Room not found'});
    if(r.players.size>=10&&!r.players.has(p.id))return this.tell(p,{t:'room-error',message:'Room is full'});
    if(p.room&&p.room!==r)this.leave(p);p.name=S(m.pname,14,'Player');p.team=T(m.team);p.look=p.team;r.players.set(p.id,p);p.room=r;
    this.tell(p,{t:'joined',room:this.view(r),host:r.hostId===p.id});return this.cast(r,{t:'roomstate',room:this.view(r)},p.id)}
   case'room:leave':return this.leave(p);
   case'room:team':{const r=p.room;if(!r)return;p.team=T(m.team);p.look=p.team;return this.cast(r,{t:'roomstate',room:this.view(r)})}
   case'room:start':{const r=p.room;if(!r||r.hostId!==p.id)return;r.started=true;return this.cast(r,{t:'roomstart',room:this.view(r)})}
   case'room:end':{const r=p.room;if(!r||r.hostId!==p.id)return;r.started=false;return this.cast(r,{t:'roomend',room:this.view(r)})}
  }
  const r=p.room;if(!r||!r.started)return;m.id=p.id;
  if(m.to!==undefined){const q=r.players.get(+m.to);if(q)this.tell(q,m)}else this.cast(r,m,p.id)}
}
if(typeof module!=='undefined')module.exports=HsHub;
// ---- tiny dependency-free HTTP + WebSocket relay: node server.js  (PORT env var, default 8000) ----
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const hub=new HsHub(),ROOT=__dirname,TYPES={'.html':'text/html;charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const polls=new Map(),CORS={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type'};
setInterval(()=>{const now=Date.now();for(const[k,p]of polls)if(now-p.last>30000){hub.remove(p.id);polls.delete(k)}},10000);
function body(req,cb){let b='';req.on('data',d=>{b+=d;if(b.length>262144)req.destroy()});req.on('end',()=>cb(b))}
function pollApi(req,res,u,q){const j=(o,c=200)=>{res.writeHead(c,Object.assign({'Content-Type':'application/json'},CORS));res.end(JSON.stringify(o))};
 if(u==='/poll/open'){const p={q:[],wait:null,last:Date.now()};p.id=hub.add(m=>{p.q.push(m);if(p.wait){const w=p.wait;p.wait=null;w()}});const cid=p.id+'.'+crypto.randomBytes(6).toString('hex');polls.set(cid,p);return j({cid})}
 const p=polls.get(q.cid);if(!p)return j({error:'gone'},410);p.last=Date.now();
 if(u==='/poll/send')return body(req,b=>{try{for(const m of JSON.parse(b))hub.message(p.id,m)}catch(e){}j({ok:1})});
 if(u==='/poll/recv'){const flush=()=>{const o=p.q.splice(0);p.last=Date.now();j(o)};if(p.q.length)return flush();let done=false;const t=setTimeout(()=>{if(done)return;done=true;p.wait=null;flush()},15000);p.wait=()=>{if(done)return;done=true;clearTimeout(t);setTimeout(flush,15)};return}
 j({error:'bad'},404)}
const server=http.createServer((req,res)=>{const sp=(req.url||'/').split('?'),q=Object.fromEntries(new URLSearchParams(sp[1]||''));let u=decodeURIComponent(sp[0]);
 if(req.method==='OPTIONS'){res.writeHead(204,CORS);return res.end()}
 if(u==='/health'){res.writeHead(200,CORS);return res.end('ok')}
 if(u.startsWith('/poll/'))return pollApi(req,res,u,q);
 if(u==='/')u='/index.html';
 const f=path.join(ROOT,path.normalize(u));if(!f.startsWith(ROOT)){res.writeHead(403);return res.end()}
 fs.readFile(f,(e,d)=>{if(e){res.writeHead(404);return res.end('not found')}res.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream'});res.end(d)})});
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
