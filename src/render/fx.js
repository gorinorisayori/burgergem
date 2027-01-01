// Everything that flies, burns, sparks or leaves a mark. Pictures come from fxtex.js, what a bullet hits from surf.js.
import * as T from'three';import{Blood}from'./blood.js';import{U}from'./mats.js';
const R=Math.random,rnd=(a=1)=>(R()-.5)*2*a,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),pick=(a,n)=>a+(R()*n|0),sm=t=>{t=cl(t);return t*t*(3-2*t)};
// length, thickness, colour of the cases
const SHELL=[[.0044,.034,new T.Color(.78,.52,.2)],[.0048,.019,new T.Color(.8,.56,.24)],[.0088,.056,new T.Color(.62,.05,.04)],[.0062,.058,new T.Color(.76,.52,.22)],/* a grenade's spoon */[.0055,.075,new T.Color(.55,.56,.58)]];
// the light everything here stands in: set by engine.js
export const ENV={sunV:{value:new T.Vector3(0,1,0)},sunD:{value:new T.Vector3(0,1,0)},sunC:{value:new T.Vector3(1,1,1)},fogC:{value:new T.Vector3()},fogR:{value:new T.Vector2(200,400)}};
// kinds of sprites: 0 plain colour, 1 flame, 2 a puff in the sun, 3 a fireball that turns to smoke. +10: stands upright
const FIRE='vec3 fire(float h){vec3 a=mix(vec3(.4,.028,.002),vec3(1.,.135,.008),smoothstep(.04,.4,h));a=mix(a,vec3(1.,.31,.032),smoothstep(.36,.72,h));return mix(a,vec3(1.,.66,.24),smoothstep(.72,1.,h));}\n';
// the sheet with all the pictures, and a single small flame that always stands up: a burning rag, a lighter
const SHEET={value:null},NOW={value:0};
export const flameMat=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:{map:SHEET,now:NOW},vertexShader:`varying vec2 u;varying vec4 ti;varying float k;uniform float now;
void main(){u=uv;mat4 M=modelMatrix;
#ifdef USE_INSTANCING
 M=M*instanceMatrix;
#endif
 float t=mod(now*19.+M[3][0]*3.,16.),a=floor(t),b=mod(a+1.,16.);k=t-a;ti=vec4(mod(a,8.),floor(a/8.),mod(b,8.),floor(b/8.));float s=length(M[1].xyz);vec4 c=viewMatrix*M[3];vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),r=normalize(cross(up,-c.xyz));c.xyz+=(r*position.x+up*position.y*(.92+.1*sin(now*11.)))*s;gl_Position=projectionMatrix*c;}`,
 fragmentShader:`uniform sampler2D map;varying vec2 u;varying vec4 ti;varying float k;\n${FIRE}
void main(){vec2 q=u*.97+.015;vec4 t=mix(texture2D(map,(ti.xy+q)/8.),texture2D(map,(ti.zw+q)/8.),k);if(t.a<.004)discard;gl_FragColor=vec4(fire(t.r)*1.9,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
 gl_FragColor=vec4(gl_FragColor.rgb*t.a,t.a*.55);}`});
export const flameGeo=(w,h)=>new T.PlaneGeometry(w,h).translate(0,h*.42,0);
export class Sprites{constructor(max,add,tex,near=1){this.max=max;this.n=0;const g=this.g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3));g.setIndex([0,1,2,0,2,3]);const at=(n,k)=>{const a=new T.InstancedBufferAttribute(new Float32Array(max*k),k);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);return a};this.a=at('ps',4);this.c=at('cl',4);this.r=at('rk',4);this.x=at('ax',3);this.all=[this.a,this.c,this.r,this.x];
  this.mesh=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:add?T.OneFactor:T.OneMinusSrcAlphaFactor,side:T.DoubleSide,uniforms:{map:tex,ad:{value:add?1:0},nr:{value:near},...ENV},
   vertexShader:`attribute vec4 ps,cl,rk;attribute vec3 ax;varying vec2 u,ro;varying vec4 c,ti;varying vec3 kd;varying float fo;uniform vec2 fogR;uniform float nr;
void main(){c=cl;float ki=mod(rk.w,10.);kd.x=floor(ki+.01);kd.y=clamp((ki-kd.x)/.9,0.,1.);float s=sin(rk.x),k=cos(rk.x);vec2 p=position.xy;vec4 m;ro=vec2(s,k);
 if(dot(ax,ax)>1e-10){vec3 e=cross(normalize(ax),ps.xyz-cameraPosition);e/=max(length(e),1e-6);m=viewMatrix*modelMatrix*vec4(ps.xyz+ax*p.y+e*p.x*ps.w,1.);}
 else if(rk.w>9.5){vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));m=viewMatrix*vec4(ps.xyz+r*p.x*ps.w+vec3(0.,p.y*ps.w*abs(rk.z),0.),1.);}
 else{p.y*=abs(rk.z);m=viewMatrix*modelMatrix*vec4(ps.xyz,1.);m.xy+=vec2(p.x*k-p.y*s,p.x*s+p.y*k)*ps.w;}
 u=position.xy+.5;if(rk.z<0.)u.x=1.-u.x;float t=floor(rk.y+.001),f=rk.y-t,n=t<16.?mod(t+1.,16.):t<31.?t+1.:t;ti=vec4(mod(t,8.),floor(t/8.),mod(n,8.),floor(n/8.));kd.z=f<.02?0.:f;if(rk.z<0.)kd.y=-kd.y-.001;
 float d=-m.z;c.a*=mix(1.,smoothstep(.12,.75,d),nr);fo=nr*clamp((d-fogR.x)/(fogR.y-fogR.x),0.,1.);gl_Position=projectionMatrix*m;}`,
   fragmentShader:`uniform sampler2D map;uniform vec3 sunV,fogC;uniform float ad;varying vec2 u,ro;varying vec4 c,ti;varying vec3 kd;varying float fo;\n${FIRE}
void main(){vec2 q=u*.97+.015;vec4 t=texture2D(map,(ti.xy+q)/8.);if(kd.z>0.)t=mix(t,texture2D(map,(ti.zw+q)/8.),kd.z);float a=t.a*c.a;if(a<.003)discard;vec3 o=c.rgb;
 if(kd.x>.5&&kd.x<1.5)o*=fire(t.r);
 else if(kd.x>1.5){vec2 n=t.rg*2.-1.;if(kd.x<2.5){if(kd.y<0.)n.x=-n.x;n=vec2(n.x*ro.y-n.y*ro.x,n.x*ro.x+n.y*ro.y);float l=max(0.,dot(vec3(n,sqrt(max(0.,1.-dot(n,n)))),sunV)*.62+.38),w=abs(kd.y);o*=(1.-w+w*l*1.95)*(.66+.5*t.b);}
  else o=c.rgb*(.3+1.1*t.g)+fire(t.r)*smoothstep(.03,.4,t.r)*2.3;}
 o=ad>.5?o*(1.-fo):mix(o,fogC,fo);gl_FragColor=vec4(o,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
 gl_FragColor=vec4(gl_FragColor.rgb*a,ad>.5?0.:kd.x>.5&&kd.x<1.5?a*.62:a);}`}));this.mesh.frustumCulled=false;this.mesh.renderOrder=add?6:5}
 begin(){this.n=0}
 // place, size, colour, alpha, turn, picture (its fraction: on the way to the next one), height to width (below 0: mirrored), kind, or a direction it lies along
 put(x,y,z,s,r,g,b,a,rot=0,t=0,asp=1,k=0,ax=0,ay=0,az=0){if(this.n>=this.max||a<=.003)return;const i=this.n++;this.a.setXYZW(i,x,y,z,s);this.c.setXYZW(i,r,g,b,a);this.r.setXYZW(i,rot,t,asp,k);this.x.setXYZ(i,ax,ay,az)}
 end(){this.g.instanceCount=this.n;this.mesh.visible=this.n>0;for(const q of this.all){q.clearUpdateRanges();q.addUpdateRange(0,this.n*q.itemSize);q.needsUpdate=true}}}
