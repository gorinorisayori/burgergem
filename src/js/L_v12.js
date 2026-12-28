// ============ v12: grenades, ragdolls, CS2-style buy menu, skins, new sound engine ============
const LSK=k=>window.HS_DEV_BUILD&&/^hs_(wallet|owned2|skins2|char_owned|char|char_v2|skb)$/.test(k)?'dv_'+k:k;const LSget=k=>{try{return localStorage.getItem(LSK(k))}catch(e){return null}},LSset=(k,v)=>{try{localStorage.setItem(LSK(k),v)}catch(e){}};
const widx=n=>W.findIndex(w=>w[0]==n);
const fires=[],rags=[],drops=[],medkits=[];let flashT=0,flashMax=1,medkitTimer=4;

// ---------- sound engine: compressor + reverb bus, layered gun shots ----------
let bus=null,rev=null;
function setupBus(){try{
 // the crack of a shot has to come through whole: this one only leans on things that stay loud, and the very end rounds off what would go over the top
 const comp=ac.createDynamicsCompressor();comp.threshold.value=-6;comp.knee.value=6;comp.ratio.value=4;comp.attack.value=.06;comp.release.value=.25;
 const up=ac.createGain();up.gain.value=.75;const soft=ac.createWaveShaper(),cu=new Float32Array(2049);for(let i=0;i<2049;i++){const v=(i/1024-1)*3,a=Math.abs(v);cu[i]=a<.62?v:Math.sign(v)*(.62+.36*Math.tanh((a-.62)/.36))}soft.curve=cu;comp.connect(up);up.connect(soft);soft.connect(ac.destination);window.hsLast=soft;
 const master=ac.createGain();master.gain.value=.9;master.connect(comp);
 const conv=ac.createConvolver(),len=Math.floor(ac.sampleRate*1.7),ir=ac.createBuffer(2,len,ac.sampleRate);
 for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++){const t=i/len;d[i]=(Math.random()*2-1)*Math.pow(1-t,3.4)*(i<ac.sampleRate*.01?.15:1)}}
 conv.buffer=ir;const wet=ac.createGain();wet.gain.value=.6;conv.connect(wet);wet.connect(master);bus=master;rev=conv}catch(e){bus=null}}
const audio0=audio;audio=()=>{if(ac)return;audio0();if(ac)setupBus()};
const out=()=>bus||ac.destination;
function nz(t,o){if(!ac||!noiseBuf)return;const n=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain(),dur=o.dur||.1,att=o.att||.001;
 n.buffer=noiseBuf;n.loop=true;fl.type=o.type||'bandpass';fl.frequency.value=o.f||2000;fl.Q.value=o.q||1;
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(Math.max(.0011,(o.vol||.5)*VOL),t+att);g.gain.exponentialRampToValueAtTime(.0008,t+dur);
 n.connect(fl);fl.connect(g);g.connect(o.dest||out());n.start(t,Math.random()*.5);n.stop(t+dur+.05)}
