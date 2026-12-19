// Turns a map (boxes, roofs, arches) into a handful of merged, textured meshes with baked ambient light.
import * as T from'three';
export const SCALE={sand:7,gravel:4,paving:3.4,plaster:5.5,brick:2.6,block:4.2,concrete:5,metal:4,steel:3,wood:1.7,tiles:3,leaf:2.2,plain:1};
const ROUGH={sand:.97,gravel:.95,paving:.86,plaster:.93,brick:.9,block:.9,concrete:.85,metal:.62,steel:.5,wood:.8,tiles:.75,leaf:.95,plain:.7};
const rgb=(r,g,b)=>[r,g,b],dim=(c,k)=>c.map(v=>v*k),lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
// one look per map. sun = direction to the sun
export const LOOK=[
 {wall:'plaster',ground:'sand',gc:[.92,.62,.36],wc:[[1,.74,.42],[.95,.58,.34],[1,.85,.58]],trim:[.6,.34,.2],roof:'tiles',rc:[.8,.36,.2],shut:[[.08,.42,.44],[.55,.16,.1]],sun:[-.5,.72,-.36],sc:[1,.72,.42],sky:[[.2,.34,.64],[1,.72,.46]],haze:[1,.7,.44],cloud:.35,back:'desert'},
 {wall:'block',ground:'sand',gc:[.8,.42,.25],wc:[[.92,.5,.3],[.84,.4,.27],[.97,.68,.44]],trim:[.44,.2,.14],roof:'wood',rc:[.5,.26,.16],shut:[[.2,.36,.42],[.8,.5,.16]],sun:[.55,.6,-.42],sc:[1,.62,.36],sky:[[.3,.24,.52],[1,.58,.42]],haze:[.98,.55,.38],cloud:.25,back:'desert'},
 {wall:'concrete',ground:'concrete',gc:[.68,.6,.48],wc:[[.92,.84,.68],[.94,.7,.36],[.8,.66,.5]],trim:[.82,.42,.12],roof:'metal',rc:[.66,.38,.24],shut:[[.16,.3,.36],[.5,.2,.1]],sun:[-.45,.62,.5],sc:[1,.84,.6],sky:[[.14,.4,.68],[1,.84,.6]],haze:[.98,.82,.6],cloud:.6,back:'industry',ind:1},
 {wall:'metal',ground:'concrete',gc:[.6,.5,.4],wc:[[.9,.48,.24],[.26,.5,.48],[.92,.74,.4]],trim:[.36,.2,.14],roof:'metal',rc:[.56,.36,.26],shut:[[.2,.3,.32],[.5,.2,.12]],sun:[.42,.66,.5],sc:[1,.8,.56],sky:[[.22,.36,.6],[1,.78,.58]],haze:[.95,.74,.56],cloud:.55,back:'industry',ind:1},
 {wall:'plaster',ground:'paving',gc:[.74,.58,.46],wc:[[1,.6,.34],[1,.82,.4],[.92,.44,.36],[1,.88,.68]],trim:[.95,.86,.7],roof:'tiles',rc:[.88,.34,.2],shut:[[.1,.44,.36],[.16,.3,.56]],sun:[-.56,.56,.36],sc:[1,.8,.54],sky:[[.1,.36,.76],[1,.84,.66]],haze:[1,.82,.64],cloud:.45,back:'town'},
 {wall:'plaster',ground:'paving',gc:[.9,.72,.5],wc:[[1,.94,.8],[1,.7,.46],[.5,.8,.74]],trim:[.8,.3,.34],roof:'wood',rc:[.72,.42,.24],shut:[[.06,.44,.56],[.76,.2,.36]],sun:[.48,.68,.32],sc:[1,.86,.62],sky:[[.06,.4,.72],[1,.88,.7]],haze:[1,.86,.68],cloud:.3,back:'desert'},
 {wall:'brick',ground:'gravel',gc:[.58,.46,.4],wc:[[.9,.4,.28],[.8,.34,.26],[.86,.56,.4]],trim:[.3,.22,.24],roof:'metal',rc:[.44,.32,.32],shut:[[.2,.3,.36],[.76,.46,.14]],sun:[-.4,.5,-.55],sc:[1,.58,.36],sky:[[.24,.2,.5],[1,.54,.46]],haze:[.92,.5,.46],cloud:.7,back:'industry',ind:1},
 {wall:'block',ground:'sand',gc:[.56,.56,.24],wc:[[.95,.86,.6],[.84,.8,.5],[1,.9,.68]],trim:[.62,.5,.3],roof:'block',rc:[.66,.58,.36],shut:[[.36,.3,.16],[.36,.3,.16]],sun:[.5,.64,-.4],sc:[1,.84,.52],sky:[[.1,.42,.6],[1,.9,.64]],haze:[.94,.86,.56],cloud:.55,back:'jungle',moss:1}];
const V3=T.Vector3;
class Geo{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
 get count(){return this.p.length/3}}
