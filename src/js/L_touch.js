// ---------- touch controls: phones, tablets and Chromebook touch screens ----------
// The buttons press the same keys and mouse buttons as a real keyboard and mouse, so every rule of the game stays the same.
(()=>{const get=k=>{try{return localStorage.getItem(KEY(k))}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(KEY(k),v)}catch(e){}};
const mq=q=>window.matchMedia&&matchMedia(q).matches,coarse=mq('(pointer:coarse)')&&!mq('(any-pointer:fine)'),canTouch=navigator.maxTouchPoints>0||'ontouchstart'in window;
// phones: lay the page out 1000 px wide, so the menus and the HUD fit a small screen
if(coarse&&Math.min(screen.width,screen.height)<600){const v=document.querySelector('meta[name=viewport]');if(v)v.content='width=1000,user-scalable=no'}
let pref=get('hs_touch')||'auto',on=pref=='on'||pref=='auto'&&coarse,pausing=false,edit=false,sel='fire';
let spd=+get('hs_touch_spd')||1,alpha=+get('hs_touch_op')||.75;

// id: [name, x, y (share of the screen), size in px on a phone, shown at first, icon or text]
const I=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const DEF={
 stick:['MOVE',.125,.63,150,1,''],
 fire:['FIRE',.875,.58,96,1,I('<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>')],
 fire2:['LEFT FIRE',.255,.4,56,1,I('<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>')],
 aim:['AIM',.765,.49,62,1,I('<path d="M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5"/><circle cx="12" cy="12" r="2.4"/>')],
 jump:['JUMP',.955,.36,64,1,I('<path d="M5 13l7-7 7 7M5 19l7-7 7 7"/>')],
 crouch:['CROUCH',.775,.71,58,1,I('<path d="M5 5l7 7 7-7M5 11l7 7 7-7"/>')],
 reload:['RELOAD',.965,.76,50,1,I('<path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/>')],
 use:['USE',.675,.62,56,1,'USE'],
 pause:['PAUSE',.968,.085,44,1,I('<path d="M8 5v14M16 5v14"/>')],
 buy:['BUY',.91,.085,44,1,'BUY'],
 bar:['WEAPONS',.5,.9,100,1,''],
 drop:['DROP',.33,.09,42,0,'DROP'],
 mode:['FIRE MODE',.69,.33,48,1,'MODE'],
 ping:['PING / RADIO',.19,.235,46,1,I('<path d="M12 21 6 11a7 7 0 1 1 12 0z"/><path d="M12 6v4M12 12v.500"/>')],
 last:['LAST GUN',.87,.33,46,0,'LAST'],
 look:['INSPECT',.62,.09,42,0,'LOOK']};
let L={};try{L=JSON.parse(get('hs_touch_lay')||'{}')||{}}catch(e){}
const num=(v,d,a,b)=>typeof v=='number'&&isFinite(v)?Math.max(a,Math.min(b,v)):d;
const it=id=>{const d=DEF[id],o=L[id]||{};return{x:num(o.x,d[1],0,1),y:num(o.y,d[2],0,1),s:num(o.s,1,.5,2.2),v:o.v==null?!!d[4]:!!o.v}};
const setIt=(id,o)=>{L[id]={...it(id),...o}},save=()=>put('hs_touch_lay',JSON.stringify(L));

const st=document.createElement('style');st.textContent=`
#tc{position:fixed;inset:0;z-index:24;display:none;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;font:700 13px var(--hud);color:#fff}
#tc.on{display:block}#tc .tb{position:absolute;display:grid;place-items:center;box-sizing:border-box;border-radius:50%;background:#10141a80;border:2px solid #ffffff80;pointer-events:none;opacity:var(--ta,.75);letter-spacing:.5px;text-shadow:0 1px 3px #000}
#tc .tb svg{width:56%;height:56%;filter:drop-shadow(0 1px 2px #000)}#tc .tb.dn{background:#ffffff59;border-color:#fff}#tc .tb.hot{background:#2fae45cc;border-color:#b9ffc4;opacity:1}
#tc .tb[data-i=fire],#tc .tb[data-i=fire2]{background:#a8322680}#tc .tb[data-i=fire].dn,#tc .tb[data-i=fire2].dn{background:#ff6a50b3}
#tc .tb[data-i=stick]{background:#10141a59}#tc .knob{position:absolute;left:50%;top:50%;width:42%;height:42%;margin:-21% 0 0 -21%;border-radius:50%;background:#ffffffb3;box-shadow:0 2px 8px #0008}
#tc .tb[data-i=bar]{display:none;border-radius:6px}#tc.dead:not(.edit) .tb:not([data-i=pause]){display:none!important}
#tc:not(.edit) .tb.na{display:none!important}
#tcx{position:absolute;left:50%;top:25%;transform:translateX(-50%);display:flex;gap:10px}#tcx span{padding:10px 16px;background:#10141ab3;border:1px solid #ffffff80;border-radius:4px;font:600 15px var(--hud);white-space:nowrap}#tcx span[hidden]{display:none}
#tc.edit{display:block;z-index:100000;background:#0c0f13d9}#tc.edit #tcx{display:none}#tc.edit .tb,#tc.edit .tb[data-i=bar]{display:grid;pointer-events:auto;cursor:move;opacity:1}#tc.edit .tb.off{opacity:.38;border-style:dashed}#tc.edit .tb.sel{border-color:#ffd24a;box-shadow:0 0 0 3px #ffd24a66}
#tce{display:none;position:absolute;left:46.5%;top:26%;transform:translateX(-50%);width:min(400px,33vw);box-sizing:border-box;padding:12px 14px;background:#1b2026f2;border:1px solid #ffffff40;border-radius:4px;z-index:2}#tc.edit #tce{display:block}
#tce p{margin:0 0 8px;font:500 14px var(--hud);color:#c9ced2}#tce .rw{display:flex;align-items:center;gap:8px;margin-top:8px}#tce b{flex:1;font:700 18px var(--hud);color:#ffd24a}#tce input{flex:1;min-width:0;height:30px;touch-action:none}
#tce button,#tbx{font:700 15px var(--hud);color:#fff;background:#ffffff1f;border:1px solid #ffffff40;border-radius:3px;padding:9px 13px;margin:0;width:auto;cursor:pointer;touch-action:manipulation}#tce button.ok{flex:1;background:#1c8a2c;border-color:#58d06a}
#tbx{display:none;position:fixed;right:14px;top:10px;z-index:36;background:#b3382e;padding:12px 18px}
#trot{display:none;position:fixed;inset:0;z-index:100001;background:#12161a;color:#fff;font:700 52px/1.3 var(--hud);text-align:center;align-items:center;justify-content:center;padding:60px;box-sizing:border-box}
body[data-touch="1"]{overscroll-behavior:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}body[data-touch="1"] input{-webkit-user-select:auto;user-select:auto}
body[data-touch="1"] #sl2{right:auto;flex-direction:row;align-items:center;min-width:0;padding:4px;transform-origin:center}body[data-touch="1"] #sl2 .s{flex-direction:column;align-items:center;gap:0;padding:4px 8px;margin:0;opacity:1}body[data-touch="1"] #sl2 .s .sg{width:70px;height:26px;-webkit-mask-position:center;mask-position:center}body[data-touch="1"] #hl>svg,body[data-touch="1"] #hl>i{display:none}body[data-touch="1"] #sl2 .gr>s{display:none}body[data-touch="1"][data-spec="1"] #sl2{display:none}body[data-touch="1"] #sl2 .s i,body[data-touch="1"] #sl2 .gr i{display:none}body[data-touch="1"] #sl2 .s span{font-size:10px;text-align:center}body[data-touch="1"] #sl2 .gr{display:grid;grid-auto-flow:column;grid-template-rows:auto auto;gap:4px;height:auto;margin:0;padding:0 4px 0 0}body[data-touch="1"] #sl2 .gr span{width:auto;height:auto;padding:4px 9px;background:#ffffff1f;border-radius:3px}body[data-touch="1"] #sl2 .gr span svg{width:14px;height:18px}body[data-touch="1"] #sl2 .gr b{right:2px;bottom:1px;font-size:11px}
body[data-phone="1"] #radar{width:104px!important;height:104px!important}body[data-touch="1"] #kf{top:66px}body[data-touch="1"] #money{left:230px!important;right:auto!important;bottom:12px!important}body[data-phone="1"] #plc{left:17px;top:124px;width:104px;font-size:12px}body[data-phone="1"][data-map="1"] #plc{left:7px;top:114px;width:104px}body[data-phone="1"] #money{left:18px!important;top:140px!important;bottom:auto!important;font-size:19px!important}body[data-phone="1"] #banner{font-size:17px;top:17%;min-width:0}body[data-phone="1"][data-board="1"] :is(#radar,#plc,#money,#kf,#feed){visibility:hidden}body[data-touch="1"][data-spec="1"] :is(#hp2,#am2){bottom:62px}body[data-touch="1"] #specbar{bottom:8px}body[data-phone="1"] #pf .a small{display:none}body[data-phone="1"] #sl2 .s{padding:4px}body[data-phone="1"] #sl2 .s .sg{width:58px;height:24px}body[data-touch="1"] #feed{left:22%!important;top:auto!important;bottom:70px!important;font-size:12px!important}body[data-touch="1"] #buy .ft{display:none}body[data-touch="1"] #buy .hd{padding-right:120px}body[data-phone="1"] #buy{left:8px;top:8px;width:calc(100vw - 16px)}body[data-phone="1"] #buy .hd{height:48px}body[data-phone="1"] #buy .list{max-height:calc(100vh - 104px)}body[data-phone="1"] #buy .it{height:51px;margin-bottom:5px}body[data-phone="1"] #buy .sg{top:17px;height:21px}body[data-phone="1"] #buy .eq{top:16px;height:24px}body[data-phone="1"] #buy h4{margin-bottom:6px}body[data-phone="1"] #buybody{display:none!important}body[data-phone="1"][data-buying="1"] :is(#sl2,#money,#feed,#am2){visibility:hidden}body[data-phone="1"] #board{top:50%}body[data-touch="1"] #kcHint{visibility:hidden}body[data-touch="1"] #sl2 .s{background:#10141a80;min-width:84px;min-height:44px;justify-content:center;border:1px solid #ffffff40}body[data-touch="1"] #sl2 .s.on{border-color:#fff;box-shadow:none;background:#ffffff33}body[data-touch="1"] #c4pad{left:50%;bottom:4%;z-index:31;pointer-events:auto;touch-action:none;width:270px}body[data-touch="1"] #c4pad .c4keys span{padding:11px 0;font-size:19px;pointer-events:auto}
@media(max-width:700px){body[data-phone="1"] #sl2 .s .sg{width:42px}}
@media(orientation:portrait){body[data-phone="1"] #trot{display:flex}}`;document.head.append(st);
document.body.dataset.phone=coarse&&Math.min(screen.width,screen.height)<600?1:0;

const mk=(t,id,h='')=>{const e=document.createElement(t);if(id)e.id=id;e.innerHTML=h;return e};
const root=mk('section','tc'),E={};for(const id in DEF){const e=mk('span','',id=='stick'?'<i class="knob"></i>':DEF[id][5]||DEF[id][0]);e.className='tb';e.dataset.i=id;E[id]=e;root.append(e)}
const cx=mk('span','tcx','<span data-k="KeyF" hidden>SPEED UP</span><span data-k="Enter" hidden>START NOW</span><span data-k="Space" hidden>SKIP</span>');root.append(cx);
const ed=mk('aside','tce','<p>Drag a button to move it. Tap one to change its size.</p><span class="rw"><b></b><button data-a="v"></button></span><span class="rw"><button data-a="-">−</button><input type="range" min="50" max="220" aria-label="Button size"><button data-a="+">+</button><em></em></span><span class="rw"><button data-a="r">RESET ALL</button><button class="ok" data-a="ok">DONE</button></span>');root.append(ed);
const bx=mk('button','tbx','CLOSE'),rot=mk('section','trot','<span>Turn your phone sideways to play</span>');document.body.append(root,bx,rot);

// ---------- where everything goes ----------
const unit=()=>Math.max(.8,Math.min(1.5,Math.min(innerWidth/1000,innerHeight/462))),R={};
function layout(){const u=unit();root.style.setProperty('--ta',alpha);
 for(const id in DEF){const o=it(id),bar=id=='bar',s=DEF[id][3]*o.s*u,w=bar?320*o.s*u:s,h=bar?52*o.s*u:s,x=Math.max(w/2,Math.min(innerWidth-w/2,o.x*innerWidth)),y=Math.max(h/2,Math.min(innerHeight-h/2,o.y*innerHeight)),e=E[id];
  R[id]={x,y,r:s/2,v:o.v};e.style.cssText=`left:${x-w/2}px;top:${y-h/2}px;width:${w}px;height:${h}px;font-size:${Math.max(9,s*.24)}px`+(edit||bar||o.v?'':';display:none');e.classList.toggle('off',!o.v);e.classList.toggle('sel',edit&&id==sel)}
 const b=$('sl2');if(b){const o=it('bar');barX=0;b.style.cssText=on?`left:${R.bar.x}px;top:${R.bar.y}px;bottom:auto;transform:translate(-50%,-50%) scale(${o.s*u});${o.v?'':'display:none'}`:''}
 if(edit){const o=it(sel);ed.querySelector('b').textContent=DEF[sel][0];ed.querySelector('input').value=o.s*100;ed.querySelector('em').textContent=Math.round(o.s*100)+'%';const v=ed.querySelector('[data-a=v]');v.textContent=o.v?'HIDE':'SHOW';v.style.visibility=sel=='pause'?'hidden':''}}
addEventListener('resize',()=>{letGoAll();layout()});

// ---------- pressing keys and mouse buttons for the game ----------
const key=(code,down)=>{const s=scope,e=code=='KeyE'&&down;document.body.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,key:code=='Enter'?'Enter':'',bubbles:true,cancelable:true}));if(e)scope=s},tap=c=>{key(c,true);key(c,false)};
const btn=(b,down)=>cv.dispatchEvent(new MouseEvent(down?'mousedown':'mouseup',{button:b,bubbles:true,cancelable:true}));
let shots=0;const P=new Map(),mv={KeyW:0,KeyA:0,KeyS:0,KeyD:0,KeyC:0},hold=(c,d)=>{if(mv[c]!=d){mv[c]=d;key(c,!!d)}};
const K={jump:'Space',reload:'KeyR',use:'KeyE',drop:'KeyG',mode:'KeyV',last:'KeyQ',look:'KeyF',ping:'KeyZ'};
let crouched=false,crAt=0;
function press(id){E[id].classList.add('dn');
 if(id=='fire'||id=='fire2'){if(!shots++)btn(0,true)}else if(id=='aim'){btn(2,true);btn(2,false)}
 else if(id=='crouch'){crAt=crouched?0:performance.now();crouched=!crouched;key('ShiftLeft',crouched)}
 else if(id=='buy')tap('KeyB');else if(K[id])key(K[id],true)}
