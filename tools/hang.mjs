// Finds the places for the pictures on the walls and writes them to src/render/hang.json.
// node tools/hang.mjs <built folder> [maps, like 0,3] [folder for pictures of every place]
// It looks at the finished map in the browser: every flat piece of wall with nothing on it, and from how many spots on the ways between the spawns and the sites it can be seen.
import fs from'fs';import sharp from'sharp';import{startServer,startChrome}from'../test/lib.mjs';import{HAND}from'./walls/hand.mjs';
const[dir='dist',maps='0,1,2,3,4,5,6,7,8',prev='']=process.argv.slice(2),AT=JSON.parse(fs.readFileSync('src/render/walls.json','utf8')),DEC=JSON.parse(fs.readFileSync('src/render/decals.json','utf8')),OUT='src/render/hang.json';
// runs in the page
function find(no,AT,DEC,HAND){
 const Q=.08,own=AT[no]||{},team=AT.team||{},size=n=>(own[n]||team[n]).slice(4),scene=HS3.dbg().scene,SC=HS3.scales(),r3=v=>Math.round(v*1000)/1000;let sd=no*7919+17;const rnd=()=>{sd=(sd+0x6D2B79F5)|0;let t=Math.imul(sd^(sd>>>15),1|sd);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296},pick=a=>a[rnd()*a.length|0];
 const TT=[];let t_=performance.now();const T_=n=>{const e=performance.now();TT.push(n+' '+Math.round(e-t_));t_=e};
 // ---- all triangles, and the flat walls among them
 const M=[],tri=[],planes=new Map(),soft=/^(chips|cracks|grime|streak|moss|rust|brickA|brickB|fret|snake|dust|stain)/,off=[];
 for(const o of scene.children){const mk=o.userData.mk;if(!mk||/^(glow|water|art)/.test(mk))continue;const g=o.geometry,P=g.attributes.position.array,U=g.attributes.uv.array,I=g.index.array,m=M.length;M.push({mk,P,U,I});
  for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,x0=Math.min(P[a],P[b],P[c]),x1=Math.max(P[a],P[b],P[c]),y0=Math.min(P[a+1],P[b+1],P[c+1]),y1=Math.max(P[a+1],P[b+1],P[c+1]),z0=Math.min(P[a+2],P[b+2],P[c+2]),z1=Math.max(P[a+2],P[b+2],P[c+2]);if(Math.abs(x0)>HALF+4||Math.abs(z0)>HALF+4)continue;
   if(mk=='decal'){const u=(U[I[i]*2]+U[I[i+1]*2]+U[I[i+2]*2])/3,v=1-(U[I[i]*2+1]+U[I[i+1]*2+1]+U[I[i+2]*2+1])/3,n=Object.keys(DEC).find(n=>{const q=DEC[n];return u>q[0]&&u<q[0]+q[2]&&v>q[1]&&v<q[1]+q[3]});if(!n||soft.test(n))continue;tri.push([x0,x1,y0,y1,z0,z1,m,i,1]);continue}
   tri.push([x0,x1,y0,y1,z0,z1,m,i,0]);if(y1-y0<.05)continue;const fx=x1-x0<.002,fz=z1-z0<.002;if(!fx&&!fz)continue;const e1=[P[b]-P[a],P[b+1]-P[a+1],P[b+2]-P[a+2]],e2=[P[c]-P[a],P[c+1]-P[a+1],P[c+2]-P[a+2]],n=fx?e1[1]*e2[2]-e1[2]*e2[1]:e1[0]*e2[1]-e1[1]*e2[0];if(Math.abs(n)<.01)continue;
   const d=fx?(n>0?0:1):n>0?2:3,k=d+'_'+Math.round((fx?x0:z0)*200);let q=planes.get(k);if(!q)planes.set(k,q={d,c:fx?x0:z0,t:[],A:0});q.t.push(tri.length-1);q.A+=Math.abs(n)/2}}
 // ---- pieces of wall: where there is wall and nothing in front of it. cells: which triangles are near a place
 const CS=2,CN=Math.ceil((HALF+6)*2/CS),ck=v=>Math.max(0,Math.min(CN-1,Math.floor((v+HALF+6)/CS))),cells=Array.from({length:CN*CN},()=>[]),seen_=new Uint32Array(tri.length);let turn=0;tri.forEach((t,n)=>{for(let j=ck(t[4]);j<=ck(t[5]);j++)for(let i=ck(t[0]);i<=ck(t[1]);i++)cells[j*CN+i].push(n)});
 const near=(x0,x1,z0,z1)=>{turn++;const o=[];for(let j=ck(z0);j<=ck(z1);j++)for(let i=ck(x0);i<=ck(x1);i++)for(const n of cells[j*CN+i])if(seen_[n]!=turn){seen_[n]=turn;o.push(tri[n])}return o};
 const W=[];for(const q of planes.values()){if(q.A<.35)continue;const ax=q.d>1,s=q.d%2?-1:1,A0=ax?0:4,run=q.t.map(i=>tri[i]).sort((a,b)=>a[A0]-b[A0]),segs=[];let S=null;for(const t of run){if(S&&t[A0]<S.a1+.3){S.t.push(t);S.a1=Math.max(S.a1,t[A0+1]);S.y0=Math.min(S.y0,t[2]);S.y1=Math.max(S.y1,t[3])}else segs.push(S={a0:t[A0],a1:t[A0+1],y0:t[2],y1:t[3],t:[t]})}
  for(const g of segs){if(g.a1-g.a0<.3||g.y1-g.y0<.3)continue;const nx=Math.ceil((g.a1-g.a0)/Q),ny=Math.ceil((g.y1-g.y0)/Q),f=new Uint8Array(nx*ny).fill(1),mt=new Uint16Array(nx*ny),cv=new Uint8Array(nx*ny);
   // covers cells whose middle is inside a triangle (or its whole box when it is small)
   const paint=(t,v,grow)=>{const{P,I}=M[t[6]],i=t[7],p=[0,1,2].map(k=>{const j=I[i+k]*3;return[(P[j+(ax?0:2)]-g.a0)/Q,(P[j+1]-g.y0)/Q]}),x0=Math.max(0,Math.floor(Math.min(p[0][0],p[1][0],p[2][0])-(grow?.35:0))),x1=Math.min(nx-1,Math.floor(Math.max(p[0][0],p[1][0],p[2][0])+(grow?.35:0))),y0=Math.max(0,Math.floor(Math.min(p[0][1],p[1][1],p[2][1])-(grow?.35:0))),y1=Math.min(ny-1,Math.floor(Math.max(p[0][1],p[1][1],p[2][1])+(grow?.35:0)));
    const a=(p[1][0]-p[0][0])*(p[2][1]-p[0][1])-(p[1][1]-p[0][1])*(p[2][0]-p[0][0]),all=grow&&(Math.abs(a)<30||(x1-x0)*(y1-y0)<12);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(!all){const u=x+.5,w=y+.5;let ok=1;for(let k=0;k<3&&ok;k++){const b=p[k],c=p[(k+1)%3];if(((c[0]-b[0])*(w-b[1])-(c[1]-b[1])*(u-b[0]))*Math.sign(a)<-1e-6)ok=0}if(!ok)continue}v(y*nx+x)}};
   for(const t of g.t)paint(t,k=>{f[k]=0;mt[k]=t[6]},0);
   const C=q.c;for(const t of ax?near(g.a0-.05,g.a1+.05,C-1.8,C+1.8):near(C-1.8,C+1.8,g.a0-.05,g.a1+.05)){const lo=s>0?(ax?t[4]:t[0])-C:C-(ax?t[5]:t[1]),hi=s>0?(ax?t[5]:t[1])-C:C-(ax?t[4]:t[0]);if(hi<(t[8]?.004:.0075)||lo>1.7||t[A0+1]<g.a0-.05||t[A0]>g.a1+.05||t[3]<g.y0||t[2]>g.y1)continue;if(lo>.4){if(!t[8])paint(t,k=>{cv[k]=1},0);continue}if(lo<-.3&&hi>.4&&t[3]-t[2]>.3&&t[A0+1]-t[A0]>.3&&!t[8])continue;paint(t,k=>{f[k]=1},1)}
   let free=0;for(const v of f)free+=!v;if(free*Q*Q<.12)continue;const I=new Int32Array((nx+1)*(ny+1)),V=new Int32Array((nx+1)*(ny+1));for(let y=0;y<ny;y++){let r=0,c=0;for(let x=0;x<nx;x++){const o=(y+1)*(nx+1)+x+1;r+=f[y*nx+x];c+=cv[y*nx+x];I[o]=I[o-nx-1]+r;V[o]=V[o-nx-1]+c}}
   W.push({d:q.d,ax,s,c:C,...g,nx,ny,f,mt,I,V,t0:g.t})}}
 T_('walls');
 const count=(w,x0,y0,x1,y1)=>{const n=w.nx+1;return w.I[y1*n+x1]-w.I[y0*n+x1]-w.I[y1*n+x0]+w.I[y0*n+x0]};
 // is the piece from a (left) and y (bottom) free, w x h metres?
 const isFree=(w,a,y,bw,bh,pad=.03)=>{const x0=Math.floor((a-pad-w.a0)/Q),x1=Math.ceil((a+bw+pad-w.a0)/Q),y0=Math.floor((y-pad-w.y0)/Q),y1=Math.ceil((y+bh+pad-w.y0)/Q);if(!(x0>=0&&y0>=0&&x1<=w.nx&&y1<=w.ny&&count(w,x0,y0,x1,y1)==0))return false;/* a trunk or an awning in front? */const n=w.nx+1,c=w.V[y1*n+x1]-w.V[y0*n+x1]-w.V[y1*n+x0]+w.V[y0*n+x0];return c<=(x1-x0)*(y1-y0)*.07};
 const mkAt=(w,a,y)=>M[w.mt[Math.max(0,Math.min(w.ny-1,Math.floor((y-w.y0)/Q)))*w.nx+Math.max(0,Math.min(w.nx-1,Math.floor((a-w.a0)/Q)))]].mk;
 const at=(w,a,y,o)=>w.ax?[a,y,w.c+w.s*o]:[w.c+w.s*o,y,a];
 // ---- where people look from: the ways between spawns and sites count most
 const E=[],seen=new Map(),add=(x,z,k)=>{const q=Math.round(x)+'_'+Math.round(z);if(seen.has(q)){E[seen.get(q)].k+=k*.4;return}const y=floorAt(x,z);if(y<-50)return;seen.set(q,E.length);E.push({x,z,y:y+1.6,k,s:1})},P=[...SPOT.T.slice(0,2),...SPOT.CT.slice(0,2)],G=[...Object.values(SITES)];
 for(const a of P)for(const b of[...G,...P])if(a!=b)for(const[x,z]of path(a[0],a[1],b[0],b[1]))add(x,z,1);for(const[x,z]of path(G[0][0],G[0][1],G[1][0],G[1][1]))add(x,z,1);const reach=(x,z)=>path(x,z,P[0][0],P[0][1]).length>0||Math.hypot(x-P[0][0],z-P[0][1])<3;
 for(let i=0;i<N*N;i++)if(OPEN[i]&&rnd()<.32){const x=mid(i%N),z=mid(i/N|0);if(reach(x,z))add(x,z,.45)}
 for(let i=E.length-1;i>0;i--){const j=rnd()*(i+1)|0;[E[i],E[j]]=[E[j],E[i]]}
 const BX=B.map(b=>[b[0]-b[2]/2,0,b[1]-b[3]/2,b[0]+b[2]/2,b[4],b[1]+b[3]/2]);if(FL)for(const s of FL.slabs)BX.push(s.slice(0,6));
 const open=(o,p)=>{const d=[p[0]-o[0],p[1]-o[1],p[2]-o[2]];for(const b of BX){let a=0,e=1;for(let i=0;i<3;i++){const q=1/(d[i]||1e-9);let u=(b[i]-o[i])*q,v=(b[i+3]-o[i])*q;if(u>v){const t=u;u=v;v=t}if(u>a)a=u;if(v<e)e=v;if(a>=e)break}if(a<e)return false}const n=Math.ceil(Math.hypot(...d)/1.2);if(FL)for(let i=1;i<n;i++){const t=i/n;if(floorOf(FL,o[0]+d[0]*t,o[2]+d[2]*t)>o[1]+d[1]*t)return false}return true};
 T_('spots');
 // how well a picture (middle p, facing d, height h) can be seen: the sum over all spots. big: how large it should look
 const look=(w,p,h,big=.11,list=null,q=1)=>{let s=0;const N=[[1,0],[-1,0],[0,1],[0,-1]][w.d];for(let i=0;i<E.length;i+=q){const e=E[i],dx=e.x-p[0],dz=e.z-p[2],l=Math.hypot(dx,dz,e.y-p[1]),c=(dx*N[0]+dz*N[1])/l;if(c<.2||l<h*.55||l>60)continue;const v=Math.min(1,h/l/big)*Math.min(1,c*1.5);if(v<.12||!open([e.x,e.y,e.z],p))continue;s+=v*e.k*e.s;if(list)list.push([i,v])}return s*q};
 const lit=(w,p)=>{const N=[[1,0],[-1,0],[0,1],[0,-1]][w.d];return HS3.sunny(p[0]+N[0]*.3,p[1],p[2]+N[1]*.3)?1.3:1};
 const Fl=(w,a)=>{const p=at(w,a,0,.5),f=floorAt(p[0],p[2]);return f>-50?f:null};
 // ---- hanging
 const L=[],R=[],far=(p,l)=>L.every(q=>Math.hypot(q.p[0]-p[0],q.p[1]-p[1],q.p[2]-p[2])>l(q));
 const uvOf=(w,a,y)=>{const x=Math.max(0,Math.min(w.nx-1,Math.floor((a-w.a0)/Q))),k=Math.max(0,Math.min(w.ny-1,Math.floor((y-w.y0)/Q)))*w.nx+x,m=w.mt[k],mk=M[m].mk;const t=w.t0.find(t=>t[6]==m&&t[w.ax?0:4]<=a+.01&&t[w.ax?1:5]>=a-.01&&t[2]<=y+.01&&t[3]>=y-.01)||w.t0.find(t=>t[6]==m),I=M[m].I[t[7]],s=SC[mk]||1,P=M[m].P,U=M[m].U,fr=v=>v-Math.floor(v);return[mk,r3(fr(U[I*2]-P[I*3+(w.ax?0:2)]/s)),r3(fr(U[I*2+1]-P[I*3+1]/s))]};
 const put=(n,w,a,y,W_,rot=0,{on=0,back=0,q=1}={})=>{const[sw,sh]=size(n),h=W_*sh/sw,p=at(w,a,y,0),e=[n,r3(p[0]),r3(p[1]),r3(p[2]),w.d,r3(W_)];if(rot||on||back)e.push(Math.round(rot*10)/10);if(on||back){if(on){e.push(...uvOf(w,a,y));if(!/^(plaster|stucco|brick|block|concrete|metal|steel|wood|shutter|adobe|ashlar|panel|flemish|rubble|glyph|soot|mossy|tadelakt|masonry|ochre)$/.test(e[7]))e[7]='';}else e.push('',0,0)}if(back)e.push(back);L.push({n,p,w:W_,h,d:w.d});R.push(e);
  // the place is taken now
  const x0=Math.max(0,Math.floor((a-W_/2-.1-w.a0)/Q)),x1=Math.min(w.nx,Math.ceil((a+W_/2+.1-w.a0)/Q)),y0=Math.max(0,Math.floor((y-h/2-.1-w.y0)/Q)),y1=Math.min(w.ny,Math.ceil((y+h/2+.1-w.y0)/Q));for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++)w.f[j*w.nx+i]=1;for(let j=0;j<w.ny;j++){let r=0;for(let i=0;i<w.nx;i++){r+=w.f[j*w.nx+i];w.I[(j+1)*(w.nx+1)+i+1]=w.I[j*(w.nx+1)+i+1]+r}}
  if(q){const l=[];look(w,at(w,a,y,.15),h,.11,l);for(const[i,v]of l)E[i].s*=1-.55*v*q}};
 // all places for something bw x bh with its bottom between lo and hi above the ground
 // calm: graffiti and carvings get lost on walls that are full of stones or signs
 let calm=0;const busy=(w,a,y)=>calm&&/^(rubble|mossy|glyph|masonry)$/.test(mkAt(w,a,y))?.15:1;
 const places=(bw,bh,lo,hi,step,big,{min=0,flat=1.3,ok=null,paint=0}={})=>{const o=[];for(const w of W){if(w.a1-w.a0<bw||w.y1-w.y0<bh)continue;for(let a=w.a0+bw/2+.05;a<=w.a1-bw/2-.05;a+=step){const f=Fl(w,a);if(f==null)continue;const f0=Fl(w,a-bw/2+.1),f1=Fl(w,a+bw/2-.1);if(f0==null||f1==null||Math.max(f0,f1,f)-Math.min(f0,f1,f)>flat)continue;const F=Math.max(f0,f1,f);for(let y=F+lo;y<=F+hi+.001;y+=Math.max(.12,(hi-lo)/4)){if(!isFree(w,a-bw/2,y,bw,bh))continue;const p=at(w,a,y+bh/2,.15);if(ok&&!ok(w,p,F))continue;if(!paint&&mkAt(w,a,y+bh/2)=='shutter')continue;const s=look(w,p,bh,big,null,4)*lit(w,p)*busy(w,a,y+bh/2);if(s>min)o.push({w,a,y:y+bh/2,p,s,F})}}}return o.sort((x,y)=>y.s-x.s)};
 // a second look at a place that was found earlier: still free, still worth it?
 const best=(o,bw,bh,big,gap)=>{let B=null;for(const c of o){if(B&&c.s<=B.t)break;if(!isFree(c.w,c.a-bw/2,c.y-bh/2,bw,bh))continue;if(!far(c.p,gap))continue;const t=look(c.w,c.p,bh,big)*lit(c.w,c.p)*busy(c.w,c.a,c.y);if(!B||t>B.t)B={...c,t}}return B};
 const dT=e=>path(e[0],e[2],SPOT.T[0][0],SPOT.T[0][1]).length,dC=e=>path(e[0],e[2],SPOT.CT[0][0],SPOT.CT[0][1]).length,names=k=>Object.keys(own).filter(n=>n[0]==k),note={};
 const nearBy=p=>{let B=null,m=1e9;for(const e of E){const d=Math.hypot(e.x-p[0],e.z-p[2]);if(d<m&&open([e.x,e.y,e.z],p)){m=d;B=e}}return B?[B.x,B.y,B.z]:p};
 // what was chosen by hand comes first
 for(const h of HAND[no]||[])if(h.at){/* [x, y, z] close to the wall that is meant */const[sw,sh]=size(h.n),bw=h.w||sw,bh=bw*sh/sw;let B=null;for(const w of W){const a=w.ax?h.at[0]:h.at[2],o=w.ax?h.at[2]:h.at[0];if(h.d!=null&&w.d!=h.d||Math.abs(o-w.c)>1.2)continue;for(let q=-1.5;q<=1.5;q+=.1)for(let v=-1;v<=1;v+=.1)if(isFree(w,a+q-bw/2,h.at[1]+v-bh/2,bw,bh)){const e=Math.abs(q)+Math.abs(v)+Math.abs(o-w.c);if(!B||e<B.e)B={e,w,a:a+q,y:h.at[1]+v}}}if(B)put(h.n,B.w,B.a,B.y,bw,h.r||0,{on:/^[mgxkwe]/.test(h.n)&&!/^e/.test(h.n)?1:0,back:h.n[0]=='s'?1:h.n[0]=='b'&&h.n!='bT'&&h.n!='bC'?2:0});else(note.hand??=[]).push(h.n)}
 // the big ones: as large as the wall allows
 for(const n of[...names('m'),...names('w')]){const[sw,sh]=size(n);let B=null;for(const k of[1.15,1,.85,.72,.6,.5]){const bw=sw*k,bh=sh*k,o=places(bw,bh,.55,2.6,.5,.16,{flat:2.2}),c=best(o,bw,bh,.16,q=>/^[mw]/.test(q.n)?16:0);if(c&&(!B||c.t*k>B.v*1.06))B={...c,v:c.t*k,bw}}if(B)put(n,B.w,B.a,B.y,B.bw,0,{on:1});else(note.no??=[]).push(n)}
 calm=1;for(const n of names('k')){const[sw,sh]=size(n);for(let i=0;i<2;i++){const B=best(places(sw,sh,.5,2.4,.4,.12,{flat:.8}),sw,sh,.12,q=>q.n==n?16:0);if(B)put(n,B.w,B.a,B.y,sw,0,{on:1})}}
 calm=0;
 // boards and signs hang above your head
 for(const n of names('b')){const[sw,sh]=size(n);const o=places(sw,sh,2.45,4.2,.5,.12);for(let i=0;i<2;i++){const B=best(o,sw,sh,.12,q=>q.n==n?26:/^b\d/.test(q.n)?9:0);if(B&&(i==0||B.t>6))put(n,B.w,B.a,B.y,sw,0,{back:2})}}
 for(const n of names('s')){const[sw,sh]=size(n);const o=places(sw,sh,2.35,3.4,.45,.055);for(let i=0;i<2;i++){const B=best(o,sw,sh,.055,q=>q.n==n?22:q.n[0]=='s'?6:0);if(B&&(i==0||B.t>5))put(n,B.w,B.a,B.y,sw,0,{back:1})}}
 // the two pictures the owner picked: two good places each
 const pw=1.02,ph=1.44,O4=[1,2,3,4].map(n=>places(n*.86-.12,1.05,1.02,1.2,.4,.1)),U=names('u').length?names('u'):Object.keys(team).filter(n=>n[0]=='u');
 {const o=places(1.02,1.45,.72,.95,.4,.11);for(let i=0;i<2;i++)for(const n of U){const[sw,sh]=size(n),B=best(o,sw+.06,sh,.11,q=>q.n==n?26:q.n[0]=='u'?9:1.2);if(B)put(n,B.w,B.a,B.y,sw,(rnd()-.5)*3)}}
 // propaganda: by the way each team comes from
 {const o=places(.95,1.36,.75,1,.4,.11);for(const[k,t]of[['t','T'],['c','CT']]){const l=Object.keys(team).filter(n=>n[0]==k&&/\d/.test(n)),mine=o.filter(c=>{const e=nearBy(c.p),a=dT(e),b=dC(e);return k=='t'?a<=b*1.15+2:b<=a*1.15+2});let i=0;for(const n of[...l,...l.slice(0,4)]){const B=best(mine,1.0,1.4,.11,q=>q.n==n?22:/^[tc]\d/.test(q.n)?3.2:/^u/.test(q.n)?3:1.1);if(!B)continue;const sw=size(n)[0];put(n,B.w,B.a,B.y,sw,(rnd()-.5)*3.4);
   // a second one right next to it now and then
   if(i++%3==0){const m=l[(l.indexOf(n)+2)%l.length];for(const s of[1,-1]){const a=B.a+s*1.06;if(isFree(B.w,a-.5,B.y-.7,1,1.4)&&L.every(q=>q.n!=m||Math.hypot(q.p[0]-B.p[0],q.p[2]-B.p[2])>14)){put(m,B.w,a,B.y+(rnd()-.5)*.1,sw,(rnd()-.5)*4,{q:.3});break}}}}}
  calm=1;for(const[n,t]of[['bT','T'],['bC','CT'],['xT','T'],['xC','CT']])if(team[n]){const[sw,sh]=size(n),o=places(sw,sh,1,1.7,.5,.12,{paint:1}).filter(c=>{const e=nearBy(c.p);return t=='T'?dT(e)<dC(e)*.6:dC(e)<dT(e)*.6}),B=best(o,sw,sh,.12,q=>2.2);if(B)put(n,B.w,B.a,B.y,sw,/^x/.test(n)?(rnd()-.5)*8:0,{on:1})}}
 calm=0;
 // the map's own posters: rows of one to four
 {const l=names('p'),used={};const cnt=Math.min(30,Math.max(16,Math.round(E.length/14)));for(let k=0;k<cnt;){const n=[3,1,2,4,1,2,3,1][k%8];let B=null,m=n;for(;m>=1&&!B;m--)B=best(O4[m-1],m*.86-.12,1.05,.1,q=>/^[ptcu]/.test(q.n)?3.4+m*.5:.9);m++;if(!B)break;
   for(let j=0;j<m;j++){let p=null,v=1e9;for(const n of l){const s=(used[n]||0)+rnd()*.9+(L.some(e=>e.n==n&&Math.hypot(e.p[0]-B.p[0],e.p[2]-B.p[2])<13)?20:0);if(s<v){v=s;p=n}}used[p]=(used[p]||0)+1;put(p,B.w,B.a+(j-(m-1)/2)*.86*(B.w.d==0||B.w.d==3?1:1),B.y+(rnd()-.5)*.09,size(p)[0],(rnd()-.5)*4.5,{q:j?0:1})}k+=m}}
 calm=1;for(const n of[...names('g'),...names('g').slice(0,2)]){const[sw,sh]=size(n),B=best(places(sw,sh,.75,1.35,.45,.12,{flat:.5,paint:1}),sw,sh,.12,q=>q.n==n?24:/^[gx]/.test(q.n)?6:.9);if(B)put(n,B.w,B.a,B.y,sw,(rnd()-.5)*5,{on:1})}
 calm=0;
 // the small jokes: where few people look, but where you can walk up to
 T_('hang');return{ms:TT,list:R,note,walls:W.length,tris:tri.length,eyes:E.length,
  // from where to look at each one, for the pictures
  cams:R.map((e,i)=>{const q=L[i],N=[[1,0],[-1,0],[0,1],[0,-1]][q.d],D=Math.max(1.6,Math.max(q.w*.9,q.h*1.5));for(const k of[1,.8,1.3,.6,.45])for(const t of[0,.35,-.35,.7,-.7]){const c=Math.cos(t),s=Math.sin(t),dx=N[0]*c-N[1]*s,dz=N[0]*s+N[1]*c,o=[q.p[0]+dx*D*k,q.p[1],q.p[2]+dz*D*k];const f=floorAt(o[0],o[2]);o[1]=Math.max(f+1.2,Math.min(q.p[1],f+2.4));if(open(o,[q.p[0]+N[0]*.1,q.p[1],q.p[2]+N[1]*.1]))return[o,q.p]}return[[q.p[0]+N[0]*D*.5,q.p[1],q.p[2]+N[1]*D*.5],q.p]})}}
