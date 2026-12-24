// Hop Strike room hub. The same file runs in server.js and, for room-code (P2P) games, inside the host's browser.
class HsHub{
 constructor(){this.rooms=new Map();this.peers=new Map();this.next=1}
 add(send){const id=this.next++,p={id,send,room:null,name:'Player',team:'CT',look:'CT'};this.peers.set(id,p);this.tell(p,{t:'id',id});return id}
 tell(p,m){try{p.send(m)}catch(e){}}
 botsLeft(r){return Math.min(r.botsReq,Math.max(0,16-r.players.size))} // the host gets the number of bots that was picked, however many friends join
 // map votes in a waiting room: {map index: number of players}
 votes(r){const v={};for(const q of r.players.values())if(Number.isInteger(q.vote))v[q.vote]=(v[q.vote]||0)+1;return v}
 // MVP clips somebody in a room is using: the server keeps only these
 clipsInUse(){const s=new Set();for(const r of this.rooms.values())for(const q of r.players.values())if(q.clip)s.add(q.clip);return s}
 view(r){return{id:r.id,v:r.v,name:r.name,mode:r.mode,phys:r.phys,len:r.len,tod:r.tod,map:r.map,votes:this.votes(r),bots:this.botsLeft(r),hostId:r.hostId,started:r.started,players:[...r.players.values()].map(q=>({id:q.id,name:q.name,team:q.team,look:q.look,skin:q.skin|0,gun:q.gun|0,sk:q.sk||0,rk:q.rk==null?-1:q.rk,quote:q.quote||'',clip:q.clip||'',host:q.id===r.hostId}))}}
 list(){return[...this.rooms.values()].map(r=>({id:r.id,v:r.v,name:r.name,mode:r.mode,map:r.map,bots:this.botsLeft(r),players:r.players.size,started:r.started}))}
 cast(r,m,skip){for(const q of r.players.values())if(q.id!==skip)this.tell(q,m)}
 code(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let c;do{c='';for(let i=0;i<5;i++)c+=A[Math.random()*A.length|0]}while(this.rooms.has(c));return c}
 leave(p,why){const r=p.room;if(!r)return;p.room=null;r.players.delete(p.id);this.tell(p,{t:'room-left',reason:why||''});
  if(p.id===r.hostId){for(const q of r.players.values()){q.room=null;this.tell(q,{t:'room-left',reason:'The host left, so the room closed'})}this.rooms.delete(r.id)}
  else if(r.players.size){this.cast(r,{t:'left',id:p.id});this.cast(r,{t:'roomstate',room:this.view(r)})}
  else this.rooms.delete(r.id)}
 remove(id){const p=this.peers.get(id);if(!p)return;this.leave(p);this.peers.delete(id)}
 message(id,m){const p=this.peers.get(id);if(!p||!m||typeof m.t!=='string')return;
  const CL=v=>typeof v==='string'&&/^[a-f0-9]{24}$/.test(v)?v:'';
const S=(v,n,d)=>typeof v==='string'&&v.trim()?v.trim().slice(0,n):d,T=v=>v==='T'?'T':'CT',V=v=>Number.isInteger(v)?v:3;
  switch(m.t){
   case'ping':return this.tell(p,{t:'pong',n:m.n});
   case'rooms':return this.tell(p,{t:'rooms',rooms:this.list()});
   case'room:create':{this.leave(p);let c=typeof m.code==='string'&&/^[A-Z0-9]{3,8}$/.test(m.code)&&!this.rooms.has(m.code)?m.code:this.code();
    p.name=S(m.pname,20,'Player');p.team=T(m.team);p.look=p.team;p.rk=Number.isInteger(m.rk)&&m.rk>=-1&&m.rk<18?m.rk:-1;p.quote=S(m.quote,60,'').replace(/[<>]/g,'');p.clip=CL(m.clip);
    const r={id:c,v:V(m.v),name:S(m.name,24,'Hop Strike room'),mode:m.mode==='dm'?'dm':'bomb',phys:m.phys==='arc'?'arc':'cs2',len:+m.len===13?13:+m.len===3?3:8,tod:+m.tod===1?1:+m.tod===2?2:0,map:Math.max(0,Math.min(40,m.map|0)),botsReq:Math.max(0,Math.min(10,m.bots|0)),hostId:p.id,started:false,players:new Map([[p.id,p]])};
    this.rooms.set(c,r);p.room=r;return this.tell(p,{t:'joined',me:p.id,room:this.view(r),host:true})}
   case'room:join':{const r=this.rooms.get(String(m.id||'').toUpperCase());if(!r)return this.tell(p,{t:'room-error',message:'Room not found'});
    if(V(m.v)!==r.v)return this.tell(p,{t:'room-error',message:'That room is on a different game version. Refresh the page (both players) and try again'});
    if(r.players.size>=10&&!r.players.has(p.id))return this.tell(p,{t:'room-error',message:'Room is full'});
    if(p.room&&p.room!==r)this.leave(p);p.name=S(m.pname,20,'Player');p.team=T(m.team);p.look=p.team;p.rk=Number.isInteger(m.rk)&&m.rk>=-1&&m.rk<18?m.rk:-1;p.quote=S(m.quote,60,'').replace(/[<>]/g,'');p.clip=CL(m.clip);r.players.set(p.id,p);p.room=r;
    this.tell(p,{t:'joined',me:p.id,room:this.view(r),host:r.hostId===p.id});return this.cast(r,{t:'roomstate',room:this.view(r)},p.id)}
   case'room:leave':return this.leave(p);
   case'room:me':{const r=p.room;p.skin=Math.max(0,Math.min(20,m.skin|0));p.gun=Math.max(0,Math.min(40,m.gun|0));p.sk=Number.isInteger(m.sk)?m.sk:typeof m.sk==='string'?m.sk.slice(0,24):0;let cc=false;if('clip' in m){const c=CL(m.clip);cc=c!==(p.clip||'');p.clip=c}return r&&(!r.started||cc)?this.cast(r,{t:'roomstate',room:this.view(r)}):undefined}
   case'room:team':{const r=p.room;if(!r)return;p.team=T(m.team);p.look=p.team;return this.cast(r,{t:'roomstate',room:this.view(r)})}
   case'room:bots':{const r=p.room;if(!r||r.hostId!==p.id)return;r.botsReq=Math.max(0,Math.min(10,m.n|0));return this.cast(r,{t:'roomstate',room:this.view(r)})}
   case'room:swap':{const r=p.room;if(!r||r.hostId!==p.id)return;for(const q of r.players.values())q.team=q.look=q.team==='T'?'CT':'T';return this.cast(r,{t:'roomstate',room:this.view(r),swap:1})}
   case'room:vote':{const r=p.room;if(!r||r.started)return;const i=m.map|0;p.vote=m.map===null||i<0||i>40?undefined:i;return this.cast(r,{t:'roomstate',room:this.view(r)})}
   case'room:start':{const r=p.room;if(!r||r.hostId!==p.id)return;const v=this.votes(r),top=Object.keys(v).sort((a,b)=>v[b]-v[a]||(+a===r.map?-1:+b===r.map?1:0))[0];if(top!==undefined)r.map=+top;for(const q of r.players.values())q.vote=undefined;r.started=true;return this.cast(r,{t:'roomstart',room:this.view(r)})}
   case'room:end':{const r=p.room;if(!r||r.hostId!==p.id)return;r.started=false;return this.cast(r,{t:'roomend',room:this.view(r)})}
   // messages only the hub itself may originate
   case'id':case'joined':case'roomstate':case'roomstart':case'roomend':case'room-left':case'room-error':case'left':case'pong':return}
  const r=p.room;if(!r||!r.started&&m.t!=='sk?'&&m.t!=='sk!')return;
  // round state and bots belong to the host: nobody else may send them
  if(HsHub.HOST_ONLY.has(m.t)&&p.id!==r.hostId)return;
  if((m.t==='hit'||m.t==='kill')&&typeof m.by==='string'&&m.by[0]==='b'&&p.id!==r.hostId&&m.t==='hit')return;
  m.id=p.id;
  if(m.to!==undefined){const q=r.players.get(+m.to);if(q)this.tell(q,m)}else this.cast(r,m,p.id)}
}
HsHub.HOST_ONLY=new Set(['bots','rs','nr','end','over']);
if(typeof module!=='undefined')module.exports=HsHub;