function release(id){E[id].classList.remove('dn');
 if(id=='fire'||id=='fire2'){if(shots&&!--shots)btn(0,false)}
 // crouch: a tap stays down until the next tap, holding it lets go when you do
 else if(id=='crouch'){if(crouched&&crAt&&performance.now()-crAt>300){crouched=false;key('ShiftLeft',false)}}
 else if(K[id])key(K[id],false)}
function stick(p,x,y){const o=R.stick,dx=(x-o.x)/o.r,dy=(y-o.y)/o.r,l=Math.hypot(dx,dy),k=E.stick.firstChild,m=Math.min(1,l)/(l||1);k.style.transform=`translate(${dx*m*o.r*.75}px,${dy*m*o.r*.75}px)`;
 const go=l>.18;hold('KeyW',go&&dy/l<-.38?1:0);hold('KeyS',go&&dy/l>.38?1:0);hold('KeyA',go&&dx/l<-.38?1:0);hold('KeyD',go&&dx/l>.38?1:0);hold('KeyC',go&&l<.5?1:0)}
const stickOff=()=>{for(const c in mv)hold(c,0);E.stick.firstChild.style.transform=''};
function end(id){const p=P.get(id);if(!p)return;P.delete(id);/* watching somebody: a short tap goes to the next one */if(p.t0&&ghost&&watching()&&performance.now()-p.t0<280&&Math.hypot(p.x-p.x0,p.y-p.y0)<12)specGo(1);if(p.nk)key(p.nk,false);else if(p.b=='stick')stickOff();else if(p.b)release(p.b)}
function letGoAll(){for(const id of[...P.keys()])end(id);if(crouched){crouched=false;key('ShiftLeft',false)}}

