const SITES={A:[-22,-14],B:[21,-22]},SPOT={T:[[0,26],[-4,27],[4,27],[-8,26],[8,26]],CT:[[0,-26],[-4,-27],[4,-27],[-8,-26],[13,-26]]};
const NAMES=['s1mple', 'ZywOo', 'donk', 'NiKo', 'device', 'm0NESY', 'ropz', 'sh1ro', 'b1t', 'jL', 'Twistzz', 'EliGE', 'frozen', 'broky', 'rain', 'karrigan', 'electroNic', 'Jame', 'YEKINDAR', 'NAF', 'sdy', 'magixx', 'Spinx', 'torzsi', 'flameZ', 'mezii', 'apEX', 'Ax1Le', 'hunter-', 'KSCERATO', 'yuurih', 'FalleN', 'chopper', 'jks', 'Brollan', 'xertioN', 'stavn', 'cadiaN', 'blameF', 'Snappi', 'siuhy', 'sl3nd', 'w0nderful', 'Aleksib', 'iM', 'r3salt', 'fl1t', 'ultimate', 'Perfecto', 'boombl4', 'Hobbit', 'nexa', 'Woro2k', 'Magisk', 'Staehr', 'JDC', 'HObbit', 'bodyy', 'Maka', 'Kyojin', 'gla1ve', 'dev1ce', 'k0nfig', 'olofmeister', 'GeT_RiGhT', 'flusha', 'JW', 'KRIMZ', 'coldzera', 'TACO', 'fer', 'felps', 'fnx', 'boltz', 'zews', 'NEO', 'pasha', 'Snax', 'byali', 'TaZ', 'Furlan', 'Brehze', 'oSee', 'autimatic', 'nitr0', 'steel', 'skadoodle', 'tarik', 'mixwell', 'Golden', 's0m', 'Kvik', 'znajder', 'Smooya', 'Zyphon', 'Fallen', 'ANDROID', 'xX_Sn1per_Xx', 'Dr.Peppah', 'x_x_deagle', 'LilFlickz', 'kittenmittens', 'BigChungus99', 'ProGamer_2012', 'not_a_bot', 'stewie', 'SweatyPalms', 'pr0_hax', 'Ap0calypse', 'iNfErNo', 'meowmix', 'N0scope_Nate', 'RushB_NoStop', 'eZ_clap', 'ur_mom_lol', 'Cheeto_Dust', 'S0apy', 'lazyboi', 'shaggy_', 'Bl00dhound', 'GhostPepper', 'bot_or_not', 'm1lk', 'TrashPanda', 'AWP_Andrew', 'Ghost_Rider', 'dr_dre', 'Marcus_', 'jake_from_sf', 'Nico', 'big_yoshi', 'ElTigre', 'Yogurt', 'kyle_p', 'AnnoyingKid', 'pepsi_max', 'tokyo_drift', 'chillin', 'donut_steel', 'Greg', 'deez', 'boop', 'Nat3', 'smurf_7', 'NoobSlayer', 'Kr1spy', 'mr_clean', 'jimbob', 'cs_god_99', 'FreeAWP', 'Bananaman', 'Stonks', 'drift_king', 'smooth_op', 'lil_dink', 'Aim_Bot_Ben', 'ice_cold', 'gr3nade', 'Omegalul', 'Zesty', 'Sweaty_Tim', 'xx_lurk_xx'];
let bomb={},wins={T:0,CT:0},clock=0,banner=0,plan='A',act=0,round=0,called=0;
me.team='T';
for(const b of document.querySelectorAll('button[data-s]'))b.addEventListener('click',()=>{if(!started)me.team=b.dataset.s});
const foe=t=>t=='T'?'CT':'T';
const everyone=()=>[me,...Object.values(others)];
const alive=t=>everyone().filter(p=>p.team==t&&!p.dead);
const announce=(t,secs=3)=>{$('banner').textContent=t;banner=secs};
function startMatch(){match=true;for(const k in others)if(!onlinePlay||!hsRoomJoined||others[k].bot)delete others[k];wins={T:0,CT:0};round=0;me.k=me.d=0;money=800;loadout();if(onlinePlay&&hsRoomJoined)window.hsSyncRoomBots(hsRoomBotCount);else{let n=0;for(const team of['T','CT'])for(let i=team==me.team?1:0;i<5;i++)others['b'+n]={bot:true,name:NAMES[n++],team,k:0,d:0,skill:.6+Math.random()*.7}}newRound()}
// each bot keeps one of its own side's two soldiers (0 or 1) for the whole match, and a side is never all the same
function botSkins(){const g={};for(const k in others){const b=others[k];if(b.bot&&b.skin==null){b.skin=Math.random()<.5?1:0;(g[b.look||b.team]||(g[b.look||b.team]=[])).push(b)}}for(const t in g){const l=g[t];if(l.length>1&&l.every(b=>b.skin==l[0].skin))l[Math.random()*l.length|0].skin^=1}}
function newRound(){botSkins();window.__bh=performance.now();round++;phase='freeze';clock=10;plan=Math.random()<.5?'A':'B';act=0;called=0;fastFwd=false;bomb={on:false,carrier:null,x:0,z:0,t:40,prog:0};flying.length=0;
 const idx={T:0,CT:0};
 for(const p of everyone()){const sp=SPOT[p.team][(idx[p.team]++)%SPOT[p.team].length];if(p.dead&&p==me)loadout();
  Object.assign(p,{x:sp[0],z:sp[1],y:Math.max(0,floorAt(sp[0],sp[1])),hp:100,dead:0,yaw:p.team=='T'?0:Math.PI});
  if(p.bot)Object.assign(p,{path:[],seen:0,target:null,last:null,t:.5,old:100,spotted:0,goal:null,job:Math.random()<.5?'A':'B',lane:Math.random()})}
 Object.assign(me,{vx:0,vy:0,vz:0,pit:0,crouch:0});W.forEach((w,i)=>ammo[i]=w[3]);reload=0;
 for(const p of Object.values(others))p.gun=round<2?1:round<3?4:[6,7,6,7,10][Math.random()*5|0];
 if(me.team=='T')bomb.carrier=me;else{const t=alive('T');bomb.carrier=t[Math.random()*t.length|0]}
 announce('ROUND '+round+(bomb.carrier==me?'  -  YOU HAVE THE BOMB':'')+(document.body.dataset.touch=='1'?'\nTap BUY for guns':'\nPress B to buy'),5)}
