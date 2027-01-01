// ============ more maps ============
MAPS.push(
 {title:'OLD TOWN',sand:[.55,.5,.45],wall:[.82,.55,.4],crate:[.55,.38,.2],shadow:[.3,.28,.25],sites:{A:[34,-26],B:[-35,-27]},palms:1,half:44,spots:{T:row(37),CT:row(-38)},
  boxes:[[-20,6,18,36,6],[18,12,20,24,7],[20,-18,16,16,5],[-16,-24,22,10,6],[0,-4,6,8,5],[-38,4,3,3,3],[-33,-9,3,7,3],[-40,-18,2.5,2.5,1.2],[-36,16,5,2,1.5],
   [37,2,14,2,4],[33,-12,2.5,2.5,2],[40,-24,3,3,1.2],[31,-31,5,2,1.5],[-30,-30,3,3,2],[-40,-25,2.5,2.5,1.2],[2,18,2.5,2.5,1.2],[-4,-14,3,3,1.2],[6,-30,2,6,3]],
  arches:[[0,10,17],[36,12,16]],roofs:[[-37,-2,14,8]]},
 {title:'BAZAAR',sand:[.8,.72,.58],wall:[.9,.84,.7],crate:[.5,.33,.2],shadow:[.45,.4,.32],sites:{A:[34,-28],B:[-35,-29]},palms:1,half:44,spots:{T:row(37),CT:row(-38)},
  boxes:[[-22,18,20,18,6],[-24,-12,16,22,6],[2,14,10,20,5],[24,20,18,14,7],[23,-10,18,20,6],[0,-18,12,8,5],[-38,6,12,2,4],[38,6,12,2,4],[-6,-4,4,2,1.5],[8,-4,2,6,3],
   [38,-20,3,3,2],[30,-33,2.5,2.5,1.2],[40,-34,2.5,2.5,1.2],[-30,-33,3,3,2],[-41,-22,2.5,2.5,1.2],[-8,28,2.5,2.5,1.2],[10,32,3,3,2],[-2,-31,6,1.5,1.5]],
  arches:[[-38,-2,12],[38,-4,12]],roofs:[[-8,2,10,8]]});
{const row2=document.querySelector('button[data-m]').parentNode;
 for(const n of[4,5]){const b=document.createElement('button');b.dataset.m=n;b.textContent=MAPS[n].title;row2.appendChild(b);
  b.addEventListener('click',e=>{e.stopPropagation();if(ws&&typeof hsRoomJoined!=='undefined'&&hsRoomJoined)return;loadMap(n);if(match)startMatch()})}}
// ============ more weapons ============
const FIRST_NEW=W.length;
W.push(['Revolver',74,.55,6,2.6,.006,0,1],['MAC-10',21,.055,32,2,.035,1,1],['LMG',31,.075,100,4.6,.03,1,1],['Auto Sniper',62,.27,20,3.2,.003,0,1],
 ['Minigun',17,.035,200,5.5,.045,1,1],['Plasma Rifle',34,.13,40,2.2,.002,1,1],['Double Barrel',15,.28,2,2.1,.11,0,12],['Rocket Launcher',0,1.1,4,3.5,.002,0,1]);
W.push(['SG 556',32,.09,30,2.5,.017,1,1],['G3A3',46,.13,20,2.8,.012,1,1],['Tec-9',33,.12,18,2.5,.012,0,1]);PRICE.push(900,1400,5200,5000,6500,3800,1600,5500,3000,5000,500);
const NEWG=[
 [[...pistol(SIL,.3,1),tube(-.05,.04,.045,.09,MET,.7),grip(WOOD)],-.31],
 [[pr_([[-.2,-.005],[.1,-.005],[.1,.085],[-.2,.085]],.058,MET,.35),tube(-.27,.045,.014,.15,BLK),grip(BLK),pr_([[-.005,-.1],[.04,-.1],[.07,-.27],[.025,-.27]],.034,BLK),...guard(),tube(.2,.06,.008,.2,SIL),bx(0,.04,.3,.04,.09,.02,BLK)],-.36],
 [[pr_([[-.3,-.02],[.1,-.02],[.1,.09],[-.3,.09]],.085,OLIVE),bx(-.075,-.09,-.15,.1,.14,.16,OLIVE),tube(-.55,.045,.022,.5,MET),tube(-.42,.045,.036,.24,BLK),tube(-.82,.045,.03,.06,BLK),grip(BLK),...guard(),
   pr_([[.1,.07],[.36,.06],[.36,-.09],[.1,0]],.06,BLK),bx(0,.13,-.14,.02,.02,.22,BLK),tube(-.6,-.04,.008,.28,SIL),bx(.045,.02,-.15,.012,.03,.1,[.8,.65,.2],0,.8)],-.87],
 [[pr_([[-.34,-.015],[.09,-.015],[.09,.065],[-.34,.06]],.065,[.18,.19,.2]),tube(-.58,.04,.018,.5,MET),tube(-.84,.04,.028,.08,BLK),grip(BLK),...guard(),...curve(-.18,BLK,.16),
   pr_([[.09,.06],[.35,.06],[.35,-.11],[.28,-.11],[.09,-.015]],.055,TAN),...optic(-.08,.135,.26)],-.9],
 [[tube(.02,0,.085,.3,MET),...[0,1,2,3,4,5].map(i=>{const a=i*1.047;return[CYL,[Math.cos(a)*.05,Math.sin(a)*.05,-.4],[.032,.032,.6],SIL,.7,0]}),tube(-.34,0,.082,.04,BLK),tube(-.68,0,.082,.04,BLK),
   bx(0,.115,-.02,.04,.04,.2,BLK),grip(BLK),bx(-.1,-.08,.05,.1,.14,.18,OLIVE)],-.74],
 [[pr_([[-.36,-.01],[.12,-.01],[.16,.06],[.08,.1],[-.24,.1],[-.36,.05]],.07,[.85,.87,.92],.6),tube(-.46,.035,.022,.22,BLK),...[0,1,2,3].map(i=>tube(-.4-i*.055,.035,.042,.018,[.2,.9,1],-1)),
   bx(.037,.04,-.1,.006,.025,.24,[.2,.9,1],0,-1),bx(-.037,.04,-.1,.006,.025,.24,[.2,.9,1],0,-1),grip(BLK),...guard(),pr_([[.12,.04],[.32,.02],[.32,-.08],[.12,-.01]],.05,[.3,.32,.38])],-.58],
 [[...[-.024,.024].map(x=>[CYL,[x,.05,-.42],[.044,.044,.52],MET,.6,0]),pr_([[-.16,-.008],[.08,-.008],[.06,.075],[-.16,.075]],.085,SIL,.5),pr_([[-.38,-.02],[-.17,-.02],[-.17,.025],[-.38,.025]],.08,WOOD),
   pr_([[.07,.05],[.36,.01],[.36,-.11],[.07,-.01]],.055,WOOD),grip(WOOD),...guard()],-.69],
 [[tube(-.2,.06,.075,.85,OLIVE,.25),tube(-.64,.06,.095,.07,BLK),tube(.25,.06,.095,.09,BLK),tube(-.66,.06,.055,.04,[.75,.2,.12],.3),grip(BLK),...guard(),bx(0,-.04,-.28,.04,.1,.05,BLK),...optic(-.1,.19,.12)],-.7],[[...MODELS[7].map(([m,q,sz,c,g,rx])=>[m,q,sz,Array.isArray(c)?[Math.min(1,c[0]*1.7+.05),Math.min(1,c[1]*1.5+.04),c[2]*1.1]:c,g,rx])],-.68],[MODELS[6].map(([m,q,sz,c,g,rx])=>[m,q,sz,Array.isArray(c)&&c[0]>.4&&c[1]<.3&&c[2]<.12?[.2,.25,.17]:c,g,rx]),-.76]];
