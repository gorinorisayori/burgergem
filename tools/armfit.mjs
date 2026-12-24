// Measures the arm of every character in the browser: how thick it is all the way from the wrist to the shoulder, as five numbers per ring (round + oval),
// so src/render/arms.js can build smooth sleeves of the same shape. needs a fresh dist. node tools/armfit.mjs → src/render/arms.json
import {startServer,startChrome} from'../test/lib.mjs';import fs from'fs';
const s=await startServer('dist'),c=await startChrome();try{const p=await c.page({isolated:true});await p.goto(s.url+'dev.html');await p.until('window.HS_READY',60000,'boot');
const r=JSON.parse(await p.js(`(()=>{const D=HS3.dbg(),T=D.T,out={},ST=.02,NA=24,V=(...a)=>new T.Vector3(...a);
for(const kd in D.proto){const P=D.proto[kd];if(!P||!P.armGeo)continue;const G=P.armGeo,ix=G.index.array,pos=G.attributes.position,M=P.mesh,v=V();M.skeleton.update();const sg=Math.sign(P.pb.LeftHand.x),H=P.pb.LeftHand,E=P.pb.LeftForeArm,A=P.pb.LeftArm;
 const Q=new Map(),at=i=>{let q=Q.get(i);if(!q){v.fromBufferAttribute(pos,i);M.applyBoneTransform(i,v);v.applyMatrix4(M.matrixWorld);v.y-=P.lo;v.multiplyScalar(P.k).add(P.off);Q.set(i,q=v.clone())}return q};
 // loose pieces: girls, CT and T have the hand apart from the sleeve
 const W=new Map(),id=new Map(),par=new Map(),find=a=>{while((par.get(a)??a)!==a)a=par.get(a);return a};for(const i of new Set(ix)){const k=at(i).toArray().map(t=>Math.round(t*5000)).join();if(!W.has(k))W.set(k,i);id.set(i,W.get(k))}
 for(let i=0;i<ix.length;i+=3){const a=find(id.get(ix[i])),b=find(id.get(ix[i+1])),d=find(id.get(ix[i+2]));par.set(b,a);par.set(find(d),find(a))}
 const L1=H.distanceTo(E),L2=E.distanceTo(A),t1=E.clone().sub(H).normalize(),t2=A.clone().sub(E).normalize();
 // the middle line, rounded at the elbow
 const mid=s=>{if(s<L1-.06)return[H.clone().addScaledVector(t1,s),t1];if(s>L1+.06)return[E.clone().addScaledVector(t2,s-L1),t2];const u=(s-L1+.06)/.12,a=E.clone().addScaledVector(t1,-.06),b=E.clone().addScaledVector(t2,.06),q=a.clone().multiplyScalar((1-u)*(1-u)).addScaledVector(E,2*u*(1-u)).addScaledVector(b,u*u);return[q,t1.clone().lerp(t2,u).normalize()]};
 const Cc=new Map();for(let i=0;i<ix.length;i+=3){if(at(ix[i]).x*sg<0)continue;const k=find(id.get(ix[i]));let e=Cc.get(k);if(!e)Cc.set(k,e={t:[],hi:-9});e.t.push(i);for(let j=0;j<3;j++)e.hi=Math.max(e.hi,at(ix[i+j]).clone().sub(H).dot(t1))}
 const L=[...Cc.values()].filter(e=>e.t.length>20).sort((a,b)=>b.hi-a.hi);let use=L.length>1?(kd=='t'?L.filter(e=>e.hi>.3&&e.hi<.45):L.filter(e=>e.hi>.4).slice(0,1)):L;if(kd=='yuri'||/sayori|natsuki|monika/.test(kd))use=L.filter(e=>e.hi>.45);
 const tris=use.flatMap(e=>e.t).map(i=>[at(ix[i]),at(ix[i+1]),at(ix[i+2])]),ray=new T.Ray(),hit=V(),rings=[],s1=L1+Math.min(L2,.26);
 for(let s=-.02;s<=s1+1e-6;s+=ST){const[o,t]=mid(s),u=V(0,1,0).addScaledVector(t,-t.y).normalize(),w=V().crossVectors(t,u),R=[];for(let a=0;a<NA;a++){const th=a/NA*Math.PI*2,d=u.clone().multiplyScalar(Math.cos(th)).addScaledVector(w,Math.sin(th));ray.set(o,d);let m=-1;for(const q of tris){if(q[0].distanceTo(o)>.2&&q[1].distanceTo(o)>.2)continue;const h=ray.intersectTriangle(q[0],q[1],q[2],false,hit);if(h)m=Math.max(m,h.distanceTo(o))}if(m>.012&&m<.13)R.push([th,m])}
  if(R.length<NA*.7){rings.push(null);continue}const n=R.length,f=g=>R.reduce((x,[th,m])=>x+m*g(th),0)/n;rings.push([f(()=>1),2*f(Math.cos),2*f(Math.sin),2*f(x=>Math.cos(2*x)),2*f(x=>Math.sin(2*x))].map(q=>Math.round(q*10000)))}
 out[kd]={L1:+L1.toFixed(4),L2:+L2.toFixed(4),mirror:+Math.max(...['Hand','ForeArm','Arm'].map(n=>{const a=P.pb['Left'+n],b=P.pb['Right'+n];return Math.hypot(a.x+b.x,a.y-b.y,a.z-b.z)})).toFixed(4),r:rings}}
return JSON.stringify(out)})()`));
for(const k in r)console.log(k,'forearm',r[k].L1,'upper',r[k].L2,'left/right differ',r[k].mirror,'\n  ',r[k].r.map((q,i)=>(i*2-2)+':'+(q?q[0]/100:'-')).join(' '));
fs.writeFileSync('src/render/arms.json',JSON.stringify(r).replace(/\],\[/g,'],\n['))}finally{await c.stop();s.stop()}