function tn(t,o){const s=ac.createOscillator(),g=ac.createGain(),dur=o.dur||.1,att=o.att||.001;s.type=o.type||'sine';
 s.frequency.setValueAtTime(o.f0,t);s.frequency.exponentialRampToValueAtTime(Math.max(20,o.f1||o.f0),t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(Math.max(.0011,(o.vol||.5)*VOL),t+att);g.gain.exponentialRampToValueAtTime(.0008,t+dur);
 s.connect(g);g.connect(o.dest||out());s.start(t);s.stop(t+dur+.03)}
snd=function(freq,dur,vol,type){if(!ac)return;const t=ac.currentTime;if(type=='square')vol*=.4;/* buzzy beeps sound far louder than their number */if(type)tn(t,{f0:freq,f1:freq,type,dur,vol,att:.002});else nz(t,{f:freq,type:'lowpass',q:.7,dur,vol})};
sndSweep=function(f0,f1,dur,vol,type='triangle'){if(!ac)return;tn(ac.currentTime,{f0,f1,type,dur,vol})};
sndBand=function(freq,q,dur,vol){if(!ac||!noiseBuf)return;nz(ac.currentTime,{f:freq,q,dur,vol})};
function shotChain(mu){const g=ac.createGain(),lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=700+mu*mu*16000;g.connect(lp);lp.connect(out());
 if(rev){const s=ac.createGain();s.gain.value=.22+.4*(1-mu);lp.connect(s);s.connect(rev)}return g}
shotSound=function(w,v){if(!ac||!noiseBuf)return;const name=(W[w]&&W[w][0])||'',t=ac.currentTime,mu=Math.min(1,Math.max(.08,v*1.6)),V=Math.min(1.4,v*1.8+.15),d=shotChain(mu),k=.94+Math.random()*.12;
 const grp=/Knife/.test(name)?'knife':/Plasma/.test(name)?'plasma':/Rocket/.test(name)?'rocket':/Shotgun|Double/.test(name)?'shotgun':/AWP|Scout|Auto Sniper/.test(name)?'sniper':/Deagle|Revolver/.test(name)?'magnum':/Glock|USP|Tec/.test(name)?'pistol':/MP5|P90|MAC-10/.test(name)?'smg':/LMG|Minigun/.test(name)?'mg':/M4/.test(name)?'m4':'rifle';
 switch(grp){
  case'pistol':nz(t,{f:3000,type:'highpass',dur:.012,vol:.8*V,dest:d});nz(t,{f:1500*k,q:1.1,dur:.08,vol:.6*V,dest:d});tn(t,{f0:300*k,f1:90,type:'triangle',dur:.09,vol:.5*V,dest:d});break;
  case'magnum':nz(t,{f:2200,type:'highpass',dur:.014,vol:V,dest:d});nz(t,{f:800*k,q:.8,dur:.22,vol:.8*V,dest:d});tn(t,{f0:150*k,f1:42,dur:.3,vol:V,dest:d});nz(t,{f:420,type:'lowpass',dur:.3,vol:.5*V,dest:d});break;
  case'smg':nz(t,{f:3200,type:'highpass',dur:.008,vol:.7*V,dest:d});nz(t,{f:1800*k,q:1,dur:.06,vol:.55*V,dest:d});tn(t,{f0:220*k,f1:80,type:'triangle',dur:.07,vol:.45*V,dest:d});break;
  case'm4':nz(t,{f:3400,type:'highpass',dur:.008,vol:.9*V,dest:d});nz(t,{f:1900*k,q:1.2,dur:.1,vol:.75*V,dest:d});tn(t,{f0:200*k,f1:70,type:'triangle',dur:.12,vol:.65*V,dest:d});nz(t+.04,{f:1100,q:.7,dur:.18,vol:.14*V,dest:d});break;
  case'rifle':nz(t,{f:2400,type:'highpass',dur:.01,vol:V,dest:d});nz(t,{f:1200*k,q:.9,dur:.14,vol:.8*V,dest:d});tn(t,{f0:170*k,f1:55,dur:.17,vol:.85*V,dest:d});nz(t,{f:2500,type:'lowpass',dur:.1,vol:.35*V,dest:d});nz(t+.045,{f:900,q:.7,dur:.2,vol:.16*V,dest:d});break;
  case'shotgun':nz(t,{f:1600,type:'highpass',dur:.015,vol:V,dest:d});nz(t,{f:2200,type:'lowpass',q:.5,dur:.38,vol:V,dest:d});tn(t,{f0:110*k,f1:32,dur:.45,vol:1.1*V,dest:d});nz(t+.02,{f:500,q:.6,dur:.6,vol:.3*V,dest:d});break;
  case'sniper':nz(t,{f:1800,type:'highpass',dur:.012,vol:1.1*V,dest:d});nz(t,{f:700*k,q:.7,dur:.35,vol:.9*V,dest:d});tn(t,{f0:120*k,f1:26,dur:.55,vol:1.2*V,dest:d});nz(t+.07,{f:600,q:.6,dur:.7,vol:.25*V,dest:d});break;
  case'mg':nz(t,{f:3000,type:'highpass',dur:.006,vol:.5*V,dest:d});nz(t,{f:1100*k,q:1,dur:.08,vol:.7*V,dest:d});tn(t,{f0:140*k,f1:60,type:'triangle',dur:.1,vol:.7*V,dest:d});break;
  case'plasma':tn(t,{f0:2400*k,f1:300,type:'sawtooth',dur:.2,vol:.4*V,dest:d});tn(t,{f0:1300*k,f1:160,dur:.24,vol:.35*V,dest:d});nz(t,{f:5200,q:3,dur:.12,vol:.25*V,dest:d});break;
  case'rocket':nz(t,{f:500,type:'lowpass',dur:.7,att:.1,vol:.9*V,dest:d});tn(t,{f0:100,f1:30,dur:.5,vol:V,dest:d});nz(t,{f:2000,type:'highpass',dur:.02,vol:.5*V,dest:d});break;
  default:nz(t,{f:4200,q:1.5,dur:.1,vol:.35*V,dest:d})}}
function reloadSnd(dur){if(!ac)return;dur=Number.isFinite(dur)?Math.max(.05,dur):1;const go=(dl,fn)=>setTimeout(()=>{try{if(ac&&ac.state!=="closed")fn(ac.currentTime)}catch(e){}},Math.max(0,dl)*1000);
 go(0,t=>{nz(t,{f:2600,q:3,dur:.04,vol:.35});tn(t,{f0:900,f1:500,type:'square',dur:.03,vol:.1})});
 go(dur*.5,t=>{nz(t,{f:700,q:1,type:'lowpass',dur:.09,vol:.5});tn(t,{f0:140,f1:70,dur:.09,vol:.5});nz(t+.03,{f:3500,q:4,dur:.03,vol:.3})});
 go(dur*.82,t=>{nz(t,{f:3200,q:2,dur:.05,vol:.4});tn(t,{f0:600,f1:300,type:'square',dur:.05,vol:.12});nz(t+.07,{f:2000,q:2,dur:.04,vol:.3})})}


// ---------- grenades: HE, flashbang, molotov ----------
function flashAt(o,team,by,g){boomSnd(o,1);HS3.effects().pop(o);
 for(let k=0;k<14;k++)puffs.push({p:[...o],v:[Math.random()*8-4,Math.random()*5,Math.random()*8-4],t:.25});
 const hit=(p,isMe)=>{const ex=p.x,ey=(p.y||0)+1.5,ez=p.z,v=[o[0]-ex,o[1]-ey,o[2]-ez],l=Math.hypot(...v)||1;if(l>40)return 0;
  const d=v.map(a=>a/l);if(wallDist([ex,ey,ez],d)<l-.2)return 0;
  const fw=isMe?[-Math.sin(me.yaw)*Math.cos(me.pit),Math.sin(me.pit),-Math.cos(me.yaw)*Math.cos(me.pit)]:[-Math.sin(p.yaw||0),0,-Math.cos(p.yaw||0)];
  const face=(d[0]*fw[0]+d[1]*fw[1]+d[2]*fw[2]+1)/2;return Math.max(0,1-l/40)*(.25+.75*face)};
 let m=me.dead||!started?0:hit(me,true);
 if(m>.02){if(g&&g.by&&g.by!=me&&!dm&&g.tm==me.team)m*=.45;/* your own team's flash: half as bad */me.flBy=g&&g.by||null;flashMax=flashT=.9+m*4.2;window.hsDeaf&&hsDeaf(m);me.flT=performance.now()+flashT*650}
 for(const e of Object.values(others)){if(e.dead||e===by||(team&&e.team==team))continue;const k=hit(e,false);if(k>.02){e.blind=.8+k*3.5;e.flBy=g&&g.by||by||null;e.flT=performance.now()+e.blind*1000;if(e.flBy&&ownStats(e.flBy))stOf(e.flBy).ef++}}}
{const t0=think;think=(e,dt)=>{if(e.blind>0){e.blind-=dt;if(Math.random()<dt*3)e.yaw+=Math.random()-.5;return}t0(e,dt)}}
const grenText=()=>(nades?`<br>G  HE × ${nades}`:'')+(flashes?`<br>V  Flash × ${flashes}`:'')+(molos?`<br>T  Molotov × ${molos}`:'');

// ---------- ragdolls and dropped guns ----------
const RG_P=['head','neck','chest','pelvis','shL','shR','elL','elR','haL','haR','hipL','hipR','knL','knR','ftL','ftR'];
const RG_POSE={head:[0,1.64,0],neck:[0,1.46,0],chest:[0,1.2,0],pelvis:[0,.92,0],shL:[-.27,1.36,0],shR:[.27,1.36,0],elL:[-.27,1.1,-.08],elR:[.25,1.12,-.12],haL:[-.12,1.14,-.3],haR:[.1,1.18,-.5],hipL:[-.13,.86,0],hipR:[.13,.86,0],knL:[-.14,.48,-.04],knR:[.14,.48,-.04],ftL:[-.15,.1,0],ftR:[.15,.1,0]};
const RG_LINK=[['head','neck'],['neck','chest'],['chest','pelvis'],['neck','shL'],['neck','shR'],['shL','elL'],['elL','haL'],['shR','elR'],['elR','haR'],['pelvis','hipL'],['pelvis','hipR'],['hipL','knL'],['knL','ftL'],['hipR','knR'],['knR','ftR'],
 ['shL','shR'],['hipL','hipR'],['chest','shL'],['chest','shR'],['chest','hipL'],['chest','hipR'],['neck','hipL'],['neck','hipR'],['head','chest'],['shL','hipL'],['shR','hipR']];
function makeRag(e){const yaw=e.yaw||0,c=Math.cos(yaw),s=Math.sin(yaw),P={};
 const bm=window.hsBoom&&performance.now()-hsBoom.t<90&&Math.hypot(hsBoom.o[0]-e.x,hsBoom.o[2]-e.z)<9?hsBoom.o:null,from=bm?[bm[0],bm[2]]:e.hitFrom||[e.x-Math.sin(yaw),e.z-Math.cos(yaw)];let dx=e.x-from[0],dz=e.z-from[1];const dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;
 // it starts from the pose and speed the body had, and the shot pushes the part it hit
 const J=window.HS3&&HS3.jointsOf&&HS3.jointsOf(e),wn=e.hitW!=null&&W[e.hitW]?W[e.hitW][0]:'',big=/AWP|Shotgun|Double|Rocket/.test(wn),pw=bm?6.5:big?4:/Deagle|Revolver|Scout|Auto|AK|SG|LMG/.test(wn)?2.7:2.1,hd=e.hitHead&&!bm,tws=(Math.random()-.5)*2.4;
 for(const k of RG_P){const[lx,ly,lz]=RG_POSE[k],j=J&&J.P[k],x=j?j[0]:e.x+c*lx+s*lz,y=j?j[1]:(e.y||0)+ly,z=j?j[2]:e.z+c*lz-s*lx;
  const w=bm?1:hd?/head/.test(k)?1.7:/neck/.test(k)?1.2:/chest|sh/.test(k)?.7:.2:/chest|neck|sh/.test(k)?1.15:/head|el/.test(k)?.8:/pelvis|ha/.test(k)?.55:.15,sp=pw*w*(.85+Math.random()*.3)/60,up=(bm?4.5:big?1.3:.5)*w/60,sw=/L$/.test(k)?tws:/R$/.test(k)?-tws:0,vx=J?J.v[0]/60:0,vz=J?J.v[1]/60:0;
  P[k]={x,y,z,ox:x-dx*sp-vx-dx*sw*w/60+(Math.random()-.5)*.006,oy:y-up,oz:z-dz*sp-vz-dz*sw*w/60+(Math.random()-.5)*.006}}
 const L=RG_LINK.map(([a,b])=>[a,b,Math.hypot(P[a].x-P[b].x,P[a].y-P[b].y,P[a].z-P[b].z)]);
 e.rag={P,L,sleep:0,t:0,fast:!!bm||!J,look:e.look||e.team};
 const h=P.haR;/* the best gun falls, not the knife in the hand */const dg=V4.mainOf&&V4.mainOf(e)||(e.gun??6);if(dg)drops.push({gun:dg,skin:window.hsSkinOf?hsSkinOf(e,dg):null,at:e.ats?e.ats[dg]|0:0,x:h.x,y:h.y,z:h.z,vx:dx*2.2+(Math.random()-.5)*1.5,vy:2.6,vz:dz*2.2+(Math.random()-.5)*1.5,yaw,spin:(Math.random()-.5)*9,roll:0,rollV:7,sleep:0,age:0});
 if(drops.length>30)drops.shift();if(window.hsAt)hsAt('body',1.1,e.x,e.z,6,{at:.22,rate:.92+Math.random()*.16})}
function collidePt(p){const G=floorAt(p.x,p.z,p.y),R=.1;if(FL&&G>p.y+.5&&G<90){p.x=p.ox;p.z=p.oz}else if(p.y<G+R){p.y=G+R;p.ox+=(p.x-p.ox)*.35;p.oz+=(p.z-p.oz)*.35;p.oy=p.y}
 for(const b of B){if(Math.abs(p.x-b[0])>b[2]/2+R||Math.abs(p.z-b[1])>b[3]/2+R||p.y>b[4]+R)continue;
  const l=p.x-(b[0]-b[2]/2-R),rr=(b[0]+b[2]/2+R)-p.x,f=p.z-(b[1]-b[3]/2-R),bk=(b[1]+b[3]/2+R)-p.z,tp=b[4]+R-p.y,m=Math.min(l,rr,f,bk,tp);
  if(m==tp){p.y=b[4]+R;p.oy=p.y}else if(m==l)p.x=b[0]-b[2]/2-R;else if(m==rr)p.x=b[0]+b[2]/2+R;else if(m==f)p.z=b[1]-b[3]/2-R;else p.z=b[1]+b[3]/2+R}}
// knees only bend forwards and elbows only backwards: push a joint that went the wrong way back over the line between its ends
function ragJoint(A,J,C,f,s,m){const o=((J.x-(A.x+C.x)/2)*f[0]+(J.y-(A.y+C.y)/2)*f[1]+(J.z-(A.z+C.z)/2)*f[2])*s-m;if(o>=0)return;const k=-o*.4*s;J.x+=f[0]*k;J.y+=f[1]*k;J.z+=f[2]*k;for(const q of[A,C]){q.x-=f[0]*k*.5;q.y-=f[1]*k*.5;q.z-=f[2]*k*.5}}
// what is in front of a body: across the hips (or shoulders) times up along the spine
const ragFw=(L,R,a,b)=>{const x=L.x-R.x,y=L.y-R.y,z=L.z-R.z,u=b.x-a.x,v=b.y-a.y,w=b.z-a.z,f=[y*w-z*v,z*u-x*w,x*v-y*u],l=Math.hypot(...f)||1;return f.map(q=>q/l)};
// the body does not drop like a stone: the hit jerks it, then the legs give way over half a second, like in CS2
function stepRag(r,dt){if(r.sleep>.7||!(dt>0))return;const n=Math.max(1,Math.min(3,Math.round(dt*60))),h=Math.min(.02,Math.max(.002,dt/n)),fr=h*60;/* real seconds, whatever the screen's rate */
 for(let it=0;it<n;it++){const hr=h/(r.h||1/60),t=r.t=(r.t||0)+h;r.h=h;const u=r.fast?1:Math.max(0,Math.min(1,(t-.08)/.5)),g=20*(.12+.88*u*u*(3-2*u)),dm=Math.pow(t<.34&&!r.fast?.955:.988,fr)*hr;
  for(const k of RG_P){const p=r.P[k],ft=t<.36&&!r.fast&&k[0]=='f'?Math.pow(.4,fr):1,vx=(p.x-p.ox)*dm*ft,vy=(p.y-p.oy)*Math.pow(.99,fr)*hr,vz=(p.z-p.oz)*dm*ft;p.ox=p.x;p.oy=p.y;p.oz=p.z;p.x+=vx;p.y+=vy-g*h*h;p.z+=vz}
  {const P=r.P,a=ragFw(P.hipL,P.hipR,P.pelvis,P.chest),b=ragFw(P.shL,P.shR,P.chest,P.neck);for(const s of'LR'){ragJoint(P['hip'+s],P['kn'+s],P['ft'+s],a,1,.015);ragJoint(P['sh'+s],P['el'+s],P['ha'+s],b,-1,-.04)}}
  for(let k=0;k<4;k++){for(const[a,b,l]of r.L){const A=r.P[a],C=r.P[b],dx=C.x-A.x,dy=C.y-A.y,dz=C.z-A.z,d=Math.hypot(dx,dy,dz)||1e-6,f=(d-l)/d*.5;A.x+=dx*f;A.y+=dy*f;A.z+=dz*f;C.x-=dx*f;C.y-=dy*f;C.z-=dz*f}
   for(const k2 of RG_P)collidePt(r.P[k2])}
  let mv=0;for(const k of RG_P){const p=r.P[k];mv+=Math.abs(p.x-p.ox)+Math.abs(p.z-p.oz)+Math.abs(p.y-p.oy)}
  r.sleep=mv<.012*fr?r.sleep+h:0}}
function bone(a,b,t,c){const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,L=Math.hypot(dx,dy,dz)||.01;VT=Math.asin(Math.max(-1,Math.min(1,dy/L)));
 part([(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2],Math.atan2(-dx,-dz),[0,0,0],[t,t,L+t*.7],c,0,ROUND);VT=0}
function drawRag(r){const ct=r.look=='CT',cloth=ct?[.17,.25,.43]:[.55,.43,.25],pants=ct?[.12,.15,.25]:[.34,.3,.21],vest=ct?[.09,.11,.15]:[.25,.2,.12],P=r.P,boot=[.1,.08,.06];
 box(P.pelvis.x+.1,.012,P.pelvis.z+.1,1,.012,.8,theme.shadow,0,BALL);
 bone(P.chest,P.pelvis,.3,vest);bone(P.neck,P.chest,.34,cloth);bone(P.shL,P.shR,.2,cloth);bone(P.neck,P.head,.12,SKIN);
 for(const s of['L','R']){bone(P['sh'+s],P['el'+s],.14,cloth);bone(P['el'+s],P['ha'+s],.11,cloth);part([P['ha'+s].x,P['ha'+s].y,P['ha'+s].z],0,[0,0,0],[.11,.11,.11],GLOVE,0,BALL);
  bone(P.pelvis,P['hip'+s],.2,pants);bone(P['hip'+s],P['kn'+s],.2,pants);bone(P['kn'+s],P['ft'+s],.17,pants);part([P['ft'+s].x,P['ft'+s].y,P['ft'+s].z],0,[0,0,0],[.17,.13,.27],boot,0,BALL)}
 part([P.head.x,P.head.y,P.head.z],0,[0,0,0],[.27,.31,.28],ct?SKIN:[.12,.11,.1],0,BALL);part([P.head.x,P.head.y+.07,P.head.z],0,[0,0,0],[.31,.2,.32],ct?[.13,.17,.26]:[.66,.15,.1],0,BALL)}
function stepDrop(d,dt){if(d.sleep)return;d.vy-=20*dt;const nx=d.x+d.vx*dt,nz2=d.z+d.vz*dt;
 if(hits(nx,d.y-.05,d.z,.12))d.vx*=-.4;else d.x=nx;if(hits(d.x,d.y-.05,nz2,.12))d.vz*=-.4;else d.z=nz2;
 d.y+=d.vy*dt;d.yaw+=d.spin*dt;if(d.roll<1.5708)d.roll=Math.min(1.5708,d.roll+d.rollV*dt);
 const G=Math.max(0,floorAt(d.x,d.z,d.y))+.07;if(d.y<G){d.y=G;if(Math.abs(d.vy)>1.5&&window.hsAt)hsAt('bhe',.9,d.x,d.z,5,{rate:.72+Math.random()*.12});d.vy*=-.25;if(Math.abs(d.vy)<.8)d.vy=0;d.vx*=.65;d.vz*=.65;d.spin*=.7}
 if(d.y<=G+.001&&Math.hypot(d.vx,d.vz)<.05&&d.roll>=1.5707)d.sleep=1}
function stepMedkits(dt){if(!dm||!started)return;medkitTimer-=dt;if(medkitTimer<=0&&medkits.length<4){for(let a=0;a<20;a++){const x=(Math.random()*2-1)*(HALF-4),z=(Math.random()*2-1)*(HALF-4);if(OPEN[cell(z)*N+cell(x)]&&!hits(x,0,z)){medkits.push({x,y:floorAt(x,z),z,t:24});break}}medkitTimer=10}for(let i=medkits.length-1;i>=0;i--){const m=medkits[i];m.t-=dt;if(m.t<=0){medkits.splice(i,1);continue}if(!me.dead&&me.hp<100&&Math.hypot(me.x-m.x,me.z-m.z)<1.35){me.hp=Math.min(100,me.hp+45);medkits.splice(i,1);say('Medkit +45 health');snd(880,.16,.2,'triangle')}}}
function drawBodies(dt){stepMedkits(dt);
 for(const e of Object.values(others)){
  if(e.dead){if(e.took)continue;if(!e.rag)makeRag(e);stepRag(e.rag,dt);drawRag(e.rag);continue}
  if(e.rag)e.rag=null;
  if(match&&!dm&&e.team!=me.team&&(phase=='freeze'||performance.now()<spotGrace)&&Math.hypot(e.x-me.x,e.z-me.z)>16)continue;
  box(e.x+.15,.012,e.z+.1,.9,.012,.8,theme.shadow,0,BALL);soldier(Object.assign(e,{y:e.bot&&!FL?0:e.y||0}))}
 if(started&&me.dead&&!me._d){me._d=1;const dg=mainGun()||me.w||[...own].find(i=>i&&slotOf(i)==1);if(dg)drops.push({gun:dg,skin:dg==me.w?curSkin():skinHeld(dg),at:window.hsAtt?hsAtt(dg):0,x:me.x,y:me.y+1.3,z:me.z,vx:-Math.sin(me.yaw)*2.5+me.vx*.5,vy:2,vz:-Math.cos(me.yaw)*2.5+me.vz*.5,yaw:me.yaw,spin:5,roll:0,rollV:7,sleep:0,age:0})}else if(!me.dead)me._d=0;
 for(let i=drops.length-1;i>=0;i--){const d=drops[i];stepDrop(d,dt);if((d.age+=dt)>40){drops.splice(i,1);continue}ROLL=d.roll;drawGun(d.gun,[d.x,d.y,d.z],d.yaw,[0,0,0],1);ROLL=0}
 for(const m of medkits){const pulse=1+Math.sin(performance.now()/180+m.x)*.08;box(m.x,.32,m.z,.5*pulse,.42*pulse,.5*pulse,[.08,.42,.18],0,ROUND,.15);box(m.x,.32,m.z,.12,.35,.12,[.85,1,.87],0,CUBE);box(m.x,.32,m.z,.35,.12,.12,[.85,1,.87],0,CUBE)}drawFires(dt)}
function drawFires(dt){const now=performance.now();for(const f of fires){const fade=f.t<1.5?f.t/1.5:1;
  box(f.x,.02,f.z,f.r*2,.02,f.r*2,[.1,.05,.02],0,BALL);box(f.x,.035,f.z,f.r*1.6*fade,.02,f.r*1.6*fade,[.75,.22,.05],0,BALL,-1);
  for(let k=0;k<26;k++){const a=k*2.399,rr=Math.sqrt((k%13)/13)*f.r*.95,ph=((now/260+k*.37)%1),h=(.3+ph*1.1)*fade,s=(.5*(1-ph)+.1)*fade+.02;
   box(f.x+Math.cos(a)*rr,h*.6,f.z+Math.sin(a)*rr,s,h,s,ph<.5?[1,.55,.1]:[1,.3,.05],0,BALL,-1)}}}
{const nr=newRound;newRound=()=>{drops.length=0;fires.length=0;nr()}}
{const sd=startDM;startDM=()=>{drops.length=0;fires.length=0;medkits.length=0;medkitTimer=3;sd()}}
{const he=hurtEnemy;hurtEnemy=(id,n)=>{const e=others[id];if(e){e.hitFrom=[me.x,me.z];e.hitW=me.w;e.hitHead=!!(typeof headHit!='undefined'&&headHit)}he(id,n)}}

// ---------- weapon icons rendered from the real 3D models ----------
function gunBounds(i){return HS3.gunBounds(i===window.KARAM_I?'Knife':W[i][0],i===window.KARAM_I)}
// pixel grids for skins and stickers need the real triangles; they are fetched from the engine the first time a gun is edited
GUNS.forEach((g,i)=>{let c=null;Object.defineProperty(g,'parts',{get(){if(!c){c=HS3.geom(i===window.KARAM_I?'Karambit':W[i][0]).parts.map(([p,ix])=>{const st=V.length/6;for(let k=0;k<ix.length;k++){const j=ix[k]*3;V.push(p[j],p[j+1],p[j+2],0,0,0)}return[[st,ix.length],[0,0,0],[1,1,1],[.3,.3,.3],.3,0]})}return c}})});
function renderGun(i,skin){const b=gunBounds(i);return HS3.gunIcon(W[i][0],skin,window.hsStkPrev&&window.STK?STK[W[i][0]]:null,[b[0][2],b[1][2],b[0][1],b[1][1]],window.hsPrevYaw||0,window.hsPrevPit||0)}
const ICON={},EQI={};
function tint(c){const x=c.getContext('2d');x.globalCompositeOperation='source-atop';x.fillStyle='rgba(236,181,72,.88)';x.fillRect(0,0,256,128);return c.toDataURL()}
function eqIcon(kind){const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='#ecb548';x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=3;
 const poly=pts=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fill();x.stroke()};
 if(kind=='vest'||kind=='helm'){poly([[84,22],[112,36],[128,44],[144,36],[172,22],[196,46],[180,72],[180,112],[76,112],[76,72],[60,46]]);x.beginPath();x.moveTo(128,44);x.lineTo(128,112);x.stroke();
  if(kind=='helm'){x.beginPath();x.arc(196,50,26,Math.PI,0);x.lineTo(224,64);x.lineTo(168,64);x.closePath();x.fill();x.stroke()}}
 else if(kind=='kit'){x.beginPath();x.roundRect?x.roundRect(80,38,96,60,10):x.rect(80,38,96,60);x.fill();x.stroke();x.fillStyle='rgba(0,0,0,.55)';x.fillRect(120,48,16,40);x.fillRect(104,64,48,10)}
 else if(kind=='fl'){x.beginPath();x.roundRect?x.roundRect(100,34,56,70,12):x.rect(100,34,56,70);x.fill();x.stroke();x.fillRect(112,22,32,16);for(let k=0;k<3;k++){x.fillStyle='rgba(0,0,0,.35)';x.fillRect(100,52+k*16,56,5)}x.fillStyle='#ecb548';x.beginPath();x.arc(170,30,12,0,6.3);x.stroke()}
 else if(kind=='he'){x.beginPath();x.ellipse(128,72,38,44,0,0,6.3);x.fill();x.stroke();x.fillRect(114,16,28,14);x.strokeRect(114,16,28,14);x.fillStyle='rgba(0,0,0,.3)';for(let k=0;k<3;k++){x.fillRect(96,56+k*20,64,3)}x.fillStyle='#ecb548';x.beginPath();x.moveTo(142,22);x.quadraticCurveTo(176,18,170,56);x.lineWidth=5;x.stroke()}
 else if(kind=='mo'){x.beginPath();x.moveTo(116,100);x.lineTo(116,56);x.lineTo(124,40);x.lineTo(124,20);x.lineTo(136,20);x.lineTo(136,40);x.lineTo(144,56);x.lineTo(144,100);x.quadraticCurveTo(130,112,116,100);x.fill();x.stroke();
  x.beginPath();x.moveTo(130,2);x.quadraticCurveTo(150,16,134,24);x.quadraticCurveTo(116,16,130,2);x.fillStyle='#ff9a2e';x.fill();x.stroke()}
 return c.toDataURL()}
// ---------- skins ----------
const hsl=h=>{const f=n=>{const k=(n+h/30)%12;return .5-.4*Math.max(-1,Math.min(k-3,9-k,1))};return[f(0),f(8),f(4)]};
const SKINS=[{n:'Factory',p:0},
 {n:'Dune Camo',p:300,pal:[[.62,.5,.3],[.45,.36,.2],[.72,.62,.4]],gloss:.05},
 {n:'Arctic Ops',p:400,pal:[[.9,.92,.95],[.62,.68,.74],[.78,.82,.88]],gloss:.15},
 {n:'Crimson Web',p:550,pal:[[.55,.05,.06],[.14,.02,.03],[.78,.1,.1]],gloss:.3},
 {n:'Deep Ocean',p:700,pal:[[.05,.3,.5],[.08,.5,.6],[.03,.15,.3]],gloss:.6},
 {n:'Jade Fang',p:900,pal:[[.1,.55,.3],[.05,.3,.18],[.85,.8,.3]],gloss:.5},
 {n:'Midnight Chrome',p:1100,pal:[[.55,.58,.7],[.25,.28,.4],[.82,.86,.97]],gloss:1.1},
 {n:'Solar Flare',p:1400,pal:[[1,.55,.1],[.9,.2,.05],[1,.8,.2]],gloss:.7},
 {n:'Prismatic',p:1800,anim:1,gloss:.9},{n:'Tricolor Rainbow',p:2500,rwb:1,gloss:.9},{n:'Koi Current',p:2200,pal:[[.03,.56,.72],[.95,.38,.12],[.9,.86,.64],[.02,.2,.34]],gloss:.65,weapon:'AK-47'},{n:'Voltage Guard',p:2100,pal:[[.06,.55,.62],[.08,.14,.2],[.1,.85,1]],gloss:.65,weapon:'M4'},{n:'Frostline',p:2300,pal:[[.75,.84,.92],[.32,.58,.78],[.9,.96,1]],gloss:.8,weapon:'AWP'},{n:'Neon Circuit',p:1900,pal:[[.12,.2,.13],[.04,.08,.06],[.35,.95,.2]],gloss:.7,weapon:'P90'},{n:'Ember Serpent',p:2000,pal:[[.62,.19,.05],[.2,.06,.03],[1,.55,.08]],gloss:.65,weapon:'Deagle'},];

SKINS.push({n:'Karambit',p:1500,weapon:'Knife',kb:1,pal:[[.85,.87,.9],[.62,.65,.7]],gloss:.9},{n:'Karambit Fade',p:2800,weapon:'Knife',kb:1,pal:[[.95,.3,.7],[.95,.62,.2],[.55,.22,.92],[.2,.12,.55]],gloss:.9},{n:'Karambit Doppler',p:2600,weapon:'Knife',kb:1,pal:[[.1,.35,.95],[.55,.2,.9],[.05,.15,.5],[.2,.7,.95]],gloss:.9},{n:'Karambit Tiger',p:2400,weapon:'Knife',kb:1,pal:[[.95,.55,.1],[.35,.2,.05],[.85,.4,.05]],gloss:.7},{n:'Karambit Crimson',p:2200,weapon:'Knife',kb:1,pal:[[.8,.05,.08],[.12,.02,.03],[.55,.03,.06]],gloss:.8},{n:'Karambit Prismatic',p:3200,weapon:'Knife',kb:1,anim:1,gloss:.95});
SKINS.push(
 {n:'Blood Moon',p:2600,weapon:'AK-47',pal:[[.5,.02,.05],[.05,.02,.03],[.95,.25,.1]],gloss:.8},{n:'Gold Rush',p:3400,weapon:'AK-47',pal:[[.95,.75,.2],[.55,.4,.08],[1,.9,.5]],gloss:1.1},
 {n:'Cherry Blossom',p:2300,weapon:'M4',pal:[[.98,.7,.8],[.85,.4,.55],[1,.9,.93]],gloss:.7},{n:'Dragon Scale',p:3000,weapon:'M4',pal:[[.1,.5,.2],[.03,.2,.08],[.9,.75,.2]],gloss:.9},
 {n:'Nebula Drift',p:3600,weapon:'AWP',pal:[[.25,.1,.5],[.08,.04,.22],[.9,.4,.95],[.2,.5,.95]],gloss:1},{n:'Bone Yard',p:2000,weapon:'AWP',pal:[[.9,.88,.8],[.45,.42,.36],[.15,.14,.12]],gloss:.3},
 {n:'Obsidian Gold',p:2400,weapon:'Deagle',pal:[[.04,.04,.05],[.9,.7,.2],[.15,.12,.05]],gloss:1.1},{n:'Candy Cane',p:1800,weapon:'Deagle',pal:[[.95,.95,.95],[.9,.1,.15],[.95,.95,.95]],gloss:.8},
 {n:'Toxic Waste',p:1700,weapon:'MP5',pal:[[.5,.95,.1],[.12,.2,.05],[.8,1,.3]],gloss:.6},{n:'Sakura Pistol',p:1500,weapon:'Glock',pal:[[.98,.75,.85],[.6,.25,.4],[1,1,1]],gloss:.8},
 {n:'Volt Strike',p:1500,weapon:'USP',pal:[[.1,.2,.4],[.2,.8,1],[1,1,.4]],gloss:.9},{n:'Cyber Samurai',p:2100,weapon:'MAC-10',pal:[[.9,.1,.5],[.08,.08,.15],[.1,.9,.95]],gloss:.9},
 {n:'Void Walker',p:2800,weapon:'Scout',pal:[[.04,.02,.1],[.4,.1,.8],[.1,.05,.2]],gloss:1},{n:'Gilded Throne',p:2700,weapon:'Revolver',pal:[[.85,.65,.15],[.3,.12,.05],[.95,.85,.5]],gloss:1.1},
 {n:'Candy Pop',p:1600,weapon:'Shotgun',pal:[[1,.45,.7],[.4,.85,1],[1,.95,.4]],gloss:.8},{n:'Thunder Run',p:2500,weapon:'LMG',pal:[[.15,.2,.3],[.95,.85,.1],[.05,.07,.1]],gloss:.8},
 {n:'Glacier',p:2000,weapon:'P90',pal:[[.7,.9,1],[.3,.6,.9],[1,1,1]],gloss:.9},{n:'Hellfire',p:3100,anim:1,pal:[[1,.3,.05]],gloss:1,weapon:'Auto Sniper'});
{const PATS={'Dune Camo':'camo','Arctic Ops':'camo','Crimson Web':'web','Deep Ocean':'wave','Jade Fang':'stripe','Midnight Chrome':'fade','Solar Flare':'flame','Voltage Guard':'grid','Frostline':'web','Neon Circuit':'grid','Ember Serpent':'flame','Blood Moon':'flame','Gold Rush':'hex','Cherry Blossom':'dots','Dragon Scale':'hex','Nebula Drift':'fade','Bone Yard':'camo','Obsidian Gold':'stripe','Candy Cane':'stripe','Toxic Waste':'web','Sakura Pistol':'dots','Volt Strike':'stripe','Cyber Samurai':'grid','Void Walker':'fade','Gilded Throne':'hex','Candy Pop':'dots','Thunder Run':'stripe','Glacier':'camo'};for(const q of SKINS)if(PATS[q.n]&&!q.kb)q.pat=PATS[q.n]}

{const CS0=SKINS.length;const WL=[['Glock',500],['USP',500],['Deagle',700],['Revolver',700],['MP5',500],['P90',500],['MAC-10',500],['Shotgun',500],['AK-47',700],['M4',700],['SG 556',700],['G3A3',700],['Scout',1000],['AWP',1000],['Auto Sniper',1000],['LMG',700]];
 for(const [w,p] of WL){SKINS.push({n:'Printline '+w,p,weapon:w,pat:'grid',pal:[[.95,.95,.97],[.07,.07,.09],[.88,.72,.3]],gloss:.95});SKINS.push({n:'Orbital '+w,p,weapon:w,pat:'stripe',pal:[[.96,.96,.98],[.96,.46,.08],[.14,.14,.17]],gloss:.9});SKINS.push({n:'Redline '+w,p,weapon:w,pat:'stripe',pal:[[.85,.05,.08],[.08,.08,.1],[.95,.95,.95]],gloss:.85});SKINS.push({n:'Frostbite '+w,p,weapon:w,pat:'hex',pal:[[.75,.92,1],[.25,.55,.85],[.95,.98,1]],gloss:.95});SKINS.push({n:'Hyperbeam '+w,p,weapon:w,pat:'wave',pal:[[.95,.2,.6],[.2,.4,.98],[.2,.95,.8]],gloss:.9})}
 SKINS.push({n:'Printline Karambit',p:1000,weapon:'Knife',kb:1,pal:[[.95,.95,.97],[.07,.07,.09],[.88,.72,.3]],gloss:.95},{n:'Orbital Karambit',p:1000,weapon:'Knife',kb:1,pal:[[.96,.96,.98],[.96,.46,.08],[.14,.14,.17]],gloss:.95});
 SKINS.push({n:'Golden Wyrm',p:1000,weapon:'AWP',pat:'hex',pal:[[.95,.75,.2],[.45,.28,.05],[.12,.08,.02]],gloss:1.1},{n:'Emerald Drake',p:1000,weapon:'AWP',pat:'hex',pal:[[.1,.7,.35],[.04,.25,.12],[.85,.75,.3]],gloss:1.1},{n:'Ashen Dragon',p:1000,weapon:'Scout',pat:'hex',pal:[[.75,.2,.1],[.2,.06,.04],[.95,.7,.2]],gloss:1},{n:'Ivory Wyrm',p:1000,weapon:'AK-47',pat:'hex',pal:[[.95,.92,.82],[.7,.55,.2],[.2,.15,.1]],gloss:1.1},{n:'Inferno Drake',p:1000,weapon:'M4',pat:'flame',pal:[[1,.35,.05],[.6,.05,.02],[1,.8,.2]],gloss:1.1},{n:'Street Tag',p:700,weapon:'AK-47',pat:'dots',pal:[[.95,.3,.6],[.2,.85,.9],[.95,.9,.2],[.15,.15,.2]],gloss:.5},{n:'Jungle Rot',p:500,weapon:'M4',pat:'camo',pal:[[.2,.38,.15],[.1,.2,.08],[.4,.45,.2]],gloss:.05},{n:'Neon Beast',p:1000,weapon:'M4',pat:'wave',pal:[[.95,.15,.45],[.2,.9,.4],[.15,.3,.95]],gloss:.9},{n:'Graffiti Jam',p:700,weapon:'SG 556',pat:'dots',pal:[[.95,.5,.1],[.3,.8,.95],[.9,.2,.5],[.1,.1,.12]],gloss:.5},{n:'Karambit Gamma',p:1000,weapon:'Knife',kb:1,pal:[[.1,.75,.5],[.05,.3,.35],[.3,.95,.7]],gloss:.9},{n:'Karambit Graffiti',p:700,weapon:'Knife',kb:1,pal:[[.95,.3,.6],[.2,.85,.9],[.95,.9,.2]],gloss:.6});for(let q=CS0;q<SKINS.length;q++)SKINS[q].case=1}
// what each finish looks like (see src/render/art.js)
{const A={'Deep Ocean':'hard','Jade Fang':'tiger','Midnight Chrome':'scroll','Solar Flare':'grad','Koi Current':'splash','Voltage Guard':'vulcan','Frostline':'ink','Neon Circuit':'beast','Ember Serpent':'magma','Blood Moon':'sport','Gold Rush':'scroll','Cherry Blossom':'floral','Dragon Scale':'scale','Nebula Drift':'marble','Bone Yard':'ink','Obsidian Gold':'magma','Candy Cane':'tiger','Toxic Waste':'beast','Sakura Pistol':'floral','Volt Strike':'bolt','Cyber Samurai':'beast','Void Walker':'marble','Gilded Throne':'scroll','Candy Pop':'splash','Thunder Run':'bolt','Glacier':'ink','Golden Wyrm':'scroll','Emerald Drake':'scroll','Ashen Dragon':'magma','Ivory Wyrm':'floral','Inferno Drake':'magma','Street Tag':'splash','Neon Beast':'beast','Graffiti Jam':'splash'},F={Printline:'print',Orbital:'asi',Redline:'line',Frostbite:'vulcan',Hyperbeam:'beast'};
 for(const s of SKINS)if(s.p>0&&!s.anim&&!s.rwb){const n=s.n.replace(/ Karambit$|^Karambit /,'');s.pat=A[s.n]||F[s.n.split(' ')[0]]||(s.kb?{Fade:'grad',Doppler:'smoke',Gamma:'smoke',Tiger:'tiger',Crimson:'web',Graffiti:'splash'}[n]:0)||s.pat}
 const set=(n,pal)=>{const s=SKINS.find(s=>s.n==n);if(s)s.pal=pal};for(const s of SKINS){if(s.pat=='print')s.pal=[[.96,.96,.98],[.035,.035,.045],[.62,.8,.96]];if(s.pat=='asi')s.pal=[[.95,.95,.96],[1,.42,.03],[.07,.07,.085]];if(s.pat=='beast'&&/^Hyperbeam/.test(s.n))s.pal=[[.05,.62,.62],[.93,.16,.45],[1,.55,.08],[.45,.9,.3]]}set('Deep Ocean',[[.42,.44,.5],[.05,.22,.72],[.32,.14,.5],[.82,.6,.22]]);set('Solar Flare',[[.98,.75,.12],[.96,.3,.36],[.6,.16,.75]]);set('Nebula Drift',[[.12,.04,.3],[.5,.12,.85],[.95,.4,.95],[.2,.35,.95]]);set('Midnight Chrome',[[.72,.74,.78],[.2,.21,.24],[.95,.96,.98]]);set('Blood Moon',[[.1,.02,.03],[.75,.04,.06],[.95,.3,.1]]);set('Koi Current',[[.04,.12,.18],[.05,.65,.72],[.9,.16,.1],[.94,.92,.85]]);set('Cyber Samurai',[[.06,.7,.78],[.75,.1,.65],[.1,.06,.2]]);set('Obsidian Gold',[[.03,.03,.04],[.75,.5,.1],[1,.82,.3]]);set('Karambit Fade',[[.98,.72,.15],[.95,.35,.45],[.65,.2,.85],[.2,.35,.95]]);set('Karambit Doppler',[[.06,.1,.5],[.35,.15,.9],[.12,.4,.98],[.55,.2,.85]]);set('Karambit Crimson',[[.72,.05,.08],[.1,.02,.03],[.9,.15,.15]]);set('Karambit Gamma',[[.03,.35,.25],[.08,.8,.45],[.4,.95,.65]])}
const BASE0=SKINS.length;
// skins with their own gun model. Solid Gold is only in the dev version's inventory, but everybody sees it in a dev player's hands
SKINS.push({n:'Dragon Lore',p:1000,case:1,model:'Dragon Lore',weapon:'AWP',pal:[[.85,.68,.3],[.35,.45,.2],[.6,.25,.1]]},{n:'Printstream',p:1000,case:1,model:'Printstream',weapon:'AK-47',pal:[[.95,.95,.96],[.08,.08,.1],[.6,.8,.95]]},{n:'Solid Gold',p:0,dev:1,model:'Gold AK',weapon:'AK-47',pal:[[.95,.72,.15],[.8,.55,.1],[.5,.3,.12]]});
for(const[k,m]of[['Huntsman Knife',0],['Flip Knife',1],['Bowie Knife',2],['Talon Knife',3]]){const s=k.split(' ')[0];SKINS.push({n:s,p:1000,weapon:'Knife',kb:1,kn:k,case:1,gloss:.9});
 for(const[n,pat,pal]of[['Fade','grad',[[.98,.72,.15],[.95,.35,.45],[.65,.2,.85],[.2,.35,.95]]],['Doppler','smoke',[[.06,.1,.5],[.35,.15,.9],[.12,.4,.98],[.55,.2,.85]]],['Tiger','tiger',[[.95,.68,.14],[.2,.1,.03],[1,.8,.35]]],['Crimson Web','web',[[.72,.05,.08],[.1,.02,.03],[.9,.15,.15]]],['Gamma','smoke',[[.03,.35,.25],[.08,.8,.45],[.4,.95,.65]]],['Marble','grad',[[.85,.1,.12],[.95,.75,.15],[.15,.3,.9],[.8,.12,.15],[.1,.2,.75]]]])SKINS.push({n:s+' '+n,p:1000,weapon:'Knife',kb:1,kn:k,case:1,pat,pal,gloss:.95})}
for(const[n,pat,pal,gloss]of[['Printline','print',[[.96,.96,.98],[.035,.035,.045],[.62,.8,.96]],.95],['Orbital','asi',[[.95,.95,.96],[1,.42,.03],[.07,.07,.085]],.9],['Redline','line',[[.85,.05,.08],[.08,.08,.1],[.95,.95,.95]],.85],['Frostbite','vulcan',[[.75,.92,1],[.25,.55,.85],[.95,.98,1]],.95],['Hyperbeam','beast',[[.05,.62,.62],[.93,.16,.45],[1,.55,.08],[.45,.9,.3]],.9]])SKINS.push({n:n+' Tec-9',p:500,weapon:'Tec-9',pat,pal,gloss});
// Solid Gold on every gun: only in the dev version's inventory. Everybody sees it in a dev player's hands, and a dropped gold gun can be picked up and used until you die or drop it, like in CS2
for(const w of['Glock','USP','Deagle','Revolver','Tec-9','Zeus x27','MP5','P90','MAC-10','Shotgun','M4','SG 556','G3A3','Scout','AWP','Auto Sniper','LMG'])SKINS.push({n:'Solid Gold '+w,p:0,dev:1,weapon:w,pat:'grad',pal:[[1,.86,.38],[.86,.62,.14],[.58,.38,.08],[.97,.8,.32]],gloss:1.15});
for(const[n,pat,pal,gloss]of[['Printline','print',[[.96,.96,.98],[.035,.035,.045],[.62,.8,.96]],.95],['Orbital','asi',[[.95,.95,.96],[1,.42,.03],[.07,.07,.085]],.9],['Redline','line',[[.85,.05,.08],[.08,.08,.1],[.95,.95,.95]],.85],['Frostbite','vulcan',[[.75,.92,1],[.25,.55,.85],[.95,.98,1]],.95]])SKINS.push({n:n+' Galil',p:700,weapon:'Galil',pat,pal,gloss});
SKINS.push({n:'Solid Gold Galil',p:0,dev:1,weapon:'Galil',pat:'grad',pal:[[1,.86,.38],[.86,.62,.14],[.58,.38,.08],[.97,.8,.32]],gloss:1.15});
// Hyperbeam was taken out. Its places in the list stay, because saved skins are kept by number
for(const s of SKINS)if(/^Hyperbeam /.test(s.n))s.del=1;
const SKIN_BASE=SKINS.length;
const CUSTOM=(()=>{try{return JSON.parse(localStorage.getItem('hs_custom')||'[]')}catch(e){return[]}})();
for(const c of CUSTOM)SKINS.push(Object.assign({p:0,cus:1,gloss:.8},c));
const cusColor=(c,n,sk,q)=>{const lum=c[0]*.3+c[1]*.59+c[2]*.11;if(lum<.12)return c;const cols=sk.cols,L=cols.length,m=.8+lum*.45;let col;
 if(sk.mode=='prism'){const t=((performance.now()/500+n*.37)%L+L)%L,i=t|0,f=t-i,A=cols[i],B=cols[(i+1)%L];col=[A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f,A[2]+(B[2]-A[2])*f]}
 else col=sk.mode=='img'?cols[0]:cols[n%L];return[col[0]*m,col[1]*m,col[2]*m]};
const DG={},DGR={};
function decalGrid(i,gw,gh){const key=i+'_'+gw+'_'+gh;if(DG[key])return DG[key];const[a,b]=gunBounds(i),cw=(b[2]-a[2])/gw,ch=(b[1]-a[1])/gh,X=new Array(gw*gh).fill(null);
 for(const[m,q,sz]of GUNS[i].parts){const s0=m[0],cnt=m[1];for(let j=0;j+2<cnt;j+=3){const ps=[0,1,2].map(t=>{const o=(s0+j+t)*6;return[V[o]*sz[0]+q[0],V[o+1]*sz[1]+q[1],V[o+2]*sz[2]+q[2],V[o+3]]});
  const zs=ps.map(p=>p[2]),ys=ps.map(p=>p[1]),x=Math.min(ps[0][0],ps[1][0],ps[2][0]);
  const c0=Math.max(0,Math.floor((b[2]-Math.max(...zs))/cw)),c1=Math.min(gw-1,Math.floor((b[2]-Math.min(...zs))/cw)),r0=Math.max(0,Math.floor((b[1]-Math.max(...ys))/ch)),r1=Math.min(gh-1,Math.floor((b[1]-Math.min(...ys))/ch));
  const A=ps[0],B=ps[1],C=ps[2],den=(B[1]-C[1])*(A[2]-C[2])+(C[2]-B[2])*(A[1]-C[1]);
  const mark=(ry,cx)=>{const id=ry*gw+cx;if(X[id]===null||x<X[id])X[id]=x};
  mark(Math.max(0,Math.min(gh-1,Math.floor((b[1]-(A[1]+B[1]+C[1])/3)/ch))),Math.max(0,Math.min(gw-1,Math.floor((b[2]-(A[2]+B[2]+C[2])/3)/cw))));
  if(Math.abs(den)>1e-9)for(let ry=r0;ry<=r1;ry++)for(let cx=c0;cx<=c1;cx++){const pz=b[2]-(cx+.5)*cw,py=b[1]-(ry+.5)*ch,l1=((B[1]-C[1])*(pz-C[2])+(C[2]-B[2])*(py-C[1]))/den,l2=((C[1]-A[1])*(pz-C[2])+(A[2]-C[2])*(py-C[1]))/den,l3=1-l1-l2;if(l1>=-.02&&l2>=-.02&&l3>=-.02)mark(ry,cx)}}}
 const xs=X.filter(v=>v!==null).sort((u,v)=>u-v),cap=xs.length?xs[Math.floor(xs.length*.4)]:0;for(let t=0;t<X.length;t++)if(X[t]!==null&&X[t]<cap)X[t]=cap;
 return DG[key]={a,b,cw,ch,X,gw,gh}}

window.STK={};try{window.STK=JSON.parse(localStorage.getItem('hs_stk')||'{}');if(STK.Uzi){/* the gun's old name */if(!STK['MAC-10'])STK['MAC-10']=STK.Uzi;delete STK.Uzi}}catch(e){}
// stickers are a picture plus place, size, turn and crop; older ones were a tiny pixel grid
window.hsStkNew=(d,n,src,o)=>{if(!src){const a=document.createElement('canvas');a.width=a.height=n;const x=a.getContext('2d'),im=x.createImageData(n,n);im.data.set(d);x.putImageData(im,0,0);const b=document.createElement('canvas');b.width=b.height=n*16;const y=b.getContext('2d');y.imageSmoothingEnabled=false;y.drawImage(a,0,0,n*16,n*16);src=b.toDataURL()}return Object.assign({src,u:.5,v:.55,w:.12,h:.12,rot:0,flip:false,crop:[0,0,1,1],side:'L'},o)};
for(const k in STK)try{STK[k]=STK[k].map(s=>s.w?s:hsStkNew(s.d,s.n||12,s.src,{u:s.u,v:s.v,w:(s.n||12)*(.0035+s.s*.0032),h:(s.n||12)*(.0035+s.s*.0032)}))}catch(e){STK[k]=[]}
function drawStickers(){return;const L=[];const g=decalGrid(i,48,16),a=g.a,b=g.b;
 for(const st of L){const px=.0035+st.s*.0032,zc=a[2]+st.u*(b[2]-a[2]),yc=a[1]+st.v*(b[1]-a[1]),n=st.n||12;
  for(let iy=0;iy<n;iy++)for(let ix=0;ix<n;ix++){const j=(iy*n+ix)*4;if(st.d[j+3]<40)continue;const z=zc+(ix-n/2+.5)*px,y=yc+(n/2-.5-iy)*px,cx=Math.max(0,Math.min(47,Math.floor((b[2]-z)/g.cw))),ry=Math.max(0,Math.min(15,Math.floor((b[1]-y)/g.ch))),x=g.X[ry*48+cx];if(x===null)continue;
   part(o,r,[at[0]+(x-.0002)*k,at[1]+y*k,at[2]+z*k],[.003*k,px*k,px*k],[st.d[j]/255,st.d[j+1]/255,st.d[j+2]/255],0,CUBE,0,.5)}}}
function drawDecal(i,sk,o,r,at,k){drawDecalL(i,sk,o,r,at,k);drawDecalR(i,sk,o,r,at,k)}
function drawDecalL(i,sk,o,r,at,k){if(sk.pat&&!sk.img)genPat(sk);const gw=sk.gw||20,gh=sk.gh||8,g=decalGrid(i,gw,gh);if(!sk.img)return;
 for(let ry=0;ry<gh;ry++)for(let cx=0;cx<gw;cx++){const x=g.X[ry*gw+cx];if(x===null)continue;const j=(ry*gw+(gw-1-cx))*3;
  part(o,r,[at[0]+(x-.0002)*k,at[1]+(g.b[1]-(ry+.5)*g.ch)*k,at[2]+(g.b[2]-(cx+.5)*g.cw)*k],[.0012*k,g.ch*k*.94,g.cw*k*.94],[sk.img[j]/255,sk.img[j+1]/255,sk.img[j+2]/255],0,CUBE,0,.5)}}
function decalGridR(i,gw,gh){const key=i+'_'+gw+'_'+gh;if(DGR[key])return DGR[key];const[a,b]=gunBounds(i),cw=(b[2]-a[2])/gw,ch=(b[1]-a[1])/gh,X=new Array(gw*gh).fill(null);
 for(const[m,q,sz]of GUNS[i].parts){const s0=m[0],cnt=m[1];for(let j=0;j+2<cnt;j+=3){const ps=[0,1,2].map(t=>{const o=(s0+j+t)*6;return[V[o]*sz[0]+q[0],V[o+1]*sz[1]+q[1],V[o+2]*sz[2]+q[2],V[o+3]]});
  const zs=ps.map(p=>p[2]),ys=ps.map(p=>p[1]),x=Math.max(ps[0][0],ps[1][0],ps[2][0]);
  const c0=Math.max(0,Math.floor((b[2]-Math.max(...zs))/cw)),c1=Math.min(gw-1,Math.floor((b[2]-Math.min(...zs))/cw)),r0=Math.max(0,Math.floor((b[1]-Math.max(...ys))/ch)),r1=Math.min(gh-1,Math.floor((b[1]-Math.min(...ys))/ch));
  const A=ps[0],B=ps[1],C=ps[2],den=(B[1]-C[1])*(A[2]-C[2])+(C[2]-B[2])*(A[1]-C[1]);
  const mark=(ry,cx)=>{const id=ry*gw+cx;if(X[id]===null||x>X[id])X[id]=x};
  mark(Math.max(0,Math.min(gh-1,Math.floor((b[1]-(A[1]+B[1]+C[1])/3)/ch))),Math.max(0,Math.min(gw-1,Math.floor((b[2]-(A[2]+B[2]+C[2])/3)/cw))));
  if(Math.abs(den)>1e-9)for(let ry=r0;ry<=r1;ry++)for(let cx=c0;cx<=c1;cx++){const pz=b[2]-(cx+.5)*cw,py=b[1]-(ry+.5)*ch,l1=((B[1]-C[1])*(pz-C[2])+(C[2]-B[2])*(py-C[1]))/den,l2=((C[1]-A[1])*(pz-C[2])+(A[2]-C[2])*(py-C[1]))/den,l3=1-l1-l2;if(l1>=-.02&&l2>=-.02&&l3>=-.02)mark(ry,cx)}}}
 const xs=X.filter(v=>v!==null).sort((u,v)=>u-v),cap=xs.length?xs[Math.floor(xs.length*.6)]:0;for(let t=0;t<X.length;t++)if(X[t]!==null&&X[t]>cap)X[t]=cap;
 return DGR[key]={a,b,cw,ch,X,gw,gh}}
const HSTC=new WeakMap();
function hsTexOf(arr,gw,gh){let t=HSTC.get(arr);if(t)return t;t=gl.createTexture();gl.bindTexture(3553,t);gl.pixelStorei(3317,1);gl.texImage2D(3553,0,6407,gw,gh,0,6407,5121,new Uint8Array(arr));gl.texParameteri(3553,10240,9729);gl.texParameteri(3553,10241,9729);gl.texParameteri(3553,10242,33071);gl.texParameteri(3553,10243,33071);HSTC.set(arr,t);return t}
function hsSkinTex(i,sk,at,k){try{if(!sk||sk.kb||!((sk.cus&&sk.mode==='img')||sk.pat))return false;if(sk.pat&&!sk.img)genPat(sk);if(!sk.img)return false;const gw=sk.gw||48,gh=sk.gh||16,tl=hsTexOf(sk.img,gw,gh),tr=sk.imgR?hsTexOf(sk.imgR,gw,gh):tl;const[a,b]=gunBounds(i);
 gl.activeTexture(33985);gl.bindTexture(3553,tl);gl.activeTexture(33986);gl.bindTexture(3553,tr);gl.activeTexture(33984);
 gl.uniform1i(U.skL,1);gl.uniform1i(U.skR,2);gl.uniform4f(U.skB,a[2],b[2],a[1],b[1]);gl.uniform4f(U.skA,at[0],at[1],at[2],k);return true}catch(e){return false}}

function hsH(x,y,z){let h=(x*374761393+y*668265263+z*2147483647)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296}
function hsN(x,y,z){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),a=hsH(xi,yi,z),b=hsH(xi+1,yi,z),c=hsH(xi,yi+1,z),d=hsH(xi+1,yi+1,z);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function genPat(sk){const gw=48,gh=16,P=sk.pal||[[.5,.5,.5]],L=P.length,out=[],sd=Array.from(sk.n).reduce((a,c)=>a+c.charCodeAt(0),0)%97,mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],pick=t=>P[Math.max(0,Math.min(L-1,Math.floor(t*L)))];
 for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){let c,u=x/gw,v=y/gh;const t=sk.pat;
  if(t==='camo'){const n=hsN(x*.17,y*.3,sd)*.65+hsN(x*.4,y*.7,sd+3)*.35;c=pick(n*1.2)}
  else if(t==='fade'){const g=Math.max(0,Math.min(.999,u+(v-.5)*.35)),f=g*(L-1),i=Math.floor(f);c=mix(P[i],P[Math.min(L-1,i+1)],f-i);if(hsH(x,y,sd)>.965)c=[1,1,1]}
  else if(t==='stripe'){const b=Math.floor((x+y*1.6)/4);c=P[((b%L)+L)%L]}
  else if(t==='web'){const a=hsN(x*.25,y*.5,sd),b2=Math.abs(a-.5);c=b2<.045?P[L-1]:b2<.09?P[0]:mix(P[1%L],P[0],hsN(x*.1,y*.2,sd+1)*.8)}
  else if(t==='wave'){const w=Math.sin(u*14+Math.sin(v*5+sd)*1.4+v*3);c=w>.55?P[2%L]:w>-.1?P[1%L]:P[0]}
  else if(t==='flame'){const n=hsN(x*.3,y*.5,sd)+(1-v)*.5-.1,k=Math.max(0,Math.min(.999,(v+n*.8-.2)));c=pick(1-k)}
  else if(t==='hex'){const r=y%4,off=(Math.floor(y/4)%2)*3,e=(x+off)%6;c=(r===0||e===0)?P[L-1]:mix(P[0],P[1%L],hsN(x*.2,y*.4,sd)*.9)}
  else if(t==='dots'){const gx=x%6-2.5,gy=y%5-2,d=Math.hypot(gx,gy*1.1),cell=hsH(Math.floor(x/6),Math.floor(y/5),sd);c=d<1.6&&cell>.35?P[1+Math.floor(cell*5)%Math.max(1,L-1)]:P[0]}
  else if(t==='grid'){c=(x%5===0||y%4===0)?P[L-1]:mix(P[0],P[1%L],.4+hsN(x*.3,y*.6,sd)*.4)}
  else c=pick(hsN(x*.2,y*.4,sd));
  out.push(Math.round(c[0]*255),Math.round(c[1]*255),Math.round(c[2]*255))}
 sk.img=out;sk.gw=gw;sk.gh=gh}