function endRound(w,why){if(phase=='over')return;phase='over';fastFwd=false;clock=5;wins[w]++;hsRoundPay(w,why);
 announce((w=='T'?'TERRORISTS':'COUNTER-TERRORISTS')+' WIN\n'+why,5);window.hsSting&&hsSting(w==me.team);
 if(wins[w]>=winsNeed){announce((w==me.team?'YOU WON THE MATCH':'MATCH LOST')+'  '+wins.T+' - '+wins.CT,7);clock=7;phase='over';wins.done=true}}
const nearSite=p=>Object.keys(SITES).find(k=>Math.hypot(p.x-SITES[k][0],p.z-SITES[k][1])<4);
const nearBomb=p=>Math.hypot(p.x-bomb.x,p.z-bomb.z)<2.2;
const canAct=p=>phase=='live'&&!p.dead&&(p.team=='T'?!bomb.on&&bomb.carrier==p&&!!nearSite(p):bomb.on&&nearBomb(p));
function acting(){return match&&keys.KeyE&&canAct(me)&&me.ground}
function plant(p){bomb.on=true;bomb.x=p.x;bomb.z=p.z;bomb.carrier=null;bomb.prog=0;act=0;clock=40;if(p==me){addMoney(300);paid(300,'for planting the bomb')}announce('BOMB PLANTED AT '+(nearSite(p)||plan));snd(900,.25,.14,'square');
 for(const b of Object.values(others))b.path=[]}
function die(by,kw=me.w,kh=false){if(!match){loadout();buying=false;me.hp=0;me.d++;me.dead=2;me.crouch=0;return killNotice(by,name,kw,kh)}
 buying=false;me.hp=0;me.d++;me.dead=1e9;me.crouch=0;scope=false;killNotice(by,name,kw,kh)}
