// ============ pings (middle mouse, or a tap on Z) and the radio wheel (hold Z), after CS2. bots answer and do what they are asked ============
// where a point of the world is on the screen: [0..1, 0..1, metres in front of you]
const hsProj=(c,x,y,z)=>{const dx=x-c.x,dz=z-c.z,r=dx*Math.cos(c.yaw)-dz*Math.sin(c.yaw),f=-dx*Math.sin(c.yaw)-dz*Math.cos(c.yaw),u=y-c.y,F=f*Math.cos(c.pit)+u*Math.sin(c.pit),V=u*Math.cos(c.pit)-f*Math.sin(c.pit),k=Math.tan(c.fov*Math.PI/360);return[.5+r/(F*k*innerWidth/innerHeight)/2,.5-V/(F*k)/2,F]};
const mates=p=>Object.values(others).filter(e=>e.bot&&!e.dead&&e.team==p.team&&e!==p).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z));
const squelch=()=>{if(!ac)return;sndBand(1900,1.1,.05,.06);snd(1250,.045,.06,'square');setTimeout(()=>{if(ac)sndBand(2300,.9,.05,.035)},150)};
const hostHere=()=>!onRoom()||hsRoomHost;

// ---------- pings ----------
const pings=[],PLIFE=7000,pgl=document.createElement('div');pgl.id='pings';document.body.insertBefore(pgl,$('menu'));
const PK={l:'<svg viewBox="0 0 24 24"><path d="M12 22 5 11a8.200 8.200 0 1 1 14 0zM12 4.300a3.300 3.300 0 1 0 0 6.600 3.300 3.300 0 0 0 0-6.600z"/></svg>',e:'<svg viewBox="0 0 24 24"><path d="M12 1 23 12 12 23 1 12zM10.600 6l.5 8h1.800l.5-8zM12 15.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3z" fill-rule="evenodd"/></svg>',b:'<svg viewBox="0 0 24 24"><path d="M4 8h16v11H4zM6 10v7h6v-7zM14 10v2h4v-2zM14 14v3h4v-3zM8 5h2v3H8zM11 4h2v4h-2zM14 5h2v3h-2z" fill-rule="evenodd"/></svg>'};
function addPing(p){const i=pings.findIndex(q=>q.by==p.by);if(i>=0){pings[i].el.remove();pings.splice(i,1)}
 p.t=performance.now();const el=p.el=document.createElement('div');el.className='pg '+p.k+' '+(p.tm=='CT'?'ct':'t');el.innerHTML='<i></i><b></b><s></s>';el.firstChild.innerHTML=p.k=='g'?`<img alt="" src="${ICON[p.g]||ICON[6]}">`:PK[p.k]||PK.l;el.children[1].textContent=p.name||'';pgl.append(el);pings.push(p);if(pings.length>8)pings.shift().el.remove();
 if(ac){snd(p.k=='e'?1180:880,.09,.16,'triangle');setTimeout(()=>ac&&snd(p.k=='e'?1180:1320,.13,.14,'triangle'),85)}}
// what you point at: an enemy, the bomb, a gun on the floor, or a spot
function aimAt(){const ey=me.y+1.6-me.crouch*.65,p=Math.cos(me.pit),d=[-Math.sin(me.yaw)*p,Math.sin(me.pit),-Math.cos(me.yaw)*p],eye=[me.x,ey,me.z],foes=Object.entries(others).filter(([,e])=>!e.dead&&(dm||e.team!=me.team));
 const h=hitscan(me,eye,d,0,foes,120);if(h.hit&&!(smokes.length&&smoked(...eye,...h.end)))return{k:'e',x:h.hit.e.x,y:(h.hit.e.y||0)+1.2,z:h.hit.e.z,e:h.hit.e};
 const to=(x,y,z)=>{const v=[x-eye[0],y-eye[1],z-eye[2]],l=Math.hypot(...v)||1;return l<h.dist+1.2&&(v[0]*d[0]+v[1]*d[1]+v[2]*d[2])/l>Math.cos(Math.atan(.6/l)+.02)};
 if(match&&!dm&&(bomb.on||!bomb.carrier)&&to(bomb.x,floorAt(bomb.x,bomb.z,1e9)+.1,bomb.z))return{k:'b',x:bomb.x,y:floorAt(bomb.x,bomb.z,1e9)+.4,z:bomb.z};
 const g=drops.find(q=>slotOf(q.gun)<2&&to(q.x,q.y,q.z));if(g)return{k:'g',g:g.gun,x:g.x,y:g.y+.4,z:g.z};
 const q=h.end.map((v,i)=>v-d[i]*.12);return{k:'l',x:q[0],y:q[1]+.15,z:q[2]}}
