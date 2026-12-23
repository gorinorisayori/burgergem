// ============ body and camera after CS2: stairs and landings that do not jerk the view, people you cannot walk through, crouching that gets slower when spammed ============
let duckSp=8,duckW=false,stepOff=0,camY0=null,dipY=0,dipV=0,dipP=0;
const BODY_R=.74;
move=(f=>function(dt){const c=!!(keys.ShiftLeft||keys.ShiftRight||keys.ControlLeft||keys.ControlRight),air=!me.ground,vy=me.vy,y0=me.y;if(c&&!duckW)duckSp=Math.max(2.2,duckSp-1.7);duckW=c;duckSp=Math.min(8,duckSp+dt*2.6);
 f(dt);
 // landing: the knees give, more after a higher fall
 if(air&&me.ground&&vy<-3){const v=Math.min(18,-vy);dipV-=v*.3;if(v>5.5)landSnd(v)}
 if(!started||me.dead)return;
 // people are solid. team mates give way a little, enemies do not
 for(const e of Object.values(others)){if(e.dead||!Number.isFinite(e.x))continue;const dx=me.x-e.x,dz=me.z-e.z,d=Math.hypot(dx,dz);if(d>BODY_R)continue;const top=(e.y||0)+1.8-(e.crouch||0)*.6;
  if(me.vy<=0&&y0>=top-.12&&me.y<=top+.02){me.y=top;if(!me.ground&&vy<-3)dipV-=Math.min(18,-vy)*.3;me.vy=0;me.ground=true;continue}
  if(me.y>=top-.05||me.y+1.8<(e.y||0))continue;const mate=match&&!dm&&e.team==me.team,n=d>.01?[dx/d,dz/d]:[Math.sin(me.yaw),Math.cos(me.yaw)],k=(BODY_R-d)*(mate?Math.min(1,dt*(phase=='freeze'?3:7)):1),h=1.8-me.crouch*.65,nx=me.x+n[0]*k,nz=me.z+n[1]*k;
  if(!hits(nx,me.y,me.z,h))me.x=nx;if(!hits(me.x,me.y,nz,h))me.z=nz;const vn=me.vx*n[0]+me.vz*n[1];if(vn<0){const q=mate?Math.min(1,dt*9):1;me.vx-=n[0]*vn*q;me.vz-=n[1]*vn*q}
  if(mate&&e.bot&&!onlinePlay&&phase=='live'&&!(bomb&&bomb.on&&e.prog>0)){const ex=e.x-n[0]*k*1.2,ez=e.z-n[1]*k*1.2;if(!hits(ex,e.y||0,ez)){e.x=ex;e.z=ez}}}
})(move);
// a hidden camera spring for landings, and steps that are climbed smoothly
camHooks.unshift((V,dt,now,spec)=>{if(spec||!started||me.dead||kc){camY0=null;stepOff=dipY=dipV=0;return}
 if(camY0!=null&&me.ground){const d=me.y-camY0,lim=Math.max(.055,Math.hypot(me.vx,me.vz)*dt*1.15);if(Math.abs(d)>lim&&Math.abs(d)<.75)stepOff-=d}camY0=me.y;stepOff*=Math.exp(-dt*15);if(Math.abs(stepOff)<.001)stepOff=0;
 const n=Math.max(1,Math.ceil(dt/.006)),q=dt/n;for(let i=0;i<n;i++){dipV+=(-dipY*400-dipV*30)*q;dipY+=dipV*q}dipY=Math.max(-.34,dipY);V.cam.y+=stepOff+dipY;V.cam.pit+=dipY*.12*(1-(inScope()?1:adsLerp))/* aimed, the sight stays true */});
// getting hit without a vest throws your aim off
damage=(f=>function(n){const h=me.hp,a=armor;f.apply(this,arguments);if(me.hp<h&&a<=0&&!me.dead&&csMove()){punch.x+=.008+Math.min(.022,(h-me.hp)*.0006);punch.y+=(Math.random()-.5)*.016}})(damage);
// ---------- scopes: the eye leaves the glass while the bolt is worked and comes back by itself, and the lines go soft while you move ----------
const boltBlind=()=>(W[me.w][0]=='AWP'||W[me.w][0]=='Scout')&&cycT>.1&&cycT<3&&cool>.14;
const inScope=()=>scope&&SCOPED(me.w)&&!boltBlind();
{const el=$('scope');el.insertAdjacentHTML('beforeend','<i></i><i></i>');let was='';
camHooks.push(()=>{if(!inScope())return;const px=Math.min(innerHeight*.3,Math.max(0,hudSpread-.0012)*innerHeight/2/Math.tan(9.75*Math.PI/180)*1.6),s=px<2?'0px':px.toFixed(0)+'px';if(s!=was){was=s;el.style.setProperty('--b',s)}})}
