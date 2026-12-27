// What a war leaves on a wall: shell hits, bursts of fire, soot, dirt that ran down, cement patches, big cracks. One sheet that all maps share.
// Nothing here is drawn by hand. Every piece is worked out as a small relief (how deep, what is down there) and then lit from above, so holes look deep.
import{H,cl,mix,ss,vn,pn,pf,warp,cell,net,mod}from'../noise.mjs';
export const W=2048;const HH=2560;export{HH as H};
const M3=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
// f(x,y in metres, u, v, i, j) -> {z: metres in front of the wall (holes are negative), c: colour, a: how solid}. s: pixels in a metre
const relief=(f,{dep=1,soft=0}={})=>(w,h,m)=>{const s=w/m,Z=new Float32Array(w*h),C=new Float32Array(w*h*4);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const r=f(i/s,j/s,(i+.5)/w,(j+.5)/h,i,j),o=j*w+i;Z[o]=r.z*s*dep;C[o*4]=r.c[0];C[o*4+1]=r.c[1];C[o*4+2]=r.c[2];C[o*4+3]=cl(r.a)}
 const z=(i,j)=>Z[cl(j,0,h-1)*w+cl(i,0,w-1)];return(i,j)=>{const o=j*w+i,a=C[o*4+3];if(a<=.004)return[0,0,0,0];const q=Z[o],dx=(z(i+1,j)-z(i-1,j))*.5,dy=(z(i,j-1)-z(i,j+1))*.5,l=Math.hypot(dx,dy,1);let k=(.3*dx-.62*dy+.72)/l/.72;/* what lies in the shade of the edge above it */let sh=0;for(const t of[2,4,7,11,17])sh=Math.max(sh,(z(i-t*.25|0,j-t)-q-t*.55)/3);/* and deep down there is less light */let oc=0;for(const[a,b]of[[7,0],[-7,0],[0,7],[0,-7],[5,5],[-5,5],[5,-5],[-5,-5]])oc+=cl((z(i+a,j+b)-q)/14);k=cl(k,.3,1.45)*(1-.55*cl(sh))*(1-.075*oc);const e=ss(0,6,Math.min(i,w-1-i,j,h-1-j));return[cl(C[o*4]*k),cl(C[o*4+1]*k),cl(C[o*4+2]*k),a*e]}};
const rnd=s=>{let k=0;return()=>H(++k,s*7+3,s)};
// places hit by a bullet or a splinter. [x, y, radius, bullet?]
const near=(P,x,y,k=2.6)=>{let b=null,d=9;for(const p of P){const e=Math.hypot(p[0]-x,p[1]-y)/p[2];if(e<d&&e<k){d=e;b=p}}return b&&[b,d]};
const COAT=[.8,.77,.715],CORE=[.6,.565,.51],BRK=[.69,.51,.42],MORT=[.7,.67,.62];
// one hit in plaster or concrete: a shallow bowl with a ragged edge, a dark hole where the bullet went in, pale dust around it
const pock=(P,sd)=>(x,y,o)=>{const n=pn(x,y,34,sd,34)-.5,n2=pn(x,y,90,sd+1,90)-.5,q=near(P,x+n*.012,y+n2*.008);if(!q)return o;const[p,d0]=q,an=Math.atan2(y-p[1],x-p[0]),d=d0*(1+.75*(vn(an/6.2832+.5,p[0]*7%1,7,sd+2)-.5)+n*.7+n2*.25);
 if(d<1){const b=1-d*d,g=vn(x,y,240,sd+3),z=-p[2]*(.3*Math.min(1,b*1.5)+.12*n+(p[3]?1.2*ss(.24,.14,d0):0))+n2*.004,c=M3(COAT,CORE,ss(.75,.2,d)*.8).map(v=>v*(.92+.2*(g-.5)));return{z:Math.min(o.z,z),c:p[3]&&d0<.2?[.1,.09,.08]:c,a:Math.max(o.a,ss(1,.93,d))}}
 const h=ss(2.6,1,d)*.3;return o.a>h?o:{z:o.z,c:o.a>.02?M3(o.c,COAT,.5):COAT,a:Math.max(o.a,h*(.6+pn(x,y,50,sd+4,50)*.6))}};
