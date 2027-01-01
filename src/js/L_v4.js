// ============ v4: CS2-style movement, shooting, armour, economy, smokes and the bridge to the 3D engine ============
// Loaded after team/v12 and before cases/hub/net, so the network wrappers sit on top of everything here.
// name: damage, cycle, mag, reload, auto, pellets | armour ratio, falloff, reserve, kill reward, run speed, base spread, standing spread, moving spread, per-shot spread, recovery, recoil up, recoil side
const WX={Knife:[34,.5,Infinity,0,0,1,.85,1,0,1500,250,0,0,0,0,.3,0,0],
 Glock:[30,.15,20,2.2,0,1,.47,.85,120,300,240,.002,.0056,.013,.008,.28,.011,.004],USP:[35,.17,12,2.2,0,1,.505,.91,24,300,240,.0015,.0049,.0139,.0075,.3,.013,.003],
 Deagle:[53,.225,7,2.2,0,1,.932,.85,35,300,230,.002,.0042,.048,.035,.5,.045,.008],'Tec-9':[33,.12,18,2.57,0,1,.901,.79,90,300,240,.002,.0069,.0137,.0105,.33,.013,.006],Revolver:[86,.5,6,2.3,0,1,.932,.94,8,300,220,.0007,.0052,.035,.045,.6,.05,.006],
 MP5:[27,.08,30,2.6,1,1,.625,.75,120,600,235,.0006,.0073,.0285,.0025,.3,.0075,.0045],P90:[26,.07,50,3.4,1,1,.69,.86,100,300,230,.001,.0089,.0345,.0028,.35,.0066,.004],'MAC-10':[29,.075,30,2.6,1,1,.575,.8,100,600,240,.0006,.0101,.0262,.003,.3,.0088,.005],
 'AK-47':[36,.1,30,2.43,1,1,.775,.98,90,300,215,.0006,.0064,.175,.0078,.37,.0155,.0085],M4:[38,.1,20,3.1,1,1,.7,.94,80,300,225,.0005,.0064,.122,.007,.34,.0108,.0055],'SG 556':[30,.11,30,2.8,1,1,1,.98,90,300,210,.0005,.0051,.14,.0072,.4,.0145,.0075],G3A3:[46,.15,20,2.8,1,1,.8,.98,80,300,210,.0005,.005,.15,.011,.42,.019,.007],
 Shotgun:[26,.88,8,3,0,9,.5,.7,32,900,215,.04,.007,.018,.01,.5,.04,.01],Scout:[88,1.25,10,3.7,0,1,.85,.98,90,300,230,.0002,.003,.045,.03,.4,.035,.004],AWP:[115,1.455,5,3.7,0,1,.975,.99,30,100,200,.0002,.003,.176,.054,.45,.05,.005],'Auto Sniper':[80,.25,20,3.1,0,1,.825,.98,90,300,215,.0002,.0035,.14,.018,.45,.028,.006],
 Galil:[30,.09,35,3,1,1,.775,.98,90,300,215,.0006,.0066,.128,.0066,.35,.0118,.0056],
 LMG:[32,.08,100,5.7,1,1,.8,.97,200,300,195,.0015,.0078,.15,.0055,.6,.0115,.007]};
// every rifle carries two magazines more than in CS2
for(const n of['AK-47','M4','SG 556','Galil','G3A3','Scout','AWP','Auto Sniper'])WX[n][8]+=2*WX[n][2];
const WXD=[0,0,0,0,0,0,.7,.95,120,300,210,.002,.006,.06,.005,.4,.01,.006];
W.forEach(w=>{const x=WX[w[0]];if(x){w[1]=x[0];w[2]=x[1];w[3]=x[2];w[4]=x[3];w[5]=x[12];w[6]=x[4];w[7]=x[5]}});
{const P={Glock:200,USP:200,'Tec-9':500,Deagle:700,Revolver:600,MP5:1500,P90:2350,'AK-47':2700,M4:2900,Shotgun:1050,Scout:1700,AWP:4750,'MAC-10':1050,LMG:5200,'Auto Sniper':5000,'SG 556':3000,G3A3:2900};
 for(const n in P){const i=widx(n);PRICE[i]=P[n];for(const c of SHOP)for(const it of c[1])if(it[0]===i)it[2]=P[n]}SHOP[SHOP.length-1][1].push(['sm','Smoke Grenade',300])}
const wx=i=>WX[W[i]&&W[i][0]]||WXD,res=W.map((w,i)=>wx(i)[8]);
const refill=()=>W.forEach((w,i)=>{ammo[i]=w[3];res[i]=wx(i)[8]});refill();
// PHYS: 'cs2' follows Counter-Strike's own movement rules (1 unit = 2.54 cm), 'arc' is the old fast bunny-hop style. Online rooms always use cs2 so nobody is faster.
let PHYS='cs2',stam=0,spQ=0,spWas=false,tagT=0,throwT=9,throwK='he',rackOK=false;const csMove=()=>onlinePlay&&hsRoomJoined?!(hsRoom&&hsRoom.phys=='arc'):PHYS!='arc';
// the bhop and surf courses are built for holding SPACE and for big air strafes, so there the old hop rules stay (L_modes.js fills this in)
let hopCourse=()=>false;const csReal=()=>csMove()&&!hopCourse();
const HOPMAX=15;let hopAcc=0,hopYaw=null,hopT=9,smk=0,lossN=0,punch={x:0,y:0},eyeP={x:0,y:0},recI=0,firePen=0,lastShot=-9,shots=0,landT=0,swing=9,swingAlt=0,swingHeavy=0,drawT=0,rackT=9,bobP=0,cycT=9,walkKey=false,hudSpread=0,reloadEmpty=false,sideSwapped=false;
const smokes=[],rnd2=()=>Math.random()-.5;
EQI.sm=(()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='#ecb548';x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=3;x.fillRect(100,30,52,76);x.strokeRect(100,30,52,76);x.fillRect(112,16,28,14);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(100,58,52,16);return c.toDataURL()})();

