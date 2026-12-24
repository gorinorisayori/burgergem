// Fits the left hand of every character under the bomb, and works out where the tip of the typing finger is -> src/render/c4grip.json
// node tools/holdc4.mjs <hands cache written by hold.mjs> <the bomb as triangles, the way it is held>
import fs from'fs';import {fit,startOf} from'./hold.mjs';import {field,qmul,qinv,qrot,qaxis,qbasis,cross,norm,add,dot,sub,FN,finger,handCaps} from'./solid.mjs';import {HANDS} from'../src/render/poses.mjs';
const [,,hc,tc]=process.argv,D=JSON.parse(fs.readFileSync(hc)),C=JSON.parse(fs.readFileSync(tc)),F=field(C.out.flatMap(m=>m.t),{cell:.002,pad:.05,close:.004}),OUT='src/render/c4grip.json',out={};
// nothing but the thumb may lie on top, and that only beside the keys
const boxT=(a,b)=>{const P=i=>[i&1?b[0]:a[0],i&2?b[1]:a[1],i&4?b[2]:a[2]],o=[];for(const f of[[0,2,3,1],[4,5,7,6],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]])o.push(...P(f[0]),...P(f[1]),...P(f[2]),...P(f[0]),...P(f[2]),...P(f[3]));return o},TOP=field(boxT([-.034,.0235,-.1],[.09,.085,.11]),{cell:.004,pad:.06});
const bas=(n,f)=>{n=norm(n);const y=n.map(v=>-v),z=norm(add(f,n,-dot(f,n))).map(v=>-v);return qbasis(cross(y,z),y,z)};
// how the game holds it: engine.js, C4P
const cam={p:[-.005,-.135,-.35],q:qaxis([1,0,0],.82)};
for(const h of Object.keys(D.hands).filter(h=>HANDS[h]==h)){const arm=D.hands[h].arm,H=D.hands[h].Left,mid=(H.F.Middle||H.F.Index).J[0];let best=null;
 // the palm under the left edge, fingers running under the bomb, thumb over the side on top
 const starts=[];for(const[nx,fx,z]of[[.35,.72,.03],[.6,.6,.03],[.2,.8,.045],[.5,.5,.02],[.8,.35,.03],[.35,.72,.055]]){const q=bas([nx,1,-.05],[fx,-.1,-.7]),c=[-.045,-.0225,z],o=sub(c,qrot(q,[0,-.018,mid[2]*.8]));starts.push(startOf(H,true,[0,0,0],{o,q,F:FN.map(n=>H.F[n]?[.45,.7,.4]:null),th:[.6,-.5,-.62,.25]}))}
 for(const st of starts){const r=fit({H,arm,left:true,K:[0,0,0],S:[{c:1,s:0,k:[0,0,0]}],body:[{F},{F:TOP}],cam,want:{wrap:1.1,palm:1.1,pk:.5,thumb:1.3,fore:.6},starts:[{...st,o:st.o}],tries:4,wild:.7,iters:1300,prior:[.04,.6,.05]});if(!best||r.info.J<best.info.J)best=r}
 const r=best,R=D.hands[h].Right;const TH=[.62,-.3,-.72,.55],Fr=FN.map((n,i)=>R.F[n]?i?[1.22+i*.04,1.62,1]:h=='sayori'?[.85,.55,.3]:[.62,.5,.3]:null),tip=(J=>{const a=J[2],b=J[3];return add(a,sub(b,a),.92)})(finger(R.F.Index,Fr[0]));
 // the other hand: only the first finger is out
 // tilted just enough that the closed fingers stay off the bomb whichever key it is on
 const G={F:Fr,th:TH};let q,deep;for(let t=-.2;t<1.6;t+=.04){q=bas([-.3,-.95,-t],[-.66,-t,-.72]);deep=0;for(const k in C.ks){const o=sub(add(C.ks[k],[0,R.F.Index.rad[2],0]),qrot(q,tip));handCaps(R,'R',{o,q,...G}).forEach(([a,b,rd,n])=>{if(n=='Index')return;for(let t=0;t<=1;t+=.25){const p=add(a,sub(b,a),t),d=F.d(...p)-rd;if(-d>deep)deep=-d}})}if(deep<.0015)break}
 out[h]={L:{o:r.w,q:r.q,F:r.F,th:r.th,e:r.e},R:{q:q.map(v=>+v.toFixed(4)),tip:tip.map(v=>+v.toFixed(4)),r:+R.F.Index.rad[2].toFixed(4),F:Fr.map(f=>f&&f.map(v=>+v.toFixed(2))),th:TH}};
 console.log(h.padEnd(7),'left: inside',r.info.pen.toFixed(1),'mm, forearm',r.info.pa.toFixed(1),'gap',r.info.gap.toFixed(1),'cost',r.info.J.toFixed(1),'| right inside',(deep*1000).toFixed(1),'tilt',(Math.asin(-qrot(q,[0,0,-1])[1])*57.3).toFixed(0),'tip',out[h].R.tip.join())}
fs.writeFileSync(OUT,JSON.stringify({keys:C.ks,...out}));console.log('written',fs.statSync(OUT).size,'bytes');