const none=()=>({z:0,c:[.1,.09,.08],a:0});
// bricks laid in mortar, some of them broken out
const bricks=(x,y,sd)=>{const bw=.235,bh=.078,row=Math.floor(y/bh),X=x/bw+(row&1)*.5,ix=Math.floor(X),fx=X-ix,fy=y/bh-row,d=Math.min(Math.min(fx,1-fx)*bw,Math.min(fy,1-fy)*bh),r=(pn(x,y,60,sd)-.5)*.008,e=ss(.004,.0105,d+r),id=H(ix,row,sd+1),i2=H(ix,row,sd+2),gone=id>.9?1:0,g=vn(x,y,210,sd+3),m=pf(x,y,14,sd+4,4),k=.8+.36*(i2-.5)+.2*(g-.5)+.24*(m-.5),b=[BRK[0]*k*1.02,BRK[1]*k*(1+.12*(id-.5)),BRK[2]*k];return{z:-.02+e*.011*(gone?-3:1)+(m-.5)*.006,c:M3(MORT.map(v=>v*(.86+.2*(g-.5))),gone?CORE.map(v=>v*.7):b,e),a:1}};
// ---------- a shell that went off on a wall ----------
const blast=(sd,m,r1,{brick=1,bars=0,n=70}={})=>{const R=rnd(sd),c=m/2,P=[];for(let i=0;i<n;i++){const a=R()*6.2832,d=r1*(.75+Math.pow(R(),1.5)*1.55),r=(.012+.03*R()*R())*(1.5-d/m);P.push([c+Math.cos(a)*d,c+Math.sin(a)*d*.96,r,0])}const hit=pock(P,sd+50);
 return relief((x,y,u,v)=>{const X=x-c,Y=y-c,an=Math.atan2(Y,X)/6.2832+.5,d=Math.hypot(X,Y*1.04),wob=(pf(x*.4,y*.4,3,sd,5)-.5),fine=pn(x,y,20,sd+1,20)-.5,ff=pn(x,y,70,sd+2,70)-.5,ray=pn(an,d*.09,26,sd+3,2),D=d+wob*r1*1.25+fine*.045+ff*.012;
  // soot and dust thrown out in rays
  const so=ss(m*.5,r1*.75,d+(ray-.5)*m*.34+wob*.3)*(.42+.5*ss(.3,.75,ray))*ss(m*.5,m*.4,d);let o={z:0,c:M3([.13,.118,.105],[.3,.27,.235],ss(.35,.8,pf(x,y,3,sd+4,4))),a:so*.8};
  o=hit(x,y,o);if(D<r1){const e=ss(r1,r1-.012,D),coat=r1*.86+(pn(x,y,9,sd+5,9)-.5)*.17,core=r1*.42+(pf(x,y,5,sd+6,4)-.5)*.3,g=vn(x,y,230,sd+7),mm=pf(x,y,11,sd+8,5);let q={z:-.016+(mm-.5)*.007,c:COAT.map(v=>v*(.87+.22*(g-.5)+.26*(mm-.5))),a:e};
   if(D<coat){const b=brick?bricks(x,y,sd+20):(()=>{const[f1,f2,id]=cell(x*.8,y*.8,34,sd+21),st=ss(.05,.2,f2);return{z:-.028+(mm-.5)*.03+st*.004,c:M3(CORE.map(v=>v*(.82+.3*(mm-.5))),[.62,.6,.56].map(v=>v*(.7+.55*id)),st*.7),a:1}})();const k=ss(coat,coat-.01,D);q={z:mix(q.z,b.z,k),c:M3(q.c,b.c,k),a:e}}
   if(D<core){const k=ss(core,core-.07,D),dp=ss(core,core*.15,D),st=cell(x,y,15,sd+9),lump=pf(x,y,7,sd+10,5);q={z:mix(q.z,-.03-.1*dp+(lump-.5)*.09+(st[1]-.3)*.02,k),c:M3(q.c,CORE.map(v=>v*(.66+.5*(lump-.5)+.3*(st[2]-.5)-.22*dp)),k),a:e};}
   // iron in the concrete, bent and rusty
   if(bars&&D<coat*1.02)for(let i=0;i<bars;i++){const h=i%2,b=(i-(bars-1)/2)*.17,t=h?X:Y,s=(h?Y:X)-b-Math.sin(t*7+i*2)*.02,q0=Math.abs(s)/.0085;if(q0<1){const zz=-.008+Math.sqrt(1-q0*q0)*.0085+.0012*Math.sin(t*330);if(zz>q.z)q={z:zz,c:[.42+.12*(g-.5),.25+.07*(g-.5),.15],a:e}}}
   /* burnt black in the middle and at the rim above */const bk=ss(r1*.9,r1*.2,D)*.35+ss(.35,.75,pf(x,y,4,sd+11,4))*.3;o={z:q.z,c:M3(o.a>.3?M3(q.c,o.c,.1):q.c,[.1,.09,.08],bk),a:Math.max(o.a,q.a)}}
  return o})};