NEWG.push([NEWG[1][0],-.24]);for(const[parts,muzzle]of NEWG)GUNS.push({parts,muzzle});for(const n in PSP){const wi=W.findIndex(w=>w[0]==n);if(wi>=0&&GUNS[wi])GUNS[wi].parts=PSP[n]}
const SIGHTY={Glock:.09,USP:.094,Deagle:.099,MP5:.125,AK:.104,'AK-47':.104,M4:.137,'SG 556':.122,G3A3:.104,Shotgun:.113,Revolver:.094,'Tec-9':.053,'MAC-10':.12,LMG:.152};
{const isights=(zr,zf,yb,ys,wd=.026,st='notch')=>{const hr=ys+.012-yb,hf=ys+.003-yb,W3=[1,1,1],o=[];
 if(st==='aperture'){const R=.016;o.push(bx(0,yb+.01,zr,.05,.02,.016,BLK),bx(-R-.004,ys,zr,.008,R*2+.008,.014,BLK),bx(R+.004,ys,zr,.008,R*2+.008,.014,BLK),bx(0,ys+R+.004,zr,R*2+.016,.008,.014,BLK),bx(0,ys-R-.004,zr,R*2+.016,.008,.014,BLK));
  o.push(bx(0,yb+hf/2,zf,.006,hf,.008,BLK),bx(-.016,yb+hf*.6,zf,.01,.012,.012,BLK),bx(.016,yb+hf*.6,zf,.01,.012,.012,BLK),bx(0,yb+.004,zf,.036,.008,.016,BLK))}
 else if(st==='vnotch'){o.push(bx(-wd/2-.002,yb+hr/2,zr,.009,hr,.012,BLK),bx(wd/2+.002,yb+hr/2,zr,.009,hr,.012,BLK),bx(-.007,ys-.004,zr,.006,.014,.012,BLK,.5),bx(.007,ys-.004,zr,.006,.014,.012,BLK,-.5),bx(0,yb+.005,zr,wd+.02,.01,.016,BLK));
  o.push(bx(0,yb+hf/2,zf,.006,hf,.008,BLK),bx(0,ys+.012,zf,.03,.006,.014,BLK),bx(-.014,yb+hf/2+.004,zf,.006,hf+.01,.012,BLK),bx(.014,yb+hf/2+.004,zf,.006,hf+.01,.012,BLK),bx(0,yb+.004,zf,.034,.008,.016,BLK))}
 else if(st==='ghost'){const R=.02;o.push(bx(-R-.004,ys,zr,.007,R*2,.012,BLK),bx(R+.004,ys,zr,.007,R*2,.012,BLK),bx(0,ys+R,zr,R*2+.014,.007,.012,BLK),bx(0,yb+.006,zr,.06,.012,.016,BLK));
  o.push(bx(0,yb+hf/2,zf,.005,hf,.006,BLK),bx(0,ys,zf,.011,.011,.011,[1,.9,.3],0,-1),bx(0,yb+.004,zf,.02,.008,.016,BLK))}
 else{o.push(bx(-wd/2-.005,yb+hr/2,zr,.009,hr,.012,BLK),bx(wd/2+.005,yb+hr/2,zr,.009,hr,.012,BLK),bx(0,yb+.005,zr,wd+.02,.01,.016,BLK),bx(0,yb+hf/2,zf,.006,hf,.008,BLK),bx(0,yb+.004,zf,.022,.008,.016,BLK));
  if(st==='threedot')o.push(bx(-wd/2-.005,ys+.004,zr-.007,.006,.006,.003,W3,0,-1),bx(wd/2+.005,ys+.004,zr-.007,.006,.006,.003,W3,0,-1),bx(0,ys-.004,zf-.005,.006,.006,.003,W3,0,-1))}
 o.push(bx(0,ys+.002,zf-.005,.0045,.0045,.003,[1,1,1],0,-1));return o};
 
const reddot=(z,yb,y)=>[bx(0,yb+.012,z,.042,.024,.085,BLK),bx(-.021,y,z-.03,.007,.05,.014,BLK),bx(.021,y,z-.03,.007,.05,.014,BLK),bx(0,y+.027,z-.03,.05,.008,.03,BLK),bx(0,y,z-.047,.004,.004,.003,[1,.05,.05],0,-1)];
 const names=W.map(w=>w[0]),ix=n=>names.indexOf(n),add=(n,...a)=>{const i=ix(n);if(i>=0&&!(window.PSM&&PSM.has(n))){if(['Glock','USP','Deagle','Revolver'].includes(n))GUNS[i].parts=GUNS[i].parts.filter(q=>!(q[1][1]>.078&&q[1][1]<.09&&q[2][1]<.02&&q[1][0]===0));GUNS[i].parts.push(...a)}};
 {const pi=ix('P90');if(pi>=0){GUNS[pi].parts=GUNS[pi].parts.filter(q=>!(q[1][0]===0&&Math.abs(q[1][1]-.17)<.001));const B=[.05,.05,.06];
  add('P90',bx(-.024,.175,.0,.006,.05,.012,B),bx(.024,.175,.0,.006,.05,.012,B),bx(0,.2,.0,.054,.006,.012,B),bx(0,.15,-.01,.054,.006,.012,B),bx(0,.16,-.19,.006,.034,.006,B),bx(0,.178,-.19,.003,.004,.003,[1,1,1],0,-1))}}
 add('Glock',...isights(.045,-.185,.068,.082,.026,'threedot'));add('USP',...isights(.045,-.2,.068,.082,.026,'usp'));add('Deagle',...isights(.045,-.262,.068,.082,.034,'ramp'));
 add('MP5',...isights(.02,-.46,.075,.125,.026,'drum'));add('AK-47',...isights(-.2,-.64,.088,.104,.03,'tangent'));add('SG 556',...isights(.0,-.48,.082,.122,.026,'aperture'));add('G3A3',...isights(-.2,-.64,.088,.104,.03,'tangent'));add('M4',...isights(.0,-.48,.082,.122,.026,'aperture'));add('Shotgun',...isights(-.1,-.71,.072,.092,.026,'ghost'));
 window.KARAM_I=GUNS.length;{const SK=[.82,.84,.88],DK=[.1,.1,.11],P=[];P.push(bx(0,-.005,.04,.028,.032,.11,DK),bx(0,-.005,-.02,.03,.038,.02,SK,0,.8));for(let i=0;i<9;i++){const t=i/8,a=t*1.35,z=-.03-.17*Math.sin(a),y=.012-.11*(1-Math.cos(a)),h=.036*(1-t*.82);P.push(bx(0,y,z,.007,h,.05,SK,-a*.8,.9))}for(let i=0;i<10;i++){const a=i/10*Math.PI*2;P.push(bx(0,-.03+Math.sin(a)*.042,.1+Math.cos(a)*.042,.012,.014,.016,SK,0,.9))}GUNS.push({parts:(window.PSP&&PSP.KARAMBIT)||P,muzzle:-.2})}add('Revolver',...isights(.045,-.28,.068,.082,.04,'trough'));add('MAC-10',...isights(.02,-.33,.085,.112,.022,'flip'));add('LMG',...isights(-.1,-.82,.09,.145,.034,'ladder')); }

