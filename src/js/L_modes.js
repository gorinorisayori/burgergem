// ============ more ways to play, all after CS2: Arms Race, Retakes, Wingman, bhop courses, warmup, Zeus, missions, CS Rating, death cam ============
// MODE: bomb | dm | ar (arms race) | rt (retakes) | wm (wingman) | kz (bhop course). Solo modes with bots; online rooms keep Bomb Defusal and Deathmatch.
let MODE='bomb',warm=false;
const MODES_UI=[['bomb','Bomb Defusal'],['dm','Deathmatch'],['ar','Arms Race'],['wm','Wingman'],['rt','Retakes'],['kzf','Bhop Free Roam'],['kz','Bhop Timed'],['surf','Surf'],['pr','Practice']];
const isMode=m=>MODE==m&&!(onlinePlay&&hsRoomJoined);
{const box=$('modes');box.innerHTML=MODES_UI.map(([k,n],i)=>`<button class="chip${i?'':' on'}" data-g="${i}" data-mode="${k}">${n}</button>`).join('');
 for(const b of box.querySelectorAll('button'))b.onclick=()=>{MODE=b.dataset.mode;dm=MODE=='dm'||MODE=='ar';box.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x==b))}}

// ---------- Arms Race: a kill moves you to the next gun, a knife kill knocks the victim back one, a kill with the golden knife wins ----------
const AR_LIST=['M4','AK-47','SG 556','G3A3','AWP','Auto Sniper','P90','MP5','MAC-10','Shotgun','LMG','Scout','Deagle','Revolver','Tec-9','USP','Glock','Knife'].map(widx).filter(i=>i>=0);
const arOn=()=>match&&dm&&isMode('ar')&&!warm;
const arGun=p=>AR_LIST[Math.min(AR_LIST.length-1,p.arL|0)];
function arGive(p){const g=arGun(p);if(p==me){own.clear();own.add(0);if(g){own.add(g);ammo[g]=W[g][3];res[g]=wx(g)[8]}pick(g)}else{p.gun=g||widx('Glock');p.clip=W[p.gun][3]}}
let arWin=null,dmLimit0=dmLimit;
startDM=(f=>function(){f();if(!isMode('ar')||warm)return;dmLimit=1e9;arWin=null;for(const p of everyone()){p.arL=0;arGive(p)}clock=900;announce('ARMS RACE  -  a kill for every gun, finish with the golden knife',5)})(startDM);
dmSpawn=(f=>p=>{f(p);if(arOn())arGive(p)})(dmSpawn);
const byName=n=>{n=String(n||'').replace(/ \(headshot\)$/,'');return n==name?me:Object.values(others).find(e=>e.name==n)};
killNotice=(f=>function(killer,victim,weapon,head){f.apply(this,arguments);try{hsKilled(byName(killer),byName(victim),weapon,head||/ \(headshot\)$/.test(String(killer)))}catch(e){console.error(e)}})(killNotice);
// every kill passes through here: Arms Race levels, missions
const killHooks=[];function hsKilled(k,v,w,head){for(const h of killHooks)h(k,v,w,head)}
killHooks.push((k,v,w)=>{if(!arOn()||!k||k==v||arWin)return;const last=(k.arL|0)>=AR_LIST.length-1;
 if(v&&w===0&&(v.arL|0)>0){v.arL--;if(v==me)say('Knifed! Back to the '+W[arGun(me)][0])}
 if(last){arWin=k;dmOver=8;announce((k==me?'YOU WIN':k.name+' WINS')+'  -  golden knife kill',8);snd(660,.5,.3,'square');return}
 k.arL=(k.arL|0)+1;const g=arGun(k);if(k==me){arGive(me);say(g?'Level '+(me.arL+1)+': '+W[g][0]:'Last level: the golden knife');if(AR_LIST.length-me.arL<=1)announce('KNIFE LEVEL',2)}else{k.gun=g||widx('Glock');k.clip=W[k.gun][3]}});
matchStep=(f=>dt=>{if(arOn()){drops.length=0;money=0;buying=false;if(!arWin&&clock<=dt&&dmOver<=0){arWin=everyone().sort((a,b)=>(b.arL|0)-(a.arL|0)||b.k-a.k)[0];dmOver=8;announce((arWin==me?'YOU WIN':arWin.name+' WINS')+'  -  highest level',8)}}f(dt)})(matchStep);
matchHud=(f=>()=>{f();if(!arOn())return;const all=everyone().sort((a,b)=>(b.arL|0)-(a.arL|0)||b.k-a.k),g=arGun(me),n=AR_LIST[(me.arL|0)+1],t=Math.max(0,Math.ceil(clock));
 $('top').textContent=`ARMS RACE    ${t/60|0}:${String(t%60).padStart(2,'0')}    LEVEL ${(me.arL|0)+1}/${AR_LIST.length}  ${g?W[g][0]:'GOLDEN KNIFE'}${n!==undefined?'  ›  next '+(n?W[n][0]:'Golden Knife'):''}`;
 $('score').textContent=all.map((p,i)=>`${i+1}. ${p==me?'You':p.name}  lvl ${(p.arL|0)+1}  ${p.k}/${p.d}`).join('\n')})(matchHud);
// the result screen sorts by kills: in Arms Race the winner is whoever got the knife kill
finishMatch=(f=>()=>{if(!(MODE=='ar'&&dm&&arWin)){dmLimit=dmLimit0;return f()}const ks=everyone().map(p=>[p,p.k]);for(const[p]of ks)p.k=(p==arWin?1e6:0)+(p.arL|0)*1000+p.k;const mk=ks.find(x=>x[0]==me)[1];arWin=null;dmLimit=dmLimit0;f();me.k=mk;const r=$('result').querySelector('span');if(r)r.textContent=r.textContent.replace(/^\d+ kills/,mk+' kills')})(finishMatch);

// ---------- Bhop course (KZ): platforms high above the map, timer from the start pad, checkpoints, R goes back to the last one ----------
let kz=null;const kzOn=()=>started&&kz&&(isMode('kz')||isMode('kzf')),kzFree=()=>MODE=='kzf';
// Bhop courses: about 4 minutes each, out in open sky (the town is hidden while you're on a course).
// A course is 5 lanes; each lane is a stage with its own kind of section, after the stages of popular bhop maps
// (bhop_badges' colourful block stages, bhop_eazy's long wide platforms, big climbing and dropping stages).
// The end of a lane is a gold checkpoint, and a few side hops carry you over to the next lane.
let KZS='weave';
const KZPLAN={weave:[['Warm-up','gentle zig curve zig'],['Weave','zig wide curve wide zig'],['Steps','stairs zig drop stairs arc'],['Long Jumps','long zig long split long'],['Finale','wide stairs tiny drop curve arc']],
 blocks:[['First Blocks','gentle tiny zig tiny'],['Rainbow Road','tiny curve tiny wide'],['Split Paths','split tiny split zig tiny'],['Tiny Tiles','tiny tiny arc tiny zig'],['The Badge','tiny stairs tiny wide tiny arc']],
 eazy:[['Stroll','gentle gentle long'],['Meadow','gentle curve long gentle'],['Bridges','long split gentle long'],['Hilltop','gentle arc gentle curve'],['Home Run','long curve split long arc']],
 cliff:[['Base Camp','gentle stairs drop'],['The Climb','stairs stairs arc stairs'],['Waterfall','drop long drop zig drop'],['Ledges','stairs long arc drop long'],['Summit','stairs arc stairs drop long arc']]};
const RAIN=[[1,.38,.38],[1,.68,.25],[1,.93,.32],[.42,.88,.46],[.36,.7,1],[.66,.48,1]];
const KZST={weave:{lanes:['zig','stairs','wide','drop','long'],col:[[.45,.55,.95],[.62,.47,.92],[.36,.7,.95],[.56,.5,.88],[.42,.6,.92]],deco:'pillar',dc:[.5,.56,.85]},
 blocks:{lanes:['tiny','zig','tiny','wide','tiny'],col:'rainbow',sq:1,deco:'pillar',dc:[.92,.92,.95]},
 eazy:{lanes:['gentle','long','gentle','long','gentle'],col:[[.93,.95,.98],[.66,.93,.86],[.93,.95,.98],[.66,.93,.86],[.93,.95,.98]],big:1.15,deco:'none'},
 cliff:{lanes:['stairs','drop','stairs','long','drop'],col:[[.62,.6,.57],[.58,.46,.36],[.62,.6,.57],[.58,.46,.36],[.62,.6,.57]],hi:24,deco:'rock'}};
function kzBuild(){const ST=KZST[KZS]||KZST.weave;let s=1234+mapNo*977+KZS.length*131;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 const CS=csMove(),G=CS?1.3:1.85,GAP=CS?2.2:3.6,LANES=5,LL=CS?370:620,SP=36,top=20,pads=[],deco=[],colOf=(ln,k)=>ST.col=='rainbow'?RAIN[k%6]:ST.col[ln];
 const add=(x,z,h,w,L,alongX,cp,c)=>pads.push({x,z,h,w,l:L,sx:alongX?L:w,sz:alongX?w:L,cp,c});
 let x=-(LANES-1)*SP/2,z=-LL/2,h=top+4,side=1;add(x,z,h,5.5,7,false,1);
 // every lane is a planned stage: its sections come in a set order, from a gentle start to a harder finale,
 // each section taking an equal share of the lane, and pads get a little smaller toward the end of the stage
 const PLAN=KZPLAN[KZS]||KZPLAN.weave,SEC=[[.45,.55,.95],[.62,.47,.92],[.36,.7,.95],[.95,.55,.4],[.45,.85,.6],[.9,.45,.65]],names=[];
 for(let ln=0;ln<LANES;ln++){const d=ln%2?-1:1,cx=-(LANES-1)*SP/2+ln*SP,[nm,secs]=PLAN[ln],list=secs.split(' '),zA=z,zB=d>0?LL/2-24:-LL/2+24;names.push(nm);let n=0,seg='zig',sec=-1,ph=r()*6;
  while(d>0?z<zB:z>zB){const q=Math.max(0,Math.min(.999,(z-zA)/(zB-zA))),k=q*list.length|0;if(k!=sec){sec=k;seg=list[k]}const shrink=1-.14*q;
   const c=ST.col=='rainbow'?RAIN[pads.length%6]:ST.col=='sec'?SEC[sec%6]:(sec%2?SEC[(sec+ln)%6].map((v,q)=>v*.35+ST.col[ln][q]*.65):ST.col[ln]);
   if(seg=='arc'){// a climbing half circle of pads, out to one side and back
    const pv=pads[pads.length-1],R=(3.6+GAP*G)/(2*Math.sin(Math.PI/12)),sgn=pv.x>cx?-1:1,R0=Math.max(R,(pv.l+3.6)/2+GAP);
    for(let q=1;q<=6;q++){const a=Math.PI*q/6,px=pv.x+sgn*R*.8*Math.sin(a),pz=pv.z+d*(R0-R+R*(1-Math.cos(a)));h=Math.min(top+(ST.hi||10)+4,h+.45);add(px,pz,h,3.6,3.6,false,0,c)}
    x=pads[pads.length-1].x;z=pads[pads.length-1].z;continue}
   if(seg=='split'){// two lines side by side: take either one
    const pv=pads[pads.length-1],st0=Math.max(3.8*G,(3.6+pv.l)/2+GAP);z+=d*st0;add(cx-6,z,h,3.4,4.2,false,0,c);add(cx+6,z+d*.01,h,3.4,4.2,false,0,c.map(v=>v*.8));x=cx+6;continue}
   n++;side=-side;let st=3.6+r()*1.2,w=3.8,dh=r()<.5?.3:-.3,amp=3.5+r()*2.5,tx=null;
   if(seg=='zig')amp=5+r()*3;if(seg=='wide')amp=8+r()*2;if(seg=='gentle')amp=2+r()*2;if(seg=='curve'){ph+=.55;tx=cx+9*Math.sin(ph)}
   if(seg=='stairs'){dh=.55+r()*.3;st=3.1+r()*.7;if(h>=top+(ST.hi||10)-1)dh=-4}
   if(seg=='drop'){dh=n%6==0?3.2:-.6-r()*.4;st=4.2+r()*.9}
   if(seg=='long'){st=5.4+r()*1.2;w=4.5}if(seg=='tiny'){w=2.6+r()*.4;st=3.3+r()*.8}
   w*=(ST.big||1)*shrink;const L=ST.sq||seg=='tiny'?w:Math.min(7.5,w*1.75),pv=pads[pads.length-1];st=Math.max(st*G,(L+pv.l)/2+GAP);
   const lim=st*.7,want=tx!=null?tx:cx+side*amp,nx=pv.x+Math.max(-lim,Math.min(lim,want-pv.x)),dz0=Math.sqrt(st*st-(nx-pv.x)**2),dz=Math.abs(nx-pv.x)<(w+pv.w)/2+GAP?Math.max(dz0,(L+pv.l)/2+GAP):dz0;
   x=nx;z+=d*dz;h=Math.max(top,Math.min(top+(ST.hi||10),h+dh));add(x,z,h,w,L,false,0,c)}
  // lane end: a gold checkpoint, then side hops over to the next lane
  {const pv=pads[pads.length-1];z+=d*((pv.l+6.5)/2+GAP);x=cx;add(x,z,h,5.2,6.5,false,1)}
  if(ln<LANES-1){const steps=Math.ceil(SP/(CS?6.5:9));for(let k=1;k<steps;k++){x=cx+SP*k/steps;add(x,z+(k%2?2:-2),h,3.6,4,true,0,colOf(ln,k))}}}
 pads[pads.length-1].cp=1;
 // a pad that crowds a later pad (not the one right after it) is made smaller, so every jump has clear air around it
 for(let pass=0;pass<4;pass++)for(let i=0;i<pads.length;i++)for(let j=i+2;j<Math.min(pads.length,i+14);j++){const A=pads[i],Q=pads[j];if(Math.abs(A.h-Q.h)>3||A.cp&&Q.cp)continue;const gx=Math.abs(A.x-Q.x)-(A.sx+Q.sx)/2,gz=Math.abs(A.z-Q.z)-(A.sz+Q.sz)/2;if(Math.max(gx,gz)<1.2){const T=Q.cp?A:Q;if(T.cp)continue;T.sx=Math.max(2.2,T.sx*.8);T.sz=Math.max(2.2,T.sz*.8);T.w=Math.min(T.sx,T.sz);T.l=Math.max(T.sx,T.sz)}}
 return{names,pads,deco,top,cp:0,t:0,run:false,best:+(localStorage.getItem('hs_kz_'+KZS+mapNo+(csMove()?'':'_arc'))||0),fin:0}}
