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