function drawDecalR(i,sk,o,r,at,k){const src=sk.imgR||sk.img;if(!src)return;const gw=sk.gw||20,gh=sk.gh||8,g=decalGridR(i,gw,gh);
 for(let ry=0;ry<gh;ry++)for(let cx=0;cx<gw;cx++){const x=g.X[ry*gw+cx];if(x===null)continue;const j=(ry*gw+cx)*3;
  part(o,r,[at[0]+(x+.0002)*k,at[1]+(g.b[1]-(ry+.5)*g.ch)*k,at[2]+(g.b[2]-(cx+.5)*g.cw)*k],[.0012*k,g.ch*k*.94,g.cw*k*.94],[src[j]/255,src[j+1]/255,src[j+2]/255],0,CUBE,0,.5)}}
function skinColor(c,n,sk,q){if(sk.cus)return cusColor(c,n,sk,q);if(sk.model)return c;const lum=c[0]*.3+c[1]*.59+c[2]*.11;if(lum<.12&&!sk.rwb)return c;
 const RWB=[[.9,.05,.08],[.96,.96,.96],[.06,.06,.06]],col=sk.rwb?(()=>{const t=((performance.now()/450+n*.37)%3+3)%3,i=t|0,f=t-i,A=RWB[i],B2=RWB[(i+1)%3];return[A[0]+(B2[0]-A[0])*f,A[1]+(B2[1]-A[1])*f,A[2]+(B2[2]-A[2])*f]})():sk.anim?hsl((performance.now()/18+n*37)%360):sk.pal[(n*7+((c[0]*13)|0))%sk.pal.length],m=sk.rwb?1:.78+lum*.5;return[col[0]*m,col[1]*m,col[2]*m]}
