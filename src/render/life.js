// things that make a map feel alive: dust in the sun, snow, embers, and birds that fly off when somebody shoots
import * as T from'three';import {Hens,ground} from'./chicken.js';
const R=Math.random,rnd=(a=1)=>(R()-.5)*2*a;
export class Life{constructor(scene,fx){this.fx=fx;this.hens=new Hens(scene,fx);this.m=[];this.B=[];this.N=14;const g=this.g=new T.BufferGeometry();this.P=new T.BufferAttribute(new Float32Array(this.N*18*3),3);this.P.setUsage(T.DynamicDrawUsage);g.setAttribute('position',this.P);
  this.mat=new T.MeshBasicMaterial({color:0x1c1d22,side:T.DoubleSide});this.mesh=new T.Mesh(g,this.mat);this.mesh.frustumCulled=false;scene.add(this.mesh)}
 map(W,L,half){this.W=W;this.L=L;this.half=half;this.m.length=0;this.B.length=0;this.on=!L.far;this.hens.map(W,L,half,this.on);if(!this.on)return;for(let i=0;i<this.N;i++)this.B.push(i<5?this.sky({}):this.land({}))}
 sky(b){return Object.assign(b,{s:'sky',a:R()*6.3,r:14+R()*16,h:19+R()*9,w:(.16+R()*.1)*(R()<.5?-1:1),f:R()*9,x:0,y:40,z:0,yaw:0})}
 land(b){const W=this.W,H=this.half-3;for(let k=0;k<30;k++){const x=rnd(H),z=rnd(H),y=ground(W,x,z);if(!(y>-50)||W.solid(x,y+.5,z,.4)||W.hit(x,y+.3,z,0,1,0,12,W.near(x,z))>=0)continue;return Object.assign(b,{s:'sit',x,y,z,yaw:R()*6.3,f:R()*9,hop:R()*3,pk:0})}return this.sky(b)}
 // a shot or an explosion: everything that sits close enough takes off
 scare(p,r){this.hens.scare(p,r*.42);for(const b of this.B)if(b.s=='sit'&&Math.hypot(b.x-p[0],b.z-p[2])<r){const a=Math.atan2(b.x-p[0],b.z-p[2])+rnd(.7);Object.assign(b,{s:'fly',t:R()*.25,vx:Math.sin(a)*(4+R()*3),vz:Math.cos(a)*(4+R()*3),vy:4.5+R()*2.5,age:0})}}
 step(dt,S,cam,q){const t=S.now/1000,L=this.L,fx=this.fx;if(!L)return;this.hens.step(dt,S,cam,q);
  // specks around the camera that wrap round, lit only where the sun gets in
  const snow=!!L.snow,n=q=='low'?(snow?50:0):snow?240:80,box=snow?15:8;while(this.m.length<n)this.m.push({x:rnd(box),y:rnd(5),z:rnd(box),p:R()*9,o:0,k:R(),c:R()});if(this.m.length>n)this.m.length=n;
  const wrap=(v,c,b)=>c+((((v-c+b)%(2*b))+2*b)%(2*b))-b;let i=0;const turn=S.frame%12;
  if(this.on)for(const m of this.m){i++;if(snow){m.y-=dt*(1.1+m.k*.8);m.x+=Math.sin(t*.8+m.p)*dt*.5+dt*.35;m.z+=Math.cos(t*.7+m.p)*dt*.4}else{m.x+=Math.sin(t*.31+m.p)*dt*.16+dt*.07;m.y+=Math.sin(t*.47+m.p*2)*dt*.07;m.z+=Math.cos(t*.27+m.p)*dt*.16}
   const X=wrap(m.x,cam.x,box),Y=wrap(m.y,cam.y,5),Z=wrap(m.z,cam.z,box);if(Math.abs(X-m.x)+Math.abs(Y-m.y)+Math.abs(Z-m.z)>1)m.o=0;m.x=X;m.y=Y;m.z=Z;
   if(i%12==turn)m.v=Y>this.W.floor(X,Z)&&(snow?this.W.hit(X,Y,Z,0,1,0,14,this.W.near(X,Z))<0:S.sunny(X,Y,Z)>0)?1:0;m.o+=((m.v||0)-m.o)*Math.min(1,dt*3);if(m.o<.03)continue;
   const d=Math.hypot(X-cam.x,Y-cam.y,Z-cam.z),f=Math.min(1,Math.max(0,(d-.5)/1.2))*Math.min(1,Math.max(0,(box-d)/2));
   if(snow)fx.alp.put(X,Y,Z,.028+m.k*.03,1,1,1.05,m.o*f*.85,0,56);else fx.add.put(X,Y,Z,.012+m.k*.02,L.sc[0]*1.3,L.sc[1]*1.3,L.sc[2]*1.3,m.o*f*(.35+.3*Math.sin(t*1.7+m.p)),0,56)}
  // birds
  const A=this.P.array;let k=0;const tri=(b,s,c,...v)=>{for(let j=0;j<v.length;j+=3){A[k++]=b.x+v[j]*c+v[j+2]*s;A[k++]=b.y+v[j+1];A[k++]=b.z-v[j]*s+v[j+2]*c}};
  for(const b of this.B){let w=0,up=.1,fold=0;if(b.s=='sit'){if(Math.hypot(b.x-cam.x,b.z-cam.z)<5)this.scare([cam.x,0,cam.z],7);b.hop-=dt;if(b.hop<0){b.hop=.4+R()*2.6;if(R()<.6)b.pk=.35;else{b.yaw+=rnd(1.3);const x=b.x+Math.sin(b.yaw)*.18,z=b.z+Math.cos(b.yaw)*.18;if(!this.W.solid(x,b.y+.4,z,.2)){b.x=x;b.z=z}}}b.pk=Math.max(0,b.pk-dt);fold=1}
   else if(b.s=='fly'){if((b.t-=dt)>0)fold=1;else{b.age+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.vy+=(1.6-b.vy)*dt*.5;b.vx*=1+dt*.12;b.vz*=1+dt*.12;b.yaw=Math.atan2(b.vx,b.vz);w=Math.sin(t*24+b.f)*.95;if(b.age>9)R()<.65?this.land(b):this.sky(b)}}
   else{b.a+=b.w*dt;b.x=Math.cos(b.a)*b.r;b.z=Math.sin(b.a)*b.r;b.y=b.h+Math.sin(t*.4+b.f)*1.2;b.yaw=Math.atan2(-Math.sin(b.a)*b.w,Math.cos(b.a)*b.w);const g=Math.sin(t*.7+b.f)>.1;w=g?Math.sin(t*11+b.f)*.7:.18}
   const s=Math.sin(b.yaw),c=Math.cos(b.yaw),z=b.s=='sky'?2.2:1,h=fold?.09:0,nose=b.pk>0?-.05:.05;
   tri(b,s,c,0,h+.02+nose*fold,.13*z,-.035*z,h,0,.035*z,h,0, 0,h+.01,-.15*z,.035*z,h,0,-.035*z,h,0);
   for(const e of[-1,1]){const W1=(fold?.05:.17)*z,W2=(fold?.03:.34)*z,y1=w*.13*z,y2=w*.27*z-(fold?0:.03);tri(b,s,c,0,h+.01,.06*z,e*W1,h+y1,.05*z,0,h+.01,-.05*z, e*W1,h+y1,.05*z,e*W2,h+y2,-.02*z,0,h+.01,-.05*z)}}
  this.g.setDrawRange(0,k/3);this.mesh.visible=k>0;this.P.needsUpdate=true}}
