// Smoke that fills the space it is in. A cloud grows cell by cell from where the grenade popped, round corners and through doors but never through a wall.
// Bullets punch holes that close again, explosions blow a big gap. What you see and what bots can see through come from the same cells.
import * as T from'three';
export const H=.4,NX=32,NY=19,NZ=32;const N=NX*NY*NZ,FAR=8,CAP=2350,id=(i,j,k)=>(k*NY+j)*NX+i,sm=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
const hash=(i,j,k)=>{let n=Math.imul(i*374761393+j*668265263+k*1274126177^0x5bf03635,1274126177);n^=n>>>15;n=Math.imul(n,2246822519);return((n^n>>>13)>>>0)/4294967296};
// the 26 ways out of a cell, with their lengths; going up costs a little more
const DIRS=[];for(let c=-1;c<2;c++)for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if(a||b||c)DIRS.push([a,b,c,Math.hypot(a,b*(b>0?1.16:1),c)*H]);
// ---------- one cloud: where the smoke gets to, and when ----------
export class Cloud{
 // env: boxes near(lo,hi) -> [[lo,hi]..], floor(x,z), sun(x,y,z) -> 0..1
 constructor(x,y,z,env,tint){this.env=env;this.tint=tint||[1,1,1];const g=env.floor(x,z);y=Math.max(y,g+.02)+.24;this.c=[x,y,z];const s=[NX>>1,4,NZ>>1];this.o=[x-(s[0]+.5)*H,y-(s[1]+.5)*H,z-(s[2]+.5)*H];this.hi=[this.o[0]+NX*H,this.o[1]+NY*H,this.o[2]+NZ*H];
  this.box=env.near(this.o,this.hi);this.t=new Float32Array(N).fill(99);this.done=new Uint8Array(N);this.face=new Int8Array(N*3);this.n=0;this.max=0;this.sun=new Map();this.data=new Uint8Array(N*2);for(let i=0;i<N;i++)this.data[i*2]=255;
  this.hp=[];this.t[id(...s)]=0;this.push(0,id(...s));this.grown=false;this.dirty=true;this.age=0;this.left=18}
 push(c,i){const h=this.hp;let k=h.length;h.push([c,i]);while(k){const p=k-1>>1;if(h[p][0]<=c)break;h[k]=h[p];k=p}h[k]=[c,i]}
 pop(){const h=this.hp,r=h[0],l=h.pop();if(h.length){let k=0;for(;;){let c=k*2+1;if(c>=h.length)break;if(c+1<h.length&&h[c+1][0]<h[c][0])c++;if(h[c][0]>=l[0])break;h[k]=h[c];k=c}h[k]=l}return r}
 // is the way from this cell to the next one along an axis free?
 open(i,j,k,ax){const q=id(i,j,k)*3+ax;let f=this.face[q];if(f)return f>0;const p=[this.o[0]+(i+.5)*H,this.o[1]+(j+.5)*H,this.o[2]+(k+.5)*H],a=(ax+1)%3,b=(ax+2)%3;f=1;for(const[l,h]of this.box)if(p[a]>l[a]&&p[a]<h[a]&&p[b]>l[b]&&p[b]<h[b]&&p[ax]+H>l[ax]&&p[ax]<h[ax]){f=-1;break}
  if(f>0){const e=[...p];e[ax]+=H;if(e[1]<this.env.floor(e[0],e[2])+.01||p[1]<this.env.floor(p[0],p[2])+.01)f=-1}this.face[q]=f;return f>0}
 edge(i,j,k,ax,d){return d>0?this.open(i,j,k,ax):ax==0?this.open(i-1,j,k,0):ax==1?this.open(i,j-1,k,1):this.open(i,j,k-1,2)}
 // a slanted step needs a way round every corner it cuts
 way(i,j,k,a,b,c){if(a&&!(this.edge(i,j,k,0,a)&&(!b||this.edge(i+a,j,k,1,b))&&(!c||this.edge(i+a,j+b,k,2,c))))return false;if(b&&!(this.edge(i,j,k,1,b)&&(!c||this.edge(i,j+b,k,2,c))&&(!a||this.edge(i,j+b,k+c,0,a))))return false;return!c||this.edge(i,j,k,2,c)&&(!a||this.edge(i,j,k+c,0,a))&&(!b||this.edge(i+a,j,k+c,1,b))}
 grow(n){const E=this.env;while(n-->0&&this.hp.length&&this.n<CAP){const[c,q]=this.pop();if(this.done[q]){n++;continue}this.done[q]=1;this.n++;if(c>this.max)this.max=c;const i=q%NX,j=(q/NX|0)%NY,k=q/(NX*NY)|0;
   for(const[a,b,d,l]of DIRS){const I=i+a,J=j+b,K=k+d;if(I<1||J<0||K<1||I>NX-2||J>NY-2||K>NZ-2)continue;const e=id(I,J,K);if(this.done[e])continue;const v=c+l*(.9+.2*hash(I,J,K));if(v>=this.t[e]||v>FAR-.4||!this.way(i,j,k,a,b,d))continue;this.t[e]=v;this.push(v,e)}
   const s=(i>>1)+(j>>1)*64+(k>>1)*4096;let u=this.sun.get(s);if(u===undefined)this.sun.set(s,u=E.sun(this.o[0]+((i|1)+0)*H,this.o[1]+((j|1)+0)*H,this.o[2]+((k|1)+0)*H));this.data[q*2]=Math.min(254,c/FAR*255);this.data[q*2+1]=u*255;
   // spill a little into the walls next to it, so no gap shows along them
   for(const[a,b,d]of DIRS){const e=id(i+a,j+b,k+d);if(e<0||e>=N||this.done[e])continue;const w=Math.min(254,(c+.12)/FAR*255);if(w<this.data[e*2]&&!(Math.abs(a)+Math.abs(b)+Math.abs(d)==1&&this.edge(i,j,k,a?0:b?1:2,a||b||d))){this.data[e*2]=w;this.data[e*2+1]=u*255}}
   this.dirty=true}
  if(!this.hp.length||this.n>=CAP){this.grown=true;this.hp=[]}}
 // how far the smoke has got: a fast bloom, a slow last push, then it thins from the outside
 get front(){const a=this.age,m=Math.max(this.max,3.4);return m*(1-Math.exp(-a*3.4))*(.94+.06*sm(a/4))-(1-this.keep)*m*.55}
 get keep(){return sm(this.left/3.2)}
 step(dt){this.age+=dt;if(!this.grown)this.grow(this.age<.1?380:260)}
 // thickness of the smoke at a point, 0..1
 at(x,y,z,F){const i=Math.floor((x-this.o[0])/H),j=Math.floor((y-this.o[1])/H),k=Math.floor((z-this.o[2])/H);if(i<0||j<0||k<0||i>=NX||j>=NY||k>=NZ)return 0;const q=id(i,j,k);return this.done[q]?sm((F-this.t[q]-.2)/.7):0}}
