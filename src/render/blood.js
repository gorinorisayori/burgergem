// blood that lands on walls and floors: eight liquid shapes painted once, each with the moment every spot of it gets wet, so runs crawl down the wall and pools spread
import*as T from'three';
const C=256,N=8,R=Math.random,rnd=(a,b)=>a+R()*(b-a);
// one shape = a list of drops that melt together: x y (0..1), radius, stretch, angle, when it lands (0..1), thickness
const wall=i=>{const o=[],cx=.5+rnd(-.04,.04),cy=.36+rnd(-.02,.03),big=[.1,.125,.14,.09][i];
 for(let k=0;k<9+i%3*2;k++){const a=R()*6.3,r=Math.sqrt(R())*.115;o.push([cx+Math.cos(a)*r*1.15,cy+Math.sin(a)*r,big*rnd(.4,.85),rnd(1,1.6),R()*6.3,0,1])}
 // streaks thrown out from the middle
 for(let k=0;k<17;k++){const a=R()*6.3,n=5+(R()*6|0),l=rnd(.12,.3),w=rnd(.009,.02);for(let j=0;j<n;j++){const f=j/n,r=.09+l*f;o.push([cx+Math.cos(a)*r*1.1,cy+Math.sin(a)*r*.95,w*(1.15-f*.75),2.2,a,f*.04,.8])}}
 for(let k=0;k<72;k++){const a=R()*6.3,r=.1+Math.pow(R(),.75)*.32,s=rnd(.007,.03)*(1.3-r*2);o.push([cx+Math.cos(a)*r*1.05,cy+Math.sin(a)*r*.92,Math.max(.005,s),1+rnd(.2,2.6)*r*3,a,r*.05,.6])}
 for(let k=0;k<170;k++){const a=R()*6.3,r=Math.pow(R(),.6)*.38;o.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r,rnd(.0036,.0075),1,0,0,.4])}
 for(let k=0;k<6+(R()*4|0);k++){let x=cx+rnd(-.16,.16),y=cy+rnd(.02,.09),len=rnd(.14,.52)*(k<3?1:.6),w=rnd(.008,.0145),t0=rnd(.02,.2),n=Math.ceil(len/.009);for(let j=0;j<=n;j++){const f=j/n;x+=rnd(-.0009,.0009);o.push([x,y+len*f,w*(j==n?1.7:1.05-f*.3),j==n?1.35:1.2,1.571,t0+(1-t0)*Math.pow(f,1.6),.6+f*.35])}}return o};
const cast=()=>{const o=[];// thrown over the floor, away from the shooter (up in the picture)
 for(let k=0;k<95;k++){const f=R(),a=rnd(-.5,.5)*(.25+f*.75),r=f*.8,s=rnd(.005,.021)*(1.25-f*.7);o.push([.5+rnd(-.09,.09)*(1-f)+Math.sin(a)*r,.9-Math.cos(a)*r,s,1.2+f*2.6,a-1.571,f*.06,.6])}
 for(let k=0;k<150;k++){const f=Math.pow(R(),.8),a=rnd(-.6,.6)*(.3+f*.7),r=f*.84;o.push([.5+rnd(-.12,.12)*(1-f)+Math.sin(a)*r,.92-Math.cos(a)*r,rnd(.0036,.0075),1+f,a-1.571,0,.4])}
 for(let k=0;k<7;k++)o.push([.5+rnd(-.12,.12),.84+rnd(-.12,.07),rnd(.016,.04),rnd(1,1.7),R()*6,0,.9]);return o};
const pool=()=>{const o=[];for(let k=0;k<64;k++){const a=R()*6.3,r=Math.sqrt(R())*.33;o.push([.5+Math.cos(a)*r,.5+Math.sin(a)*r,rnd(.06,.12),1,0,Math.min(.92,r*2.5+rnd(0,.06)),1])}for(let k=0;k<14;k++){const a=R()*6.3,r=rnd(.36,.46);o.push([.5+Math.cos(a)*r,.5+Math.sin(a)*r,rnd(.006,.016),1.2,a,.2,.6])}return o};
const drops=()=>{const o=[];for(let k=0;k<26;k++){const a=R()*6.3,r=R()*R()*.44;o.push([.5+Math.cos(a)*r,.5+Math.sin(a)*r,rnd(.01,.034)*(1.2-r),rnd(1,1.5),a,0,.75])}return o};
export function paint(){const W=C*4,H=C*2,D=new Uint8Array(W*H*4),kinds=[wall(0),wall(1),wall(2),wall(3),cast(),cast(),pool(),drops()];
 kinds.forEach((L,q)=>{const V=new Float32Array(C*C),A=new Float32Array(C*C).fill(9),K=new Float32Array(C*C);
  for(const[x,y,r,st,an,t,th]of L){const rr=r*C*1.45,X=x*C,Y=y*C,m=Math.ceil(rr*st)+1,c=Math.cos(an),s=Math.sin(an);for(let j=Math.max(0,Y-m|0);j<Math.min(C,Y+m);j++)for(let i=Math.max(0,X-m|0);i<Math.min(C,X+m);i++){const u=((i-X)*c+(j-Y)*s)/st,v=-(i-X)*s+(j-Y)*c,d=(u*u+v*v)/(rr*rr);if(d>=1)continue;const f=(1-d)*(1-d),p=j*C+i;V[p]+=f;K[p]=Math.max(K[p],th*f);if(f>.12)A[p]=Math.min(A[p],t)}}
  const ox=q%4*C,oy=(q>>2)*C;for(let j=0;j<C;j++)for(let i=0;i<C;i++){const p=j*C+i,e=Math.min(i,j,C-1-i,C-1-j),a=e<3?0:Math.max(0,Math.min(1,(V[p]-.2)/.17)),o=((oy+j)*W+ox+i)*4;D[o]=Math.min(255,K[p]*150+Math.min(1,V[p]*.4)*105);D[o+1]=Math.min(255,(A[p]>8?0:A[p])*255);D[o+2]=0;D[o+3]=a*255}});
 const t=new T.DataTexture(D,W,H,T.RGBAFormat);t.flipY=false;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t}