let wallet=window.HS_DEV_BUILD?Infinity:(()=>{const v=+(LSget('hs_wallet')||0);if(!isFinite(v)){['hs_wallet','hs_owned2','hs_skins2','hs_char_owned','hs_char'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});return 0}return Math.max(0,v)})(),ownedSk=[0],eqMap={},skSel=widx('AK-47');
try{ownedSk=JSON.parse(LSget('hs_owned2')||'[0]')}catch(e){}try{eqMap=JSON.parse(LSget('hs_skins2')||'{}')}catch(e){}if(!ownedSk.includes(0))ownedSk.push(0);
// when built-in skins are added in front of the self-made ones, move the saved numbers along
{const was=+LSget('hs_skb')||BASE0;if(was!=SKIN_BASE){const up=k=>k>=was?k+SKIN_BASE-was:k;ownedSk=ownedSk.map(up);for(const k in eqMap)eqMap[k]=up(eqMap[k]);LSset('hs_owned2',JSON.stringify(ownedSk));LSset('hs_skins2',JSON.stringify(eqMap))}LSset('hs_skb',SKIN_BASE)}
// owners of a taken-out skin get what it cost back, and the gun goes back to its plain look
{let back=0;const keep=ownedSk.filter(i=>{const s=SKINS[i];if(s&&s.del&&!s.cus){back+=s.p|0;return false}return true});if(keep.length!==ownedSk.length){ownedSk=keep;LSset('hs_owned2',JSON.stringify(ownedSk));if(isFinite(wallet)){wallet+=back;LSset('hs_wallet',wallet)}}let ch=0;for(const k in eqMap){const s=SKINS[eqMap[k]];if(s&&s.del&&!s.cus){delete eqMap[k];ch=1}}if(ch)LSset('hs_skins2',JSON.stringify(eqMap))}
let charOwned=[0],charPreviewSelection=0;
try{charOwned=JSON.parse(LSget('hs_char_owned')||'[0]')}catch(e){}
if(!Array.isArray(charOwned)||!charOwned.includes(0))charOwned=[0];
// the four old looks (1-4) were removed: give their price back once, number 1 is a new look now
if(!LSget('hs_char_v2')){LSset('hs_char_v2',1);const old=charOwned.filter(k=>k>0&&k<5);if(old.length){wallet+=3000*old.length;LSset('hs_wallet',wallet);charOwned=charOwned.filter(k=>!old.includes(k));LSset('hs_char_owned',JSON.stringify(charOwned));if(old.includes(+LSget('hs_char')))LSset('hs_char',0)}}
const CHAR_NAMES=['Field Standard','Classic Ops',null,null,null,'Sayori','Natsuki','Yuri','Monika'],CHAR_PRICE=3000;
charPreviewSelection=+(LSget('hs_char')||0);if(!charOwned.includes(charPreviewSelection))charPreviewSelection=0;me.skin=charPreviewSelection;
const heldSk={};// skin that came with a gun picked up from the ground
const curSkin=()=>{if(me.w in heldSk)return heldSk[me.w];const k=eqMap[me.w],s=SKINS[k];return k>0&&ownedSk.includes(k)&&(!s.weapon||s.weapon==W[me.w][0])?s:null};
const saveAll=()=>{LSset('hs_wallet',wallet);LSset('hs_owned2',JSON.stringify(ownedSk));LSset('hs_skins2',JSON.stringify(eqMap))};
// ---------- CS2-style buy menu ----------
const SHOPN=[['Pistols',['Glock','USP','Tec-9','Deagle','Revolver']],['Mid-Tier',['MP5','P90','MAC-10','Shotgun']],['Rifles',['AK-47','M4','SG 556','G3A3','Scout','AWP','Auto Sniper']],['Heavy',['LMG']]];
const SHOP=[['Equipment',[['vest','Kevlar Vest',650],['helm','Kevlar + Helmet',1000],['kit','Defuse Kit',400]]],
 ...SHOPN.map(([t,l])=>[t,l.map(n=>[widx(n),n,PRICE[widx(n)]])]),
 ['Grenades',[['fl','Flashbang',200],['he','HE Grenade',300],['mo','Molotov',400]]]];
