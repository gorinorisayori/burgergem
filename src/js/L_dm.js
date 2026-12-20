// ============ deathmatch ============
let dm=false,dmLimit=25;
const GUNPOOL=[1,2,3,4,5,6,7,8,9,11,12,13,14,15,16,17,19,20,21].filter(i=>!['Minigun','Plasma Rifle','Rocket Launcher','Double Barrel'].includes(W[i][0]));
function dmSpawn(p){let best=null,bd=-1;
 if(!best)for(let k=0;k<40;k++){const x=(Math.random()*2-1)*(HALF-3),z=(Math.random()*2-1)*(HALF-3);if(!OPEN[cell(z)*N+cell(x)]||hits(x,0,z))continue;
  let d=1e9,seen=false;for(const q of everyone()){if(q==p||q.dead)continue;d=Math.min(d,Math.hypot(q.x-x,q.z-z));if(d>3&&d<40&&sees({x,z,y:0},q))seen=true}
  const score=d-(seen?25:0);if(score>bd){bd=score;best=[x,z]}}
 best=best||SPOT.T[0];Object.assign(p,{x:best[0],z:best[1],y:Math.max(0,floorAt(best[0],best[1])),hp:100,dead:0,vx:0,vy:0,vz:0,yaw:Math.random()*6.28});
 if(p.bot){Object.assign(p,{gun:GUNPOOL[Math.random()*GUNPOOL.length|0],clip:30,rel:0,path:[],mem:null,target:null,cover:null,old:100,respawn:0,goal:null});p.skill=p.baseSkill*DIFF}
 else{W.forEach((w,i)=>ammo[i]=w[3]);reload=0;if(!own.has(me.w)){me.w=1}}}
function startDM(){match=true;dm=true;for(const k in others)if(!onlinePlay||others[k].bot)delete others[k];me.look=hsRoomJoined?hsRoomTeam:'CT';me.team='X0';me.k=me.d=0;money=16000;loadout();
 const botCount=onlinePlay&&hsRoomJoined?hsRoomBotCount:onlinePlay?0:7;for(let i=1;i<=botCount;i++){const b=others['b'+i]={bot:true,roomBot:onlinePlay&&hsRoomJoined,name:NAMES[(i-1)%NAMES.length]||'Bot '+i,team:onlinePlay&&hsRoomJoined?(i%2?'BOT'+i:'BOT'+i):'X'+i,look:i%2?'CT':'T',k:0,d:0,baseSkill:.6+Math.random()*.7,x:0,z:0,hp:100};b.skill=b.baseSkill*DIFF;resetBot(b)}botSkins();
 for(const p of everyone())dmSpawn(p);phase='live';clock=300;banner=0;dmOver=0;announce('DEATHMATCH  -  first to '+dmLimit+' kills',4);flying.length=0;rockets.length=0}
let dmOver=0;
const startPlain=startMatch;startMatch=()=>dm?startDM():startPlain();
const msPlain=matchStep;
matchStep=dt=>{if(!dm)return msPlain(dt);
 money=16000;phase='live';
 if(dmOver>0){if((dmOver-=dt)<=0)finishMatch();return}
 clock-=dt;
 for(const p of everyone()){if(p.dead&&p.dead>1e8){if(p.rt===undefined)p.rt=2.5;if((p.rt-=dt)<=0){p.rt=undefined;dmSpawn(p)}}}
 const top=everyone().sort((a,b)=>b.k-a.k)[0];
 if(top.k>=dmLimit||clock<=0){dmOver=8;announce((top==me?'YOU WIN':top.name+' WINS')+'  -  '+top.k+' kills',8);snd(660,.5,.3,'square')}};
function dmRoam(e,dt){
 if(e.mem&&(e.memT-=dt)>0){const d=Math.hypot(e.mem.x-e.x,e.mem.z-e.z);if(d>2){travel(e,[e.mem.x,e.mem.z],5,dt);return}}
 e.mem=null;
 if(!e.goal||Math.hypot(e.goal[0]-e.x,e.goal[1]-e.z)<2||(e.goalT=(e.goalT||0)-dt)<0){
  let g=null;for(let k=0;k<12;k++){const x=(Math.random()*2-1)*(HALF-3),z=(Math.random()*2-1)*(HALF-3);if(OPEN[cell(z)*N+cell(x)]&&!hits(x,0,z)){g=[x,z];if(Math.random()<.5)break}}
  // sometimes head for the player, like a person hunting the top scorer
  if(Math.random()<.2&&!me.dead)g=[me.x,me.z];e.goal=g||SPOT.T[0];e.goalT=10}
 travel(e,e.goal,5,dt)}
const mhPlain=matchHud;
matchHud=()=>{if(!dm)return mhPlain();
 const t=Math.max(0,Math.ceil(clock)),all=everyone().sort((a,b)=>b.k-a.k);
 $('top').textContent=`DEATHMATCH    ${t/60|0}:${String(t%60).padStart(2,'0')}    first to ${dmLimit}    you: ${me.k}`;
 $('prog').textContent=me.dead&&dmOver<=0?'Respawning...':'';
 $('score').textContent=all.map((p,i)=>`${i+1}. ${p==me?'You':p.name}  ${p.k}/${p.d}`).join('\n');
 for(const e of Object.values(others))e.spotted=!e.dead&&Math.hypot(e.x-me.x,e.z-me.z)<24?1:0};
const dbs=drawBombStuff;drawBombStuff=n=>{if(!dm)dbs(n)};
// lobby mode buttons
for(const b of document.querySelectorAll('#modes button'))b.onclick=()=>{dm=b.dataset.g=='1';document.querySelectorAll('#modes button').forEach(x=>x.classList.toggle('on',x==b))};
const soloStart=document.getElementById('startSolo');if(soloStart)soloStart.onclick=()=>{if(started)return;const selectedMap=document.querySelector('#maps button.on');if(selectedMap)loadMap(+selectedMap.dataset.m);started=true;onlinePlay=false;if(dm){me.team='X0';startDM()}else startMatch();$('menu').style.display='none';lockMouse();setTimeout(fullscreen,150)};
document.querySelectorAll('.side small').forEach(()=>{});