// walls have plaster, skirting and trim in front of the plane bullets stop at. marks are pulled a hand towards the eye along the line of sight, so they stay in the same place on the screen but lie on top of those
export const PULL='#include <project_vertex>\n{float vl=length(mvPosition.xyz),pu=abs(normalize(instanceMatrix[2].xyz).y)>.5?.045:.14;mvPosition.xyz*=max(.2,1.-pu/vl);gl_Position=projectionMatrix*mvPosition;}';
export class Blood{
 constructor(scene){this.M=150;this.i=0;this.t={value:0};const g=new T.PlaneGeometry(1,1),at=(n,k)=>{const a=new T.InstancedBufferAttribute(new Float32Array(this.M*k),k);g.setAttribute(n,a);return a};this.a=at('bA',4);this.c=at('bC',4);
  const m=new T.MeshPhongMaterial({map:paint(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5,specular:0x6a5a5a,shininess:70});
  m.onBeforeCompile=s=>{s.uniforms.uBT=this.t;s.vertexShader='attribute vec4 bA;attribute vec4 bC;varying vec4 vA;varying vec4 vC;varying vec2 vQ;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
   vA=bA;vC=bC;vQ=uv;float ce=mod(bA.x,8.);vec2 q=vec2(bA.x>7.5?1.-uv.x:uv.x,1.-uv.y);vMapUv=vec2((mod(ce,4.)+.004+q.x*.992)/4.,(floor(ce/4.)+.004+q.y*.992)/2.);`).replace('#include <project_vertex>',PULL);
   s.fragmentShader='varying vec4 vA;varying vec4 vC;varying vec2 vQ;uniform float uBT;\n'+s.fragmentShader.replace('#include <map_fragment>',`if(vQ.x<vC.x||vQ.x>vC.y||vQ.y<vC.z||vQ.y>vC.w)discard;vec4 bt=texture2D(map,vMapUv);float ag=uBT-vA.y,ph=vA.z<=0.?2.:ag/vA.z;
   float wet=smoothstep(bt.g-.02,bt.g+.05,ph)*bt.a*vA.w;if(wet<.03)discard;float dry=clamp((ag-6.)/40.,0.,1.);
   diffuseColor.rgb=mix(vec3(.36,.012,.009),vec3(.105,.003,.003),clamp(bt.r*1.15,0.,1.))*mix(1.,.55,dry);diffuseColor.a=wet*mix(.95,.9,dry);`)};
  this.mesh=new T.InstancedMesh(g,m,this.M);this.mesh.count=0;this.mesh.frustumCulled=false;this.mesh.renderOrder=3;this.mesh.receiveShadow=true;scene.add(this.mesh)}
 // p point, n which way the surface looks, up: what is up in the picture, size in metres, cell 0..7, seconds until all of it is wet, clip [l,r,b,t] 0..1
 put(p,n,up,size,cell,dur=0,clip,al=1){const z=new T.Vector3(...n),y=new T.Vector3(...up);y.addScaledVector(z,-y.dot(z)).normalize();const x=new T.Vector3().crossVectors(y,z),m=new T.Matrix4().makeBasis(x,y,z);const h=.007+(this.i%7)*.0007;m.scale(new T.Vector3(size,size,size)).setPosition(p[0]+n[0]*h,p[1]+n[1]*h,p[2]+n[2]*h);
  const i=this.i++%this.M;this.mesh.setMatrixAt(i,m);this.a.setXYZW(i,cell+(R()<.5&&cell<6?8:0),this.t.value,dur,al);const c=clip||[0,1,0,1];this.c.setXYZW(i,...(this.a.getX(i)>7.5?c:c));this.a.needsUpdate=this.c.needsUpdate=this.mesh.instanceMatrix.needsUpdate=true;this.mesh.count=Math.min(this.M,this.i)}
 clear(){this.mesh.count=0;this.i=0}}
