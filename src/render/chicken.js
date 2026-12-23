// chickens, after CS: they wander and peck, run from noise and from feet that come too close, follow whoever presses E, and end in a cloud of feathers
import * as T from'three';import {dynMat,lit} from'./mats.js';
const R=Math.random,rnd=(a=1)=>(R()-.5)*2*a,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),sm=t=>{t=cl(t);return t*t*(3-2*t)};
const COL=[[.93,.89,.82],[.5,.25,.12],[.93,.89,.82],[.2,.16,.155],[.74,.5,.27]];
const E=new T.Euler(),Q=new T.Quaternion(),P1=new T.Vector3(),S1=new T.Vector3(1,1,1);
const mx=(x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0,o=new T.Matrix4())=>o.compose(P1.set(x,y,z),Q.setFromEuler(E.set(rx,ry,rz)),S1.set(sx,sy,sz)),ball=(w=8,h=6)=>new T.SphereGeometry(1,w,h);
function merge(l){const p=[],n=[],c=[];for(const[g0,m,col]of l){const g=g0.index?g0.toNonIndexed():g0;if(m)g.applyMatrix4(m);const P=g.attributes.position,N=g.attributes.normal;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);p.push(x,y,z);n.push(N.getX(i),N.getY(i),N.getZ(i));c.push(...(typeof col=='function'?col(x,y,z):col))}}
 const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('normal',new T.Float32BufferAttribute(n,3));o.setAttribute('color',new T.Float32BufferAttribute(c,3));return o}
// rows of feathers: lighter edges, darker underneath
const plume=k=>(x,y,z)=>{const s=k*(.8+.16*Math.sin(z*95+Math.sin(x*60)*1.2)*Math.cos(y*62)+cl(y*2.2,-.14,.14));return[s,s*.985,s*.96]};
function bodyGeo(){const g=ball(18,14),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),b=Math.max(0,-z),f=Math.max(0,z);P.setXYZ(i,x*.098*(1-.42*b*b),(y*(1-.22*b)+b*b*.62+f*f*.3)*.1,z*.165)}g.computeVertexNormals();const l=[[g,null,plume(1)]];
 for(let r=0;r<2;r++)for(let i=-2;i<=2;i++)l.push([ball(6,6),mx(i*.011,.105+r*.012-Math.abs(i)*.006,-.165-r*.02,.014,.075-r*.012,.03,-.62-r*.25,0,-i*.24),plume(r?.8:.94)]);
 for(const s of[-1,1])l.push([ball(8,6),mx(s*.042,-.075,.004,.034,.05,.042),plume(.86)]);return merge(l)}
const headGeo=()=>merge([[ball(10,8),mx(0,.035,.008,.046,.075,.05,.22),plume(.97)],[ball(10,8),mx(0,.088,.026,.033,.055,.036,.2),plume(1)],[ball(10,8),mx(0,.132,.042,.033,.034,.042),plume(1.02)]]);
const faceGeo=()=>{const beak=new T.ConeGeometry(.0125,.042,7);beak.rotateX(Math.PI/2+.12);beak.translate(0,.126,.098);const red=[.62,.03,.025],l=[[beak,null,[.86,.55,.1]]];for(const[y,z,s]of[[.168,.066,.8],[.177,.046,1.05],[.171,.024,.85]])l.push([ball(6,5),mx(0,y,z,.006,.018*s,.013*s),red]);for(const s of[-1,1]){l.push([ball(5,5),mx(s*.009,.099,.074,.007,.019,.008),red],[ball(6,5),mx(s*.027,.134,.058,.012,.013,.014),[.6,.12,.08]],[ball(6,5),mx(s*.035,.137,.062,.005,.0065,.0065),[.01,.008,.006]])}return merge(l)};
const wingGeo=()=>merge([[ball(10,8),mx(0,-.03,-.05,.017,.052,.092,.18),plume(.9)],[ball(8,6),mx(.002,-.045,-.105,.012,.03,.06,.42),plume(.74)]]);
const legGeo=()=>{const y=[.8,.5,.13],l=[],rod=(a,b,r)=>{const A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A),g=new T.CylinderGeometry(r*.8,r,d.length(),6);g.applyMatrix4(new T.Matrix4().compose(A.clone().addScaledVector(d,.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()),new T.Vector3(1,1,1)));l.push([g,null,y])};
 rod([0,0,0],[0,-.055,-.016],.0085);rod([0,-.055,-.016],[0,-.128,.004],.0068);for(const a of[-.6,0,.6])rod([0,-.126,.002],[Math.sin(a)*.048,-.131,.002+Math.cos(a)*.048],.005);rod([0,-.126,.002],[0,-.13,-.026],.0045);return merge(l)};