const near=(x,y)=>{let b=null,d=1;for(const id in DEF){const r=R[id];if(!r.v||id=='bar'||id=='mode'&&E.mode.classList.contains('na')||ghost&&id!='pause')continue;const q=Math.hypot(x-r.x,y-r.y)/(r.r*(id=='stick'?1.35:1.12)+4);if(q<d){d=q;b=id}}return b};
const inBox=(e,x,y)=>{const r=e.getBoundingClientRect();return r.width&&x>=r.left-3&&x<=r.right+3&&y>=r.top-6&&y<=r.bottom+6};
let drag=null,ghost=false;
// buttons that belong to the game's own display: the bar under the person you watch, the practice list, the score at the top. this layer lies over them, so it passes the finger on
const hudTap=(x,y)=>{if(boardOn){boardSet(false);return true}for(const e of document.querySelectorAll('#specbar.on u[data-k],#prp.on button[data-c]'))if(inBox(e,x,y)){const k=e.dataset.k||e.dataset.c;if(k=='next')specGo(1);else tap(k);return true}if(inBox($('matchbar'),x,y)){boardSet(true);return true}return false};
root.addEventListener('pointerdown',e=>{
 if(edit){const t=e.target.closest('.tb');if(!t)return;e.preventDefault();sel=t.dataset.i;const r=R[sel];drag={id:e.pointerId,dx:r.x-e.clientX,dy:r.y-e.clientY};root.setPointerCapture(e.pointerId);layout();return}
 if(!on)return;e.preventDefault();try{root.setPointerCapture(e.pointerId)}catch(x){}const x=e.clientX,y=e.clientY;
 for(const c of cx.children)if(!c.hidden&&inBox(c,x,y)){tap(c.dataset.k);P.set(e.pointerId,{x,y});return}
 if(hudTap(x,y)){P.set(e.pointerId,{x,y});return}if(ghost&&near(x,y)!='pause'){P.set(e.pointerId,{x,y,x0:x,y0:y,t0:performance.now()});return}
 let b=near(x,y);if(b=='stick'&&[...P.values()].some(p=>p.b=='stick'))b=null;
 // the weapon bar: tap a gun to take it, tap a grenade to throw it
 if(!b&&R.bar.v)for(const s of document.querySelectorAll('#sl2 .s,#sl2 .gr span'))if(inBox(s,x,y)){const n=s.querySelector('i').textContent.trim(),nd=s.parentNode.className=='gr';/* a grenade stays in the hand until the finger lifts */if(/^\d$/.test(n))nd?key('Digit'+n,true):tap('Digit'+n);P.set(e.pointerId,{x,y,nk:nd&&'Digit'+n});return}
 if(b=='pause'){openMenu();return}
 P.set(e.pointerId,{b,x,y});if(b=='stick')stick(null,x,y);else if(b)press(b)});
