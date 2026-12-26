// ---------- feel: shells, barrel smoke, chickens that hear you, blood under bodies, time of day, bots with weight ----------
window.hsVmSide=1;
(()=>{
const pr=k=>{try{return localStorage.getItem(KEY(k))}catch(e){return null}},pw=(k,v)=>{try{localStorage.setItem(KEY(k),v)}catch(e){}};
// brass out of the right side, smoke off the barrel after a long spray, chickens run
let run=0,lastS=0,smokeT=0,lastA=-1;
const side=(r,u,f)=>{const s=Math.sin(me.yaw),c=Math.cos(me.yaw),p=Math.cos(me.pit),q=Math.sin(me.pit),ey=me.y+1.6-me.crouch*.45;return[me.x+c*r-s*p*f,ey+q*f+u,me.z-s*r-c*p*f]};
const SK=n=>/Shotgun|Double/.test(n)?2:/AWP|Scout|Auto Sniper/.test(n)?3:/Glock|USP|Deagle|Tec|MP5|MAC|P90|Revolver/.test(n)?1:0;
const eject=()=>{const s=Math.sin(me.yaw),c=Math.cos(me.yaw),k=1.7+Math.random()*1.1,b=.5+Math.random()*.5;const q=!inScope()&&HS3.vmMuzzle();HS3.effects().shell(q&&q.e?q.e:side(scope?.05:.13*(hsVmSide??1),-.1,.42),[c*k*(hsVmSide<0?-1:1)+s*b+me.vx,1.7+Math.random()*.9,-s*k*(hsVmSide<0?-1:1)+c*b+me.vz],SK(W[me.w][0]));window.hsCase&&hsCase(SK(W[me.w][0]),me.x+c*.9,me.z-s*.9)};
shoot=(f=>()=>{const w=me.w,a=ammo[w];f();if(!(ammo[w]<a))return;const t=performance.now(),n=W[w][0];run=t-lastS<230?run+1:1;lastS=t;HS3.alive().scare([me.x,0,me.z],/^(USP|M4)$/.test(n)?9:34);
window.hsCycSnd&&hsCycSnd(); if(/Revolver|Double|Rocket|Plasma|Zeus/.test(n))return;if(/Shotgun|Scout|AWP/.test(n))setTimeout(()=>{if(started&&!me.dead&&me.w==w)eject()},n=='Shotgun'?330:520);else eject()})(shoot);
const FX={shotA:0};
// the bomb goes off: the ground shakes, and close to it everything turns white for a moment
window.hsC4Boom=()=>{const y=bomb.y||floorAt(bomb.x,bomb.z)||0;HS3.effects().c4([bomb.x,y>-50?y:0,bomb.z]);const d=Math.hypot(bomb.x-me.x,bomb.z-me.z);shake=Math.max(shake,Math.min(1,1.25-d/55));quakeT=Math.max(.2,1.5-d/60);let e=$('boomfx');if(!e){e=document.createElement('div');e.id='boomfx';document.body.append(e)}e.style.setProperty('--k',Math.max(.12,Math.min(1,1.25-d/38)).toFixed(2));e.className='';void e.offsetWidth;e.className='go';if(smokes.length)HS3.smokeBlast(smokes,[bomb.x,1,bomb.z])};let quakeT=0;
hsRender=(f=>function(dt,now){const fx=HS3.effects();if(quakeT>0){quakeT-=dt;shake=Math.max(shake,Math.min(1,quakeT*.8))}
 if(started&&!me.dead&&run>=7&&now-lastS>90){smokeT=1.3;run=0}
 if(smokeT>0&&!me.dead&&me.w&&hsMuzzle){smokeT-=dt;if(Math.random()<dt*30){const q=!scope&&HS3.vmMuzzle(),p=q?q.p:side(scope?0:.115*(hsVmSide??1),-.055,.95);fx.spawn({p:[...p],v:[(Math.random()-.5)*.1+me.vx*.5,.34+Math.random()*.2,(Math.random()-.5)*.1+me.vz*.5],g:-.16,s:.035,gs:.16,c:[.62,.62,.64],a:.3*Math.min(1,smokeT),t:1.1,T:1.1,k:40+(Math.random()*4|0),as:1.5,w:(Math.random()-.5)*1.2})}}
 for(const e of Object.values(others)){if(e.shotT&&e.shotT!==e._sb){e._sb=e.shotT;HS3.alive().scare([e.x,0,e.z],26)}
  const r=e.dead&&e.rag;if(r&&!r.pool&&r.sleep>.12){r.pool=1;const P=r.P,c=P.chest,y=floorAt(c.x,c.z,c.y+.2);if(c.y-y<.6){if(gore){const q=()=>[Math.random()-.5,0,Math.random()-.5];bloodFloor(c.x,c.z,c.y+.2,q(),1.5,6,9);bloodFloor(P.head.x,P.head.z,P.head.y+.2,q(),.85,6,6);bloodFloor(P.pelvis.x,P.pelvis.z,P.pelvis.y+.2,q(),1.1,7)}}}}
 return f.apply(this,arguments)})(hsRender);
// ---- time of day: your own choice in solo games, the host's in a room
const TN=['Day','Sunset','Night'];let own_=pr('hs_tod');own_=own_==null?0:+own_;let room=null;
const pick_=()=>room!=null?room:own_==3?(window.__tr??=Math.random()*3|0):own_;
window.hsTod=v=>{const a=HS3.time();room=v==null?null:v|0;HS3.setTime(pick_());return a!=HS3.time()};
HS3.setTime(pick_());
if(window.hsRoomUi)hsRoomUi=(f=>r=>{hsTod(r&&hsRoomJoined?r.tod|0:null);return f(r)})(hsRoomUi);
loadMap=(f=>function(n){if(own_==3&&room==null)window.__tr=Math.random()*3|0;HS3.setTime(pick_());return f.apply(this,arguments)})(loadMap);
const len=document.getElementById('mlen'),row=document.createElement('div');row.className='row';row.innerHTML='<label>TIME OF DAY</label><span id="todR">'+[...TN,'Random'].map((n,i)=>`<button class="chip" data-v="${i}">${n}</button>`).join('')+'</span>';
const mk=()=>row.querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.v==own_));
row.querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();own_=+b.dataset.v;pw('hs_tod',own_);window.__tr=Math.random()*3|0;mk();HS3.setTime(pick_());HS3.setMap(mapNo,theme,B,HALF)});mk();
len&&len.closest('.row').after(row);