let pgN=0,pgT=0;
function ping(){if(!started||me.dead||buying||!match)return;const t=performance.now();if(t-pgT>3000)pgN=0;if(pgN>=3)return;if(!pgN++)pgT=t;const a=aimAt();addPing({...a,by:me,name,tm:me.team});if(onRoom())send({t:'mark',k:a.k,x:+a.x.toFixed(2),y:+a.y.toFixed(2),z:+a.z.toFixed(2),g:a.g});if(hostHere())heardPing(me,a)}
// near bots look into a pinged enemy; somebody walks over to a pinged spot
function heardPing(who,a){if(phase!='live')return;const l=mates(who);if(a.k=='e'){for(const e of l.slice(0,4))if(!e.target&&Math.hypot(e.x-a.x,e.z-a.z)<32){e.mem={x:a.x,z:a.z,ref:a.e,heard:1,wait:.15+Math.random()*.3};e.memT=3.6}}
 else if(a.k=='l'&&!(bomb.on&&who.team=='CT')){const e=l.find(e=>e!=bomb.carrier&&!e.target&&!(e.ord&&e.ord.k=='f')&&Math.hypot(e.x-a.x,e.z-a.z)<45);if(e){e.ord={k:'p',x:a.x,z:a.z,t:16};answer(e,.7)}}}
window.hsPingNet=m=>{const e=others[m.id];if(!e||!started||e.team!=me.team||!['l','e','b','g'].includes(m.k)||![m.x,m.y,m.z].every(v=>Number.isFinite(v)&&Math.abs(v)<400))return;const t=performance.now();if(t-(e.pgT||0)<250)return;e.pgT=t;const a={k:m.k,x:m.x,y:m.y,z:m.z,g:m.g|0};addPing({...a,by:e,name:e.name,tm:e.team});if(hostHere()){if(m.k=='e')a.e=Object.values(others).concat(me).find(q=>q.team!=e.team&&!q.dead&&Math.hypot(q.x-m.x,q.z-m.z)<2.5);heardPing(e,a)}};
camHooks.push((V,dt,now)=>{for(let i=pings.length-1;i>=0;i--){const p=pings[i],age=now-p.t;if(age>PLIFE||!started||p.by!=me&&p.by.team!=me.team){p.el.remove();pings.splice(i,1);continue}
 let[x,y,f]=hsProj(V.cam,p.x,p.y+.35,p.z);let off=f<.1||x<.04||x>.96||y<.07||y>.9;if(off){if(f<.1){x=1-x;y=1.200}let dx=x-.5,dy=y-.5;const k=Math.max(Math.abs(dx)/.45,Math.abs(dy)/.4,1e-3);x=.5+dx/k;y=.5+dy/k}
 const d=Math.hypot(p.x-V.cam.x,p.y-V.cam.y,p.z-V.cam.z),s=p.el.style;s.transform=`translate(${(x*innerWidth).toFixed(1)}px,${(y*innerHeight).toFixed(1)}px) translate(-50%,-100%) scale(${(age<220?1.500-.5*age/220:1)*(off?.8:1)})`;s.opacity=Math.min(1,(PLIFE-age)/700)*(Math.hypot(x-.5,(y-.5)*.6)<.05?.45:1);const n=Math.round(d)+' m';if(p.d!==n){p.d=n;p.el.lastChild.textContent=n}}});
frame=(f=>now=>{f(now);if(!pings.length||!started)return;const R=$('radar').getContext('2d');if(!R)return;R.save();R.translate(75,75);R.rotate(me.yaw);R.scale(2.2,2.2);R.translate(-me.x,-me.z);for(const p of pings){const a=((now-p.t)%900)/900;R.strokeStyle=p.k=='e'?`rgba(255,70,60,${1-a})`:`rgba(255,255,255,${1-a})`;R.lineWidth=.8;R.beginPath();R.arc(p.x,p.z,1+a*5,0,7);R.stroke();R.fillStyle=p.k=='e'?'#ff4a3c':'#fff';R.beginPath();R.arc(p.x,p.z,1.1,0,7);R.fill()}R.restore()})(frame);
newRound=(f=>()=>{for(const p of pings)p.el.remove();pings.length=0;for(const e of Object.values(others))e.ord=null;f()})(newRound);