gl.bufferData(34962,new Float32Array(V),35044);
const SCOPED=w=>['Scout','AWP','Auto Sniper'].includes(W[w][0]);
let page=0,lastW=1;
const KEYS=['1','2','3','4','5','6','7','8','9','0'];
function buy(i){const cost=i>=0?PRICE[i]:i==-1?650:300;if(money<cost||me.dead)return snd(120,.15,.2,'square');
 if(i>=0){if(own.has(i))return pick(i);own.add(i);money-=cost;ammo[i]=W[i][3];pick(i)}else if(i==-1){if(armor>=100)return;armor=100;money-=cost}else{if(nades>=2)return;nades++;money-=cost}snd(660,.1,.2,'triangle')}
const pageList=()=>page?W.map((w,i)=>i).slice(FIRST_NEW):W.map((w,i)=>i).slice(1,FIRST_NEW);
function buyKey(code){if(code=='KeyN')page^=1;else if(code=='KeyH')buy(-1);else if(code=='KeyG')buy(-2);else{const k=code=='Minus'?10:KEYS.indexOf(code.slice(5));if(code!='Minus'&&!code.startsWith('Digit'))return;const w=pageList()[k];if(w!==undefined)buy(w)}}
const buyText=()=>`BUY  page ${page+1}/2   (N next page, B closes)\n\n`+pageList().map((w,k)=>`[${KEYS[k]||'-'}] ${W[w][0].padEnd(16)} ${own.has(w)?'owned':'$'+PRICE[w]}`).join('\n')+'\n[H] Armor            $650\n[G] HE grenade       $300';
const pickPlain=pick;pick=i=>{if(own.has(i)&&i!=me.w)lastW=me.w;pickPlain(i)};
addEventListener('keydown',e=>{if(e.code=='KeyQ'&&!buying)pick(lastW)});
// rockets
const rockets=[];
function boom(o,radius,power){boomSnd(o);for(let k=0;k<16;k++)tracers.push([o,[o[0]+Math.random()*6-3,o[1]+Math.random()*4-1,o[2]+Math.random()*6-3],.14]);
 for(let k=0;k<30;k++)puffs.push({p:[...o],v:[Math.random()*10-5,Math.random()*7,Math.random()*10-5],t:.8})}
function splash(o,radius,power){boom(o,radius,power);for(const id in others){const e=others[id],v=[e.x-o[0],1-o[1],e.z-o[2]],l=Math.hypot(...v)||1;if(!e.dead&&e.team!=me.team&&l<radius&&wallDist(o,v.map(a=>a/l))>=l-.3)hurtEnemy(id,power*(1-l/radius*.6))}}
const shootPlain=shoot;shoot=()=>{if(W[me.w][0]!='Rocket Launcher')return shootPlain();
 if(cool>0||reload>0||me.dead)return;if(ammo[me.w]<=0)return startReload();ammo[me.w]--;cool=W[me.w][2];mouse=false;kick=1;flash=.08;shotSound(10,.8);
 const c=Math.cos(me.pit),eyeH=1.5-me.crouch*.55;rockets.push({p:[me.x,me.y+eyeH,me.z],d:[-Math.sin(me.yaw)*c,Math.sin(me.pit),-Math.cos(me.yaw)*c],t:4})};