root.addEventListener('pointermove',e=>{
 if(edit){if(drag&&drag.id==e.pointerId){setIt(sel,{x:(e.clientX+drag.dx)/innerWidth,y:(e.clientY+drag.dy)/innerHeight});L[sel]=it(sel);layout()}return}
 const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(p.b=='stick'){stick(p,p.x,p.y);return}
 // dragging anywhere else turns the view, also while holding a button, so you can aim and shoot with one thumb
 if(!active()||hsWheel(dx,dy))return;const s=.0055*spd/unit()*(scope?(inScope()?scopeSens()/.002:SCOPED(me.w)?1:.6):1);me.yaw-=dx*s;me.pit=Math.max(-1.5,Math.min(1.5,me.pit-dy*s))});
for(const t of['pointerup','pointercancel','lostpointercapture'])root.addEventListener(t,e=>{if(drag&&drag.id==e.pointerId){drag=null;save()}end(e.pointerId)});

// ---------- the editor ----------
const editor=v=>{letGoAll();edit=v;root.classList.toggle('edit',v);if(!v)save();layout()};window.hsTouchEdit=()=>editor(true);
ed.querySelector('input').oninput=e=>{setIt(sel,{s:e.target.value/100});layout();save()};
ed.onclick=e=>{const a=e.target.dataset&&e.target.dataset.a;if(!a)return;if(a=='ok')return editor(false);if(a=='v')setIt(sel,{v:!it(sel).v});else if(a=='r')L={};else L[sel]={...it(sel),s:num(it(sel).s+(a=='+'?.1:-.1),1,.5,2.2)};layout();save()};