let buyCol=-1,buyKeyStr='';
buy=function(id){const fail=()=>snd(120,.15,.2,'square');
 if(me.dead)return fail();if(match&&!dm&&phase=='live'&&clock<95){say('Buy time is over');return fail()}
 const w=typeof id=='number',cost=w?PRICE[id]:{vest:650,helm:1000,kit:400,fl:200,he:300,mo:400,sm:300,de:50}[id];
 if(w){if(own.has(id))return pick(id);if(money<cost)return fail();own.add(id);money-=cost;ammo[id]=W[id][3];pick(id)}
 else if(id=='vest'){if(armor>=100||money<cost)return fail();armor=100;money-=cost}
 else if(id=='helm'){if((armor>=100&&helmet)||money<cost)return fail();armor=100;helmet=true;money-=cost}
 else if(id=='kit'){if(hasKit||money<cost)return fail();hasKit=true;money-=cost}
 else if(id=='fl'){if(flashes>=2||money<cost)return fail();flashes++;money-=cost}
 else if(id=='he'){if(nades>=1||money<cost)return fail();nades++;money-=cost}
 else if(id=='mo'){if(molos>=1||money<cost)return fail();molos++;money-=cost}
 hsFx('gear',1,{wet:.02})};
buyKey=function(code){const m=/^Digit(\d)$/.exec(code);if(!m)return;const n=+m[1];
 if(buyCol<0){if(n>=1&&n<=SHOP.length)buyCol=n-1;return}
 const it=shopF(SHOP[buyCol][1])[n-1];if(it)buy(it[0]);buyCol=-1};