// ---------- what bullets and blasts do to every cloud ----------
export const holes=[],blasts=[];
export const holeR=h=>h.r*Math.min(1,h.t/.04)*(1-sm((h.t-.35)/1.1));
export const blastR=b=>b.r*(1-Math.exp(-b.t*16))*(1-sm((b.t-.7)/2.1));
const segBox=(a,b,lo,hi)=>{let s=0,e=1;for(let k=0;k<3;k++){const d=b[k]-a[k];if(Math.abs(d)<1e-6){if(a[k]<lo[k]||a[k]>hi[k])return null;continue}let u=(lo[k]-a[k])/d,v=(hi[k]-a[k])/d;if(u>v)[u,v]=[v,u];s=Math.max(s,u);e=Math.min(e,v)}return s<=e?[s,e]:null};
const lineD=(p,a,b)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=d[0]**2+d[1]**2+d[2]**2||1,t=Math.max(0,Math.min(1,((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1]+(p[2]-a[2])*d[2])/l));return Math.hypot(p[0]-a[0]-d[0]*t,p[1]-a[1]-d[1]*t,p[2]-a[2]-d[2]*t)};
export function shot(clouds,a,b,r=.33){const l=holes[holes.length-1];if(l&&!l.t&&Math.hypot(l.a[0]-a[0],l.a[1]-a[1],l.a[2]-a[2])<.02){l.r=Math.min(.62,l.r+.06);return}for(const c of clouds)if(c.cloud&&segBox(a,b,c.cloud.o,c.cloud.hi)){if(holes.length>=16)holes.shift();holes.push({a:[...a],b:[...b],t:0,r});return}}
export function blast(clouds,p,r=4.4){for(const c of clouds)if(c.cloud&&Math.hypot(...c.cloud.c.map((v,i)=>v-p[i]))<r+5.5){if(blasts.length>=3)blasts.shift();blasts.push({p:[...p],t:0,r});return}}
export function stepAll(clouds,dt){for(const s of clouds)if(s.cloud){s.cloud.left=s.t;s.cloud.step(dt)}for(let i=holes.length-1;i>=0;i--)if((holes[i].t+=dt)>1.5)holes.splice(i,1);for(let i=blasts.length-1;i>=0;i--)if((blasts[i].t+=dt)>2.9)blasts.splice(i,1)}
// does smoke hide b from a? about 70 cm of thick smoke is enough
export function hides(clouds,a,b){let sum=0;const L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])||1;for(const s of clouds){const c=s.cloud;if(!c||c.age<.12)continue;const r=segBox(a,b,c.o,c.hi);if(!r)continue;const F=c.front,k=.35+.65*c.keep,hs=holes.filter(h=>segBox(h.a,h.b,c.o,c.hi));for(let d=r[0]*L+.15;d<r[1]*L;d+=.3){const p=[a[0]+(b[0]-a[0])*d/L,a[1]+(b[1]-a[1])*d/L,a[2]+(b[2]-a[2])*d/L];let v=c.at(...p,F);if(v<=.01)continue;for(const h of hs){const q=holeR(h);if(q>.02)v*=sm((lineD(p,h.a,h.b)-q*.55)/(q*.5))}for(const h of blasts){const q=blastR(h);if(q>.05)v*=sm((Math.hypot(p[0]-h.p[0],p[1]-h.p[1],p[2]-h.p[2])-q*.7)/(q*.35))}if((sum+=v*k*.3)>.68)return true}}return false}