// ---------- turning it on and off, and pausing without a mouse to let go of ----------
const openMenu=()=>{letGoAll();mouse=false;shots=0;pausing=true;try{document.dispatchEvent(new Event('pointerlockchange'))}finally{pausing=false}};
window.hsFreed=(f=>()=>pausing?false:on?true:f?f():false)(window.hsFreed);
cv.requestPointerLock=(...a)=>on?undefined:HTMLCanvasElement.prototype.requestPointerLock.apply(cv,a);
freeMode=(f=>()=>on?undefined:f())(freeMode);
function turn(v){if(v==on)return;letGoAll();on=v;document.body.dataset.touch=on?1:0;if(on){if(document.pointerLockElement)document.exitPointerLock()}else free=false;layout();tick()}
fullscreen=(f=>()=>{f();if(on)setTimeout(()=>{try{const o=screen.orientation;if(o&&o.lock)o.lock('landscape').catch(()=>{})}catch(e){}},400)})(fullscreen);
// automatic: a finger on the screen brings the buttons up, a mouse click puts them away (Chromebooks have both)
addEventListener('pointerdown',e=>{if(pref!='auto'||edit)return;if(e.pointerType=='touch'&&!on){turn(true);if(started&&$('menu').style.display=='none'&&!buying)e.preventDefault()}else if(e.pointerType=='mouse'&&on&&!coarse&&e.isTrusted)turn(false)},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing())openMenu()});
const playing=()=>on&&started&&$('menu').style.display=='none';
// the bomb's keypad, and a way out of the buy menu
{const pad=document.getElementById('c4pad');if(pad)pad.addEventListener('pointerdown',e=>{if(!on)return;e.preventDefault();const k=e.target.dataset&&e.target.dataset.k;if(k)tap('Digit'+k)})}
bx.onclick=()=>{if(buying)tap('KeyB')};
// the shop redraws every second; not while a finger is scrolling it
let inShop=false;$('buy').addEventListener('touchstart',()=>inShop=true,{passive:true});for(const t of['touchend','touchcancel'])addEventListener(t,()=>inShop=false,{passive:true});
buyRender=(f=>{const g=()=>{if(!inShop){f()}};return g})(buyRender);

