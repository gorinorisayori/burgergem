// ============ grenades after CS2: real arcs and bounces, hold to aim, short and medium throws, decoys, fire that runs over the floor, bots that really throw ============
// CS2 numbers at 40 units a metre: thrown at 675 u/s, 40% gravity, keeps 45% of its speed on every bounce, 1.6 s fuse
const NG=8,NV=16.9,NR=.06,NH=1/64;
let dec=0;                                        // decoys you carry
let byW=null;                                     // what a kill is written down as when it isn't the gun in your hand: 'he', 'mo', 'de'
const NADES={he:['HE Grenade',1.6],fl:['Flashbang',1.6],mo:['Molotov',2],sm:['Smoke',1.5],de:['Decoy',1.6]};
const nadeN=k=>k=='he'?nades:k=='fl'?flashes:k=='mo'?molos:k=='sm'?smk:k=='de'?dec:0;
const nadeUse=k=>{if(k=='he')nades--;else if(k=='fl')flashes--;else if(k=='mo')molos--;else if(k=='sm')smk--;else dec--};
const onRoom=()=>onlinePlay&&hsRoomJoined&&hsRoomStarted;
EQI.de=(()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='#ecb548';x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=3;x.beginPath();x.moveTo(104,36);x.lineTo(152,36);x.lineTo(158,104);x.lineTo(98,104);x.closePath();x.fill();x.stroke();x.fillRect(114,18,28,16);x.fillStyle='rgba(0,0,0,.35)';for(let i=0;i<3;i++)x.fillRect(102,50+i*17,52,6);return c.toDataURL()})();
for(const k in NADES)ICON[k]=EQI[k];

// ---------- the flight ----------
// everything solid inside a rectangle of the map, as [x0,y0,z0,x1,y1,z1,metal]
const solids=(x0,z0,x1,z1)=>{const o=[];for(const b of B){if(!(b[2]>0&&b[3]>0))continue;const X=b[2]/2,Z=b[3]/2;if(b[0]+X>x0&&b[0]-X<x1&&b[1]+Z>z0&&b[1]-Z<z1)o.push([b[0]-X,0,b[1]-Z,b[0]+X,b[4],b[1]+Z,/car|van|barrel|vat|silo|tank|loco|flat|panel/.test(b[5]||'')?1:0])}
 if(FL)for(const s of FL.slabs)if(s[3]>x0&&s[0]<x1&&s[5]>z0&&s[2]<z1)o.push([s[0],s[1],s[2],s[3],s[4],s[5],0]);return o};
// the first thing a small ball touches on its way: how far, which way that surface faces, metal or not
function ballCast(o,d,lim,L){let best=lim,n=null,m=0;
 for(const b of L){let t0=0,t1=best,ax=-1,s=0,ok=1;for(let i=0;i<3;i++){const lo=b[i]-NR,hi=b[i+3]+NR;if(Math.abs(d[i])<1e-7){if(o[i]<=lo||o[i]>=hi){ok=0;break}continue}let a=(lo-o[i])/d[i],c=(hi-o[i])/d[i],g=-1;if(a>c){const q=a;a=c;c=q;g=1}if(a>t0){t0=a;ax=i;s=g}if(c<t1)t1=c;if(t0>=t1){ok=0;break}}
  if(ok&&ax>=0&&t0<best){best=t0;n=[0,0,0];n[ax]=s;m=b[6]}}
 if(!FL){if(d[1]<0){const t=(NR-o[1])/d[1];if(t<best&&t>=-.05){best=Math.max(0,t);n=[0,1,0];m=0}}return n?{t:best,n,m}:null}
 // floors at different heights: walk along it. going under a floor that starts higher than you were is a wall, not a floor
 const at=t=>{const x=o[0]+d[0]*t,z=o[2]+d[2]*t,y=o[1]+d[1]*t-NR;return[y,floorAt(x,z,y+.3),x,z]};
 for(let t=0;t<best;){const a=t;t=Math.min(best,t+.12);const[y,f,x,z]=at(t);if(y>=f)continue;const p=at(a);if(f-p[1]>.35&&p[0]>=p[1]-.01){const vx=Math.abs(d[0])>Math.abs(d[2]);const side=vx?floorAt(p[2]+Math.sign(d[0])*.25,p[3],p[0]+.3)-p[1]>.35:!(floorAt(p[2],p[3]+Math.sign(d[2])*.25,p[0]+.3)-p[1]>.35);return{t:a,n:side?[-Math.sign(d[0]),0,0]:[0,0,-Math.sign(d[2])],m:0}}
  return{t:Math.max(0,a),n:[0,1,0],m:0}}
 return n?{t:best,n,m}:null}
