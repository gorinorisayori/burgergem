// ============ rules and views after CS2: overtime, fall damage, watching team mates (first person, switching), taking over a bot, slow motion on the shot that wins the round ============
// ---------- overtime: 12-12 (Wingman 8-8) is not decided by one round. blocks of six, first to four, sides change after three, $10000 each ----------
let otN=0,needBase=0;
const otMoney=()=>{money=window.HS_DEV_BUILD?Infinity:10000;for(const e of Object.values(others))if(e.bot){e.money=10000;e.lossN=0;e.keep=false}};
const otEnd=()=>{if(needBase){winsNeed=needBase;needBase=0}otN=0};
newRound=(f=>()=>{let t='';if(match&&!dm&&!(window.hsNetClient&&hsNetClient())){const a=wins.T||0,b=wins.CT||0;
  if(a==b&&a==winsNeed-1&&a>0&&(needBase||winsNeed==13||winsNeed==9)){needBase=needBase||winsNeed;winsNeed+=3;otN++;resetSide();otMoney();t='OVERTIME '+otN+'\nFirst to '+winsNeed+'  -  $10000 each'}
  else if(otN&&a+b==2*(winsNeed-4)+3){halftime();otMoney();t='OVERTIME '+otN+'  -  SIDES SWAPPED\nYou are now '+(me.team=='T'?'a TERRORIST':'a COUNTER-TERRORIST')}
  if(t&&onRoom()&&hsRoomHost)send({t:'ot',n:otN,need:winsNeed,x:t.split('\n')[0]})}
 f();if(t)announce(t,6)})(newRound);
window.hsOtNet=m=>{if(!needBase)needBase=winsNeed;otN=m.n|0;winsNeed=m.need|0;setTimeout(()=>{money=window.HS_DEV_BUILD?Infinity:10000;announce(String(m.x||'OVERTIME').slice(0,60)+'\n$10000 each',6)},300)};
startMatch=(f=>()=>{otEnd();f()})(startMatch);finishMatch=(f=>()=>{const w=wins,n=winsNeed;otEnd();f()})(finishMatch);{const q=window.hsQuitMatch;if(q)window.hsQuitMatch=()=>{otEnd();q()}}

// ---------- falling hurts: safe up to 5.3 m, deadly from 16 m, armour does not help (Source: 580 and 1024 units a second) ----------
{const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='#ecb548';x.beginPath();x.arc(128,26,13,0,7);x.fill();x.lineWidth=13;x.lineCap='round';x.strokeStyle='#ecb548';x.beginPath();x.moveTo(128,48);x.lineTo(124,78);x.moveTo(127,52);x.lineTo(96,30);x.moveTo(127,52);x.lineTo(162,34);x.moveTo(124,78);x.lineTo(98,102);x.moveTo(124,78);x.lineTo(150,104);x.stroke();x.lineWidth=6;x.beginPath();x.moveTo(70,118);x.lineTo(186,118);x.stroke();ICON.fall=c.toDataURL()}
window.hsFall=v=>{if(me.dead||!started||typeof kz!='undefined'&&kz||warm)return;const n=(v-14.5)*9.01;if(n<1)return;hurtFrom=null;me.hp-=n;hurt=Math.min(1,.35+n/80);shake=Math.min(1,shake+n/60);hsFx('body',1.2,{rate:1.12,wet:.05});if(me.hp<=0)die('The fall','fall')};

