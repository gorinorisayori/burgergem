// ============ the numbers of a match, after CS2: damage, assists, headshots, MVPs, the scoreboard on TAB, round history, the little signs in the kill feed ============
// every machine keeps its own player's numbers (the host those of the bots too) and tells the others once a second
const stOf=p=>p.st||(p.st={as:0,dmg:0,hk:0,mvp:0,ef:0,ud:0});
let hist=[],shotFx=0,kfx=null,boardOn=false;
const FX={wb:1,sm:2,ns:4,bl:8,air:16};
const ownStats=p=>p==me||p.bot&&(!onRoom()||hsRoomHost);
const roundsPlayed=()=>Math.max(1,round-(phase=='freeze'?1:0));
window.hsNewMatch=()=>{me.st=null;me.hb=null;hist=[]};
startMatch=(f=>()=>{hsNewMatch();f()})(startMatch);startDM=(f=>(...a)=>{hsNewMatch();return f(...a)})(startDM);
// by hurt v for n points of health with w. kept on the victim until it comes back to life: who helps, and the report
window.hsDealt=(by,v,n,w)=>{if(!by||!v||by==v||v.dead)return;n=Math.min(n,Math.max(0,v.hp??100));if(!(n>0))return;const mate=match&&!dm&&by.team==v.team;if(!mate){(v.hb||(v.hb=new Map())).set(by,(v.hb.get(by)||0)+n);if(ownStats(by)){const s=stOf(by);s.dmg+=n;if(typeof w=='string')s.ud+=n}}};
const freshLife=p=>{p.hb=null;p.flT=0;p.flBy=null};
newRound=(f=>()=>{for(const p of everyone())freshLife(p);f()})(newRound);dmSpawn=(f=>p=>{freshLife(p);f(p)})(dmSpawn);
hurtEnemy=(f=>(id,n)=>{const e=others[id];if(e&&!e.dead)hsDealt(me,e,n,byW??me.w);return f(id,n)})(hurtEnemy);
damage=(f=>(n,w,...r)=>{const h=Math.max(0,me.hp),by=hurtFrom;f(n,w,...r);const l=h-Math.max(0,me.hp);if(l>0&&by&&by!=me){const hp=me.hp;me.hp=h;const d=me.dead;me.dead=0;hsDealt(by,me,l,w);me.dead=d;me.hp=hp}})(damage);
// somebody else did 40 or more of the damage, or blinded the victim: an assist
function assistFor(v,k){if(!v||!k)return null;let b=null,n=39.9;if(v.hb)for(const[p,d]of v.hb)if(p!=k&&p!=v&&d>n&&(dm||p.team==k.team)){n=d;b=p}if(b)return{p:b,fl:0};if(!dm&&v.flBy&&v.flT>performance.now()&&v.flBy!=k&&v.flBy.team==k.team)return{p:v.flBy,fl:1};return null}
// what a kill message carries besides who and with what
window.hsKillFx=(v,k)=>{const a=assistFor(v,k);return{f:shotFx||0,as:a?hsKeyOf(a.p):undefined,fa:a&&a.fl||undefined}};
// signs: a wall gone through, a cloud, no scope, blind, off the ground, a flash that helped
const KI={hs:'<path d="M12 2.6c-4.3 0-7.4 3-7.4 7 0 2.7 1.3 4.3 2.7 5.7v5.1h9.4v-5.1c1.4-1.4 2.7-3 2.7-5.7 0-4-3.1-7-7.4-7zm0 3.3l.9 2.4 2.5-.6-1.4 2.1 1.9 1.7-2.6.2-.2 2.6-1.4-2.2-2.3 1.1.9-2.4-2.3-1.2 2.5-.6z" fill-rule="evenodd"/>',wb:'<path d="M9.4 2h5.2v6.2H9.4zm0 13.8h5.2V22H9.4zM2 10.9h13.2V8.3L22 12l-6.8 3.7v-2.6H2z"/>',sm:'<path d="M7 19a4.6 4.6 0 0 1-.7-9.1A5.6 5.6 0 0 1 16.900 8.300 4.700 4.700 0 0 1 18.200 17.500 5 5 0 0 1 17 19z"/>',ns:'<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 2.200a6.800 6.800 0 0 1 4.100 1.400L6.600 16.100A6.800 6.800 0 0 1 12 5.200zm5.400 2.700A6.800 6.800 0 0 1 7.900 17.400z" fill-rule="evenodd"/>',bl:'<path d="M12 5.500c4.900 0 8.400 3.700 10 6.500-.6 1.100-1.600 2.400-2.900 3.600L15.600 12A3.700 3.700 0 0 0 11.500 8.400L9.300 6.100c.9-.4 1.800-.6 2.700-.6zM4.300 3L21 19.700 19.700 21l-3-3a10.500 10.500 0 0 1-4.700 1.100c-4.900 0-8.400-4.100-10-7.100.7-1.400 1.900-3 3.500-4.300L3 4.300z"/>',air:'<path d="M12 2l5.500 6.200h-3.600v5h-3.800v-5H6.500zM5 16h14v2.200H5zm3 3.800h8V22H8z"/>',fl:'<path d="M12 1.500l1.900 6.100 5.600-3.100-3.100 5.600 6.100 1.900-6.100 1.900 3.100 5.600-5.600-3.100L12 22.500l-1.900-6.100-5.600 3.100 3.100-5.600L1.500 12l6.100-1.900-3.100-5.600 5.600 3.100z"/>',
 bomb:'<path d="M13 5.500V4c0-1.200.9-2 2-2h2.500v2H15v1.600A8.200 8.200 0 1 1 13 5.500zM8.500 10a4 4 0 0 0-2 3.500H8A2.600 2.600 0 0 1 9.300 11.300z"/>',def:'<path d="M20.500 5.300l-3.300 3.300-2-.6-.5-1.900L18 2.800a5.400 5.400 0 0 0-7.100 6.700l-7.800 7.800a2.500 2.500 0 0 0 3.500 3.500l7.800-7.800a5.400 5.400 0 0 0 6.100-7.700z"/>',time:'<path d="M12 2.500a9.500 9.500 0 1 0 0 19 9.500 9.500 0 0 0 0-19zm-1.200 4h2.300v5l3.600 2.200-1.200 1.900-4.700-2.900z" fill-rule="evenodd"/>',star:'<path d="M12 2l2.900 6.300 6.900.8-5.100 4.700 1.400 6.800L12 17.200l-6.100 3.400 1.400-6.800L2.200 9.100l6.900-.8z"/>'};