// ---------- movement ----------
// CS2 physics: 250 units a second with the knife is 6.35 m/s, every other gun is slower by its own number
const runTop=()=>6.35*wx(me.w)[10]/250*(scope&&SCOPED(me.w)?.5:1);
const maxSpeed=()=>{const real=csReal(),w=wx(me.w)[10]/250*(me.w||real?1:1.18);if(csMove())return(real?6.35:7.3)*w*(1-me.crouch*.66)*(walkKey?.52:1)*(scope?(SCOPED(me.w)?.5:.72):1)*(1-tagT*.45);return 7.4*w*(me.team==='T'?1.06:1)*(1-me.crouch*.62)*(walkKey?.54:1)*(scope?(SCOPED(me.w)?.55:.72):1)};
move=function(dt){const wantC=!!(keys.ShiftLeft||keys.ShiftRight||keys.ControlLeft||keys.ControlRight),colH=()=>1.8-me.crouch*.45;walkKey=!!keys.KeyC&&!wantC;
 const c0=me.crouch;let c1=c0+Math.sign((wantC?1:0)-c0)*Math.min(Math.abs((wantC?1:0)-c0),dt*(csMove()?duckSp:8));
 // ducking in the air pulls the feet up, so crates need a crouch jump like in CS
 if(!me.ground){const dy=(c1-c0)*.45;if(c1>c0||!hits(me.x,me.y+dy,me.z,1.8-c1*.65))me.y=Math.max(standAt(me.x,me.z,me.y),me.y+dy);else c1=c0}
 if(c1<c0&&hits(me.x,me.y,me.z,1.8-c1*.65))c1=c0;me.crouch=c1;
 const f=(keys.KeyW?1:0)-(keys.KeyS?1:0),r=(keys.KeyD?1:0)-(keys.KeyA?1:0),s=Math.sin(me.yaw),c=Math.cos(me.yaw);let wx_=-s*f+c*r,wz=-c*f-s*r;const l=Math.hypot(wx_,wz)||1;wx_/=l;wz/=l;
 const CS=csMove(),real=csReal();if(keys.Space&&!spWas)spQ=real?.03:.09;else spQ=Math.max(0,spQ-dt);spWas=!!keys.Space;stam=Math.max(0,stam-60*dt);tagT=Math.max(0,tagT-dt*1.6);
 // bhop like the old game: hold SPACE to chain jumps without losing speed, and in the air A or D plus the mouse builds speed (W adds nothing).
 // exactly the old game's air strafe (wish speed 1, air accelerate 100), run in fixed 1/60 s steps so every jump feels the same at any frame rate
 // Time is banked and a full 1/60 s air tick runs whenever enough has built up (like Source's fixed tick); the view turn of the frame is spread over its ticks
 const strafe=()=>{const T=real?1/64:1/60,cap=real?.762:1,ac=real?12*maxSpeed():100,y1=me.yaw,y0=hopYaw==null?y1:hopYaw,dy=Math.atan2(Math.sin(y1-y0),Math.cos(y1-y0)),a0=hopAcc;hopAcc=Math.min(hopAcc+(dt>0?dt:0),.25);let k=0;while(hopAcc>=T){hopAcc-=T;k++;const y=y0+dy*Math.min(1,(k*T-a0)/dt),ss=Math.sin(y),cc=Math.cos(y);let ax=-ss*f+cc*r,az=-cc*f-ss*r;const L=Math.hypot(ax,az)||1;accel(ax/L,az/L,cap,ac,T)}};
 if(CS){
 // hold SPACE and you jump again as soon as you land, a press up to 30 ms early counts too. it leaves the ground at 1.1 times your running speed at most, and tired legs jump lower
 if(real){if(me.ground&&(spQ>0||keys.Space)){const sp=Math.hypot(me.vx,me.vz),q=Math.min(1,runTop()*1.1/(sp||1));me.vx*=q;me.vz*=q;spQ=0;me.vy=7.5*(1-stam/100);stam=Math.min(80,stam+24);me.ground=false;jumpSnd()}}
 else if(me.ground&&(spQ>0||keys.Space)){spQ=0;me.vy=7.5;stam=0;me.ground=false;jumpSnd()}
 if(me.ground){const sp=Math.hypot(me.vx,me.vz),k=sp>.01?Math.max(0,sp-Math.max(sp,2.03)*5.2*dt)/sp:0;me.vx*=k;me.vz*=k;if(f||r){const m=maxSpeed()*Math.pow(1-stam/100,2);/* CS2: every gun speeds up as fast as the knife, only the top speed differs */accel(wx_,wz,m,5.5*Math.max(real?6.35:7.3,m)*(wantC?.4:walkKey?.55:1),dt)}}
 else if(f||r)strafe()}
 else{
 // arcade: same bhop as the old game (hold SPACE, A or D with the mouse); only the running speed differs from CS2
 if(me.ground&&keys.Space){me.vy=7.3;me.ground=false;jumpSnd()}
 if(me.ground){const sp=Math.hypot(me.vx,me.vz),k=sp>.01?Math.max(0,sp-Math.max(sp,2)*5.2*dt)/sp:0;me.vx*=k;me.vz*=k;if(f||r){const m=maxSpeed();accel(wx_,wz,m,5.5*Math.max(m,2.4),dt)}}
 else if(f||r)strafe()}
 hopT=me.ground?hopT+dt:0;if(me.ground)hopAcc=0;hopYaw=me.yaw;
 const sp=Math.hypot(me.vx,me.vz);if(sp>30){me.vx*=30/sp;me.vz*=30/sp}
 me.vy-=10*dt;const H=colH();
 if(!hits(me.x+me.vx*dt,me.y,me.z,H))me.x+=me.vx*dt;else me.vx=0;if(!hits(me.x,me.y,me.z+me.vz*dt,H))me.z+=me.vz*dt;else me.vz=0;
 let ny=me.y+me.vy*dt;const was=me.ground;me.vy-=10*dt;me.ground=false;const land=()=>{if(!was&&me.vy<-14.5&&window.hsFall)hsFall(-me.vy);if(!was&&CS)stam=Math.min(80,stam+Math.min(real?80:15,-me.vy*2));if(!was&&real&&me.vy<-3)firePen=Math.max(firePen,offGround()*.5*Math.min(1.5,-me.vy/7.5));if(me.vy<-5&&!was){landT=Math.min(1,-me.vy/12);}me.vy=0;me.ground=true};
 const F=standAt(me.x,me.z,me.y);if(ny<=F||FL&&was&&me.vy<=0&&ny-F<.3){ny=F;land()}else if(hits(me.x,ny,me.z,H)){if(me.vy<0){let top=F;for(const b of B)if(Math.abs(me.x-b[0])<b[2]/2+.4&&Math.abs(me.z-b[1])<b[3]/2+.4&&b[4]<=me.y+.25)top=Math.max(top,b[4]);ny=top;land()}else{ny=me.y;me.vy=0}}
 me.y=ny};

// ---------- hitboxes after CS2: capsules that hang on the body you see ----------
// name, both ends standing, both ends crouched [right, up, ahead], radius, damage: for bodies nobody is drawing right now
const HB=[['head',[.02,1.52,.11],[.02,1.6,.12],[.08,1.06,.2],[.09,1.13,.23],.125,4],['chest',[0,1.13,.01],[.01,1.31,.05],[.04,.77,0],[.07,.9,.09],.2,1],['stomach',[-.02,.88,-.05],[0,1.04,-.01],[-.01,.58,-.19],[.02,.7,-.07],.18,1.25],
 ['arms',[-.15,1.3,.12],[-.08,1.2,.42],[-.1,.88,.15],[0,.84,.45],.075,1],['arms',[.18,1.3,0],[.1,1.2,.28],[.24,.88,.03],[.15,.8,.3],.075,1],
 ['legs',[-.1,.84,-.03],[-.18,.48,.28],[-.1,.56,-.16],[-.28,.47,.17],.1,.75],['legs',[-.18,.48,.28],[-.22,.08,.24],[-.28,.47,.17],[-.23,.08,.28],.08,.75],['legs',[.1,.84,-.06],[.27,.4,-.08],[.1,.56,-.2],[.43,.3,-.06],.1,.75],['legs',[.27,.4,-.08],[.22,.08,-.32],[.43,.3,-.06],[.24,.12,-.37],.08,.75]];
const CAPS=new WeakMap(),mix3=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
function capsOf(e){const now=performance.now(),o=CAPS.get(e);if(o&&now-o.t<4&&o.x===e.x&&o.z===e.z&&o.y===e.y)return o.c;const J=window.HS3&&HS3.jointsOf&&HS3.jointsOf(e),P=J&&J.P;let c;
 if(P&&Math.hypot(P.pelvis[0]-e.x,P.pelvis[2]-e.z)<.6&&Math.abs(P.pelvis[1]-(e.y||0)-.75)<.6){const h=1/(Math.hypot(P.head[0]-P.neck[0],P.head[1]-P.neck[1],P.head[2]-P.neck[2])||1),fx=-Math.sin(e.yaw||0)*.03,fz=-Math.cos(e.yaw||0)*.03,H=k=>{const p=mix3(P.neck,P.head,1+k*h);p[0]+=fx;p[2]+=fz;return p};
  c=[['head',H(-.055),H(.02),.125,4],['chest',mix3(P.pelvis,P.chest,.74),mix3(P.chest,P.neck,.5),.2,1],['stomach',P.pelvis,mix3(P.pelvis,P.chest,.5),.18,1.25]];
  for(const s of'LR')c.push(['arms',P['sh'+s],P['el'+s],.075,1],['arms',P['el'+s],mix3(P['el'+s],P['ha'+s],1.25),.065,1],['legs',P['hip'+s],P['kn'+s],.1,.75],['legs',P['kn'+s],mix3(P['kn'+s],P['ft'+s],1.08),.08,.75])}
 else{const k=Math.max(0,Math.min(1,e.crouch||0)),s=Math.sin(e.yaw||0),q=Math.cos(e.yaw||0),y=e.y||0,w=(a,b)=>{const p=mix3(a,b,k);return[e.x+q*p[0]-s*p[2],y+p[1],e.z-s*p[0]-q*p[2]]};c=HB.map(b=>[b[0],w(b[1],b[3]),w(b[2],b[4]),b[5],b[6]])}
 CAPS.set(e,{t:now,x:e.x,y:e.y,z:e.z,c});return c}