function rocketStep(dt){for(let i=rockets.length-1;i>=0;i--){const r=rockets[i],step=30*dt;
 const foeHit=Object.values(others).some(e=>!e.dead&&e.team!=me.team&&Math.hypot(e.x-r.p[0],e.z-r.p[2])<.8&&r.p[1]<e.y+2);
 if(foeHit||wallDist(r.p,r.d)<=step+.1||(r.t-=dt)<0){const w=Math.min(step,Math.max(0,wallDist(r.p,r.d)-.2));if(!foeHit)r.p=r.p.map((v,j)=>v+r.d[j]*w);splash(r.p,7,140);rockets.splice(i,1);continue}
 r.p=r.p.map((v,j)=>v+r.d[j]*step);puffs.push({p:[...r.p],v:[0,.5,0],t:.3})}}
// ============ smarter bots ============
let LINKS=[];
let DN=[],DI={};const flat=(a,b,c,d,y)=>{if(!FL)return true;for(let k=1;k<=5;k++){const f=floorAt(a+(c-a)*k/5,b+(d-b)*k/5,y);if(Math.abs(f-y)>STEP*.9)return false;y=f}return Math.abs(y-floorAt(c,d))<STEP/* on a bridge above it is not the same place */},px=c=>c<N*N?mid(c%N):DN[c-N*N][0],pz=c=>c<N*N?mid(c/N|0):DN[c-N*N][1],nodeOf=(x,z,y)=>{const c=cell(z)*N+cell(x);return y!==undefined&&DI[c]!==undefined&&y>DN[DI[c]-N*N][2]-1.2?DI[c]:c};
const gridPlain=grid;grid=()=>{gridPlain();DN=[];DI={};LINKS=OPEN.map((_,c)=>[c%N?c-1:-1,c%N<N-1?c+1:-1,c-N,c+N].filter(n=>n>=0&&n<N*N&&!hits((mid(c%N)+mid(n%N))/2,0,(mid(c/N|0)+mid(n/N|0))/2)&&flat(mid(c%N),mid(c/N|0),mid(n%N),mid(n/N|0),floorAt(mid(c%N),mid(c/N|0)))));
 // bridges get their own points, joined to the ground where it is level with them
 if(FL){for(const[x0,z0,x1,z1,y]of FL.decks)for(let c=0;c<N*N;c++){const x=mid(c%N),z=mid(c/N|0);if(x>x0+.4&&x<x1-.4&&z>z0&&z<z1){DI[c]=N*N+DN.length;DN.push([x,z,y])}}
  for(const k in DI){const c=+k,a=DI[c],y=DN[a-N*N][2];OPEN[a]=true;LINKS[a]=[];for(const n of[c-1,c+1,c-N,c+N]){if(DI[n]!==undefined)LINKS[a].push(DI[n]);else if(OPEN[n]&&Math.abs(floorAt(mid(n%N),mid(n/N|0))-y)<STEP){LINKS[a].push(n);LINKS[n].push(a)}}}}};
path=(x,z,tx,tz)=>{let a=nodeOf(x,z,PY),near=null;
 // next to a drop the middle of your square can be on the other level: start from the closest square on yours
 if(FL&&a<N*N){const y=floorAt(x,z,PY),c0=a;if(!OPEN[a]||Math.abs(floorAt(mid(a%N),mid(a/N|0))-y)>STEP){let bd=9;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const c=c0+j*N+i;if(!OPEN[c]||Math.abs(floorAt(mid(c%N),mid(c/N|0))-y)>STEP)continue;const d=Math.hypot(mid(c%N)-x,mid(c/N|0)-z);if(d<bd){bd=d;a=c;near=[mid(c%N),mid(c/N|0)]}}}}
 let b=cell(tz)*N+cell(tx);const from=new Int32Array(N*N+DN.length).fill(-1),q=[b];from[b]=b;
 for(let h=0;h<q.length&&from[a]<0;h++){const c=q[h];for(const n of LINKS[c])if(from[n]<0&&(OPEN[n]||n==a)){from[n]=c;q.push(n)}}
 const out=[];if(from[a]>=0){if(near)out.push(near);for(let c=a;c!=b;){c=from[c];out.push([px(c),pz(c)])}}return out};
let intel={},execT=false,stage=null,stage2=null,planKey='';
function findSpot(e,center,radius,ok){let best=null,bd=1e9;
 for(let k=0;k<40;k++){const a=Math.random()*6.283,r=1.5+Math.random()*radius,x=center[0]+Math.cos(a)*r,z=center[1]+Math.sin(a)*r;
  if(Math.abs(x)>HALF-1||Math.abs(z)>HALF-1||!OPEN[cell(z)*N+cell(x)])continue;const d=Math.hypot(x-e.x,z-e.z);if(d<bd&&ok(x,z)){bd=d;best=[x,z]}}return best}