// ---------- radio ----------
const RAD=[['Follow me','f'],['Need backup','b'],['Go B','B'],['Hold here','h'],['Need a drop','d'],['Enemy spotted','e'],['Go A','A'],['Nice one','n']];
const YES=['Roger that','Affirmative','On my way','Copy that'],pickOf=a=>a[Math.random()*a.length|0];
const answer=(e,wait=.6,t)=>setTimeout(()=>{if(!started||e.dead||e.team!=me.team)return;say(e.name+': '+(t||pickOf(YES)));squelch()},wait*1000+Math.random()*350);
const RIFLE=()=>({T:widx('AK-47'),CT:widx('M4')});
function order(who,k){const l=mates(who),free=l.filter(e=>e!=bomb.carrier),busy=bomb.on&&who.team=='CT';
 if(k=='d'){const g=RIFLE()[who.team],e=(phase=='freeze'||clock>95?l:[]).filter(e=>(e.money||0)>=PRICE[g]+200&&Math.hypot(e.x-who.x,e.z-who.z)<26).sort((a,b)=>b.money-a.money)[0];if(!l.length)return;if(!e)return answer(l[0],.6,phase=='freeze'?'No money for that':'Too late for that');
  e.money-=PRICE[g];answer(e,.4,'Here you go');setTimeout(()=>{if(!started||e.dead||who.dead)return;const dx=who.x-e.x,dz=who.z-e.z,l=Math.hypot(dx,dz)||1,r=Math.max(.4,l-1),T=.62+.012*r,m={t:'drop',g,x:e.x+dx/l*.5,y:(e.y||0)+1.35,z:e.z+dz/l*.5,vx:dx/l*r/T,vy:3.300+((who.y||0)-(e.y||0))*1.500,vz:dz/l*r/T,yaw:Math.random()*6,am:W[g][3],rs:wx(g)[8],sk:0};e.yaw=Math.atan2(-dx,-dz);hsSkNet(m);if(onRoom())send(m)},900);return}
 if(k=='n'){for(const e of l.slice(0,1))answer(e,.8,pickOf(['Thanks','Any time','You too','Nice round']));return}
 if(phase!='live'&&k!='A'&&k!='B')return l[0]&&answer(l[0],.5);
 if(busy)return l[0]&&answer(l[0],.5,'The bomb first');
 if(k=='A'||k=='B'){if(!SITES[k])return;if(who.team=='T'){if(bomb.on)return;plan=k;execT=phase=='live'}for(const e of l){e.ord={k:'s',s:k,t:who.team=='T'?200:40};e.job=k;e.hold=null}}
 else if(k=='f'||k=='b')(k=='b'?free.slice(0,2):free.slice(0,4)).forEach((e,i)=>{e.ord={k:'f',who,i,t:k=='b'?18:200}});
 else if(k=='h')free.filter(e=>Math.hypot(e.x-who.x,e.z-who.z)<16||e.ord&&e.ord.k=='f').forEach((e,i)=>{const a=(who.yaw||0)+(i%2?1:-1)*(.35+.35*(i>>1)),s=findSpot(e,[who.x,who.z],5,()=>true)||[e.x,e.z];e.ord={k:'h',x:s[0],z:s[1],yaw:a,t:200}});
 l.slice(0,2).forEach((e,i)=>i&&Math.random()<.5||answer(e,.5+i*.5))}
// what a bot with an order does instead of its own plan. true = it is busy with the order
window.hsOrder=(e,dt)=>{const o=e.ord;if(!o)return false;if((o.t-=dt)<0||o.who&&o.who.dead||bomb.on&&(e.team=='CT'||o.k=='s')){e.ord=null;return false}if(bomb.carrier==e||!bomb.on&&e.team=='T'&&!bomb.carrier&&e.slot%2==0)return false;
 const face=(yaw,r=3.5)=>{if((e.glT=(e.glT||0)-dt)<0){e.glT=1+Math.random()*2;e.gla=(Math.random()-.5)*(Math.random()<.3?1.6:.5)}const a=yaw+(e.gla||0);turn(e,e.x-Math.sin(a)*8,e.z-Math.cos(a)*8,dt,r);e.held=1};
 if(o.k=='s'){if(!e.hold||e.holdSite!=o.s){e.holdSite=o.s;e.hold=findSpot(e,SITES[o.s],e.team=='T'?9:11,hugsWall)||SITES[o.s]}if(travel(e,e.hold,5,dt)){const c=e.team=='CT'?SPOT.T[0]:SPOT.CT[0];face(Math.atan2(e.x-c[0],e.z-c[1]))}return true}
 if(o.k=='f'){const w=o.who,v=w==me?[me.vx,me.vz]:[w.bvx||0,w.bvz||0],mv=Math.hypot(...v)>1,a=mv?Math.atan2(-v[0],-v[1]):w.yaw||0;if(!mv||o.a===undefined)o.a=o.a??a;else o.a=a;const b=o.a+[2.7,-2.7,2.95,-3.05][o.i&3],r=2.4+(o.i>>1)*1.700,g=[w.x-Math.sin(b)*r,w.z-Math.cos(b)*r],d=Math.hypot(w.x-e.x,w.z-e.z),ok=OPEN[cell(g[1])*N+cell(g[0])];
  if(d<(o.near?4.5:3)&&!(mv&&d>2.6)){o.near=1;face((w.yaw||0)+[.5,-.6,2.6,-2.6][o.i&3]);return true}o.near=0;travel(e,ok?g:[w.x,w.z],d>7?6:d>4?5:3.6,dt);return true}
 if(travel(e,[o.x,o.z],o.k=='h'?4.5:5,dt)){if(o.k=='p'&&o.t>5)o.t=5;face(o.yaw??e.yaw)}return true};