// one tick. tells what it touched: 0 nothing, 1 a wall, 2 the floor
function nadeTick(g,L){if(g.rest)return 0;g.vy-=NG*NH;let left=NH,out=0;
 for(let k=0;k<4&&left>1e-5;k++){const v=Math.hypot(g.vx,g.vy,g.vz);if(v<.02)break;const d=[g.vx/v,g.vy/v,g.vz/v],h=ballCast([g.x,g.y,g.z],d,v*left,L);
  if(!h){g.x+=g.vx*left;g.y+=g.vy*left;g.z+=g.vz*left;break}
  const t=Math.max(0,h.t-.002);g.x+=d[0]*t;g.y+=d[1]*t;g.z+=d[2]*t;left-=t/v;
  const q=g.vx*h.n[0]+g.vy*h.n[1]+g.vz*h.n[2],floor=h.n[1]>.7;g.hitV=-q;g.metal=h.m;g.vx=(g.vx-2*q*h.n[0])*.45;g.vy=(g.vy-2*q*h.n[1])*.45;g.vz=(g.vz-2*q*h.n[2])*.45;out=Math.max(out,floor?2:1);
  if(floor&&Math.hypot(g.vx,g.vy,g.vz)<.6){g.vx=g.vy=g.vz=0;g.rest=true;const f=floorAt(g.x,g.z,g.y+.3);if(f>-50&&Math.abs(g.y-f)<.3)g.y=f+NR;break}}
 return out}
// a fresh grenade: from an eye, along an angle. s: 1 full throw, .5 both buttons, 0 short lob
const nadeFrom=(type,x,y,z,yaw,pit,s,vx,vz,vy=0)=>{const v=NV*(.3+.7*s),a=pit+(1-Math.min(1,Math.abs(pit)/1.5708))*.1745,c=Math.cos(a),dx=-Math.sin(yaw),dz=-Math.cos(yaw),o=[x,y-(1-s)*.3,z],q=Math.max(0,Math.min(.4,wallDist(o,[dx*Math.cos(pit),Math.sin(pit),dz*Math.cos(pit)],.6)-.12));
 return{type,x:o[0]+dx*c*q,y:o[1]+Math.sin(a)*q,z:o[2]+dz*c*q,vx:dx*c*v+vx*1.25,vy:Math.sin(a)*v+vy*.6,vz:dz*c*v+vz*1.25,t:0,ra:0,rb:yaw,rc:0,sa:7+Math.random()*5,sc:(Math.random()-.5)*9}};
// flies a copy to its end. path: every few ticks a point, end: where and how it finished
// L: the walls it can meet, to: give up as soon as it first touches something far from there
function nadeSim(g0,path,L,to){const g={...g0,rest:false},R=34,fuse=NADES[g.type][1];L??=solids(g.x-R,g.z-R,g.x+R,g.z+R);let n=0,first=null;
 for(;n<64*6;n++){const h=nadeTick(g,L);if(path&&n%2==0)path.push([g.x,g.y,g.z]);if(h&&!first){first=[g.x,g.y,g.z];if(to&&Math.hypot(g.x-to[0],g.z-to[2])>8)return null}const t=(n+1)*NH;
  if(g.type=='mo'?h==2||t>=fuse:g.type=='sm'||g.type=='de'?g.rest&&t>=fuse:t>=fuse)break}
 return{x:g.x,y:g.y,z:g.z,t:(n+1)*NH,first}}