// what the marks and the dust of each material look like: marks (first picture, how many), size, dust, chips
const MAT={stone:{m:[0,4],s:.27,d:1,ch:8},plaster:{m:[4,4],s:.29,d:1.25,ch:9},metal:{m:[8,4],s:.115,d:.15,ch:0},wood:{m:[12,3],s:.23,d:.55,ch:9},cloth:{m:[15,1],s:.09,d:.5,ch:0},glass:{m:[16,3],s:.42,d:.1,ch:0},sand:{m:[19,3],s:.25,d:1.6,ch:12},tile:{m:[22,2],s:.3,d:.7,ch:10},leaf:{m:[30,2],s:.08,d:.2,ch:0}};
export class Fx{
 // the strongest lights near the camera go to every surface: muzzle flashes, explosions, fire
 lights(cam,dt){const m=cam.matrixWorldInverse,v=new T.Vector3(),c=cam.position;const l=this.L.map(q=>({q,k:q.s*(q.keep?1:q.t/q.T)/(4+(q.p[0]-c.x)**2+(q.p[2]-c.z)**2)})).sort((a,b)=>b.k-a.k);for(let i=0;i<3;i++){const e=l[i];if(e){const q=e.q;v.set(...q.p).applyMatrix4(m);U.pl.value[i].set(v.x,v.y,v.z,q.s*(q.keep?1:q.t/q.T));U.pc.value[i].set(...q.c)}else U.pl.value[i].w=0}U.pn.value=l.length?1:0;this.L=this.L.filter(q=>!q.keep&&(q.t-=dt)>0)}
 // t: the three pictures from tools/fxbake.mjs, filled in once they are loaded
 constructor(scene,vm){this.scene=scene;const n0=scene.children.length,t=this.tex={sheet:SHEET,mark:{value:null},markN:{value:null}};this.add=new Sprites(1300,true,t.sheet);this.alp=new Sprites(1700,false,t.sheet);scene.add(this.alp.mesh,this.add.mesh);this.P=[];this.near=new Map();
  // what comes out of your own gun is drawn with the gun
  this.vf=new Sprites(40,true,t.sheet,0);vm.add(this.vf.mesh);this.vq=[];
  // tracers: a streak of light with soft edges, turned to the camera
  this.TM=64;const g=this.tg=new T.BufferGeometry();this.tp=new T.BufferAttribute(new Float32Array(this.TM*18),3);this.tc=new T.BufferAttribute(new Float32Array(this.TM*24),4);g.setAttribute('position',this.tp);g.setAttribute('color',this.tc);const ix=[];for(let i=0;i<this.TM;i++)for(const k of[0,1])ix.push(i*6+k,i*6+k+1,i*6+k+3,i*6+k+1,i*6+k+4,i*6+k+3);g.setIndex(ix);this.tm=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}));this.tm.frustumCulled=false;this.tm.renderOrder=3;scene.add(this.tm);
  // marks on walls and floors: they take the colour of the wall and the light that falls on it
  this.DM=320;this.di=0;const dg=new T.PlaneGeometry(1,1),at=(n,k)=>{const a=new T.InstancedBufferAttribute(new Float32Array(this.DM*k),k);dg.setAttribute(n,a);return a};this.mk=at('mk',4);this.tn=at('tn',3);this.la=at('la',4);
  this.dm=new T.InstancedMesh(dg,new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,uniforms:{map:t.mark,nrm:t.markN,...ENV},
   vertexShader:`attribute vec4 mk,la;attribute vec3 tn;varying vec2 q;varying vec3 X,Y,Z,w;varying vec4 l;varying float al,fo;uniform vec2 fogR;
void main(){vec4 m=viewMatrix*instanceMatrix*vec4(position,1.);float d=length(m.xyz);m.xyz*=max(.2,1.-mk.y/d);X=normalize(instanceMatrix[0].xyz);Y=normalize(instanceMatrix[1].xyz);Z=normalize(instanceMatrix[2].xyz);w=tn;l=la;al=mk.z;fo=clamp((d-fogR.x)/(fogR.y-fogR.x),0.,1.);q=(vec2(mod(mk.x,8.),floor(mk.x/8.+.001))+uv*.98+.01)/vec2(8.,4.);gl_Position=projectionMatrix*m;}`,
   fragmentShader:`uniform sampler2D map,nrm;uniform vec3 sunD,sunC,fogC;varying vec2 q;varying vec3 X,Y,Z,w;varying vec4 l;varying float al,fo;
void main(){vec4 t=texture2D(map,q);float a=t.a*al;if(a<.012)discard;vec3 n=texture2D(nrm,q).xyz*2.-1.;n=normalize(X*n.x+Y*n.y+Z*n.z);vec3 c=w*(t.r<.5?t.r*t.r*3.6+t.r*.2:1.+(t.r-.5)*2.5);c*=l.rgb*(.8+.2*n.y)+sunC*l.w*max(0.,dot(n,sunD));gl_FragColor=vec4(mix(c,fogC,fo),a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}),this.DM);this.dm.count=0;this.dm.frustumCulled=false;this.dm.renderOrder=2;scene.add(this.dm);
  this.B=new Blood(scene);
  // shell casings
  this.L=[];this.SM=60;this.sh=[];this.sm=new T.InstancedMesh(new T.LatheGeometry([[.0,-.5],[1.12,-.5],[1.12,-.44],[.86,-.42],[1,-.36],[1,.2],[.78,.34],[.78,.5],[.62,.5],[.62,.1]].map(([a,b])=>new T.Vector2(a,b)),9),new T.MeshStandardMaterial({color:0xffffff,metalness:.85,roughness:.38,side:T.DoubleSide}),this.SM);this.sm.setColorAt(0,new T.Color(1,1,1));this.sm.count=0;this.sm.frustumCulled=false;scene.add(this.sm);this.all=scene.children.slice(n0)}
 // a short light in the world: position, colour, strength, seconds
 light(p,c,s,t){if(!Number.isFinite(p[0]+p[1]+p[2]))return;this.L.push({p:[...p],c,s,t,T:t});if(this.L.length>12)this.L.shift()}
 clear(){this.P.length=0;this.L.length=0;this.sh.length=0;this.dm.count=0;this.di=0;this.near.clear();this.B.clear()}
 // the light at a point: [sky and lamps r g b, sun r g b]. amb: set by engine.js
 at(p){const k=Math.round(p[0])*4096+Math.round(p[2])+Math.round(p[1])/64;let l=this.near.get(k);if(!l){if(this.near.size>400)this.near.clear();this.near.set(k,l=this.amb?this.amb(p):[.6,.6,.6,.4,.4,.4])}return l}
 // a mark: q from surf.js, or {p,n} when nothing was found there. pull: how far it is drawn in front of the wall
 mark(q,tile,size,rot=R()*6.3,al=1,asp=1){const{p,n}=q,m=new T.Matrix4(),z=new T.Vector3(...n),y=Math.abs(n[1])>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0);y.addScaledVector(z,-y.dot(z)).normalize().applyAxisAngle(z,rot);const x=new T.Vector3().crossVectors(y,z);m.makeBasis(x,y,z);const h=q.c?.0025+(this.di%5)*.0004:.006;m.scale(new T.Vector3(size,size*asp,size)).setPosition(p[0]+n[0]*h,p[1]+n[1]*h,p[2]+n[2]*h);
  const i=this.di++%this.DM,c=q.c||[.5,.48,.44],e=this.at([p[0]+n[0]*.3,p[1]+n[1]*.3,p[2]+n[2]*.3]),S=ENV.sunC.value,sv=S.x>0?cl(e[3]/(S.x*.55)):0,s=this.shade||[.6,.6,.6],b=q.b;this.dm.setMatrixAt(i,m);this.mk.setXYZW(i,tile,q.c?0:Math.abs(n[1])>.5?.045:.14,al,0);this.tn.setXYZ(i,...c);if(b)this.la.setXYZW(i,s[0]*b[3]*.85+b[0]*.55,s[1]*b[3]*.85+b[1]*.55,s[2]*b[3]*.85+b[2]*.55,sv);else this.la.setXYZW(i,e[0],e[1],e[2],sv);
  for(const a of[this.mk,this.tn,this.la,this.dm.instanceMatrix])a.needsUpdate=true;this.dm.count=Math.min(this.DM,this.di)}
 decal(p,n,size,k=4){this.mark({p,n,c:[.5,.48,.44]},k==4?pick(24,4):pick(0,4),size)}
 // one thing that flies. p v place and speed, g how it falls, dr how the air stops it, s gs size and growth, c a colour, t T seconds left and in all
 // k picture (0 puff, 1 glow, 2 flame, 3 flash, or its number), m kind, st a streak along its way, fr [first, how many] plays pictures over its life, up stands upright, ax lies along that, w turns
 spawn(o){if(this.P.length>1500)return;const k=o.k||0;if(o.m===undefined){o.m=o.add||k==1?0:2;if(k==0)o.k=pick(32,8);else if(k==1)o.k=56;else if(k==2){o.k=0;o.m=1}else if(k==3){o.k=pick(48,4);o.m=1}}
  if(o.st)o.k=57;if(o.m>=2&&!o.lt){const l=this.at(o.p),c=o.c,a=[c[0]*(l[0]+l[3]),c[1]*(l[1]+l[4]),c[2]*(l[2]+l[5])],w=(l[3]+l[4]+l[5])/(l[0]+l[1]+l[2]+l[3]+l[4]+l[5]+1e-4);o.c=a;if(o.m==2)o.m=2+Math.min(.999,w)*.9}
  o.r??=o.up?0:R()*6.3;o.as??=1;if(R()<.5)o.as=-o.as;o.z0=o.s;this.P.push(o)}
 // a bullet through somebody: a puff where it goes in, and a spray that leaves on the other side and falls
 gore(p,d,pw){const o=p.map((v,i)=>v+d[i]*.26),go=(k,s,u=0)=>[d[0]*k+rnd(s),d[1]*k+rnd(s)+u,d[2]*k+rnd(s)],m=Math.min(1.6,.6+pw*.45);
  for(let i=0;i<3;i++)this.spawn({p:[...p],v:go(-.9,.5,.25),g:.5,dr:4,s:.06,gs:.6,c:[.36,.014,.012],a:.62,t:.18+R()*.16,T:.34});
  for(let i=0;i<5+pw*4;i++)this.spawn({p:[...o],v:go(2+R()*3.4,.75,.2),g:1.2,dr:5,s:.08*m,gs:.9*m,c:[.3+R()*.08,.011,.01],a:.5,t:.24+R()*.3,T:.5});
  for(let i=0;i<8+pw*9;i++){const f=R();this.spawn({p:[...o],v:go(2.2+f*5.5,.6+(1-f)*1.5,.7+R()*.9),g:13,s:.012+R()*R()*.026,gs:0,c:[.3+R()*.08,.01,.009],a:.96,t:.4+R()*.45,T:.6,k:1,st:1})}}
 sparks(p,n,k,v=4.6,l=.36,s=.013){for(let i=0;i<k;i++){const f=R();this.spawn({p:[...p],v:[n[0]*v*(.4+f)+rnd(v*.7),n[1]*v*(.4+f)+rnd(v*.7)+1.2,n[2]*v*(.4+f)+rnd(v*.7)],g:14,dr:1.2,s:s*(.6+R()*.8),gs:0,c:[5,2.9,.95],a:1,t:l*(.35+R()*.8),T:l,add:1,st:1,bo:.35})}}
 // a bullet into something. col: what colour it is there
 impact(p,n,kind,col){const out=(k,s,u=0)=>[n[0]*k+rnd(s),n[1]*k+rnd(s)+u,n[2]*k+rnd(s)],far=this.cam?Math.hypot(p[0]-this.cam.x,p[2]-this.cam.z):0,few=far>26?.4:far>13?.7:1;
  if(kind=='flesh')return this.gore(p,n.map(v=>-v),1);
  if(kind=='helm'){this.light(p,[1,.75,.4],1.6,.07);this.spawn({p:[...p],v:[0,0,0],g:0,s:.4,gs:0,c:[4,4,4],a:1,t:.045,T:.045,k:3,add:1});this.sparks(p,n,7,4.8,.3,.012);/* the dink: long blue white streaks fan out over the helmet */for(let i=0;i<11;i++){const a=(i/10-.5)*2.1+rnd(.12),c=Math.cos(a),w=7+R()*9,sx=n[2],sz=-n[0],h=Math.hypot(sx,sz)||1;this.spawn({p:[...p],v:[(sx/h)*Math.sin(a)*w+n[0]*w*.35,c*w,(sz/h)*Math.sin(a)*w+n[2]*w*.35],g:9,dr:1.5,s:.016+R()*.014,gs:0,c:i%4?[2.1,4.6,5.4]:[5,5,5],a:1,t:.07+R()*.1,T:.17,add:1,st:1})}return}
  const M=MAT[kind]||MAT.stone,q=p.map((v,i)=>v+n[i]*.02),b=(col||(kind=='wood'?[.45,.3,.17]:kind=='metal'?[.4,.4,.42]:[.6,.56,.48])),pale=b.map(v=>Math.min(.88,v*.78+.2)),d=M.d;
  if(kind=='metal'){this.light(p,[1,.7,.35],1,.06);this.spawn({p:q,v:[0,0,0],g:0,s:.2+R()*.1,gs:0,c:[3.4,3.4,3.4],a:1,t:.035,T:.035,k:3,add:1});this.sparks(q,n,Math.round((9+R()*9)*few));this.spawn({p:[...q],v:out(.7,.15,.25),g:-.2,dr:2,s:.05,gs:.5,c:[.5,.5,.5],a:.24,t:.6,T:.6});return}
  if(kind=='glass'){for(let i=0;i<11*few;i++)this.spawn({p:[...q],v:out(1.8,1.6,.9),g:12,s:.02+R()*.035,gs:0,c:[.9,1,1.05],a:.8,t:.5+R()*.4,T:.8,k:61,m:0,w:rnd(16),bo:.3});return}
  // a fast jet straight out of the wall, then dust that hangs in front of it
  const L=.3+R()*.22,dirt=kind=='sand';if(d>.3){const h=(dirt?.62:.4)*(.8+R()*.5),ax=n.map((v,i)=>(v+rnd(.16)+(dirt&&i==1?.35:0))*h);this.spawn({p:q.map((v,i)=>v+ax[i]*.42),v:n.map(v=>v*.5),g:0,dr:5,s:h*.75,gs:.6,c:pale,a:.75,t:L,T:L,k:pick(44,4),ax,gx:1.4})}
  for(let i=0;i<Math.round((2+d*2)*few);i++)this.spawn({p:[...q],v:out(2.4+R()*1.9,.42,.15),g:.3,dr:6,s:.06,gs:1.5*Math.min(1.2,.5+d*.5),c:pale,a:.62,t:.3+R()*.28,T:.55,w:rnd(1)});
  for(let i=0;i<Math.round((1+d*2.2)*few);i++)this.spawn({p:[...q],v:out(.55,.28,.2),g:-.06,dr:1.5,s:.14,gs:.62,c:pale,a:.3*Math.min(1.2,d),t:.9+R()*1,T:1.6,w:rnd(.4)});
  if(kind=='leaf')for(let i=0;i<5;i++)this.spawn({p:[...q],v:out(.8,.9,.3),g:1.6,dr:1.5,s:.05+R()*.03,gs:0,c:[b[0]*.9,b[1],b[2]*.9],a:1,t:1.4,T:1.6,k:59,w:rnd(6),lit:1,m:2});
  // chips: splinters, flakes of stone, crumbs of earth
  for(let i=0;i<M.ch*few;i++){const w=kind=='wood',f=R();this.spawn({p:[...q],v:out(1.2+f*3,1.4,.9+(dirt?1.6:0)),g:12,s:w?.03+R()*.04:.01+R()*R()*.03,gs:0,c:w?b.map(v=>Math.min(1,v*1.25+.08)):b.map(v=>v*(.65+R()*.55)),a:1,t:.5+R()*.6,T:.5,k:w?59:58,m:2,w:rnd(18),bo:w?.2:.3})}
  if(!dirt&&kind!='wood'&&kind!='cloth'&&kind!='leaf'&&R()<.45)this.sparks(q,n,2,3.4,.16,.01)}
 // a bullet hole that fits what was hit
 hole(q,kind,k=1){const M=MAT[kind]||MAT.stone,w=kind=='wood',v=w&&Math.abs(q.n[1])<.7;this.mark(q,pick(...M.m),M.s*(.82+R()*.4)*k,v?rnd(.12)+(R()<.5?0:Math.PI):undefined,kind=='glass'?.85:1)}
 // dust that runs away over the ground from a blast
 ring(p,r,n,c,y){for(let i=0;i<n;i++){const a=(i+R()*.7)/n*6.283,v=r*(2.6+R()*1.5);this.spawn({p:[p[0]+Math.cos(a)*.3,y+.16,p[2]+Math.sin(a)*.3],v:[Math.cos(a)*v,.35+R()*.5,Math.sin(a)*v],g:0,dr:3.2,s:.35*r**.5,gs:1.15*r**.6,c,a:.42,t:.8+R()*.9,T:1.5,w:rnd(.6)})}}
 // an HE grenade
 explode(p){const f=this.S&&this.S.fl?this.S.fl(p[0],p[2],p[1]+.3):p[1],y=f>-50?f:p[1]-.1,lo=this.S&&this.S.low,g=this.ground?this.ground([p[0],y,p[2]]):null,dc=g?g.c.map(v=>Math.min(.8,v*.7+.2)):[.5,.45,.38];
  this.light([p[0],p[1]+.8,p[2]],[1,.62,.3],20,.34);this.mark(g||{p:[p[0],y,p[2]],n:[0,1,0]},pick(24,4),3.1);
  this.spawn({p:[p[0],p[1]+.3,p[2]],v:[0,0,0],g:0,s:6.5,gs:4,c:[4.5,3,1.5],a:1,t:.09,T:.09,k:1,add:1});this.spawn({p:[p[0],p[1]+.35,p[2]],v:[0,0,0],g:0,s:4.4,gs:8,c:[5,5,5],a:1,t:.07,T:.07,k:3,add:1});
  for(let i=0;i<(lo?6:11);i++){const a=R()*6.3,u=R()*.9+.1,v=3.4+R()*4.6;this.spawn({p:[p[0]+Math.cos(a)*.25,p[1]+.25+R()*.3,p[2]+Math.sin(a)*.25],v:[Math.cos(a)*v*(1-u*.4),u*v*.8,Math.sin(a)*v*(1-u*.4)],g:-.4,dr:4.6,s:.9+R()*.4,gs:2.9,c:[.13,.115,.1],a:1,t:.3+R()*.2,T:.5,fr:[16,16],m:3,w:rnd(.8)})}
  for(let i=0;i<(lo?7:15);i++){const a=R()*6.3,v=1.2+R()*3.6;this.spawn({p:[p[0]+rnd(.4),p[1]+.3+R()*.6,p[2]+rnd(.4)],v:[Math.cos(a)*v,.8+R()*2.6,Math.sin(a)*v],g:-.3,dr:2.6,s:1.25,gs:1.7,c:i%3?[.2,.18,.16]:[.36,.31,.25],a:.88,t:1.5+R()*1.5,T:2.3,dl:.05,w:rnd(.5)})}
  this.ring(p,1.6,lo?8:16,dc,y);this.dirt([p[0],y,p[2]],dc,lo?8:20,1);this.sparks([p[0],p[1]+.2,p[2]],[0,.7,0],lo?10:26,9,.55,.03)}
 // clods and jets of earth thrown up from the ground
 dirt(p,c,n,k){for(let i=0;i<5;i++){const h=(1.1+R()*1.1)*k,a=[rnd(.9)*k,h,rnd(.9)*k];this.spawn({p:p.map((v,j)=>v+a[j]*.45),v:[a[0]*1.4,h*1.3,a[2]*1.4],g:3,dr:3,s:1.1*k,gs:1.2,c,a:.85,t:.42+R()*.2,T:.5,k:pick(44,4),ax:a,gx:1})}
  for(let i=0;i<n;i++)this.spawn({p:[p[0]+rnd(.3),p[1]+.1,p[2]+rnd(.3)],v:[rnd(6.5)*k,(3+R()*7)*k,rnd(6.5)*k],g:15,s:(.025+R()*R()*.09)*k,gs:0,c:c.map(v=>v*(.4+R()*.5)),a:1,t:1+R()*.9,T:.9,k:58,m:2,w:rnd(14),bo:.3})}
 // the bomb
 c4(p){const y=p[1]||0,g=this.ground?this.ground([p[0],y,p[2]]):null,dc=g?g.c.map(v=>Math.min(.8,v*.7+.2)):[.5,.45,.38],lo=this.S&&this.S.low,q=lo?.5:1;
  this.light([p[0],y+3,p[2]],[1,.6,.28],150,1.3);this.mark(g||{p:[p[0],y,p[2]],n:[0,1,0]},pick(24,4),9);
  this.spawn({p:[p[0],y+2,p[2]],v:[0,0,0],g:0,s:42,gs:30,c:[4.5,3.1,1.7],a:1,t:.22,T:.22,k:1,add:1});this.spawn({p:[p[0],y+2,p[2]],v:[0,0,0],g:0,s:22,gs:40,c:[5,5,5],a:1,t:.13,T:.13,k:3,add:1});
  for(let i=0;i<34*q;i++){const a=R()*6.3,u=R(),v=9+R()*17;this.spawn({p:[p[0]+Math.cos(a)*.8,y+.6+R()*1.4,p[2]+Math.sin(a)*.8],v:[Math.cos(a)*v*(1-u*.5),u*v*.85,Math.sin(a)*v*(1-u*.5)],g:-1.4,dr:2.6,s:3.2+R()*1.8,gs:5.4,c:[.12,.105,.095],a:1,t:.95+R()*.75,T:1.6,fr:[16,16],m:3,w:rnd(.6),dl:R()*.12})}
  for(let i=0;i<34*q;i++){const a=R()*6.3,v=3+R()*10,h=R();this.spawn({p:[p[0]+rnd(2),y+1+h*4,p[2]+rnd(2)],v:[Math.cos(a)*v,2+h*7,Math.sin(a)*v],g:-.5,dr:1.5,s:3.4,gs:2.7,c:i%3?[.16,.15,.14]:[.3,.26,.21],a:.78,t:3.4+R()*3.6,T:5.4,dl:.25+R()*.35,w:rnd(.3)})}
  for(let k=0;k<3;k++)this.ring(p,4+k*2.4,18*q,dc,y);this.dirt([p[0],y,p[2]],dc,50*q,2.4);this.sparks([p[0],y+1,p[2]],[0,.9,0],70*q,19,1.5,.07);
  for(let i=0;i<30*q;i++)this.spawn({p:[p[0]+rnd(5),y+2+R()*5,p[2]+rnd(5)],v:[rnd(3),2+R()*4,rnd(3)],g:.7,dr:.8,s:.05+R()*.05,gs:0,c:[5,2,.5],a:1,t:2+R()*2.6,T:3,k:56,m:0,add:1,fl:1})}
 // a flashbang going off
 pop(p){this.light([p[0],p[1]+.3,p[2]],[1,.98,.95],38,.24);this.spawn({p:[...p],v:[0,0,0],g:0,s:7,gs:6,c:[5,5,5.2],a:1,t:.13,T:.13,k:1,add:1});this.spawn({p:[...p],v:[0,0,0],g:0,s:5,gs:3,c:[7,7,7.4],a:1,t:.1,T:.1,k:63,m:0,add:1});
  for(let i=0;i<22;i++)this.spawn({p:[...p],v:[rnd(7),rnd(7)+2,rnd(7)],g:9,dr:2,s:.022,gs:0,c:[5,5,5],a:1,t:.2+R()*.35,T:.4,add:1,st:1});for(let i=0;i<8;i++)this.spawn({p:[...p],v:[rnd(2.4),rnd(1.6)+.7,rnd(2.4)],g:-.15,dr:3,s:.3,gs:1.1,c:[.72,.72,.74],a:.42,t:.9+R()*.9,T:1.5,w:rnd(.6)})}
 // a bottle breaks and the petrol goes up
 whoosh(p,glass){for(let i=0;i<7;i++){const a=R()*6.3,v=1.5+R()*2.6;this.spawn({p:[p[0],p[1]+.2,p[2]],v:[Math.cos(a)*v,1.6+R()*2.4,Math.sin(a)*v],g:-1,dr:3,s:.6,gs:2.4,c:[.13,.12,.11],a:.95,t:.42+R()*.2,T:.6,fr:[16,16],m:3,w:rnd(.7)})}this.light([p[0],p[1]+1,p[2]],[1,.55,.2],14,.4);if(glass)for(let i=0;i<16;i++)this.spawn({p:[p[0],p[1]+.1,p[2]],v:[rnd(4),1+R()*3,rnd(4)],g:12,s:.02+R()*.045,gs:0,c:[.55,.75,.5],a:.8,t:.6+R()*.5,T:.9,k:61,m:0,w:rnd(16),bo:.3});this.sparks(p,[0,.6,0],12,4,.6,.016)}
 // k: 0 rifle, 1 pistol, 2 shotgun, 3 sniper, 4 a grenade's spoon
 shell(p,v,k=0){if(this.sh.length>=this.SM)this.sh.shift();this.sh.push({p:[...p],v:[...v],r:R()*6,w:rnd(26)+8,t:5,k})}
 // somebody else's gun
 muzzle(p,d,s=1){this.light(p,[1,.68,.36],2.9*s,.05);const z=s*(.85+R()*.35);this.spawn({p:p.map((v,i)=>v+d[i]*.07),v:[0,0,0],g:0,s:.42*z,gs:0,c:[2.6,2.6,2.7],a:1,t:.04,T:.04,k:3,add:1});this.spawn({p:p.map((v,i)=>v+d[i]*.24*z),v:[0,0,0],g:0,s:.26*z,gs:0,c:[2.5,2.5,2.6],a:1,t:.04,T:.04,k:pick(52,4),m:1,add:1,ax:d.map(v=>v*.52*z)});
  for(let i=0;i<2;i++)this.spawn({p:p.map((v,j)=>v+d[j]*.1),v:[d[0]*(1+R()*1.6)+rnd(.25),.3+rnd(.2),d[2]*(1+R()*1.6)+rnd(.25)],g:-.3,dr:3,s:.09,gs:.6,c:[.62,.62,.63],a:.2,t:.5+R()*.4,T:.8})}
 // your own gun, in front of your eyes. m: the muzzle in the picture of the gun, d where it points, s size, quiet: a silencer
 own(m,d,s,quiet){const z=s*(.85+R()*.4),q=this.vq;q.length=0;if(quiet){q.push([m[0]+d[0]*.02,m[1]+d[1]*.02,m[2]+d[2]*.02,.045*z,1.1,.5,R()*6.3,pick(48,4),1,0,0,0]);return}
  q.push([m[0]+d[0]*.025,m[1]+d[1]*.025,m[2]+d[2]*.025,.215*z,2.5,1,R()*6.3,pick(48,4),1,0,0,0]);q.push([m[0]+d[0]*.02,m[1]+d[1]*.02,m[2]+d[2]*.02,.07*z,4.5,.9,0,63,0,0,0,0]);const l=.3*z;q.push([m[0]+d[0]*l*.46,m[1]+d[1]*l*.46,m[2]+d[2]*l*.46,.15*z,2.4,1,0,pick(52,4),1,d[0]*l,d[1]*l,d[2]*l]);q.push([m[0],m[1],m[2]+.01,.32*z,.55,.6,0,56,0,0,0,0]);
  for(let i=0;i<4;i++){const a=R()*6.3,k=.35+R()*.3,e=[d[0]+Math.cos(a)*k,d[1]+Math.sin(a)*k,d[2]],b=.05+R()*.1,h=.03+R()*.05;q.push([m[0]+e[0]*b,m[1]+e[1]*b,m[2]+e[2]*b,.0028,4,1,0,57,0,e[0]*h,e[1]*h,e[2]*h])}}
 step(dt,S,cam,life){this.S=S;this.cam=cam;this.B.t.value+=dt;NOW.value=S.now/1000%1e3;const{add,alp}=this,F=S.fl;add.begin();alp.begin();if(life)life();
  {const v=this.vf;v.begin();if(S.vm&&S.vm.flash>0)for(const q of this.vq)v.put(q[0],q[1],q[2],q[3],q[4]*(q[7]==56?1:1),q[4]*(q[7]==56?.6:1),q[4]*(q[7]==56?.28:1),q[5]*Math.min(1,.35+S.vm.flash*26),q[6],q[7],1,q[8],q[9],q[10],q[11]);v.end()}
  for(let i=this.P.length-1;i>=0;i--){const q=this.P[i];if(q.dl>0){q.dl-=dt;continue}if((q.t-=dt)<=0){this.P[i]=this.P[this.P.length-1];this.P.pop();continue}q.v[1]-=q.g*dt;const dr=q.dr?Math.exp(-q.dr*dt):1;for(let k=0;k<3;k++){q.v[k]*=dr;q.p[k]+=q.v[k]*dt}
   if(q.g>0){const G=F?Math.max(-9,F(q.p[0],q.p[2],q.p[1])):0;if(q.p[1]<G+.015){q.p[1]=G+.015;const b=q.bo||.2;q.v[1]=Math.abs(q.v[1])*b;q.v[0]*=.55;q.v[2]*=.55;if(q.w)q.w*=.5;if(q.v[1]<.35){q.v[1]=0;q.g=0;q.v[0]=q.v[2]=0;q.w=0}}}
   const f=q.t/q.T;q.s+=q.gs*dt*(q.dr?Math.min(1,f):1);if(q.w)q.r+=q.w*dt;const to=q.add?add:alp,o=Math.min(1,f*(q.m>=2&&q.m<3&&q.gs?1.35:2.2))*q.a*(q.fl?.6+.4*Math.sin(q.t*23+q.r):1);
   if(q.st){const l=Math.hypot(...q.v)+.001,h=Math.min(.34,Math.max(q.s*2.2,l*(q.add?.034:.018)))/l;to.put(q.p[0],q.p[1],q.p[2],q.s,q.c[0],q.c[1],q.c[2],o,0,57,1,0,q.v[0]*h,q.v[1]*h,q.v[2]*h);continue}
   if(q.ax){if(q.gx){const e=1+q.gx*dt*f;for(let k=0;k<3;k++)q.ax[k]*=e}to.put(q.p[0],q.p[1],q.p[2],q.s,q.c[0],q.c[1],q.c[2],o,0,q.k,q.as,q.m,q.ax[0],q.ax[1],q.ax[2]);continue}
   const k=q.fr?q.fr[0]+Math.min(q.fr[1]-1.02,Math.max(0,1-f)*q.fr[1]):q.k;to.put(q.p[0],q.p[1],q.p[2],q.s,q.c[0],q.c[1],q.c[2],o,q.r,k,q.as,q.m)}
  // a fire is a list of cells of floor that burn: [x, y, z, when it caught, how far out 0..1]. it runs outwards from where the bottle broke, stands up in flames, throws embers and lights the walls
  for(const f of S.fires){const nw=S.now/1000,cs=f.cells||(f.cells=[[f.x,f.y||0,f.z,0,0]]),nc=cs.length,fy=f.y||0;f.age=(f.age||0)+dt;if(!f.sh){f.sh=1;this.whoosh([f.x,fy,f.z],f.tm!='CT')}const o=Math.min(1,f.t/1.4),far=Math.hypot(f.x-cam.x,f.z-cam.z),per=S.low?1:far>26?1:far>13?2:3;
   if(!f.sc&&f.age>.7){f.sc=1;for(let k=0;k<nc;k+=3){const c=cs[k];this.mark(this.ground&&this.ground([c[0],c[1],c[2]])||{p:[c[0],c[1],c[2]],n:[0,1,0]},pick(28,2),1.9)}}
   const fl=.82+.12*Math.sin(nw*13+f.x)+.1*Math.sin(nw*21.7+f.z);this.L.push({p:[f.x+Math.sin(nw*5)*.3,fy+1.1,f.z+Math.cos(nw*4.3)*.3],c:[1,.46,.14],s:7*fl*o*Math.min(1,f.age*2),t:.001,T:.001,keep:1});
   for(let k=0;k<nc;k++){const c=cs[k],g=sm((f.age-c[3])/.35);if(g<=0)continue;const u=c[4];if(k%(S.low?4:2)==0)add.put(c[0],c[1]+.25,c[2],2.3,1.5,.34,.04,.2*o*fl*g,0,56);
    for(let j=0;j<per;j++){const h=(k*.618+j*.377+f.x)%1,h2=(k*.414+j*.71+f.z)%1,a=k*2.4+j*2.3,r=j?.3:.08,wob=Math.sin(nw*1.9+k*1.7+j)*.05,ht=(1.7-u*.8)*(.62+.6*Math.abs(h2))*(.86+.14*Math.sin(nw*2.7+k+j))*o**.6*g*(j==2?.55:j?.8:1),w=ht*(.8+.25*Math.abs(h)),X=c[0]+Math.cos(a)*r+wob,Z=c[2]+Math.sin(a)*r;
     alp.put(X,c[1]+ht*.5-.1,Z,w,1.75,1.75,1.75,.96*Math.min(1,g*1.4)*Math.min(1,o*1.3),0,(nw*(17+Math.abs(h)*8)+Math.abs(h2)*16)%16,(Math.abs(h)<.5?-1:1)*ht/w,11)}}
   if(R()<dt*nc*.55){const c=cs[R()*nc|0];this.spawn({p:[c[0]+rnd(.3),c[1]+.4,c[2]+rnd(.3)],v:[rnd(.7),1.8+R()*1.9,rnd(.7)],g:-.5,dr:.6,s:.018+R()*.016,gs:0,c:[6,2.4,.5],a:1,t:.8+R()*1,T:1.2,k:56,m:0,add:1,fl:1})}
   if(R()<dt*nc*.4*o){const c=cs[R()*nc|0];this.spawn({p:[c[0]+rnd(.4),c[1]+1.15,c[2]+rnd(.4)],v:[rnd(.25),1.6,rnd(.25)],g:-.2,dr:.35,s:.7,gs:.9,c:[.09,.08,.072],a:.6*o,t:2.4,T:2.4,w:rnd(.5)})}}
  add.end();alp.end();
  // tracers: the bullet flies as a pale streak and leaves an orange trail from the gun to the hole, there for about a fifth of a second. Painted over the picture and not added to it, or nobody would see it in front of a sunny wall
  const c=new T.Vector3(),d=new T.Vector3(),e=new T.Vector3();let n=0;for(let i=S.tracers.length-1;i>=0;i--){const t=S.tracers[i],l=t.len||(t.len=Math.hypot(t.b[0]-t.a[0],t.b[1]-t.a[1],t.b[2]-t.a[2])||.1);/* however slow the game runs, every one is seen once */t.p=t.p==null?Math.min(dt*700,l*.6):t.p+dt*700;t.o=(performance.now()-(t.n??=performance.now()))/1000;const f=t.o/.22,s1=Math.min(l,t.p),s0=l*Math.max(0,f*1.25-.25)**2*.6,al=(t.k??1)*(1-Math.max(0,f)**1.6),hot=Math.max(0,1-t.o/.09);if(f>=1||l<1.2||n>=this.TM){S.tracers.splice(i,1);continue}
   d.set(t.b[0]-t.a[0],t.b[1]-t.a[1],t.b[2]-t.a[2]);for(const[j,s]of[[0,s0],[1,s1]]){const x=t.a[0]+d.x*s/l,y=t.a[1]+d.y*s/l,z=t.a[2]+d.z*s/l;c.set(x-cam.x,y-cam.y,z-cam.z);e.crossVectors(c,d).normalize().multiplyScalar(Math.min(Math.max(.016,c.length()*.0044),c.length()*.0066)*(.5+.5*al));for(const k of[-1,0,1]){const q=n*6+j*3+k+1;this.tp.setXYZ(q,x+e.x*k,y+e.y*k,z+e.z*k);if(j)this.tc.setXYZW(q,2.3+hot*1.6,.78+hot*2.2,.1+hot*1.7,k?0:al);else this.tc.setXYZW(q,2.2,.62+hot*.7,.08+hot*.3,k?0:al*.8)}}n++}
  this.tg.setDrawRange(0,n*12);this.tm.visible=n>0;this.tp.needsUpdate=this.tc.needsUpdate=true;
  // shells
  const m=new T.Matrix4(),q=new T.Quaternion(),u=new T.Euler();let k=0;for(let i=this.sh.length-1;i>=0;i--){const s=this.sh[i];if((s.t-=dt)<0){this.sh.splice(i,1);continue}if(s.p[1]>.01||s.v[1]>0){s.v[1]-=16*dt;for(let j=0;j<3;j++)s.p[j]+=s.v[j]*dt;s.r+=s.w*dt;const G=F?Math.max(-9,F(s.p[0],s.p[2],s.p[1])):0;if(s.p[1]<G+.01){s.p[1]=G+.01;s.v[1]*=-.35;s.v[0]*=.5;s.v[2]*=.5;s.w*=.4;if(s.v[1]<.4)s.v[1]=0}}u.set(s.r,s.r*.7,1.57);const z=SHELL[s.k||0];m.compose(c.set(...s.p),q.setFromEuler(u),e.set(z[0],z[1],z[0]));this.sm.setMatrixAt(k,m);this.sm.setColorAt(k++,z[2])}this.sm.count=k;if(this.sm.instanceColor)this.sm.instanceColor.needsUpdate=true;this.sm.instanceMatrix.needsUpdate=true}}