const kIcon=(k,c='')=>`<svg class="ki ${c}" viewBox="0 0 24 24">${KI[k]}</svg>`;
killNotice=(f=>function(killer,victim,weapon=me.w,head=false){const k=byName(killer),v=byName(victim);let x=kfx;if(!x){const a=k!=v&&assistFor(v,k);x={f:k&&k!=v?shotFx:0,as:a&&a.p,fa:a&&a.fl}}head=head||/ \(headshot\)$/.test(String(killer));
 if(k&&k!=v&&head&&ownStats(k))stOf(k).hk++;if(x.as&&ownStats(x.as))stOf(x.as).as++;
 f.call(this,killer,victim,weapon,head);
 const box=$('kf'),r=box&&box.lastElementChild;if(r&&r.classList.contains('kfr')){const g=r.querySelector('img'),sk=r.querySelector('.skull'),put=(at,h,before)=>at.insertAdjacentHTML(before?'beforebegin':'afterend',h);if(sk)sk.outerHTML=kIcon('hs','hsk');const F=x.f|0;let after='';for(const n of['ns','sm','wb'])if(F&FX[n])after+=kIcon(n);if(after)put(g,after);if(F&FX.air)put(g,kIcon('air'),1);if(F&FX.bl)put(r.firstElementChild,kIcon('bl'),1);
  if(x.as){const s=document.createElement('span');s.className='killer '+((x.as.look||x.as.team)=='CT'?'ct':'t');s.textContent=x.as==me?name:x.as.name;const p=document.createElement('span');p.className='plus';p.textContent='+';r.firstElementChild.tagName=='svg'?r.children[1].after(p,s):r.firstElementChild.after(p,s);if(x.fa)put(p,kIcon('fl'));if(x.as==me)r.classList.add('ast')}}
 if(x.as==me&&k!=me)say('Assist: '+victim+(x.fa?' (your flash)':''))})(killNotice);
// ---------- round history ----------
const whyKey=y=>/explo|deton/i.test(y||'')?'bomb':/defus/i.test(y||'')?'def':/time/i.test(y||'')?'time':'hs';
hsRoundPay=(f=>(w,why)=>{hist[round-1]={w,y:whyKey(why),mine:w==me.team};return f(w,why)})(hsRoundPay);
// ---------- online: a small message with your own numbers, the host adds the bots ----------
const packSt=p=>{const s=stOf(p);return[s.as,Math.round(s.dmg),s.hk,s.mvp,s.ef,Math.round(s.ud),Math.min(16000,p==me?money:p.money||0)]},unpackSt=(e,a)=>{if(!e||!Array.isArray(a)||!a.every(Number.isFinite))return;[e.st={}][0]&&Object.assign(e.st,{as:a[0],dmg:a[1],hk:a[2],mvp:a[3],ef:a[4],ud:a[5]});e.money=a[6]};
window.hsStNet=m=>{unpackSt(others[m.id],m.s);if(m.b&&!hsRoomHost)for(const k in m.b)if(others[k]&&others[k].bot)unpackSt(others[k],m.b[k])};
let stSend=0;hsNetTick=(f=>dt=>{f(dt);if(!onRoom()||!started||(stSend+=dt)<1)return;stSend=0;const m={t:'st',s:packSt(me)};if(hsRoomHost){m.b={};for(const k in others)if(others[k].bot)m.b[k]=packSt(others[k])}send(m)})(hsNetTick);
// ---------- the board ----------
const board=document.createElement('div');board.id='board';document.body.insertBefore(board,$('menu'));
const botRank=e=>Math.max(0,Math.min(17,Math.round(((e.skill||1)-.5)/1.7*17))),rankOf=p=>p==me?(ranked()?rkIdx():-1):p.bot?botRank(p):((hsRoom&&hsRoom.players||[]).find(q=>String(q.id)==String(p.id))||{}).rk??-1;
const modeName=()=>{const m=MODES_UI&&(Array.isArray(MODES_UI)?MODES_UI.find(q=>q[0]==MODE||q.id==MODE):MODES_UI[MODE]);return String(m&&(m.name||m.title||m[1])||(dm?'Deathmatch':'Bomb Defusal'))};
const bdRow=(p,own,n)=>{const s=stOf(p),k=p.k||0,hs=k?Math.round(Math.min(1,s.hk/k)*100):0,adr=dm?Math.round(s.dmg):Math.round(s.dmg/roundsPlayed()),mo=own&&!dm?(p==me?(money==Infinity?'∞':money):p.money||0):null;
 return`<div class="r${p==me?' me':''}${p.dead?' dead':''}"><i style="background-image:url(${pfpOf(p,p==me)});--pc:${pcOf(p)}"></i><span class="rk">${rkBadge(rankOf(p),17)}</span><span class="nm">${p==me?name:p.name}${p==me?'':p.bot?'<em>BOT</em>':''}${bomb.carrier==p&&own&&!dm?'<em class="c4">C4</em>':''}</span><span class="mo">${mo==null?'':'$'+mo}</span><b>${k}</b><b>${p.d||0}</b><b>${s.as}</b><span>${hs}%</span><span>${adr}</span><span class="mv">${dm?arOnB()?(p.arL|0)+1:'':s.mvp?kIcon('star')+(s.mvp>1?s.mvp:''):''}</span></div>`};