// ---------- throwing it yourself: a tap throws, holding the key keeps it in your hand ----------
let heldN=null,heldB=0,heldT=0,held2=false,heldR=false;
// held longer than a tap: the gun goes away and both hands are on it, like in CS2
window.hsNadeView=()=>({k:throwK,t:throwT,two:held2,held:!!heldN,h:(performance.now()-heldT)/1000,b:heldB,r:heldR});
const NKEY={Digit4:'he',Digit5:'fl',Digit6:'mo',KeyT:'mo',Digit7:'sm',KeyX:'sm',Digit8:'de'};
const canThrow=k=>started&&!me.dead&&!buying&&nadeN(k)>0&&!(window.hsC4P&&hsC4P.open)&&!(typeof kz!='undefined'&&kz);
function launch(k,s){if(!canThrow(k))return;if(!window.hsFreeNades)nadeUse(k);const g=nadeFrom(k,me.x,me.y+1.6-me.crouch*.45,me.z,me.yaw,me.pit,s,me.vx,me.vz,me.ground?0:me.vy);Object.assign(g,{by:me,tm:me.team,gw:[...own].find(i=>slotOf(i)==0)??[...own].find(i=>slotOf(i)==1)??1});flying.push(g);
 hsFx(k=='mo'?'thfi':'thr',1,{wet:.03,rate:.96+Math.random()*.08});
 if(onRoom())send({t:'nade',type:k,x:g.x,y:g.y,z:g.z,vx:g.vx,vy:g.vy,vz:g.vz,t0:0,gw:g.gw,team:me.team})}
const pinSnd=()=>hsFx('pin',1,{wet:.02,rate:1.3});
throwNade=(k='he',s=1)=>{if(!canThrow(k)||throwT<.5&&!heldN)return;heldN=null;held2=false;throwT=0;throwK=k;inspectT=0;pinSnd();setTimeout(()=>launch(k,s),165)};
const nadeHold=k=>{if(heldN==k||!canThrow(k)||throwT<.5&&!heldN)return;heldN=k;heldB=0;held2=heldR=false;heldT=performance.now();throwT=0;throwK=k;inspectT=0;scope=false};
const nadeGo=s=>{const k=heldN;if(!k)return;if(!heldB)pinSnd();heldN=null;heldR=held2&&performance.now()-heldT>440;if(held2)cool=Math.max(cool,heldR?.62:.3);/* a quick tap still swings all the way back first */setTimeout(()=>launch(k,s),Math.max(45,165-throwT*1000))};
const nadeDrop=()=>{heldN=null;heldB=0;held2=false;throwT=9};
const typing=e=>/^(INPUT|TEXTAREA|SELECT)$/.test(e.target&&e.target.tagName||'')||e.target&&e.target.isContentEditable;
addEventListener('keydown',e=>{if(!started||buying||typing(e))return;const k=NKEY[e.code];if(k){e.stopImmediatePropagation();if(!e.repeat&&active()&&!hsPaused())nadeHold(k);return}if(heldN&&/^(Digit[123]|KeyQ|KeyR|KeyG|KeyB)$/.test(e.code))nadeDrop()},true);
addEventListener('keyup',e=>{if(heldN&&NKEY[e.code]==heldN)nadeGo(heldB==2?0:heldB==3?.5:1)},true);
// in the hand: left button far, right button short, both together in between; it leaves when you let go
addEventListener('mousedown',e=>{if(!heldN||!active()||e.button==1)return;e.stopImmediatePropagation();if(!heldB)pinSnd();heldB|=e.button==2?2:1},true);
addEventListener('mouseup',e=>{if(!heldN||!heldB)return;e.stopImmediatePropagation();nadeGo(heldB==2?0:heldB==3?.5:1)},true);
const nHint=document.createElement('div');nHint.id='nhint';nHint.innerHTML='<b></b><span>left click <i>far</i></span><span>right click <i>short</i></span><span>both <i>medium</i></span>';document.body.insertBefore(nHint,$('menu'));
hsStep=(f=>dt=>{f(dt);if(heldN){if(me.dead||buying||!started||!nadeN(heldN))nadeDrop();else throwT=Math.min(throwT,.115);if(heldN&&!held2&&performance.now()-heldT>170){held2=true;hsFx('gear',.7,{wet:.02,rate:1.15})}}else if(held2&&throwT>.8)held2=false;const on=!!heldN&&performance.now()-heldT>260;if(nHint.classList.contains('on')!=on){nHint.classList.toggle('on',on);if(on)nHint.firstChild.textContent=NADES[heldN][0].toUpperCase()}})(hsStep);