const coverFrom=(e,t)=>findSpot(e,[e.x,e.z],8,(x,z)=>!sees({x,z},t));
const hugsWall=(x,z)=>hits(x+1.6,0,z)||hits(x-1.6,0,z)||hits(x,0,z+1.6)||hits(x,0,z-1.6);
// a wrist, not a motor: speeds up, eases in, and goes a hair past now and then
const turn=(e,x,z,dt,rate)=>{const want=Math.atan2(e.x-x,e.z-z),d=Math.atan2(Math.sin(want-e.yaw),Math.cos(want-e.yaw)),r=rate*1.3,to=Math.max(-r,Math.min(r,d*11));e.yv=e.yv||0;e.yv+=Math.max(-r*14*dt,Math.min(r*14*dt,to-e.yv));e.yaw+=e.yv*dt;e.turned=1;return Math.abs(d)};
function travel(e,goal,speed,dt,look){PY=e.y;try{return travel2(e,goal,speed,dt,look)}finally{PY=undefined}}
function travel2(e,goal,speed,dt,look){
 const key=(goal[0]/3|0)+','+(goal[1]/3|0);
 if((e.re-=dt)<0||key!=e.key){e.re=1+Math.random()*.5;e.key=key;e.path=path(e.x,e.z,goal[0],goal[1])}
 while(e.path.length&&Math.hypot(e.path[0][0]-e.x,e.path[0][1]-e.z)<.7)e.path.shift();
 let pi=0;for(let k=Math.min(NC==1?9:5,e.path.length-1);k>=1;k--){if(clearSeg(e.x,e.z,e.path[k][0],e.path[k][1])){pi=k;break}}if(pi>0)e.path.splice(0,pi);const p=e.path[0]||goal;
 const dx=p[0]-e.x,dz=p[1]-e.z;if(Math.hypot(dx,dz)<.5)return true;
 walk(e,dx,dz,speed,dt);
 if(look)turn(e,look[0],look[1],dt,8);else turn(e,p[0],p[1],dt,6);
 e.stuckT+=dt;if(e.stuckT>.4){if(Math.hypot(e.x-e.sx,e.z-e.sz)<.35){e.stuckN=(e.stuckN||0)+1;const a=Math.atan2(dx,dz)+(e.stuckN%2?1.57:-1.57);walk(e,Math.sin(a),Math.cos(a),speed,.2+.05*Math.min(4,e.stuckN));e.re=0;if(e.stuckN>3){e.path=[];e.stuckN=0;walk(e,Math.random()-.5,Math.random()-.5,speed,.3)}}else e.stuckN=0;e.stuckT=0;e.sx=e.x;e.sz=e.z}
 if((e.stp-=dt)<0){e.stp=.34;const d=Math.hypot(me.x-e.x,me.z-e.z);if(speed>3&&d<18){const hear=.2/(1+d/5);botStep(e,hear)}}
 return false}
function resetBot(e){Object.assign(e,{brain:1,path:[],re:0,key:'',stuckT:0,sx:e.x,sz:e.z,stp:0,scan:Math.random()*.1,vis:null,target:null,seen:0,mem:null,memT:0,clip:30,rel:0,burst:0,t:.3,hold:null,cover:null,coverT:0,old:e.hp,prog:0,side:1,flip:0})}
function newPlan(){intel={};execT=false;stage=null;
 const p=path(SPOT.T[0][0],SPOT.T[0][1],...SITES[plan]);stage=p[Math.floor(p.length*.55)]||SITES[plan];
 {const alt=plan=='A'?'B':'A',p2=path(SPOT.T[0][0],SPOT.T[0][1],...SITES[alt]);stage2=p2[Math.floor(p2.length*.5)]||SITES[alt]}
 Object.values(others).forEach((e,i)=>{resetBot(e);e.job=i%2?'A':'B';e.slot=i})}
const roundPlain2=newRound;newRound=()=>{roundPlain2();newPlan();rockets.length=0};
function fire(e,tg,d,moving,wallMult=1){
 e.clip--;e.burst++;const awp=e.gun==10;e.t=awp?1.4:e.burst%(d>20?2:5)?.1:.25+Math.random()*.25;
 const targetY=tg.y+1-(tg==me?me.crouch*.4:0);
 tracers.push([[e.x,1.5,e.z],[tg.x+Math.random()*.8-.4,targetY+Math.random()*.8-.4,tg.z+Math.random()*.8-.4],.05]);shotSound(e.gun,.5/(1+Math.hypot(me.x-e.x,me.z-e.z)/8),e.x,e.z);
 let acc=Math.min(.8,(.3+e.seen*.35)*e.skill)-d/(awp?300:130)-(tg==me?Math.hypot(me.vx,me.vz)/35+(me.ground?0:.15)+me.crouch*.09:.05)-(moving?.15:0);
 if(Math.random()>Math.max(.05,acc))return;
 const head=Math.random()<.12*e.skill,n=(awp?100:(e.gun<4?16:e.gun<6?13:19)*(head?3:1))*wallMult;
 if(tg==me){hurtFrom=e;damage(n,e.gun|0,head);if(me.hp<=0){e.k++;die(e.name+(head?' (headshot)':''))}}
 else if(onlinePlay&&hsRoomJoined&&!tg.bot)window.hsBotHitHuman(e,tg,n,head);else{tg.hitFrom=[e.x,e.z];tg.hp-=n;if(tg.hp<=0){tg.dead=1e9;tg.d++;e.k++;killNotice(e.name,tg.name,e.gun||6,head)}}}