const arOnB=()=>{try{return arOn()}catch(e){return false}};
const byScore=(a,b)=>(b.k||0)*2+stOf(b).as-(a.k||0)*2-stOf(a).as||(a.d||0)-(b.d||0);
function boardDraw(){const all=everyone().filter(p=>p.name||p==me),m=MAPS[mapNo]||{},H=l=>`<div class="r h"><i></i><span class="rk"></span><span class="nm">${l}</span><span class="mo">${dm?'':'Money'}</span><b>Kills</b><b>Deaths</b><b>Assists</b><span>HS%</span><span>${dm?'DMG':'ADR'}</span><span class="mv">${dm?arOnB()?'Level':'':'MVP'}</span></div>`;
 let h=`<div class="hd"><b>${m.title||''}</b><span>${modeName().toUpperCase()}</span><span>${dm?'':'ROUND '+Math.max(1,round)+(otN?'  ·  OVERTIME '+otN:'')+'  ·  FIRST TO '+winsNeed}</span></div>`;
 if(dm)h+=`<div class="tm dm">${H('PLAYER')}${all.sort(byScore).map(p=>bdRow(p,false)).join('')}</div>`;
 else{const T=t=>{const l=all.filter(p=>p.team==t).sort(byScore),own=t==me.team||me.dead&&!match;return`<div class="tm ${t.toLowerCase()}"><div class="sc"><u>${hudSign(t)}<b>${wins[t]||0}</b></u><span>${t=='T'?'TERRORISTS':'COUNTER-<br>TERRORISTS'}</span><small>Alive: ${l.filter(p=>!p.dead).length}/${l.length}</small></div><div class="tb">${H('')}${l.map(p=>bdRow(p,own)).join('')}</div></div>`};
  const n=Math.max(2*(winsNeed-1),hist.length),half=winsNeed-1,cells=[];for(let i=0;i<Math.min(n,30);i++){const q=hist[i],top=q&&(q.mine?me.team:foe(me.team))=='CT',c=q?`<i class="${q.w.toLowerCase()}">${kIcon(q.y)}</i>`:'';cells.push(`<div class="hc${i==half?' hf':''}${i+1==round&&phase!='over'?' now':''}"><u>${q&&top?c:''}</u><s>${i+1}</s><u>${q&&!top?c:''}</u></div>`)}
  h+=T('CT')+`<div class="hist">${cells.join('')}</div>`+T('T')}
 board.innerHTML=h}
let bdT=0;const boardSet=on=>{if(on&&!(started&&match))on=false;if(boardOn==on)return;boardOn=on;board.classList.toggle('on',on);document.body.dataset.board=on?1:0;if(on){boardDraw();bdT=performance.now()}};
addEventListener('keydown',e=>{if(e.code!='Tab'||!started||$('menu').style.display!='none')return;e.preventDefault();if(!e.repeat)boardSet(true)},true);
addEventListener('keyup',e=>{if(e.code=='Tab')boardSet(false)},true);addEventListener('blur',()=>boardSet(false));
$('matchbar').addEventListener('pointerdown',e=>{if(document.body.dataset.touch!='1')return;e.stopPropagation();e.preventDefault();boardSet(!boardOn)},true);board.addEventListener('pointerdown',e=>{if(document.body.dataset.touch=='1'){e.stopPropagation();boardSet(false)}},true);
frame=(f=>now=>{f(now);if(boardOn){if(!started||!match||$('menu').style.display!='none')boardSet(false);else if(now-bdT>250){bdT=now;boardDraw()}}})(frame);