function shopF(items){if(typeof TEAMW=='undefined'||dm)return items;return items.filter(it=>{if(typeof it[0]!='number')return true;const n=W[it[0]][0];for(const t of['T','CT'])if(TEAMW[t].includes(n)&&me.team!==t)return false;return true})}
// flat signs for the things that are not guns
const EQS={vest:'<svg viewBox="0 0 32 32"><path d="M8 3h5c0 2.500 1.200 4 3 4s3-1.500 3-4h5v8c0 2 1 3 3 4v13H5V15c2-1 3-2 3-4z"/></svg>',helm:'<svg viewBox="0 0 32 32"><path d="M3.500 20C3.500 10 9 4.500 16.500 4.500S29 10 29 19v3h-8l-2-3.500h-7L9.500 25H5z"/></svg>',kit:()=>kIcon('def')};
const eqSign=id=>{const q=EQS[id];return q?typeof q=='function'?q():q:hudNade(id)};
// who of your team has it already
const mateHas=(p,id)=>typeof id=='number'?p.gun===id||V4.mainOf&&V4.mainOf(p)===id:id=='vest'?p.ar>0:id=='helm'?!!p.helm:id=='kit'?false:(p.util&&p.util[id]|0)>0;
const TIPS={vest:['Stops part of every bullet','The number is what is left of it'],helm:['Vest and helmet','A headshot from a weak gun will not kill you'],kit:['Defuse in 5 seconds instead of 10'],fl:['Blinds and deafens','Throw it before you go in'],he:['Hurts everybody close by','Best against people who lost health'],mo:['Burns for 7 seconds','Gets people out of a corner'],sm:['Blocks the view','Bullets and explosions tear holes in it'],de:['Sounds like your gun','Draws them to the wrong place']};
// how hard a gun is to master, and where its bullets go when you hold the trigger (L_v4.js)
const hardN=id=>HARD[W[id]&&W[id][0]]||0,hardStars=n=>n?`<span class="hs" title="${HARDT[n]}">${[1,2,3,4].map(i=>`<i${i<=n?' class="on"':''}></i>`).join('')}</span>`:'';
const sprayPic=id=>{const n=W[id][0],f=THROW[n],L=SPR[n]?Array.from({length:Math.min(W[id][3],30)},(_,k)=>{const q=sprayAt(n,k);return[-q[0]*57.3,q[1]*57.3]}):f?[[0,0],...f]:null;if(!L)return'';const w=150,h=96,k=Math.min((h-14)/Math.max(8,...L.map(q=>q[1])),(w-16)/2/Math.max(3,...L.map(q=>Math.abs(q[0])))),P=L.map(q=>[(w/2+q[0]*k).toFixed(1),(h-7-q[1]*k).toFixed(1)]);
 return`<svg class="sp" viewBox="0 0 ${w} ${h}">${f?P.slice(1).map(q=>`<path d="M${P[0]}L${q}"/>`).join(''):`<path d="M${P.join('L')}"/>`}${P.map((q,i)=>`<circle cx="${q[0]}" cy="${q[1]}" r="${i?2.300:3}" fill="hsl(${52-i/P.length*52},95%,62%)"/>`).join('')}</svg>`};
