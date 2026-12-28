// The last few millimetres after tools/clear.mjs: measures the real pose in the game, at every hundredth of a move, and shifts the path of the left hand where fingers still go through metal.
// node tools/build.mjs dist && cp server.js hub.js feedback.js dist/ && node tools/polish.mjs <gun> <looks>      check with tools/checkhands.mjs
import fs from'fs';import {field} from'./solid.mjs';import {handPage,LOOK} from'./handpage.mjs';
const [,,gun,ls='t']=process.argv,OUT='src/render/clear.json',H=await handPage(),MV={dr:'rack',re:'reload',in:'inspect',cy:'cycle'},t0=Date.now();
try{const T=JSON.parse(fs.readFileSync(OUT)),parts=await H.parts(gun),F={};for(const k in parts)F[k]=field(parts[k],{cell:.003,pad:.03,close:.004});
 const deep=(f,z)=>{const P=f.V[z],n=P.length/3,ds=[];for(let i=0;i<P.length;i+=3){let e=9;for(const k in F){const M=f.M[k];if(!M)continue;const x=P[i]-M[12],y=P[i+1]-M[13],v=P[i+2]-M[14],d=F[k].d(M[0]*x+M[1]*y+M[2]*v,M[4]*x+M[5]*y+M[6]*v,M[8]*x+M[9]*y+M[10]*v);if(d<e)e=d}ds.push(-e*1e3)}ds.sort((a,b)=>b-a);return ds[Math.floor(n*.06)]},
  set=()=>H.p.js(`HS3.clearance(${JSON.stringify(T)});1`),see=async(k,a,b)=>JSON.parse(await H.p.js(`(()=>{window.HOLD=1;POSE();POSE();const o=[];for(let t=${a};t<=${b}+.001;t+=.01){POSE('${MV[k]}',t);const g=GRAB();o.push({t:+t.toFixed(3),V:{LF:g.V.LF,LH:g.V.LH,LA:g.V.LA},M:g.M})}return JSON.stringify(o)})()`)),
  /* how much too deep, all moments together, the worst one more */cost=fr=>{let c=0,m=0,at=0;for(const f of fr)for(const[z,l]of[['LF',4],['LH',4],['LA',3.4]]){const d=deep(f,z)-l;if(d>0){c+=d;if(d>m){m=d;at=f.t}}}return[c+m*2,m,at]};
 for(const look of ls.split(',')){await H.frames(gun,look,.4);const L=(T[gun]??={})[look]??={};
  for(const k in MV){await set();const all=await see(k,.01,.99).catch(()=>null);if(!all)continue;let[c0,m0,at]=cost(all);if(m0<=.6)continue;const first=m0;
   for(let r=0;r<6&&m0>.6&&Date.now()-t0<(+process.env.SECS||100)*1e3;r++){const w=all.length?[Math.max(.01,at-.09),Math.min(.99,at+.09)]:0,id=(L.idL||[0,0,0,0]).slice(0,4),cur=(L[k+'L']||[0,...id,1000,...id]).slice(),rows=[];for(let i=0;i<cur.length;i+=5)rows.push(cur.slice(i,i+5));
    const u=Math.round(at*1000),val=x=>{let i=0;while(i<rows.length-1&&rows[i+1][0]<x)i++;const A=rows[i],B=rows[Math.min(rows.length-1,i+1)],q=B[0]>A[0]?(x-A[0])/(B[0]-A[0]):0;return A.slice(1).map((v,j)=>v+(B[j+1]-v)*q)},v0=val(u),e0=[val(Math.max(0,u-55)),val(Math.min(1000,u+45))];
    let best=[cost(await see(k,...w))[0],null];const base=best[0];
    for(const s of[10,20])for(const[x,y,z,o]of[[-1,0,0,0],[0,-1,0,0],[0,1,0,0],[-1,-1,0,0],[-1,1,0,0],[0,0,1,0],[0,0,-1,0],[1,0,0,0],[0,0,0,-1],[0,0,0,1]])for(const du of[0,-15]){const q=u+du,mid=[q,v0[0]+x*s,v0[1]+y*s,v0[2]+z*s,Math.max(0,Math.min(100,v0[3]+o*s))].map(Math.round),n=[...rows.filter(a=>a[0]<=q-55),[Math.max(1,q-55),...e0[0].map(Math.round)],mid,[Math.min(999,q+55),...e0[1].map(Math.round)],...rows.filter(a=>a[0]>=q+55)].filter((a,i,l)=>!i||a[0]>l[i-1][0]);
     L[k+'L']=n.flat();await set();const c=cost(await see(k,...w))[0]+s*.02;if(c<best[0]-.2)best=[c,n.flat()]}
    if(!best[1]){L[k+'L']=cur;await set();break}L[k+'L']=best[1];await set();const a2=await see(k,.01,.99);[c0,m0,at]=cost(a2)}
   console.log(gun,look,k,'too deep by',first.toFixed(1),'->',m0.toFixed(1),'mm at',at,((Date.now()-t0)/1000|0)+' s')}}
 fs.writeFileSync(OUT,JSON.stringify(T))}finally{await H.stop()}
