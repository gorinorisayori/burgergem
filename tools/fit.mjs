// One-off: aligns each source gun GLB to the shape the old build embedded (forward -z, grip at origin). Writes tools/gunfit.json
import fs from'fs';import {io,worldPrims,bbox} from'./glb.mjs';
const SRC=process.argv[2],LEG=JSON.parse(fs.readFileSync('src/legacy-guns.json'));
const F={'AK-47':'ak-47_kalashnikov(1).glb',AWP:'awp.glb',Glock:'glock.glb',KARAMBIT:'karambit.glb',LMG:'lmg.glb',MP5:'mp5.glb',P90:'p90_final.glb',Revolver:'revolver.glb',Shotgun:'spas_shotgun.glb',Scout:'steur_scout.glb',Uzi:'usi.glb',USP:'usp_9mm_reworked.glb'};
const samp=(ps,n)=>{const tot=ps.reduce((s,p)=>s+p.length/3,0),st=Math.max(1,Math.floor(tot/n)),o=[];let k=0;for(const p of ps)for(let i=0;i<p.length;i+=3)if(k++%st==0)o.push([p[i],p[i+1],p[i+2]]);return o};
const rots=[];for(const p of[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]])for(const s of[[1,1,1],[1,1,-1],[1,-1,1],[1,-1,-1],[-1,1,1],[-1,1,-1],[-1,-1,1],[-1,-1,-1]]){const par=(p[0]<p[1])+(p[0]<p[2])+(p[1]<p[2]);const det=(par%2?1:-1)*s[0]*s[1]*s[2];if(det>0)rots.push([p,s])}
const ap=([p,s],v)=>[v[p[0]]*s[0],v[p[1]]*s[1],v[p[2]]*s[2]];
const near=(a,B)=>{let d=1e9,b=0;for(let i=0;i<B.length;i++){const x=a[0]-B[i][0],y=a[1]-B[i][1],z=a[2]-B[i][2],q=x*x+y*y+z*z;if(q<d){d=q;b=i}}return[d,b]};
const out={};
for(const g in F){const doc=await io.read(SRC+'/'+F[g]);const wp=worldPrims(doc),P=samp(wp.map(w=>w.pos),900);
 const Lp=LEG[g].map(q=>{const b=Buffer.from(q.p,'base64');const a=new Int16Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));return Float32Array.from(a,v=>v/20000)}),Q=samp(Lp,900),[qa,qb]=bbox(Lp);
 // similarity ICP (rotation via Horn's quaternion method) from 24 axis-aligned starts
 const step=(X)=>{let e=0;const pr=[];for(const q of Q){const[d,i]=near(q,X);e+=Math.sqrt(d);pr.push([X[i],q])}return[e/Q.length,pr]};
 const horn=pr=>{const n=pr.length,c=[0,0,0],d=[0,0,0];for(const[x,q]of pr)for(let k=0;k<3;k++){c[k]+=x[k]/n;d[k]+=q[k]/n}const S=[[0,0,0],[0,0,0],[0,0,0]];let sx=0,sq=0;for(const[x,q]of pr)for(let i=0;i<3;i++){sx+=(x[i]-c[i])**2;sq+=(q[i]-d[i])**2;for(let j=0;j<3;j++)S[i][j]+=(x[i]-c[i])*(q[j]-d[j])}
  const[[a,b,c2],[d2,e,f],[g,h,i]]=S,N=[[a+e+i,f-h,g-c2,b-d2],[f-h,a-e-i,b+d2,g+c2],[g-c2,b+d2,-a+e-i,f+h],[b-d2,g+c2,f+h,-a-e+i]],sh=Math.sqrt(sx*sq)*2+1e-9;let v=[1,.01,.02,.03];for(let t=0;t<300;t++){const w=N.map((r,i)=>r.reduce((m,x,j)=>m+x*v[j],0)+sh*v[i]),l=Math.hypot(...w);v=w.map(x=>x/l)}
  const[w,x,y,z]=v,R=[[1-2*(y*y+z*z),2*(x*y-w*z),2*(x*z+w*y)],[2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x)],[2*(x*z-w*y),2*(y*z+w*x),1-2*(x*x+y*y)]];
  let nu=0;for(const[p,q]of pr)for(let r=0;r<3;r++)nu+=(q[r]-d[r])*(R[r][0]*(p[0]-c[0])+R[r][1]*(p[1]-c[1])+R[r][2]*(p[2]-c[2]));const s=nu/sx;return{R:R.map(r=>r.map(v=>v*s)),t:[0,1,2].map(r=>d[r]-s*(R[r][0]*c[0]+R[r][1]*c[1]+R[r][2]*c[2]))}};
 const app=(M,v)=>M.R.map((r,i)=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]+M.t[i]);
 const cmp=(A,B)=>({R:A.R.map(r=>[0,1,2].map(j=>r[0]*B.R[0][j]+r[1]*B.R[1][j]+r[2]*B.R[2][j])),t:app(A,B.t)});
 const refine=(M,n)=>{let e=1e9;for(let i=0;i<n;i++){const X=P.map(v=>app(M,v)),[er,pr]=step(X);if(i&&e-er<1e-6){e=er;break}e=er;M=cmp(horn(pr),M)}return{M,e}};
 const c=[];for(const R of rots){const X=P.map(v=>ap(R,v));let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(const v of X)for(let k=0;k<3;k++){a[k]=Math.min(a[k],v[k]);b[k]=Math.max(b[k],v[k])}const s=Math.hypot(...qb.map((v,k)=>v-qa[k]))/Math.hypot(...b.map((v,k)=>v-a[k]));
  c.push(refine({R:[0,1,2].map(k=>{const r=[0,0,0];r[R[0][k]]=R[1][k]*s;return r}),t:[0,1,2].map(k=>(qa[k]+qb[k])/2-s*(a[k]+b[k])/2)},12))}
 c.sort((x,y)=>x.e-y.e);const best=c.slice(0,3).map(q=>refine(q.M,80)).sort((x,y)=>x.e-y.e)[0];
 out[g]={file:F[g],R:best.M.R,t:best.M.t};console.log(g,'mean error mm',(best.e*1000).toFixed(2))}
fs.writeFileSync('tools/gunfit.json',JSON.stringify(out,null,1));