// ---------- watching: a click goes to the next team mate, a right click back, SPACE changes between their eyes and over the shoulder ----------
let specI=0,specEye=true,specWho=null;const specList=()=>Object.values(others).filter(e=>!e.dead&&e.team==me.team);
const hsSpec=()=>{const l=specList();if(!l.length)return specWho=null;if(!l.includes(specWho))specWho=l[specI%l.length];return specWho};
const specGo=d=>{const l=specList();if(l.length<2)return;specI=(l.indexOf(specWho)+d+l.length)%l.length;specWho=l[specI];snd(700,.03,.1,'square')};
const watching=()=>started&&match&&me.dead&&!dm&&!kc&&!!specWho&&$('menu').style.display=='none';
addEventListener('mousedown',e=>{if(!watching()||!active()||e.target.closest&&e.target.closest('button'))return;if(e.button==0)specGo(1);else if(e.button==2)specGo(-1)});
addEventListener('keydown',e=>{if(!watching()||e.repeat)return;if(e.code=='Space'){specEye=!specEye;e.preventDefault()}else if(e.code=='KeyE'&&canTake(specWho)){e.stopImmediatePropagation();takeOver(specWho)}});
const SE={who:null,x:0,y:0,z:0,yaw:0,pit:0,vx:0,vz:0,sp:0,sx:0,sy:0,w:-1,dr:0,cr:0};
camHooks.push((V,dt,now,spec)=>{if(spec&&!kc&&!specEye){const h=V.hide,C=V.cam;V.hide=q=>q!==spec&&Math.hypot((q.x??1e9)-C.x,(q.z??1e9)-C.z)<1.1||h&&h(q)}if(!spec||kc||!specEye||dm){SE.who=null;return}const e=spec,S=SE,eh=1.6-(e.crouch||0)*.45,ey=(e.y||0)+eh;if(S.who!==e)Object.assign(S,{who:e,x:e.x,y:ey,z:e.z,yaw:e.yaw,pit:e.pit||0,sp:0,w:e.gun,dr:0,px:e.x,pz:e.z});
 const a=1-Math.exp(-dt*16),b=1-Math.exp(-dt*11),dy=Math.atan2(Math.sin(e.yaw-S.yaw),Math.cos(e.yaw-S.yaw)),y0=S.yaw,p0=S.pit;S.yaw+=dy*b;S.pit+=((e.pit||0)-S.pit)*b;S.y+=(ey-S.y)*a;
 const vx=dt>0?(e.x-S.px)/dt:0,vz=dt>0?(e.z-S.pz)/dt:0;S.px=e.x;S.pz=e.z;S.vx+=(vx-S.vx)*b;S.vz+=(vz-S.vz)*b;S.x+=(e.x-S.x)*Math.min(1,a*2);S.z+=(e.z-S.z)*Math.min(1,a*2);const sp=Math.min(8,Math.hypot(S.vx,S.vz));S.bob=(S.bob||0)+dt*sp*1.55;
 if(S.w!==e.gun){S.w=e.gun;S.dr=0}S.dr=Math.min(1.4,S.dr+dt);const since=e.shotT?(now-e.shotT)/1000:9,w=e.gun??6,kk=Math.max(0,1-since*8);S.sx+=(Math.max(-.035,Math.min(.035,-(S.yaw-y0)*.35))-S.sx)*b;S.sy+=(Math.max(-.03,Math.min(.03,(p0-S.pit)*.3))-S.sy)*b;
 Object.assign(V.cam,{x:S.x,y:S.y,z:S.z,yaw:S.yaw,pit:S.pit+kk*.012,roll:0,fov:FOV});V.bob=S.bob;const h=V.hide;V.hide=q=>q===e||h&&h(q);const th=e.thrT?(now-e.thrT)/1000:9;
 V.vm={c4:false,w,skin:V.skinOf?V.skinOf(e,w):null,at:V.attOf?V.attOf(e,w):0,stk:null,ads:0,reload:e.rel>0?Math.max(0,Math.min(.999,1-e.rel/2.2)):0,inspect:0,speed:sp,ground:true,sx:S.sx,sy:S.sy,land:0,crouch:e.crouch||0,kick:kk,kr:Math.sin((e.shotT||0)*.01),draw:Math.min(1,S.dr/.45),rack:S.dr<1.4&&S.dr>0?S.dr/1.4:-1,drawn:S.dr,vy:0,side:(S.vx*Math.cos(S.yaw)-S.vz*Math.sin(S.yaw))/7.3,nade:th<1.1?{k:e.thrK||'he',t:th<.4?Math.min(.115,th):th-.4+.115}:null,empty:false,was:false,shots:Math.round((e.shotT||0)/50)%100,cycle:since/Math.max(.3,W[w][2]),swing:9,heavy:false,alt:0,flash:since<.05?.05:0,sil:/^(USP|M4)$/.test(W[w][0])||!!(V.attOf&&V.attOf(e,w)&2),ct:(e.look||e.team)=='CT',look:e.skin|0}});
// who you watch: name, health, gun, and what the keys do
const spb=document.createElement('div');spb.id='specbar';document.body.insertBefore(spb,$('menu'));let spKey='';
frame=(f=>now=>{f(now);const on=watching(),e=specWho,tk=on&&canTake(e),k=on?[e.name,e.gun,e.team,fastFwd,tk,specEye,document.body.dataset.touch,document.body.dataset.side].join():'';if(k==spKey)return;spKey=k;spb.className=on?'on '+((e.look||e.team)=='CT'?'ct':'t'):'';document.body.dataset.spec=on?1:0;if(!on)return;document.body.style.setProperty('--sc',pcOf(e));const sk=V4.skinOf&&V4.skinOf(e,e.gun);
 const T=document.body.dataset.touch=='1';spb.innerHTML=`<div class="cd"><div><b></b><span>${e.bot?'BOT':(e.team=='CT'?'COUNTER-TERRORIST':'TERRORIST')}</span></div><i style="background-image:url(${pfpOf(e,false)})"></i><div><b>${W[e.gun]?W[e.gun][0]:''}</b><span class="sk_">${sk&&sk.n&&sk.p?sk.n:''}</span></div></div><p>${tk?`<u${T?' data-k="KeyE"':''}>${T?'':'<kbd>E</kbd>'} play as this bot</u>`:''}<u${T?' data-k="next"':''}>${T?'':'<kbd>CLICK</kbd>'} next player</u><u${T?' data-k="Space"':''}>${T?'':'<kbd>SPACE</kbd>'} ${specEye?'over the shoulder':'first person'}</u>${!onRoom()?`<u${T?' data-k="KeyF"':''}>${T?'':'<kbd>F</kbd>'} fast-forward${fastFwd?': ON (4x)':''}</u>`:''}</p>`;spb.querySelector('b').textContent=e.name})(frame);