// where to aim to hit somebody's head or chest
const partAt=(e,head)=>{const c=capsOf(e)[head?0:1];return mix3(c[1],c[2],.5)};
// an arm in front of the face does not save you
function hitBody(o,d,e){const dx=e.x-o[0],dz=e.z-o[2],along=dx*d[0]+dz*d[2];if(along<-.6)return null;const h2=d[0]*d[0]+d[2]*d[2];if(h2>.2&&Math.abs(dx*d[2]-dz*d[0])/Math.sqrt(h2)>.95)return null;let hd=null,best=null;
 for(const[n,a,b,r,m]of capsOf(e)){const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[o[0]-a[0],o[1]-a[1],o[2]-a[2]],B_=d[0]*u[0]+d[1]*u[1]+d[2]*u[2],C=u[0]*u[0]+u[1]*u[1]+u[2]*u[2],D=d[0]*w[0]+d[1]*w[1]+d[2]*w[2],E=u[0]*w[0]+u[1]*w[1]+u[2]*w[2],den=C-B_*B_;
  const t=Math.max(0,Math.min(1,den>1e-6?(E-B_*D)/den:0)),q=[a[0]+u[0]*t-o[0],a[1]+u[1]*t-o[1],a[2]+u[2]*t-o[2]],k=q[0]*d[0]+q[1]*d[1]+q[2]*d[2],g=q[0]*q[0]+q[1]*q[1]+q[2]*q[2]-k*k;if(k<0||g>r*r)continue;const T=k-Math.sqrt(r*r-g);if(n=='head')hd={t:T,part:n,mult:m};else if(!best||T<best.t)best={t:T,part:n,mult:m}}
 return hd&&(!best||hd.t<best.t+(best.part=='arms'?.7:.12))?hd:best}
// damage after distance and armour
// a gun can keep its punch better on heads than on bodies
const HEADF={'Tec-9':.97},/* a head counts four times, for the M4 a bit less: it hurts bodies more than the old one did, but a helmet still stops the first shot */HEADK={M4:.869},falloff=(w,dist,part)=>Math.pow(part=='head'&&HEADF[W[w][0]]||wx(w)[7],dist/12.5)*(part=='head'&&HEADK[W[w][0]]||1);
const armourCut=(n,w,part,ar,helm)=>{if(!ar||part=='legs'||part=='head'&&!helm)return n;return n*wx(w)[6]};
damage=(db=>(n,w,head,legs)=>{window.hsHeadIn=!!head;if(w&&csMove())tagT=Math.min(1,tagT+.5);db(n)})(damage);

// ---------- shooting ----------
// in the air: worst on the way up and down, a bit calmer at the top. the Scout is the one gun that settles there
const offGround=()=>.05+wx(me.w)[13]*1.2,airStray=()=>{const v=Math.min(1,Math.abs(me.vy)/7.5);return offGround()*(W[me.w][0]=='Scout'?.1+.9*v:.6+.4*v)};
// how far off a bullet may go (radians). CS2 physics takes the table as it is: under a third of your running speed costs nothing, above it the shot is gone; C is the gentle way to move. aiming steadies the gun, not your legs
const aimSpread=()=>{const x=wx(me.w),sc=SCOPED(me.w),a=window.hsAtt?hsAtt(me.w):0,st=x[12]*(1-me.crouch*.28),cs=csMove(),mv=Math.max(0,Math.min(1,(Math.hypot(me.vx,me.vz)/(cs?runTop():maxSpeed()||6)-.34)/.61));
 if(cs)return(x[11]+st+firePen)*(scope?(sc?1:.45)*(a&1?.75:1):1)+x[13]*(walkKey?mv:Math.pow(mv,.25))*(a&4?.85:1)+(me.ground||!me.w?0:airStray())+(sc&&!scope?W[me.w][0]=='Scout'?.03:.06:0);
 let s=x[11]*.75+st*.3+x[13]*Math.pow(mv,.25)*(mv>0?Math.max(.35,mv):0)*(1-me.crouch*.3)*.17+firePen*.2;if(!me.ground)s+=.008+x[13]*.05;if(sc){if(!scope)s+=.035}else if(scope)s*=.45;if(a&1&&scope)s*=.75;if(a&4&&mv>0)s*=.85;return s};
// what is left when you stand still and wait: the lines of a scope are sharp then
const restSpread=()=>csMove()?wx(me.w)[11]+wx(me.w)[12]:.0012;
// the cone every bullet has even when nothing moves. pellets spread the same aimed or not
const coneOf=w=>wx(w)[11]*.75*(scope&&!SCOPED(w)&&W[w][7]<2?.45:1);
const KICK=1.35,HOLD=1.2; // how hard the few guns without a path of their own kick; how fast the kick fades while you keep shooting (per second)
// Where every bullet of a spray goes, in degrees from where you aim: bullet, left (minus) or right, up. The points in between are filled in softly.
// It is the same every time, so it can be learned: pull the mouse the other way. After the last point a gun goes back and forth over its last bullets.
const SPR={
 // pistols
 Glock:[0,0,0, 3,.25,2, 6,-.35,3.1, 10,.55,4, 14,-.6,4.4, 19,.5,4.7],
 USP:[0,0,0, 2,-.2,1.9, 4,-.5,3, 7,.35,4, 11,.7,4.6],
 'Tec-9':[0,0,0, 2,.4,2.2, 5,1.5,4.2, 9,.2,5.9, 13,-1.6,6.6, 17,-.4,7],
 Deagle:[0,0,0, 1,.5,3.7, 2,-.7,6.6, 3,.9,8.8, 4,-1.2,10.4, 6,1,12],
 // small and quick
 MP5:[0,0,0, 4,.3,1.9, 8,-.9,3.6, 13,1,4.5, 18,-1,4.7, 24,.8,4.8, 29,-.2,4.7],
 P90:[0,0,0, 5,.7,2, 11,1.2,3.6, 18,-.6,4.2, 25,-1.3,4.4, 33,.5,4.3, 41,1.3,4.4, 49,-.2,4.3],
 'MAC-10':[0,0,0, 4,-.8,2.2, 8,-1.8,4.1, 13,.6,5.6, 17,2.1,5, 22,.2,5.8, 26,-1.9,5.2, 29,-.9,5.6],
 // rifles. M4: straight up, a lean to the left, then over to the right
 M4:[0,0,0, 4,.15,3, 7,-.5,5.2, 10,-1.7,6.6, 13,-.4,7, 16,1.6,7.1, 19,1.2,7],
 Galil:[0,0,0, 4,-.6,3.5, 8,-1.9,6.2, 11,.4,7.2, 15,2.6,6.9, 20,.2,7.9, 25,-2.5,7.2, 30,-.4,8.3, 34,1.8,7.9],
 'AK-47':[0,0,0, 2,.15,2.1, 5,.5,6, 8,-1.6,9.2, 10,-2.8,10.3, 13,.9,10.7, 16,4.2,9.9, 19,3.6,10.8, 22,-1.4,11.1, 25,-3.7,9.9, 29,1.2,10.3],
 'SG 556':[0,0,0, 3,.8,2.9, 7,2.8,6.8, 10,3.7,8.5, 13,1.1,9.9, 16,-2.7,10.1, 19,-4,8.8, 23,-.6,9.2, 26,2.6,10.2, 29,3.5,9.1],
 G3A3:[0,0,0, 2,-.7,4.1, 4,-2,7.8, 6,.4,10.4, 8,2.7,11.7, 11,.8,13, 14,-3,12.1, 17,-.6,12.9, 19,2.3,12.2],
 'Auto Sniper':[0,0,0, 2,-.6,3.6, 5,.9,6, 9,-1.1,6.8, 14,1.2,7.1, 19,-.6,7.2],
 // heavy
 LMG:[0,0,0, 4,.6,2.9, 9,2.5,5.9, 13,0,7.2, 19,-3.1,6.8, 26,.8,8, 33,3.4,7.1, 41,-1,8.3, 49,-3.2,7.2, 58,.4,8.1],
 Minigun:[0,0,0, 8,-.5,2.2, 18,.9,3.4, 30,-1.1,3.8, 44,1,3.8, 60,-.8,3.8],'Plasma Rifle':[0,0,0, 4,-.4,2, 10,1,3.6, 20,-1.2,4, 30,1.1,4, 39,-.5,4]};