function hurtEnemy(id,n){const e=others[id];if(!e.bot)return send({t:'hit',to:+id,dmg:n,name});
 if(e.dead)return;e.hp-=n;if(e.hp<=0){e.dead=match?1e9:3;e.d++;me.k++;reward(1);killNotice(name,e.name,byW??me.w,headHit)}}
function matchStep(dt){
 clock-=dt;
 if(phase=='freeze'){if(clock<=0){phase='live';clock=115;announce('GO GO GO',1.5)}return}
 if(phase=='over'){if(clock<=0){if(wins.done)finishMatch();else newRound()}return}
 if(!bomb.on){const c=bomb.carrier;if(c&&c.dead){bomb.x=c.x;bomb.z=c.z;bomb.carrier=null;say('Bomb dropped')}
  if(!bomb.carrier){const p=alive('T').find(nearBomb);if(p){bomb.carrier=p;say((p==me?'You':p.name)+' picked up the bomb')}}}
 if(acting()){me.vx=me.vz=0;act+=dt;if(act>=(me.team=='T'?PLANT:DEFUSE())){if(me.team=='T')plant(me);else{addMoney(300);paid(300,'for defusing the bomb');endRound('CT','Bomb defused')}}}else act=0;for(const p of Object.values(others))if(!p.bot){if(p.act&&canAct(p)){p.actTimer=(p.actTimer||0)+dt;if(p.actTimer>=(p.team=='T'?(p.ac?.7:1e9):p.hasKit?5:10)){p.actTimer=0;if(p.team=='T')plant(p);else endRound('CT',p.name+' defused')}}else p.actTimer=0}
 if(phase=='over')return;
 if(bomb.on){if((bomb.beep=(bomb.beep||0)-dt)<0){bomb.beep=Math.max(.12,clock/35);hsBeep()}
  if(clock<=0){boomSnd([bomb.x,0,bomb.z],2);hsC4Boom();hurt=1;if(!me.dead&&Math.hypot(me.x-bomb.x,me.z-bomb.z)<16)die('The bomb');return endRound('T','The bomb exploded')}
  if(!alive('CT').length)return endRound('T','All CTs eliminated')}
 else{if(!alive('T').length)return endRound('CT','All terrorists eliminated');if(!alive('CT').length)return endRound('T','All CTs eliminated');if(clock<=0)return endRound('CT','Time ran out')}}
function objective(e,i){
 const ring=(p,r)=>[p[0]+Math.cos(i*2.4)*r,p[1]+Math.sin(i*2.4)*r];
 if(!match)return null;
 if(e.team=='T'){if(bomb.on)return ring([bomb.x,bomb.z],5);
  if(!bomb.carrier)return[bomb.x,bomb.z];
  if(bomb.carrier==e)return SITES[plan];
  if(bomb.carrier==me)return[me.x+Math.cos(i*2.4)*4,me.z+Math.sin(i*2.4)*4];
  return (e.lane<.25&&DIFF<1.9)?SITES[plan=='A'?'B':'A']:ring(SITES[plan],3)}
 if(bomb.on)return[bomb.x,bomb.z];
 return ring(SITES[e.job],4)}