function kzSpawn(i){const p=kz.pads[i];Object.assign(me,{x:p.x,z:p.z,y:p.h,vx:0,vy:0,vz:0,dead:0,hp:100});const n=kz.pads[i+1];if(n){me.yaw=Math.atan2(-(n.x-p.x),-(n.z-p.z));me.pit=-.25}}
function startKZ(){match=false;dm=false;for(const k in others)delete others[k];loadMap(mapNo);B.length=0;kz=kzBuild();for(const p of kz.pads)B.push([p.x,p.z,p.sx,p.sz,p.h,'kzpad',p.h-.6,{c:p.c,cp:!!p.cp}]);const cs=courseScene('kz',KZS,kz);B.push([0,0,-1,-1,0,'deco',0,{list:kz.deco.concat(cs.deco)}]);kz.n0=0;HS3.setMap(mapNo,{course:1,sites:{},look:cs.look},B,HALF);
 own.clear();own.add(0);me.w=0;money=0;me.team='CT';kzSpawn(0);announce(kzFree()?'BHOP FREE ROAM  -  no timer\nR: back to the last platform':'BHOP TIMED  -  '+(kz.pads.length-1)+' jumps, '+kz.pads.slice(1).filter(p=>p.cp).length+' checkpoints\nR: back to checkpoint',5)}
const kzEnd=()=>{if(!kz)return;kz=null;loadMap(mapNo);HS3.setMap(mapNo,theme,B,HALF);hud.kz.style.display='none'};
const hud={kz:Object.assign(document.createElement('div'),{id:'kzhud'})};hud.kz.className='g3';hud.kz.style.display='none';document.body.append(hud.kz);
const fmtT=t=>{const m=t/60|0,s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(2)};
addEventListener('keydown',e=>{if(!kzOn()||e.repeat)return;if(e.code=='KeyR'){e.stopImmediatePropagation();if(kz.fin){kz.fin=0;kz.cp=0;kz.t=0;kz.run=false}kzSpawn(kz.cp)}},true);
{const f0=frame;frame=function(now){f0(now);if(!kzOn()){if(kz&&!started)kzEnd();return}if(hsPaused())return;const dt=Math.min(.03,(now-(kz.last||now))/1000);kz.last=now;
 const on=kz.pads.findIndex(p=>me.ground&&Math.abs(me.x-p.x)<p.sx/2+.4&&Math.abs(me.z-p.z)<p.sz/2+.4&&Math.abs(me.y-p.h)<.1);
 if(kzFree()){if(on>=0)kz.cp=on}else if(!kz.fin){if(on==0&&!kz.run)kz.t=0;if(on!=0&&!kz.run&&me.y>=kz.top-1&&!me.ground)kz.run=true;if(kz.run)kz.t+=dt;
  if(on>kz.cp&&kz.pads[on].cp){kz.cp=on;if(on==kz.pads.length-1){kz.fin=1;kz.run=false;const nb=!kz.best||kz.t<kz.best;if(nb){kz.best=kz.t;try{localStorage.setItem('hs_kz_'+KZS+mapNo+(csMove()?'':'_arc'),kz.t.toFixed(3))}catch(e){}}announce('FINISHED  '+fmtT(kz.t)+(nb?'  -  NEW BEST':''),6);snd(880,.4,.3,'square');window.hsKzDone&&hsKzDone(kz.t)}else{const ci=kz.pads.slice(0,on+1).filter(p=>p.cp).length-1;say('Checkpoint '+ci+(kz.names&&kz.names[ci]?'  ·  Stage '+(ci+1)+': '+kz.names[ci]:''));snd(700,.12,.2,'triangle')}}}
 if(me.y<kz.top-3.5){kzSpawn(kz.cp);if(kz.cp==0){kz.run=false;kz.t=0}}
 hud.kz.style.display='block';if(kzFree()){hud.kz.innerHTML=`<b>${Math.round(Math.hypot(me.vx,me.vz)*39.37)} u/s</b><small>PLATFORM ${kz.cp}/${kz.pads.length-1} · R: back to the last platform</small>`;return}hud.kz.innerHTML=`<b>${fmtT(kz.t)}</b><small>CHECKPOINT ${kz.pads.slice(0,kz.cp+1).filter(p=>p.cp).length-1}/${kz.pads.slice(1).filter(p=>p.cp).length} · BEST ${kz.best?fmtT(kz.best):'—'} · ${Math.round(Math.hypot(me.vx,me.vz)*39.37)} u/s · R: back to checkpoint</small>`}}
startMatch=(f=>()=>{if(isMode('kz')||isMode('kzf'))return startKZ();kzEnd();f()})(startMatch);
hsQuitMatch=(f=>()=>{f();kzEnd()})(hsQuitMatch);

// ---------- lobby: the people in the menu scene only ever hold a main gun, never a pistol or the knife ----------
window.hsLobbyView=(f=>(v,now)=>{f(v,now);if(document.body.dataset.lobby!='1'||window.hsLobbyAny)return;for(const e of v.chars)if(e.show&&(!W[e.gun]||slotOf(e.gun)!=0))e.gun=widx('AWP')})(window.hsLobbyView);

// ---------- Retakes and Wingman: rounds of Bomb Defusal with CS2's rules ----------
// Retakes: the bomb is already down on a random site, 3 Ts hold it, 4 CTs come to take it back; everyone gets a loadout, no buying, 40 s on the bomb.
// Wingman: 2 against 2 on one bombsite, 1:30 rounds, first to 9.
const rtOn=()=>match&&!dm&&isMode('rt'),wmOn=()=>match&&!dm&&isMode('wm');let winsNeed0=null;
const openNear=(x,z,r0,r1)=>{for(let k=0;k<60;k++){const a=Math.random()*6.283,r=r0+Math.random()*(r1-r0),px=x+Math.sin(a)*r,pz=z+Math.cos(a)*r;if(Math.abs(px)<HALF-2&&Math.abs(pz)<HALF-2&&!hits(px,Math.max(0,floorAt(px,pz))+.05,pz)&&floorAt(px,pz)>-50)return[px,pz]}return[x,z]};
function trimTeams(nT,nCT){const want={T:nT,CT:nCT};for(const t of['T','CT']){let have=everyone().filter(p=>p.team==t);for(const p of have.slice(want[t]))if(p!=me)for(const k in others)if(others[k]==p)delete others[k];have=everyone().filter(p=>p.team==t);let n=Object.keys(others).length;while(have.length<want[t]){const b=others['b'+(n+20)]={bot:true,name:NAMES[(n++)%NAMES.length],team:t,look:t,k:0,d:0,skill:(.6+Math.random()*.7)*DIFF};have.push(b)}}botSkins()}
startMatch=(f=>()=>{if(!(isMode('rt')||isMode('wm'))){if(winsNeed0!=null){winsNeed=winsNeed0;winsNeed0=null}return f()}if(winsNeed0==null)winsNeed0=winsNeed;if(isMode('wm')){winsNeed=9;SITES.A=SITES.B.slice()}f();if(isMode('rt'))trimTeams(3,4);else trimTeams(2,2);round=0;wins={T:0,CT:0};newRound()})(startMatch);
const RT_CARDS={T:[['AK-47',5],['Galil',1],['SG 556',2],['AWP',1],['MAC-10',1],['Deagle',1]],CT:[['M4',5],['G3A3',2],['AWP',1],['MP5',1],['Deagle',1]]};
const card=t=>{const l=RT_CARDS[t],n=l.reduce((s,c)=>s+c[1],0);let r=Math.random()*n;for(const[g,w]of l)if((r-=w)<0)return widx(g);return widx(l[0][0])};
newRound=(f=>()=>{f();if(rtOn()){const s=Object.keys(SITES)[Math.random()*Object.keys(SITES).length|0],S=SITES[s];plan=s;
  const far=['T','CT'].map(t=>SPOT[t][0]).sort((a,b)=>Math.hypot(b[0]-S[0],b[1]-S[1])-Math.hypot(a[0]-S[0],a[1]-S[1]))[0];
  const bp=openNear(S[0],S[1],0,1.6);bomb={on:true,carrier:null,x:bp[0],z:bp[1],t:40,prog:0};
  for(const p of everyone()){const q=p.team=='T'?openNear(S[0],S[1],2.5,8):openNear(far[0],far[1],0,4);Object.assign(p,{x:q[0],z:q[1],y:Math.max(0,floorAt(q[0],q[1])),hp:100,dead:0,vx:0,vy:0,vz:0,yaw:Math.atan2(p.x-S[0],p.z-S[1])});
   const g=card(p.team),sec=widx(p.team=='T'?'Glock':'USP');if(p==me){own=new Set([0,sec,g]);ammo[g]=W[g][3];res[g]=wx(g)[8];ammo[sec]=W[sec][3];armor=100;helmet=true;hasKit=me.team=='CT';nades=Math.random()<.5?1:0;flashes=1;smk=Math.random()<.5?1:0;pick(g)}else{p.gun=g;p.clip=W[g][3];p.ar=100;p.helm=true;p.path=[];p.job=s;p.goal=null;p.last=null}}
  money=0;clock=5;announce('RETAKE  -  BOMB PLANTED AT '+s+'\n'+(me.team=='CT'?'Take the site back and defuse':'Hold the site until it blows'),5)}
 if(wmOn()){/* one bombsite: A is moved onto B, so every plan and route leads there */SITES.A=SITES.B.slice();plan='B';for(const p of Object.values(others))if(p.bot)p.job='B';announce('WINGMAN  -  ROUND '+round+'  ·  site B only, first to 9'+(bomb.carrier==me?'\nYOU HAVE THE BOMB':''),4)}})(newRound);
matchStep=(f=>dt=>{const was=phase;if(rtOn()){money=0;buying=false}f(dt);if(was=='freeze'&&phase=='live'){if(rtOn())clock=40;if(wmOn())clock=90}})(matchStep);
buy=(f=>id=>{if(arOn()||rtOn()){say(arOn()?'No buying in Arms Race':'No buying in Retakes: you get a loadout every round');return}f(id)})(buy);
finishMatch=(f=>()=>{f();if(winsNeed0!=null){winsNeed=winsNeed0;winsNeed0=null}Object.assign(SITES,theme.sites)})(finishMatch);
hsQuitMatch=(f=>()=>{f();if(winsNeed0!=null){winsNeed=winsNeed0;winsNeed0=null}Object.assign(SITES,theme.sites)})(hsQuitMatch);

// ---------- daily missions, like CS2's mission cards: 3 a day, each pays wallet money ----------
const KEY=k=>(window.HS_DEV_BUILD?'dv_':'')+k;
const MISSIONS=[['k10','Get 10 kills',10,300],['hs3','Get 3 headshot kills',3,300],['pis','Get 3 kills with a pistol',3,250],['knife','Get a knife kill',1,350],['awp','Get 2 kills with the AWP',2,300],['rw','Win 3 rounds',3,250],['mw','Win a match',1,500],['bomb','Plant or defuse the bomb',1,300],['kz','Finish the Bhop Timed course',1,400],['ar10','Reach level 10 in Arms Race',1,400],['zeus','Get a kill with the Zeus x27',1,350],['dmk','Get 15 kills in Deathmatch',15,350],['smg','Get 4 kills with an SMG',4,250]];
const today=()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};
let MS=(()=>{try{return JSON.parse(localStorage.getItem(KEY('hs_missions')))}catch(e){return null}})();
function msFresh(){const d=today();if(MS&&MS.day==d)return;let s=d;const r=()=>(s=(s*16807+11)%2147483647)/2147483647,pool=MISSIONS.slice(),pick=[];while(pick.length<3)pick.push(pool.splice(r()*pool.length|0,1)[0][0]);MS={day:d,l:pick.map(id=>({id,n:0}))};msSave()}
const msSave=()=>{try{localStorage.setItem(KEY('hs_missions'),JSON.stringify(MS))}catch(e){}};
function msAdd(id,n=1){msFresh();for(const m of MS.l){if(m.id!=id||m.done)continue;const M=MISSIONS.find(x=>x[0]==id);m.n=Math.min(M[2],m.n+n);if(m.n>=M[2]){m.done=1;if(wallet!==Infinity){wallet+=M[3];saveAll();updWal()}say('MISSION COMPLETE: '+M[1]+'  +$'+M[3]);snd(880,.3,.25,'triangle')}}msSave();msDraw()}
const PIS=['Glock','USP','Deagle','Revolver','Tec-9'],SMG=['MP5','P90','MAC-10'];
killHooks.push((k,v,w,head)=>{if(k!=me||!v||v==me||warm||!match)return;const n=W[w]?W[w][0]:'';msAdd('k10');if(head)msAdd('hs3');if(PIS.includes(n))msAdd('pis');if(w===0)msAdd('knife');if(n=='AWP'||n=='Dragon Lore')msAdd('awp');if(SMG.includes(n))msAdd('smg');if(n=='Zeus x27')msAdd('zeus');if(dm&&MODE=='dm')msAdd('dmk');if(arOn()&&(me.arL|0)+1>=10)msAdd('ar10')});
endRound=(f=>(w,why)=>{const was=phase;f(w,why);if(was!='over'&&match&&!dm&&w==me.team&&!warm){msAdd('rw');if(/^Bomb defused$/.test(why))msAdd('bomb')}})(endRound);
plant=(f=>p=>{f(p);if(p==me&&!rtOn())msAdd('bomb')})(plant);
window.hsKzDone=t=>msAdd('kz');
finishMatch=(f=>()=>{const won=match&&(dm?(arWin?arWin==me:everyone().sort((a,b)=>b.k-a.k)[0]==me):(wins[me.team]||0)>(wins[foe(me.team)]||0));f();if(won&&!warm)msAdd('mw')})(finishMatch);
const msBox=document.createElement('div');msBox.id='missions';msBox.style.cssText='margin-top:12px';document.querySelector('#p-home .side-panel').append(msBox);
function msDraw(){msFresh();const ms=new Date(new Date().setHours(24,0,0,0))-new Date(),h=ms/36e5|0,m=ms/6e4%60|0;
 msBox.innerHTML=`<div style="display:flex;justify-content:space-between;font:700 12px var(--hud);letter-spacing:.12em;opacity:.8;margin-bottom:6px"><span>DAILY MISSIONS</span><span>${h}h ${m}m</span></div>`+MS.l.map(x=>{const M=MISSIONS.find(q=>q[0]==x.id);return`<div style="background:#1b1f23cc;border-radius:2px;padding:7px 9px;margin-bottom:5px;${x.done?'opacity:.55':''}"><div style="display:flex;justify-content:space-between;gap:8px;font-size:13px"><span>${M[1]}</span><b style="color:#8fd16a">${x.done?'✓':'$'+M[3]}</b></div><div style="height:3px;background:#ffffff22;margin-top:5px"><i style="display:block;height:100%;width:${x.n/M[2]*100}%;background:${x.done?'#8fd16a':'#e6b44c'}"></i></div><div style="font-size:11px;opacity:.7;margin-top:3px">${x.n} / ${M[2]}</div></div>`}).join('')}
msDraw();setInterval(()=>{if($('menu').style.display!='none')msDraw()},30000);