// slow guns settle between two shots: how far each one throws the gun, [right, up] in degrees, one after the other
const THROW={Revolver:[[-.8,4.4],[1.1,4.7],[-1.3,4.5],[.6,4.9]],Shotgun:[[.6,3.3],[-.9,3.5],[.3,3.7]],'Double Barrel':[[-1.1,5.2],[1.3,5.6]],Scout:[[-.5,3],[.4,3.2]],AWP:[[1,4.3],[-.8,4.6]]};
// one point for every bullet, in radians: [to the left, up]. m: arcade mode kicks a bit softer
const SPRP={},sprayAt=(n,k)=>{const L=SPRP[n]||(SPRP[n]=(Q=>{const o=[],m=Q.length/3-1;for(let q=0;q<m;q++){const g=(i,c)=>Q[Math.max(0,Math.min(m,i))*3+c],a=g(q,0),b=g(q+1,0);
   // a curve through the points that never swings out past them
   for(let i=a;i<b;i++){const t=(i-a)/(b-a),h=c=>{const y0=g(q,c),y1=g(q+1,c),d=y1-y0,sl=e=>{const l=e>0?(g(e,c)-g(e-1,c))/(g(e,0)-g(e-1,0)):null,r=e<m?(g(e+1,c)-g(e,c))/(g(e+1,0)-g(e,0)):null;return l==null?r:r==null?0:l*r<=0?0:2*l*r/(l+r)},w=b-a,t2=t*t,t3=t2*t;return y0*(2*t3-3*t2+1)+y1*(3*t2-2*t3)+sl(q)*w*(t3-2*t2+t)+sl(q+1)*w*(t3-t2)};o.push([-h(1)/57.2958,h(2)/57.2958])}}
  o.push([-Q[m*3+1]/57.2958,Q[m*3+2]/57.2958]);return o})(SPR[n]));if(k<L.length)return L[k];const z=Math.min(14,L.length-1),r=(k-L.length+1)%(2*z);return L[L.length-1-(r<=z?r:2*z-r)]};
// every shot also knocks the view up for a moment (degrees), and it drops back before the next one. it shows how hard a gun kicks, the bullets do not care. down a sight it has settled when the next bullet leaves
const JOLT={'AK-47':1.65,M4:1.4,'SG 556':1.5,G3A3:1.75,Galil:1.35,MP5:.95,'MAC-10':1.05,P90:.9,LMG:1.45,Minigun:.7,Glock:1,USP:1.3,'Tec-9':1.55,Deagle:2.65,Revolver:3,AWP:4.2,Scout:1.9,'Auto Sniper':1.75,Shotgun:4.4,'Double Barrel':5.2};
let jolt={x:0,y:0,t:9,c:.1};const joltBy=(w,side,next)=>{const J=(JOLT[W[w][0]]||1.2)*Math.PI/180,q=Math.max(-.6,Math.min(.6,side*.5));jolt.x+=J*Math.sqrt(1-q*q);jolt.y+=J*q;jolt.t=0;jolt.c=Math.max(.05,next)},
 /* also when this is the last picture before it, on a slow computer */joltK=(a,dt)=>{const q=1-a*(jolt.t+dt*1.5>=jolt.c?1:Math.min(1,jolt.t/(jolt.c*.6)));return q*(1-a*.45)};
const pattern=(w,i)=>{i=Math.max(0,Math.round(i)||0);const x=wx(w),n=W[w][0],cy=W[w][2];const f=THROW[n];if(f){const[a,b]=f[i%f.length];return[b/57.2958,-a/57.2958]}if(!SPR[n])return[x[16]*KICK,x[17]*(i<3?.1:Math.sin((i-3)*(.36+w%5*.035)+(w%2?0:3.14))*(i<9?.8:1.35))*KICK];
 // each kick is what it takes to get from this bullet's place to the next one's, with what fades until then on top
 const a=sprayAt(n,i),b=sprayAt(n,i+1),e=Math.exp(HOLD*Math.min(cy,.25)),m=csMove()?1:.8;return[(b[1]*e-a[1])*m,(b[0]*e-a[0])*m]};
// how hard a gun is to master, 1 to 4 stars: the spray, how much a miss costs, and how long you wait for the next shot
const HARD={Glock:1,USP:1,'Tec-9':2,Deagle:4,Revolver:3,'Zeus x27':2,MP5:1,P90:1,'MAC-10':2,Shotgun:1,M4:2,Galil:3,'AK-47':4,'SG 556':3,G3A3:4,Scout:3,AWP:4,'Auto Sniper':2,LMG:3},
 HARDT=['','Easy to pick up','Takes some practice','Hard to master','Very hard to master'];
function hitscan(shooter,eye,d,w,foes,range){const tr=traceShot(eye,d,range||170,PEN[w]||0);let best=tr.stopDist,hit=null;for(const[id,e]of foes){const h=hitBody(eye,d,e);if(h&&h.t<best){const band=tr.bands.find(b=>h.t>=b.t0&&h.t<=b.t1);if(band){best=h.t;hit={id,e,...h,wall:band.mult}}}}return{hit,end:eye.map((v,i)=>v+d[i]*best),bands:tr.bands,dist:best}}
// fire modes: V goes round them, the choice stays with the gun
const FM={},AUTOP=/^(USP|Tec-9)$/,MODES=i=>i==1?['semi','burst','auto']:W[i]&&(W[i][6]||AUTOP.test(W[i][0]))?['auto','burst','semi']:['semi'],fireMode=i=>FM[i]||MODES(i)[0];let brst=0,brstW=-1;
window.hsBurst=()=>{if(me.dead||reload>0||brstW!=me.w)brst=0;return brst>0};
const nextMode=()=>{const i=me.w,m=MODES(i);if(!i||me.dead||reload>0)return;if(m.length<2)return;FM[i]=m[(m.indexOf(fireMode(i))+1)%m.length];brst=0;mouse=false;window.hsFx&&hsFx(Math.random()<.5?'sw':'sw2',1,{wet:.02})};
shoot=(prev=>()=>{const w=W[me.w],x=wx(me.w),md=fireMode(me.w);if(w[0]=='Rocket Launcher')return prev();if(cool>0||me.dead)return;if(inspectT>0)inspectT=0;if(reload>0)return;if(match&&!dm&&phase=='freeze')return;if(ammo[me.w]<=0){if(mouse&&md!='auto')mouse=false;brst=0;if(res[me.w]>0)startReload();else{window.drySnd?drySnd():snd(1800,.03,.2,'square');cool=.25}return}
 if(me.w==0)return stab(false);
 ammo[me.w]--;if(md=='burst'){if(brst<=0||brstW!=me.w){brst=3;brstW=me.w}brst--}cool=Math.max(cool,-.03)+(md=='burst'?brst>0?Math.min(.06,w[2]):.38:md=='auto'&&me.w==1?.1:w[2]);kick=1;flash=.05;shots++;cycT=0;shotSound(me.w,.6,undefined,undefined,!!(window.hsAtt&&hsAtt(me.w)&2));if(md!='auto')mouse=false;
 const eye=[me.x,me.y+1.6-me.crouch*.45,me.z],foes=Object.entries(others).filter(([,e])=>!e.dead&&!(match&&e.team==me.team)),sp=aimSpread(),at=window.hsAtt?hsAtt(me.w):0,qt=!!(at&2),dmg={},a0=Math.random()*6.283,cone=coneOf(me.w),r0=(csMove()?Math.random():Math.sqrt(Math.random()))*Math.max(0,sp-cone);headHit=false;
 for(let p=0;p<w[7];p++){const a=Math.random()*6.283,r=Math.random()*cone,yaw=me.yaw+punch.y+Math.cos(a0)*r0+Math.cos(a)*r,pit=me.pit+punch.x+Math.sin(a0)*r0+Math.sin(a)*r,d=[-Math.sin(yaw)*Math.cos(pit),Math.sin(pit),-Math.cos(yaw)*Math.cos(pit)],h=hitscan(me,eye,d,me.w,foes);
  if(h.hit){const q=h.hit,n=w[1]*q.mult*q.wall*Math.pow(falloff(me.w,q.t,q.part),qt?1.3:1),o=dmg[q.id]||(dmg[q.id]={n:0,head:false,legs:true});o.n+=n;if(q.part=='head'){o.head=true;headHit=true}if(q.part!='legs')o.legs=false;o.f=(q.wall<1?FX.wb:0)|(smokes.length&&smoked(...eye,...h.end)?FX.sm:0)|(SCOPED(me.w)&&!scope?FX.ns:0)|(flashA(flashMax,flashT)>.5?FX.bl:0)|(me.ground?0:FX.air)}
  const mz=window.hsMuzzle?hsMuzzle():eye;tracers.push([mz,h.end,.05,h.hit?h.hit.part=='head'?h.hit.e.helm&&h.hit.e.ar>0?2:3:1:0,h.bands.filter(b=>b.exit&&b.t0<h.dist).map(b=>b.exit),me.w,qt||hush(me.w)?2:0]);send({t:'shot',a:mz,b:h.end,w:me.w,...(qt?{q:1}:{})})}
 for(const id in dmg){const o=dmg[id],e=others[id];$('x').classList.add('hit');setTimeout(()=>$('x').classList.remove('hit'),90);headHit=o.head;window.hsLegs=o.legs;shotFx=o.f;hurtEnemy(id,e.bot?armourCut(o.n,me.w,o.head?'head':o.legs?'legs':'chest',e.ar>0,e.helm):o.n);shotFx=0}
 const[u,s]=pattern(me.w,recI++).map(q=>q*(at&4?.85:1)*(qt?.94:1));punch.x+=u*(scope?.75:1)*(1-me.crouch*.15);punch.y+=s*(scope?.75:1);joltBy(me.w,s/(x[17]*KICK*1.6||1),cool);{const q=Math.min(firePen+x[14],x[14]*4+.02);firePen=csMove()?Math.max(firePen,q):q}lastShot=performance.now()/1000})(shoot);