spb.addEventListener('pointerdown',e=>{const u=e.target.closest('u[data-k]');if(!u)return;e.stopPropagation();e.preventDefault();const k=u.dataset.k;if(k=='next')specGo(1);else for(const t of['keydown','keyup'])document.body.dispatchEvent(new KeyboardEvent(t,{code:k,bubbles:true,cancelable:true}))},true);

// ---------- dead with a bot still alive (only without other people): press E and go on as that bot ----------
const canTake=e=>!!e&&e.bot&&!e.dead&&match&&!dm&&phase=='live'&&!onRoom()&&me.dead>0;
function takeOver(e){if(!canTake(e))return;kc=null;kcHint.style.display='none';const g=e.gun||1,sec=slotOf(g)==0?(me.team=='CT'?2:1):g;own=new Set([0,sec,g]);res[g]=wx(g)[8];ammo[g]=Math.max(1,Math.min(W[g][3],e.clip>0?e.clip:W[g][3]));if(sec!=g){res[sec]=wx(sec)[8];ammo[sec]=W[sec][3]}
 armor=e.ar|0;helmet=!!e.helm;hasKit=me.team=='CT';const u=e.util||{};nades=u.he|0;flashes=u.fl|0;molos=u.mo|0;smk=u.sm|0;dec=0;
 Object.assign(me,{x:e.x,y:e.y||0,z:e.z,yaw:e.yaw,pit:e.pit||0,vx:0,vy:0,vz:0,crouch:e.crouch||0,hp:Math.max(1,e.hp),dead:0,hb:e.hb,_d:0,tk:e});me.w=g;drawT=1;rackT=9;reload=0;scope=false;mouse=false;punch.x=punch.y=jolt.x=jolt.y=0;recI=0;
 e.dead=1e9;e.took=true;e.rag=null;e.target=null;if(bomb.carrier==e)bomb.carrier=me;fastFwd=false;announce('You are now playing as '+e.name,2.5);snd(980,.12,.25,'triangle')}
newRound=(f=>()=>{if(me.tk){me.tk=null;me.dead=1e9}for(const e of Object.values(others))e.took=false;f()})(newRound);
die=(f=>(...a)=>{const t=me.tk,was=me.dead;f(...a);if(t&&!was&&me.dead){me.d--;t.d++}})(die);

// ---------- the shot that ends a round plays out slowly (never online) ----------
let slowT=0,lastKill=0,slowOn=true;try{slowOn=localStorage.getItem(KEY('hs_slow'))!=='0'}catch(e){}
killHooks.push(()=>{lastKill=performance.now()});
endRound=(f=>(w,why)=>{const was=phase;f(w,why);if(was!='over'&&phase=='over'&&slowOn&&!onlinePlay&&!fastFwd&&/eliminated/.test(why||'')&&performance.now()-lastKill<250)slowT=1.05})(endRound);
frame=(f=>now=>{if(slowT>0){const el=Math.min(50,now-last)/1000;slowT-=el;const k=slowT>.4?.28:.28+.72*(1-Math.max(0,slowT)/.4);last=now-(now-last)*k}f(now)})(frame);
{const row=document.createElement('div');row.className='row';row.innerHTML='<label>SLOW MOTION</label><span id="slowR"><button class="chip" data-v="1">On the last kill of a round</button><button class="chip" data-v="0">Off</button></span>';const mk=()=>row.querySelectorAll('button').forEach(b=>b.classList.toggle('on',(b.dataset.v=='1')==slowOn));row.querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();slowOn=b.dataset.v=='1';try{localStorage.setItem(KEY('hs_slow'),slowOn?'1':'0')}catch(_){}mk()});mk();const t=$('todR');t&&t.closest('.row').after(row)}
// numbers and a cross when you hit somebody: CS2 has none, so they are off until you switch them on
let hitMarks=false;try{hitMarks=localStorage.getItem(KEY('hs_marks'))=='1'}catch(e){}
{const row=document.createElement('div');row.className='row';row.innerHTML='<label>HIT MARKS</label><span id="markR"><button class="chip" data-v="0">Off, like CS2</button><button class="chip" data-v="1">Numbers and a cross on every hit</button></span>';const bs=row.querySelectorAll('button'),mk=()=>bs.forEach(b=>b.classList.toggle('on',(b.dataset.v=='1')==hitMarks));bs.forEach(b=>b.onclick=e=>{e.stopPropagation();hitMarks=b.dataset.v=='1';try{localStorage.setItem(KEY('hs_marks'),hitMarks?'1':'0')}catch(_){}mk()});mk();const t=$('slowR');t&&t.closest('.row').after(row)}