// ---------- drawing ----------
// lumpy noise that repeats: big billows in red, small ones in green
let noiseT=null;function noise(){if(noiseT)return noiseT;const S=32,d=new Uint8Array(S*S*S*2),cells=n=>{const P=new Float32Array(n*n*n*3);for(let i=0;i<n*n*n;i++){P[i*3]=hash(i,n,1);P[i*3+1]=hash(i,n,2);P[i*3+2]=hash(i,n,3)}return(x,y,z)=>{x*=n;y*=n;z*=n;const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);let m=9;for(let c=-1;c<2;c++)for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const i=((X+a+n)%n+((Y+b+n)%n+(Z+c+n)%n*n)*n)*3,u=X+a+P[i]-x,v=Y+b+P[i+1]-y,w=Z+c+P[i+2]-z,e=u*u+v*v+w*w;if(e<m)m=e}return Math.sqrt(m)}},A=cells(3),B=cells(6),C=cells(8),D=cells(13);
 for(let k=0,q=0;k<S;k++)for(let j=0;j<S;j++)for(let i=0;i<S;i++,q+=2){const x=(i+.5)/S,y=(j+.5)/S,z=(k+.5)/S;d[q]=Math.max(0,Math.min(255,(A(x,y,z)*.68+B(x,y,z)*.32)*265-18));d[q+1]=Math.max(0,Math.min(255,(C(x,y,z)*.6+D(x,y,z)*.4)*265-18))}
 const t=noiseT=new T.Data3DTexture(d,S,S,S);t.format=T.RGFormat;t.type=T.UnsignedByteType;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t}