// ---------- Zeus x27 (CS2): $200, one charge that kills, 4.6 m reach, recharges after 30 s, lives in the knife slot (press 3 again to switch) ----------
W.push(['Zeus x27',500,1,1,0,.002,0,1]);PRICE.push(200);const ZEUS=W.length-1;PEN[ZEUS]=.3;res.push(0);ammo[ZEUS]=1;
WX['Zeus x27']=[500,1,1,0,0,1,1,1,0,200,245,.001,.002,.01,.008,.3,.01,.004];
SHOP[0][1].push([ZEUS,'Zeus x27',200]);ICON[ZEUS]='data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="256" height="128" viewBox="0 0 64 32"><path fill="#ecb548" d="M8 5h7V3.500h5V5h23c3 0 5 1.500 6 4l1.500 5c.5 1.500 2 3 2 5l1.500 9.500c.2 1.300-.5 2-1.800 2H43c-1.200 0-2-.6-2.200-1.800L39.500 21H34c-.5 3-2.500 4.500-5.500 4.500h-3L24 18.500H8zM29 21l.6 2.300c1.700 0 2.500-.8 2.600-2.300zM4.500 7H7v3H4.500zM4.500 13H7v3H4.500z"/></svg>');
slotOf=(f=>i=>i==ZEUS?2:f(i))(slotOf);
// ---------- Galil (T): it comes after the Zeus in the list, so no other gun changes its number ----------
W.push(['Galil',30,.09,35,3,.0066,1,1]);PRICE.push(1800);{const i=W.length-1;PEN[i]=1.5;res.push(wx(i)[8]);ammo[i]=35;while(GUNS.length<W.length)GUNS.push(GUNS[widx('AK-47')]);ICON[i]=tint(renderGun(i,null));SHOP.find(c=>c[0]=='Rifles')[1].splice(1,0,[i,'Galil',1800]);AR_LIST.splice(AR_LIST.indexOf(widx('SG 556')),0,i)}
hitscan=(f=>(sh,eye,d,w,foes,range)=>f(sh,eye,d,w,foes,w==ZEUS?4.6:range))(hitscan);
shotSound=(f=>function(w,v,x,z){if(w!=ZEUS)return f.apply(this,arguments);if(!ac)return;const k=Math.min(1,(v||.6)*1.6);hsFx('zap',k,{x,z,clear:k,rate:.97+Math.random()*.06,wet:.08})})(shotSound);
addEventListener('keydown',e=>{if(e.code!='Digit3'||!started||buying||hsC4P.open||!own.has(ZEUS)||slotOf(me.w)!=2)return;e.stopImmediatePropagation();pick(me.w==ZEUS?0:ZEUS)},true);
let zeusT=0;{const f0=frame;frame=function(now){f0(now);if(!own.has(ZEUS)){zeusT=0;return}if(ammo[ZEUS]>0||hsPaused())return;zeusT+=1/60;if(zeusT>=30){zeusT=0;ammo[ZEUS]=1;say('Zeus x27 recharged')}}}

// ---------- ranks, CS2's 18 skill groups: unranked (you pick the bots) for 5 Bomb Defusal or Wingman matches, then placed; the bots follow your rank ----------
const RANKS=['Silver I','Silver II','Silver III','Silver IV','Silver Elite','Silver Elite Master','Gold Nova I','Gold Nova II','Gold Nova III','Gold Nova Master','Master Guardian I','Master Guardian II','Master Guardian Elite','Distinguished Master Guardian','Legendary Eagle','Legendary Eagle Master','Supreme Master First Class','The Global Elite'];
const RKC=['#9aa3ad','#9aa3ad','#9aa3ad','#9aa3ad','#b7c1cb','#b7c1cb','#e8c35a','#e8c35a','#e8c35a','#f0d27a','#6aa8ff','#6aa8ff','#7f9cff','#a68bff','#c56bff','#d96bff','#ff7a5c','#ffd24a'];
let RK=(()=>{try{return JSON.parse(localStorage.getItem(KEY('hs_rank')))||{n:0,p:[],m:0}}catch(e){return{n:0,p:[],m:0}}})();
const ELO_T=RANKS.map((_,i)=>Math.round(100+i*1900/17));if(!RK.v){if(RK.n>=5)RK.m=Math.round(100+RK.m*1900/1700);RK.v=2}
const ranked=()=>RK.n>=5,rkIdx=()=>{let i=0;for(let k=1;k<18;k++)if(RK.m>=ELO_T[k])i=k;return i},rkSave=()=>{try{localStorage.setItem(KEY('hs_rank'),JSON.stringify(RK))}catch(e){}};
let userDiff=DIFF;
// RANKED or UNRANKED, picked in the bar at the top of Play; fixed for a match when it starts
let rkOn=(()=>{try{return localStorage.getItem(KEY('hs_rkon'))!=='0'}catch(e){return true}})(),rkThis=rkOn;startMatch=(f=>(...a)=>{rkThis=rkOn;return f(...a)})(startMatch);
function rkApply(){const row=$('diff');if(!row)return;if(ranked()&&rkOn){DIFF=+(.85+rkIdx()*.075).toFixed(3);row.dataset.lk='1';row.querySelectorAll('button').forEach(b=>{b.disabled=true;b.style.opacity=.45;b.classList.remove('on')})}else{row.querySelectorAll('button').forEach(b=>{b.disabled=false;b.style.opacity=''});if(row.dataset.lk=='1'){row.dataset.lk='';DIFF=userDiff;row.querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.d==DIFF))}}
 let n=$('rknote');if(!n){n=document.createElement('span');n.id='rknote';n.style.cssText='margin-left:10px;font:700 13px var(--hud);letter-spacing:.06em';row.after(n)}n.innerHTML=!rkOn?'UNRANKED MATCH · your ELO won’t change':ranked()?`SET BY YOUR RANK: <b style="color:${RKC[rkIdx()]}">${RANKS[rkIdx()].toUpperCase()}</b>`:`UNRANKED · ${5-RK.n} more match${5-RK.n==1?'':'es'} to get a rank`;
 let t=$('rktag');const tag=document.querySelector('#p-home .tag');if(tag&&!t){t=document.createElement('span');t.id='rktag';t.style.cssText='font:700 12px var(--hud);letter-spacing:.08em;padding:3px 7px;border-radius:2px;background:#0006';tag.append(t)}if(t){t.textContent=ranked()?RANKS[rkIdx()].toUpperCase():'UNRANKED';t.style.color=ranked()?RKC[rkIdx()]:'#9aa3ad'}}
document.querySelectorAll('#diff button').forEach(b=>b.addEventListener('click',()=>{if(!(ranked()&&rkOn))userDiff=DIFF}));
finishMatch=(f=>()=>{const count=match&&!dm&&(isMode('bomb')||isMode('wm'))&&!onlinePlay&&rkThis;let won=false,perf=0,txt='';
 if(count){won=(wins[me.team]||0)>(wins[foe(me.team)]||0);const kd=me.k/Math.max(1,me.d),rw=(wins[me.team]||0)/Math.max(1,winsNeed);perf=Math.max(0,Math.min(1,(won?.35:0)+Math.min(1,kd/2)*.4+rw*.25))}
 f();if(!count)return;const was=ranked(),i0=rkIdx();RK.n++;
 if(!was){RK.p.push(perf);if(ranked()){const a=RK.p.reduce((s,v)=>s+v,0)/RK.p.length;RK.m=Math.round(100+a*1300);txt='RANK UNLOCKED: '+RANKS[rkIdx()]+' · ELO '+RK.m}else txt='UNRANKED · '+(5-RK.n)+' more to go'}
 else{const m0=RK.m;RK.m=Math.max(0,Math.min(3000,RK.m+(won?15+perf*25:-(25-perf*18))|0));const i=rkIdx(),d=RK.m-m0;txt=(i>i0?'RANKED UP: '+RANKS[i]:i<i0?'RANKED DOWN: '+RANKS[i]:RANKS[i])+' · ELO '+RK.m+' ('+(d>=0?'+':'')+d+')'}
 rkSave();if(!ranked())DIFF=userDiff;rkApply();const r=$('result');if(r){const e=document.createElement('span');e.style.cssText='display:block;margin-top:4px;font:700 14px var(--hud);letter-spacing:.06em;color:'+(ranked()?RKC[rkIdx()]:'#9aa3ad');e.textContent=txt;r.querySelector('em')?.before(e)}})(finishMatch);
rkApply();setTimeout(rkApply,500);

// ---------- warmup before online Bomb Defusal matches (CS2): 45 s, respawns, $16000, kills don't count; the host ends it early with ENTER ----------
const WARM_S=45;let warmT=0,warmDone=false;
const onlineBomb=()=>match&&!dm&&onlinePlay&&hsRoomJoined;
startMatch=(f=>()=>{f();if(onlineBomb()&&hsRoomHost&&!warmDone){phase='warmup';clock=WARM_S;money=16000;announce('WARMUP  -  the match starts in '+WARM_S+' s',4)}})(startMatch);
function warmEnd(){warmDone=true;for(const p of everyone()){p.k=0;p.d=0}wins={T:0,CT:0};round=0;money=800;loadout();newRound();announce('WARMUP OVER  -  GOOD LUCK',3);setTimeout(()=>{warmDone=false},1000)}
matchStep=(f=>dt=>{if(phase!='warmup')return f(dt);money=16000;clock-=dt;for(const p of Object.values(others))if(p.bot&&p.dead){p.wt=(p.wt||0)+dt;if(p.wt>2){p.wt=0;dmSpawn(p);p.team=p.team}}if(hsRoomHost&&clock<=0)warmEnd()})(matchStep);
{let prev='';const f0=frame;frame=function(now){f0(now);warm=match&&phase=='warmup';if(prev=='warmup'&&phase!='warmup'&&!hsRoomHost){money=window.HS_DEV_BUILD?Infinity:800;me.k=me.d=0;loadout()}prev=phase;if(!warm||hsPaused())return;money=window.HS_DEV_BUILD?Infinity:16000;if(me.dead){warmT+=1/60;if(warmT>2){warmT=0;const t=me.team;dmSpawn(me);me.team=t;loadout();W.forEach((w,i)=>ammo[i]=w[3])}}else warmT=0}}
addEventListener('keydown',e=>{if(e.code=='Enter'&&match&&phase=='warmup'&&hsRoomHost&&started)warmEnd()});
matchHud=(f=>()=>{f();if(phase!='warmup')return;const t=Math.max(0,Math.ceil(clock));$('top').textContent=`WARMUP    ${t/60|0}:${String(t%60).padStart(2,'0')}${hsRoomHost?'    ENTER: start now':''}`})(matchHud);

// ---------- Christmas in the lobby: snow, lights on the top bar, a holiday tag. Off by itself from 2 January 2027 ----------
if(Date.now()<new Date(2027,0,2).getTime()){
 const home=$('p-home'),bar=document.querySelector('#menu .bar'),sc=document.createElement('div');sc.id='xmasSnow';sc.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:1;overflow:hidden';sc.innerHTML='<i class="sn a"></i><i class="sn b"></i>';document.getElementById('menu').append(sc);
 const lt=document.createElement('div');lt.id='xmasLights';lt.style.cssText='position:absolute;left:0;right:0;bottom:-7px;height:14px;pointer-events:none;display:flex;justify-content:space-around;z-index:3';
 const C=['#ff3b3b','#ffd23b','#3bff6e','#3bb4ff','#ff7be5'];for(let i=0;i<34;i++){const b=document.createElement('i');b.style.cssText=`width:7px;height:11px;border-radius:50% 50% 45% 45%;background:${C[i%5]};box-shadow:0 0 8px ${C[i%5]};animation:xmasTw ${1.2+(i%4)*.35}s ${i*.13}s infinite alternate`;lt.append(b)}
 if(bar){if(getComputedStyle(bar).position=='static')bar.style.position='relative';bar.append(lt)}
 const st=document.createElement('style');st.textContent='@keyframes xmasTw{from{opacity:1}to{opacity:.25}}#xmasSnow .sn{position:absolute;left:0;top:-100%;width:100%;height:200%;will-change:transform;animation:xmasFall 14s linear infinite;background-image:radial-gradient(circle,#fff 0 2px,transparent 2.7px),radial-gradient(circle,#fff 0 1.4px,transparent 2.0999999999999996px),radial-gradient(circle,#fff 0 1.8px,transparent 2.5px),radial-gradient(circle,#fff 0 1.1px,transparent 1.8px),radial-gradient(circle,#fff 0 2.3px,transparent 3.0px);background-size:173px 211px,97px 131px,229px 157px,61px 89px,313px 269px;background-position:0 0,41px 67px,113px 19px,23px 53px,197px 141px;opacity:.85}#xmasSnow .sn.b{animation-duration:23s;background-size:251px 283px,137px 163px,191px 233px,83px 107px,347px 301px;background-position:83px 29px,11px 101px,157px 71px,37px 13px,61px 199px;opacity:.55}@keyframes xmasFall{from{transform:translateY(0)}to{transform:translateY(50%)}}#p-home #xmasTag{position:absolute!important;left:50%!important;top:14px!important;transform:translateX(-50%)!important;z-index:2;font:800 22px var(--hud);letter-spacing:.18em;color:#fff;text-shadow:0 0 12px #ff4d4d,0 2px 0 #0008;pointer-events:none;white-space:nowrap}#xmasTag b{color:#ff5a5a}#xmasTag em{color:#5dff8a;font-style:normal}';document.head.append(st);
 const tag=document.createElement('div');tag.id='xmasTag';tag.innerHTML='❄ <b>HAPPY</b> <em>HOLIDAYS</em> ❄';home.append(tag);
 setInterval(()=>{const show=$('menu').style.display!='none'&&home.classList.contains('on');sc.style.display=show?'block':'none'},250)}

// ---------- RPG-7: Deathmatch only, one rocket per load, 4 spare ----------
{const RL=widx('Rocket Launcher');W[RL][3]=1;W[RL][4]=3.2;PRICE[RL]=1500;WX['Rocket Launcher']=Object.assign((WX['Rocket Launcher']||WXD).slice(),{8:4});
 const heavy=(SHOP.find(s=>s[0]=='Heavy')||[0,[]])[1],dmOnly=()=>match&&dm&&MODE=='dm'&&!arOn();
 buy=(f=>id=>{if(id===RL&&!dmOnly()){say('The RPG-7 is only in Deathmatch');return}f(id);if(id===RL&&own.has(RL)){ammo[RL]=1;res[RL]=4}})(buy);
 const f0=frame;frame=function(now){f0(now);const on=dmOnly(),i=heavy.findIndex(e=>e[0]===RL);if(on&&i<0)heavy.push([RL,'RPG-7',PRICE[RL]]);if(!on&&i>=0)heavy.splice(i,1);if(!on&&own.has(RL)){own.delete(RL);if(me.w==RL)pick([...own].find(g=>slotOf(g)==0)??[...own].find(g=>slotOf(g)==1)??0)}}}

// ---------- kill cam (CS2 death cam): from where you died, turn to the killer and zoom in; SPACE or a click skips it ----------
let kc=null;const kcHint=document.createElement('div');kcHint.id='kcHint';kcHint.style.cssText='position:fixed;left:50%;bottom:12%;transform:translateX(-50%);z-index:30;font:700 13px var(--hud);letter-spacing:.14em;color:#fff;text-shadow:0 1px 3px #000;opacity:.85;display:none;pointer-events:none';kcHint.textContent='SPACE / CLICK  TO SKIP';document.body.append(kcHint);
die=(f=>(by,w,head)=>{const was=me.dead;f(by,w,head);if(was||!match||kzOn())return;const nm=String(by||'').replace(/ \(headshot\)$/,''),k=Object.values(others).find(p=>p.name===nm);
 if(match){const u=k&&!k.dead?k:null;kc={k:u,x:me.x,y:me.y||0,z:me.z,t:0,T:u?2.9:2,yaw:me.yaw,pit:me.pit,h:1.6-(me.crouch||0)*.45,r:Math.random()<.5?-1:1}}})(die);