// ---------- fire from guns ----------
const burst=(sd,P,cr=0)=>{const hit=pock(P,sd);return relief((x,y)=>{let o=none();if(cr)for(const p of P){const X=x-p[0],Y=y-p[1],d=Math.hypot(X,Y),l=p[2]*(1.8+2.6*H(p[0]*999|0,5,sd));if(p[3]&&H(p[0]*999|0,4,sd)<.45&&d<l&&d>p[2]*.5)for(let q=0;q<3;q++){const t=H(p[0]*999|0,10+q,sd)*6.2832,e=Math.abs(X*Math.sin(t)-Y*Math.cos(t)+(pn(x,y,22,sd+8,22)-.5)*.05),al=X*Math.cos(t)+Y*Math.sin(t);if(al>0){const k=ss(.0032,.0008,e)*ss(l,l*.4,d)*.75;if(k>o.a)o={z:0,c:[.17,.15,.13],a:k}}}}return hit(x,y,o)})};
const row=(sd,n,x0,y0,x1,y1,j,r=.05)=>{const R=rnd(sd);return Array.from({length:n},(_,i)=>{const t=(i+R()*.5)/(n-.5);return[mix(x0,x1,t)+(R()-.5)*j,mix(y0,y1,t)+(R()-.5)*j,r*(.72+R()*.85),1]})};
const cloudOf=(sd,n,cx,cy,rx,ry,r=.046)=>{const R=rnd(sd);return Array.from({length:n},()=>{const a=R()*6.2832,d=Math.pow(R(),.62);return[cx+Math.cos(a)*d*rx,cy+Math.sin(a)*d*ry,r*(.55+R()*1.05),R()<.72?1:0]})};
// sheet iron: a small black hole, the paint around it gone, a bright rim, rust below
const tin=(sd,P)=>(w,h,m)=>{const s=w/m;return(i,j)=>{const x=i/s,y=j/s;let c=[.3,.18,.1],a=0;for(const p of P){const dx=x-p[0],dy=y-p[1],d=Math.hypot(dx,dy)*(1+.3*(pn(x,y,40,sd,40)-.5)),r=p[2];if(dy>0&&Math.abs(dx)<r*1.6){const l=.22+.5*H(p[0]*999|0,3,sd),k=ss(l,0,dy)*ss(r*1.5,0,Math.abs(dx)+(pn(x,.2,70,sd+1)-.5)*.02)*.75;if(k>a){a=k;c=[.36,.2,.11]}}if(d<r*2.3){const k=ss(r*2.3,r*1.9,d);if(d<r*.62){c=[.03,.03,.03];a=1}else if(d<r){const l=dy>0?.95:.5;c=[l*.8,l*.8,l*.78];a=1}else if(k>.4||k>a){const n=.8+.5*(vn(x,y,160,sd+2)-.5);c=d<r*1.45?[.5*n,.48*n,.45*n]:[.33*n,.19*n,.11*n];a=Math.max(a,k)}}}const e=ss(0,5,Math.min(i,w-1-i,j,h-1-j));return[...c,a*e]}};
// ---------- fire and smoke ----------
// out of a window or a door: narrow and black at the bottom, wide and thin at the top. In the hottest place the soot has burnt off again
const plume=(sd,b0=.3,b1=.47)=>(w,h)=>(i,j)=>{const u=(i+.5)/w,v=(j+.5)/h,t=1-v,[x,y]=warp(u*.6,v,3,sd,.16),l=pf(u,v*.35,7,sd+1,5),n=pf(x,y,3,sd+2,5),hw=mix(b0,b1,Math.pow(t,.7)),d=Math.abs(u-.5+(pf(.3,v,2,sd+3,3)-.5)*.16*t)/hw,e=d+(n-.5)*.75+(l-.5)*.35,s=ss(1.02,.35,e),f=ss(1.02,.12,t+(l-.5)*.75+(n-.5)*.3),g=vn(u,v,260,sd+4),a=s*f*(.55+.5*n)*1.25*ss(0,.03,v)*ss(0,.012,t),hot=ss(.2,.02,t+(n-.5)*.24)*ss(.8,.2,d)*ss(.4,.7,pf(u,v,6,sd+5,4)),edge=ss(0,.06,Math.min(u,1-u));return[...M3([.05+.02*g,.045+.018*g,.04+.016*g],[.42,.4,.37],hot*.55),cl(a)*.94*edge]};
// something burnt here on the ground: wide at the bottom, licks upwards
const scorch=sd=>(w,h)=>(i,j)=>{const u=(i+.5)/w,v=(j+.5)/h,t=1-v,n=pf(u,v,3,sd,5),l=pf(u,v*.4,9,sd+1,4),d=Math.abs(u-.5)*2,top=Math.max(.02,((1-Math.pow(d,2.4))*(.72+.5*(l-.5))+(n-.5)*.5)*ss(1,.7,d)),a=ss(top,top*.15,t)*ss(1,.8,d)*(.5+.55*n)*1.2,g=vn(u,v,220,sd+2),hot=ss(.35,.1,t)*ss(.45,.7,pf(u,v,7,sd+3,4))*ss(.7,.3,d);return[...M3([.055+.02*g,.05+.018*g,.043+.016*g],[.46,.42,.37],hot*.5),cl(a)*.95*ss(0,.03,Math.min(v,1-v)+.0)*ss(0,.03,1-d)]};
// black water that ran down from the edge of a roof for years
const runs=(sd,k=1)=>(w,h)=>(i,j)=>{const u=(i+.5)/w,v=(j+.5)/h,b=pn(u,v*.12,9,sd,1),m=pn(u,v*.2,26,sd+1,2),f=pn(u,v*.3,70,sd+2,3),q=Math.pow(cl(b*.55+m*.5+f*.22-.18),1.7)*1.75,l=.2+.85*Math.pow(pn(u,.3,17,sd+3,1),1.2)+.25*(pn(u,.7,60,sd+4,1)-.5),a=q*ss(l,l*.12,v)*ss(0,.012,v),top=ss(.14,0,v+(pn(u,v,12,sd+5)-.5)*.13)*.55,n=pf(u,v,6,sd+6,4),s=ss(0,.12,Math.min(u,1-u));return[.105+.05*n,.095+.045*n,.075+.035*n,cl(Math.max(a,top)*(.65+.6*n)*k)*s*.86]};
// mud and dust thrown up from the street
const splash=sd=>(w,h)=>(i,j)=>{const u=(i+.5)/w,v=(j+.5)/h,a=w/h,n=pf(u*2%1,v*2/a%1,5,sd,5),m=pn(u,v/a,70,sd+1),f=pn(u,v*.1,46,sd+2,1),hh=.18+.62*n+.3*(f-.5),t=1-v,k=ss(hh,hh*.25,t),sp=ss(.7,.84,pn(u,v/a,120,sd+3))*ss(hh*2,hh*.7,t)*.55,s=ss(0,.08,Math.min(u,1-u));return[.235+.06*(m-.5),.2+.05*(m-.5),.155+.04*(m-.5),cl(Math.max(k*(.45+.7*n),sp))*s*.85]};
// a hole that somebody closed with cement and a trowel
const patch=sd=>relief((x,y,u,v)=>{const n=pf(u,v,3,sd,4)-.5,f=pn(x,y,26,sd+1,26)-.5,d=Math.max(Math.abs(u-.5)*2.1,Math.abs(v-.5)*2.2)+n*.62+f*.07,a=ss(.86,.835,d),g=vn(x,y,300,sd+4),m=pf(x,y,4,sd+5,5),fine=pf(x,y,40,sd+7,3),
 // the arcs of a trowel, short and faint, no two the same way
 c=Math.floor(x*2.6+n)+Math.floor(y*3.1)*7,t=(c*.37+sd*.11)%1*3.1,tr=(pn(x*Math.cos(t)+y*Math.sin(t),(y*Math.cos(t)-x*Math.sin(t))*.12,70,sd+3,9)-.5)*ss(.4,.62,pf(x,y,7,sd+6,3)),pit=ss(.8,.9,vn(x,y,90,sd+8)),k=.545+.16*(m-.5)+.07*tr+.12*(g-.5)+.1*(fine-.5)-.16*pit-.12*ss(.55,.75,pf(x,y*.5,3,sd+9,4));return{z:a*(.009+.0012*tr+.005*(m-.5)+.0022*(fine-.5)-.002*pit),c:[k,k*.975,k*.92],a:Math.max(a,ss(.98,.8,d)*.35)}});
