const lmTex=gl.createTexture(),LM=256,cache={};
function bake(){let px=cache[mapNo];
 if(!px){px=cache[mapNo]=new Uint8Array(LM*LM*4);const sun=[-.45,.75,-.3];
  for(let j=0;j<LM;j++)for(let i=0;i<LM;i++){const x=(i+.5)/LM*(HALF*2+2)-HALF-1,z=(j+.5)/LM*(HALF*2+2)-HALF-1;let lit=0;
   for(const[ox,oz]of[[-.2,-.1],[.2,.1],[-.1,.2],[.1,-.2]]){let blocked=false;
    for(let n=0;n<B.length;n++){const c=B[n],px0=x+ox,pz0=z+oz;
     const x1=(c[0]-c[2]/2-px0)/sun[0],x2=(c[0]+c[2]/2-px0)/sun[0],y2=c[4]/sun[1],z1=(c[1]-c[3]/2-pz0)/sun[2],z2=(c[1]+c[3]/2-pz0)/sun[2];
     if(Math.max(0,Math.min(x1,x2),Math.min(z1,z2))<Math.min(y2,Math.max(x1,x2),Math.max(z1,z2))){blocked=true;break}}
    if(!blocked)lit+=.25}
   let gap=9;for(const b of B)gap=Math.min(gap,Math.hypot(Math.max(0,Math.abs(x-b[0])-b[2]/2),Math.max(0,Math.abs(z-b[1])-b[3]/2)));
   const k=(j*LM+i)*4;px[k]=255*lit;px[k+1]=255*Math.min(1,.35+gap/1.8*.65);px[k+3]=255}}
 gl.uniform1f(gl.getUniformLocation(pr,'half_'),HALF+1);gl.bindTexture(3553,lmTex);gl.texImage2D(3553,0,6408,LM,LM,0,6408,5121,px);
 for(const[k,v]of[[10242,33071],[10243,33071],[10241,9729],[10240,9729]])gl.texParameteri(3553,k,v)}
const loadPlain=loadMap;loadMap=n=>{loadPlain(n);bake();clutter()};
let junk=[];
function clutter(){junk=[];let seed=mapNo*97+5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(let i=0;i<HALF*4;i++){const x=(rnd()*2-1)*(HALF-1),z=(rnd()*2-1)*(HALF-1),s=.05+rnd()*.14;if(!hits(x,0,z))junk.push([[x,s*.2,z],[s*1.4,s*.7,s],theme.sand.map(v=>v*(.55+rnd()*.3)),BALL,0,1,rnd()*6])}
 for(let k=-HALF+8;k<=HALF-8;k+=11)for(const side of[0,1,2,3]){const at=(d,y,off=0)=>side<2?[k+off,y,(side?1:-1)*d]:[(side==2?-1:1)*d,y,k+off],sz=(w,h,d)=>side<2?[w,h,d]:[d,h,w];
  const cloth=[[.65,.16,.12],[.13,.35,.5],[.72,.6,.3]][Math.abs(Math.round(k/11)+side)%3];
  junk.push([at(HALF-0.04,1.5),sz(1.9,3,.08),[.3,.17,.08],CUBE,3],[at(HALF-0.1,3.1),sz(2.3,.22,.18),theme.wall.map(v=>v*.6),ROUND,1],
   [at(HALF-0.04,4.3,3.5),sz(1.3,1.2,.07),[.08,.1,.14],CUBE,0,0,0,.8],[at(HALF-0.1,4.3,3.5),sz(.08,1.2,.1),[.3,.2,.1],CUBE,0],[at(HALF-0.1,3.66,3.5),sz(1.6,.14,.22),theme.wall.map(v=>v*.7),CUBE,1],
   [at(HALF-0.6,3.55),sz(2.8,.09,1.2),cloth,ROUND,0],[at(HALF-1.15,3.35),sz(2.8,.32,.07),cloth,CUBE,0],
   [at(HALF-0.15,3.4,-3),sz(.22,.34,.22),[1,.82,.45],ROUND,0,0,0,-1])}
 for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1],[-1,.2],[1,-.13]].map(([a,b])=>[a*(HALF-1.1),Math.abs(b)==1?b*(HALF-1.1):b*HALF]))for(let i=0;i<2;i++){const px=x,pz=z+(i?(z>0?-1:1):0);
  junk.push([[px,.6,pz],[.85,.85,1.2],i?[.2,.32,.4]:[.55,.2,.12],CYL,1,0,0,.25,1.5708],[[px,.35,pz],[.9,.9,.08],[.15,.15,.16],CYL,0,0,0,.4,1.5708],[[px,.9,pz],[.9,.9,.08],[.15,.15,.16],CYL,0,0,0,.4,1.5708])}}
