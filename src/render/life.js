// things that make a map feel alive: dust in the sun, snow, embers, and the chickens
import {Hens} from'./chicken.js';
const R=Math.random,rnd=(a=1)=>(R()-.5)*2*a;
export class Life{constructor(scene,fx){this.fx=fx;this.hens=new Hens(scene,fx);this.m=[]}
 map(W,L,half){this.W=W;this.L=L;this.m.length=0;this.on=!L.far;this.hens.map(W,L,half,this.on)}
 // a shot or an explosion
 scare(p,r){this.hens.scare(p,r*.42)}
 step(dt,S,cam,q){const t=S.now/1000,L=this.L,fx=this.fx;if(!L)return;this.hens.step(dt,S,cam,q);
  // specks around the camera that wrap round, lit only where the sun gets in
  const snow=!!L.snow,n=q=='low'?(snow?50:0):snow?240:80,box=snow?15:8;while(this.m.length<n)this.m.push({x:rnd(box),y:rnd(5),z:rnd(box),p:R()*9,o:0,k:R(),c:R()});if(this.m.length>n)this.m.length=n;
  const wrap=(v,c,b)=>c+((((v-c+b)%(2*b))+2*b)%(2*b))-b;let i=0;const turn=S.frame%12;
  if(this.on)for(const m of this.m){i++;if(snow){m.y-=dt*(1.1+m.k*.8);m.x+=Math.sin(t*.8+m.p)*dt*.5+dt*.35;m.z+=Math.cos(t*.7+m.p)*dt*.4}else{m.x+=Math.sin(t*.31+m.p)*dt*.16+dt*.07;m.y+=Math.sin(t*.47+m.p*2)*dt*.07;m.z+=Math.cos(t*.27+m.p)*dt*.16}
   const X=wrap(m.x,cam.x,box),Y=wrap(m.y,cam.y,5),Z=wrap(m.z,cam.z,box);if(Math.abs(X-m.x)+Math.abs(Y-m.y)+Math.abs(Z-m.z)>1)m.o=0;m.x=X;m.y=Y;m.z=Z;
   if(i%12==turn)m.v=Y>this.W.floor(X,Z)&&(snow?this.W.hit(X,Y,Z,0,1,0,14,this.W.near(X,Z))<0:S.sunny(X,Y,Z)>0)?1:0;m.o+=((m.v||0)-m.o)*Math.min(1,dt*3);if(m.o<.03)continue;
   const d=Math.hypot(X-cam.x,Y-cam.y,Z-cam.z),f=Math.min(1,Math.max(0,(d-.5)/1.2))*Math.min(1,Math.max(0,(box-d)/2));
   if(snow)fx.alp.put(X,Y,Z,.028+m.k*.03,1,1,1.05,m.o*f*.85,0,56);else fx.add.put(X,Y,Z,.012+m.k*.02,L.sc[0]*1.3,L.sc[1]*1.3,L.sc[2]*1.3,m.o*f*(.35+.3*Math.sin(t*1.7+m.p)),0,56)}}}