// the knife sweeps a whole area like in CS2, nearest to the crosshair first, so somebody who crouches is not missed
const SWEEP=[0,-.17,.15,-.34,-.52].flatMap(p=>[0,-.14,.14,-.28,.28].map(a=>[a,p])).sort((x,y)=>Math.hypot(...x)-Math.hypot(...y));
function stab(heavy){let wall=0;const reach=heavy?1.5:2;swing=0;swingHeavy=heavy;swingAlt^=1;kick=.4;cool=heavy?1:.5;swingSnd();const eye=[me.x,me.y+1.6-me.crouch*.45,me.z],foes=Object.entries(others).filter(([,e])=>!e.dead&&!(match&&e.team==me.team));
 for(const[a,b]of SWEEP){const y=me.yaw+a,p=Math.max(-1.5,Math.min(1.5,me.pit+b)),d=[-Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p)],h=hitscan(me,eye,d,0,foes,reach);if(h.hit){const e=h.hit.e,back=-Math.sin(e.yaw||0)*-Math.sin(me.yaw)+Math.cos(e.yaw||0)*Math.cos(me.yaw)>.45,n=heavy?(back?180:65):(back?90:34);headHit=false;window.hsLegs=false;stabSnd(heavy,back);tracers.push([eye,h.end,-1,1,[],heavy?6:1]);hurtEnemy(h.hit.id,e.bot?armourCut(n,0,'chest',e.ar>0,false):n);return}if(!a&&!b&&h.dist<Math.min(1.6,reach-.02))wall=1}if(wall)knifeWall()}
addEventListener('mousedown',e=>{if(!buying&&e.button==2&&active()&&me.w==0&&!me.dead&&cool<=0&&!(match&&!dm&&phase=='freeze'))stab(true)});
startReload=function(){const i=me.w,w=W[i];if(!w||!Number.isFinite(w[3])||ammo[i]>=w[3]||reload>0||res[i]<=0)return;reloadEmpty=ammo[i]<=0;reload=w[4];scope=false;inspectT=0;try{reloadSnd(w[4])}catch(e){}};
window.hsReloadDone=()=>{const i=me.w,n=Math.min(W[i][3]-ammo[i],res[i]);ammo[i]+=n;res[i]-=n};
{const p0=pick;pick=i=>{const was=me.w;p0(i);if(me.w!=was){drawT=1;rackOK=true;rackT=0;cool=Math.max(cool,.55);firePen=0;recI=0;jolt.x=jolt.y=0;punch.x*=.3;punch.y*=.3;swing=9;cycT=9}}}

// ---------- smoke grenades and utility ----------
// a cloud needs to know the walls near it: the same boxes, slabs and floors that stop bullets
const smokeEnv={near:(lo,hi)=>{const o=[];for(const b of B){const a=[b[0]-b[2]/2,0,b[1]-b[3]/2],c=[b[0]+b[2]/2,b[4],b[1]+b[3]/2];if(a[0]<hi[0]&&c[0]>lo[0]&&a[2]<hi[2]&&c[2]>lo[2]&&c[1]>lo[1])o.push([a,c])}if(FL)for(const s of FL.slabs)if(s[0]<hi[0]&&s[3]>lo[0]&&s[2]<hi[2]&&s[5]>lo[2]&&s[4]>lo[1]&&s[1]<hi[1])o.push([[s[0],s[1],s[2]],[s[3],s[4],s[5]]]);return o},floor:(x,z)=>FL?floorOf(FL,x,z):0};
// tm: whose smoke it is. the T side's is a little sandy, the CT side's a little blue
const popSmoke=(x,y,z,tm)=>{const c=HS3.cloud(x,y,z,smokeEnv,tm=='T'?[1.03,1,.93]:tm=='CT'?[.95,1,1.05]:null);smokes.push({x,y:Math.max(0,y-.1),z,r:3.6,t:18,age:0,cloud:c});for(let i=fires.length-1;i>=0;i--)if(Math.hypot(fires[i].x-x,fires[i].z-z)<4.5){fires.splice(i,1);window.hsAt&&hsAt('out',1.2,x,z,8)}window.hsAt&&hsAt('sm',1.2,x,z,9)};
const smoked=(x0,y0,z0,x1,y1,z1)=>HS3.smokeHides(smokes,[x0,y0,z0],[x1,y1,z1]);
sees=(s0=>(e,t)=>s0(e,t)&&!(smokes.length&&smoked(e.x,feet(e)+1.6,e.z,t.x,(FL?feet(t):t.y||0)+1.2,t.z)))(sees);
// the buy list is used with the mouse: B frees it, B or Esc takes it back
{let was=false,letGo=false;window.hsFreed=()=>{if(buying||letGo){letGo=false;if(!buying&&started&&!free)lockMouse();return true}return false};
 frame=(f=>now=>{f(now);if(buying!=was){was=buying;mouse=false;if(!started||free)return;if(buying){if(document.pointerLockElement){letGo=true;document.exitPointerLock()}}else if($('menu').style.display=='none')lockMouse()}})(frame);
 $('buy').addEventListener('mousedown',e=>{const it=e.target.closest&&e.target.closest('.it');if(e.button||!it||!buying)return;const L=it.parentNode,c=[...$('buy').querySelectorAll('.list')].indexOf(L),k=[...L.children].indexOf(it),q=shopF(SHOP[c][1])[k];if(q)buy(q[0])})}
addEventListener('keydown',e=>{if(buying||e.repeat||!started)return;if(e.code=='KeyV')nextMode()});
buy=(b0=>id=>{if(id!='sm'){const had=typeof id=='number'&&own.has(id);b0(id);if(typeof id=='number'&&!had&&own.has(id))res[id]=wx(id)[8];return}if(me.dead||smk||money<300||match&&!dm&&phase=='live'&&clock<95)return snd(120,.15,.2,'square');smk++;money-=300;hsFx('gear',1,{wet:.02})})(buy);
loadout=(l0=>()=>{l0();smk=0;refill()})(loadout);