function botThink(dt){
 if(match){matchStep(dt);if(banner>0&&(banner-=dt)<=0)$('banner').textContent='';if(phase!='live')return}
 let i=0;for(const id in others){const e=others[id];i++;if(!e.bot)continue;
 e.spotted=(e.spotted||0)-dt;
 if(e.dead){if(!match&&(e.dead-=dt)<=0){const sp=SPAWN[Math.random()*8|0];Object.assign(e,{x:sp[0],z:sp[1],hp:100,dead:0})}continue}
 const hit=e.hp<e.old;e.old=e.hp;
 let tg=null,best=60;
 for(const p of everyone()){if(p==e||p.dead||p.team==e.team)continue;const dx=p.x-e.x,dz=p.z-e.z,d=Math.hypot(dx,dz);
  if(d<best&&(hit||d<5||p==e.target||-Math.sin(e.yaw)*dx-Math.cos(e.yaw)*dz>d*.2)&&sees(e,p)){tg=p;best=d}}
 if(hit&&!tg&&!me.dead&&me.team!=e.team)e.yaw=Math.atan2(e.x-me.x,e.z-me.z);
 if(tg){if(tg!=e.target){e.target=tg;e.seen=0;
    if(e.team==me.team&&match&&called<=0){say(e.name+': enemy near '+(tg.x<0?'A side':'B side'));called=6}}
  e.seen+=dt;e.last=[tg.x,tg.z];e.path=[];if(e.team==me.team&&tg!=me)tg.spotted=2;
  const want=Math.atan2(e.x-tg.x,e.z-tg.z),diff=Math.atan2(Math.sin(want-e.yaw),Math.cos(want-e.yaw));e.yaw+=Math.max(-7*dt,Math.min(7*dt,diff));
  if((e.flip=(e.flip||0)-dt)<0){e.flip=.25+Math.random()*.6;e.side=[-1,0,1][Math.random()*3|0]}
  const fx=(tg.x-e.x)/best,fz=(tg.z-e.z)/best,go=e.hp<35?-1:best>18?.8:best<7?-.5:0;
  if((e.side||go)&&!walk(e,-fz*(e.side||0)+fx*go,fx*(e.side||0)+fz*go,3.8,dt))e.side*=-1;
  e.t-=dt;
  if(e.seen>.45/e.skill&&Math.abs(diff)<.3&&e.t<=0){e.burst=(e.burst||0)+1;const awp=e.gun==10;e.t=awp?1.5:e.burst%4?.12:.35+Math.random()*.4;
   const d=Math.hypot(tg.x-e.x,tg.z-e.z);tracers.push([[e.x,1.5,e.z],[tg.x+Math.random()-.5,tg.y+1-(tg==me?me.crouch*.4:0)+Math.random()-.5,tg.z+Math.random()-.5],.05]);shotSound(e.gun||6,.5/(1+Math.hypot(me.x-e.x,me.z-e.z)/8),e.x,e.z);
   const acc=Math.min(.7,(.2+e.seen*.3)*e.skill)-d/110-(tg==me?Math.hypot(me.vx,me.vz)/40+me.crouch*.08:.05);
   if(Math.random()<Math.max(.05,acc)){const n=awp?90:(e.gun<4?12:e.gun<6?10:15)*(Math.random()<.08*e.skill?3:1);
    if(tg==me){hurtFrom=e;damage(n,e.gun|0,head);if(me.hp<=0){e.k++;die(e.name)}}else{tg.hitFrom=[e.x,e.z];tg.hp-=n;if(tg.hp<=0){tg.dead=match?1e9:3;tg.d++;e.k++;killNotice(e.name,tg.name,e.gun||6,head)}}}}
  continue}
 e.target=null;e.seen=0;e.t=Math.max(e.t,.1);
 if(match&&canAct(e)&&(e.team=='T'||alive('CT').length>0)){e.prog=(e.prog||0)+dt;
  if(e.prog>(e.team=='T'?3.2:7)){e.prog=0;if(e.team=='T')plant(e);else endRound('CT',e.name+' defused the bomb')}continue}
 e.prog=0;
 const important=match&&(bomb.carrier==e||bomb.on&&e.team=='CT');
 let goal=e.last&&!important?e.last:objective(e,i);
 if(!goal){if(!e.goal)e.goal=[Math.random()*56-28,Math.random()*56-28];goal=e.goal}
 if((e.re=(e.re||0)-dt)<0||!e.path.length){e.re=.8+Math.random()*.4;e.path=path(e.x,e.z,goal[0],goal[1])}
 const p=e.path[0]||goal,dx=p[0]-e.x,dz=p[1]-e.z,gap=Math.hypot(dx,dz);
 if(gap<.6){if(e.path.length){e.path.shift();continue}e.last=null;e.goal=null;e.yaw+=Math.sin(performance.now()/700+i)*dt*2;continue}
 e.yaw=Math.atan2(-dx,-dz);if(!walk(e,dx,dz,4.8,dt))e.path=[];
 if((e.stp=(e.stp||0)-dt)<0){e.stp=.34;const d=Math.hypot(me.x-e.x,me.z-e.z);if(d<16){const hear=.2/(1+d/5);botStep(e,hear)}}}
 called-=dt}