// ---- bots with weight. their brain only says where to go; this gives them speed up, braking, sidesteps and crouching
boom=(f=>function(o){window.hsBoom={o:[...o],t:performance.now()};return f.apply(this,arguments)})(boom);
let cur=null,fd=0;
let base=walk;
walk=(f=>(e,dx,dz,sp,dt)=>{if(!Number.isFinite(dx+dz+sp))return false;if(!e.bot||!e.brain)return f(e,dx,dz,sp,dt);const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
 if(e!==cur){e.ps=[dx*1.5,dz*1.5];return true}// two of them in one spot drift apart
 if(dt>fd*1.6){e.dg={x:dx,z:dz,sp,t:dt};return true}// stuck: a real sidestep, not a hop
 e.ws=[dx*sp,dz*sp];return!e.blk})(walk);
const W0=(e,vx,vz,dt)=>{const s=Math.hypot(vx,vz);if(s<.03)return;const x=e.x,z=e.z;cur=null;base(e,vx,vz,s,dt);const mx=(e.x-x)/dt,mz=(e.z-z)/dt,got=Math.hypot(mx,mz);e.blk=got<s*.3?1:0;if(got<s*.8){e.bvx=mx;e.bvz=mz}};
const clearLow=(e,t)=>{const y=(e.y||0)+1.15,v=[t.x-e.x,(t.y||0)+1.1-y,t.z-e.z],l=Math.hypot(...v)||1;return wallDist([e.x,y,e.z],v.map(a=>a/l),l)>=l-.2};
think=(f=>(e,dt)=>{cur=e;fd=dt;e.ws=null;e.turned=0;e.held=0;const tg0=e.target;try{f(e,dt)}finally{cur=null}if(e.dead)return;
 if(!e.turned&&e.yv){e.yv*=Math.exp(-dt*12);e.yaw+=e.yv*dt}
 // crouching: to steady a spray, to hold a corner, to work on the bomb
 const tg=e.vis&&!e.vis.dead?e.vis:null;if(tg&&tg!==tg0)e.crS=Math.random()<.4&&e.gun>5?.3+Math.random()*.5:9;let cw=0;
 if(tg){const d=Math.hypot(tg.x-e.x,tg.z-e.z);if(e.seen>e.crS&&d>7&&e.rel<=0){if((e.clT=(e.clT||0)-dt)<0){e.clT=.3;e.clO=clearLow(e,tg)}cw=e.clO?1:0}else if(e.rel>0&&e.cover&&!e.ws)cw=1}
 else if(e.prog>0)cw=1;else if(e.held){if(e.hc===undefined||e.hcF!==e.hold){e.hcF=e.hold;e.hc=Math.random()<.35?1:0}cw=e.hc}
 e.crouch=e.crouch||0;e.crouch+=Math.max(-dt*5.5,Math.min(dt*6.5,cw-e.crouch));
 let[wx,wz]=e.ws||[0,0];if(e.dg){wx=e.dg.x*e.dg.sp;wz=e.dg.z*e.dg.sp;if((e.dg.t-=dt)<=0)e.dg=null}
 const k=1-.6*e.crouch;wx*=k;wz*=k;if(e.ps){wx+=e.ps[0];wz+=e.ps[1];e.ps=null}
 e.bvx=e.bvx||0;e.bvz=e.bvz||0;const ax=wx-e.bvx,az=wz-e.bvz,al=Math.hypot(ax,az),mx=((wx||wz)?27:36)*dt,q=al>mx?mx/al:1;e.bvx+=ax*q;e.bvz+=az*q;W0(e,e.bvx,e.bvz,dt)})(think);
resetBot=(f=>e=>{f(e);e.bvx=e.bvz=e.yv=0;e.crouch=0;e.dg=e.ps=null;e.hc=undefined;e.mvT=undefined})(resetBot);
// before the round starts they look around, shift about and duck like people do
botThink=(f=>dt=>{f(dt);if(match&&phase=='freeze'&&!dm)for(const e of Object.values(others)){if(!e.bot||e.dead)continue;if((e.fzT=(e.fzT||0)-dt)<0){e.fzT=.5+Math.random()*1.8;e.fzY=(e.fz0??=e.yaw)+(Math.random()-.5)*1.7;e.fzC=Math.random()<.22?1:0}const d=Math.atan2(Math.sin(e.fzY-e.yaw),Math.cos(e.fzY-e.yaw));e.yv=(e.yv||0)+(d*9-(e.yv||0))*Math.min(1,dt*9);e.yaw+=e.yv*dt;e.crouch=(e.crouch||0)+Math.max(-dt*6,Math.min(dt*6,e.fzC-(e.crouch||0)))}else for(const e of Object.values(others))e.fz0=undefined})(botThink);
})();