// ---------- money, rounds, halftime ----------
let winsNeed=8;try{winsNeed=[3,13].includes(+localStorage.getItem('hs_len'))?+localStorage.getItem('hs_len'):8}catch(e){}
const addMoney=n=>{money=window.HS_DEV_BUILD?Infinity:Math.min(16000,money+n)};
// what you got the money for, in the corner with the messages
const paid=(n,t)=>{if(match&&!dm&&!warm&&n>0)say('+$'+n+' '+t)};
reward=()=>{const n=dm?0:byW?300:wx(me.w)[9];addMoney(n);paid(n,'for neutralizing an enemy')};
window.hsRoundPay=(w,why)=>{if(w==me.team){const n=/explod|defus/i.test(why)?3500:3250;addMoney(n);paid(n,/explod/i.test(why)?'for detonating the bomb':/defus/i.test(why)?'for winning by defusing the bomb':/time/i.test(why)?'for winning by running down the clock':'for eliminating the enemy team');lossN=Math.max(0,lossN-1)}else{const n=1400+500*Math.min(4,lossN),b=me.team=='T'&&bomb.on?800:0;addMoney(n+b);paid(b,'for planting the bomb');paid(n,'income for losing');lossN=Math.min(4,lossN+1)}for(const e of Object.values(others))if(e.bot){const win=e.team==w;e.money=Math.min(16000,(e.money||800)+(win?3250:1400+500*(e.lossN||0)));e.lossN=win?0:Math.min(4,(e.lossN||0)+1)}};
const DEFUSE=()=>hasKit?5:10,PLANT=3.2;
function botBuy(e){const T=e.team=='T',m=e.money??800,pick1=a=>widx(a[Math.random()*a.length|0]);e.ar=0;e.helm=false;if(e.keep&&!e.died&&SEC.indexOf(W[e.gun]?.[0])<0){e.ar=100;e.helm=true;return}
 if(round<=1||(wins.T+wins.CT)==0){e.gun=widx(T?'Glock':'USP');e.ar=Math.random()<.5?100:0;e.money=m-(e.ar?650:0);return}
 if(m>=5750&&Math.random()<.22){e.gun=widx('AWP');e.money=m-5750;e.ar=100;e.helm=true}else if(T&&m>=2800&&m<3700&&Math.random()<.5){e.gun=widx('Galil');e.money=m-2800;e.ar=100;e.helm=true}else if(m>=3700){e.gun=pick1(T?['AK-47','AK-47','AK-47','SG 556']:['M4','M4','M4','G3A3']);e.money=m-PRICE[e.gun]-1000;e.ar=100;e.helm=true}
 else if(m>=2200){e.gun=pick1(T?['MAC-10','P90','Shotgun']:['MP5','MP5','P90','Shotgun']);e.money=Math.max(0,m-PRICE[e.gun]-650);e.ar=100}else{e.gun=widx(m>=1200&&Math.random()<.5?T&&Math.random()<.6?'Tec-9':'Deagle':T?'Glock':'USP');e.money=Math.max(0,m-(m>=1200?700:0))}}
newRound=(n0=>()=>{for(const e of Object.values(others))if(e.bot){e.died=!!e.dead;e.keep=round>0}
 const tot=wins.T+wins.CT;sideSwapped=false;if(!dm&&tot==winsNeed-1&&!wins.half){halftime()}
 smokes.length=0;n0();clock=15;refill();for(const e of Object.values(others))if(e.bot){botBuy(e);e.clip=W[e.gun][3]}if(sideSwapped)announce('HALFTIME  -  SIDES SWAPPED\nYou are now '+(me.team=='T'?'a TERRORIST':'a COUNTER-TERRORIST'),5)})(newRound);
function halftime(){sideSwapped=true;wins={T:wins.CT,CT:wins.T,half:true};for(const p of everyone()){p.team=foe(p.team);p.look=p.team;if(p.bot){p.money=800;p.lossN=0;p.keep=false;p.gun=1}}window.hsHalf&&hsHalf();resetSide()}
function resetSide(){lossN=0;money=window.HS_DEV_BUILD?Infinity:800;me.look=me.team;loadout()}
startMatch=(s0=>()=>{lossN=0;smokes.length=0;for(const e of Object.values(others)){e.money=800;e.lossN=0}s0()})(startMatch);
dmSpawn=(d0=>p=>{d0(p);if(p==me)refill();else if(p.bot){p.ar=100;p.helm=true;p.clip=W[p.gun][3]}})(dmSpawn);
spawn=(s0=>()=>{s0();refill()})(spawn);

// ---------- bots fire real bullets with an aiming error ----------
fire=function(e,tg,d,moving,wallMult=1){const w=e.gun||1,x=wx(w),auto=W[w][6];e.clip--;e.burst++;const brk=auto?(d>22?3:d>11?5:9):1;e.t=auto?(e.burst%brk?W[w][2]:.28+Math.random()*.3):Math.max(W[w][2],.22)+Math.random()*.16;e.shotT=performance.now();
 const eye=[e.x,(e.y||0)+1.6-(e.crouch||0)*.45,e.z],aimHead=Math.random()<.1+.035*Math.min(2,e.skill),P_=partAt(tg,aimHead),lag=e.trk===tg,tx=P_[0]+(lag?e.lgx:0),ty=P_[1],tz=P_[2]+(lag?e.lgz:0);
 const sp=tg==me?Math.hypot(me.vx,me.vz):Math.hypot((tg.x-(tg.lx??tg.x))*60,(tg.z-(tg.lz??tg.z))*60),err=(.011+.03*Math.exp(-e.seen*1.6)+(moving?.02:0)+Math.min(.028,sp*.0026)+(tg==me&&!me.ground?.012:0)+(e.burst%brk)*.0022)*(tg==me||!tg.bot?aimOff(e):1/Math.max(.45,e.skill||1))+x[11]*.5,g=()=>(Math.random()+Math.random()+Math.random()-1.5)*1.25;
 const foes=Object.entries(others).filter(([,p])=>p!=e&&!p.dead&&p.team!=e.team);if(!me.dead&&me.team!=e.team)foes.push(['me',me]);const by=Math.atan2(e.x-tx,e.z-tz),bp=Math.atan2(ty-eye[1],Math.hypot(tx-e.x,tz-e.z));e.pit=bp;const sum=new Map();let end=null;
 const ey=g()*err,ep=g()*err*.8;for(let p=0;p<W[w][7];p++){const y=by+ey+rnd2()*x[11]*1.6,pt=bp+ep+rnd2()*x[11]*1.6,dv=[-Math.sin(y)*Math.cos(pt),Math.sin(pt),-Math.cos(y)*Math.cos(pt)],h=hitscan(e,eye,dv,w,foes);end=end||h.end;const mz=window.hsMuzzleOf&&hsMuzzleOf(e)||[eye[0]+dv[0]*.6,eye[1]-.15,eye[2]+dv[2]*.6];tracers.push([mz,h.end,.05,h.hit?h.hit.part=='head'?h.hit.e.helm&&h.hit.e.ar>0?2:3:1:0,[],w,hush(w)]);if(h.hit){const q=h.hit,o=sum.get(q.e)||{n:0,head:false,legs:true};o.n+=W[w][1]*q.mult*q.wall*falloff(w,q.t,q.part);if(q.part=='head')o.head=true;if(q.part!='legs')o.legs=false;o.f=(q.wall<1?FX.wb:0)|(smokes.length&&smoked(...eye,...h.end)?FX.sm:0)|(e.blind>0?FX.bl:0);sum.set(q.e,o)}}
 e.lastEnd=end;shotSound(w,.5/(1+Math.hypot(me.x-e.x,me.z-e.z)/8),e.x,e.z);
 for(const[p,o]of sum){shotFx=o.f;if(p==me){hurtFrom=e;damage(o.n,w,o.head,o.legs);if(me.hp<=0){e.k++;die(e.name+(o.head?' (headshot)':''),w,o.head)}}else if(onlinePlay&&hsRoomJoined&&!p.bot)window.hsBotHitHuman(e,p,o.n,o.head,o.legs);else{p.hitFrom=[e.x,e.z];p.hitW=w;p.hitHead=o.head;const n=armourCut(o.n,w,o.head?'head':o.legs?'legs':'chest',p.ar>0,p.helm);hsDealt(e,p,n,w);p.hp-=n;if(p.hp<=0){p.dead=1e9;p.d++;e.k++;e.money=Math.min(16000,(e.money||0)+x[9]);killNotice(e.name,p.name,w,o.head)}}}shotFx=0};

think=(t0=>(e,dt)=>{const c=e.clip;t0(e,dt);if(e.clip>c&&e.clip>=30)e.clip=W[e.gun][3]})(think);

// ---------- pick up a dropped gun when the primary slot is empty ----------
function pickDrops(){if(me.dead||[...own].some(i=>slotOf(i)==0))return;for(let i=0;i<drops.length;i++){const d=drops[i];if(d.age>.7&&slotOf(d.gun)==0&&Math.hypot(d.x-me.x,d.z-me.z)<1.1&&Math.abs(d.y-me.y)<1){own.add(d.gun);ammo[d.gun]=W[d.gun][3];res[d.gun]=wx(d.gun)[8]>>1;drops.splice(i,1);pick(d.gun);say('Picked up '+W[d.gun][0]);return}}}