const near=(x,z,r)=>{const dx=x-me.x,dz=z-me.z,d=Math.hypot(dx,dz);return d<8||d<r&&(match&&me.dead||-Math.sin(me.yaw)*dx-Math.cos(me.yaw)*dz>d*.15)};
function drawDetail(){const w=theme.wall,dim=k=>w.map(v=>v*k);
 B.forEach(([x,z,bw,bd,h],i)=>{if(i<4||bw<10||bd<10)return;
  for(const[ax,side]of[[0,-1],[0,1],[1,-1],[1,1]]){const len=ax?bd:bw,off=(ax?bw:bd)/2*side;
   const at=(k,y,out)=>ax?[x+off+side*out,y,z+k]:[x+k,y,z+off+side*out],sz=(a,b,c)=>ax?[c,b,a]:[a,b,c];
   for(let k=-len/2+3,n=0;k<=len/2-2.5;k+=5,n++){const p=at(k,3.7,.04);if(!near(p[0],p[2],50))continue;
    box(...p,...sz(1.3,1.5,.1),[.09,.1,.13],0,CUBE,.7);box(...at(k,4.55,.1),...sz(1.7,.2,.25),dim(.65),1);box(...at(k,2.9,.14),...sz(1.7,.16,.34),dim(.72),1);
    box(...at(k,3.7,.12),...sz(.09,1.5,.08),[.35,.23,.12]);
    for(const e of[-.92,.92])box(...at(k+e,3.7,.1),...sz(.42,1.5,.1),(n+i)%3?[.18,.36,.33]:[.45,.2,.12],3);
    if((n+i)%3==0){box(...at(k,2.72,.55),...sz(2.4,.16,1.1),dim(.6),1,ROUND);for(let r=-1.1;r<=1.1;r+=.44)box(...at(k+r,3.15,1.05),...sz(.06,.75,.06),[.12,.11,.1]);box(...at(k,3.55,1.05),...sz(2.4,.09,.09),[.12,.11,.1])}}
   box(...at(0,h-.6,.08),...sz(len+.2,.22,.18),dim(.75),1);
   for(let k=-len/2+.6;k<len/2;k+=1.8)box(...at(k,h+.45,-.3),...sz(.8,.55,.45),dim(.8),2)}
  if(near(x,z,90)){box(x,h+.9,z,6,1.4,6,dim(.9),2);box(x,h+1.6,z,5.4,4.4,5.4,[.86,.79,.6],1,BALL,.15);box(x,h+4,z,.16,1.2,.16,[.5,.38,.1],0,CYL,.8);
   part([x+bw*.3,h+.8,z-bd*.3],0,[0,0,0],[1.6,1.6,1.4],[.5,.52,.55],1,CYL,1.5708,.4)}});
 for(const[x,z,span]of theme.arches||[]){if(!near(x,z,70))continue;const r=span/2;
  for(let i=0;i<=14;i++){const a=i/14*Math.PI,px=x-Math.cos(a)*r,py=3.6+Math.sin(a)*2.6;
   box(px,py,z,r*.27,.75,1.5,dim(i%2?.95:.8),1,ROUND);box(px,(py+6.8)/2+.2,z,r*.25,Math.max(.1,6.6-py),1.2,w,2)}
  box(x,7.2,z,span+1.5,.5,1.9,dim(.65),1);for(const k of[-1,1]){box(x+k*(r-.2),3.5,z,.6,.4,2.3,dim(.6),1);box(x+k*(r-.2),4.1,z+1.05,.3,.45,.3,[1,.8,.4],0,ROUND,-1)}}
 for(const[x,z,rw,rd]of theme.roofs||[]){if(!near(x,z,70+Math.max(rw,rd)))continue;box(x,5.3,z,rw,.35,rd,dim(.7),2);
  for(let k=-rd/2;k<=rd/2;k+=2.8){box(x,5,z+k,rw,.3,.35,[.36,.22,.1],3);box(x,4.7,z+k,.35,.2,.35,[1,.82,.45],0,BALL,-1)}}
 if(theme.arches){
  for(const[x,z,span]of[[-44.5,22,19],[0,10,18],[44.5,-18,21],[0,36,18]]){if(!near(x,z,60))continue;
   for(let i=0;i<=20;i++){const k=i/20,px=x+(k-.5)*span,py=5.6-Math.sin(k*Math.PI)*.8;box(px,py,z,span/20,.04,.04,[.1,.1,.1]);
    if(i%2)box(px,py-.27,z,.5,.46,.03,[[.7,.2,.15],[.9,.8,.6],[.15,.4,.55]][i%3])}}}}
