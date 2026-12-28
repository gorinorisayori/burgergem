// ============ flashbangs after CS2: how bad it gets depends on where you look when it goes off, how far away it is and what stands in between ============
// how straight you look at it (cosine: up to 53, 72, 101 degrees, and with your back to it), and how long it lasts right next to it, in seconds
const FL_T=[[.6,4.87],[.31,3.4],[-.19,1.95],[-2,.95]],FL_R=75,FL_F=3;/* nothing is left of it at 75 m; the last 3 s it fades */
const flEye=p=>[p.x,(p==me?p.y||0:bodyY(p))+1.6-(p.crouch||0)*.45,p.z];
// 1: you see it go off. Behind a corner or just over a wall some of the light still gets round: up to half
function flashSeen(o,e){const see=q=>{const v=q.map((a,i)=>a-e[i]),l=Math.hypot(...v)||.01;return l<.3||wallDist(e,v.map(a=>a/l),l)>=l-.2};if(see(o))return 1;
 const x=o[0]-e[0],z=o[2]-e[2],l=Math.hypot(x,z)||1;let k=0;for(const[d,r]of[[[0,1,0],1.25],[[-z/l,.13,x/l],1.9],[[z/l,.13,-x/l],1.9]]){const m=Math.min(r,wallDist(o,d,r+.2)-.1);if(m>.25&&see(o.map((a,i)=>a+d[i]*m)))k+=1/6}return k}
// how many seconds somebody is flashed. away: they know it is coming and turn their back
function flashLen(p,o,away){const e=flEye(p),v=o.map((a,i)=>a-e[i]),l=Math.hypot(...v)||.01,far=1-l/FL_R;if(far<=0)return 0;const s=flashSeen(o,e);if(!s)return 0;const c=Math.cos(p.pit||0),y=p.yaw||0,d=away?-1:l<.3?1:(-Math.sin(y)*c*v[0]+Math.sin(p.pit||0)*v[1]-Math.cos(y)*c*v[2])/l;return FL_T.find(q=>d>=q[0])[1]*far*s}
// how white it is with so much of T left, 0..1: all white first, then the world comes back. With your back to it, it is a blink you can nearly look through
const flashA=(T,left)=>{if(!(T>0)||!(left>0))return 0;const F=Math.min(T-.08,FL_F);return left>=F?1:Math.pow(left/F,1.5)*(.55+.45*Math.min(1,T/FL_F))};
// after this long you can make people out again
const flashBlind=T=>Math.max(.08,T-FL_F)+Math.min(T,FL_F)*.45;
function flashAt(o,team,by,g){boomSnd(o,1);HS3.effects().pop(o);const who=g&&g.by||by||null,now=performance.now();
 for(let k=0;k<14;k++)puffs.push({p:[...o],v:[Math.random()*8-4,Math.random()*5,Math.random()*8-4],t:.25});
 for(const p of everyone()){if(p.dead||p==me&&!started)continue;const mate=!!who&&p!=who&&match&&!dm&&p.team==who.team;if(p.bot&&p==who)continue;
  const T=flashLen(p,o,p.bot&&mate);if(T<.3)continue;p.flBy=who;p.flT=Math.max(p.flT||0,now+flashBlind(T)*1000);
  if(p==me)flashMe(T,o);else{/* what you see through their eyes when you watch them */if(T>=(p.flD||0)-(now-(p.flS||0))/1000){p.flD=T;p.flS=now;p.flN=(p.flN|0)+1;if(typeof watching=='function'&&watching()&&specWho==p&&specEye)HS3.burn()}
   if(p.bot)flashBot(p,T)}
  if(who&&p!=who&&!mate&&T>1.1&&ownStats(who))stOf(who).ef++}}
function flashMe(T,o){/* a weak one never shortens a strong one */if(T>=flashT||flashA(flashMax,flashT)<.8){flashMax=flashT=Math.max(T,flashT);hsFlashN++;HS3.burn()}const l=o?Math.hypot(...flEye(me).map((a,i)=>a-o[i])):3;window.hsDeaf&&hsDeaf(Math.max(0,1-l/32))}
let hsFlashN=0;