// the house has moved: one long crack that forks, and the plaster along it is gone
const split=(sd,m,hm)=>{const R=rnd(sd),L=[];let x=m*.42,y=-.02;while(y<hm+.05){const nx=cl(x+(R()-.47)*.3,m*.16,m*.84),ny=y+.09+R()*.17;L.push([x,y,nx,ny,.019*ss(hm,hm*.35,y)*ss(-.05,hm*.3,y)+.003]);if(R()<.42){let a=nx,b=ny;const s=R()<.5?-1:1;for(let k=0;k<3;k++){const c=a+s*(.04+R()*.13),d=b+.03+R()*.12;L.push([a,b,c,d,.006-k*.0015]);a=c;b=d}}x=nx;y=ny}
 const D=(x,y)=>{let d=9,w=0;for(const[a,b,c,e,q]of L){const t=cl(((x-a)*(c-a)+(y-b)*(e-b))/((c-a)**2+(e-b)**2)),r=Math.hypot(x-a-(c-a)*t,y-b-(e-b)*t)-q;if(r<d){d=r;w=q}}return[d,w]};
 return relief((x,y)=>{const n=pn(x,y,9,sd+1,9)-.5,n2=pn(x,y,38,sd+2,38)-.5,[d0,w]=D(x+n*.1+n2*.022,y+n2*.03),sp=(pf(x*.6,y*.6,3,sd+3,4)-.52)*.3*(w>.007?1:.2)+.004;if(d0<0)return{z:-.05,c:[.1,.09,.08],a:1};const d=d0+n*.02;if(d<sp){const g=vn(x,y,230,sd+4),m=pf(x,y,9,sd+5,4);if(sp-d>.045+n*.03){const b=bricks(x,y,sd+30);return b}return{z:-.013+(m-.5)*.006,c:COAT.map(v=>v*(.86+.2*(g-.5)+.24*(m-.5))),a:1}}return{z:0,c:[.2,.18,.16],a:ss(.05,0,d0)*.25}})};