const kcSkip=e=>{if(!kc)return;if(e.type=='keydown'&&e.code!='Space')return;kc=null;kcHint.style.display='none';if(e.type=='keydown')e.preventDefault()};
addEventListener('keydown',kcSkip,true);addEventListener('mousedown',kcSkip,true);
camHooks.push((V,dt)=>{if(kc&&(!me.dead||!match||!started))kc=null;if(kc){kc.t+=hsPaused()?0:dt;if(kc.t>=kc.T)kc=null}kcHint.style.display=kc?'block':'none';if(!kc)return;
 const C=V.cam,k=kc.k,fl=Math.min(1,kc.t/.42),dn=fl*fl,bo=kc.t>.42?Math.exp(-(kc.t-.42)*8)*Math.abs(Math.sin((kc.t-.42)*13))*.07:0,ex=kc.x,ey=kc.y+kc.h+(.92-kc.h)*dn+bo,ez=kc.z,ro=kc.r*(.21*dn-bo*.6);if(!k){Object.assign(C,{x:ex,y:ey,z:ez,yaw:kc.yaw,pit:kc.pit*(1-dn*.5)+.05*dn,roll:ro,fov:FOV});return}const ky=(k.y||0)+1.35,dx=k.x-ex,dz=k.z-ez,dist=Math.hypot(dx,dz)||.01;
 const wy=Math.atan2(-dx,-dz),wp=Math.atan2(ky-ey,dist),a=Math.min(1,Math.max(0,kc.t-.75)/.6),e=a*a*(3-2*a),dy=Math.atan2(Math.sin(wy-kc.yaw),Math.cos(wy-kc.yaw));
 const zoom=Math.max(38,Math.min(70,82-dist*1.6));Object.assign(C,{x:ex,y:ey,z:ez,yaw:kc.yaw+dy*e,pit:kc.pit+(wp-kc.pit)*e,roll:ro*(1-e*.75),fov:FOV+(zoom-FOV)*Math.min(1,Math.max(0,(kc.t-1.05)/.7))})});

// ---------- map vote in online rooms (CS2's end-of-match vote): 3 maps, everyone votes, the host's start plays the winner ----------
{const vb=document.createElement('div');vb.id='mvote';vb.style.cssText='margin-top:10px';
 const maps=()=>MAPS.map((m,i)=>m&&m.title?i:-1).filter(i=>i>=0);
 const pick3=r=>{let h=7;for(const c of r.id)h=(h*31+c.charCodeAt(0))>>>0;const sc=m=>Math.sin(h*.001+m*12.9898)*43758.5453%1;return[r.map,...maps().filter(m=>m!==r.map).sort((a,b)=>sc(a)-sc(b)).slice(0,2)]};
 const draw=r=>{const box=$('rlob');if(!box||!r||r.started){vb.remove();return}if(vb.parentNode!=box)box.append(vb);const v=r.votes||{},mine=(r.players.find(p=>p.id===myId)||{}).vote,me_=window.__myVote;
  vb.innerHTML='<small style="display:block;font:700 11px var(--hud);letter-spacing:.14em;opacity:.75;margin-bottom:5px">MAP VOTE</small>'+pick3(r).map(i=>`<button class="chip mv${window.__myVote===i?' on':''}" data-vm="${i}" style="margin:0 5px 5px 0">${MAPS[i].title}  <b style="opacity:.8">${v[i]||0}</b></button>`).join('');
  vb.querySelectorAll('.mv').forEach(b=>b.onclick=()=>{const i=+b.dataset.vm;window.__myVote=window.__myVote===i?null:i;send({t:'room:vote',map:window.__myVote});draw(hsRoom)})};
 let key='';setInterval(()=>{const r=hsRoomJoined&&hsRoom;if(!r||r.started||hsRoomStarted){if(vb.isConnected)vb.remove();if(r&&r.started)window.__myVote=null;key='';return}const k=JSON.stringify([r.id,r.map,r.votes,window.__myVote,!!$('rlob')&&$('rlob').isConnected]);if(k!=key||!vb.isConnected){key=k;draw(r)}},250)}

// ---------- safety: a round of Bomb Defusal never starts with someone still on a Deathmatch-only team ----------
newRound=(f=>()=>{if(!dm){let n={T:0,CT:0};for(const p of everyone())if(SPOT[p.team])n[p.team]++;for(const p of everyone())if(!SPOT[p.team]){const t=p==me?(me.look=='T'?'T':'CT'):n.T<=n.CT?'T':'CT';p.team=t;if(p!=me)p.look=t;n[t]++}}return f()})(newRound);

// ---------- Play tab: modes down the left side in groups with a line about each (like CS2's mode list); bots, length and side go in the bar on top ----------
{const opt=document.querySelector('#p-play .opts'),r2=$('modes')&&$('modes').parentNode;if(opt&&r2){
 const GROUPS=[['COMPETITIVE',[['bomb','Bomb Defusal','5v5, plant or defuse, buy each round'],['wm','Wingman','2v2 on one bombsite, first to 9'],['rt','Retakes','Bomb planted: hold it or retake it']]],
  ['CASUAL',[['dm','Deathmatch','Instant respawns, first to 25 kills'],['ar','Arms Race','New gun every kill, knife wins']]],
  ['BHOP & SURF',[['kzf','Bhop Free Roam','Hop the platforms, no timer'],['kz','Bhop Timed','Race the course for a best time'],['surf','Surf','Slide the ramps, strafe into them']]],
  ['TRAINING',[['pr','Practice','Alone on any map: targets, endless ammo, grenade lines']]]];
 const bar=document.createElement('div');bar.id='optBar';const ml=document.createElement('div');ml.id='modeList';
 ml.innerHTML='<h3>Game mode</h3>'+GROUPS.map(([g,l])=>`<small>${g}</small>`+l.map(([k,n,d])=>`<button class="mi" data-k="${k}"><b>${n}</b><span>${d}</span></button>`).join('')).join('');
 [...opt.children].forEach(c=>bar.append(c));
 opt.append(ml,bar);$('modes').style.display='none';
 const mark=()=>{ml.querySelectorAll('.mi').forEach(b=>b.classList.toggle('on',b.dataset.k==MODE));const team=!['dm','ar','kz','kzf','surf'].includes(MODE),len=MODE=='bomb';const lr=$('mlen')&&$('mlen').closest('.row'),sr=bar.querySelector('.sides'),sh=[...bar.querySelectorAll('h3')].find(h=>/side/i.test(h.textContent));if(lr)lr.style.display=len?'':'none';if(sr)sr.style.display=team?'':'none';if(sh)sh.style.display=team?'':'none'};
 ml.querySelectorAll('.mi').forEach(b=>b.onclick=()=>{const t=document.querySelector(`#modes [data-mode="${b.dataset.k}"]`);if(t)t.click();mark()});
 document.querySelectorAll('#modes button').forEach(b=>b.addEventListener('click',()=>setTimeout(mark)));mark();
 const st=document.createElement('style');st.textContent=`#p-play .opts{overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin}#modeList h3{margin:0 0 6px}#modeList small{display:block;font:700 11px var(--hud);letter-spacing:.16em;opacity:.6;margin:8px 0 4px}#modeList .mi{display:block;width:100%;text-align:left;padding:5px 10px;margin-bottom:4px;background:#ffffff14;border:1px solid #ffffff22;border-radius:3px;color:#fff;cursor:pointer}#modeList .mi b{display:block;font:700 14px var(--hud);letter-spacing:.04em;text-transform:uppercase}#modeList .mi span{display:block;font:500 11px HSSans,system-ui;opacity:.75;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#modeList .mi:hover{background:#ffffff22}#modeList .mi.on{background:#5b8bb066;border-color:#9cc6e6}
 #optBar{margin-top:14px;padding-top:10px;border-top:1px solid #ffffff22}`;document.head.append(st)}}

// ---------- your rank in the top bar, next to your name ----------
rkApply=(f=>()=>{f();const who=document.querySelector('#menu .who');if(!who)return;let t=$('rkTop');if(!t){t=document.createElement('span');t.id='rkTop';t.style.cssText='margin-left:8px;font:700 11px var(--hud);letter-spacing:.08em;padding:3px 6px;border-radius:2px;background:#0006;white-space:nowrap;align-self:center';who.append(t)}
 t.textContent=ranked()?RANKS[rkIdx()].toUpperCase():'UNRANKED';t.style.color=ranked()?RKC[rkIdx()]:'#9aa3ad';t.title=ranked()?'Your rank':'Play '+(5-RK.n)+' more Bomb Defusal or Wingman matches to get a rank'})(rkApply);rkApply();