// the walkable ground, or -99 where the map has none
export const ground=(W,x,z)=>{const F=W.F;if(F){const i=Math.floor(x/F.q)+F.o,j=Math.floor(z/F.q)+F.o;if(!(i>=0&&j>=0&&i<F.M&&j<F.M)||F.id[j*F.M+i]<0)return-99}return W.floor(x,z)};
export class Hens{constructor(scene,fx){this.fx=fx;this.C=[];this.ev=[];const mat=dynMat(new T.MeshStandardMaterial({vertexColors:true,roughness:.9,metalness:0})),L={r:0,g:0,b:0,a:1,sun:1},mk=(g,n)=>{const m=new T.InstancedMesh(g,mat,n);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.setColorAt(0,new T.Color(1,1,1));m.visible=false;lit(m,L);scene.add(m);return m};
  this.part={body:mk(bodyGeo(),5),head:mk(headGeo(),5),face:mk(faceGeo(),5),wing:mk(wingGeo(),10),leg:mk(legGeo(),10)};this.b=new T.Matrix4();this.m=new T.Matrix4();this.t=new T.Matrix4();this.k=new T.Color()}
 map(W,L,half,on){this.W=W;this.H=half-3;this.C.length=0;this.ev.length=0;if(on&&!L.snow)for(let i=0;i<5;i++)this.place({i,col:COL[i],size:.98+R()*.16})}
 // an open spot under the sky with room around it. away: not where somebody is looking
 place(c,away){const W=this.W,H=this.H;for(let k=0;k<160;k++){const x=rnd(H),z=rnd(H),y=ground(W,x,z);if(!(y>-50)||[[.6,0],[-.6,0],[0,.6],[0,-.6]].some(q=>Math.abs(ground(W,x+q[0],z+q[1])-y)>.42)||W.solid(x,y+.3,z,.55)||this.hit&&this.hit(x,y,z)||W.hit(x,y+.3,z,0,1,0,12,W.near(x,z))>=0||away&&Math.hypot(x-away.x,z-away.z)<15)continue;Object.assign(c,{x,y,z,yaw:R()*6.3,to:0,s:'idle',t:R()*3,v:0,ph:R()*6,pk:0,pt:1+R()*2,fl:0,lo:0,lt:0,fol:0,dead:0,call:R()*8,air:0,vy:0,lk:1,ln:0,st:0});c.to=c.yaw;if(!this.C.includes(c))this.C.push(c);return true}return false}
 reset(){for(const c of this.C)if(c.dead)this.place(c)}
 run(c,x,z,t=1.6){if(c.dead)return;if(c.s!='run')this.ev.push({k:'squawk',x:c.x,z:c.z});c.s='run';c.fol=0;c.t=t+R()*.9;c.to=Math.atan2(c.x-x,c.z-z)+rnd(.6);c.air=c.air||(c.vy=1.5+R()*.8,1)}
 scare(p,r){for(const c of this.C){const d=Math.hypot(c.x-p[0],c.z-p[2]);if(!c.dead&&d<r&&(c.s!='run'||c.t<.6))this.run(c,p[0],p[2])}}
 kill(c,d=[0,0,0]){if(c.dead)return;const p=[c.x,c.y+.22,c.z],F=c.col;c.dead=30+R()*25;c.fol=0;this.ev.push({k:'die',x:c.x,z:c.z});for(const o of this.C)if(o!==c&&!o.dead&&Math.hypot(o.x-c.x,o.z-c.z)<7)this.run(o,c.x,c.z);for(let i=0;i<34;i++){const w=.75+R()*.3;this.fx.spawn({p:[p[0]+rnd(.1),p[1]+rnd(.09),p[2]+rnd(.1)],v:[d[0]*1.6+rnd(1.9),.5+R()*2.3,d[2]*1.6+rnd(1.9)],g:1.5,dr:2.6,s:.02+R()*.036,gs:0,c:F.map(v=>v*w),a:.95,t:1+R()*1.7,T:1.6,k:1})}for(let i=0;i<6;i++)this.fx.spawn({p:[...p],v:[d[0]+rnd(.9),.3+R()*.8,d[2]+rnd(.9)],g:.1,dr:3,s:.12,gs:.5,c:F.map(v=>v*.9),a:.4,t:.4+R()*.35,T:.6,k:0})}
 // a bullet from a to b
 shot(a,b){let n=0;for(const c of this.C){if(c.dead)continue;const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1;for(const[h,f,r]of[[.21,-.02,.15],[.36,.13,.062]]){const q=[c.x+Math.sin(c.yaw)*f-a[0],c.y+h*c.size-a[1],c.z+Math.cos(c.yaw)*f-a[2]],k=cl((q[0]*d[0]+q[1]*d[1]+q[2]*d[2])/(l*l));if(Math.hypot(q[0]-d[0]*k,q[1]-d[1]*k,q[2]-d[2]*k)<r){this.kill(c,d.map(v=>v/l));n++;break}}}return n}
 blast(p,r){for(const c of this.C){const d=Math.hypot(c.x-p[0],c.y-p[1],c.z-p[2]);if(d<r)this.kill(c,[(c.x-p[0])/(d+.1),0,(c.z-p[2])/(d+.1)])}this.scare(p,r*6)}
 ahead(m,r,cone){let b=null,e=r;for(const c of this.C){if(c.dead||Math.abs(c.y-(m.y||0))>1)continue;const x=c.x-m.x,z=c.z-m.z,d=Math.hypot(x,z);if(d<e&&(d<.5||(-x*Math.sin(m.yaw)-z*Math.cos(m.yaw))/d>cone)){e=d;b=c}}return b}
 stab(m){const c=this.ahead(m,1.35,.6);if(c)this.kill(c,[-Math.sin(m.yaw),0,-Math.cos(m.yaw)]);return!!c}
 follow(m){const c=this.ahead(m,2.1,.62);if(!c)return false;c.fol=c.fol?0:90;c.s='idle';c.t=c.fol?.2:2;c.pk=0;c.pt=3;this.ev.push({k:'cluck',x:c.x,z:c.z,n:3});return true}
 go(c,v,dt){const s=Math.sin(c.yaw),k=Math.cos(c.yaw),W=this.W,x=c.x+s*v*dt,z=c.z+k*v*dt,y=ground(W,x+s*.16,z+k*.16);if(Math.max(Math.abs(x),Math.abs(z))>this.H+2||W.solid(x+s*.13,c.y+.3,z+k*.13,.09)||!(Math.abs(y-c.y)<.42)||this.hit&&this.hit(x+s*.05,Math.max(y,c.y),z+k*.05)&&!this.hit(c.x,c.y,c.z))return false;c.x=x;c.z=z;return true}
 step(dt,S,cam,q){const P=this.part,n=!this.C.length?0:q=='low'?3:5,W=this.W,t=S.now/1000;for(const k in P)P[k].visible=n>0;if(!n)return;
  this.C.forEach((c,i)=>{const hide=()=>{this.m.makeScale(0,0,0);for(const k of['body','head','face'])P[k].setMatrixAt(i,this.m);for(const k of['wing','leg']){P[k].setMatrixAt(i*2,this.m);P[k].setMatrixAt(i*2+1,this.m)}};if(i>=n){hide();return}
   if(c.dead){c.dead-=dt;if(c.dead<=0&&!this.place(c,cam))c.dead=3;hide();return}
   // too close: anybody but the one it follows
   const me=S.self&&S.me;for(const e of S.chars)if(!e.dead&&Math.abs(e.x-c.x)<1&&Math.abs(e.z-c.z)<1&&Math.hypot(e.x-c.x,e.z-c.z)<.8&&c.s!='run')this.run(c,e.x,e.z,.7);if(me&&c.s!='run'){const d=Math.hypot(me.x-c.x,me.z-c.z);if(d<(c.fol?.42:.8)&&Math.abs((me.y||0)-c.y)<1.2)this.run(c,me.x,me.z,.7)}
   c.t-=dt;let v=0;if(c.s=='run'){v=3.4;if(c.t<=0){c.s='idle';c.t=1.5+R()*2;c.pt=1.5}}
   else if(c.fol>0){c.fol-=dt;if(!me){c.fol=0}else{const dx=me.x-c.x,dz=me.z-c.z,d=Math.hypot(dx,dz);if(d>22)c.fol=0;if(d>1.5||c.v>.2&&d>1.15){v=d>5?4.4:d>2.6?2.6:1;c.to=Math.atan2(dx,dz)+(c.st>0?c.sd*1.15:0);c.pt=1}}}
   else if(c.t<=0){if(c.s=='walk'||R()<.3){c.s='idle';c.t=1.5+R()*4.5}else{c.s='walk';c.t=1+R()*3;c.to=c.yaw+rnd(1.7);c.pk=0}}
   if(c.s=='walk'&&!c.fol)v=.55;c.st=Math.max(0,c.st-dt);
   c.yaw+=cl(wrap(c.to-c.yaw),-dt*(v>2?9:4.5),dt*(v>2?9:4.5));c.v+=(v-c.v)*(1-Math.exp(-dt*9));
   if(c.v>.05&&!this.go(c,c.v,dt)){if(c.fol>0){c.sd=c.st>0?-c.sd:R()<.5?-1:1;c.st=.7;c.to=c.yaw+c.sd*1.2}else c.to=c.yaw+(R()<.5?-1:1)*(1.1+R()*1.2);c.v*=.4}
   const g=W.floor(c.x,c.z);if(c.air){c.vy-=9*dt;c.y+=c.vy*dt;if(c.y<=g){c.y=g;c.air=0}}else c.y+=(g-c.y)*Math.min(1,dt*14);
   // pecking: a few quick jabs, then up again to look around
   const still=c.v<.25;c.pt-=dt;if(still&&c.s!='run'&&c.pt<=0){if(c.pk<=0&&c.jab===undefined)c.jab=2+(R()*4|0);if(c.jab>0){c.pk=.34;c.jab--;c.pt=.34}else{c.jab=undefined;c.pt=1.2+R()*3.5}}c.pk=Math.max(0,c.pk-dt);if(!still)c.jab=undefined;
   c.low=(c.low||0)+((c.jab!==undefined&&still?1:0)-(c.low||0))*(1-Math.exp(-dt*11));c.lt-=dt;if(c.lt<0){c.lt=.5+R()*1.6;c.look=rnd(1.1)}c.lo+=((c.low>.3?0:c.look||0)-c.lo)*(1-Math.exp(-dt*22));
   c.fl+=((c.s=='run'||c.air?1:0)-c.fl)*(1-Math.exp(-dt*10));c.ph+=dt*Math.max(c.v,.0)*(c.v>2?11:19);c.call-=dt;if(c.call<0){c.call=5+R()*11;if(c.s!='run')this.ev.push({k:'cluck',x:c.x,z:c.z,n:1+(R()*3|0)})}
   if((S.frame+i*3)%12==0){const l=[0,0,0];W.lampAt(c.x,c.y+.3,c.z,null,0,0,l);const a=W.ambient(c.x,c.y+.3,c.z,0,1,0);c.lk=.4+.6*a;c.lm=l}
   const am=cl(c.v/.5),jab=c.pk>0?Math.sin(Math.PI*(1-c.pk/.34)):0,pit=c.low*.52+jab*.25-c.fl*.12,f=(c.ph/Math.PI)%1,thr=still?0:(f<.72?.022-.05*f/.72:-.028+.05*(f-.72)/.28)*am,z=c.size,M=this.m,B=this.b,A=this.t;
   mx(c.x,c.y+Math.abs(Math.sin(c.ph))*.009*am,c.z,z,z,z,0,c.yaw,Math.sin(c.ph)*.06*am,B);const body=A.copy(B).multiply(mx(0,.215,0,1,1,1,pit,0,0,M)).clone();P.body.setMatrixAt(i,body);
   const h=body.clone().multiply(mx(0,.045,.112+thr,1,1,1,c.low*1.75+jab*.42,c.lo*(1-c.low),0,M));P.head.setMatrixAt(i,h);P.face.setMatrixAt(i,h);
   for(const s of[0,1]){const e=s?-1:1,fa=.1+c.fl*(.75+.75*Math.sin(t*34+i));P.wing.setMatrixAt(i*2+s,this.t.copy(body).multiply(mx(e*.088,.045,.045,1,1,1,0,0,e*fa,M)));P.leg.setMatrixAt(i*2+s,this.t.copy(B).multiply(mx(e*.04,.135,0,1,1,1,c.air?.7:Math.sin(c.ph+s*Math.PI)*.62*am,0,0,M)))}
   const lk=c.lk,lm=c.lm||[0,0,0],K=this.k,tint=(o,a,m)=>{K.setRGB(...[0,1,2].map(j=>a[j]*(lk+Math.min(1.5,lm[j]*.7))));o.setColorAt(m,K)},one=[1,1,1];tint(P.body,c.col,i);tint(P.head,c.col,i);tint(P.face,one,i);for(const s of[0,1]){tint(P.wing,c.col,i*2+s);tint(P.leg,one,i*2+s)}});
  for(const k in P){P[k].instanceMatrix.needsUpdate=true;P[k].instanceColor.needsUpdate=true}}}