function buyTip(id){const e=$('buy').querySelector('.tip');if(!e)return;if(id==null){e.className='tip';return}const w=typeof id=='number',b=(n,v,t)=>`<p><span>${n}</span><u><i style="width:${Math.round(Math.max(.04,Math.min(1,v))*100)}%"></i></u><em>${t}</em></p>`;
 const n=w?W[id][0]:(SHOP.flatMap(c=>c[1]).find(q=>q[0]===id)||[0,''])[1];e.innerHTML=`<b>${n}</b>`+(w?(hardN(id)?`<div class="hd2">${hardStars(hardN(id))}<em>${HARDT[hardN(id)]}</em></div>${sprayPic(id)}<small class="spn">${THROW[n]?'Kick of every shot':'Where the bullets go if you hold it'}</small>`:'')+b('Damage',W[id][1]/115,Math.round(W[id][1]))+b('Fire rate',60/W[id][2]/900,Math.round(60/W[id][2])+' rpm')+b('Magazine',W[id][3]/100,W[id][3]+' / '+wx(id)[8])+b('Kill reward',wx(id)[9]/900,'$'+wx(id)[9]):(TIPS[id]||[]).map(t=>`<small>${t}</small>`).join(''));e.className='tip on'}
// the signs get cut out one by one the first time: put each in as it is ready, without drawing the list again
function buySigns(){if(buySigns.n===hudIconN())return;buySigns.n=hudIconN();$('buy').querySelectorAll('.sg').forEach(e=>{const u='url('+hudIcon(+e.dataset.i)+')';if(e.dataset.u!=u){e.dataset.u=u;e.style.webkitMaskImage=e.style.maskImage=u}})}
let buyBody='',buyHov=null;
// you, with your own gun, next to the list
function buyBodyPic(){const L=[...own].filter(i=>i&&slotOf(i)<2).sort((a,b)=>slotOf(a)-slotOf(b)),g=L[0]||1,k=[me.skin|0,me.team,g,eqMap[g]||0].join();if(k==buyBody)return;buyBody=k;const im=$('buybody'),i=eqMap[g],q=SKINS[i],sk=i>0&&ownedSk.includes(i)&&(!q.weapon||q.weapon==W[g][0])?q:null;HS3.before(()=>{try{im.src=HS3.bodyPic(me.skin|0,me.team,620,1000,W[g][0],sk,V4.bounds(g),window.hsAtt?hsAtt(g):0).toDataURL()}catch(e){console.log('body',e.message)}})}
function buyRender(){const bt=phase=='freeze'?clock+20:Math.max(0,clock-95),free=dm||!match,sec=Math.ceil(bt),mt=Object.values(others).filter(p=>p.team==me.team&&!dm&&match);
 const key=[me.team,buyCol,money,[...own].join('.'),Math.ceil(armor),helmet,hasKit,nades,flashes,molos,smk,dec,free||bt>0,me.w].join()+mt.map(p=>[p.gun,p.mg,p.ar>0,p.helm,p.util?Object.values(p.util).join('.'):''].join()).join('|');
 const time=()=>free?'Buy Anytime':bt>0?'Buy Time Remaining <b>'+String(sec/60|0).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')+'</b>':'Buy time is over',tm=$('buy').querySelector('.bt');buyBodyPic();
 if(key==buyKeyStr&&tm){buySigns();const t=time();if(tm.dataset.t!=t){tm.dataset.t=t;tm.innerHTML=t}return}buyKeyStr=key;
 const sc=[...$('buy').querySelectorAll('.list')].map(q=>q.scrollTop),next=free||money===Infinity?'':'Next Round Minimum: $'+Math.min(16000,money+1400+500*Math.min(4,lossN)).toLocaleString('en-US');
 $('buy').innerHTML=`<div class="hd"><span class="bm">$${money===Infinity?'∞':money}</span><span class="bt"></span><span class="nx">${next}</span></div><div class="cols">`+SHOP.map(([title,items],c)=>`<div class="col${c==buyCol?' sel':''}"><h4><i>${c+1}</i>${title}</h4><div class="list">`+shopF(items).map(([id,nm,price],k)=>{
  const w=typeof id=='number',cnt=id=='fl'?flashes:id=='he'?nades:id=='mo'?molos:id=='sm'?smk:id=='de'?dec:0,max=id=='fl'?2:1,gr=['fl','he','mo','sm','de'].includes(id),
   owned=w?own.has(id):id=='vest'?armor>=100:id=='helm'?armor>=100&&helmet:id=='kit'?hasKit:cnt>0,full=gr?cnt>=max:owned,ok=!full&&money>=price&&(free||bt>0),cls='it'+(owned?' own':'')+(ok?' ok':'')+(w&&me.w==id?' cur':''),dots=mt.filter(p=>mateHas(p,id)).map(p=>`<i style="background:${pcOf(p)}"></i>`).join('');
  return`<div class="${cls}"><span class="k">${k+1}</span><span class="n">${nm}</span>${w?hardStars(hardN(id)):''}${w?`<em class="sg" data-i="${id}"></em>`:`<em class="eq">${eqSign(id)}</em>`}${max>1&&cnt?`<span class="c">${cnt}/${max}</span>`:''}${dots?`<span class="dots">${dots}</span>`:''}<span class="p">$${price}</span></div>`}).join('')+'</div></div>').join('')+`</div><div class="tip"></div><div class="ft"><span class="lg">${hardStars(1)} EASY&nbsp;&nbsp; ${hardStars(4)} HARD TO MASTER</span><span>[1-6] CATEGORY, THEN THE ITEM</span><span>[B] BACK</span></div>`;
 const t=time(),n=$('buy').querySelector('.bt');n.dataset.t=t;n.innerHTML=t;$('buy').querySelectorAll('.list').forEach((q,i)=>{q.scrollTop=sc[i]||0});if(buyHov!=null)buyTip(buyHov);if(buyCol>=0&&buyCol!=buyRender.c)$('buy').querySelectorAll('.list')[buyCol].scrollIntoView({block:'nearest',inline:'nearest'});buyRender.c=buyCol;buySigns.n=-1;buySigns()}
{const im=document.createElement('img');im.id='buybody';im.alt='';const bg=document.createElement('div');bg.id='buybg';document.body.insertBefore(bg,$('menu'));document.body.insertBefore(im,$('menu'));
 $('buy').addEventListener('mouseover',e=>{const it=e.target.closest&&e.target.closest('.it');let id=null;if(it){const L=it.parentNode,c=[...$('buy').querySelectorAll('.list')].indexOf(L),q=shopF(SHOP[c][1])[[...L.children].indexOf(it)];id=q?q[0]:null}if(id!==buyHov){buyHov=id;buyTip(id)}})}
// ---------- build icons now ----------
for(let i=0;i<W.length;i++)ICON[i]=tint(renderGun(i,null));
for(const k of['vest','helm','kit','fl','he','mo'])EQI[k]=eqIcon(k);
const CHARP={};
function charThumb(i,team){const key=i+'_'+team;return CHARP[key]||(CHARP[key]=HS3.charIcon(i,team).toDataURL())}
function renderCharacterSkins(){const wrap=$('charSkins');if(!wrap)return;const team=me.team=='T'?'T':'CT',i=Math.max(0,Math.min(CHAR_NAMES.length-1,charPreviewSelection));
 $('charPreviewImg').src=charThumb(i,team);$('charPreviewName').textContent=CHAR_NAMES[i];$('charPreviewCost').textContent=i==0?'FREE STARTER LOOK':charOwned.includes(i)?(me.skin==i?'EQUIPPED':'OWNED · $3,000'):'$3,000';wrap.innerHTML='';
 CHAR_NAMES.forEach((n,k)=>{if(!n)return;const own=charOwned.includes(k),eq=me.skin==k,card=document.createElement('div');card.className='charcard'+(k==i?' sel':'');const img=document.createElement('img');img.src=charThumb(k,team);img.alt=n+' preview';const title=document.createElement('b');title.textContent=n;const prev=document.createElement('button');prev.textContent='PREVIEW';prev.onclick=()=>{charPreviewSelection=k;renderCharacterSkins()};const action=document.createElement('button');action.textContent=eq?'EQUIPPED':own?'EQUIP':k==0?'FREE':'BUY $3,000';action.onclick=()=>{charPreviewSelection=k;if(charOwned.includes(k)){me.skin=k;LSset('hs_char',k);renderSkins();return}if(k==0){charOwned.push(0);me.skin=0;LSset('hs_char',0);renderSkins();return}if(wallet<CHAR_PRICE){action.classList.add('no');setTimeout(()=>action.classList.remove('no'),350);return}wallet-=CHAR_PRICE;charOwned.push(k);me.skin=k;LSset('hs_char_owned',JSON.stringify(charOwned));LSset('hs_char',k);saveAll();updWal();renderSkins()};card.append(img,title,prev,action);wrap.appendChild(card)})}
const SKP={},skQ=[],BLANK='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
// <img> attributes for a skin picture: right away when it is ready, otherwise it fills in a moment later
window.skImg=(g,k)=>{const key=g+'_'+k;if(SKP[key])return`src="${SKP[key]}"`;if(!skQ.includes(key)){skQ.push(key);if(skQ.length==1)HS3.before(skStep)}return`src="${BLANK}" data-sk="${key}"`};
// not while you play: every picture has to be fetched back from the graphics card, and that costs a frame
const skStep=()=>{if(started&&$('menu').style.display=='none'){setTimeout(()=>HS3.before(skStep),500);return}const t=performance.now();while(skQ.length&&performance.now()-t<7){/* the case that is being opened goes first */const w=document.querySelector('#csStrip img[data-sk]'),key=skQ.splice(Math.max(0,w?skQ.indexOf(w.dataset.sk):0),1)[0],[g,k]=key.split('_');let u=BLANK;try{u=skPrev(+g,+k)}catch(e){}document.querySelectorAll(`img[data-sk="${key}"]`).forEach(i=>{i.src=u;i.removeAttribute('data-sk')})}if(skQ.length)HS3.before(skStep)};
const skPrev=(g,k)=>{const key=g+'_'+k;if(!SKP[key]){SKP[key]=renderGun(g,k?SKINS[k]:null).toDataURL();gl.viewport(0,0,cv.width,cv.height);gl.uniform1f(U.view,0)}return SKP[key]};
gl.viewport(0,0,cv.width,cv.height);gl.uniform1f(U.view,0);

// ---------- matches pay out and return you to the lobby ----------
function finishMatch(){let won,earn;const all=everyone().sort((a,b)=>b.k-a.k);
 const kd=me.k/Math.max(1,me.k+me.d);const pay=p=>Math.round((1000+2000*Math.max(0,Math.min(1,p)))/10)*10;
 if(dm){won=all[0]==me;earn=pay((won?.4:0)+.35*Math.min(1,me.k/dmLimit)+.25*kd)}
 else{const mine=wins[me.team]||0,theirs=wins[me.team=='T'?'CT':'T']||0;won=mine>theirs;earn=pay((won?.4:0)+.3*Math.min(1,me.k/15)+.15*Math.min(1,mine/winsNeed)+.15*kd)}
 const kills=me.k,deaths=me.d;wallet+=earn;saveAll();
 started=false;match=false;phase='';fastFwd=false;scope=false;mouse=false;buying=false;
 for(const k in others)delete others[k];rags.length=0;drops.length=0;fires.length=0;flying.length=0;rockets.length=0;
 try{document.exitPointerLock&&document.exitPointerLock()}catch(e){}
 $('menu').style.display='flex';$('banner').textContent='';$('resume').style.display='none';
 $('result').style.display='block';$('result').innerHTML=`<b>${won?'VICTORY':'MATCH COMPLETE'}</b><span>${kills} kills · ${deaths} deaths</span><em>+$${earn}</em><button id="toSkins">SPEND IT IN SKINS</button>`;
 $('toSkins').onclick=()=>document.querySelector('.tab[data-t=skins]').click();updWal();renderSkins();document.querySelector('.tab[data-t=play]').click();if(window.hsAfterMatch)hsAfterMatch()}