// the weapon bar never slides under your health and armour, however many grenades you carry
let barT=0,barX=0,amX=0;const barFit=now=>{if(now-barT<400||L.bar)return;barT=now;const b=$('sl2'),h=$('hp2');if(!b||!h)return;const r=b.getBoundingClientRect(),q=[...h.children].map(e=>e.getBoundingClientRect().right),x=Math.max(0,Math.ceil(Math.max(0,...q)+8-(r.left-barX)));if(r.width&&Math.abs(x-barX)>1){barX=x;b.style.marginLeft=x+'px'}const a=$('am2');if(a){const A=a.getBoundingClientRect(),y=r.width&&r.bottom>A.top?Math.max(0,Math.ceil(b.getBoundingClientRect().right+10-(A.left-amX))):0;if(Math.abs(y-amX)>1){amX=y;a.style.marginLeft=y+'px'}}};
let was='';function tick(){if(on&&started)free=true;const p=playing(),show=p&&!buying,k=show+'|'+(p&&buying);
 if(k!==was){was=k;if(!show)letGoAll();root.classList.toggle('on',show);bx.style.display=p&&buying?'block':'none'}
 if(!show)return;barFit(performance.now());const hot=match&&(canAct(me)||!!($('pk')&&$('pk').style.display=='block'));if(E.use.classList.contains('hot')!=hot)E.use.classList.toggle('hot',hot);
 // the fire mode button says what the gun is set to, and is only there for guns that have a choice
 {const M=match||started?MODES(me.w):[],na=M.length<2;if(E.mode.classList.contains('na')!=na){E.mode.classList.toggle('na',na);if(na)for(const[id,q]of[...P])if(q.b=='mode')end(id)}const t=na?'MODE':fireMode(me.w).toUpperCase();if(E.mode.textContent!=t)E.mode.textContent=t}
 E.crouch.classList.toggle('dn',crouched);const c=cx.children,sh=(e,v)=>{if(e.hidden==!!v)e.hidden=!v},kill=kcHint.style.display!='none',see=watching(),gh=see||kill;if(gh!=ghost){ghost=gh;root.classList.toggle('dead',gh)}
 sh(c[0],match&&me.dead&&phase=='live'&&!onlinePlay&&!kill&&!see);sh(c[1],match&&phase=='warmup'&&hsRoomHost);sh(c[2],kill)}