// ---------- a bot that cannot see: whoever was in a fight sprays at where the other one stood, the rest back off with an unsteady hand ----------
function flashBot(e,T){const t=flashBlind(T),r=Math.random,tg=e.vis&&!e.vis.dead?e.vis:null;if(t<=(e.blind||0))return;e.blind=t;const b=e.fb={s:0,m:0,w:e.yaw};if(tg){b.p=tg;b.x=tg.x;b.z=tg.z;if(r()<.3+.15*Math.min(2,e.skill||1))b.s=.4+r()*.9}
 if(r()<.7){const a=(tg?Math.atan2(e.x-tg.x,e.z-tg.z):e.yaw)+(r()<.5?-1:1)*(.5+r()*.9);b.dx=Math.sin(a);b.dz=Math.cos(a);b.m=.4+r()*Math.min(1.6,t)}e.vis=e.target=null;e.seen=0}
window.hsBlind=(e,dt)=>{const b=e.fb;if(e.rel>0&&(e.rel-=dt)<=0)e.clip=30;e.t-=dt;if(!b)return;
 if(b.s>0&&b.p&&!b.p.dead&&e.clip>0&&!(e.rel>0)){b.s-=dt;turn(e,b.x,b.z,dt,4);if(e.t<=0){e.trk=b.p;e.seen=0;e.lgx=b.x-b.p.x+(Math.random()-.5)*2.2;e.lgz=b.z-b.p.z+(Math.random()-.5)*2.2;fire(e,b.p,Math.hypot(b.x-e.x,b.z-e.z),b.m>0)}}
 else{if(Math.random()<dt*2.5)b.w+=(Math.random()-.5)*1.1;turn(e,e.x-Math.sin(b.w)*5,e.z-Math.cos(b.w)*5,dt,2.2)}
 if(b.m>0){b.m-=dt;if(!walk(e,b.dx,b.dz,4,dt)){const q=b.dx;b.dx=-b.dz;b.dz=q}}};
// nobody throws one that would blind a team mate who is a person
botThrow=(f=>(e,to,type)=>{if(type=='fl'&&match&&!dm)for(const p of everyone())if(p!=e&&!p.bot&&!p.dead&&p.team==e.team&&flashLen(p,[to[0],to[1]+.5,to[2]])>1.6)return false;return f(e,to,type)})(botThrow);

// ---------- the white, under the numbers and the radar, and your own pictures in it ----------
{const d=document.createElement('div'),im=document.createElement('img');d.id='flashfx';im.id='flashimg';document.body.insertBefore(d,$('menu'));d.after(im);let lt=performance.now(),tT=0,seen='',pic='';
 window.hsFlashTest=()=>{tT=performance.now()+4200;pic='';seen=''};
 frame=(f=>now=>{const dt=Math.min(.05,(now-lt)/1000);lt=now;let a=0,T=0,left=0,id='';
  if(flashT>0&&(me.dead||!started))flashT=0;
  const w=!flashT&&typeof watching=='function'&&watching()&&specEye?specWho:null;
  if(flashT>0){if(!hsPaused())flashT-=dt;T=flashMax;left=flashT;id='m'+hsFlashN}else if(w&&w.flD){T=w.flD;left=T-(performance.now()-w.flS)/1000;id=w.name+w.flN}
  /* the old picture stays in your eyes and goes together with the white */V4.ghost=left>0?.72*Math.min(1,T/FL_F)*Math.min(1,left/Math.min(T,FL_F)*1.25):0;
  f(now);if(tT&&(performance.now()>tT||started&&!hsPaused()))tT=0;const test=tT>0;if(test){T=4.2;left=(tT-performance.now())/1000;id='t'}a=flashA(T,left);if(a&&id!=seen){seen=id;pic=T>2.4&&window.hsFlashPic&&hsFlashPic()||'';if(pic)im.src=pic}
  const v=a.toFixed(3),p=pic?Math.min(1,a*1.1).toFixed(3):'0.000';if(d.dataset.v!=v+test){d.dataset.v=v+test;d.style.opacity=v;d.classList.toggle('top',test);im.classList.toggle('top',test)}if(im.dataset.v!=p){im.dataset.v=p;im.style.opacity=p}})(frame)}
newRound=(f=>function(){flashT=0;return f.apply(this,arguments)})(newRound);startMatch=(f=>function(){flashT=0;return f.apply(this,arguments)})(startMatch);spawn=(f=>function(){flashT=0;return f.apply(this,arguments)})(spawn);
// a new life starts with good eyes
{const see=p=>{p.blind=p.flD=0;p.fb=null};newRound=(f=>()=>{for(const p of everyone())see(p);f()})(newRound);dmSpawn=(f=>p=>{see(p);f(p)})(dmSpawn)}