export class WorldBuilder{
 constructor(no,theme,B,half){this.no=no;this.theme=theme;this.half=half;this.L=LOOK[no]||LOOK[0];this.g={};this.lamps=[];this.glow=[];
  this.B=B.map(b=>({x:b[0],z:b[1],w:b[2],d:b[3],h:b[4],kind:b[5],a:[b[0]-b[2]/2,0,b[1]-b[3]/2],b:[b[0]+b[2]/2,b[4],b[1]+b[3]/2]}));
  this.R=(theme.roofs||[]).map(([x,z,w,d])=>({x,z,w,d,a:[x-w/2,5.3,z-d/2],b:[x+w/2,5.6,z+d/2]}));
  // coarse 2D buckets so ray checks only touch nearby boxes
  this.C=6;this.N=Math.ceil((half+14)*2/this.C);this.O=half+14;this.cells=Array.from({length:this.N*this.N},()=>[]);
  for(const b of[...this.B,...this.R]){for(let i=this.ci(b.a[0]-6);i<=this.ci(b.b[0]+6);i++)for(let j=this.ci(b.a[2]-6);j<=this.ci(b.b[2]+6);j++)this.cells[j*this.N+i].push(b)}
  let s=no*977+13;this.rnd=()=>(s=(s*16807)%2147483647)/2147483647}
 ci(v){return Math.max(0,Math.min(this.N-1,Math.floor((v+this.O)/this.C)))}
 near(x,z){return this.cells[this.ci(z)*this.N+this.ci(x)]}
 G(m){return this.g[m]||(this.g[m]=new Geo())}
 solid(x,y,z,m=0){for(const b of this.near(x,z))if(b.kind===undefined&&b.a[1]===0&&x>b.a[0]-m&&x<b.b[0]+m&&z>b.a[2]-m&&z<b.b[2]+m&&y<b.b[1])return true;return false}
 roofed(x,z){return this.R.some(r=>x>r.a[0]&&x<r.b[0]&&z>r.a[2]&&z<r.b[2])}
 hit(ox,oy,oz,dx,dy,dz,max,list){for(const b of list||this.near(ox,oz)){let a=0,e=max;
   const ix=1/(dx||1e-9);let p=(b.a[0]-ox)*ix,q=(b.b[0]-ox)*ix;if(p>q){const t=p;p=q;q=t}if(p>a)a=p;if(q<e)e=q;if(a>e)continue;
   const iy=1/(dy||1e-9);p=(b.a[1]-oy)*iy;q=(b.b[1]-oy)*iy;if(p>q){const t=p;p=q;q=t}if(p>a)a=p;if(q<e)e=q;if(a>e)continue;
   const iz=1/(dz||1e-9);p=(b.a[2]-oz)*iz;q=(b.b[2]-oz)*iz;if(p>q){const t=p;p=q;q=t}if(p>a)a=p;if(q<e)e=q;if(a<=e&&e>1e-4)return a}return-1}
 // quad with corner o, edges U and V (arrays), split into cells of at most `step` metres
 quad(m,o,U,V,c,step=99,uv=null){const g=this.G(m),lu=Math.hypot(...U),lv=Math.hypot(...V),nu=Math.max(1,Math.ceil(lu/step)),nv=Math.max(1,Math.ceil(lv/step)),s=SCALE[m]||1;
  const n=[U[1]*V[2]-U[2]*V[1],U[2]*V[0]-U[0]*V[2],U[0]*V[1]-U[1]*V[0]],l=Math.hypot(...n)||1,b=g.count;for(let k=0;k<3;k++)n[k]/=l;
  const ax=Math.abs(n[0]),ay=Math.abs(n[1]);
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=i/nu,e=j/nv,x=o[0]+U[0]*a+V[0]*e,y=o[1]+U[1]*a+V[1]*e,z=o[2]+U[2]*a+V[2]*e;g.p.push(x,y,z);g.n.push(...n);g.c.push(...c);
   if(uv)g.u.push(a*lu/s+uv[0],e*lv/s+uv[1]);else if(ay>.7)g.u.push(x/s,z/s);else if(ax>.7)g.u.push(z/s,y/s);else g.u.push(x/s,y/s)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=b+j*(nu+1)+i;g.i.push(q,q+1,q+nu+2,q,q+nu+2,q+nu+1)}}
 // axis-aligned box; `local` gives each box its own texture placement (crates, doors)
 box(m,x,y,z,w,h,d,c,{step=99,bottom=false,top=true,local=false,faces=15}={}){const X=x-w/2,Y=y-h/2,Z=z-d/2,u=local?[this.rnd()*4|0,0]:null;
  if(faces&1)this.quad(m,[X+w,Y,Z],[-w,0,0],[0,h,0],c,step,u);if(faces&2)this.quad(m,[X,Y,Z+d],[w,0,0],[0,h,0],c,step,u);
  if(faces&4)this.quad(m,[X,Y,Z],[0,0,d],[0,h,0],c,step,u);if(faces&8)this.quad(m,[X+w,Y,Z+d],[0,0,-d],[0,h,0],c,step,u);
  if(top)this.quad(m,[X,Y+h,Z+d],[w,0,0],[0,0,-d],c,step,u);if(bottom)this.quad(m,[X,Y,Z],[w,0,0],[0,0,d],c,step,u)}
 // any three geometry, placed by a matrix
 add(m,geo,mat,c,uvk=1){const g=this.G(m),b=g.count,P=geo.attributes.position,Nn=geo.attributes.normal,U=geo.attributes.uv,v=new V3(),nm=new T.Matrix3().getNormalMatrix(mat);
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(mat);g.p.push(v.x,v.y,v.z);v.fromBufferAttribute(Nn,i).applyMatrix3(nm).normalize();g.n.push(v.x,v.y,v.z);g.u.push((U?U.getX(i):0)*uvk,(U?U.getY(i):0)*uvk);g.c.push(...c)}
  if(geo.index)for(const i of geo.index.array)g.i.push(b+i);else for(let i=0;i<P.count;i++)g.i.push(b+i)}
 at(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){return new T.Matrix4().compose(new V3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new V3(sx,sy,sz))}
 cyl(m,x,y,z,r,h,c,{r2=r,rx=0,ry=0,rz=0,seg=14,uv=2,open=false}={}){this.add(m,new T.CylinderGeometry(r2,r,h,seg,1,open),this.at(x,y,z,rx,ry,rz),c,uv)}
 blob(m,x,y,z,r,c,sq=.75){const g=new T.IcosahedronGeometry(1,2),P=g.attributes.position,s=this.rnd()*9;for(let i=0;i<P.count;i++){const a=P.getX(i),b=P.getY(i),e=P.getZ(i),k=1+.16*Math.sin(a*5+s)+.14*Math.sin(b*6+s*2)+.14*Math.sin(e*5.5+s*3);P.setXYZ(i,a*k,b*k,e*k)}g.computeVertexNormals();this.add(m,g,this.at(x,y,z,0,s,0,r,r*sq,r),c,4)}
 pick(a){return a[this.rnd()*a.length|0]}
 build(){const{half:h,L}=this,t=this;
  // ground
  this.quad(L.ground,[-h-1,0,h+1],[h*2+2,0,0],[0,0,-h*2-2],L.gc,1.5);
  for(const[o,U,V]of[[[-160,-.02,160],[320,0,0],[0,0,-160+h+1]],[[-160,-.02,-h-1],[320,0,0],[0,0,-160+h+1]],[[-160,-.02,h+1],[160-h-1,0,0],[0,0,-h*2-2]],[[h+1,-.02,h+1],[160-h-1,0,0],[0,0,-h*2-2]]])this.quad(L.ground,o,U,V,dim(L.gc,.92),20);
  this.B.forEach((b,i)=>this.dress(b,i));
  this.R.forEach((r,i)=>this.roof(r,i));
  for(const[x,z,s]of this.theme.arches||[])this.arch(x,z,s);
  this.outside();this.clutter();this.banners()}
 dress(b,i){const{x,z,w,d,h,kind}=b,L=this.L;if(kind)return this[kind](b);
  const lo=Math.min(w,d),hi=Math.max(w,d);
  if(i>=4&&h<=2.05){if(hi/lo>1.9||hi>4.2)return this.barrier(b);return this.crate(b)}
  if(i>=4&&h<=3.1&&hi<6.5)return hi/lo>1.7?this.container(b):this.crate(b);
  if(i>=4&&L.ind&&h<4.1&&lo>=2.4&&hi<=9)return this.container(b);
  if(i>=4&&lo<=2.1&&hi<=2.1)return this.pillar(b);
  const c=this.pick(L.wc),trim=L.trim,outer=i<4,thin=lo<=1.3,m=outer&&L.wall=='metal'?'concrete':L.wall;
  this.box(m,x,h/2,z,w,h,d,c,{step:1.6});
  const cap=dim(trim,1.12);
  this.box('concrete',x,h+.09,z,w+.24,.18,d+.24,cap,{bottom:true});
  if(!thin&&!outer){this.box('concrete',x,h-.55,z,w+.14,.16,d+.14,cap,{bottom:true,top:true});
   // rooftop: low parapet wall, vents, tank
   const q=.34;this.box(m,x,h+.45,z-d/2+q/2,w,.6,q,c);this.box(m,x,h+.45,z+d/2-q/2,w,.6,q,c);this.box(m,x-w/2+q/2,h+.45,z,q,.6,d,c);this.box(m,x+w/2-q/2,h+.45,z,q,.6,d,c);
   if(lo>7){const ax=x+(this.rnd()-.5)*w*.5,az=z+(this.rnd()-.5)*d*.5;if(L.ind){this.box('steel',ax,h+.75,az,2.2,1.2,1.6,[.6,.64,.66]);this.cyl('steel',ax+1.8,h+1,az,.28,1.9,[.55,.57,.58]);this.cyl('steel',ax+1.8,h+2,az,.42,.2,[.4,.42,.44])}
    else{this.cyl('steel',ax,h+1.35,az,.8,1.5,[.62,.66,.68],{rx:Math.PI/2});for(const k of[-.5,.5])this.box('wood',ax,h+.4,az+k,1.3,.7,.12,[.5,.36,.24]);if(this.no<2||this.no==5){const dx=x-(ax-x),dz=z-(az-z);this.add(m,new T.SphereGeometry(Math.min(lo*.3,3),20,10,0,6.3,0,1.571),this.at(dx,h+.1,dz),c,3);this.cyl('steel',dx,h+Math.min(lo*.3,3)+.5,dz,.04,1,[.7,.55,.25],{seg:6})}}}}
  // four faces: [offset axis, sign, face length]
  for(const[ax,s]of[[1,-1],[1,1],[0,-1],[0,1]]){const len=ax?w:d,off=(ax?d:w)/2;if(len<1.6)continue;
   if(outer&&!(ax?(s>0?z<0:z>0):(s>0?x<0:x>0)))continue;
   const P=(k,y,o)=>ax?[x+k,y,z+s*(off+o)]:[x+s*(off+o),y,z+k],S=(a,h2,t)=>ax?[a,h2,t]:[t,h2,a];
   const put=(m2,k,y,o,a,h2,t,c2,op)=>this.box(m2,...P(k,y,o),...S(a,h2,t),c2,{bottom:true,...op});
   const open=k=>{const p=P(k,0,.5);return!this.solid(p[0],1,p[2],.05)},ins=k=>{const p=P(k,0,.5);return this.roofed(p[0],p[2])};
   // plinth in runs so it never pokes through doorways of touching walls
   put(m=='metal'?'concrete':m,0,.2,.04,len+.08,.4,.08,dim(c,.62),{step:1.6});
   for(let k=-len/2+2.4+this.rnd()*1.2;k<len/2-1.6;k+=4.2+this.rnd()*1.4){if(!open(k)||!open(k-1)||!open(k+1))continue;const inside=ins(k),r=this.rnd();
    if(inside){if(r<.22)this.poster(P(k,1.9,.02),ax,s);else if(r<.45){put('steel',k,1.5,.07,.7,1,.14,[.45,.5,.5]);put('steel',k,3.4,.06,.07,2.8,.07,[.35,.37,.38])}else if(r<.62)for(const y of[1.1,1.7])put('wood',k,y,.16,2.2,.06,.32,[.6,.45,.3]);continue}
    if(L.moss){for(let q=0;q<3;q++){const p=P(k+(this.rnd()-.5)*2.4,h-.4-this.rnd()*1.4,.02);this.blob('leaf',p[0],p[1],p[2],.55+this.rnd()*.5,[.45,.62,.3],1.5)}if(r<.4){put('block',k,h*.55,.1,1.3,1.5,.2,dim(c,.7));put('block',k,h*.55,.16,.9,1.1,.2,dim(c,.35))}continue}
    if(L.ind){if(r<.4&&h>3.5){put('steel',k,h-1.5,.05,2.2,1,.1,[.3,.33,.36]);put('glass',k,h-1.5,.08,2.04,.84,.1,[.3,.42,.5]);for(const q of[-.5,0,.5])put('steel',k+q,h-1.5,.12,.05,.9,.06,[.26,.28,.3])}
     else if(r<.6){put('steel',k,1.15,.05,1.15,2.3,.1,[.32,.42,.46]);put('steel',k,2.36,.07,1.35,.12,.16,trim);put('steel',k+.4,1.1,.13,.05,.22,.08,[.75,.75,.7]);this.lamp(P(k,2.75,.18),.8,ax,s)}
     else if(r<.85){const pp=P(k,h/2,.16);this.cyl('steel',pp[0],pp[1],pp[2],.1,h,[.55,.5,.42],{seg:10});for(const y of[1,h-1])put('steel',k,y,.12,.3,.08,.26,[.4,.4,.4])}
     else{put('steel',k,h-1.3,.22,1.1,.8,.44,[.72,.74,.74]);put('steel',k,h-1.3,.46,.8,.6,.02,[.2,.22,.24])}continue}
    // town look: windows with shutters, doors, awnings
    const up=h>4.4?h-1.75:2.5,sh=this.pick(L.shut);
    if(h>3.4){put('glass',k,up,.02,1.1,1.4,.04,[.2,.28,.33]);for(const q of[-.6,.6])put('wood',k+q,up,.06,.1,1.56,.12,dim(trim,.9));for(const q of[-.76,.76])put('wood',k,up+q,.07,1.36,.12,.16,dim(trim,.9));put('wood',k,up,.06,.05,1.4,.06,dim(trim,.8));put('concrete',k,up-.9,.13,1.6,.12,.3,cap);
     for(const q of[-.95,.95])put('wood',k+q,up,.05,.56,1.46,.07,sh.map(v=>v*1.6),{local:true})}
    if(h>4.4&&r<.3){put('wood',k,1.1,.03,1.15,2.2,.08,sh.map(v=>v*1.35),{local:true});put(m,k,2.35,.08,1.6,.22,.18,cap);for(const q of[-.68,.68])put(m,k+q,1.12,.06,.2,2.25,.14,cap);this.lamp(P(k+1,2.5,.15),.9,ax,s)}
    else if(h>4.4&&r<.5&&!outer){const cc=this.pick([[.62,.16,.12],[.14,.36,.5],[.8,.66,.36],[.2,.42,.3]]);this.awning(P,S,k,cc,ax,s)}
    else if(r<.62){const pp=P(k+1.6,h/2-.2,.09);this.cyl('steel',pp[0],pp[1],pp[2],.055,h-.4,[.5,.46,.42],{seg:8})}
    else if(r<.74){put('steel',k,up-1.6>1.4?up-1.5:1.9,.2,.85,.55,.4,[.82,.82,.78])}}}}
 awning(P,S,k,cc,ax,s){for(let q=0;q<6;q++){const a=P(k-1.2+q*.48-.0,3.15,0),c=q%2?[.88,.85,.76]:cc,o=ax?[a[0]-.0,3.15,a[2]]:[a[0],3.15,a[2]],W=ax?[.48,0,0]:[0,0,.48],D=ax?[0,-.45,s*1.25]:[s*1.25,-.45,0];
   const flip=(ax?s>0:s<0);this.quad('wood2',flip?[o[0]+D[0],o[1]+D[1],o[2]+D[2]]:o,W,flip?D.map(v=>-v):D,c);this.quad('wood2',flip?o:[o[0]+D[0],o[1]+D[1]-.02,o[2]+D[2]],W,flip?[D[0],D[1]-.02,D[2]]:[-D[0],-D[1],-D[2]],dim(c,.6))}
  for(const q of[-1.2,1.68])this.box('steel',...P(k+q-.0,2.72,.62),...S(.04,.04,1.25),[.3,.28,.26],{bottom:true})}
 lamp(p,power,ax,s){this.box('steel',p[0],p[1]+.12,p[2],.26,.06,.26,[.2,.2,.2],{bottom:true});this.box('glow',p[0],p[1],p[2],.17,.18,.17,[1,.78,.45],{bottom:true});const o=ax?[0,0,s*.35]:[s*.35,0,0];this.lamps.push({x:p[0]+o[0],y:p[1]-.1,z:p[2]+o[2],p:power,c:[1,.68,.36]})}
 poster(p,ax,s){const c=this.pick([[.75,.25,.2],[.2,.35,.55],[.8,.65,.25],[.3,.45,.3]]),S=(a,h,t)=>ax?[a,h,t]:[t,h,a];this.box('plain',p[0],p[1],p[2],...S(.9,1.25,.03),[.85,.82,.74]);const q=ax?[0,s*.02]:[s*.02,0];this.box('plain',p[0]+q[0],p[1]+.12,p[2]+q[1],...S(.74,.8,.03),c);this.box('plain',p[0]+q[0],p[1]-.45,p[2]+q[1],...S(.6,.08,.03),dim(c,.5))}
 pillar({x,z,w,d,h}){const c=this.pick(this.L.wc),m=this.L.wall=='metal'?'steel':this.L.wall;this.box(m,x,h/2,z,w*.82,h,d*.82,c,{step:1.5});this.box(m,x,.3,z,w,.6,d,dim(c,.75));this.box(m,x,h-.2,z,w,.4,d,dim(c,.85),{bottom:true});this.box(m,x,h-.5,z,w*.9,.2,d*.9,c,{bottom:true})}
 crate({x,z,w,d,h}){const L=this.L,cn=[.78,.6,.4],k=this.rnd()*.25+.85,c=dim(L.ind&&this.rnd()<.35?[.5,.62,.42]:cn,k),f=dim(c,.66),n=h>2.1?2:1,hh=h/n;
  for(let q=0;q<n;q++){const y0=q*hh,s=q?1-.04*q:1,W=w*s,D=d*s;this.box('wood',x,y0+hh/2,z,W-.1,hh-.04,D-.1,c,{step:1.5,local:true});const e=.14;
   for(const a of[-1,1]){for(const b of[-1,1])this.box('wood',x+a*(W/2-e/2),y0+hh/2,z+b*(D/2-e/2),e,hh,e,f,{local:true});for(const y of[y0+e/2,y0+hh-e/2]){this.box('wood',x,y,z+a*(D/2-e/2),W-e*2,e,e,f,{bottom:true,local:true});this.box('wood',x+a*(W/2-e/2),y,z,e,e,D-e*2,f,{bottom:true,local:true})}}
   const di=Math.hypot(W-e*2,hh-e*2),an=Math.atan2(hh-e*2,W-e*2),bg=new T.BoxGeometry(di,e,.05);for(const a of[-1,1])this.add('wood',bg,this.at(x,y0+hh/2,z+a*(D/2-.035),0,0,an*a),f,1);
   const dj=Math.hypot(D-e*2,hh-e*2),aj=Math.atan2(hh-e*2,D-e*2),bj=new T.BoxGeometry(.05,e,dj);for(const a of[-1,1])this.add('wood',bj,this.at(x+a*(W/2-.035),y0+hh/2,z,aj*a,0,0),f,1)}}
 barrier(b){const{x,z,w,d,h}=b,long=w>d,len=long?w:d,wid=long?d:w;if(wid>1.9&&!this.L.ind||h>1.75){if(this.L.ind&&wid>=1.8)return this.container(b);const c=this.pick(this.L.wc),m=this.L.wall=='metal'?'concrete':this.L.wall;this.box(m,x,h/2,z,w,h,d,c,{step:1.2});return this.box('concrete',x,h+.04,z,w+.14,.1,d+.14,this.L.trim,{bottom:true})}
  // sandbag wall: rows of rounded bags over a solid core
  this.box('sand',x,h/2-.03,z,w-.22,h-.06,d-.22,[.55,.48,.34],{step:1.2});const rows=Math.round(h/.26),bg=new T.SphereGeometry(1,8,6),P=bg.attributes.position;for(let i=0;i<P.count;i++)for(const k of['X','Y','Z']){const v=P['get'+k](i);P['set'+k](i,Math.sign(v)*Math.pow(Math.abs(v),.62))}bg.computeVertexNormals();
  for(let r=0;r<rows;r++){const y=(r+.5)*h/rows,n=Math.max(2,Math.round(len/.62));for(let q=0;q<n;q++){const k=-len/2+(q+.5+(r%2?.25:-.0))*len/n;if(Math.abs(k)>len/2-.2)continue;const c=dim([.78,.68,.48],.85+this.rnd()*.25);for(const s of wid>.9?[-1,1]:[0]){const o=s*(wid/2-.2);this.add('sand',bg,this.at(x+(long?k:o),y,z+(long?o:k),0,(long?0:1.571)+(this.rnd()-.5)*.15,0,len/n*.54,h/rows*.56,wid>.9?.22:wid/2),c,.25)}}
   if(wid>.9){const ne=Math.max(1,Math.round(wid/.62));for(let q=0;q<ne;q++)for(const s of[-1,1]){const k=s*(len/2-.2),o=-wid/2+(q+.5)*wid/ne;this.add('sand',bg,this.at(x+(long?k:o),y,z+(long?o:k),0,(long?1.571:0),0,wid/ne*.54,h/rows*.56,.22),dim([.78,.68,.48],.85+this.rnd()*.25),.25)}}}}
 container({x,z,w,d,h}){const c=this.pick([[.62,.24,.18],[.2,.38,.52],[.3,.45,.3],[.78,.6,.22],[.5,.52,.54]]),long=w>d;this.box('metal',x,h/2,z,w-.1,h-.1,d-.1,c,{step:1.5});const f=dim(c,.6),e=.12;
  for(const a of[-1,1]){for(const b of[-1,1])this.box('steel',x+a*(w/2-e/2),h/2,z+b*(d/2-e/2),e,h,e,f);for(const y of[e/2,h-e/2]){this.box('steel',x,y,z+a*(d/2-e/2),w,e,e,f,{bottom:true});this.box('steel',x+a*(w/2-e/2),y,z,e,e,d,f,{bottom:true})}}
  for(const a of[-1,1])for(const q of[-.28,-.1,.1,.28]){if(long)this.box('steel',x+a*(w/2-.02),h/2,z+q*d,.06,h-.3,.05,dim(c,.8));else this.box('steel',x+q*w,h/2,z+a*(d/2-.02),.05,h-.3,.06,dim(c,.8))}}
 tank({x,z,w,d,h}){const k=[.82,.5,.32];this.truck(x,z,w,d);this.add('steel',new T.CapsuleGeometry(w*.48,d-w*.98,6,20),this.at(x,.75+w*.48,z,Math.PI/2),k,3);for(let q=-d/2+1.6;q<=d/2-1.4;q+=2.2)this.add('steel',new T.TorusGeometry(w*.49,.05,6,24),this.at(x,.75+w*.48,z+q),dim(k,.6));this.cyl('steel',x,h-.05,z,.35,.35,dim(k,.7));this.box('steel',x,h-.12,z,.5,.05,d*.6,[.3,.3,.3],{bottom:true});for(const s of[-1,1])this.box('steel',x+s*(w/2),1.8,z,.05,2.4,.5,[.72,.62,.2])}
 truck(x,z,w,d){this.box('steel',x,.72,z,w*.86,.26,d,[.22,.21,.2],{bottom:true});for(const e of[-1,1])for(const q of[d/2-1.1,d/2-2.2])for(const s of[-1,1])this.cyl('steel',x+s*w*.36,.42,z+e*q,.42,.14,[.3,.28,.27],{rz:Math.PI/2,seg:18});for(const s of[-1,1])this.box('steel',x+s*w*.36,.04,z,.09,.12,d+6,[.42,.36,.32]);for(let q=-d/2-2.8;q<d/2+3;q+=.75)this.box('wood',x,.02,z+q,w*1.0,.06,.26,[.4,.32,.25])}
 loco({x,z,w,d,h}){const a=[.2,.42,.46];this.truck(x,z,w,d);this.box('steel',x,1.7,z-d*.12,w*.78,1.7,d*.7,a);this.box('steel',x,2.2,z+d*.3,w*.96,2.9,d*.34,a);this.box('steel',x,3.72,z+d*.3,w,.12,d*.38,dim(a,.5),{bottom:true});for(const s of[-1,1]){this.box('glass',x+s*w*.48,2.9,z+d*.3,.04,.75,1.3,[.2,.3,.34]);this.box('steel',x+s*w*.4,1.55,z-d*.12,.05,.22,d*.7,[.85,.75,.3]);this.box('glow',x+s*.6,2.1,z-d*.48,.3,.3,.06,[1,.9,.65])}this.box('glass',x,2.95,z+d*.125,w*.7,.7,.04,[.2,.3,.34]);for(const q of[-.2,0])this.cyl('steel',x,2.8,z+d*q-.6,.22,.6,[.2,.2,.2]);for(const q of[-1,1])this.box('steel',x,.95,z+q*(d/2-.05),w*.9,.3,.12,[.75,.6,.15])}
 flat({x,z,w,d,h}){this.truck(x,z,w,d);this.box('wood',x,.95,z,w,.2,d,[.6,.48,.34],{bottom:true});for(const q of[-.26,.26]){const c={x,z:z+q*d,w:w*.86,d:d*.4,h:h-1.05};const g=this.g;this.box('wood',c.x,1.05+c.h/2,c.z,c.w,c.h,c.d,[.72,.56,.36],{step:1.2,local:true});for(const s of[-1,1])for(const t of[-1,1])this.box('wood',c.x+s*(c.w/2-.05),1.05+c.h/2,c.z+t*(c.d/2-.05),.14,c.h+.04,.14,[.5,.38,.24])}}
 tree({x,z,h}){const c=[.5,.4,.28];this.cyl('wood',x,h/2,z,.75,h,c,{r2:.45,seg:12});for(let k=0;k<6;k++){const a=k*1.05+x;this.add('wood',new T.ConeGeometry(.5,1.9,6),this.at(x+Math.cos(a)*.75,.55,z+Math.sin(a)*.75,Math.sin(a)*.85,0,-Math.cos(a)*-.85),c,1)}
  this.box('wood',x,.35,z,2.6,.7,2.6,dim(c,.0+.75));for(let k=0;k<7;k++){const a=k*2.4+x,r=k?1.5+this.rnd()*1.5:0;this.blob('leaf',x+Math.cos(a)*r,h+(k?this.rnd()*1.6-.6:1.2),z+Math.sin(a)*r,1.7+this.rnd()*.7,[.5+this.rnd()*.15,.72,.36])}}
 roof({x,z,w,d},i){const L=this.L,big=w>30,c=L.rc,o=big?0:.25;this.quad(L.roof,[x-w/2-o,5.62,z+d/2+o],[w+o*2,0,0],[0,0,-d-o*2],c,3);this.quad('wood',[x-w/2-o,5.3,z-d/2-o],[w+o*2,0,0],[0,0,d+o*2],L.ind?[.45,.46,.47]:[.62,.48,.34],1.6);
  for(const s of[-1,1]){this.box('concrete',x,5.46,z+s*(d/2+o-.03),w+o*2,.36,.06,dim(L.trim,.9));this.box('concrete',x+s*(w/2+o-.03),5.46,z,.06,.36,d+o*2,dim(L.trim,.9))}
  const lx=w>=d,len=lx?w:d,wid=lx?d:w,st=big?6:2.6;for(let k=-len/2+st/2;k<len/2;k+=st)this.box(L.ind?'steel':'wood',lx?x+k:x,5.18,lx?z:z+k,lx?.2:wid,.26,lx?wid:.2,L.ind?[.34,.37,.4]:[.46,.32,.2],{bottom:true});
  const gx=Math.max(1,Math.round(w/8.5)),gz=Math.max(1,Math.round(d/8.5));for(let a=0;a<gx;a++)for(let b=0;b<gz;b++){const px=x-w/2+(a+.5)*w/gx,pz=z-d/2+(b+.5)*d/gz;if(this.solid(px,4.2,pz,.3))continue;this.cyl('steel',px,4.95,pz,.02,.7,[.1,.1,.1],{seg:5});if(L.ind){this.box('steel',px,4.58,pz,1.5,.1,.3,[.3,.32,.34]);this.box('glow',px,4.51,pz,1.4,.05,.2,[1,.95,.85],{bottom:true});this.lamps.push({x:px,y:4.4,z:pz,p:2.6,c:[1,.92,.78]})}
   else{this.cyl('steel',px,4.6,pz,.26,.16,[.2,.2,.2],{r2:.06,seg:12});this.box('glow',px,4.5,pz,.16,.12,.16,[1,.8,.5],{bottom:true});this.lamps.push({x:px,y:4.4,z:pz,p:2.2,c:[1,.74,.44]})}}}
 arch(x,z,span){const L=this.L,r=span/2,c=this.pick(L.wc),m=L.wall=='metal'?'steel':L.wall,n=16,y0=3.55,rise=2.3,D=1.3,top=7;const pt=i=>{const a=i/n*Math.PI;return[x-Math.cos(a)*(r-.35),y0+Math.sin(a)*rise]};
  for(let i=0;i<n;i++){const[a0,b0]=pt(i),[a1,b1]=pt(i+1);for(const s of[-1,1]){const g=s>0?[[a0,b0],[a1,b1]]:[[a1,b1],[a0,b0]];const G=this.G(m),b=G.count,sc=SCALE[m];for(const[px,py]of[g[0],g[1],[g[1][0],top],[g[0][0],top]]){G.p.push(px,py,z+s*D/2);G.n.push(0,0,s);G.u.push(px/sc,py/sc);G.c.push(...c)}G.i.push(b,b+1,b+2,b,b+2,b+3)}
   this.quad(m,[a0,b0,z-D/2],[a1-a0,b1-b0,0],[0,0,D],dim(c,.8))}
  this.box('concrete',x,top+.12,z,span+.6,.24,D+.35,L.trim,{bottom:true});for(const k of[-1,1]){this.box(m,x+k*(r-.18),y0/2,z,.36,y0,D+.1,dim(c,.85),{step:1.5});this.box('concrete',x+k*(r-.22),y0-.08,z,.6,.2,D+.3,L.trim,{bottom:true})}}
 outside(){const{half:h,L}=this,R=h+9;for(let k=0;k<(h+6)/6+1;k++){const a=-h-6+k*12;for(const[x,z]of[[a,-R],[-a,R],[-R,-a],[R,a]]){const H=7+this.rnd()*7,w=7.5+this.rnd()*3,c=dim(this.pick(L.wc),.92);if(L.back=='jungle'){this.blob('leaf',x,3+this.rnd()*2,z,5+this.rnd()*2.5,[.42,.62,.32],1.1);this.blob('leaf',x+4,6,z+3,3.5+this.rnd()*2,[.5,.7,.34],1);continue}
   this.box(L.wall,x,H/2,z,w,H,w,c,{step:6});this.box('concrete',x,H+.15,z,w+.4,.3,w+.4,L.trim,{bottom:true});const fz=Math.abs(z)==R;
   for(const o of[-2.2,0,2.2])for(let y=H-1.8;y>6.2;y-=2.4){const s=fz?-Math.sign(z):-Math.sign(x);fz?this.box('glass',x+o,y,z+s*(w/2+.02),1.1,1.4,.06,[.2,.28,.33]):this.box('glass',x+s*(w/2+.02),y,z+o,.06,1.4,1.1,[.2,.28,.33])}
   if(L.back=='industry'&&this.rnd()<.35){this.cyl('concrete',x,H+6,z,1.1,12,[.75,.7,.66],{r2:.8,seg:16});this.cyl('concrete',x,H+11.4,z,.95,.7,[.7,.25,.2],{r2:.9,seg:16})}
   else if(L.back=='desert'&&this.rnd()<.3){this.add(L.wall,new T.SphereGeometry(3,20,10,0,6.3,0,1.571),this.at(x,H+.3,z),c,3);this.cyl('steel',x,H+3.9,z,.07,1.4,[.8,.62,.3],{seg:6})}
   else if(L.back=='town'){const g=new T.ConeGeometry(w*.78,2.4,4,1);this.add('tiles',g,this.at(x,H+1.5,z,0,.785),L.rc,5)}}}
  if(this.theme.palms){const s=h-1.6;for(const[a,b]of[[-1,-.6],[-1,.45],[1,-.25],[1,.65],[-.45,-1],[.5,1]])this.palm(Math.abs(a)==1?a*s:a*h,Math.abs(b)==1?b*s:b*h)}}
 palm(x,z){if(this.solid(x,1,z,.5))return;const n=9,H=7.4+this.rnd()*1.6,le=this.rnd()*6.3,bend=.9+this.rnd()*.6,at=t=>[x+Math.cos(le)*bend*t*t,H*t,z+Math.sin(le)*bend*t*t];
  for(let k=0;k<n;k++){const a=at(k/n),b=at((k+1)/n),v=new V3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),m=new T.Matrix4().compose(new V3((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),new T.Quaternion().setFromUnitVectors(new V3(0,1,0),v.clone().normalize()),new V3(1,1,1));this.add('wood',new T.CylinderGeometry(.2-k*.008,.24-k*.01,v.length()*1.05,9),m,[.62,.5,.36],1)}
  const t=at(1),c=[.5,.66,.3];for(let k=0;k<11;k++){const a=k*.571+le,dr=.5+this.rnd()*.5;let px=t[0],py=t[1],pz=t[2],el=.75-dr*.5;for(let q=0;q<5;q++){const l=.62,nx=px+Math.cos(a)*Math.cos(el)*l,ny=py+Math.sin(el)*l,nz=pz+Math.sin(a)*Math.cos(el)*l,w=[.18,.42,.46,.36,.2,.02],sx=-Math.sin(a),sz=Math.cos(a);
     for(const s of[-1,1]){const G=this.G('leaf'),b=G.count,A=[px,py,pz],B=[nx,ny,nz],C=[nx+sx*s*w[q+1],ny-.16,nz+sz*s*w[q+1]],D=[px+sx*s*w[q],py-(q?.16:.05),pz+sz*s*w[q]];for(const[p,u,v]of[[A,0,q*.3],[B,0,q*.3+.3],[C,.2,q*.3+.3],[D,.2,q*.3]]){G.p.push(...p);G.n.push(-Math.cos(a)*.3,.95,-Math.sin(a)*.3);G.u.push(u,v);G.c.push(...c)}s>0?G.i.push(b,b+1,b+2,b,b+2,b+3):G.i.push(b,b+2,b+1,b,b+3,b+2)}px=nx;py=ny;pz=nz;el-=.28+dr*.22}}}
 clutter(){const{half:h,L}=this,sites=Object.values(this.theme.sites);
  for(let i=0;i<h*5;i++){const x=(this.rnd()*2-1)*(h-1),z=(this.rnd()*2-1)*(h-1);if(this.solid(x,.1,z,.2))continue;const s=.05+this.rnd()*.12;this.add(L.ground,new T.IcosahedronGeometry(s,0),this.at(x,s*.3,z,this.rnd()*3,this.rnd()*6,0,1.3,.7,1),dim(L.gc,.6+this.rnd()*.35),.3);
   if(L.moss&&this.rnd()<.6||!L.ind&&this.rnd()<.12)for(let q=0;q<5;q++){const a=this.rnd()*6.3,l=.18+this.rnd()*.3,G=this.G('leaf'),b=G.count,dx=Math.cos(a),dz=Math.sin(a);for(const[p,u]of[[[x-dz*.03,0,z+dx*.03],0],[[x+dz*.03,0,z-dx*.03],.1],[[x+dx*l*.5,l,z+dz*l*.5],.05]]){G.p.push(...p);G.n.push(0,1,0);G.u.push(u,p[1]);G.c.push(.6,.72,.34)}G.i.push(b,b+1,b+2,b,b+2,b+1)}}
  // barrels, tyres and pallets hugging walls in corners (small, so they never mislead about cover)
  for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1],[-1,.2],[1,-.13]]){const bx=a*(h-.55),bz=Math.abs(b)==1?b*(h-.55):b*h;for(let i=0;i<3;i++){const x=bx-(i==2?Math.sign(a)*.72:0),z=bz+(i==1?-(Math.sign(b)||1)*.72:0),c=[[.2,.4,.52],[.66,.26,.16],[.75,.6,.22]][i];if(this.solid(x,.5,z,.2))continue;this.cyl('steel',x,.46,z,.31,.92,c,{seg:18,uv:1});for(const y of[.06,.32,.62,.9])this.cyl('steel',x,y,z,.33,.04,dim(c,.7),{seg:18})}}}
 banners(){const{theme,L}=this;if(L.ind||L.moss)return;for(const[x,z,span]of theme.arches||[]){const zz=z+5,n=14;if(this.solid(x,5.4,zz,.3))continue;for(let i=0;i<n;i++){const k=(i+.5)/n,px=x+(k-.5)*span,py=5.75-Math.sin(k*Math.PI)*.8;this.box('steel',px,py,zz,span/n+.02,.02,.02,[.1,.1,.1]);const c=this.pick([[.75,.2,.15],[.92,.82,.6],[.15,.42,.56],[.85,.6,.2]]);const G=this.G('wood2');for(const s of[1,-1]){const b=G.count;for(const p of[[px-.2,py,zz],[px+.2,py,zz],[px,py-.55,zz]]){G.p.push(...p);G.n.push(0,0,s);G.u.push(p[0],p[1]);G.c.push(...c)}s>0?G.i.push(b+2,b+1,b):G.i.push(b,b+1,b+2)}}}}
 // ---------- baked light ----------
 ambient(x,y,z,nx,ny,nz,rays=DIRS){const l=this.near(x,z);x+=nx*.06;y+=ny*.06;z+=nz*.06;if(y<.03)y=.03;let s=0,t=0;for(const[dx,dy,dz]of rays){const c=dx*nx+dy*ny+dz*nz;if(c<=.05)continue;const up=.35+.65*Math.max(0,dy+.25);t+=c*up;
   const h=this.hit(x,y,z,dx,dy,dz,14,l);if(h<0)s+=c*up*(dy<0?.55:1);else s+=c*up*Math.min(.42,h*.05)}return t?s/t:1}
 lampAt(x,y,z,nx,ny,nz,out){out[0]=out[1]=out[2]=0;for(const L of this.lamps){const dx=L.x-x,dy=L.y-y,dz=L.z-z,d2=dx*dx+dy*dy+dz*dz;if(d2>190)continue;const d=Math.sqrt(d2)||.01,c=nx==null?.55:(dx*nx+dy*ny+dz*nz)/d;if(c<=0)continue;if(d>1&&this.hit(x+(nx||0)*.06,y+(ny||0)*.06,z+(nz||0)*.06,dx/d,dy/d,dz/d,d-.3,this.near((x+L.x)/2,(z+L.z)/2))>=0)continue;const k=L.p*c/(1+d2*.16)*(1-d2/190);for(let q=0;q<3;q++)out[q]+=L.c[q]*k}return out}
 bake(){const tmp=[0,0,0],out={};for(const m in this.g){const g=this.g[m],n=g.count,b=new Float32Array(n*4);for(let i=0;i<n;i++){const x=g.p[i*3],y=g.p[i*3+1],z=g.p[i*3+2],a=g.n[i*3],e=g.n[i*3+1],f=g.n[i*3+2];
    const far=Math.abs(x)>this.half+3||Math.abs(z)>this.half+3;if(far||m=='glow'){b[i*4+3]=.9;continue}this.lampAt(x,y,z,a,e,f,tmp);b[i*4]=tmp[0];b[i*4+1]=tmp[1];b[i*4+2]=tmp[2];b[i*4+3]=Math.max(.2,this.ambient(x,y,z,a,e,f))}
   const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(new Float32Array(g.p),3));q.setAttribute('normal',new T.BufferAttribute(new Int8Array(g.n.map(v=>v*127)),3,true));q.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.u),2));q.setAttribute('color',new T.BufferAttribute(new Uint8Array(g.c.map(v=>Math.max(0,Math.min(1,v))*255)),3,true));q.setAttribute('bake',new T.BufferAttribute(b,4));q.setIndex(n>65535?new T.BufferAttribute(new Uint32Array(g.i),1):new T.BufferAttribute(new Uint16Array(g.i),1));q.computeBoundingSphere();out[m]=q}return out}}
const DIRS=[];for(let i=0;i<22;i++){const y=1-(i+.5)/11,r=Math.sqrt(Math.max(0,1-y*y)),a=i*2.39996;DIRS.push([Math.cos(a)*r,y,Math.sin(a)*r])}
export const roughOf=m=>ROUGH[m]??.8;