// ---------- who gets hurt: the machine of whoever threw it works it out (the host's for bots), everybody else only watches ----------
const HE_R=9.6;
const bodyY=p=>p==me||p.human||!FL?p.y||0:floorAt(p.x,p.z,p.y);
const blastSees=(o,p)=>{const y=bodyY(p),c=p.crouch||0;return[1.1-c*.3,1.62-c*.55,.35].some(h=>{const v=[p.x-o[0],y+h-o[1],p.z-o[2]],l=Math.hypot(...v)||.01;return l<.4||wallDist(o,v.map(a=>a/l),l)>=l-.06})};
function nadeHurt(p,n,by,w){if(p.dead||!(n>0))return;const mate=match&&!dm&&by!=p&&by&&by.team==p.team;if(mate)return;
 if(p==me){hurtFrom=by&&by!=me?by:null;damage(n,w);if(me.hp<=0){if(by&&by!=me){if(by.bot)by.k++;die(by.name,w)}else die(w=='mo'?'Your molotov':'Your grenade',w)}return}
 if(p.human){if(by==me){const id=Object.keys(others).find(k=>others[k]==p);byW=w;headHit=false;window.hsLegs=false;try{hurtEnemy(id,n)}finally{byW=null}}else if(by&&onRoom())window.hsBotHitHuman(by,p,n,false,false,w);return}
 if(w=='he'&&p.ar>0)n*=.58;p.hitFrom=null;p.hitHead=false;p.hitW=null;
 if(by==me){const id=Object.keys(others).find(k=>others[k]==p);byW=w;headHit=false;window.hsLegs=false;try{hurtEnemy(id,n)}finally{byW=null}return}
 hsDealt(by,p,n,w);p.hp-=n;if(p.hp<=0){p.dead=1e9;if(!match||dm)p.dead=3;p.d++;if(by&&by!=p){by.k++;by.money=Math.min(16000,(by.money||0)+300)}killNotice(by?by.name:p.name,p.name,w)}}
window.hsNadeBoom=(g,o)=>{if(g.remote)return;for(const p of everyone()){if(p.dead)continue;const y=bodyY(p)+1,l=Math.hypot(p.x-o[0],y-o[1],p.z-o[2]);if(l>HE_R||!blastSees(o,p))continue;const n=98*Math.exp(-l*l/20.5);if(n>=1)nadeHurt(p,n*(p==me?.85:1),g.by,'he')}};

// ---------- fire: it runs out from where the bottle broke, over floor it can reach, never through a wall ----------
function fireCells(x,y,z){const S=.72,out=[[x,y,z,0,0]],seen=new Set(['0,0']),q=[[0,0,x,y,z,0]],L=solids(x-6,z-6,x+6,z+6),inside=(a,b,h)=>L.some(s=>a>s[0]-.1&&a<s[3]+.1&&b>s[2]-.1&&b<s[5]+.1&&h+.25>s[1]&&h+.1<s[4]);
 while(q.length&&out.length<24){q.sort((a,b)=>a[5]-b[5]);const[i,j,px,py,pz,c]=q.shift();
  for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const k=(i+a)+','+(j+b);if(seen.has(k))continue;const nx=x+(i+a)*S+(Math.random()-.5)*.2,nz=z+(j+b)*S+(Math.random()-.5)*.2,d=Math.hypot(nx-x,nz-z);if(d>3.3)continue;
   const ny=floorAt(nx,nz,py+.35);if(ny<-50||ny-py>.45||py-ny>1.1||inside(nx,nz,ny))continue;const v=[nx-px,0,nz-pz],l=Math.hypot(v[0],v[2])||.01;if(wallDist([px,Math.max(py,ny)+.3,pz],[v[0]/l,0,v[2]/l],l+.05)<l)continue;
   seen.add(k);const u=c+l;q.push([i+a,j+b,nx,ny,nz,u]);out.push([nx,ny,nz,u*.16,Math.min(1,d/3.3)])}}
 return out}
const inFire=(x,z,y)=>fires.some(f=>Math.abs(x-f.x)<4&&Math.abs(z-f.z)<4&&f.cells.some(c=>c[3]<=(f.age||0)&&Math.hypot(x-c[0],z-c[2])<.62&&(y===undefined||Math.abs(y-c[1])<1.1)));
function ignite(x,y,z,g={}){y=Math.max(-50,floorAt(x,z,y+.3));if(smokes.some(s=>Math.hypot(s.x-x,s.z-z)<s.r+1&&Math.abs((s.y||0)-y)<4))return hsAt('out',1.2,x,z,8);
 fires.push({x,y,z,r:3.2,t:7,tick:0,age:0,cells:fireCells(x,y,z),by:g.by,remote:g.remote,tm:g.tm});if(fires.length>6)fires.shift();const k=1/(1+Math.hypot(x-me.x,z-me.z)/12);hsFx('mo',1.15*k,{x,z,clear:.3+.7*k,rate:.96+Math.random()*.08,wet:.12})}