const VS='varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}';
const FS=`precision highp float;precision highp sampler3D;varying vec3 wp;uniform sampler3D vol,ns;uniform sampler2D dp;uniform vec2 px,nf,fg;uniform vec3 bo,bs,ce,fw,sD,sC,aU,aD,tn,fc;uniform float F,K,tm,st;uniform vec4 ha[16],hb[16],bl[3],pl[3];uniform vec3 pc[3];uniform int hn,bn;
float vz(float d){d=d*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x));}
void main(){vec3 rd=normalize(wp-ce),iv=1./rd,a=(bo-ce)*iv,b=(bo+bs-ce)*iv,mn=min(a,b),mx=max(a,b);float t0=max(max(mn.x,mn.y),max(mn.z,0.)),t1=min(mx.x,min(mx.y,mx.z));vec2 uv=gl_FragCoord.xy*px;float de=texture2D(dp,uv).r;if(de<.026)discard;t1=min(t1,vz(de)/max(.05,dot(rd,fw)));if(t1<=t0)discard;
 // a different start for every pixel hides the steps
 float jt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float t=t0+st*jt;vec3 col=vec3(0.);float A=0.;vec3 wd=vec3(tm*.045,-tm*.03,tm*.03),is=1./bs;
 float ph=pow(max(0.,dot(rd,sD)),5.)*.5;bool fine=false;
 for(int i=0;i<STEPS;i++){if(t>t1||A>.985)break;vec3 p=ce+rd*t;vec3 q=(p-bo)*is;vec2 v=textureLod(vol,q,0.).rg;float e=F-v.r*8.;
  if(e<-.35){t+=max(st,min(-e*.55,1.2));continue;}
  float n=textureLod(ns,p*.17+wd,0.).r,m=textureLod(ns,p*.47-wd*1.7,0.).g;float g=e-n*1.3-m*.5+.42;
  float s=A<.6?st*.5:st;
  if(g>0.){if(!fine){/* the first touch of the cloud: go back half a step so its surface is where it should be */fine=true;t-=s*.5;continue;}
   float d=smoothstep(0.,.55,g);
   for(int h=0;h<hn;h++){vec3 o=p-ha[h].xyz;float r=ha[h].w;d*=smoothstep(r*.5,r,length(o-hb[h].xyz*clamp(dot(o,hb[h].xyz)*hb[h].w,0.,1.))+(m-.4)*r*.5);}
   for(int h=0;h<bn;h++)d*=smoothstep(bl[h].w*.66,bl[h].w,length(p-bl[h].xyz)+(n-.45)*bl[h].w*.42);
   if(d>.004){/* sun: the side that faces it is bright, billows throw shade on each other. sky: from above, less the deeper it has to go */
    vec3 ps=p+sD*.55;float g1=F-textureLod(vol,(ps-bo)*is,0.).r*8.-textureLod(ns,ps*.17+wd,0.).r*1.3-textureLod(ns,ps*.47-wd*1.7,0.).g*.5+.42;
    float dl=clamp((g-g1)*.62+.5,0.,1.);vec3 L=sC*v.g*((.06+.94*dl*dl)*exp(-max(0.,g1)*.85)+ph*exp(-g*2.6))+mix(aD,aU,clamp(.18+.5*exp(-max(0.,g-.05)*.9)+.5*clamp(.5-(textureLod(vol,q+vec3(0.,.5,0.)*is,0.).r-v.r)*-6.,0.,1.),0.,1.))*(.6+.5*n);
    for(int h=0;h<3;h++)if(pl[h].w>0.){vec3 l=pl[h].xyz-p;float d2=dot(l,l);L+=pc[h]*pl[h].w*.42*exp(-sqrt(d2)*.75)/(.35+d2);}
    float al=1.-exp(-d*K*min(s,t1-t+.02));col+=(1.-A)*al*L*tn;A+=(1.-A)*al;}}
  t+=s;}
 if(A<.004)discard;float k=A>.985?1./A:1.;col=mix(col,fc*A,smoothstep(fg.x,fg.y,t));gl_FragColor=vec4(col*k,A*k);}`;
