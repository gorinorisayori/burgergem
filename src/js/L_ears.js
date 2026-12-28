// What the place sounds like: bullets going past you and into walls, brass on the ground, burning petrol, the bomb and the scope.
{const D=(x,z)=>Math.hypot(x-me.x,z-me.z),live=()=>ac&&started&&!hsPaused();
 // a sound somewhere on the map. ref: how many metres until it is half as loud
 const at=window.hsAt=(k,v,x,z,ref=6,o={})=>{const d=D(x,z);if(v/(1+d/ref)>.02)hsFx(k,v/(1+d/ref),{x,z,clear:1/(1+d/(ref*5)),wet:.1,...o})};
 // every bullet passes here once: a crack when it goes by your head, a smack where it goes in
 let lastC=0,lastI=0;const QU=/^(USP|M4|Glock|MAC-10|MP5)$/;
 window.hsBullet=(a,b,w,mat,flesh)=>{if(!live())return;const t=performance.now(),mine=Math.hypot(a[0]-me.x,a[2]-me.z)<1.2,n=W[w]?W[w][0]:'';if(n=='Zeus x27'&&flesh)return at('zaphit',1.1,b[0],b[2],9);if(!w||n=='Zeus x27'||n=='Rocket Launcher')return;
  if(!mine&&!me.dead&&t-lastC>55){const e=[me.x,me.y+1.6-me.crouch*.45,me.z],v=b.map((q,i)=>q-a[i]),L=v[0]**2+v[1]**2+v[2]**2||1,u=Math.max(0,Math.min(1,e.reduce((s,q,i)=>s+(q-a[i])*v[i],0)/L)),p=a.map((q,i)=>q+v[i]*u),d=Math.hypot(p[0]-e[0],p[1]-e[1],p[2]-e[2]),far=Math.sqrt(L)*u;
   if(far>3&&d<2.6&&!(flesh&&Math.hypot(b[0]-me.x,b[2]-me.z)<.8)){lastC=t;hsFx(QU.test(n)?'by':'crk',(1-d/3)*(QU.test(n)?.8:1),{x:p[0],z:p[2],rate:.88+Math.random()*.26,wet:.12})}}
  if(mat&&t-lastI>38){const d=D(b[0],b[2]);if(d<16){lastI=t;at(Math.random()<.5?'imp1':'imp2',mine?.75:.9,b[0],b[2],3.2,{rate:(mat=='metal'?1.25:mat=='wood'?.78:.95)+Math.random()*.16});if(Math.random()<(mat=='metal'?.3:.07))at(Math.random()<.5?'ric1':'ric2',.9,b[0],b[2],5,{rate:.9+Math.random()*.25,at:.01})}}};
 // the empty case lands a moment after it flew out
 window.hsCase=(kind,x,z)=>{const n=me.y;setTimeout(()=>{if(!live()||me.dead||Math.abs(me.y-n)>2.5)return;if(kind==2)at('sgsh',1,x,z,4,{rate:.95+Math.random()*.1});else at('cas'+(1+(Math.random()*3|0)),kind==3?1.25:kind==1?.8:1,x,z,4,{rate:(kind==3?.8:kind==1?1.08:.94)+Math.random()*.08})},(kind==2?420:380)+Math.random()*130)};
 // a flashbang close by: a high whistle that slowly goes, and everything else dull and far away until then. k: 1 in your face, 0 too far off
 window.hsDeaf=k=>{if(!ac||k<.08)return;const t=ac.currentTime,T=1.3+k*3.6;for(const[f,v]of[[3010,.034],[3037,.022],[6180,.007]]){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*Math.pow(k,.7)*VOL+1e-5,t+.05);g.gain.setValueAtTime(v*Math.pow(k,.7)*VOL+1e-5,t+T*.25);g.gain.exponentialRampToValueAtTime(1e-5,t+T);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+T+.05)}
  const ease=(q,full,low)=>{q.cancelScheduledValues(t);q.setValueAtTime(full,t+.1);q.exponentialRampToValueAtTime(low,t+.3);q.setValueAtTime(low,t+Math.max(.31,T*.35));q.exponentialRampToValueAtTime(full,t+T)};if(bus&&bus.gain)ease(bus.gain,.9,.9*(1-.55*k));if(window.hsMuf)ease(hsMuf.frequency,ac.sampleRate/2,300+4200*(1-k)*(1-k))};
 // the round is over: a soft chord that opens up when it is yours and sinks when it is not
 window.hsSting=win=>{if(!ac)return;const t=ac.currentTime,l=ac.createBiquadFilter(),g=ac.createGain();l.type='lowpass';l.frequency.setValueAtTime(260,t);l.frequency.linearRampToValueAtTime(win?1500:520,t+.35);l.frequency.linearRampToValueAtTime(240,t+2.2);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.085*VOL,t+.09);g.gain.exponentialRampToValueAtTime(.0004,t+2.4);l.connect(g);g.connect(ac.destination);(win?[[98,0],[146.8,0],[196,.16],[246.9,.3],[293.7,.3]]:[[82.4,0],[123.5,0],[164.8,.05],[196,.12]]).forEach(([f,d])=>{for(const c of[-.7,.7]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f+c,t);if(!win)o.frequency.linearRampToValueAtTime((f+c)*.944,t+1.1);o.connect(l);o.start(t+d);o.stop(t+2.45)}})};
 // the bomb
 window.hsBeep=()=>{const d=D(bomb.x,bomb.z);hsFx(clock<10?'beep10':'beep',1.1/(1+d/16),{x:bomb.x,z:bomb.z,clear:.5+.5/(1+d/40),wet:.1})};
 let zoom=false,zw=-1,def=false,ft=0;
 frame=(f=>now=>{f(now);if(!live())return;
  const z=scope&&!me.dead?zoomLv:0;if(z!=zoom){if(me.w==zw)SCOPED(me.w)?hsFx(z?'zin':'zout',1,{wet:0}):z&&hsFx('kit1',.6,{rate:1.1,wet:0});zoom=z}zw=me.w;
  if(match&&bomb.on&&phase=='live'){const on=me.team=='CT'&&act>0||Object.values(others).some(e=>e.team=='CT'&&!e.dead&&(e.prog>0||e.actTimer>0||e.df||!e.bot&&e.act&&nearBomb(e)));if(on&&!def)at('c4dis',1,bomb.x,bomb.z,8);def=on}else def=false;
  // petrol burns: the two nearest fires can be heard
  if(now-ft>120){ft=now;if(fires.length)[...fires].map(q=>[D(q.x,q.z),q]).sort((a,b)=>a[0]-b[0]).slice(0,2).forEach(([d,q])=>{if(d<34)hsLoop(q.snd||(q.snd='f'+now+Math.random()),'fire',Math.min(1,q.t/1.2)*Math.min(1,(q.age||0)*2+.2)*1.3/(1+Math.max(0,d-2)/6),q.x,q.z)})}})(frame);
 plant=(f=>function(p){const r=f.apply(this,arguments);if(p&&bomb.on)at('c4pl',1.2,p.x,p.z,14);return r})(plant);
 const over=why=>{if(/defus/i.test(why||'')&&bomb.on)at('c4fin',1.2,bomb.x,bomb.z,16)};
 endRound=(f=>function(w,why){if(phase!='over')over(why);return f.apply(this,arguments)})(endRound);
 window.hsOver=over}