function stepFires(dt){for(let i=fires.length-1;i>=0;i--){const f=fires[i];f.t-=dt;if(f.t<=0){fires.splice(i,1);continue}
  if((f.tick+=dt)<.2)continue;f.tick-=.2;const d=Math.hypot(me.x-f.x,me.z-f.z);
  if(f.remote||!started||match&&phase=='over')continue;
  for(const p of everyone()){if(p.dead||!f.cells.some(c=>c[3]<=f.age&&Math.hypot(p.x-c[0],p.z-c[2])<.62&&Math.abs(bodyY(p)-c[1])<1.1)){p.burn=Math.max(0,(p.burn||0)-.1);continue}
   p.burn=Math.min(1,(p.burn||0)+.25);/* it hurts more the longer you stand in it, up to CS2's 40 a second */nadeHurt(p,3+5*p.burn,f.by,'mo')}}}
walk=(f=>(e,dx,dz,sp,dt)=>{if(fires.length&&e.bot){const l=Math.hypot(dx,dz)||1,y=bodyY(e);if(inFire(e.x+dx/l*.9,e.z+dz/l*.9,y)&&!inFire(e.x,e.z,y))return false}return f(e,dx,dz,sp,dt)})(walk);

// ---------- everything in the air ----------
let nadeL=null,nadeLk='';// walls near what is flying, looked up again only when it moved on
const bounceSnd=g=>{if(!ac||g.hitV<1)return;const d=Math.hypot(g.x-me.x,g.z-me.z),k=Math.min(1,g.hitV/9)/(1+d/7);if(k<.02)return;hsFx(g.type=='mo'?'bmo':g.type=='sm'?Math.random()<.5?'bsm':'bsm2':g.type=='he'?'bhe':'bfl',k*1.25,{x:g.x,z:g.z,clear:.4+k*.6,rate:(g.metal?1.12:1)*(.93+Math.random()*.14),wet:.1})};
nadeStep=dt=>{aimN=0;
 for(let i=thrQ.length-1;i>=0;i--){const q=thrQ[i];if(q.e.dead||phase=='over'){thrQ.splice(i,1);q.e.thr=null;continue}if((q.t-=dt)<=0){thrQ.splice(i,1);q.e.thr=null;flying.push(q.g);if(onRoom()){const g=q.g,bk=Object.keys(others).find(k=>others[k]==q.e);send({t:'nade',type:g.type,x:g.x,y:g.y,z:g.z,vx:g.vx,vy:g.vy,vz:g.vz,t0:0,gw:g.gw,team:q.e.team,bk})}}}
 if(flying.length){const g0=flying.filter(g=>!g.rest);if(g0.length){const a=[1e9,1e9,-1e9,-1e9];for(const g of g0){a[0]=Math.min(a[0],g.x);a[1]=Math.min(a[1],g.z);a[2]=Math.max(a[2],g.x);a[3]=Math.max(a[3],g.z)}const k=mapNo+','+B.length+','+a.map(v=>Math.round(v/6)).join();if(k!=nadeLk){nadeLk=k;nadeL=solids(a[0]-8,a[1]-8,a[2]+8,a[3]+8)}}}
 for(let i=flying.length-1;i>=0;i--){const g=flying[i];
  if(g.spent>0){if((g.spent-=dt)<=0)flying.splice(i,1);continue}
  g.acc=(g.acc||0)+dt;let gone=false;
  while(g.acc>=NH&&!gone){g.acc-=NH;g.t+=NH;const h=nadeTick(g,nadeL||[]);
   if(!g.rest){g.ra+=g.sa*NH;g.rc+=g.sc*NH}else if(!g.lay){g.lay=1;g.ra=0;g.rc=Math.PI/2}
   if(h){g.sa=g.sa*-.6+(Math.random()-.5)*6;g.sc=g.sc*.6+(Math.random()-.5)*6;bounceSnd(g)}
   gone=nadeEnd(g,h)}
  if(gone)flying.splice(i,1)}
 stepFires(dt);for(let i=smokes.length-1;i>=0;i--){const s=smokes[i];s.age+=dt;if((s.t-=dt)<=0)smokes.splice(i,1)}};