function drawJunk(){for(const[p,s,c,m,tex,,yaw,gloss,rx]of junk)if(near(p[0],p[2],55))part(p,m==BALL?yaw:0,[0,0,0],s,c,tex,m,rx||0,gloss||0)}
for(const id of['vig','nums','mark','pop','dir','slots']){const d=document.createElement('div');d.id=id;document.body.insertBefore(d,$('menu'))}
let headHit=false,hurtFrom=null,shake=0,streak=0,popT=0,markT=0,dirT=0,hudKey='';
const nums=[];
const hurtBase=hurtEnemy;
hurtEnemy=(id,n)=>{const e=others[id],was=e.dead;hurtBase(id,n);if(was)return;
 const killed=e.bot&&e.dead;if(hitMarks){const el=document.createElement('div');el.textContent=Math.round(n);el.style.color=headHit?'#ffd23a':'#fff';$('nums').appendChild(el);nums.push({el,p:[e.x+Math.random()*.4-.2,e.y+1.9,e.z],t:.8});
 markT=killed?.35:.16;$('mark').style.color=killed?'#f33':headHit?'#fd3':'#fff'}
 hitSnd(headHit);
 if(killed){streak++;popT=hitMarks?1.6:0;$('pop').textContent=(headHit?'☠ HEADSHOT\n':'')+(['','ELIMINATED','DOUBLE KILL','TRIPLE KILL','QUAD KILL'][streak]||'ACE')+'  +$'+(dm?0:byW?300:wx(me.w)[9]);
  window.hsFx&&hsFx('kill',1,{wet:.02,at:.03})}};
const damageBase=damage;
damage=n=>{damageBase(n);shake=Math.min(1,shake+n/40);if(hurtFrom)dirT=1};
const roundBase=newRound;newRound=()=>{streak=0;roundBase()};
function feedback(dt){
 shake=Math.max(0,shake-dt*3);popT-=dt;markT-=dt;dirT-=dt;
 $('pop').style.opacity=Math.min(1,popT*2);$('pop').style.scale=1+Math.max(0,popT-1.45)*2.5;
 $('mark').style.opacity=markT>0?1:0;
 $('dir').style.opacity=dirT;if(hurtFrom)$('dir').style.transform=`rotate(${me.yaw-Math.atan2(me.x-hurtFrom.x,me.z-hurtFrom.z)}rad)`;
 cv.style.translate=shake?`${(Math.random()-.5)*shake*14}px ${(Math.random()-.5)*shake*14}px`:'';cv.style.scale=shake?1.03:1;
 const eyeH=1.6-me.crouch*.45;
 for(let i=nums.length-1;i>=0;i--){const n=nums[i];n.t-=dt;n.p[1]+=dt;
  const x=n.p[0]-me.x,y=n.p[1]-me.y-eyeH,z=n.p[2]-me.z,c=Math.cos(me.yaw),s=Math.sin(me.yaw),vx=c*x-s*z,vz=s*x+c*z,cp=Math.cos(me.pit),sp=Math.sin(me.pit),vy=cp*y+sp*vz,d=-(cp*vz-sp*y),f=1/Math.tan(inScope()?.17:(.7-adsLerp*.24));
  if(n.t<0){n.el.remove();nums.splice(i,1);continue}
  n.el.style.cssText=`color:${n.el.style.color};display:${d>0?'block':'none'};left:${innerWidth/2+vx/d*f*innerHeight/2}px;top:${innerHeight/2-vy/d*f*innerHeight/2}px;opacity:${Math.min(1,n.t*3)}`}
 const hp=Math.max(0,Math.ceil(me.hp)),w=W[me.w],clip=me.w?(reload>0?'--':ammo[me.w]):'∞',key=[hp,Math.ceil(armor),clip,me.w,nades,flashes,molos,own.size].join();
 if(key!=hudKey){hudKey=key;
  $('hud').innerHTML=`✚ <b style="color:${hp<30?'#f55':'#fff'}">${hp}</b>🛡 <b>${Math.ceil(armor)}</b><u><i style="width:${hp}%;background:${hp<30?'#f44':'#6d6'}"></i></u><u><i style="width:${armor}%;background:#6ab4ff"></i></u>`;
  $('ammo').innerHTML=`${w[0]}<br><b>${clip}</b>${me.w?' / '+w[3]:''}`;
  $('slots').innerHTML=[...own].sort((a,b)=>slotOf(a)-slotOf(b)).map(i=>{const t=`${slotOf(i)+1}  ${W[i][0]}`;return i==me.w?`<b>${t}</b>`:t}).join('<br>')+(window.v12?grenText():'')}}
bake();clutter();