// ---------- bridge to the 3D engine ----------
drawGun=drawWorld=drawRockets=drawBombStuff=drawRag=drawFires=bake=clutter=()=>{};soldier=()=>{};
const gunB=i=>{const[a,b]=gunBounds(i);return[a[2],b[2],a[1],b[1]]},bC={};
const V4={dt:0,now:0,cam:{},chars:[],W,skinOf:()=>null,bounds:i=>bC[i]||(bC[i]=gunB(i)),hide:null,drops,flying,medkits,rockets,fl:floorAt,/* what somebody stands on: the floor, or the top of a box */gnd:e=>{const x=e.x,z=e.z,y=(e.y||0)+.3;let g=standAt(x,z,y);for(const b of B)if(b[4]>g&&b[4]<=y&&Math.abs(x-b[0])<b[2]/2+.4&&Math.abs(z-b[1])<b[3]/2+.4)g=b[4];return g},bomb:null,sites:false,smokes,fires,tracers:[],me,vm:null,bob:0,adapt:true};let prevY=0,prevP=0,sX=0,sY=0,flashN=0;
window.hsMuzzle=()=>{const q=!inScope()&&HS3.vmMuzzle();if(q&&Math.hypot(q.p[0]-me.x,q.p[2]-me.z)<1.19)return q.p;const a=inScope()?0:.13*(window.hsVmSide??1)*(1-adsLerp),y=me.yaw+punch.y,p=me.pit+punch.x,c=Math.cos(p);return[me.x-Math.sin(y)*c*.75+Math.cos(y)*a,me.y+1.6-me.crouch*.45+Math.sin(p)*.75-.1,me.z-Math.cos(y)*c*.75-Math.sin(y)*a]};
window.hsMuzzleOf=e=>HS3.muzzleOf(e);
const wallN=p=>{if(p[1]<floorAt(p[0],p[2],p[1])+.05)return[[0,1,0],'stone'];let b=1e9,n=null,k='stone';for(const q of B){if(Math.abs(p[0]-q[0])>q[2]/2+.06||Math.abs(p[2]-q[1])>q[3]/2+.06||p[1]>q[4]+.06)continue;const c=[[Math.abs(p[0]-q[0]-q[2]/2),[1,0,0]],[Math.abs(p[0]-q[0]+q[2]/2),[-1,0,0]],[Math.abs(p[2]-q[1]-q[3]/2),[0,0,1]],[Math.abs(p[2]-q[1]+q[3]/2),[0,0,-1]],[Math.abs(p[1]-q[4]),[0,1,0]]];for(const[d,m]of c)if(d<b){b=d;n=m;k=/door|table|bench|cart|shelf|stall|boat/.test(q[5]||'')?'wood':/low|tomb|well|fount|col|stat|block|coffin|flow/.test(q[5]||'')?'stone':q[4]-(q[6]||0)<=2.2&&!/car|van|blue|barrel|vat|silo|panel|box/.test(q[5]||'')?'wood':q[5]?'metal':'stone'}}return b<.1?[n,k]:null};
// behind a silencer nobody else sees where the bullets fly (1), you see your own a bit fainter (2)
const hush=i=>!!W[i]&&/^(M4|USP)$/.test(W[i][0]);
const fin3=v=>!!v&&Number.isFinite(v[0])&&Number.isFinite(v[1])&&Number.isFinite(v[2]);
function feedFx(now){const fx=HS3.effects();for(const t of tracers){const[a,b,life,flesh,ex,gw,quiet]=t;/* a shot without a place is no shot */if(!fin3(a)||!fin3(b))continue;if(life>.1){if(flashN!=now){flashN=now;fx.explode(a);HS3.smokeBlast(smokes,a);const h=HS3.alive();if(h&&h.hens)h.hens.blast(a,5)}continue}const l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])||1,d=a.map((v,i)=>(b[i]-v)/l);
  if(life>0){if(!quiet||quiet==2)V4.tracers.push({a,b,k:quiet?.6:1});{const h=HS3.alive();if(h&&h.hens)h.hens.shot(a,b)}if(smokes.length)HS3.smokeShot(smokes,a,b);if(t.remote||Math.hypot(a[0]-me.x,a[2]-me.z)>1.2)fx.muzzle(a,d,quiet?.3:1);for(const e of Object.values(others))if(!e.bot&&Math.hypot(e.x-a[0],e.z-a[2])<1.2)e.shotT=now}
  let fl=flesh;if(fl===undefined)fl=[me,...Object.values(others)].some(e=>Math.hypot(e.x-b[0],e.z-b[2])<.5&&b[1]<(e.y||0)+1.9);
  if(fl==2)fx.impact(b,d.map(v=>-v),'helm');if(fl){const v=[me,...Object.values(others)].find(e=>Math.hypot(e.x-b[0],e.z-b[2])<.8),dead=v&&v.dead&&v._bl!==v.d;if(dead)v._bl=v.d;hsBlood(b,d,bloodPw(gw??6,fl),dead)}
  // the marks go on what you see there, not on the plain box behind it
  let mt=null;if(!fl&&l<168){const q=HS3.surf(b.map((v,i)=>v-d[i]*.7),d,1.5),n=wallN(b),k=q?q.k||n&&n[1]||'stone':n&&n[1];if(q||n){mt=k=='metal'?'metal':k=='wood'?'wood':'stone';fx.impact(q?q.p:b,q?q.n:n[0],k,q&&q.c);fx.hole(q||{p:b,n:n[0]},k,gw!=null&&/AWP|Lore/.test(W[gw][0])?1.35:1)}}
  for(const e of ex||[]){const q=HS3.surf(e.map((v,i)=>v+d[i]*.35),d.map(v=>-v),.7);fx.impact(q?q.p:e,q?q.n:d,q&&q.k||'stone',q&&q.c);if(q)fx.hole(q,q.k||'stone',1.15)}if(life>0&&window.hsBullet)hsBullet(a,b,gw??6,mt,fl)}
 tracers.length=0;if(puffs.length<8)for(const p of puffs)fx.spawn({p:p.p,v:p.v.map(v=>v*.5+(Math.random()-.5)*.3),g:-.1,dr:1.5,s:.16,gs:.85,c:[.6,.58,.55],a:.5,t:.9,T:.9});puffs.length=0}
window.hsStep=dt=>{const t=performance.now()/1000,x=wx(me.w),since=t-lastShot,cs=csMove(),cy=W[me.w][2],k=since<(cs?Math.min(cy,.25):cy)+.03?HOLD:6.5,jk=Math.exp(-dt*18);jolt.x*=jk;jolt.y*=jk;jolt.t+=dt;punch.x*=Math.exp(-dt*k);punch.y*=Math.exp(-dt*k);
 // CS2 physics: the gun is steady again after its own time (x[15]), later in a long spray and a bit sooner when you crouch, and by then the spray starts from its first bullet again
 if(cs){firePen*=Math.exp(-dt*2.303/(x[15]*(1-me.crouch*.17)*(1+.6*Math.min(1,recI/12))));if(since>cy+.02)recI=Math.max(0,recI*Math.exp(-dt*2.303/x[15])-dt*4)}
 else{if(since>cy+.06)recI=Math.max(0,recI-dt*18);firePen*=Math.exp(-dt*2.4/x[15]*1.15);recI=recI<.01?0:since>cy+.06?recI:Math.round(recI)}
 landT=Math.max(0,landT-dt*3.5);swing+=dt/(swingHeavy?.75:.42);drawT=Math.max(0,drawT-dt/.9);throwT+=dt;rackT+=dt;if(kick>.5||reload>0||rackT>=1.4)rackOK=false;cycT+=dt;if(started)pickDrops();for(const e of Object.values(others)){e.lx=e.x;e.lz=e.z;if(FL&&e.bot&&!e.dead)e.y=floorAt(e.x,e.z,e.y)}if(FL&&!me.dead&&me.y<floorAt(me.x,me.z)-1.2)me.y=floorAt(me.x,me.z)};