frame=(f=>now=>{f(now);tick()})(frame);

// ---------- settings, in the CONTROLS tab ----------
const row=[...document.querySelectorAll('#p-settings .row')].find(r=>/^MOVE$/.test((r.querySelector('label')||{}).textContent||''));
if(row){const f=document.createElement('section');f.id='tset';f.innerHTML=`<p class="hint">Touch controls, for phones and touch screens</p><div class="row"><label>TOUCH CONTROLS</label><span id="tcmode"><button class="chip" data-v="auto">Auto</button><button class="chip" data-v="on">On</button><button class="chip" data-v="off">Off</button></span></div>
 <div class="row"><label>MOVE AND RESIZE BUTTONS</label><button class="sb" id="tcedit">Edit buttons</button></div>
 <div class="row"><label>TOUCH LOOK SPEED</label><input type="range" id="tcspd" min="30" max="300"><em></em></div>
 <div class="row"><label>BUTTON OPACITY</label><input type="range" id="tcop" min="20" max="100"><em></em></div><p class="hint">Keyboard and mouse</p>`;row.before(f);
 const chips=()=>f.querySelectorAll('#tcmode button').forEach(b=>b.classList.toggle('on',b.dataset.v==pref));chips();
 f.querySelectorAll('#tcmode button').forEach(b=>b.onclick=()=>{pref=b.dataset.v;put('hs_touch',pref);chips();turn(pref=='on'||pref=='auto'&&(coarse||on&&canTouch))});
 $('tcedit').onclick=()=>editor(true);
 const sl=(id,v,fmt,fn)=>{const i=$(id),em=i.nextElementSibling;i.value=v*100;em.textContent=fmt(v);i.oninput=()=>{const q=i.value/100;em.textContent=fmt(q);fn(q)}};
 sl('tcspd',spd,v=>v.toFixed(1)+'x',v=>{spd=v;put('hs_touch_spd',v)});sl('tcop',alpha,v=>Math.round(v*100)+'%',v=>{alpha=v;put('hs_touch_op',v);layout()})}
document.body.dataset.touch=on?1:0;layout()})();
