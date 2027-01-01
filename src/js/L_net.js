// ===================== Hop Strike multiplayer (rewritten) =====================
// Transports: "Room code" (PeerJS / WebRTC, no server, works on Vercel) or "Game server" (node server.js WebSocket).
// Either way the host's browser runs the bots and the round logic; everyone else sends their own state.
(()=>{
const mapName=i=>(MAPS[i]&&MAPS[i].title)||['SANDSTORM','DUSTBOWL','POWER STATION','OFFICE'][i]||('MAP '+(i+1));
const PREFIX='hopstrike-',DIR_ID='hopstrike-directory-v1';
const LSg=k=>{try{return localStorage.getItem(k)}catch(e){return null}},LSs=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let netMode=LSg('hs_netmode2')||'ws',hub=null,peerHost=null,peerClient=null,conn=null,hubSelfId=null,hostCode=null;
let stT=0,botT=0,rsT=0,regT=0,lastBombOn=false;
const status=t=>{const e=$('netstatus');if(e)e.textContent=t};
const online=()=>onlinePlay&&hsRoomJoined&&hsRoomStarted&&ws&&ws.readyState==1;
const isClient=()=>onlinePlay&&hsRoomJoined&&hsRoomStarted&&!hsRoomHost;
window.hsNetClient=isClient;window.hsKeyOf=p=>keyOf(p);window.hsFromKey=k=>fromKey(k);
const keyOf=p=>{if(!p)return null;if(p===me)return'p'+myId;for(const k in others)if(others[k]===p)return p.bot?k:'p'+k;return null};
const fromKey=k=>{if(!k)return null;if(k[0]==='p'){const id=k.slice(1);return+id===myId?me:others[id]||null}return others[k]||null};
// ---------- transports ----------
function loadPeerJS(){return new Promise((res,rej)=>{if(window.Peer)return res();const urls=['https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js','https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'];let i=0;
 const next=()=>{if(i>=urls.length)return rej(new Error('Could not load the networking library (network blocked?)'));const s=document.createElement('script');s.src=urls[i++];s.onload=()=>window.Peer?res():next();s.onerror=next;document.head.appendChild(s)};next()})}
const rc=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let c='';for(let i=0;i<5;i++)c+=A[Math.random()*A.length|0];return c};
function netLost(msg){connecting=false;status(msg);ws=null;if(hsRoomJoined)leaveUi(msg)}
const normUrl=v=>{v=(v||'').trim();if(!v)return'';if(/^wss?:\/\//i.test(v))return v;v=v.replace(/^https?:\/\//i,'').replace(/\/+$/,'');return(/^(localhost|127\.|192\.168\.|10\.)/.test(v)?'ws://':'wss://')+v+(v.includes('/')?'':'/ws')};
const sameOrigin=()=>/^https?:$/.test(location.protocol)&&!/\.vercel\.app$|\.netlify\.app$|\.github\.io$/.test(location.hostname)?(location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/ws':'';
const autoUrl=()=>sameOrigin()||normUrl(window.HS_SERVER)||normUrl(LSg('hs_wsurl'));
class PollSock{constructor(base){this.base=base;this.readyState=0;this.alive=true;this.out=[];
 fetch(base+'/poll/open',{method:'POST'}).then(r=>r.json()).then(j=>{if(!j.cid)throw 0;this.cid=j.cid;this.readyState=1;this.onopen&&this.onopen();this.loop()}).catch(()=>{this.readyState=3;this.alive=false;this.onclose&&this.onclose()})}
 send(s){if(!this.alive)return;this.out.push(JSON.parse(s));if(!this.t)this.t=setTimeout(()=>this.flush(),30)}
 flush(){this.t=null;if(!this.out.length||!this.alive)return;const b=JSON.stringify(this.out);this.out=[];fetch(this.base+'/poll/send?cid='+this.cid,{method:'POST',body:b,headers:{'Content-Type':'text/plain'}}).catch(()=>{})}
 async loop(){while(this.alive){try{const r=await fetch(this.base+'/poll/recv?cid='+this.cid);if(r.status===410)break;const a=await r.json();for(const m of a)this.onmessage&&this.onmessage({data:JSON.stringify(m)})}catch(e){await new Promise(r=>setTimeout(r,800))}}this.alive=false;this.readyState=3;this.onclose&&this.onclose()}
 close(){this.alive=false;this.readyState=3}}
let connecting=false,afterC=[];
function connectWs(url,cb){if(connecting){/* already on its way: do this too once it is there */cb&&afterC.push(cb);return}connecting=true;afterC=[];status('Connecting to the game server…');let settled=false,wsk=null,fell=false;
 const wire=(sk,compat)=>{sk.onopen=()=>{if(settled){if(ws!==sk)try{sk.close()}catch(e){}return}settled=true;connecting=false;ws=sk;status(compat?'Connected (compatibility mode)':'Connected to the game server');cb&&cb();for(const f of afterC.splice(0))f()};
  sk.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}if(ws===sk)onNet(m)};// an old line that is still closing must not hand out its own player number
  sk.onclose=()=>{if(ws===sk){netLost('Disconnected from the game server')}else if(!settled){if(!compat)fallback();else{settled=true;connecting=false;status('Could not reach the game server. Check the address and that it is awake.')}}};sk.onerror=()=>{}};
 const fallback=()=>{if(settled||fell)return;fell=true;try{wsk&&wsk.close()}catch(e){}status('Trying compatibility mode…');const base=url.replace(/^ws/i,'http').replace(/\/(api\/)?ws$/,'');wire(new PollSock(base),true)};
 try{wsk=new WebSocket(url);wire(wsk,false)}catch(e){return fallback()}
 setTimeout(()=>{if(!settled&&wsk&&wsk.readyState!==1)fallback()},5000)}
async function hostP2P(msg){status('Opening your room…');try{await loadPeerJS()}catch(e){status(e.message);return false}
 return new Promise(res=>{let tries=0;const attempt=()=>{const code=rc(),peer=new Peer(PREFIX+code,{debug:0});
  peer.on('open',()=>{peerHost=peer;hostCode=code;hub=new HsHub();
   hubSelfId=hub.add(m=>queueMicrotask(()=>onNet(JSON.parse(JSON.stringify(m)))));
   ws={readyState:1,send:s=>{const m=JSON.parse(s);queueMicrotask(()=>hub&&hub.message(hubSelfId,m))},close(){}};
   peer.on('connection',c=>{let pid=null;c.on('open',()=>{pid=hub.add(m=>{try{c.send(m)}catch(e){}})});c.on('data',d=>{if(pid!==null&&hub)hub.message(pid,d)});c.on('close',()=>{if(pid!==null&&hub)hub.remove(pid)});c.on('error',()=>{})});
   peer.on('disconnected',()=>{try{peer.reconnect()}catch(e){}});
   send(Object.assign({code},msg));res(true)});
  peer.on('error',e=>{if(e.type==='unavailable-id'&&tries++<6){try{peer.destroy()}catch(_){}attempt()}else if(!peerHost){status('Network error: '+(e.type||e));res(false)}})};attempt()})}
async function joinP2P(code,then){code=String(code||'').trim().toUpperCase();if(!code){status('Type a room code first');return}
 status('Looking for room '+code+'…');try{await loadPeerJS()}catch(e){status(e.message);return}
 closeNet();const peer=new Peer({debug:0});peerClient=peer;let fin=false;
 peer.on('open',()=>{const c=peer.connect(PREFIX+code,{reliable:true,serialization:'json'});conn=c;
  const to=setTimeout(()=>{if(!c.open&&!fin){fin=true;status('No answer from that room. Check the code, or the host may be on a network that blocks direct connections.');closeNet()}},14000);
  c.on('open',()=>{clearTimeout(to);fin=true;ws={readyState:1,send:s=>{try{c.send(JSON.parse(s))}catch(e){}},close(){try{c.close()}catch(e){}}};status('Connected to room '+code);then&&then(code)});
  c.on('data',d=>onNet(d));c.on('close',()=>{if(conn===c&&fin){ws=null;netLost('The host disconnected')}});c.on('error',()=>{})});
 peer.on('error',e=>{if(fin&&conn&&conn.open)return;fin=true;status(e.type==='peer-unavailable'?'No room with that code':'Network error: '+(e.type||e))})}
function closeNet(){try{if(ws&&ws.close&&!hub)ws.close()}catch(e){}if(peerClient){try{peerClient.destroy()}catch(e){}peerClient=null}conn=null;if(peerHost){try{peerHost.destroy()}catch(e){}peerHost=null}hub=null;hostCode=null;ws=null;unregister()}
// ---------- room directory (room browser without a server) ----------
let dirPeer=null,dirRooms=new Map(),dirConn=null,amDir=false,dirBusy=false;
async function dirEnsure(){if(netMode!=='p2p'||dirBusy||amDir||(dirConn&&dirConn.open))return;dirBusy=true;
 try{await loadPeerJS()}catch(e){dirBusy=false;return}
 const p=new Peer(DIR_ID,{debug:0});
 p.on('open',()=>{dirPeer=p;amDir=true;dirBusy=false;
  p.on('connection',c=>{c.on('data',m=>{if(!m)return;if(m.t==='list')c.send({t:'list',rooms:dirFresh()});else if(m.t==='reg'&&m.info&&m.info.id)dirRooms.set(m.info.id,{info:m.info,ts:Date.now()});else if(m.t==='unreg')dirRooms.delete(m.id)})});
  p.on('disconnected',()=>{try{p.reconnect()}catch(e){}})});
 p.on('error',e=>{if(e.type==='unavailable-id'){try{p.destroy()}catch(_){}const q=new Peer({debug:0});q.on('open',()=>{const c=q.connect(DIR_ID,{reliable:true,serialization:'json'});dirConn=c;c.on('open',()=>{dirBusy=false;dirAsk()});
   c.on('data',m=>{if(m&&m.t==='list')showRooms(m.rooms||[])});c.on('close',()=>{dirConn=null;try{q.destroy()}catch(e){}})});q.on('error',()=>{dirBusy=false;dirConn=null})}else dirBusy=false})}
const dirFresh=()=>{const now=Date.now(),out=[];for(const[k,v]of dirRooms){if(now-v.ts>16000)dirRooms.delete(k);else out.push(v.info)}return out};
function dirAsk(){if(amDir)return showRooms(dirFresh());if(dirConn&&dirConn.open)dirConn.send({t:'list'});else dirEnsure()}
function register(){if(!hub||!hostCode)return;const r=hub.list()[0];if(!r)return;const info=Object.assign({},r,{id:hostCode});if(amDir)dirRooms.set(info.id,{info,ts:Date.now()});else if(dirConn&&dirConn.open)dirConn.send({t:'reg',info});else dirEnsure()}
function unregister(){if(!hostCode)return;if(amDir)dirRooms.delete(hostCode);else if(dirConn&&dirConn.open)try{dirConn.send({t:'unreg',id:hostCode})}catch(e){}}
// ---------- sending helpers ----------
const hostIdNow=()=>hsRoom?hsRoom.hostId:null;
function pname(){return name}
function connectMode(then){if(ws&&ws.readyState==1)return then();
 if(netMode==='ws'){const u=normUrl($('wsurl')?.value)||autoUrl();if(!u){status('Paste your game server address once (see the README)');return}LSs('hs_wsurl',u);connectWs(u,then)}
 else status('Use HOST or JOIN with a room code')}
window.hsNetConnect=()=>connectMode(()=>send({t:'rooms'}));
// ---------- incoming ----------
function onNet(m){if(!m||!m.t)return;switch(m.t){
 case'id':myId=m.id;return;
 case'rooms':showRooms(m.rooms||[]);return;
 case'joined':if(m.me!=null)myId=m.me;joined(m);return;
 case'roomstate':if(m.room)m.room.swap=m.swap;roomState(m.room);return;
 case'roomstart':startOnline(m.room);return;
 case'roomend':hsRoom=m.room;hsRoomStarted=false;return;
 case'room-left':leaveUi(m.reason);return;
 case'room-error':status(m.message||'Room error');return;
 case'left':{const e=others[m.id];if(e&&match)say((e.name||'A player')+' left');delete others[m.id];return}
 case's':applyState(m);return;
 case'bots':if(isClient())applyBots(m.bots||[]);return;
 case'rs':if(isClient())applyRS(m);return;
 case'nr':if(isClient())clientNR(m);return;
 case'end':if(isClient())clientEnd(m);return;
 case'over':if(isClient()&&started)finishMatch();return;
 case'shot':{if(!started||!Array.isArray(m.a)||!Array.isArray(m.b)||!nums(...m.a.slice(0,3),...m.b.slice(0,3)))return;if(!W[m.w])m.w=6;tracers.push([m.a,m.b,.05,,,,!!m.q||hush(m.w)]);const d=Math.hypot(m.a[0]-me.x,m.a[2]-me.z);try{if(m.w!=null&&window.shotSound)shotSound(m.w,Math.min(1,.6/(1+d/8)),m.a[0],m.a[2],!!m.q);else snd(1200,.12,.5/(1+d/8))}catch(e){}return}
 case'hit':if(m.to==myId)takeHit(m);return;
 case'botHit':if(hsRoomHost)hostBotHit(m);return;
 case'kill':if(String(m.by)===String(myId)){me.k++;reward()}else if(hsRoomHost&&others[m.by]&&others[m.by].bot)others[m.by].k++;kfx={f:m.f|0,as:fromKey(m.as),fa:m.fa};try{killNotice(m.name,m.victim,m.w==null?6:m.w,!!m.head)}finally{kfx=null}return;
 case'st':hsStNet(m);return;
 case'ot':if(isClient())hsOtNet(m);return;
 case'mark':hsPingNet(m);return;case'rad':hsRadNet(m);return;
 case'nade':if(started)remoteNade(m);return;
 case'drop':case'take':case'sk?':case'sk!':if(window.hsSkNet)hsSkNet(m);return}}
const nums=(...a)=>a.every(Number.isFinite),gunNo=(g,o)=>W[g]?g:W[o]?o:0;
function applyState(m){if(!started||!nums(m.x,m.y,m.z,m.yaw))return;let e=others[m.id];if(!e){e=others[m.id]={id:m.id,bot:false,human:true,x:m.x,y:m.y,z:m.z,yaw:m.yaw}}
 if(m.pf)e.pf=m.pf; e.name=String(m.name||'Player').replace(/[<>&"]/g,'').slice(0,26);e.team=m.team==='T'||m.team==='CT'?m.team:'X'+m.id;e.look=m.look;e.skin=m.skin;e.gun=gunNo(m.w,e.gun);(e.sks||(e.sks={}))[e.gun]=m.sk;(e.ats||(e.ats={}))[e.gun]=m.at&7;e.hp=+m.hp||0;e.k=m.k|0;e.d=m.d|0;e.crouch=+m.crouch||0;window.hsCarried&&hsCarried(e,m);e.act=m.act;e.ac=m.ac;e.hasKit=m.kit;e.pit=+m.pit||0;
 e.tx=m.x;e.ty=m.y;e.tz=m.z;e.tyaw=m.yaw;const was=e.dead;e.dead=m.dead?1e9:0;if(was&&!e.dead){e.x=m.x;e.y=m.y;e.z=m.z}}
function applyBots(arr){const keep=new Set();for(const v of arr){keep.add(v.key);if(!nums(v.x,v.y,v.z,v.yaw))continue;let b=others[v.key];if(!b){b=others[v.key]={bot:true,roomBot:true,id:v.key,x:v.x,y:v.y,z:v.z,yaw:v.yaw}}
 b.name=v.name;b.team=v.team;b.look=v.look;b.hp=v.hp;b.k=v.k;b.d=v.d;b.gun=gunNo(v.gun,b.gun);b.skin=v.skin;b.crouch=v.crouch;b.ar=v.ar;b.helm=v.helm;b.pit=+v.pit||0;b.df=v.df;b.kn=!!v.kn;const was=b.dead;b.dead=v.dead;b.tx=v.x;b.ty=v.y;b.tz=v.z;b.tyaw=v.yaw;if(was&&!b.dead){b.x=v.x;b.y=v.y;b.z=v.z}}
 for(const k of Object.keys(others))if(others[k].bot&&!keep.has(k))delete others[k]}
function packBomb(){return{on:!!bomb.on,x:bomb.x||0,z:bomb.z||0,prog:bomb.prog||0,carrier:keyOf(bomb.carrier)}}
function applyRS(m){const prev=phase;phase=m.phase;clock=m.clock;round=m.round;wins={T:m.wins.T,CT:m.wins.CT,done:!!m.wins.done};dmOver=m.dmOver||0;plan=m.plan==='B'?'B':'A';
 if(m.bomb){const was=bomb.on;bomb.on=m.bomb.on;bomb.x=m.bomb.x;bomb.z=m.bomb.z;bomb.carrier=fromKey(m.bomb.carrier);if(bomb.on&&!was){announce('BOMB PLANTED');window.hsAt&&hsAt('c4pl',1.2,bomb.x,bomb.z,14);snd(900,.25,.14,'square')}}
 if(prev=='freeze'&&phase=='live')announce('GO GO GO',1.5)}
function clientNR(m){window.__bh=performance.now();round=m.round;plan=m.plan;wins={T:m.wins.T,CT:m.wins.CT};phase='freeze';clock=15;act=0;called=0;smokes.length=0;fastFwd=false;flying.length=0;fires.length=0;drops.length=0;
 for(const p of everyone())freshLife(p);if(m.round==1)hsNewMatch();bomb={on:false,carrier:fromKey(m.carrier),x:0,z:0,t:40,prog:0};if(me.dead)loadout();
 const q=m.pos['p'+myId];if(q)Object.assign(me,{x:q[0],z:q[1],y:Math.max(0,floorAt(q[0],q[1])),hp:100,dead:0,yaw:q[2],vx:0,vy:0,vz:0,pit:0,crouch:0});
 W.forEach((w,i)=>ammo[i]=w[3]);refill();reload=0;buying=false;for(const k in m.guns)if(others[k])others[k].gun=m.guns[k];
 announce('ROUND '+round+(bomb.carrier==me?'  -  YOU HAVE THE BOMB':'')+(document.body.dataset.touch=='1'?'\nTap BUY for guns':'\nPress B to buy'),5)}
function clientEnd(m){if(phase=='over')return;window.hsOver&&hsOver(m.why);phase='over';fastFwd=false;clock=m.wins.done?7:5;wins={T:m.wins.T,CT:m.wins.CT,done:!!m.wins.done};
 window.hsMvpNet=m.mv===undefined?undefined:[fromKey(m.mv),m.mn|0,m.mw];hsRoundPay(m.w,m.why);
 announce((m.w=='T'?'TERRORISTS':'COUNTER-TERRORISTS')+' WIN\n'+m.why,5);window.hsSting&&hsSting(m.w==me.team);
 if(wins.done)announce((m.w==me.team?'YOU WON THE MATCH':'MATCH LOST')+'  '+wins.T+' - '+wins.CT,7);
 if(/exploded/.test(m.why)&&bomb.on){boomSnd([bomb.x,0,bomb.z],2);hsC4Boom();if(!me.dead&&Math.hypot(me.x-bomb.x,me.z-bomb.z)<16){hurt=1;die('The bomb')}}}
window.clientStep=dt=>{clock=Math.max(0,clock-dt);if(match&&!dm)for(const e of Object.values(others)){e.spotted=(e.spotted||0)-dt;if(!e.dead&&phase=='live')hsSpot(e,dt)}if(banner>0&&(banner-=dt)<=0)$('banner').textContent='';
 if(match&&dm&&me.dead>1e8){me.rt=(me.rt===undefined?2.5:me.rt)-dt;if(me.rt<=0){me.rt=undefined;dmSpawn(me)}}
 if(acting()){me.vx=me.vz=0;act+=dt}else act=0;
 if(bomb.on&&(bomb.beep=(bomb.beep||0)-dt)<0){bomb.beep=Math.max(.12,clock/35);hsBeep()}
 try{rocketStep(dt)}catch(e){}};
function takeHit(m){if(me.dead||!started||(match&&!dm&&phase=='freeze'))return;const src=typeof m.by==='string'?others[m.by]:others[m.id];if(src)hurtFrom=src;damage(m.dmg,m.w,m.head,m.legs);
 if(me.hp<=0){shotFx=m.f|0;const x=hsKillFx(me,src);die(m.name,m.w,m.head);shotFx=0;send({t:'kill',by:m.by!==undefined?m.by:m.id,name:m.name,victim:name,w:m.w,head:m.head,...x})}}
function hostBotHit(m){const b=others[m.bot],s=others[m.id];if(!b||!b.bot||b.dead)return;if(match&&!dm&&s&&s.team===b.team)return;if(s)b.hitFrom=[s.x,s.z];shotFx=m.f|0;hsDealt(s,b,m.dmg,m.w);b.hp-=m.dmg;
 if(b.hp<=0){b.dead=match&&!dm?1e9:3;b.d++;send({t:'kill',by:m.id,name:m.name,victim:b.name,w:m.w,head:m.head,...hsKillFx(b,s)});killNotice(m.name,b.name,m.w==null?6:m.w,!!m.head)}shotFx=0}
function remoteNade(m){if(!NADES[m.type]||![m.x,m.y,m.z,m.vx,m.vy,m.vz].every(Number.isFinite))return;const e=others[m.bk]||others[m.id];if(e){e.thrT=performance.now()-420;e.thrK=m.type}flying.push({type:m.type,x:m.x,y:m.y,z:m.z,vx:m.vx,vy:m.vy,vz:m.vz,t:0,remote:true,by:e||null,tm:m.team,gw:W[m.gw]?m.gw:6,ra:0,rb:0,rc:0,sa:8,sc:3})}
// ---------- per-frame ----------
window.hsNetTick=dt=>{if(!online())return;
 const a=1-Math.exp(-dt*16);for(const k in others){const e=others[k];if(e.tx===undefined||(hsRoomHost&&e.bot))continue;if(Math.hypot(e.tx-e.x,e.tz-e.z)>8){e.x=e.tx;e.y=e.ty;e.z=e.tz;e.yaw=e.tyaw}else{e.x+=(e.tx-e.x)*a;e.y+=(e.ty-e.y)*a;e.z+=(e.tz-e.z)*a;const d=(((e.tyaw-e.yaw+Math.PI)%(2*Math.PI))+2*Math.PI)%(2*Math.PI)-Math.PI;e.yaw+=d*a}}
 stT+=dt;if(stT>=.04){stT=0;send({t:'s',name,team:me.team,look:me.look||'CT',yaw:me.yaw,pit:me.pit,x:me.x,y:me.y,z:me.z,hp:Math.max(0,me.hp),dead:!!me.dead,k:me.k,d:me.d,w:me.w,sk:window.hsSkKey?hsSkKey():0,at:window.hsAtt?hsAtt(me.w):0,skin:me.skin||0,crouch:me.crouch,...(window.hsCarry?hsCarry():{}),act:!!keys.KeyE,ac:window.hsC4P&&hsC4P.armed?1:0,kit:hasKit,pf:((window.hsPfN=(window.hsPfN||0)+1)%125===1&&window.hsMyPfp)?(window.hsMyPfp()||undefined):undefined})}
 if(hsRoomHost&&match){botT+=dt;if(botT>=.08){botT=0;const arr=[];for(const k in others){const b=others[k];if(b.bot)arr.push({key:k,name:b.name,team:b.team,look:b.look,x:b.x,y:b.y,z:b.z,yaw:b.yaw,hp:b.hp,k:b.k,d:b.d,dead:b.dead,gun:b.gun,skin:b.skin||0,crouch:b.crouch,ar:b.ar||0,helm:!!b.helm,pit:b.pit||0,df:b.prog>0?bomb.on?1:2:0,...(b.kn?{kn:1}:{})})}send({t:'bots',bots:arr})}
  rsT+=dt;if(rsT>=.25){rsT=0;send({t:'rs',phase,clock,round,wins:{T:wins.T||0,CT:wins.CT||0,done:!!wins.done},dmOver,plan,bomb:packBomb()})}
  regT+=dt;if(regT>=4&&hostCode){regT=0;register()}}};
// host-only hooks
{const nr0=newRound;newRound=()=>{nr0();if(hsRoomHost&&online()){const pos={},guns={};for(const p of everyone()){const k=keyOf(p);if(k)pos[k]=[p.x,p.z,p.yaw||0]}for(const k in others)if(others[k].bot)guns[k]=others[k].gun;
  send({t:'nr',round,plan,wins:{T:wins.T||0,CT:wins.CT||0},carrier:keyOf(bomb.carrier),pos,guns})}}}
{const er0=endRound;endRound=(w,why)=>{const was=phase;er0(w,why);if(was!=='over'&&phase==='over'&&hsRoomHost&&online())send({t:'end',w,why,...hsMvpPack(w),wins:{T:wins.T||0,CT:wins.CT||0,done:!!wins.done}})}}
{const fm0=finishMatch;finishMatch=()=>{const on=onlinePlay&&hsRoomJoined&&hsRoomStarted&&ws&&ws.readyState==1;if(on&&hsRoomHost){send({t:'over'});send({t:'room:end'})}fm0()}}
{const fi0=fire;fire=(e,tg,d,mv,wm)=>{fi0(e,tg,d,mv,wm);if(hsRoomHost&&online()&&e.bot)send({t:'shot',a:[e.x,feet(e)+1.5,e.z],b:e.lastEnd||[tg.x,(tg.y||0)+1,tg.z],w:e.gun})}}
window.hsHalf=()=>{if(hsRoomHost&&online())send({t:'room:swap'})};
{const he0=hurtEnemy;hurtEnemy=(id,n)=>{const e=others[id];if(!e)return;if(!(onlinePlay&&hsRoomJoined&&hsRoomStarted))return he0(id,n);
  if(e.bot){if(hsRoomHost){const was=e.dead;he0(id,n);if(!was&&e.dead)send({t:'kill',by:myId,name,victim:e.name,w:byW??me.w,head:headHit,...hsKillFx(e,me)});return}
   send({t:'botHit',to:hostIdNow(),bot:id,dmg:n,head:headHit,w:byW??me.w,f:shotFx||undefined,name});e.hp-=n;return}
  send({t:'hit',to:+id,dmg:n,by:myId,head:headHit,legs:!!window.hsLegs,w:byW??me.w,f:shotFx||undefined,name})}}
window.hsBotHitHuman=(e,tg,n,head,legs,w)=>send({t:'hit',to:+tg.id,dmg:n,name:e.name,by:keyOf(e),head,legs,w:w??e.gun,f:shotFx||undefined});
// ---------- bots in rooms ----------
window.hsSyncRoomBots=n=>{n=Math.max(0,Math.min(10,n|0));for(const k of Object.keys(others))if(others[k].bot)delete others[k];
 const cnt={T:0,CT:0};for(const p of everyone())if(!p.bot){const t=p.team==='T'?'T':'CT';cnt[t]++}
 const used=new Set(everyone().map(p=>p.name));const pool=NAMES.filter(x=>!used.has(x));
 for(let i=1;i<=n;i++){const team=cnt.T<=cnt.CT?'T':'CT';cnt[team]++;const b={bot:true,roomBot:true,name:pool[(i-1)%pool.length]||'Bot'+i,team,look:team,k:0,d:0,baseSkill:.6+Math.random()*.7,x:0,y:0,z:0,hp:100,dead:0,gun:6};b.skill=b.baseSkill*DIFF;resetBot(b);
  if(dm)dmSpawn(b);else{const sp=SPOT[team][(i-1)%SPOT[team].length];Object.assign(b,{x:sp[0],z:sp[1]})}others['b'+i]=b}botSkins()};
function trimBots(n){const ids=Object.keys(others).filter(k=>others[k].bot);if(ids.length<=n)return;const cnt={T:0,CT:0};for(const p of everyone())if(p.team in cnt)cnt[p.team]++;
 while(ids.length>n){let pick=ids.length-1;const big=cnt.T>=cnt.CT?'T':'CT';const j=ids.findLastIndex?ids.findLastIndex(k=>others[k].team===big):-1;if(j>=0)pick=j;const k=ids.splice(pick,1)[0];if(others[k]&&others[k].team in cnt)cnt[others[k].team]--;delete others[k]}}
function ensureHumans(r){for(const p of r.players||[]){if(p.id===myId)continue;let e=others[p.id];if(!e)e=others[p.id]={id:p.id,bot:false,human:true,x:0,y:-60,z:0,hp:100,k:0,d:0,dead:0,yaw:0};e.name=String(p.name).replace(/[<>&"]/g,'');e.team=hsRoomMode==='dm'?'X'+p.id:p.team;e.look=p.look||p.team}
 for(const k of Object.keys(others))if(!others[k].bot&&!(r.players||[]).some(p=>String(p.id)===k))delete others[k]}
// ---------- room UI ----------
const showLobby=on=>{$('roomCreate').style.display=on?'none':'block';$('roomLobby').style.display=on?'block':'none'};
function modeLabel(m){return m==='dm'?'DEATHMATCH':'BOMB DEFUSAL'}
function renderPlayers(r){const el=$('roomPlayers');if(!el||!r)return;el.innerHTML='';for(const p of r.players||[]){const row=document.createElement('div');row.className='glass';row.style.cssText='display:inline-flex;gap:8px;align-items:center;padding:7px 12px;margin:4px';row.textContent=(p.host?'★ ':'')+p.name+(r.mode==='dm'?'':' · '+(p.team==='T'?'T':'CT'));el.appendChild(row)}
 const b=document.createElement('div');b.className='hint';b.textContent=r.bots+' bot'+(r.bots==1?'':'s');el.appendChild(b)}
function lobbyHeader(r){$('roomInfo').textContent=r.name+' · '+modeLabel(r.mode)+' · '+mapName(r.map);const c=$('roomCode');if(c){c.textContent=String(r.id);c.parentElement.style.display='flex'}$('startRoom').style.display=hsRoomHost&&!r.started?'inline-block':'none';renderPlayers(r);window.hsRoomUi&&hsRoomUi(r)}
function joined(m){const r=m.room;hsRoomId=r.id;hsRoom=r;hsRoomJoined=true;hsRoomHost=!!m.host;hsRoomMode=r.mode;hsRoomBotCount=r.bots;hsRoomStarted=false;
 const row=r.players.find(p=>p.id===myId);hsRoomTeam=row?row.team:hsRoomTeam;$('roomTeam').value=hsRoomTeam;$('lobbyTeam').value=hsRoomTeam;me.team=r.mode==='dm'?'X'+myId:hsRoomTeam;me.look=hsRoomTeam;loadMap(r.map);
 lobbyHeader(r);showLobby(true);status('In room '+r.id+(hsRoomHost?' · you are the host':' · waiting for the host to start'));if(r.started)startOnline(r)}
function roomState(r){if(!r||hsRoomId!==r.id)return;const wasBots=hsRoomBotCount;hsRoom=r;hsRoomBotCount=r.bots;hsRoomHost=r.hostId===myId;const row=r.players.find(p=>p.id===myId);if(row&&hsRoomMode!=='dm'){const sw=r.swap&&me.team!==row.team&&!hsRoomHost;if(sw){setTimeout(()=>{resetSide();announce('HALFTIME  -  SIDES SWAPPED',5)},0)}hsRoomTeam=row.team;me.team=row.team;me.look=row.team}
 lobbyHeader(r);if(hsRoomStarted){ensureHumans(r);if(hsRoomHost&&r.bots<wasBots)trimBots(r.bots)}}
function startOnline(r){if(started&&hsRoomStarted&&hsRoomId===r.id&&match)return;hsRoom=r;hsRoomId=r.id;hsRoomJoined=true;hsRoomStarted=true;hsRoomMode=r.mode;hsRoomBotCount=r.bots;hsRoomHost=r.hostId===myId;onlinePlay=true;if(window.hsTod)hsTod(r.tod|0);loadMap(r.map);if(!window.__len)window.__len=winsNeed;winsNeed=r.len==13?13:r.len==3?3:8;
 started=true;const mine=r.players.find(p=>p.id===myId);me.look=mine?mine.look:hsRoomTeam;dm=r.mode==='dm';me.team=dm?'X'+myId:(mine?mine.team:hsRoomTeam);
 for(const k of Object.keys(others))delete others[k];ensureHumans(r);
 if(hsRoomHost){if(dm){startDM();me.team='X'+myId}else startMatch()}
 else{match=true;wins={T:0,CT:0};round=0;me.k=me.d=0;money=window.HS_DEV_BUILD?Infinity:800;loadout();flying.length=0;rockets.length=0;rags.length=0;drops.length=0;fires.length=0;
  if(dm){phase='live';clock=300;dmOver=0;dmSpawn(me);announce('DEATHMATCH  -  first to '+dmLimit+' kills',4)}
  else{phase='freeze';clock=10;me.dead=r.started?1e9:0;announce(r.started?'Joined mid-round  -  you spawn next round':'Get ready',4)}}
 showLobby(false);$('menu').style.display='none';lockMouse();setTimeout(fullscreen,150);setTimeout(()=>{if(document.pointerLockElement!=cv)freeMode()},600);status('Playing in room '+r.id)}
function leaveUi(why){const wasHost=hsRoomHost;if(window.__len){winsNeed=window.__len;window.__len=0}setTimeout(()=>window.hsRoomUi&&hsRoomUi(null),0);hsRoomId=null;hsRoom=null;hsRoomJoined=false;hsRoomHost=false;hsRoomStarted=false;started=false;match=false;dm=false;onlinePlay=false;phase='';for(const k of Object.keys(others))delete others[k];
 try{document.exitPointerLock&&document.exitPointerLock()}catch(e){}$('menu').style.display='flex';$('resume').style.display='none';showLobby(false);
 if(peerHost||peerClient||(ws&&netMode==='p2p'))closeNet();status(why||'Left the room');if(netMode==='ws'&&ws&&ws.readyState==1)send({t:'rooms'})}
window.hsAfterMatch=()=>{if(!(onlinePlay&&hsRoomJoined))return;onlinePlay=true;hsRoomStarted=false;if(hsRoom)hsRoom.started=false;try{document.querySelector('.tab[data-t=home]').click()}catch(e){}if(hsRoom){showLobby(true);lobbyHeader(hsRoom)}status('Match finished · back in the room')};
let lastRooms=[];
function showRooms(rooms){lastRooms=rooms;const list=$('roomsList');if(!list)return;list.innerHTML='';if(!rooms.length){const p=document.createElement('p');p.className='hint';p.textContent=netMode==='p2p'?'No open rooms found right now. Host one, or type a friend’s room code above.':'No open rooms yet. Host one to get started.';list.appendChild(p);return}
 for(const r of rooms){const card=document.createElement('div');card.className='glass';card.style.cssText='display:flex;align-items:center;gap:12px;padding:12px;margin:8px 0;flex-wrap:wrap';const info=document.createElement('span');info.style.flex='1';info.textContent=r.name+' · '+(r.mode==='dm'?'Deathmatch':'Bomb Defusal')+' · '+mapName(r.map)+' · '+r.players+' player'+(r.players==1?'':'s')+' · '+r.bots+' bots'+(r.started?' · IN MATCH':'')+' · code '+r.id;
  const b=document.createElement('button');b.className='chip';b.textContent=r.started?'JOIN MATCH':'JOIN ROOM';b.onclick=e=>{e.stopPropagation();joinRoom(r.id)};card.append(info,b);list.appendChild(card)}}
function joinRoom(id){onlinePlay=true;hsRoomTeam=$('roomTeam').value;const go=()=>send({t:'room:join',v:6,id,team:hsRoomTeam,look:hsRoomTeam,pname:name,...(window.hsMeta?hsMeta():{})});
 if(netMode==='p2p')joinP2P(id,go);else connectMode(go)}
function refreshRooms(){if(netMode==='p2p'){dirEnsure();dirAsk();status(amDir||(dirConn&&dirConn.open)?'Room list updated':'Looking for the room list…')}else connectMode(()=>send({t:'rooms'}))}
function createRoom(){onlinePlay=true;hsRoomTeam=$('roomTeam').value;const Q=window.hsRoomOpt||{},msg={t:'room:create',v:6,phys:Q.phys,len:Q.len,tod:Q.tod|0,name:$('roomName').value,mode:$('roomMode').value,map:+$('roomMap').value,bots:+$('roomBots').value,team:hsRoomTeam,pname:name,...(window.hsMeta?hsMeta():{})};
 if(netMode==='p2p'){if(hub){status('You are already hosting');return}hostP2P(msg).then(ok=>{if(ok)setTimeout(register,300)})}else connectMode(()=>send(msg))}
function setNetMode(m){netMode=m;LSs('hs_netmode2',m);document.querySelectorAll('#netModeBtns button').forEach(b=>b.classList.toggle('on',b.dataset.nm===m));$('rowCode').style.display='flex';$('rowWs').style.display=(m==='ws'&&!(normUrl(window.HS_SERVER)||sameOrigin()))?'flex':'none';
 status(m==='p2p'?'Room code mode (backup): may be blocked on school networks':'Connecting to the game server…');showRooms([]);if(m==='p2p')dirEnsure();else setTimeout(()=>{if(!hsRoomJoined)refreshRooms()},50)}
// ---------- wire the pane ----------
const mapSel=$('roomMap');MAPS.forEach((m,i)=>{const o=document.createElement('option');o.value=i;o.textContent=mapName(i);mapSel.appendChild(o)});mapSel.value=String(mapNo||0);
$('hostRoom').onclick=e=>{e.stopPropagation();createRoom()};
$('refreshRooms').onclick=e=>{e.stopPropagation();refreshRooms()};
$('joinOnline').addEventListener('click',e=>{e.stopPropagation();refreshRooms()});
$('joinByCode').onclick=e=>{e.stopPropagation();joinRoom($('joinCode').value.trim().toUpperCase())};
$('joinCode').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')$('joinByCode').click()});
$('startRoom').onclick=e=>{e.stopPropagation();if(hsRoomHost&&ws&&ws.readyState==1)send({t:'room:start'})};
$('leaveRoom').onclick=e=>{e.stopPropagation();if(ws&&ws.readyState==1&&hsRoomJoined)send({t:'room:leave'});else leaveUi('Left the room')};
$('lobbyTeam').onchange=()=>{hsRoomTeam=$('lobbyTeam').value;$('roomTeam').value=hsRoomTeam;if(ws&&ws.readyState==1&&hsRoomJoined)send({t:'room:team',team:hsRoomTeam,look:hsRoomTeam})};
$('roomMode').onchange=()=>{$('roomTeam').disabled=$('roomMode').value==='dm'};$('roomTeam').disabled=$('roomMode').value==='dm';
$('copyCode').onclick=e=>{e.stopPropagation();const c=$('roomCode').textContent;try{navigator.clipboard.writeText(c);status('Room code copied: '+c)}catch(_){status('Room code: '+c)}};
document.querySelectorAll('#netModeBtns button').forEach(b=>b.onclick=e=>{e.stopPropagation();if(hsRoomJoined){status('Leave your room first');return}closeNet();setNetMode(b.dataset.nm)});
document.querySelector('[data-t=multiplayer]')?.addEventListener('click',()=>{if(!hsRoomJoined)refreshRooms()});
const wu=$('wsurl');if(wu&&!wu.value)wu.value=autoUrl();
const ss=$('startSolo');if(ss)ss.addEventListener('click',()=>{if(hsRoomJoined){if(ws&&ws.readyState==1)send({t:'room:leave'});leaveUi('')}onlinePlay=false},true);
setNetMode(netMode);
setInterval(()=>{if(netMode==='p2p'&&document.querySelector('#p-multiplayer.on, #p-multiplayer.show, .tab[data-t=multiplayer].on')&&!hsRoomJoined)dirAsk()},6000);
setInterval(()=>{if(netMode!=='ws'||hsRoomJoined)return;if(ws&&ws.readyState==1){if(document.querySelector('#p-multiplayer')&&document.querySelector('#p-multiplayer').offsetParent)send({t:'rooms'})}else if(!connecting&&autoUrl())refreshRooms()},5000);
addEventListener('beforeunload',()=>{try{if(ws&&hsRoomJoined)send({t:'room:leave'});unregister()}catch(e){}});
})();