const it=(n,w,h,m,f)=>({n,k:'raw',w,h,m,o:{f}});
export default[
 it('A0',640,640,2.9,blast(11,2.9,.82)),it('A1',512,512,2.1,blast(23,2.1,.55,{n:46})),it('A2',576,576,2.5,blast(37,2.5,.66,{brick:0,bars:4,n:60})),it('A3',448,448,2.1,blast(53,2.1,.6,{brick:0,bars:0,n:40})),it('A4',512,480,2.5,blast(71,2.5,.7,{n:34})),
 it('B0',768,320,3.1,burst(41,row(41,11,.16,.98,2.92,.3,.1),1)),it('B1',480,480,1.9,burst(43,cloudOf(43,34,.95,.95,.8,.8),1)),it('B2',320,320,1.1,burst(47,cloudOf(47,8,.55,.55,.34,.34,.052),1)),it('B3',512,256,2,burst(53,[...row(53,6,.12,.3,1.1,.74,.09),...cloudOf(54,7,1.45,.5,.42,.34)],1)),
 it('T0',448,320,1.5,tin(61,row(61,8,.14,.2,1.36,.6,.2,.017))),it('T1',320,320,1,tin(67,row(67,6,.2,.2,.8,.55,.35,.018))),
 it('F0',416,624,2.5,plume(71)),it('F1',336,432,2.1,plume(83,.34,.47)),it('F2',576,368,3.4,scorch(97)),
 it('R0',432,480,2.7,runs(101)),it('R1',336,480,2.1,runs(113,.9)),it('D0',704,176,4.6,splash(127)),it('D1',560,176,3.6,splash(139)),
 it('C0',416,288,1.9,patch(149)),it('C1',320,384,1.35,patch(157)),it('S0',384,800,1.5,split(163,1.5,3.125)),
 ];
export const q=84;