const camHooks=[];// (view, seconds, now, who you watch): may move the camera or change what is held, right before the picture is drawn
// how much of the recoil the view shows. from the hip about half: the spray climbs above the crosshair. through a sight or a scope all of it, so the bullets go exactly where the sight points
// how wide you see. the numbers are CS2's own (90 there is 74 degrees up and down), so is what a scope shows: 40, and 10 for the AWP's second step (15 for the smaller ones). arcade keeps its single step
const fovOf=n=>2*Math.atan(Math.tan(n*Math.PI/360)*.75)*180/Math.PI;let FOV=fovOf(90),zoomLv=1;
const zoomN=()=>zoomLv>1?W[me.w][0]=='AWP'?10:15:40,scopeFov=()=>csMove()?fovOf(zoomN()):19.5,scopeSens=()=>csMove()?.0022*zoomN()/90:.0006;
const hsZoom=()=>{if(scope&&SCOPED(me.w)&&csMove()&&zoomLv<2)zoomLv=2;else{scope=!scope;zoomLv=1}};
const seenK=sn=>{const h=csMove()?.45:.55;return h+(1-h)*(sn?1:me.w?adsLerp:0)};
window.hsRender=(dt,now,spec,sniper,fade)=>{HS3.attempt('effects',()=>feedFx(now),()=>{tracers.length=puffs.length=0});const eye=1.6-me.crouch*.45,C=V4.cam;/* the kick pushes the eye up quickly but does not make it jump */{const q=csMove()?1-Math.exp(-dt/.022):1;eyeP.x+=(punch.x-eyeP.x)*q;eyeP.y+=(punch.y-eyeP.y)*q}V4.dt=dt*(fastFwd&&!onlinePlay?4:1);V4.now=now;
 if(spec){const s=Math.sin(spec.yaw),c=Math.cos(spec.yaw),o=[spec.x,(spec.y||0)+1.75,spec.z],d=[s*.97+c*.22,.16,c*.97-s*.22],q=Math.min(2.2,wallDist(o,d)-.25);Object.assign(C,{x:o[0]+d[0]*q,y:o[1]+d[1]*q,z:o[2]+d[2]*q,yaw:spec.yaw,pit:-.1,roll:0,fov:70})}
 else Object.assign(C,{x:me.x,y:me.y+(me.dead?.4:eye),z:me.z,yaw:me.yaw+eyeP.y*seenK(sniper)+jolt.y*joltK(sniper?1:adsLerp,dt),pit:me.pit+eyeP.x*seenK(sniper)+jolt.x*joltK(sniper?1:adsLerp,dt),roll:0,fov:sniper?scopeFov():FOV-adsLerp*26});
 V4.chars=Object.values(others);V4.hide=e=>match&&!dm&&e.team!=me.team&&(phase=='freeze'||now<spotGrace)&&Math.hypot(e.x-me.x,e.z-me.z)>16;for(const e of V4.chars)if(e.y<-20)e.y=0;
 V4.sites=match&&!dm||!started;V4.bomb=match&&!dm&&(bomb.on||!bomb.carrier)?{x:bomb.x,y:Math.max(0,floorAt(bomb.x,bomb.z)),z:bomb.z,blink:now%(bomb.on?Math.max(160,clock*18):1000)<90}:null;
 const sp=Math.hypot(me.vx,me.vz);if(me.ground)bobP+=dt*Math.min(sp,8)*1.55;V4.bob=bobP;let dy=prevY-me.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));const a=Math.min(1,dt*11);sX+=(Math.max(-.035,Math.min(.035,-dy*.35))-sX)*a;sY+=(Math.max(-.03,Math.min(.03,(prevP-me.pit)*.3))-sY)*a;prevY=me.yaw;prevP=me.pit;
 V4.vm=sniper||me.dead||!started?null:{c4:window.hsC4P&&hsC4P.open?hsC4P:false,w:me.w,skin:curSkin(),at:window.hsAtt?hsAtt(me.w):0,stk:STK[W[me.w][0]],ads:me.w?adsLerp:0,reload:reload>0?1-reload/W[me.w][4]:0,inspect:inspectT>0?1-inspectT/INSPECT():0,speed:sp,ground:me.ground,sx:sX,sy:sY,land:landT,crouch:me.crouch,kick,kr:Math.sin(shots*2.7),draw:1-Math.max(0,(drawT-.45)/.55),rack:rackOK?rackT/1.4:-1,drawn:rackT,vy:me.ground?0:me.vy,side:(me.vx*Math.cos(me.yaw)-me.vz*Math.sin(me.yaw))/7.3,fwd:(-me.vx*Math.sin(me.yaw)-me.vz*Math.cos(me.yaw))/7.3,nade:throwT<.8?window.hsNadeView?hsNadeView():{k:throwK,t:throwT}:null,empty:ammo[me.w]===0&&reload<=0,was:reloadEmpty,shots,cycle:cycT/Math.max(.3,W[me.w][2]),swing,heavy:swingHeavy,alt:swingAlt,flash,sil:W[me.w][0]=='USP'||W[me.w][0]=='M4'||!!(window.hsAtt&&hsAtt(me.w)&2),ct:(me.look||me.team)=='CT',look:me.skin|0};if(window.hsLobbyView)hsLobbyView(V4,now);
 for(const h of camHooks)HS3.attempt('view',()=>h(V4,dt,now,spec));HS3.frame(V4)};
const INSPECT=()=>{const q=me.w&&HS3.SEQ[W[me.w][0]];return!me.w?3.2:q&&q.in?q.in.T:slotOf(me.w)==1?3.7:4.4};
window.hsCross=()=>{hudSpread+=(aimSpread()-hudSpread)*.35;return 4+hudSpread*(innerHeight/2)/Math.tan((FOV-adsLerp*26)*Math.PI/360)};
loadMap=(l0=>n=>{l0(n);HS3.setMap(mapNo,theme,B,HALF)})(loadMap);

// ---------- settings ----------
{const get=k=>{try{return localStorage.getItem(k)}catch(e){}},set=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
 const d=document.getElementById('diff').parentNode;d.insertAdjacentHTML('afterend','<div class="row"><label>LENGTH</label><span id="mlen"><button class="chip" data-v="3">Quick (5 rounds)</button><button class="chip" data-v="8">Short (first to 8)</button><button class="chip" data-v="13">MR12 (first to 13)</button></span></div>');const m=v=>{winsNeed=v;set('hs_len',v);document.querySelectorAll('#mlen button').forEach(b=>b.classList.toggle('on',+b.dataset.v==v))};document.querySelectorAll('#mlen button').forEach(b=>b.onclick=()=>m(+b.dataset.v));m(winsNeed);
 $('sens').closest('.row').insertAdjacentHTML('beforebegin',`<div class="row"><label>PHYSICS</label><span id="phys"><button class="chip" data-v="cs2">CS2</button><button class="chip" data-v="arc">Arcade</button></span></div><p class="hint" id="physh"></p>`);
 const ph=v=>{PHYS=v;set('hs_phys',v);stam=tagT=0;document.querySelectorAll('#phys button').forEach(b=>b.classList.toggle('on',b.dataset.v==v));document.getElementById('physh').textContent=v=='arc'?'Fast running, extra speed on every A and D bhop, forgiving aim while moving. In online rooms the host picks the physics.':'Counter-Strike speeds, stopping, air control and recoil. Stop before you shoot: running and jumping shots go wide. Hold SPACE to keep jumping, landing makes the next jump a bit lower. Extra speed from hopping is only for Arcade and the bhop and surf courses.'};document.querySelectorAll('#phys button').forEach(b=>b.onclick=()=>ph(b.dataset.v));ph(get('hs_phys')=='arc'?'arc':'cs2')}

// never start a round looking straight into a wall: turn to the most open direction if the view is blocked
{const open=a=>{let d=0;for(const r of[2,4,8,14,22,32]){PY=me.y;if(!clearSeg(me.x,me.z,me.x-Math.sin(a)*r,me.z-Math.cos(a)*r))break;d=r}return d},face=()=>{const y0=me.yaw||0;if(open(y0)>=14)return;let b=y0,s=open(y0);for(let i=1;i<16;i++){const a=y0+i*Math.PI/8,d=open(a);if(d>s){s=d;b=a}}me.yaw=b;me.pit=0};
 newRound=(n=>()=>{n();face()})(newRound);spawn=(n=>()=>{n();face()})(spawn)}