// ---------- MVP banner: team colour (orange T, blue CT); your own clip (video, GIF or picture) when you are MVP, a gold animation for other players, nothing for bots ----------
{const rw=$('rwin'),m=rw&&rw.querySelector('.m');if(rw&&m){
 const K=(window.HS_DEV_BUILD?'dv_':'')+'mvp',MAXMB=25;
 const db=()=>new Promise((res,rej)=>{const r=indexedDB.open('hs_media',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
 const put=async v=>{const d=await db();return new Promise(r=>{const t=d.transaction('f','readwrite'),s=t.objectStore('f');v==null?s.delete(K):s.put(v,K);t.oncomplete=()=>r(1);t.onerror=()=>r(0)})};
 const get=async()=>{try{const d=await db();return await new Promise(r=>{const q=d.transaction('f').objectStore('f').get(K);q.onsuccess=()=>r(q.result||null);q.onerror=()=>r(null)})}catch(e){return null}};
 let url=null,kind=null,name='',share=null;
 const load=async()=>{const b=await get();if(url)URL.revokeObjectURL(url);url=b?URL.createObjectURL(b):null;kind=b?(/^video/.test(b.type)?'video':'img'):null;name=b&&b.name||'';share=null;window.hsClipId='';if(b)prep(b).then(s=>{share=s?{blob:s,id:rid(),up:''}:null;note()});note()};
 const note=()=>{const n=$('mvpName');if(!n)return;const b=url;n.textContent=b?(name||'your clip')+(share?' · everyone in your room sees it':' · only you see it (share: up to 4 MB)'):'Default animation';n.title=n.textContent};
 const row=document.createElement('div');row.className='row';row.innerHTML='<label>MVP CLIP</label><span id="mvpName" style="font:12px HSSans,system-ui;opacity:.8;max-width:170px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">Default animation</span><button class="sb" id="mvp-up">Upload</button><button class="sb" id="mvp-try">Preview</button><button class="sb" id="mvp-clr">Reset</button><input type="file" id="mvp-file" accept="video/*,image/gif,image/*" hidden>';
 const anchor=$('bp-up')&&$('bp-up').closest('.row');if(anchor)anchor.after(row);
 const box=document.createElement('div');box.className='mvpclip';rw.append(box);
 const stop=()=>{const v=box.querySelector('video');if(v){v.pause();v.removeAttribute('src');v.load()}box.innerHTML='';box.className='mvpclip'};
 const play=(who,oc)=>{stop();if(who=='bot')return;const u=who=='me'?url:oc&&oc.url,kd=who=='me'?kind:oc&&oc.kind;if(u){box.className='mvpclip on';if(kd=='video'){const v=document.createElement('video');v.src=u;v.autoplay=true;v.loop=true;v.playsInline=true;v.volume=Math.min(1,(typeof VOL=='number'?VOL:.8)*.7);box.append(v);v.play().catch(()=>{v.muted=true;v.play().catch(()=>{})})}else{const i=document.createElement('img');i.src=u;box.append(i)}return}
  box.className='mvpclip on def';box.innerHTML='<div class="rays"></div><div class="star">★</div>'};
 $('mvp-up')&&($('mvp-up').onclick=()=>$('mvp-file').click());
 $('mvp-file')&&($('mvp-file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>MAXMB*1048576){say('That file is too big: up to '+MAXMB+' MB');return}if(!/^(video|image)\//.test(f.type)){say('Pick a video, GIF or picture');return}await put(f);await load();say('MVP clip saved')});
 $('mvp-clr')&&($('mvp-clr').onclick=async()=>{await put(null);await load();say('MVP clip reset to the default animation')});
 $('mvp-try')&&($('mvp-try').onclick=()=>{rw.dataset.hue=me.team=='CT'?'ct':'t';rw.classList.add('on','preview');m.hidden=false;q2(m,'b').textContent='MVP: You';q2(m,'span').textContent='preview';quote(myQuote);play('me');clearTimeout(window.__mvpT);window.__mvpT=setTimeout(()=>{rw.classList.remove('on','preview');stop()},5000)});
 const q2=(e,s)=>e.querySelector(s);
 // the MVP's quote, under the name
 const mq=document.createElement('em');mq.className='mq';mq.hidden=true;q2(m,'b').after(mq);const quote=t=>{t=t?'“'+t+'”':'';if(mq.textContent!==t)mq.textContent=t;if(mq.hidden!==!t)mq.hidden=!t};
 // ---------- sharing: in a room your clip goes up to the game server, and the other players' clips come down before anyone is MVP ----------
 const SH=4194304,got=new Map(),rid=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');
 const srv=()=>{try{if(ws&&typeof ws.url=='string')return ws.url.replace(/^ws/i,'http').replace(/\/(api\/)?ws(\?.*)?$/,'')}catch(e){}try{if(ws&&ws.base)return String(ws.base).replace(/\/$/,'')}catch(e){}return''};
 // a picture over 4 MB is shrunk to share it; a video over 4 MB stays on this computer
 async function prep(b){if(b.size<=SH)return b;if(/^video|gif/.test(b.type))return null;try{const g=await createImageBitmap(b);for(const m of[1280,960,720]){const k=Math.min(1,m/Math.max(g.width,g.height)),c=document.createElement('canvas');c.width=g.width*k|0;c.height=g.height*k|0;c.getContext('2d').drawImage(g,0,0,c.width,c.height);const o=await new Promise(r=>c.toBlob(r,'image/webp',.85));if(o&&o.size<=SH)return o}}catch(e){}return null}
 let busy=false;setInterval(()=>{const inRoom=hsRoomJoined&&ws&&ws.readyState==1;
  if(inRoom&&share&&share.up!==srv()&&!busy){busy=true;const at=srv();fetch(at+'/clip/'+share.id,{method:'POST',body:share.blob}).then(r=>{if(r.ok&&share){share.up=at;window.hsClipId=share.id}else if(share&&r.status==409)share.id=rid()}).catch(()=>{}).finally(()=>busy=false)}
  if(!hsRoomJoined){if(got.size){for(const c of got.values())if(c)URL.revokeObjectURL(c.url);got.clear()}if(share)share.up='';window.hsClipId='';return}
  for(const q of(hsRoom&&hsRoom.players)||[])if(q.id!==myId&&q.clip&&!got.has(q.clip)){got.set(q.clip,null);const k=q.clip;fetch(srv()+'/clip/'+k).then(r=>r.ok?r.blob():null).then(b=>{if(b&&got.has(k))got.set(k,{url:URL.createObjectURL(b),kind:/^video/.test(b.type)?'video':'img'});else got.delete(k)}).catch(()=>got.delete(k))}},1500);
 const check=()=>{const on=rw.classList.contains('on')&&!m.hidden;if(rw.classList.contains('preview'))return;if(!on){/* forget who it was for: the same player can be MVP again next round */if(box.dataset.for){box.dataset.for='';stop()}return}rw.dataset.hue=rw.classList.contains('ct')?'ct':'t';const t=(q2(m,'b').textContent||'').replace(/^MVP: /,''),p=t=='You'?me:everyone().find(e=>e.name==t);const who=p==me?'me':p&&p.bot?'bot':'human';const rp=who=='human'&&hsRoomJoined&&hsRoom&&hsRoom.players?hsRoom.players.find(q=>q.id!==myId&&(p&&p.id!=null&&q.id===p.id||q.name===t)):null,oc=rp&&rp.clip?got.get(rp.clip):null;quote(who=='me'?myQuote:rp&&rp.quote||'');if(box.dataset.for!==t+rw.className+(oc?1:0)){box.dataset.for=t+rw.className+(oc?1:0);play(who,oc)}};
 new MutationObserver(()=>setTimeout(check)).observe(rw,{attributes:true,attributeFilter:['class'],subtree:true,childList:true,characterData:true});
 const st=document.createElement('style');st.textContent=`#rwin .m .mq{display:block;max-width:340px;font-size:14px;font-style:italic;color:#ffe9b0;overflow-wrap:anywhere;line-height:1.2;margin:1px 0 2px}#rwin .m .mq[hidden]{display:none}#rwin[data-hue=t] .m{background:linear-gradient(90deg,#3d2208e8,#8f4c12e8 50%,#3d2208e8);box-shadow:inset 0 0 0 1px #ff9a3c}#rwin[data-hue=ct] .m{background:linear-gradient(90deg,#0d2442e8,#1f5a9ee8 50%,#0d2442e8);box-shadow:inset 0 0 0 1px #6fb2ff}
 #rwin .mvpclip{display:none;width:300px;height:169px;margin:6px auto 0;border-radius:3px;overflow:hidden;background:#000a;position:relative}#rwin .mvpclip.on{display:block}#rwin[data-hue=t] .mvpclip{box-shadow:0 0 0 2px #ff9a3c,0 0 24px #ff9a3c66}#rwin[data-hue=ct] .mvpclip{box-shadow:0 0 0 2px #6fb2ff,0 0 24px #6fb2ff66}#rwin .mvpclip video,#rwin .mvpclip img{width:100%;height:100%;object-fit:cover;display:block}
 #rwin .mvpclip.def{background:radial-gradient(circle,#3b2c0a,#0d0b07)}#rwin .mvpclip.def .rays{position:absolute;inset:-60%;background:repeating-conic-gradient(#ffd24a33 0 8deg,transparent 8deg 22deg);animation:mvpSpin 6s linear infinite}#rwin .mvpclip.def .star{position:absolute;left:50%;top:50%;font-size:86px;line-height:1;color:#ffd24a;text-shadow:0 0 18px #ffb300,0 0 40px #ff8a00;transform:translate(-50%,-50%);animation:mvpPop 1.2s cubic-bezier(.2,1.4,.4,1) both,mvpGlow 1.6s 1.2s ease-in-out infinite alternate}
 @keyframes mvpSpin{to{transform:rotate(360deg)}}@keyframes mvpPop{from{transform:translate(-50%,-50%) scale(0) rotate(-90deg)}to{transform:translate(-50%,-50%) scale(1) rotate(0)}}@keyframes mvpGlow{to{text-shadow:0 0 28px #ffd24a,0 0 60px #ff8a00}}#rwin.preview{display:block!important}`;document.head.append(st);load()}}

// ---------- ELO and badges: 100 = noob (Silver I), about 1000 = pro (Gold Nova / Master Guardian), 2000 = grandmaster (The Global Elite); every CS2 rank in between has its own ELO ----------
// title by ELO: you stop being a noob halfway to pro (550), and become a master halfway from pro to grandmaster (1500)
const rkTier=()=>RK.m<550?'NOOB':RK.m<1500?'PRO':RK.m<2000?'MASTER':'GRANDMASTER';
function rkBadge(i,h=22){if(i<0)return`<svg class="rkb" viewBox="0 0 64 26" height="${h}"><rect x="1" y="1" width="62" height="24" rx="4" fill="#2a2f36" stroke="#6b737d"/><text x="32" y="17.5" font-size="11" font-weight="700" text-anchor="middle" fill="#9aa3ad" style="font-family:var(--hud)">? ? ?</text></svg>`;
 const P=i<6?['#e9eef3','#8e99a4','#5a636d']:i<10?['#ffe9a3','#d6a637','#7a5a12']:i<14?['#c9dcff','#4f7fd6','#1f3a73']:i<17?['#f0d1ff','#9a52d6','#4a1f73']:['#fff2b3','#ffc21a','#8a5a00'];
 const star=(x,y,r)=>{let d='';for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rr=k%2?r*.45:r;d+=(k?'L':'M')+(x+Math.cos(a)*rr).toFixed(1)+' '+(y+Math.sin(a)*rr).toFixed(1)}return`<path d="${d}Z" fill="${P[0]}"/>`};
 const chev=(x)=>`<path d="M${x-4} 8l4 5 4-5v4l-4 5-4-5z" fill="${P[0]}"/>`,row=(n,f)=>{let s='';for(let k=0;k<n;k++)s+=f(32+(k-(n-1)/2)*11);return s};
 const wings=`<path d="M8 13q8-9 18-3l-3 5q-7-4-15-2zM56 13q-8-9-18-3l3 5q7-4 15-2z" fill="${P[0]}" opacity=".9"/>`,laurel=`<path d="M10 7q-4 6 0 12M54 7q4 6 0 12" stroke="${P[0]}" stroke-width="2.2" fill="none"/>`;
 let ic='';if(i<4)ic=row(i+1,chev);else if(i<6)ic=row(i-3,x=>star(x,13,6));else if(i<10)ic=row(i-5,x=>star(x,13,5.5));else if(i<12)ic=laurel+row(i-9,x=>star(x,13,6));else if(i==12)ic=laurel+star(32,13,8.5);else if(i==13)ic=laurel+star(32,14,7)+`<path d="M25 5l3 3 4-4 4 4 3-3v3H25z" fill="${P[0]}"/>`;else if(i<16)ic=wings+(i==15?star(32,13,6):`<circle cx="32" cy="13" r="4.5" fill="${P[0]}"/>`);else if(i==16)ic=wings+star(32,13,7.5);else ic=`<circle cx="32" cy="13" r="8.5" fill="none" stroke="${P[2]}" stroke-width="2"/><path d="M23.5 13h17M32 4.5q-6 8.5 0 17M32 4.5q6 8.5 0 17" stroke="${P[2]}" stroke-width="1.5" fill="none"/>`+wings;
 return`<svg class="rkb" viewBox="0 0 64 26" height="${h}"><defs><linearGradient id="rg${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P[1]}"/><stop offset="1" stop-color="${P[2]}"/></linearGradient></defs><rect x="1" y="1" width="62" height="24" rx="4" fill="url(#rg${i})" stroke="${P[0]}" stroke-opacity=".7"/>${ic}</svg>`}
window.rkBadge=rkBadge;
const eloNext=()=>{const i=rkIdx();return i>=17?null:{need:ELO_T[i+1]-RK.m,name:RANKS[i+1]}};
rkApply=(f=>()=>{f();const r=ranked(),i=rkIdx(),c=r?RKC[i]:'#9aa3ad',b=rkBadge(r?i:-1,18);
 const top=$('rkTop');if(top){top.innerHTML=b;top.title=r?RANKS[i]+' · ELO '+RK.m:'Unranked';top.style.padding='0';top.style.background='none';top.style.cssText+=';display:inline-flex;gap:5px;align-items:center;color:'+c}
 const tg=$('rktag');if(tg){tg.innerHTML=b+` ${r?RANKS[i].toUpperCase()+' · '+RK.m:'UNRANKED'}`;tg.style.cssText+=';display:inline-flex;gap:6px;align-items:center'}
 const n=$('rknote');if(n&&r&&rkOn)n.innerHTML=`SET BY YOUR RANK: <b style="color:${c}">${RANKS[i].toUpperCase()}</b>`;
 let e=$('eloBar');const sub=document.querySelector('#subnav>div');if(sub&&!e){e=document.createElement('span');e.id='eloBar';sub.append(e)}
 if(e){const nx=r&&eloNext();e.innerHTML=rkBadge(r?i:-1,26)+`<span><b style="color:${c}">${r?RANKS[i].toUpperCase():'UNRANKED'}</b><small>${r?`ELO ${RK.m} · ${rkTier()}`:`${5-RK.n} more match${5-RK.n==1?'':'es'} to get a rank`}</small><small>${!r?'Bomb Defusal or Wingman with bots':nx?`+${nx.need} ELO to ${nx.name}`:'Top rank reached'}</small></span>`}})(rkApply);
{const sub=document.querySelector('#subnav>div');if(sub){const w=document.createElement('span');w.id='rkMode';w.innerHTML='<button data-r="1" title="Bomb Defusal and Wingman with bots count toward your ELO; bot difficulty follows your rank">RANKED</button><button data-r="0" title="Pick any difficulty; your ELO stays the same">UNRANKED</button>';sub.insertBefore(w,$('eloBar'));const up=()=>{for(const b of w.children)b.classList.toggle('on',(b.dataset.r=='1')==rkOn)};for(const b of w.children)b.onclick=()=>{rkOn=b.dataset.r=='1';try{localStorage.setItem(KEY('hs_rkon'),rkOn?'1':'0')}catch(e){}up();rkApply()};up()}}
{const st=document.createElement('style');st.textContent=`#rkMode{display:inline-flex;gap:2px;margin-left:18px;padding-left:18px;border-left:1px solid #ffffff2a}#menu[data-tab=multiplayer] #rkMode{display:none}#eloBar{display:inline-flex;align-items:center;gap:8px;margin-left:18px;padding:2px 10px;border-left:1px solid #ffffff2a}#eloBar span{display:flex;flex-direction:column;line-height:1.15}#eloBar b{font:700 13px var(--hud);letter-spacing:.06em}#eloBar small{font:600 11px var(--hud);letter-spacing:.04em;color:#c9ced2}.rt .rkb,#rkTop .rkb,#rktag .rkb{vertical-align:middle;flex:none}.rt small .rkb{margin-right:4px}`;document.head.append(st)}
rkApply();
// tell the room your rank so everyone sees your badge over your head in the lobby
// a short quote under your name: set it in Settings > Profile, shown under your name on the home screen and over your head in room lobbies
const QK=KEY('hs_quote');let myQuote=(()=>{try{return localStorage.getItem(QK)||''}catch(e){return''}})();
{const pr=$('mypfpv')&&$('mypfpv').closest('.row');if(pr){const r=document.createElement('div');r.className='row';r.innerHTML='<label>YOUR QUOTE</label><input id="myQuote" maxlength="60" placeholder="Something under your name" style="flex:1;min-width:0;max-width:300px;padding:5px 8px;background:#0005;border:1px solid #ffffff33;color:#fff;border-radius:2px;font:13px HSSans,system-ui">';pr.after(r);const i=$('myQuote');i.value=myQuote;i.oninput=()=>{myQuote=i.value.replace(/[\u0000-\u001f<>]/g,'').slice(0,60);try{localStorage.setItem(QK,myQuote)}catch(e){}quoteShow()}}}
function quoteShow(){const tag=document.querySelector('#p-home .tag');if(!tag)return;let q=$('quoteTag');if(!q){q=document.createElement('div');q.id='quoteTag';q.style.cssText='flex-basis:100%;font:italic 500 13px HSSans,system-ui;color:#d5dade;opacity:.85;margin-top:3px;max-width:340px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';tag.append(q)}q.textContent=myQuote?'“'+myQuote+'”':'';q.style.display=myQuote?'':'none'}quoteShow();
window.hsMeta=()=>({rk:ranked()?rkIdx():-1,quote:myQuote,clip:window.hsClipId||''});
window.hsLobbyView=(f=>(v,now)=>{f(v,now);const r=hsRoom;if(!r||!r.players||!hsRoomJoined)return;for(const t of document.querySelectorAll('.rt[data-id]')){const p=r.players.find(q=>String(q.id)==t.dataset.id);if(!p)continue;const k=p.rk==null?-1:p.rk;let w=t.querySelector('.rkw');if(!w){w=document.createElement('div');w.className='rkw';w.style.cssText='display:flex;flex-direction:column;align-items:center;margin-top:2px';t.append(w)}const qt=p.id===myId?myQuote:(p.quote||'');if(w.dataset.k!==k+'|'+qt){w.dataset.k=k+'|'+qt;w.innerHTML=rkBadge(k,16);if(qt){const e=document.createElement('i');e.textContent='“'+qt+'”';e.style.cssText='display:block;font:italic 500 11px HSSans,system-ui;opacity:.85;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';w.append(e)}}}})(window.hsLobbyView);

// ---------- Surf: steep ramps you slide along by strafing into them, laid out after popular surf maps ----------
// A ramp face is steeper than 45 degrees, so you can't stand on it: gravity pulls you down it, and holding A or D into the ramp turns that fall into speed.
// Each course has 3 stages. Fall off and you go back to the start of the stage; fly through the gold gate at the end and you're sent to the next stage.
//  mesa:    long, wide ramps one after another, gently dropping (after surf_mesa, the classic beginner map)
//  utopia:  long ramps that switch sides with a big drop and a sideways transfer between them (after surf_utopia)
//  kitsune: stages of curving S-bend ramps (after surf_kitsune)
let SF=null,SFS='mesa';const surfOn=()=>started&&SF&&isMode('surf');hopCourse=()=>!!(kzOn()||surfOn());
const SFST={mesa:{hw:9,H:10.5,col:[[.86,.56,.33],[.8,.5,.3]],col2:[.95,.75,.4]},utopia:{hw:7,H:10.5,col:[[.93,.94,.97],[.86,.88,.93]],col2:[.6,.8,1]},kitsune:{hw:7,H:10.5,col:[[.84,.2,.17],[.36,.23,.16]],col2:[.95,.85,.7]}};
// every stage has its own ramp colours (two that alternate, and one for boosters, wide ramps and hop ramps)
const SFPAL={mesa:[[[.86,.56,.33],[.8,.5,.3],[.95,.75,.4]],[[.72,.3,.2],[.62,.24,.17],[.9,.5,.3]],[[.93,.84,.68],[.86,.76,.6],[.98,.6,.35]],[[.9,.45,.22],[.8,.38,.2],[1,.8,.45]],[[.55,.22,.16],[.48,.2,.15],[.95,.65,.35]],[[.8,.64,.3],[.72,.56,.28],[.95,.4,.25]]],
 utopia:[[[.95,.96,.98],[.86,.88,.93],[.6,.8,1]],[[.92,.95,1],[.7,.83,.98],[1,.84,.4]],[[.97,.95,.9],[.95,.85,.55],[.6,.8,1]],[[.92,.9,.98],[.78,.74,.95],[1,.84,.4]],[[.92,.98,.96],[.66,.92,.84],[.6,.8,1]],[[1,.95,.92],[.98,.78,.7],[1,.84,.4]]],
 kitsune:[[[.84,.2,.17],[.36,.23,.16],[.95,.85,.7]],[[.14,.12,.13],[.85,.66,.24],[.84,.2,.17]],[[.86,.22,.18],[.95,.92,.88],[.14,.12,.13]],[[.93,.36,.2],[.55,.55,.55],[.95,.85,.7]],[[.36,.23,.16],[.84,.2,.17],[.85,.66,.24]],[[.85,.66,.24],[.14,.12,.13],[.84,.2,.17]]]};
// 6 stages of roughly 35-40 s each, so a whole course takes around 4 minutes like the popular stage maps.
// Every stage is a shuffled run of different pieces, the way real surf stages change every few seconds:
// straight ramps, side transfers over a gap, big drops onto a lower ramp, S-bends, steep boosters, narrow and wide ramps, and quick hops over short ramps.
// Each course leans toward the pieces its map is known for (mesa: long and wide, utopia: transfers and drops, kitsune: curves).
// Each stage is planned like a real surf stage: a long opening ramp to build speed, then the stage's idea, then a harder finale
// before the finish gate. Later stages have narrower ramps and wider transfers. Letters: s straight, w wide, n narrow, b booster,
// d drop to a lower ramp, t a pair of transfers (across to the side and back), z four transfers in a row, h hop ramps, c curve (they alternate left and right).
const SFPLAN={mesa:[['Warm-up','swsdwsbw'],['Twin Slopes','sttsdwttw'],['Canyon Run','wbsccdwbs'],['Ledges','shwdhsbw'],['Narrows','sndnttnbw'],['Sundown','bwttdnhbzw']],
 utopia:[['Sky Bridge','sttttds'],['Free Fall','sddwdds'],['Columns','stntnbts'],['Island Hop','sdtdbtds'],['Zigzag','szzds'],['Summit','bdttnzdns']],
 kitsune:[['Fox Path','sccsccs'],['Torii Run','schcbcs'],['Spiral','sccccds'],['Lantern Steps','shtchts'],['Shrine','scncbcns'],['Nine Tails','bccttdchcs']]};
function surfBuild(){const st=SFST[SFS]||SFST.mesa,top=40,stages=[],deco=[],NS=6,PLAN=SFPLAN[SFS]||SFPLAN.mesa;
 const PAL=SFPAL[SFS]||SFPAL.mesa;
 for(let i=0;i<NS;i++){let face=-1,rf=-1,cside=i%2?1:-1;const pal=PAL[i%PAL.length],K=1,LAT=9,rs=[],cx=(i-(NS-1)/2)*110,cur={x:cx,z:-420,ang:0,y:top+300},dir=a=>[Math.sin(a),Math.cos(a)],[name,plan]=PLAN[i];
  const seg=(len,dang=0,dy=-2,hm=1,c)=>{const am=cur.ang+dang/2,[sx,sz]=dir(am);hm*=K;rs.push({x:cur.x+sx*len/2,z:cur.z+sz*len/2,ang:am,l:len+.8,y:cur.y+dy/2,dy,hw:st.hw*hm,H:st.H*Math.min(1.15,Math.max(.95,hm)),c:c||pal[rs.length%2]});cur.x+=sx*len;cur.z+=sz*len;cur.ang+=dang;cur.y+=dy};
  const gap=(len,drop,side=0)=>{const[sx,sz]=dir(cur.ang);cur.x+=sx*len+sz*side;cur.z+=sz*len-sx*side;cur.y-=drop};
  // keep each stage in its own lane: a transfer or curve that would wander too far goes the other way
  const keep=sd=>Math.abs(cur.x-cx+sd*12)>30?-sd:sd;
  // a transfer leaves from the face you are riding (rf) and lands you on the near face of the next ramp, so transfers always alternate sides
  const tr=(len=42)=>{gap(12,7,LAT*rf);seg(len,0,-5);rf=-rf};
  const P={s:()=>seg(i==0?70:60,0,-7),w:()=>seg(64,0,-6,1.4,pal[2]),n:()=>seg(44,0,-5,.8),b:()=>{seg(26,0,-15,1,pal[2]);gap(5,1);seg(34,0,-4)},
   d:()=>{gap(12,13+i);seg(70,0,-6,1.1)},t:()=>{tr();tr()},z:()=>{for(let k=0;k<4;k++)tr()},
   h:()=>{for(let k=0;k<4;k++){gap(5,2.5);seg(16,0,-2.5,.9,pal[2])}gap(5,2);seg(36,0,-4)},
   c:()=>{cside=keep(cside);const b=.075;for(let q=0;q<6;q++)seg(9,b*cside,-1.3);for(let q=0;q<6;q++)seg(9,-b*cside,-1.3);
    if(SFS=='kitsune'){const[sx,sz]=dir(cur.ang),gy=cur.y+2,gx=cur.x,gz=cur.z,red=[.82,.16,.12],blk=[.12,.1,.1],Wd=st.hw+3;deco.push([gx-sz*Wd,gy,gz+sx*Wd,1.1,12,1.1,red],[gx+sz*Wd,gy,gz-sx*Wd,1.1,12,1.1,red],[gx,gy+6.3,gz,Math.abs(sz)*2*Wd+2.6,1,Math.abs(sx)*2*Wd+2.6,blk],[gx,gy+4.8,gz,Math.abs(sz)*2*Wd,.7,Math.abs(sx)*2*Wd+.7,red])}cside=-cside}};
  // the plan, with a plain gap between pieces; a short plan repeats its middle until the stage is long enough, then the finale
  const body=plan.slice(1,-2),fin=plan.slice(-2),pieces=[];const run=k=>{pieces.push(k);if(rs.length&&!'tdzh'.includes(k))gap(6,2);P[k]()};
  // pieces that don't join well get a plain ramp between them: a transfer next to a curve, narrow ramp or hops, and two drops in a row
  let prev='';const put=k=>{if(prev&&(('tz'.includes(prev)&&'cnhd'.includes(k))||('cnh'.includes(prev)&&'tz'.includes(k))||(prev=='d'&&'dn'.includes(k))||(prev=='b'&&'tz'.includes(k))))run('s');run(k);prev=k};
  put(plan[0]);for(const k of body)put(k);let g=0;while(cur.z<160&&g++<4)for(const k of body)put(k);for(const k of fin)put(k);
  if(Math.abs(cur.ang)>.01)seg(20,-cur.ang,-2);seg(20,0,-2);
  const f=rs[0],L=rs[rs.length-1],[fx,fz]=dir(f.ang),u=(face||-1)*f.hw*.45,startY=f.y-f.dy/2-f.H*.45+1.5;
  stages.push({name,ramps:rs,last:L,pieces,start:{x:f.x-fx*(f.l/2+2.6)+fz*u,z:f.z-fz*(f.l/2+2.6)-fx*u,y:startY,yaw:Math.atan2(-fx,-fz)},low:Math.min(...rs.flatMap(q=>[q.y-q.dy/2-q.H,q.y+q.dy/2-q.H]))-6})}
 return{stages,deco,ramps:stages.flatMap(q=>q.ramps),st:0,t:0,run:false,fin:0,best:+(localStorage.getItem(KEY('hs_surf_')+SFS+mapNo)||0)}}
function surfSpawn(i){const g=SF.stages[i].start;Object.assign(me,{x:g.x,z:g.z,y:g.y,vx:0,vy:0,vz:0,dead:0,hp:100,yaw:g.yaw,pit:-.3,ground:true})}
function startSurf(){match=false;dm=false;for(const k in others)delete others[k];loadMap(mapNo);B.length=0;SF=surfBuild();SF.scene=courseScene('surf',SFS,SF);B.push([0,0,-1,-1,0,'deco',0,{list:SF.deco.concat(SF.scene.deco)}]);
 for(const g of SF.stages){const s=g.start;B.push([s.x,s.z,4,4,s.y,'kzpad',s.y-.6]);for(const q of g.ramps)B.push([q.x,q.z,-1,-1,q.y,'surframp',0,q]);const L=g.last,ez=L.z+Math.cos(L.ang)*(L.l/2+2);B.push([L.x,ez,-1,-1,L.y,'surfgoal',0,{x:L.x,z:ez,y:L.y+L.dy/2-L.H*.4,w:L.hw*2+8,d:.6}])}
 HS3.setMap(mapNo,{course:1,sites:{},look:SF.scene.look},B,HALF);own.clear();own.add(0);me.w=0;money=0;me.team='CT';SF.st=0;surfSpawn(0);announce('SURF  -  '+SF.stages.length+' stages\nWalk off onto the ramp, hold A or D into it and steer with the mouse  ·  R: restart the stage',7)}
const surfEnd=()=>{if(!SF)return;SF=null;loadMap(mapNo);HS3.setMap(mapNo,theme,B,HALF);hud.kz.style.display='none'};
// where you are next to a ramp: along its length (a) and across it (u)
const rampLocal=(r,x,z)=>{const s=Math.sin(r.ang),c=Math.cos(r.ang),dx=x-r.x,dz=z-r.z;return{a:dx*s+dz*c,u:dx*c-dz*s,s,c}};
// push the player out of a ramp face and take away the part of the speed going into it (the same velocity clip Source does)
const surfClip=()=>{if(!SF)return false;let on=false;for(const r of SF.ramps){const{a,u,s,c}=rampLocal(r,me.x,me.z);if(Math.abs(a)>r.l/2||Math.abs(u)>r.hw)continue;
 const k=r.H/r.hw,g=r.dy/r.l,sy=r.y+g*a-k*Math.abs(u);if(me.y>sy+.02||me.y<sy-r.H-2)continue;
 const sg=u<0?-1:1,N=Math.sqrt(k*k+g*g+1),nx=(sg*k*c-g*s)/N,ny=1/N,nz=(-sg*k*s-g*c)/N,pen=(sy-me.y)*ny;me.x+=nx*pen;me.y+=ny*pen;me.z+=nz*pen;
 const vn=me.vx*nx+me.vy*ny+me.vz*nz;if(vn<0){me.vx-=nx*vn;me.vy-=ny*vn;me.vz-=nz*vn}me.ground=false;on=true}return on};
move=(f=>dt=>{f(dt);if(SF&&surfOn())surfClip()})(move);
addEventListener('keydown',e=>{if(!surfOn()||e.repeat)return;if(e.code=='KeyR'){e.stopImmediatePropagation();if(SF.fin){SF.fin=0;SF.st=0;SF.t=0;SF.run=false}else if(SF.st==0){SF.run=false;SF.t=0}surfSpawn(SF.st)}},true);
{const f0=frame;frame=function(now){f0(now);if(!surfOn()){if(SF&&!started)surfEnd();return}if(hsPaused())return;const dt=Math.min(.03,(now-(SF.last||now))/1000);SF.last=now;const g=SF.stages[SF.st];
 if(!SF.fin){if(!SF.run&&!me.ground)SF.run=true;if(SF.run)SF.t+=dt}
 const e=rampLocal(g.last,me.x,me.z);
 if(!SF.fin&&e.a>g.last.l/2-5&&Math.abs(e.u)<g.last.hw+8&&me.y>g.low){if(SF.st<SF.stages.length-1){SF.st++;say('Stage '+(SF.st+1)+'  ·  '+(SF.stages[SF.st].name||''));snd(700,.12,.2,'triangle');surfSpawn(SF.st)}else{SF.fin=1;SF.run=false;const nb=!SF.best||SF.t<SF.best;if(nb){SF.best=SF.t;try{localStorage.setItem(KEY('hs_surf_')+SFS+mapNo,SF.t.toFixed(3))}catch(e){}}announce('FINISHED  '+fmtT(SF.t)+(nb?'  -  NEW BEST':''),6);snd(880,.4,.3,'square');window.hsKzDone&&hsKzDone(SF.t);surfSpawn(SF.st)}}
 if(me.y<g.low){surfSpawn(SF.st);if(SF.st==0&&!SF.fin){SF.run=false;SF.t=0}}
 hud.kz.style.display='block';hud.kz.innerHTML=`<b>${fmtT(SF.t)}</b><small>STAGE ${SF.st+1}/${SF.stages.length} · BEST ${SF.best?fmtT(SF.best):'—'} · ${Math.round(Math.hypot(me.vx,me.vz)*39.37)} u/s · R: restart the stage</small>`}}
startMatch=(f=>()=>{if(isMode('surf'))return startSurf();surfEnd();f()})(startMatch);
hsQuitMatch=(f=>()=>{f();surfEnd()})(hsQuitMatch);

// ---------- Bhop and Surf modes pick a course instead of a bomb map ----------
{const main=document.querySelector('#p-play .main.maps');if(main){
 const big=[...MAPS.keys()].filter(i=>(MAPS[i].half||30)>=50),pickM=k=>big.length?big[k%big.length]:k%MAPS.length;
 const BH=[['weave','Weaver','A weaving mix: zigzags, stairs, drops and long jumps',['#2b5876','#4e4376'],0],['blocks','Stepping Stones','Lots of small square blocks, quick hops left and right',['#355c7d','#6c5b7b'],1],['eazy','Long Walk','Wide, long platforms: the easy one to learn on',['#11998e','#38ef7d'],2],['cliff','Cliffside','Big climbs and big drops, keep your speed',['#cb356b','#bd3f32'],3]];
 const SU=[['mesa','Long Slopes','Long, wide ramps in a row, like surf_mesa: learn here',['#4facfe','#00c6fb'],0],['utopia','Skyline','Long ramps that switch sides over big drops, like surf_utopia',['#43cea2','#185a9d'],1],['kitsune','Fox Trail','Stages of curving S-bend ramps, like surf_kitsune',['#f857a6','#ff5858'],2]];
 // an emblem for each course in the same style as the map badges: a coloured shape, a picture of what the course is, and its name on a plate
 const GL={weave:'<path d="M18 58l14-10 14 10 14-10 14 10 10-7" fill="none" stroke-width="6"/><rect x="14" y="30" width="16" height="7" rx="1"/><rect x="42" y="22" width="16" height="7" rx="1"/><rect x="70" y="30" width="16" height="7" rx="1"/>',blocks:'<rect x="17" y="44" width="13" height="13" rx="1"/><rect x="36" y="34" width="13" height="13" rx="1"/><rect x="55" y="44" width="13" height="13" rx="1"/><rect x="72" y="28" width="13" height="13" rx="1"/>',eazy:'<rect x="12" y="46" width="34" height="8" rx="1"/><rect x="54" y="36" width="34" height="8" rx="1"/><path d="M30 34q20-22 40-12" fill="none" stroke-width="4" stroke-dasharray="5 5"/>',cliff:'<path d="M14 60h16V44h16V30h14v14h14v16h12" fill="none" stroke-width="6" stroke-linejoin="round"/><circle cx="53" cy="20" r="5"/>',mesa:'<path d="M10 60L50 22l40 38z"/><path d="M28 32q22-14 46 2" fill="none" stroke-width="4"/>',utopia:'<path d="M6 62L30 30l24 32zM46 62L70 30l24 32z"/><path d="M30 26q20-12 40 0" fill="none" stroke-width="4"/>',kitsune:'<path d="M10 62C30 20 50 70 90 30l2 10C56 78 34 34 18 64z"/><path d="M40 18l6-10 6 10M58 18l6-10 6 10" fill="none" stroke-width="4"/>'};
 const SH=['<path d="M50 5 90 27v46L50 95 10 73V27z"/>','<rect x="6" y="6" width="88" height="88" rx="16"/>','<circle cx="50" cy="50" r="44"/>','<path d="M50 4 96 50 50 96 4 50z"/>'];
 const crsEmb=(s,n,c,k)=>{const f='#fff3d6';return`<svg class="emb" viewBox="-4 -4 108 108" aria-hidden="true"><g fill="${c[1]}" stroke="${f}" stroke-width="4" stroke-linejoin="round">${SH[k%4]}</g><g fill="${f}" stroke="${f}" stroke-linecap="round" stroke-linejoin="round">${GL[s]||''}</g><rect x="4" y="69" width="92" height="15" rx="2" fill="#12161c" stroke="${f}" stroke-width="2"/><text x="50" y="80.500" text-anchor="middle" style="font-family:var(--hud)" font-weight="700" font-size="${n.length>11?9.5:11}" letter-spacing="1" fill="${f}">${n.toUpperCase()}</text></svg>`};
 const grid=document.createElement('div');grid.id='courseGrid';main.after(grid);let cur={kz:'weave',surf:'mesa'};
 const best=(k,s,m)=>{try{return+(localStorage.getItem(k=='surf'?KEY('hs_surf_')+s+m:'hs_kz_'+s+m)||0)}catch(e){return 0}};
 const draw=()=>{const sf=MODE=='surf',L=sf?SU:BH,key=sf?'surf':'kz';grid.innerHTML=`<h3>${sf?'SURF COURSES':'BHOP COURSES'}</h3>`+L.map(([s,n,d,c,k])=>{const m=pickM(k),b=best(key,s,m);return`<button class="crs${cur[key]==s?' on':''}" data-s="${s}" data-mm="${m}" style="background:linear-gradient(180deg,#0000 35%,#000b),url(hs/img/course_${s}.jpg) center/cover,linear-gradient(135deg,${c[0]},${c[1]})">${crsEmb(s,n,c,k)}<b>${n}</b><span>${d}</span><small>${sf?'6 STAGES':'5 STAGES'} · ABOUT 4 MIN${b?' · BEST '+fmtT(b):''}</small></button>`}).join('');
  grid.querySelectorAll('.crs').forEach(b=>b.onclick=()=>{cur[key]=b.dataset.s;if(sf)SFS=b.dataset.s;else KZS=b.dataset.s;const mb=main.querySelector(`button[data-m="${b.dataset.mm}"]`);if(mb)mb.click();draw()});
  if(sf)SFS=cur.surf;else KZS=cur.kz;const on=grid.querySelector('.crs.on');const mb=on&&main.querySelector(`button[data-m="${on.dataset.mm}"]`);if(mb&&!mb.classList.contains('on'))mb.click()};
 const sync=()=>{const c=['kz','kzf','surf'].includes(MODE);main.style.display=c?'none':'';grid.style.display=c?'block':'none';if(c)draw()};
 document.querySelectorAll('#modes button,#modeList .mi').forEach(b=>b.addEventListener('click',()=>setTimeout(sync)));
 document.querySelector('.tab[data-t=play]')?.addEventListener('click',()=>setTimeout(sync));sync();
 const st=document.createElement('style');st.textContent=`#courseGrid{flex:1;align-self:stretch;display:none;padding:0 6px;overflow-y:auto}#courseGrid h3{margin:0 0 10px;font:700 15px var(--hud);letter-spacing:.14em;opacity:.8}#courseGrid .crs{display:inline-flex;flex-direction:column;justify-content:flex-end;gap:4px;width:calc(50% - 10px);height:200px;margin:0 8px 12px 0;padding:16px 18px;border:2px solid #ffffff30;border-radius:4px;color:#fff;text-align:left;cursor:pointer;vertical-align:top;box-shadow:inset 0 -90px 60px -30px #0008}#courseGrid .crs:hover{border-color:#ffffffaa}#courseGrid .crs.on{border-color:#fff;box-shadow:inset 0 -90px 60px -30px #0008,0 0 0 2px #fff}#courseGrid .crs{position:relative;height:230px!important}#courseGrid .crs .emb{position:absolute;left:50%;top:14px;width:118px;height:118px;transform:translateX(-50%);filter:drop-shadow(0 4px 10px #0009)}#courseGrid .crs b{font:700 26px var(--hud);letter-spacing:.04em;text-shadow:0 2px 6px #0008}#courseGrid .crs span{font:500 14px HSSans,system-ui;opacity:.92}#courseGrid .crs small{font:700 11px var(--hud);letter-spacing:.1em;opacity:.75;text-transform:uppercase}`;document.head.append(st)}}

// ---- C4 keypad: planting means typing the arming code, like the code you see punched in on CS2's C4 ----
// Press E at a bombsite with the bomb: the keypad opens and you type 7355608 on the number keys (top row or numpad).
// A wrong digit clears it; moving, jumping or Escape puts the bomb away. Once the code is in, the bomb arms in under a second.
// In multiplayer the guest tells the host the code is in (ac), and the host plants it the same way.
const hsC4P=window.hsC4P={open:false,armed:false,typed:'',code:'7355608'};
{const st=document.createElement('style');st.textContent=`#c4pad,#c4pad *{box-sizing:border-box;line-height:1.2}#c4pad div{width:auto;height:auto;position:static}#c4pad{position:fixed;left:74%;bottom:20%;transform:translateX(-50%);z-index:30;display:none;font-family:var(--hud);pointer-events:none;
 background:linear-gradient(#3b3a2c,#23231a);border:2px solid #121208;border-radius:8px;padding:12px 14px 14px;box-shadow:0 10px 30px #000a,inset 0 1px #ffffff22;width:230px}
#c4pad.on{display:block}#c4pad .c4hd{display:flex;justify-content:space-between;color:#c9c39a;font-size:11px;letter-spacing:2px;margin-bottom:8px}#c4pad .c4hd b{color:#ff4a3a}
#c4pad .c4lcd{background:#0d1c0d;border:2px solid #050a05;border-radius:4px;padding:6px 8px;display:flex;gap:5px;justify-content:center;margin-bottom:10px}
#c4pad .c4lcd i{font-style:normal;width:20px;height:28px;display:grid;place-items:center;font-size:22px;color:#1e3a1e;background:#0a160a;border-radius:2px}
#c4pad .c4lcd i.f{color:#7dff6a;text-shadow:0 0 8px #4cff38}#c4pad .c4lcd i.n{outline:1px solid #4cff3866}
#c4pad.bad .c4lcd{animation:c4bad .25s}@keyframes c4bad{50%{background:#3a0d0d}}#c4pad.arm .c4lcd i{color:#ff5a3a;text-shadow:0 0 8px #ff3a1a}
#c4pad .c4keys{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}#c4pad .c4keys span{background:#151510;color:#ddd6aa;border-radius:4px;padding:6px 0;text-align:center;font-size:15px;box-shadow:inset 0 -2px #000}
#c4pad .c4keys span.p{background:#5d5a3a;color:#fff}#c4pad .c4tip{color:#c9c39a;font-size:11px;text-align:center;margin-top:9px;letter-spacing:1px}#c4pad .c4tip b{color:#7dff6a;letter-spacing:3px}body:not([data-touch="1"]) #c4pad{display:none!important}#prog .c4c{display:block;font:700 19px var(--hud);letter-spacing:.32em;margin-top:5px;color:#ffffff70}#prog .c4c b{color:#8dff7a}#prog .c4c+small{display:block;font:500 12px HSSans,system-ui;letter-spacing:.04em;margin-top:5px;opacity:.75}`;document.head.appendChild(st)}
const c4el=document.createElement('div');c4el.id='c4pad';c4el.innerHTML=`<div class="c4hd"><span>C4 EXPLOSIVE</span><b>●</b></div><div class="c4lcd">${'<i></i>'.repeat(7)}</div><div class="c4keys">${'123456789'.split('').map(k=>`<span data-k="${k}">${k}</span>`).join('')}<span>*</span><span data-k="0">0</span><span>#</span></div><div class="c4tip">TYPE <b>7355608</b> · MOVE TO CANCEL</div>`;document.body.appendChild(c4el);
const c4draw=()=>{c4el.classList.toggle('on',hsC4P.open);c4el.classList.toggle('arm',hsC4P.armed);c4el.querySelectorAll('.c4lcd i').forEach((e,k)=>{const f=k<hsC4P.typed.length;e.textContent=f?hsC4P.typed[k]:'_';e.className=f?'f':k==hsC4P.typed.length?'n':''})};
let c4E=false;addEventListener('keyup',e=>{if(e.code=='KeyE')c4E=false});
const c4open=()=>{Object.assign(hsC4P,{open:true,armed:false,typed:'',t0:performance.now(),lt:0,d:null});act=0;c4draw();hsFx('gear',1,{wet:.02})};
const c4close=()=>{if(!hsC4P.open)return;hsC4P.open=hsC4P.armed=false;hsC4P.typed='';keys.KeyE=false;act=0;/* the gun comes back up */drawT=1;rackT=9;cool=Math.max(cool,.35);c4draw()};
addEventListener('keydown',e=>{const mine=match&&me.team=='T'&&bomb.carrier==me&&!bomb.on;
 if(e.code=='KeyE')c4E=true;
 if(!hsC4P.open){if(e.code=='KeyE'&&mine&&canAct(me))c4open();return}
 const m=/^(?:Digit|Numpad)(\d)$/.exec(e.code);
 if(m){e.preventDefault();e.stopImmediatePropagation();if(hsC4P.armed)return;const d=m[1];hsC4P.d=d;hsC4P.lt=performance.now();const k=c4el.querySelector(`.c4keys [data-k="${d}"]`);if(k){k.classList.add('p');setTimeout(()=>k.classList.remove('p'),120)}
  if(d==hsC4P.code[hsC4P.typed.length]){hsC4P.typed+=d;hsFx('key'+(1+hsC4P.typed.length%4),1,{wet:.02,rate:.97+Math.random()*.06});if(hsC4P.typed.length==hsC4P.code.length){hsC4P.armed=true;hsC4P.at=performance.now();act=Math.max(0,PLANT-.7);hsFx('beep',.8,{wet:.02,at:.12})}}
  else{hsC4P.typed='';snd(220,.2,.25,'sawtooth');c4el.classList.remove('bad');void c4el.offsetWidth;c4el.classList.add('bad')}c4draw();return}
 if(/^Key[WASD]$|^Space$|^Escape$/.test(e.code)&&!hsC4P.armed){c4close();c4E=false}},true);
// before each frame: hold E for the game only once the code is in (that's what plants, here and on the host); keep still while typing
// without the code the bomb can't be planted, holding E or not
// while typing, the number keys only type: no weapon swaps or grenades
pick=(f=>(...a)=>hsC4P.open?undefined:f(...a))(pick);
acting=(f=>()=>match&&me.team=='T'&&!bomb.on&&!(hsC4P.open&&hsC4P.armed)?false:f())(acting);
frame=(f=>now=>{if(!hsC4P.open&&c4E&&match&&me.team=='T'&&bomb.carrier==me&&!bomb.on&&canAct(me))c4open();if(hsC4P.open){if(!match||bomb.on||me.dead||!canAct(me))c4close();else{keys.KeyE=hsC4P.armed;if(!hsC4P.armed){me.vx=me.vz=0;act=0}}}f(now);
 {const p=$('prog'),q=hsC4P.open?'41%':'';if(p&&p.style.top!=q)p.style.top=q}if(hsC4P.open&&!hsC4P.armed){const p=$('prog');if(p)p.innerHTML='TYPE THE CODE<span class="c4c"><b>'+hsC4P.typed+'</b>'+hsC4P.code.slice(hsC4P.typed.length)+'</span><small>move to cancel</small>'}})(frame);

// ---- course scenery: every course looks like the kind of map it is named after ----
// Everything here is drawn only (it never collides). Each course gets its own sky, sun and fog, a ground far below,
// its own set pieces along the way, a glowing stage number at every stage start and a gate at every finish.
function courseScene(kind,id,c){let sd=777+id.length*53;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,D=[],bx=(x,y,z,w,h,d,col,m)=>D.push([x,y,z,w,h,d,col,m]),
 blob=(x,y,z,rad,col,sq=.75,m='plain')=>D.push([x,y,z,rad,sq,0,col,m,'blob']),cyl=(x,y,z,r0,h,r1,col,m='concrete',seg=10)=>D.push([x,y,z,r0,h,r1,col,m,'cyl',seg]);
 // a big seven-segment number made of glowing bars
 const SEG={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg'},num=(n,x,y,z,sz,col)=>{const ds=String(n).split(''),t=sz*.2;/* a dark sign board behind the digits */bx(x,y+sz,z+t*1.5,ds.length*sz*1.5+sz,sz*3,t,[.08,.08,.1],'metal');bx(x,y+sz,z+t*2.2,ds.length*sz*1.5+sz*1.3,sz*3.3,t*.6,col.map(v=>v*.5),'plain');ds.forEach((d,k)=>{const ox=x+(k-(ds.length-1)/2)*sz*1.5;
  for(const g of SEG[d]){const P={a:[0,2,1],g:[0,1,1],d:[0,0,1],f:[-.5,1.5,0],b:[.5,1.5,0],e:[-.5,.5,0],c:[.5,.5,0]}[g];bx(ox+P[0]*sz,y+P[1]*sz,z,P[2]?sz:t,P[2]?t:sz,t,col,'glow')}})};
 const gate=(x,y,z,w,col,frame,ax)=>{/* a finish frame across the track: two posts and a lintel, with a glowing strip */const W=w/2+1.2;if(ax){bx(x,y+5,z-W,1.2,10,1.2,frame);bx(x,y+5,z+W,1.2,10,1.2,frame);bx(x,y+10.4,z,1.6,1.2,2*W+1.2,frame);bx(x,y+9.6,z,.4,.4,2*W,col,'glow')}
  else{bx(x-W,y+5,z,1.2,10,1.2,frame);bx(x+W,y+5,z,1.2,10,1.2,frame);bx(x,y+10.4,z,2*W+1.2,1.2,1.6,frame);bx(x,y+9.6,z,2*W,.4,.4,col,'glow')}};
 const LK={
  mesa:{sky:[[.2,.36,.72],[1,.62,.38]],haze:[1,.72,.52],sun:[.6,.32,-.72],sc:[1,.76,.52],cloud:.18},
  utopia:{sky:[[.1,.38,.95],[.8,.92,1]],haze:[.86,.93,1],sun:[.3,.85,.4],sc:[1,.97,.9],cloud:.55},
  kitsune:{sky:[[.2,.12,.36],[1,.56,.6]],haze:[.86,.56,.64],sun:[-.7,.26,.5],sc:[1,.62,.56],cloud:.35},
  weave:{sky:[[.02,.02,.08],[.2,.08,.32]],haze:[.12,.06,.2],sun:[.3,.8,.2],sc:[.62,.62,1],cloud:0},
  blocks:{sky:[[.42,.68,1],[.98,.99,1]],haze:[.94,.96,1],sun:[.4,.8,.3],sc:[1,.98,.94],cloud:.6},
  eazy:{sky:[[.24,.52,.92],[.86,.94,1]],haze:[.8,.9,.96],sun:[-.4,.78,.4],sc:[1,.94,.8],cloud:.45},
  cliff:{sky:[[.34,.48,.62],[.82,.86,.88]],haze:[.72,.78,.82],sun:[.5,.6,-.5],sc:[.95,.92,.86],cloud:.7}}[id]||{};
 if(kind=='surf'){const S=c.stages,lo=Math.min(...S.map(q=>q.low)),xs=S.flatMap(q=>q.ramps.map(r=>r.x)),zs=S.flatMap(q=>q.ramps.map(r=>r.z)),X0=Math.min(...xs)-120,X1=Math.max(...xs)+120,Z0=Math.min(...zs)-120,Z1=Math.max(...zs)+120,cx=(X0+X1)/2,cz=(Z0+Z1)/2;
  S.forEach((g,i)=>{const p=g.start,f=g.ramps[0],L=g.last,[lx,lz]=[Math.sin(L.ang),Math.cos(L.ang)],ex=L.x+lx*L.l/2,ez=L.z+lz*L.l/2,ey=L.y-L.dy/2-L.H;
   // the start platform
   const py=p.y-.6;
   if(id=='mesa'){bx(p.x,py-1,p.z,16,2,14,[.86,.6,.38],'sand');for(const[a,b]of[[-7,-6],[7,-6],[-7,6],[7,6]])bx(p.x+a,py-8,p.z+b,1,14,1,[.45,.3,.2],'wood');bx(p.x,py-.05,p.z,16.4,.3,.6,[.45,.3,.2],'wood')}
   if(id=='utopia'){bx(p.x,py-1,p.z,18,2,16,[.95,.95,.97],'concrete');bx(p.x,py-2.4,p.z,19,.8,17,[.95,.8,.4],'plain');for(const[a,b]of[[-8,-7],[8,-7],[-8,7],[8,7]]){cyl(p.x+a,py+5,p.z+b,.7,10,.6,[.97,.97,.98],'concrete',14);bx(p.x+a,py+10.3,p.z+b,2,.6,2,[.95,.8,.4],'plain')}}
   if(id=='kitsune'){bx(p.x,py-1,p.z,16,2,14,[.3,.2,.14],'wood');gate(p.x,py,p.z+6,12,[1,.5,.3],[.82,.16,.12],false);for(const a of[-7,7]){bx(p.x+a,py+.8,p.z-5,1,1.6,1,[.6,.6,.58],'concrete');bx(p.x+a,py+2,p.z-5,.8,.8,.8,[1,.75,.4],'glow');bx(p.x+a,py+2.7,p.z-5,1.6,.4,1.6,[.5,.5,.48],'concrete')}}
   // the stage number, floating ahead of the start, and a gate where the stage ends
   const nc={mesa:[1,.7,.35],utopia:[.45,.75,1],kitsune:[1,.45,.35]}[id]||[1,1,1];num(i+1,p.x+Math.sin(f.ang)*30,p.y+8,p.z+Math.cos(f.ang)*30,4,nc);
   gate(ex,ey+L.H*.4,ez,L.hw*2,nc,{mesa:[.45,.3,.2],utopia:[.95,.95,.97],kitsune:[.82,.16,.12]}[id]||[.5,.5,.5],Math.abs(lz)<.5);
   // set pieces along the stage
   g.ramps.forEach((q,k)=>{const sx=Math.cos(q.ang),sz=-Math.sin(q.ang),side=k%2?-1:1,qy=q.y-q.H;
    if(id=='mesa'&&k%2==0){// layered sandstone mesas rising from the canyon floor
     const off=q.hw+18+r()*16,x=q.x+sx*off*side,z=q.z+sz*off*side,top=qy+r()*30-5,H=top-(lo-40),w=14+r()*12,bands=[[.78,.42,.25],[.86,.56,.33],[.7,.34,.22],[.9,.66,.42]];let y=lo-40,ww=w;
     for(let b=0;b<4;b++){const h=H/4;bx(x,y+h/2,z,ww,h,ww*.9,bands[(b+k)%4],'sand');y+=h;ww*=.86}if(r()<.3)cyl(x+sx*ww,lo-40+H*.3,z+sz*ww,2.5,H*.6,1,[.7,.38,.24],'sand',7)}
    if(id=='utopia'){if(k%4==0)for(const sd2 of[-1,1]){const x=q.x+sx*(q.hw+16)*sd2,z=q.z+sz*(q.hw+16)*sd2;cyl(x,qy-40,z,2.2,120,2,[.97,.97,.98],'concrete',16);bx(x,qy+20.5,z,6,1.2,6,[.95,.8,.4],'plain')}
     if(r()<.45){const off=(q.hw+40+r()*60)*side;blob(q.x+sx*off,qy-20-r()*40,q.z+sz*off,10+r()*12,[.94,.9,.86],.35,'concrete');blob(q.x+sx*off,qy-16-r()*30,q.z+sz*off,8,[.5,.78,.4],.25,'leaf')}}
    if(id=='kitsune'&&k%3==0){// small rock islands with cherry trees and stone lanterns beside the trail
     const off=(q.hw+10+r()*10)*side,x=q.x+sx*off,z=q.z+sz*off,y=qy+2+r()*6;blob(x,y-3,z,6,[.45,.42,.4],.5,'concrete');cyl(x,y+2.5,z,.5,6,.35,[.3,.2,.14],'wood',7);
     for(let b=0;b<3;b++)blob(x+(r()-.5)*4,y+6+r()*2,z+(r()-.5)*4,3+r()*1.5,[1,.62+r()*.12,.78],.7,'leaf');if(r()<.5){bx(x+3,y+.8,z,.8,1.6,.8,[.6,.6,.58]);bx(x+3,y+1.9,z,.7,.7,.7,[1,.75,.4],'glow')}}});
   // kitsune: a pagoda where each stage ends
   if(id=='kitsune'){const x=ex+lz*28,z=ez-lx*28;let y=ey-6;for(let t=0;t<4;t++){const w=12-t*2.2;bx(x,y+2,z,w*.7,4,w*.7,[.82,.16,.12],'plaster');bx(x,y+4.4,z,w+3,.8,w+3,[.18,.16,.17],'tiles');y+=4.8}cyl(x,y+2,z,.3,5,.1,[.85,.66,.24],'metal',6)}});
  // the ground far below, and the land around the course
  const GW=X1-X0+800,GD=Z1-Z0+800;
  if(id=='mesa'){bx(cx,lo-41,cz,GW,2,GD,[.9,.66,.42],'sand');for(let k=0;k<40;k++){const a=k/40*Math.PI*2,R=Math.max(X1-X0,Z1-Z0)/2+150+r()*120,x=cx+Math.cos(a)*R,z=cz+Math.sin(a)*R*1.2,H=120+r()*160,w=40+r()*50;bx(x,lo-40+H/2,z,w,H,w*.8,[.8+r()*.1,.48+r()*.1,.3],'sand');bx(x,lo-40+H+3,z,w*.8,6,w*.65,[.7,.36,.24],'sand')}
   for(let k=0;k<60;k++){const x=X0+r()*(X1-X0),z=Z0+r()*(Z1-Z0);cyl(x,lo-36,z,.8,8,.7,[.3,.55,.28],'leaf',6);bx(x+1.4,lo-35,z,2,.8,.8,[.3,.55,.28],'leaf')}}
  if(id=='utopia'){bx(cx,lo-161,cz,GW,2,GD,[.25,.5,.85],'plain');for(let k=0;k<70;k++){const x=X0-200+r()*(X1-X0+400),z=Z0-200+r()*(Z1-Z0+400);blob(x,lo-70-r()*30,z,26+r()*26,[1,1,1],.3,'plain')}}
  if(id=='kitsune'){bx(cx,lo-41,cz,GW,2,GD,[.12,.26,.3],'plain');for(let k=0;k<26;k++){const a=k/26*Math.PI*2,R=Math.max(X1-X0,Z1-Z0)/2+180+r()*140,H=160+r()*160;cyl(cx+Math.cos(a)*R,lo-40+H/2,cz+Math.sin(a)*R*1.2,70+r()*50,H,4,[.32,.24,.36],'concrete',7);cyl(cx+Math.cos(a)*R,lo-40+H*.92,cz+Math.sin(a)*R*1.2,14,H*.16,2,[.95,.92,.96],'plain',7)}}
  const far=Math.min(1500,Math.max(700,lo<0?900:900));return{look:{id:'surf_'+id,...LK,fog:[90,far*.9],far},deco:D}}
 // bhop: lanes of pads; the checkpoints are where each stage starts and ends
 const P=c.pads,top=c.top,xs=P.map(q=>q.x),zs=P.map(q=>q.z),X0=Math.min(...xs)-30,X1=Math.max(...xs)+30,Z0=Math.min(...zs)-30,Z1=Math.max(...zs)+30,cx=(X0+X1)/2,cz=(Z0+Z1)/2,cps=P.filter(q=>q.cp);
 const nc={weave:[.4,.9,1],blocks:[1,.45,.6],eazy:[1,.85,.3],cliff:[1,.7,.3]}[id]||[1,1,1];
 cps.forEach((q,k)=>{if(k<cps.length-1)num(k+1,q.x,q.h+9,q.z,2.6,nc);else gate(q.x,q.h,q.z,q.w+2,nc,[.2,.2,.22],false)});
 if(id=='weave'){// neon night: a glowing grid far below, light strips under every pad, tall neon pillars
  bx(cx,top-40,cz,X1-X0+400,1,Z1-Z0+400,[.03,.03,.06],'plain');for(let x=Math.ceil((X0-200)/24)*24;x<X1+200;x+=24)bx(x,top-39.4,cz,.3,.2,Z1-Z0+400,[.6,.2,1],'glow');for(let z=Math.ceil((Z0-200)/24)*24;z<Z1+200;z+=24)bx(cx,top-39.4,z,X1-X0+400,.2,.3,[.2,.6,1],'glow');
  P.forEach((q,k)=>{if(!q.cp)bx(q.x,q.h-.66,q.z,q.sx*.9,.08,q.sz*.9,k%2?[.3,.8,1]:[.85,.35,1],'glow')});
  for(let k=0;k<50;k++){const x=X0-40+r()*(X1-X0+80),z=Z0+r()*(Z1-Z0);if(P.some(q=>Math.hypot(q.x-x,q.z-z)<10))continue;const H=30+r()*50;bx(x,top-40+H/2,z,1.4,H,1.4,r()<.5?[.3,.8,1]:[.9,.35,1],'glow');bx(x,top-40+H+.6,z,4,1.2,4,[.1,.1,.14],'metal')}}
 if(id=='blocks'){// bhop_badges-like: a huge checkerboard floor, white walls with big coloured squares, floating cubes
  const T2=24;for(let x=X0-60;x<X1+60;x+=T2)for(let z=Z0-60;z<Z1+60;z+=T2)bx(x+T2/2,top-30,z+T2/2,T2,1,T2,((Math.round((x-X0)/T2)+Math.round((z-Z0)/T2))%2)?[.95,.95,.97]:[.36,.38,.48],'tiles');
  for(const sx of[-1,1]){const wx=sx>0?X1+60:X0-60;bx(wx,top+10,cz,2,80,Z1-Z0+120,[.97,.97,.98],'concrete');for(let z=Z0;z<Z1;z+=30)bx(wx-sx*1.2,top+10+(r()-.5)*30,z,.4,10,10,RAIN[(r()*6)|0],'plain')}
  for(let k=0;k<70;k++){const x=X0+r()*(X1-X0),z=Z0+r()*(Z1-Z0),y=top+14+r()*30,s=2+r()*5;bx(x,y,z,s,s,s,RAIN[k%6],'plain')}}
 if(id=='eazy'){// a summer meadow: grass below, trees, a pond, fences and clouds
  bx(cx,top-12,cz,X1-X0+700,1,Z1-Z0+700,[.42,.66,.3],'sand');bx(cx+(r()-.5)*60,top-11.4,cz+(r()-.5)*200,70,.3,110,[.3,.55,.8],'plain');
  for(let k=0;k<110;k++){const x=X0-120+r()*(X1-X0+240),z=Z0-60+r()*(Z1-Z0+120);if(P.some(q=>Math.hypot(q.x-x,q.z-z)<7))continue;const h=5+r()*4;cyl(x,top-12+h/2,z,.45,h,.35,[.4,.28,.18],'wood',7);blob(x,top-12+h+1.5,z,3+r()*1.8,[.3+r()*.12,.55+r()*.12,.25],.85,'leaf')}
  for(let z=Z0;z<Z1;z+=6)for(const x of[X0-8,X1+8]){bx(x,top-11,z,.3,2,.3,[.6,.45,.3],'wood');bx(x,top-10.4,z+3,.15,.15,6,[.6,.45,.3],'wood')}
  for(let k=0;k<40;k++)blob(X0-200+r()*(X1-X0+400),top+50+r()*30,Z0-200+r()*(Z1-Z0+400),12+r()*14,[1,1,1],.35,'plain')}
 if(id=='cliff'){// a canyon: stepped rock walls either side, waterfalls into a river, pines on the ledges
  bx(cx,top-36,cz,X1-X0+80,1,Z1-Z0+400,[.12,.3,.36],'plain');for(const sx of[-1,1])bx(sx>0?X1+10:X0-10,top-35,cz,24,2,Z1-Z0+400,[.42,.38,.32],'gravel');
  for(const sx of[-1,1])for(let z=Z0-120;z<Z1+120;z+=26){const x=sx>0?X1+20:X0-20,H=70+r()*50,w=24+r()*20;bx(x+sx*w/2,top-36+H/2,z,w,H,28,[.5+r()*.08,.42+r()*.06,.34],'block');bx(x+sx*(w/2+12),top-36+H+12,z,w,24,28,[.46,.4,.34],'block');
   if(r()<.5)for(let t=0;t<3;t++){const px=x+sx*(4+r()*w*.6),py=top-36+H,pz=z+(r()-.5)*20;cyl(px,py+5,pz,3,10,0,[.18,.36,.22],'leaf',7);cyl(px,py+.8,pz,.4,1.6,.4,[.35,.25,.15],'wood',5)}
   if(r()<.22){const fx=x-sx*.4,fy=top-36+H*.55;bx(fx,fy,z,1.4,H*.9,8,[.75,.9,1],'plain');blob(fx-sx*2,top-35,z,7,[.95,.98,1],.4,'plain')}}}
 return{look:{id:'kz_'+id,...LK,fog:[60,620],far:700},deco:D}}