function drawBombStuff(now){for(const k in SITES){const[x,z]=SITES[k];for(const[ox,oz,w,d]of[[0,-3,6,.25],[0,3,6,.25],[-3,0,.25,6],[3,0,.25,6]])box(x+ox,.02,z+oz,w,.03,d,[.9,.25,.15]);
  const L=k=='A'?[[-.4,0,.2,1.4],[.4,0,.2,1.4],[0,.6,1,.2],[0,0,1,.2]]:[[-.4,0,.2,1.4],[.4,.35,.2,.5],[.4,-.35,.2,.5],[0,.6,.8,.2],[0,0,.8,.2],[0,-.6,.8,.2]];
  for(const[a,b,w,h]of L)box(x+a,4.6+b,z,w,h,.2,[1,.75,.2])}
 if(bomb.on||!bomb.carrier){box(bomb.x,.15,bomb.z,.55,.3,.38,[.35,.3,.12]);box(bomb.x,.31,bomb.z,.3,.05,.2,[.1,.1,.1]);box(bomb.x+.18,.35,bomb.z,.07,.07,.07,now%(bomb.on?400:1000)<150?[1,.1,.1]:[.3,0,0])}}
function matchHud(){const t=Math.max(0,Math.ceil(clock));
 $('top').textContent=`T ${wins.T}  (${alive('T').length} alive)    ${bomb.on&&phase=='live'?'💣 ':''}${t/60|0}:${String(t%60).padStart(2,'0')}    (${alive('CT').length} alive)  ${wins.CT} CT`;
 const need=me.team=='T'?PLANT:DEFUSE();
 $('prog').style.color=me.dead&&fastFwd?'#ffd27a':'#fff';
 hsAct(act>0?act/need:0,need-act);$('prog').textContent=act>0?'':canAct(me)?(me.team=='T'?'Press E to plant':'Hold E to defuse'):me.dead?`Spectating until next round  ·  [F] Fast-Forward: ${fastFwd?'ON (4x)':'OFF'}`:bomb.carrier==me&&performance.now()-(window.__bh||0)<5000?'You have the bomb: take it to A or B':'';
 $('score').textContent=['T','CT'].map(team=>team+(team==me.team?' (your team)':'')+'\n'+everyone().filter(p=>p.team==team).map(p=>`${p.dead?'✝ ':''}${p==me?'You':p.name}  ${p.k}/${p.d}`).join('\n')).join('\n')}