// how people aim, not how a computer does. skill runs from .6 (a weak Normal bot) to 2.7 (the best on Realistic)
const lineAt=(L,x)=>{let i=0;while(i<L.length-2&&x>L[i+1][0])i++;const[a,b]=L[i],[c,d]=L[i+1];return b+(d-b)*Math.max(0,Math.min(1,(x-a)/(c-a)))};
const quick=e=>{const s=e.skill||1;return s<1.3?s:1.3+(s-1.3)*.35},/* how far off the shots at you are */aimOff=e=>lineAt([[.6,3.1],[.95,2],[1.28,1.5],[1.6,1.25],[2,1.08],[2.7,.92]],e.skill||1);
// the eye follows where somebody was going: turn round quickly and the shots go where you would have been
function track(e,tg,dt){const vx=tg==me?me.vx:tg.bot?tg.bvx||0:dt>0?(tg.x-(tg.lx??tg.x))/dt:0,vz=tg==me?me.vz:tg.bot?tg.bvz||0:dt>0?(tg.z-(tg.lz??tg.z))/dt:0,k=1-Math.exp(-dt*4.4),L=lineAt([[.9,.05],[1.5,.13]],e.skill||1);if(e.trk!==tg){e.trk=tg;e.avx=vx*.35;e.avz=vz*.35}e.avx+=(vx-e.avx)*k;e.avz+=(vz-e.avz)*k;e.lgx=(e.avx-vx)*L;e.lgz=(e.avz-vz)*L}
function think(e,dt){
 const hurtNow=e.hp<e.old;e.old=e.hp;
 if((e.scan-=dt)<0||hurtNow){e.scan=.1;let best=75;e.vis=null;
  for(const p of everyone()){if(p==e||p.dead||p.team==e.team)continue;const dx=p.x-e.x,dz=p.z-e.z,d=Math.hypot(dx,dz);
   const infront=-Math.sin(e.yaw)*dx-Math.cos(e.yaw)*dz>d*.1,heard=d<(p==me&&Math.hypot(me.vx,me.vz)>(csReal()?4.3:5)&&me.crouch<.5?14:6)||p==me&&kick>.5&&d<(W[me.w][0]=='USP'||window.hsAtt&&hsAtt(me.w)&2?14:35);
   if(d<best&&(infront||p==e.target)&&sees(e,p)){best=d;e.vis=p}
   else if(heard&&(!e.mem||e.mem.heard)){const fresh=!e.mem;e.mem={x:p.x,z:p.z,ref:p,heard:1,wait:fresh?.25+Math.random()*.35:e.mem.wait};if(fresh)e.memT=3.6}}
  if(hurtNow&&!e.vis){const a=everyone().filter(p=>!p.dead&&p.team!=e.team).sort((a,b)=>Math.hypot(a.x-e.x,a.z-e.z)-Math.hypot(b.x-e.x,b.z-e.z))[0];if(a){e.mem={x:a.x,z:a.z,ref:a,heard:1,wait:.15+Math.random()*.2};e.memT=3.6}}}
 if(e.rel>0&&(e.rel-=dt)<=0)e.clip=30;
 if(e.clip<=0&&e.rel<=0)e.rel=2.2;
 e.t-=dt;
 const tg=e.vis&&!e.vis.dead?e.vis:null;
 if(tg){
  if(tg!=e.target){e.target=tg;e.seen=0;e.trk=null;e.react=(.2+Math.random()*.25)/Math.max(.5,quick(e));
   if(!intel[e.team]||intel[e.team].t<=0){const site=Math.hypot(tg.x-SITES.A[0],tg.z-SITES.A[1])<Math.hypot(tg.x-SITES.B[0],tg.z-SITES.B[1])?'A':'B';
    if(e.team==me.team)say(e.name+': contact near '+site);intel[e.team]={site,t:6,x:tg.x,z:tg.z}}}
  e.seen+=dt;track(e,tg,dt);e.mem={x:tg.x,z:tg.z,ref:tg};e.memT=4;e.prog=0;
  const d=Math.hypot(tg.x-e.x,tg.z-e.z),rc=e.react||0,off=turn(e,tg.x,tg.z,dt,e.seen<rc?0:5*quick(e)*Math.min(1,.35+(e.seen-rc)*2.5));
  if(e.rel>0||e.hp<40){if(!e.cover||(e.coverT-=dt)<0){e.cover=coverFrom(e,tg);e.coverT=1.5}
   if(e.cover){travel(e,e.cover,5,dt,[tg.x,tg.z]);if(e.rel<=0&&off<.3&&e.t<=0&&e.seen>rc+.25)fire(e,tg,d,true);return}}
  if((e.flip-=dt)<0){e.flip=.25+Math.random()*.45;e.side=Math.random()<.5?-1:1;e.still=Math.random()<.5}
  const moving=!e.still&&e.gun!=10&&!(e.t<.14&&e.seen>.3&&d>10);
  if(moving){const fx=(tg.x-e.x)/d,fz=(tg.z-e.z)/d,go=d>22?.7:d<6?-.7:0;if(!walk(e,-fz*e.side+fx*go,fx*e.side+fz*go,3.8,dt))e.side*=-1}
  if(e.rel<=0&&e.seen>rc+.22/quick(e)&&off<.2&&e.t<=0)fire(e,tg,d,moving);
  return}
 e.target=null;e.seen=0;e.cover=null;
 if(e.clip<12&&e.rel<=0)e.rel=2.2;
 if(dm)return dmRoam(e,dt);
 if(canAct(e)){e.prog+=dt;if(e.team=='CT')turn(e,bomb.x,bomb.z,dt,5);
  if(e.prog>(e.team=='T'?3.2:8)){e.prog=0;if(e.team=='T')plant(e);else endRound('CT',e.name+' defused the bomb')}return}
 e.prog=0;
 const objectiveFirst=bomb.carrier==e||bomb.on&&e.team=='CT'||!bomb.on&&e.team=='T'&&!bomb.carrier&&e.slot%2==0;
 if(e.mem&&(e.memT-=dt)>0&&!objectiveFirst){const m=e.mem,d=Math.hypot(m.x-e.x,m.z-e.z);
  const pen=PEN[e.gun]||0;
  if(!m.heard&&pen>=1.4&&e.rel<=0&&e.t<=0&&e.memT>2.4&&d<28){
   const off=turn(e,m.x,m.z,dt,8);
   const dir=[(m.x-e.x)/(d||1),0,(m.z-e.z)/(d||1)];
   const tr=traceShot([e.x,feet(e)+1.4,e.z],dir,d+2,pen);
   const band=tr.bands.find(b=>d>=b.t0&&d<=b.t1);
   if(band&&band.mult<.99&&off<.25){
    const hitTarget={x:m.x,y:Math.max(0,floorAt(m.x,m.z,e.y)),z:m.z,hp:100};
    fire(e,hitTarget,d,false,band.mult);
    return;
   }
  }
  if(e.memT<3&&d>7&&d<30&&hsBotNade(e,m))return;
  if(m.heard&&m.wait>0){m.wait-=dt;return}
  if(e.memT>2.6){turn(e,m.x,m.z,dt,m.heard?4:7);return}
  if(d>2){travel(e,[m.x,m.z],e.hp<60?2.6:4.6,dt);return}}
 e.mem=null;if(e.ord&&hsOrder(e,dt))return;
 let goal,speed=5;
 if(bomb.on){
  if(e.team=='CT'){goal=[bomb.x,bomb.z];speed=5.4}
  else{if(!e.hold)e.hold=findSpot(e,[bomb.x,bomb.z],10,(x,z)=>hugsWall(x,z)&&sees({x,z},{x:bomb.x,y:0,z:bomb.z}))||[bomb.x+3,bomb.z];goal=e.hold}}
 else if(e.team=='T'){
  if(!bomb.carrier)goal=[bomb.x,bomb.z];
  else if(e.slot%2==1&&bomb.carrier!=e){const alt=plan=='A'?'B':'A';if(!execT)goal=[stage2[0]+Math.cos(e.slot*2.4)*2.5,stage2[1]+Math.sin(e.slot*2.4)*2.5];else{if(!e.hold||e.holdSite!=alt){e.holdSite=alt;e.hold=findSpot(e,SITES[alt],9,hugsWall)||SITES[alt]}goal=e.hold}}
  else if(bomb.carrier==me)goal=[me.x+Math.cos(e.slot*2.4)*5,me.z+Math.sin(e.slot*2.4)*5];
  else if(!execT){goal=[stage[0]+Math.cos(e.slot*2.4)*2.5,stage[1]+Math.sin(e.slot*2.4)*2.5]}
  else if(bomb.carrier==e)goal=SITES[plan];
  else{if(!e.hold)e.hold=findSpot(e,SITES[plan],9,hugsWall)||SITES[plan];goal=e.hold}}
 else{
  const info=intel.CT&&intel.CT.t>0&&e.slot%3==1?intel.CT:null;
  const site=info?info.site:e.job;
  if(!e.hold||e.holdSite!=site){e.holdSite=site;e.hold=findSpot(e,SITES[site],11,hugsWall)||SITES[site]}goal=e.hold}
 if(travel(e,goal,speed,dt)){
  if(!e.watch||e.watchFor!=goal){const to=e.team=='CT'?SPOT.T[0]:SPOT.CT[0],p=path(e.x,e.z,...to);e.watch=p[Math.min(NC==1?11:5,p.length-1)]||to;e.watchFor=goal}
  if((e.glT=(e.glT||0)-dt)<0){const far=Math.random()<.35,w=far?18:4;e.glT=far?.5+Math.random()*.9:1.2+Math.random()*2.4;e.gl=[(Math.random()-.5)*w,(Math.random()-.5)*w]}turn(e,e.watch[0]+e.gl[0],e.watch[1]+e.gl[1],dt,3.6);e.held=1;
  /* nobody holds one corner for a whole round */if((e.mvT=(e.mvT??6+Math.random()*9)-dt)<0){e.mvT=7+Math.random()*10;if(!(bomb.on&&e.team=='CT')&&bomb.carrier!=e)e.hold=null}}}
