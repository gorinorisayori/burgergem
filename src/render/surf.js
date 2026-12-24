// What a bullet really hits: the triangles you see, not the plain boxes people bump into. All triangles of the map, sorted into squares of ground.
import {MEAN} from'./looks.js';
const KIND={metal:'metal',steel:'metal',shutter:'metal',wood:'wood',wood2:'wood',sand:'sand',gravel:'sand',leaf:'leaf',carpet:'cloth',glass:'glass',ftile:'tile',tiles:'tile',plaster:'plaster',stucco:'plaster',ceil:'plaster'};
export class Surf{
 constructor(geo,half){this.G=[];let n=0;for(const M in geo){const m=M.replace('~','');if(/^(glow|decal|water)$/.test(m))continue;const g=geo[M],A=g.attributes;this.G.push({m,P:A.position.array,C:A.color.array,B:A.bake.array,I:g.index.array,s:n});n+=g.index.count/3}
  const O=this.O=half+16,S=this.S=Math.max(1.5,O*2/320),N=this.N=Math.ceil(O*2/S),cnt=this.at=new Uint32Array(N*N+1),ci=v=>Math.max(0,Math.min(N-1,Math.floor((v+O)/S))),each=f=>{for(const g of this.G){const{P,I}=g;for(let t=0,i=0;i<I.length;t++,i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,x0=ci(Math.min(P[a],P[b],P[c])),x1=ci(Math.max(P[a],P[b],P[c])),z0=ci(Math.min(P[a+2],P[b+2],P[c+2])),z1=ci(Math.max(P[a+2],P[b+2],P[c+2]));for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)f(z*N+x,g.s+t)}}};
  each(c=>cnt[c+1]++);for(let i=0;i<N*N;i++)cnt[i+1]+=cnt[i];const L=this.L=new Uint32Array(cnt[N*N]),w=cnt.slice(0,N*N);each((c,t)=>L[w[c]++]=t);this.ci=ci}
 // the first thing on the way from o along d (length 1), not further than l: where, which way it faces, what it is made of, its colour and the light on it
 ray(o,d,l){const{G,N,at,L,ci}=this,ex=o[0]+d[0]*l,ez=o[2]+d[2]*l;let best=l,bg=null,bi=0;
  for(let z=ci(Math.min(o[2],ez));z<=ci(Math.max(o[2],ez));z++)for(let x=ci(Math.min(o[0],ex));x<=ci(Math.max(o[0],ex));x++)for(let k=at[z*N+x];k<at[z*N+x+1];k++){const t=L[k];let g=G[0];for(let j=1;j<G.length&&G[j].s<=t;j++)g=G[j];const{P,I}=g,i=(t-g.s)*3,a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,
    e1=P[b]-P[a],e2=P[b+1]-P[a+1],e3=P[b+2]-P[a+2],f1=P[c]-P[a],f2=P[c+1]-P[a+1],f3=P[c+2]-P[a+2],p1=d[1]*f3-d[2]*f2,p2=d[2]*f1-d[0]*f3,p3=d[0]*f2-d[1]*f1,q=e1*p1+e2*p2+e3*p3;if(q<1e-9)continue;const s1=o[0]-P[a],s2=o[1]-P[a+1],s3=o[2]-P[a+2],u=(s1*p1+s2*p2+s3*p3)/q;if(u<0||u>1)continue;const r1=s2*e3-s3*e2,r2=s3*e1-s1*e3,r3=s1*e2-s2*e1,v=(d[0]*r1+d[1]*r2+d[2]*r3)/q;if(v<0||u+v>1)continue;const h=(f1*r1+f2*r2+f3*r3)/q;if(h>=0&&h<best){best=h;bg=g;bi=i}}
  if(!bg)return null;const{P,I,C,B,m}=bg,a=I[bi],b=I[bi+1],c=I[bi+2],e=[0,1,2].map(k=>P[b*3+k]-P[a*3+k]),f=[0,1,2].map(k=>P[c*3+k]-P[a*3+k]),n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],q=Math.hypot(...n)||1,M=MEAN[m]||[.8,.8,.8];
  return{p:o.map((v,k)=>v+d[k]*best),n:n.map(v=>v/q),t:best,m,k:KIND[m]||(m=='plain'?null:'stone'),c:[0,1,2].map(k=>(C[a*3+k]+C[b*3+k]+C[c*3+k])/765*M[k]),b:[0,1,2,3].map(k=>(B[a*4+k]+B[b*4+k]+B[c*4+k])/3)}}
}