const COURT=B.slice(4),SMALL=JSON.parse(JSON.stringify(SPOT));
const outer=h=>[[0,-h-1,h*2+4,2,6],[0,h+1,h*2+4,2,6],[-h-1,0,2,h*2,6],[h+1,0,2,h*2,6]];
const row=z=>[[0,z],[-4,z+1],[4,z+1],[-8,z],[8,z]];
const MAPS=[
 {sand:[.82,.68,.45],wall:[.85,.69,.45],crate:[.62,.43,.2],shadow:[.5,.4,.27],sites:{A:[-44,-27],B:[44,-27]},palms:1,half:56,spots:{T:row(48),CT:row(-48)},
  boxes:[
   [-21.5,-28,25,20,6],[-21.5,5,25,30,7],[-21.5,35,25,14,5],[21.5,-30,25,16,5],[21.5,-1,25,26,6],[21.5,31,25,22,7],
   [-50,8,12,2,4],[-39,-6,10,2,4],[-53,26,6,6,3],[-37,17,2.5,2.5,1.2],[-45,32,3,3,2],[-36,-18,2,6,1.5],
   [-6,2,6,1.5,4],[6,2,6,1.5,4],[0,18,3,3,1.2],[-6,-16,3,3,2],[5,-28,2.5,2.5,1.2],[7,30,2,5,1.5],
   [50,2,12,2,4],[39,22,10,2,4],[36,-8,2,2,2],[52,-14,3,3,1.2],[44,34,2.5,2.5,1.2],
   [-48,-24,3,3,1.2],[-40,-31,2.5,2.5,2],[-47,-34,5,2,1.5],[-34,-42,2,6,3],[48,-24,3,3,1.2],[40,-31,2.5,2.5,2],[47,-34,5,2,1.5],[34,-42,2,6,3],
   [-18,43,8,1.5,1.5],[18,43,8,1.5,1.5],[-18,-43,8,1.5,1.5],[18,-43,8,1.5,1.5],
   [-54,-2,2,2,5],[-35,-2,2,2,5],[-8,24,2,2,5],[8,24,2,2,5],[-8,-22,2,2,5],[8,-22,2,2,5],[35,8,2,2,5],[54,8,2,2,5]],
  arches:[[-44.5,-2,19],[0,24,16],[0,-22,16],[44.5,8,19]],roofs:[[44.5,-1,21,14],[0,-4,18,6]]},
 {sand:[.82,.68,.45],wall:[.84,.68,.44],crate:[.62,.43,.2],shadow:[.5,.4,.27],sites:{A:[-21,-13],B:[21,-17]},palms:1,
  boxes:[[-11,-12,2,12,4],[-11,10,2,16,4],[11,-10,2,16,4],[11,12,2,12,4],[-6,-4,8,1.5,4],[6,-4,8,1.5,4],[0,8,2.5,2.5,1.2],[-8,2,2,2,2],[8,-14,3,3,1.2],
   [-24,4,12,2,4],[-20,-19,2.5,2.5,1.2],[-26,-12,3,3,2],[22,-6,12,2,4],[25,-19,3,3,1.2],[18,-24,2,2,2],[20,12,4,4,1.2],[-18,16,2.5,2.5,1.2]]},
 {sand:[.76,.65,.47],wall:[.78,.62,.46],crate:[.66,.45,.2],shadow:[.47,.39,.28],sites:{A:[-22,-14],B:[21,-22]},palms:1,boxes:COURT},
 {sand:[.48,.49,.5],wall:[.45,.52,.6],crate:[.62,.47,.24],shadow:[.28,.29,.31],sites:{A:[-18,-18],B:[18,-18]},palms:0,
  boxes:[[-18,-6,3,10,3],[-9,6,10,3,3],[0,-8,3,10,3],[9,6,10,3,3],[18,-6,3,10,3],[-22,12,6,3,3],[22,12,6,3,3],[-6,-17,2,2,1.2],[6,-17,2,2,1.2],[0,16,3,3,1.2],[-25,-18,2.5,2.5,2],[25,-18,2.5,2.5,2]]}];
let theme,mapNo=0;

function loadMap(n){mapNo=n;theme=MAPS[n];FL=theme.F||null;NC=theme.nc||2;HALF=theme.half||30;Object.assign(SPOT,theme.spots||SMALL);B.length=0;B.push(...outer(HALF).map(b=>{if(FL)b[4]=FL.top+6;return b}),...theme.boxes);Object.assign(SITES,theme.sites);grid();
 for(const b of document.querySelectorAll('button[data-m]'))b.classList.toggle('on',+b.dataset.m==n)}
for(const b of document.querySelectorAll('button[data-m]'))b.addEventListener('click',e=>{e.stopPropagation();if(ws&&typeof hsRoomJoined!=='undefined'&&hsRoomJoined)return;loadMap(+b.dataset.m);if(match)startMatch()});
let lastYaw=0,lastPit=0;const sway={x:0,y:0},puffs=[];
function limbV(o,r,a,b,t,c){for(let i=0;i<=18;i++){const k=i/18;part(o,r,a.map((v,j)=>v+(b[j]-v)*k),[t*(1+k*.2),t*(1+k*.2),t*1.2],c,0,BALL)}}
function drawEffects(dt){
 for(let i=tracers.length-1;i>=0;i--){const t=tracers[i],[a,b]=t,v=b.map((x,j)=>x-a[j]),l=Math.hypot(...v)||1,yaw=Math.atan2(-v[0],-v[2]),pit=Math.asin(v[1]/l);
  if(!t.hit){t.hit=1;for(let k=0;k<5;k++)puffs.push({p:[...b],v:[Math.random()*2-1,Math.random()*2,Math.random()*2-1],t:.35})}
  const len=Math.min(l,5),k=.3+Math.random()*.6,at=a.map((x,j)=>x+v[j]*k);part(at,yaw,[0,0,0],[.018,.018,len*.5],[1,.88,.45],0,CYL,pit,-1);
  if((t[2]-=dt)<0)tracers.splice(i,1)}
 for(let i=puffs.length-1;i>=0;i--){const p=puffs[i];p.v[1]-=6*dt;p.p=p.p.map((x,j)=>x+p.v[j]*dt);const s=.03+p.t*.14;box(...p.p,s,s,s,[.85,.74,.52],0,BALL);if((p.t-=dt)<0)puffs.splice(i,1)}}