// what it does when its time has come. true: it is gone
function nadeEnd(g,h){const fuse=NADES[g.type]?NADES[g.type][1]:1.6,o=[g.x,g.y+.15,g.z];
 if(g.y<-60||g.t>12&&!g.pop)return true;
 if(g.type=='mo'){if(h!=2&&g.t<fuse)return false;const f=floorAt(g.x,g.z,g.y+.3);if(g.y-f<3.4)ignite(g.x,g.y,g.z,g);hsAt('smash',.9,g.x,g.z,9);return true}
 if(g.type=='sm'){if(!g.rest||g.t<fuse)return false;popSmoke(g.x,g.y,g.z,g.tm);g.spent=17.5;return false}
 if(g.type=='de')return decoyStep(g,fuse);
 if(g.t<fuse)return false;
 if(g.type=='fl'){flashAt(o,match&&!dm?g.tm:null,g.by&&g.by!=me?g.by:null,g);return true}
 boomSnd(o);for(let k=0;k<14;k++)tracers.push([o,[g.x+Math.random()*6-3,g.y+Math.random()*3,g.z+Math.random()*6-3],.15]);for(let k=0;k<24;k++)puffs.push({p:[...o],v:[Math.random()*10-5,Math.random()*6,Math.random()*10-5],t:.7});
 {const d=Math.hypot(o[0]-me.x,o[2]-me.z);if(d<14&&!me.dead)shake=Math.min(1,shake+.8*(1-d/14))}
 window.hsBoom={o:[...o],t:performance.now()};hsNadeBoom(g,o);return true}
// a decoy lies there and fires your gun's sound in bursts for 15 s; whoever hears it believes it
function decoyStep(g,fuse){if(!g.rest||g.t<fuse)return false;if(!g.pop){g.pop=15;g.nx=.1;g.fooled=new Map()}
 g.pop-=NH;if(g.pop<=0){boomSnd([g.x,g.y,g.z],1);HS3.effects().muzzle([g.x,g.y+.1,g.z],[0,1,0],1.4);if(!g.remote)for(const p of everyone()){const l=Math.hypot(p.x-g.x,p.z-g.z);if(l<2&&Math.abs(bodyY(p)-g.y)<1.5)nadeHurt(p,5*(1-l/2),g.by,'he')}return true}
 if((g.nx-=NH)<=0){const w=g.gw??6,au=W[w]&&W[w][6];g.bl=g.bl>0?g.bl-1:(au?2+Math.random()*5|0:Math.random()*2|0);g.nx=g.bl>0?Math.max(.08,W[w][2]):.5+Math.random()*1.9;const d=Math.hypot(g.x-me.x,g.z-me.z);shotSound(w,.5/(1+d/8),g.x,g.z);HS3.effects().muzzle([g.x,g.y+.12,g.z],[Math.random()-.5,.6,Math.random()-.5],.5);g.ra=(Math.random()-.5)*.3;g.dot=performance.now();
  if(!g.remote||hsRoomHost)for(const e of Object.values(others)){if(!e.bot||e.dead||e.vis||e.mem||match&&!dm&&e.team==g.tm||Math.hypot(e.x-g.x,e.z-g.z)>46)continue;const n=g.fooled.get(e)||0;if(n>1||Math.random()>.3)continue;g.fooled.set(e,n+1);e.mem={x:g.x,z:g.z,ref:null,heard:1,wait:.3+Math.random()*.5};e.memT=5}}
 return false}

// ---------- bots: they carry what they can pay for, work out a throw that really gets there, and throw it ----------
const thrQ=[];let aimN=0;/* at most one throw is worked out per tick: it is the dearest thing a bot does */let exU={r:0,sm:0,fl:0};
function botAim(e,to,type){const y0=bodyY(e)+1.55,ex=e.x,ez=e.z,dx=to[0]-ex,dz=to[2]-ez,D=Math.hypot(dx,dz),yaw=Math.atan2(-dx,-dz),tol=type=='fl'?4.5:type=='he'?3:2.4,L=solids(Math.min(ex,to[0])-5,Math.min(ez,to[2])-5,Math.max(ex,to[0])+5,Math.max(ez,to[2])+5);let best=null;
 for(const s of D<9?[.5,0,1]:[1,.5])for(const k of type=='mo'?[1,.93]:[.92,.78,1,.62])for(const up of[0,1]){const v=NV*(.3+.7*s),d=D*k-.4,h=to[1]+NR-y0+(1-s)*.3,A=v**4-NG*(NG*d*d+2*h*v*v);if(A<0||d<1)continue;const a=Math.atan((v*v+(up?1:-1)*Math.sqrt(A))/(NG*d));if(a>1.3)continue;
   const c=Math.cos(a),g={type,x:ex-Math.sin(yaw)*.4,y:y0-(1-s)*.3+Math.sin(a)*.4*0,z:ez-Math.cos(yaw)*.4,vx:-Math.sin(yaw)*c*v,vy:Math.sin(a)*v,vz:-Math.cos(yaw)*c*v,t:0,ra:0,rb:yaw,rc:0,sa:8,sc:3};
   const r=nadeSim(g,null,L,to);if(!r)continue;const m=Math.hypot(r.x-to[0],r.z-to[2])+Math.abs(r.y-to[1])*.5;if(m<(best?best.m:tol)){best={g,m,yaw};if(m<tol*.45)return best}}
 return best}