// what the real players on your team see shows on your radar too (bots do that in think)
function hsSpot(e,dt){if(e.team!=me.team||(e.scan=(e.scan||0)-dt)>0)return;e.scan=.15;for(const p of everyone()){if(p==me||p.dead||p.team==e.team)continue;const dx=p.x-e.x,dz=p.z-e.z,d=Math.hypot(dx,dz);if(d<75&&-Math.sin(e.yaw)*dx-Math.cos(e.yaw)*dz>d*.1&&sees(e,p))p.spotted=2}}
function botThink(dt){
 rocketStep(dt);
 if(!match)return;
 HS3.attempt('round',()=>matchStep(dt));if(banner>0&&(banner-=dt)<=0)$('banner').textContent='';
 if(phase!='live')return;
 for(const t in intel)intel[t].t-=dt;
 const ts=alive('T');if(!execT&&(clock<75||bomb.carrier==me||ts.filter(p=>Math.hypot(p.x-stage[0],p.z-stage[1])<8).length>=Math.ceil(ts.length*.6))){execT=true;if(me.team=='T')say('Team: going '+plan+'!')}
 for(const e of Object.values(others)){
  e.spotted=(e.spotted||0)-dt;if(e.dead)continue;/* a friend plays for themselves: this brain is only for bots, or the host would aim, shoot and plant for them */if(!e.bot){hsSpot(e,dt);continue}if(!e.brain)resetBot(e);
  HS3.attempt('bot',()=>think(e,dt),()=>resetBot(e));
  if(e.team==me.team&&e.vis&&e.vis!=me)e.vis.spotted=2;
  for(const o of Object.values(others)){if(o==e||o.dead)continue;const dx=e.x-o.x,dz=e.z-o.z,d=Math.hypot(dx,dz);if(d>0&&d<.9)walk(e,dx,dz,2,dt)}}}