function updWal(){$('wal').textContent=window.HS_DEV_BUILD?'$∞':'$'+wallet;const s=$('skwal');if(s)s.textContent='Wallet: '+(window.HS_DEV_BUILD?'$∞':'$'+wallet)}
function renderSkins(){renderCharacterSkins();const el=$('skins');if(!el)return;
 const gs=$('skgun');if(gs){gs.innerHTML=W.map((w,i)=>(['Minigun','Plasma Rifle','Rocket Launcher','Double Barrel','Zeus x27'].includes(W[i][0]))?'':`<button data-g="${i}" class="${i==skSel?'on':''}" title="${w[0]}"><img src="${ICON[i]}"><span>${w[0]}</span></button>`).join('');
  gs.querySelectorAll('button').forEach(b=>b.onclick=()=>{skSel=+b.dataset.g;renderSkins()})}
 el.innerHTML='';const cur=eqMap[skSel]||0;
 SKINS.forEach((s,i)=>{if(s.cus||s.del||s.dev&&!window.HS_DEV_BUILD||s.weapon&&s.weapon!==W[skSel][0]||s.case&&!ownedSk.includes(i))return;const own=ownedSk.includes(i),eq=cur==i,locked=!!s.weapon&&s.weapon!=W[skSel][0],d=document.createElement('div');d.className='sk'+(eq?' eq':'')+(locked?' no':'');
  d.innerHTML=`<div class="pv" style="background:${typeof rarityBg=='function'?rarityBg(i):''}"><img ${skImg(skSel,i)} alt="${s.n} skin preview"></div><b>${s.n}</b><button>${locked?(s.weapon.toUpperCase()+' ONLY'):eq?'EQUIPPED':own?'EQUIP ON '+W[skSel][0].toUpperCase():'BUY $'+s.p}</button>`;
  d.querySelector('button').onclick=()=>{if(locked){d.classList.add('no');setTimeout(()=>d.classList.remove('no'),400);return}if(own)eqMap[skSel]=i;else if(wallet>=s.p){wallet-=s.p;ownedSk.push(i);eqMap[skSel]=i}else{d.classList.add('no');setTimeout(()=>d.classList.remove('no'),400);return}saveAll();renderSkins();updWal()};
  el.appendChild(d)});updWal();if(window.renderMySkins)renderMySkins()}
document.querySelector('.tab[data-t=skins]').addEventListener('click',()=>renderSkins());
renderSkins();
// ---------- nobody sees anybody at the start of a round / respawn
{let lastPh='';const ms=matchStep;matchStep=dt=>{ms(dt);if(phase!=lastPh){if(phase=='live')spotGrace=performance.now()+(dm?2500:7000);lastPh=phase}}}
{const ds=dmSpawn;dmSpawn=p=>{ds(p);if(p==me)spotGrace=performance.now()+2500}}
// ---------- flash overlay ----------
{const d=document.createElement('div');d.id='flashfx';document.body.insertBefore(d,$('menu'));
 let lastF=performance.now();const f1=frame;frame=function(now){const dt=Math.min(.05,(now-lastF)/1000);lastF=now;
  if(flashT>0){if(!hsPaused())flashT-=dt;d.style.opacity=Math.min(1,flashT>flashMax*.55?1:flashT/(flashMax*.55))*.98}else d.style.opacity=0;f1(now)}}

// ---------- weapon slots: 1 primary, 2 secondary, 3 knife ----------
const SEC=['Glock','USP','Deagle','Revolver','Tec-9'];
function slotOf(i){return i==0?2:SEC.includes(W[i][0])?1:0}
function pickSlot(n){const w=[...own].find(i=>slotOf(i)==n);if(w!==undefined)pick(w)}
{const b0=buy;buy=function(id){if(typeof id=='number'&&!own.has(id)&&!me.dead&&money>=PRICE[id]&&!(match&&!dm&&phase=='live'&&clock<95)){const sl=slotOf(id);for(const o of [...own])if(o!==id&&slotOf(o)==sl&&o!==0)own.delete(o)}b0(id)}}

// ---- interiors: roofed buildings and tunnels added to every map
{const rnd=seed=>()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296;
 const T=1.2,H=5.3,DOOR=3.4;
 const wallX=(x0,x1,z,gaps)=>{const out=[];let a=x0;for(const g of[...gaps].sort((p,q)=>p-q)){if(g-DOOR/2>a)out.push([(a+g-DOOR/2)/2,z,g-DOOR/2-a,T,H]);a=g+DOOR/2}if(x1>a)out.push([(a+x1)/2,z,x1-a,T,H]);return out};
 const wallZ=(z0,z1,x,gaps)=>{const out=[];let a=z0;for(const g of[...gaps].sort((p,q)=>p-q)){if(g-DOOR/2>a)out.push([x,(a+g-DOOR/2)/2,T,g-DOOR/2-a,H]);a=g+DOOR/2}if(z1>a)out.push([x,(a+z1)/2,T,z1-a,H]);return out};
 function building(cx,cz,w,d,r,tunnel){const x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2,o=[];
  const j=()=>(r()-.5)*Math.min(w,d)*.4;
  if(tunnel){o.push(...wallX(x0,x1,z0,[]),...wallX(x0,x1,z1,[]),...wallZ(z0,z1,x0,[cz]),...wallZ(z0,z1,x1,[cz]))}
  else{o.push(...wallX(x0,x1,z0,[cx+j(),...(r()<.5?[cx+j()+(w>12?5:-5)]:[])].filter((g,i,a)=>a.findIndex(h=>Math.abs(h-g)<4)==i)),...wallX(x0,x1,z1,[cx+j()]),...wallZ(z0,z1,x0,[cz+j()]),...wallZ(z0,z1,x1,[cz+j()]));
   o.push([cx+(r()<.5?-1:1)*w*.18,cz+(r()<.5?-1:1)*d*.18,2.2,2.2,1.3]);if(w>11&&d>9)o.push([cx,cz,T,d*.38,H])}
  return o}
 const keep=(m,g)=>{const pts=[...m.spots.T,...m.spots.CT,...Object.values(m.sites)];return(x0,x1,z0,z1)=>pts.some(p=>p[0]>x0-g&&p[0]<x1+g&&p[1]>z0-g&&p[1]<z1+g)};
 const over=(m,x0,x1,z0,z1)=>m.boxes.some(b=>Math.abs(b[0]-(x0+x1)/2)<b[2]/2+(x1-x0)/2+2.2&&Math.abs(b[1]-(z0+z1)/2)<b[3]/2+(z1-z0)/2+2.2);

 // ---- POWER STATION replaces the courtyard (original layout: reactor hall + cooling-tower yard)
 {const POWER=()=>{const B=[];
  B.push(...wallX(-34,34,-8,[-26,0,26]),...wallX(-34,34,-46,[]),...wallZ(-46,-8,-34,[-26,-14]),...wallZ(-46,-8,34,[-26,-14]));
  B.push(...wallZ(-46,-8,-12,[-38,-26,-16]),...wallZ(-46,-8,12,[-38,-26,-16]));
  B.push([-24,-36,6,6,4],[-30,-14,3,3,1.4],[-20,-38,3,2,1.3],[24,-22,8,4,3],[28,-36,3,3,1.4],[18,-14,2,2,1.3],[0,-26,3,3,1.2]);
  B.push([-30,20,8,8,9],[30,18,8,8,9],[0,24,6,6,8],[-10,6,10,3,1.6],[12,8,8,2.5,1.6],[-44,36,3,3,1.5],[44,34,3,3,1.5],[-20,36,2,6,2.4],[20,38,2,6,2.4],[-40,12,5,5,2],[42,6,5,5,2],[-6,40,4,2,1.3],[6,32,3,3,1.3],[-48,-4,3,3,1.4],[48,-6,3,3,1.4]);
  return{title:'POWER STATION',sand:[.5,.52,.5],wall:[.62,.64,.6],crate:[.2,.45,.6],shadow:[.22,.24,.26],sites:{A:[-24,-22],B:[24,-30]},palms:0,half:56,custom:1,spots:{T:row(50),CT:row(-40)},boxes:B,arches:[],roofs:[[0,-27,68.4,38.4]]}};
  const hall=[...wallX(-31,-5,-24,[-18]),...wallX(-31,-5,-4,[-24,-11]),...wallZ(-24,-4,-31,[-12]),...wallZ(-24,-4,-5,[-14]),
   [-17,-14,6,6,4.2],[-26,-8,2.5,2.5,1.4],[-9,-20,2.5,2.5,1.4],[-27,-21,3,1.5,1.2],[-12,-8,1.5,4,1.2]];
  const ctrl=[...wallX(2,14,-32,[]),...wallX(2,14,-24,[8]),...wallZ(-32,-24,2,[-28]),...wallZ(-32,-24,14,[])];
  MAPS[2]=POWER();void {title:'POWER STATION',sand:[.5,.52,.5],wall:[.62,.64,.6],crate:[.2,.45,.6],shadow:[.22,.24,.26],sites:{A:[-24,-16],B:[24,-18]},palms:0,half:40,custom:1,spots:{T:row(34),CT:row(-35)},
   boxes:[...hall,...ctrl,[28,8,10,10,9],[11,14,8,8,8],[0,0,5,5,6],[0,-8,14,1,1.4],[4,10,1,10,2.6],
    [30,-6,10,2.5,2.6],[30,-10,10,2.5,2.6],[20,-22,3,3,1.5],[29,-15,2.5,2.5,1.3],[16,-16,2,6,2.4],[34,-26,3,3,2],
    [-12,27,8,2.5,2.6],[14,27,8,2.5,2.6],[0,21,2.5,6,2.6],[-31,17,3,8,2.6],[33,19,3,8,2.6],[-6,11,2.5,2.5,1.3],[-20,6,2.5,2.5,1.3],[-8,-30,4,2,1.5],[20,-33,5,2,1.8]],
   arches:[],roofs:[[-18,-14,26.4,20.4],[8,-28,12.4,8.4]]}}
 // ---- big inside, small outside: Warehouse and Bazaar become one huge roofed hall
 function megaHall(m,inset,parts){const half=m.half||30,e=half-inset,d=[...wallX(-e,e,e,[-12,12]),...wallX(-e,e,-e,[-12,12]),...wallZ(-e,e,-e,[0]),...wallZ(-e,e,e,[0]),...parts];
  m.boxes=[...m.boxes,...d];m.roofs=[...(m.roofs||[]),[0,0,e*2+.4,e*2+.4]];m.custom=1}
 megaHall(MAPS[3],5,[...wallZ(-17,17,-9.5,[-8,8]),...wallZ(-17,17,9.5,[-8,8])]);
 megaHall(MAPS[5],8,[]);
 MAPS.forEach((m,n)=>{if(m.custom)return;const r=rnd(77+n*131),half=m.half||30,spots=m.spots||SMALL;const mm={spots,sites:m.sites,boxes:m.boxes},bad=keep(mm,half<40?5:9);m.boxes=[...m.boxes];m.roofs=[...(m.roofs||[])];
  const want=half>=50?4:half>=40?3:2;let made=0,tries=0;
  while(made<want&&tries++<400){const tun=made==want-1&&half>=40&&r()<.7,w=tun?20+r()*8:9+r()*7,d=tun?5.5:8+r()*6,rot=!tun&&r()<.4,cx=(r()*2-1)*(half-w/2-4),cz=(r()*2-1)*(half-d/2-4),W=w,D=d,x0=cx-W/2,x1=cx+W/2,z0=cz-D/2,z1=cz+D/2;
   if(bad(x0,x1,z0,z1)||over(mm,x0,x1,z0,z1))continue;
   const bx=building(cx,cz,W,D,r,tun);m.boxes.push(...bx);mm.boxes=m.boxes;m.roofs.push([cx,cz,W+.4,D+.4]);made++}});
}

window.v12=1;