function botThrow(e,to,type){if(e.thr||e.dead||thrQ.length>2||aimN)return false;aimN=1;const a=botAim(e,to,type);if(!a)return false;Object.assign(a.g,{by:e,tm:e.team,gw:e.gun});e.thr={yaw:a.yaw,t:0};e.thrT=performance.now();e.thrK=type;e.t=Math.max(e.t,1);thrQ.push({e,g:a.g,t:.42});return true}
// called by the bot's brain when it knows where somebody is but can't see them
window.hsBotNade=(e,m)=>{const u=e.util;if(!u||(e.nadeCd||0)>performance.now())return false;const d=Math.hypot(m.x-e.x,m.z-e.z),l=[];if(u.fl&&d>9)l.push('fl','fl');if(u.he)l.push('he','he');if(u.mo&&d<26)l.push('mo');if(!l.length)return false;e.nadeCd=performance.now()+2500+Math.random()*5000;
 const mates=everyone().some(p=>p!=e&&!p.dead&&p.team==e.team&&!dm&&Math.hypot(p.x-m.x,p.z-m.z)<5),k=l[Math.random()*l.length|0];if(mates&&k!='fl')return false;
 if(!botThrow(e,[m.x,Math.max(0,floorAt(m.x,m.z,e.y)),m.z],k))return false;u[k]--;if(e.team==me.team&&!me.dead&&Math.random()<.5)say(e.name+': '+{he:'throwing a grenade!',fl:'flashbang out!',mo:'fire coming in!'}[k]);return true};