function drawWorld(){const t=theme,dim=(c,k)=>c.map(v=>v*k);
 box(0,-.5,0,HALF*2+2,1,HALF*2+2,t.sand,1);box(0,-.7,0,400,1,400,dim(t.sand,.85),1);
 B.forEach((b,i)=>{const[x,z,w,d,h]=b,crate=i>=4&&h<=2;if(b[5])return;
  if(crate){box(x,h/2,z,w,h,d,t.crate,3);box(x,h+.02,z,w*.8,.05,d*.8,dim(t.crate,.8),1);return}
  box(x,h/2,z,w,h,d,t.wall,2);
  box(x,.25,z,w+.15,.5,d+.15,dim(t.wall,.6),1);
  box(x,h+.1,z,w+.3,.2,d+.3,dim(t.wall,.68),1);
  const long=w>d,len=long?w:d;
  for(let k=-len/2+.4;k<=len/2;k+=i<4?(len-.8)/Math.round(len/8):len-.8)box(x+(long?k:0),h/2+.15,z+(long?0:k),long?.6:w+.35,h+.3,long?d+.35:.6,dim(t.wall,.88),2)});
 drawDetail();
 drawJunk();
 for(let k=0;k<(HALF+6)/6+1;k++){const R=HALF+10,a=-HALF-6+k*12,h=8+(k*5%7),c=dim(t.wall,.8+k%3*.1);
  for(const[x,z]of[[a,-R],[-a,R],[-R,-a],[R,a]]){if(!near(x,z,80))continue;box(x,h/2,z,8,h,8,c,2);box(x,h+.3,z,8.6,.6,8.6,dim(c,.7),1);
   if(k%3==1){box(x,h+1.2,z,4.4,1.4,4.4,[.8,.72,.55],1);box(x,h+1.9,z,4,3.4,4,[.84,.76,.58],1,BALL)}
   const front=Math.abs(z)==R;for(const o of[-2,2])box(front?x+o:x-Math.sign(x)*4.05,h-2,front?z-Math.sign(z)*4.05:z+o,front?1.2:.1,1.8,front?.1:1.2,[.14,.12,.1])}}
 if(t.palms)for(const[x,z]of[[-3,-.6],[-3,.45],[3,-.25],[3,.65],[-.45,-3],[.5,3]].map(([a,b])=>[a*(Math.abs(a)==3?1:HALF)+(Math.abs(a)==3?Math.sign(a)*HALF:0),b*(Math.abs(b)==3?1:HALF)+(Math.abs(b)==3?Math.sign(b)*HALF:0)])){
  for(let k=0;k<8;k++)part([x+k*k*.012,k+.5,z],0,[0,0,0],[.55-k*.028,.55-k*.028,1.05],[.45,.32,.18],1,CYL,1.5708);
  for(let k=0;k<6;k++){const r=k*1.047;part([x+.7,8.2,z],r,[0,0,-1.2],[.7,.12,2.4],[.24,.47,.18],1);part([x+.7,8.2,z],r,[0,-.35,-2.8],[.45,.1,1.2],[.2,.4,.15],1)}}
 box(me.x-45,75,me.z-30,8,8,8,[1,.96,.75],0,BALL,-1)}
loadMap(Math.floor(Math.random()*MAPS.length));