const matchPlain=startMatch;startMatch=()=>{matchPlain();newPlan()};
function drawRockets(){for(const r of rockets){box(...r.p,.28,.28,.28,[1,.55,.15],0,BALL,-1);box(...r.p.map((v,j)=>v-r.d[j]*.3),.18,.18,.18,[1,.85,.3],0,BALL,-1)}}
// ============ maps inspired by rail yards and jungle ruins ============
MAPS.push(
 {title:'RAIL YARD',sand:[.46,.47,.5],wall:[.52,.3,.24],crate:[.5,.36,.2],shadow:[.2,.2,.23],sites:{A:[-34,-29],B:[34,-29]},palms:0,half:44,spots:{T:row(37),CT:row(-38)},
  boxes:[[-27,10,18,34,7],[27,10,18,34,7],[-24,-14,12,10,6],[24,-14,12,10,6],[0,-31,10,4,5],
   [0,-3,3.2,13,3.4,'tank'],[-7,22,3.2,12,3.4,'tank'],[7,24,3.2,10,3.4,'tank'],[0,-19,3.6,7,3.8,'loco'],[0,16,3.2,8,2.4,'flat'],
   [-38,-18,3,3,2],[-30,-37,2.6,2.6,1.2],[-40,-29,2.5,2.5,1.2],[38,-18,3,3,2],[30,-37,2.6,2.6,1.2],[40,-29,2.5,2.5,1.2],
   [-39,6,8,1.6,4],[39,6,8,1.6,4],[-13,-8,2,2,1.2],[13,-8,2,2,1.2],[-12,30,3,3,1.2],[12,32,3,3,2]],
  arches:[],roofs:[[0,2,34,10]],yard:1},
 {title:'RUINS',sand:[.38,.44,.3],wall:[.62,.6,.52],crate:[.55,.45,.3],shadow:[.14,.2,.12],sites:{A:[-33,-30],B:[35,-26]},palms:0,half:46,spots:{T:row(39),CT:row(-40)},
  boxes:[[-22,12,16,22,5],[22,16,18,22,6],[0,-6,12,12,5],[-24,-16,12,10,4],[26,-12,10,14,5],[-6,30,2,12,3],[8,-30,12,2,3],
   [-38,0,3,3,8,'tree'],[-12,-24,3,3,8,'tree'],[14,6,3,3,8,'tree'],[38,6,3,3,8,'tree'],[-4,14,3,3,8,'tree'],[30,-30,3,3,8,'tree'],[-40,24,3,3,8,'tree'],[12,34,3,3,8,'tree'],
   [-36,-24,3,3,1.4],[-30,-37,2.6,2.6,1.2],[-41,-31,2.6,2.6,2],[40,-20,3,3,1.4],[33,-36,2.6,2.6,1.2],[41,-31,2.6,2.6,2],[-14,-6,3,1.6,1.4],[14,-12,2,3,1.4]],
  arches:[[-3,-17,18],[0,24,16]],roofs:[]},
 {title:'KASBAH',sand:[.86,.66,.46],wall:[.92,.74,.54],crate:[.6,.42,.22],shadow:[.5,.36,.24],sites:{A:[0,-10],B:[0,10]},palms:0,half:54,custom:1,boxes:[],arches:[],roofs:[]});
{const row2=document.querySelector('button[data-m]').parentNode;
 for(const n of[6,7,8]){const b=document.createElement('button');b.dataset.m=n;b.textContent=MAPS[n].title;row2.appendChild(b);
  b.addEventListener('click',e=>{e.stopPropagation();if(ws&&typeof hsRoomJoined!=='undefined'&&hsRoomJoined)return;loadMap(n);if(match)startMatch()})}}
function drawProps(){
 B.forEach(b=>{const[x,z,w,d,h,kind]=b;if(!kind||!near(x,z,70))return;
  if(kind=='tank'){box(x,.45,z,w+.4,.5,d+.6,[.28,.26,.22],1);part([x,2,z],0,[0,0,0],[w*.98,w*.98,d*.94],[.74,.38,.22],1,CYL,0,.35);
   for(let k=-d/2+1;k<=d/2-.5;k+=2.4)part([x,2,z+k],0,[0,0,0],[w*1.03,w*1.03,.14],[.3,.2,.14],0,CYL);
   box(x,3.55,z,.5,.2,d*.6,[.25,.22,.2],1);box(x+w/2+.1,1.6,z,.1,2.2,.7,[.7,.6,.2],0)}
  else if(kind=='loco'){box(x,.5,z,w,.6,d,[.2,.2,.22],1);box(x,1.6,z,w*.95,1.6,d*.62,[.25,.5,.55],1,ROUND,.3);box(x,2.6,z+d*.2,w*.98,1.8,d*.34,[.28,.55,.6],1,ROUND,.3);
   box(x,3.6,z+d*.2,w*1.05,.2,d*.4,[.18,.2,.22],1);box(x+w/2,2.9,z+d*.2,.08,.8,1.1,[.1,.14,.18],0);box(x-w/2,2.9,z+d*.2,.08,.8,1.1,[.1,.14,.18],0);
   box(x,2.2,z-d*.5,w*.9,.9,.12,[.9,.8,.4],0,CUBE,-1);for(const s of[-1,1])box(x+s*w*.3,2.4,z-d*.5-.04,.4,.4,.08,[1,.9,.5],0,BALL,-1);
   part([x,3.3,z-d*.15],0,[0,0,0],[.5,.5,1.2],[.15,.15,.15],0,CYL,1.5708)}
  else if(kind=='flat'){box(x,.5,z,w,.5,d,[.35,.28,.2],3);part([x,1.5,z],0,[0,0,0],[1.5,1.5,1.6],[.6,.62,.66],1,CYL,1.5708,.4);box(x,.9,z,w*.8,.5,d*.7,[.62,.45,.2],3)}
  else if(kind=='tree'){
   part([x,h/2-.4,z],0,[0,0,0],[1.1,1.1,h],[.32,.24,.16],1,CYL,1.5708);part([x,.7,z],0,[0,0,0],[2.4,1.3,2.4],[.3,.23,.15],1,BALL);
   for(let k=0;k<7;k++){const a=k*2.4+x,r=1+k%3*.9,y=h-.5+k%3*.9;part([x+Math.cos(a)*r,y,z+Math.sin(a)*r],0,[0,0,0],[3.6-k*.2,2.4,3.6-k*.2],[.18+(k%3)*.05,.4+(k%2)*.07,.15],0,BALL,0,.1)}}});
 if(theme.title=='RUINS')for(const b of B){const[x,z,w,d,h,kind]=b;if(kind||h<3||w<8||!near(x,z,50))continue;
  for(let k=-w/2+1;k<w/2;k+=3.1)box(x+k,h-1.1,z+d/2+.06,1.1,2.2+k%2,.1,[.2,.42,.18],0,BALL);for(let k=-w/2+2;k<w/2;k+=4.3)box(x+k,h-1.4,z-d/2-.06,1.3,2.6,.1,[.22,.4,.17],0,BALL)}
 if(theme.yard)for(let k=-HALF+4;k<HALF;k+=9){if(!near(0,k,70))continue;box(0,8.5,k,HALF*2,.3,.4,[.22,.24,.26],1);box(0,6.6,k,.5,.3,.5,[1,.9,.6],0,BALL,-1)}}
{const dw=drawWorld;drawWorld=function(){dw();drawProps()}}
grid();bake();clutter();