const botUtil=e=>{const m=e.money??800,rich=round>1&&(e.ar>0||e.gun>5),r=Math.random;e.util=dm?{he:r()<.25?1:0,fl:0,mo:0,sm:0}:rich?{he:r()<.45?1:0,fl:r()<.6?1:0,mo:r()<.35?1:0,sm:1}:{he:0,fl:round==1&&r()<.25?1:0,mo:0,sm:round==1?r()<.3?1:0:m>1500?1:0};e.thr=null;e.burn=0};
newRound=(f=>()=>{thrQ.length=0;heldN=null;f();fires.length=0;for(const e of Object.values(others))if(e.bot)botUtil(e)})(newRound);
think=(f=>(e,dt)=>{
 if(e.thr){/* eyes on the throw, feet nearly still */const d=Math.atan2(Math.sin(e.thr.yaw-e.yaw),Math.cos(e.thr.yaw-e.yaw));e.yaw+=Math.max(-9*dt,Math.min(9*dt,d));e.old=e.hp;return}
 // standing in fire: get out of it first
 const y=fires.length?bodyY(e):0;if(fires.length&&inFire(e.x,e.z,y)){const F=fires.reduce((a,q)=>!a||Math.hypot(e.x-q.x,e.z-q.z)<Math.hypot(e.x-a.x,e.z-a.z)?q:a,null);if(!e.esc||(e.escT-=dt)<0){e.escT=.5;let b=null,bd=1e9;for(let k=0;k<12;k++){const a=k*.5236,x=e.x+Math.sin(a)*3,z=e.z+Math.cos(a)*3;if(hits(x,y+.05,z)||inFire(x,z,y))continue;const w=wallDist([e.x,y+.9,e.z],[Math.sin(a),0,Math.cos(a)],3);if(w<2.9)continue;const s=-Math.hypot(x-F.x,z-F.z);if(s<bd){bd=s;b=[Math.sin(a),Math.cos(a)]}}e.esc=b||[e.x-F.x,e.z-F.z]}walk(e,e.esc[0],e.esc[1],5.4,dt);if(e.vis&&!e.vis.dead){/* still fights on the way out */const v=e.vis,w=Math.atan2(e.x-v.x,e.z-v.z);e.yaw+=Math.atan2(Math.sin(w-e.yaw),Math.cos(w-e.yaw))*Math.min(1,dt*8)}else e.yaw=Math.atan2(-e.esc[0],-e.esc[1]);return}
 e.esc=null;f(e,dt);if(e.blind>0)return;
 if(!match||dm||phase!='live'||!e.util||e.vis)return;
 // the execute: smokes on the way the defenders come from, a flash over the site, and only then in
 if(e.team=='T'&&execT&&!bomb.on&&bomb.carrier!=e&&(e.exT=(e.exT||0)-dt)<0){e.exT=.3;if(exU.r!=round)exU={r:round,sm:0,fl:0};if(e.exR!=round){e.exR=round;e.exN=6}
  const s=SITES[plan],d=Math.hypot(s[0]-e.x,s[1]-e.z);if(e.exN>0&&d<33&&d>6&&!aimN&&thrQ.length<3){e.exN--;const t=SPOT.CT[0],l=Math.hypot(t[0]-s[0],t[1]-s[1])||1,ux=(t[0]-s[0])/l,uz=(t[1]-s[1])/l,at=(f,a)=>{const x=s[0]+(ux*Math.cos(a)-uz*Math.sin(a))*f,z=s[1]+(uz*Math.cos(a)+ux*Math.sin(a))*f,y=floorAt(x,z,e.y+2);return[x,Math.max(0,y),z]};
   if(e.util.sm&&exU.sm<2){const sd=exU.sm?.7:0;const[f,a]=[[7,sd],[5,-sd],[9,sd*.6],[4,.9],[6,-.9],[8,-.5]][e.exN%6],q=at(f,a);if(!hits(q[0],q[1]+.05,q[2])&&botThrow(e,q,'sm')){e.util.sm--;e.exN=3;exU.sm++;if(me.team=='T')say(e.name+': smoke out!')}else if(e.exN==0&&e.util.fl)e.exN=2,e.util.sm=0}
   else if(e.util.fl&&exU.fl<2&&(exU.sm||e.exN<3)){if(botThrow(e,e.exN%2?at(1.5,0):at(5,.4),'fl')){e.util.fl--;exU.fl++;if(me.team=='T')say(e.name+': flash over '+plan+'!')}}
   else if(e.util.mo&&exU.fl&&botThrow(e,at(3.5,Math.random()*2-1),'mo'))e.util.mo--}}
 // the bomb is down and somebody is on it: fire or a grenade on the defuser
 if(e.team=='T'&&bomb.on&&(e.util.mo||e.util.he)&&(e.bdT=(e.bdT||0)-dt)<0){e.bdT=1;const p=alive('CT').find(nearBomb),d=Math.hypot(bomb.x-e.x,bomb.z-e.z);if(p&&d>6&&d<30&&Math.random()<.4*e.skill){const k=e.util.mo?'mo':'he';if(botThrow(e,[bomb.x,Math.max(0,floorAt(bomb.x,bomb.z,e.y)),bomb.z],k))e.util[k]--}}
 // CTs burn or smoke the way in when somebody called them there
 if(e.team=='CT'&&!bomb.on&&e.util.mo&&intel.CT&&intel.CT.t>4.5&&(e.rdT||0)<performance.now()){e.rdT=performance.now()+6000;const q=intel.CT,d=Math.hypot(q.x-e.x,q.z-e.z);if(d>9&&d<26&&Math.random()<.4&&botThrow(e,[q.x,Math.max(0,floorAt(q.x,q.z,e.y)),q.z],'mo'))e.util.mo--}})(think);

// ---------- the shop, the round's loadout ----------
SHOP.find(s=>s[0]=='Grenades')[1].push(['de','Decoy',50]);
buy=(f=>id=>{if(id!='de')return f(id);if(isMode('ar')&&dm||isMode('rt')&&match)return f(id);if(me.dead||dec||money<50||match&&!dm&&phase=='live'&&clock<95)return snd(120,.15,.2,'square');dec++;money-=50;hsFx('gear',1,{wet:.02})})(buy);
loadout=(f=>()=>{f();dec=0})(loadout);