let rdT=0;
function radio(i){const r=RAD[i];if(!r||!started||!match||dm)return;const t=performance.now();if(t-rdT<900)return;rdT=t;say(name+' (radio): '+radioText(r,me));squelch();if(r[1]=='e'&&!me.dead){pgN=0;ping()}if(onRoom())send({t:'rad',k:i});if(hostHere()&&!me.dead)order(me,r[1])}
const radioText=(r,p)=>r[1]=='A'||r[1]=='B'?(p.team=='T'?'Go '+r[1]+', go go go!':'Everybody to '+r[1]+'!'):r[1]=='d'?'I need a drop':r[1]=='n'?'Nice one!':r[1]=='h'?'Hold this position':r[1]=='b'?'Need backup!':r[1]=='e'?'Enemy spotted!':r[0];
window.hsRadNet=m=>{const e=others[m.id],r=RAD[m.k|0];if(!e||!r||!started||e.team!=me.team)return;const t=performance.now();if(t-(e.rdT||0)<700)return;e.rdT=t;say(e.name+' (radio): '+radioText(r,e));squelch();if(hostHere()&&!e.dead)order(e,r[1])};

// ---------- the wheel ----------
const whl=document.createElement('div');whl.id='whl';whl.innerHTML='<u></u><b>RADIO</b>'+RAD.map((r,i)=>{const a=i*Math.PI/4;return`<span style="left:${50+37*Math.sin(a)}%;top:${50-37*Math.cos(a)}%"><em>${i+1}</em>${r[0]}</span>`}).join('');document.body.insertBefore(whl,$('menu'));
let zAt=0,wOn=false,wx_=0,wy_=0,wSel=-1;
const wMark=()=>{const l=Math.hypot(wx_,wy_);wSel=l<26?-1:Math.round(Math.atan2(wx_,-wy_)/(Math.PI/4)+8)%8;whl.style.setProperty('--a',wSel*45-22.5+'deg');whl.classList.toggle('sel',wSel>=0);[...whl.querySelectorAll('span')].forEach((e,i)=>e.classList.toggle('on',i==wSel))};
const wOpen=v=>{wOn=v;whl.classList.toggle('on',v);if(v){wx_=wy_=0;mouse=false;wMark()}};
window.hsWheel=(dx,dy)=>{if(!wOn)return false;wx_+=dx;wy_+=dy;const l=Math.hypot(wx_,wy_);if(l>110){wx_*=110/l;wy_*=110/l}wMark();return true};
addEventListener('keydown',e=>{if(typing(e))return;if(wOn&&/^Digit[1-8]$/.test(e.code)){e.stopImmediatePropagation();const i=+e.code[5]-1;wOpen(false);zAt=0;radio(i);return}if(e.code!='KeyZ'||e.repeat||!started||!match||dm||buying||!active())return;zAt=performance.now()},true);
addEventListener('keyup',e=>{if(e.code!='KeyZ'||!zAt)return;zAt=0;if(wOn){const i=wSel;wOpen(false);if(i>=0)radio(i)}else ping()},true);
addEventListener('mousemove',e=>{if(wOn&&active()){hsWheel(e.movementX,e.movementY);e.stopImmediatePropagation()}},true);
addEventListener('mousedown',e=>{if(wOn){e.stopImmediatePropagation();const i=wSel;wOpen(false);zAt=0;if(e.button==0&&i>=0)radio(i);return}if(e.button!=1||!active()||!started||!match||dm)return;e.preventDefault();ping()},true);
frame=(f=>now=>{if(zAt&&!wOn&&now-zAt>190&&started&&!hsPaused())wOpen(true);if(wOn&&(!started||!active()||hsPaused())){wOpen(false);zAt=0}f(now)})(frame);
addEventListener('blur',()=>{zAt=0;if(wOn)wOpen(false)});