const QV='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
// how many steps a ray takes through a cloud, and how long they are
const STEP={low:[20,.55],medium:[30,.38],high:[44,.27],ultra:[64,.19]};
export class SmokeView{
 constructor(){this.box=new T.BoxGeometry(1,1,1);this.sc=new T.Scene();this.pool=[];this.q=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:QV,fragmentShader:'varying vec2 u;uniform sampler2D t;uniform vec2 p;void main(){vec4 c=(texture2D(t,u+p)+texture2D(t,u-p)+texture2D(t,u+vec2(p.x,-p.y))+texture2D(t,u+vec2(-p.x,p.y)))*.25;if(c.a<.004)discard;gl_FragColor=vec4(c.rgb/c.a,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*c.a,c.a);}',uniforms:{t:{value:null},p:{value:new T.Vector2()}},transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}));this.q.frustumCulled=false;this.qs=new T.Scene();this.qs.add(this.q);this.qc=new T.OrthographicCamera(-1,1,1,-1,0,1);this.dm=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide});this.fr=new T.Frustum();this.m4=new T.Matrix4()}
 mat(steps){const m=new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS.replace('STEPS',steps),side:T.BackSide,transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,toneMapped:false,uniforms:{vol:{value:null},ns:{value:noise()},dp:{value:null},px:{value:new T.Vector2()},nf:{value:new T.Vector2()},fg:{value:new T.Vector2(40,260)},fc:{value:new T.Vector3()},bo:{value:new T.Vector3()},bs:{value:new T.Vector3(NX*H,NY*H,NZ*H)},ce:{value:new T.Vector3()},fw:{value:new T.Vector3()},sD:{value:new T.Vector3()},sC:{value:new T.Vector3()},aU:{value:new T.Vector3()},aD:{value:new T.Vector3()},tn:{value:new T.Vector3(1,1,1)},F:{value:0},K:{value:0},tm:{value:0},st:{value:.3},ha:{value:Array.from({length:16},()=>new T.Vector4())},hb:{value:Array.from({length:16},()=>new T.Vector4())},hn:{value:0},bl:{value:Array.from({length:3},()=>new T.Vector4())},bn:{value:0},pl:{value:Array.from({length:3},()=>new T.Vector4())},pc:{value:Array.from({length:3},()=>new T.Vector3())}}});return m}
 // which clouds are on screen, nearest last
 list(clouds,cam){this.m4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);this.fr.setFromProjectionMatrix(this.m4);const c=cam.position;return clouds.map(s=>s.cloud).filter(c=>c&&c.age>0&&this.fr.intersectsBox(new T.Box3(new T.Vector3(...c.o),new T.Vector3(...c.hi)))).map(q=>[Math.hypot(q.c[0]-c.x,q.c[1]-c.y,q.c[2]-c.z),q]).sort((a,b)=>b[0]-a[0]).map(v=>v[1])}
 // o: light of the map {sunD,sunC,up,dn}, lights near by, quality
 draw(R,L,cam,depth,rt,o){const[steps,st]=STEP[o.q];while(this.pool.length<L.length){const m=new T.Mesh(this.box,this.mat(steps));m.frustumCulled=false;m.steps=steps;this.pool.push(m);this.sc.add(m)}
  this.pool.forEach((m,i)=>{const c=L[i];m.visible=!!c;if(!c)return;if(m.steps!=steps){m.material.dispose();m.material=this.mat(steps);m.steps=steps}m.renderOrder=i;const u=m.material.uniforms;
   if(!c.tex){c.tex=new T.Data3DTexture(c.data,NX,NY,NZ);c.tex.format=T.RGFormat;c.tex.type=T.UnsignedByteType;c.tex.minFilter=c.tex.magFilter=T.LinearFilter;c.tex.unpackAlignment=1;c.dirty=true}if(c.dirty){c.tex.needsUpdate=true;c.dirty=false}
   m.position.set((c.o[0]+c.hi[0])/2,(c.o[1]+c.hi[1])/2,(c.o[2]+c.hi[2])/2);m.scale.set(NX*H,NY*H,NZ*H);u.vol.value=c.tex;u.dp.value=depth;u.px.value.set(1/rt.width,1/rt.height);u.nf.value.set(cam.near,cam.far);u.bo.value.set(...c.o);u.ce.value.copy(cam.position);u.fw.value.set(0,0,-1).transformDirection(cam.matrixWorld);u.sD.value.copy(o.sunD);u.sC.value.set(...o.sunC);{const a=c.amb||(c.amb=o.sample(...c.c));u.aU.value.set(...o.up).multiplyScalar(.12+.88*a[3]);u.aD.value.set(...o.dn).multiplyScalar(.3+.7*a[3]);for(const k of[u.aU.value,u.aD.value]){k.x+=a[0]*.42;k.y+=a[1]*.42;k.z+=a[2]*.42}}u.fg.value.set(...o.fog);u.fc.value.set(...o.fogC);u.tn.value.set(...c.tint);u.F.value=c.front;u.K.value=4.2*(.25+.75*c.keep)*Math.min(1,c.age*5);u.tm.value=o.t%2000;u.st.value=st;
   let n=0;for(const h of holes){const r=holeR(h);if(r<.02||!segBox(h.a,h.b,c.o,c.hi))continue;const d=[h.b[0]-h.a[0],h.b[1]-h.a[1],h.b[2]-h.a[2]];u.ha.value[n].set(...h.a,r);u.hb.value[n++].set(...d,1/(d[0]**2+d[1]**2+d[2]**2||1))}u.hn.value=n;n=0;for(const b of blasts){const r=blastR(b);if(r>.05)u.bl.value[n++].set(...b.p,r)}u.bn.value=n;
   const near=o.lights.map(q=>[q,q.s*(q.keep?1:q.t/q.T)/(3+Math.hypot(q.p[0]-c.c[0],q.p[1]-c.c[1],q.p[2]-c.c[2])**2)]).sort((a,b)=>b[1]-a[1]);for(let i=0;i<3;i++){const e=near[i];if(e&&e[1]>.004){const q=e[0];u.pl.value[i].set(...q.p,q.s*(q.keep?1:q.t/q.T));u.pc.value[i].set(...q.c)}else u.pl.value[i].w=0}});
  R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(this.sc,cam)}
 // over a finished picture, for the qualities that draw straight to the screen
 over(R,rt){const u=this.q.material.uniforms;u.t.value=rt.texture;u.p.value.set(.8/rt.width,.8/rt.height);R.setRenderTarget(null);R.render(this.qs,this.qc)}
 // builds the shader while the loading screen is up, so the first smoke of a match does not make the picture stop
 warm(R,cam,rt,q,hi){const[steps]=STEP[q];if(!this.pool.length){const m=new T.Mesh(this.box,this.mat(steps));m.frustumCulled=false;m.steps=steps;this.pool.push(m);this.sc.add(m)}const d=new T.Data3DTexture(new Uint8Array(2),1,1,1);d.format=T.RGFormat;d.unpackAlignment=1;d.needsUpdate=true;this.pool[0].material.uniforms.vol.value=d;const l=[];R.setRenderTarget(rt);l.push(R.compileAsync(this.sc,cam));R.setRenderTarget(null);if(!hi)l.push(R.compileAsync(this.qs,this.qc));return Promise.all(l)}
 free(clouds){for(const c of clouds)if(c.tex){c.tex.dispose();c.tex=null}}}