const s=await startServer(dir),c=await startChrome(),old=()=>fs.existsSync(OUT)?JSON.parse(fs.readFileSync(OUT,'utf8')):{};
try{const p=await c.page({isolated:true});await p.size(400,300);await p.cmd('Page.addScriptToEvaluateOnNewDocument',{source:"window.HS_DEBUG=1;try{localStorage.setItem('hs_gfx','medium')}catch(e){}"});await p.goto(s.url+'dev.html');await p.until('window.HS_READY',90000,'boot');await p.js('window.requestAnimationFrame=()=>0;think=()=>{};matchStep=()=>{};1');
 for(const m of maps.split(',').map(Number)){if(!AT[m])continue;const t=Date.now();await p.js(`HS3.hang(${m},[]);loadMap(${m});1`);const r=await p.js(`(${find})(${m},${JSON.stringify({[m]:AT[m],team:AT.team})},${JSON.stringify(DEC)},${JSON.stringify(HAND)})`);const J=old();J[m]=r.list;const by={};for(const e of r.list)by[e[0]]=(by[e[0]]||0)+1;
  console.log('map',m,(r.ms||[]).join('/')+' ms',r.list.length+' pictures',((Date.now()-t)/1000).toFixed(1)+'s',r.walls+' pieces of wall',r.tris+' triangles',r.eyes+' spots',JSON.stringify(r.note),Object.entries(by).map(([k,v])=>k+(v>1?'x'+v:'')).join(' '));fs.writeFileSync(OUT,'{'+Object.keys(J).sort().map(k=>`"${k}":[\n${J[k].map(e=>JSON.stringify(e)).join(',\n')}]`).join(',\n')+'}\n');
  if(prev){await p.js(`HS3.hang(${m},${JSON.stringify(r.list)});loadMap(${m});1`);await p.until('HS3.artReady()',20000);await p.size(400,300);const w=400,h=300,cols=8,shots=[];for(let i=0;i<r.cams.length;i++){const[o,q]=r.cams[i],yaw=Math.atan2(o[0]-q[0],o[2]-q[2]),pit=Math.atan2(q[1]-o[1],Math.hypot(q[0]-o[0],q[2]-o[2]));const u=await p.js(`(()=>{Object.assign(V4,{chars:[],vm:null,now:50000,dt:.016,smokes:[],adapt:false,tracers:[],bomb:null});Object.assign(V4.cam,{x:${o[0]},y:${o[1]},z:${o[2]},yaw:${yaw},pit:${pit},roll:0,fov:80});for(let i=0;i<2;i++)HS3.frame(V4);return document.getElementById('c').toDataURL('image/jpeg',.85)})()`);shots.push({input:Buffer.from(u.split(',')[1],'base64'),n:r.list[i][0]})}
   const W=cols*w,H=Math.ceil(shots.length/cols)*h,img=[];for(let i=0;i<shots.length;i++){const x=(i%cols)*w,y=(i/cols|0)*h;img.push({input:await sharp(shots[i].input).resize(w,h,{fit:'cover'}).toBuffer(),left:x,top:y},{input:Buffer.from(`<svg width="60" height="22"><rect width="60" height="22" fill="#000a"/><text x="4" y="16" font-size="15" fill="#fff" font-family="sans-serif">${shots[i].n}</text></svg>`),left:x,top:y})}
   await sharp({create:{width:W,height:H,channels:3,background:'#000'}}).composite(img).jpeg({quality:84}).toFile(`${prev}/hang${m}.jpg`)}}
 if(p.log.length)console.log('log:',p.log.slice(0,5).join(' | ').slice(0,900))}finally{await c.stop();s.stop()}
