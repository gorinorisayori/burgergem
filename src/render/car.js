// An old saloon, built from nose to tail. The body is one skin of slices with open wheel arches, the cabin has bent glass in rubber seals, and the chrome runs round the corners.
import * as T from'three';
const BL=[.035,.035,.04],CH=[.82,.83,.84],GL=[.05,.065,.075],DARK=[.018,.018,.02],mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),dim=(c,k)=>c.map(v=>v*k);
// how high the edge of the bonnet, the doors and the boot runs: [along the car from -.5 to .5, height]
const BELT=[[-.5,.665],[-.494,.71],[-.483,.75],[-.465,.785],[-.43,.815],[-.3,.862],[-.18,.905],[-.1,.925],[.05,.938],[.25,.94],[.33,.93],[.42,.912],[.465,.888],[.486,.85],[.496,.8],[.5,.75]];
const line=(L,u)=>{for(let i=1;i<L.length;i++)if(u<=L[i][0]){const a=L[i-1],b=L[i];return mix(a[1],b[1],(u-a[0])/(b[0]-a[0]))}return L[L.length-1][1]};
// the shape of a slice, from the sill up over the shoulder to the middle: [how far in from the widest line, how high from sill to belt]
const SIDE=[[.052,0],[.02,.12],[.003,.3],[0,.49],[.007,.68],[.022,.87],[.043,.955],[.08,1]];
const SEG={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg'};
export function saloon(W,{x,z,w,d,h,x7}){
 const c=[1,3,5].map(i=>Math.pow(parseInt(x7.slice(i,i+2),16)/255,1.65)),H=w/2,L=d/2,SILL=.235,WY=.33,WZ=d*.31,AR=.385,at=(a,b,e)=>[x+a,b,z+e],o0=[x,.5,z],seed=Math.abs(Math.round(x*7+z*13));
 // half the width at the widest line: the corners are round when you look from above
 const wide=q=>{const e=L-Math.abs(q),r=.26;return H-(e<r?(r-Math.sqrt(r*r-(r-e)**2))*.7:0)},belt=q=>line(BELT,q/d);
 const low=q=>{let b=SILL;for(const s of[-1,1]){const k=Math.abs(q-s*WZ);if(k<AR)b=Math.max(b,WY+Math.sqrt(AR*AR-k*k))}return b};
 const half=(q,b=low(q))=>{const m=wide(q),t=belt(q);return[...SIDE.map(([i,f])=>[m-i,Math.max(b,mix(SILL,t,f))]),[m-.17,t+.014],[m*.52,t+.03],[0,t+.037]]};
 const sideX=(q,y)=>{const P=half(q,0);for(let i=1;i<8;i++)if(y<=P[i][1]){const a=P[i-1],b=P[i];return mix(a[0],b[0],(y-a[1])/(b[1]-a[1]||1))}return P[7][0]};
 const topY=(a,q)=>{const P=half(q,0);a=Math.abs(a);for(let i=8;i<P.length;i++)if(a>=P[i][0]){const p=P[i-1],b=P[i];return mix(b[1],p[1],cl((a-b[0])/(p[0]-b[0]||1),0,1))}return P[10][1]};
 const all=q=>{const P=half(q);return[...P.map(([a,b])=>at(-a,b,q)),...P.slice(0,-1).reverse().map(([a,b])=>at(a,b,q))]};
 // where the slices are: close together at the ends and round the arches
 const Q=new Set([-1,-.997,-.988,-.972,-.945,-.9,-.84].flatMap(v=>[v*L,-v*L]));for(const s of[-1,1]){for(let i=0;i<=14;i++)Q.add(s*WZ-Math.cos(i/14*Math.PI)*AR*.9995);Q.add(s*WZ-AR-.002);Q.add(s*WZ+AR+.002)}
 const ZQ=[...Q].sort((a,b)=>a-b),zf0=-.186*d,zf1=-.072*d,zr0=.318*d,zr1=.208*d,front=[...ZQ.filter(q=>q<zf0-.02),zf0-.02],rear=[zr0+.02,...ZQ.filter(q=>q>zr0+.02)],mid=[zf0-.02,...ZQ.filter(q=>q>zf0-.02&&q<zr0+.02),zr0+.02];
 W.loft('paint',front.map(all),c,o0);W.loft('paint',rear.map(all),c,o0);
 for(const s of[-1,1])W.loft('paint',mid.map(q=>half(q).slice(0,9).map(([a,b])=>at(s*a,b,q))),c,o0);
 for(const s of[-1,1]){const P=all(s*L);W.loft('paint',[P,P.map(p=>[p[0],SILL,p[2]])],dim(c,.96),o0)}
 // the shadow under it: darkest in the middle, gone half a metre outside
 {const g=W.G('shade'),b=g.count,A=[-1.55,-1.2,-.98,-.8,-.4,0,.4,.8,.98,1.2,1.55],Z=[-1.24,-1.1,-1,-.9,-.6,-.2,.2,.6,.9,1,1.1,1.24],n=A.length,f=(t,a,e)=>{const k=cl((e-Math.abs(t))/(e-a),0,1);return k*k*(3-2*k)};
  for(const e of Z)for(const a of A){const k=1-.88*f(a,.66,1.5)*f(e,.88,1.24);g.p.push(x+a*H,.012+W.oy,z+e*L);g.n.push(0,1,0);g.u.push(0,0);g.c.push(k,k,k)}
  for(let j=0;j<Z.length-1;j++)for(let i=0;i<n-1;i++){const q=b+j*n+i;g.i.push(q,q+n,q+1,q+1,q+n,q+n+1)}}
 // arches: a turned edge, black inside
 for(const s of[-1,1])for(const e of[-1,1]){const q0=e*WZ,ring=(r,i,n=18)=>{const a=(i/n)*(Math.PI+.36)-.18;return[q0+Math.cos(a)*r,WY+Math.sin(a)*r]},rows=f=>Array.from({length:19},(_,i)=>f(i));
  W.loft('paint',rows(i=>[[AR-.006,-.06],[AR-.006,.007],[AR+.006,.013],[AR+.02,.011],[AR+.03,.001]].map(([r,o])=>{const p=ring(r,i);return at(s*(sideX(p[0],cl(p[1],SILL,.93))+o),Math.max(p[1],.2),p[0])})),c,(j,i)=>at(s*(H-.2),.33,q0));
  W.loft('plain',rows(i=>[.055,.24,.46].map(o=>{const p=ring(AR+.004,i);return at(s*(H-o),Math.max(p[1],.12),p[0])})),DARK,at(s*(H-.25),.33,q0),{inn:true});W.box('plain',x+s*(H-.46),.5,z+q0,.02,.7,.86,DARK,{bottom:true});
  // tyre, rim, cap
  const X=x+s*(H-.115),turn=(m,P,cc,seg=26)=>W.add(m,new T.LatheGeometry(P.map(([r,a])=>new T.Vector2(r,a)),seg),W.at(X,WY,z+q0,0,0,s>0?-Math.PI/2:Math.PI/2),cc,1);
  turn('plain',[[.19,-.09],[.24,-.1],[.3,-.1],[.322,-.082],[.33,-.05],[.33,.05],[.322,.082],[.3,.1],[.262,.103],[.236,.094],[.208,.086]],[.05,.05,.053]);turn('steel',[[.212,.084],[.204,.094],[.194,.082],[.178,.052],[.13,.04],[.095,.06]],[.52,.53,.54]);turn('steel',[[.098,.056],[.092,.078],[.06,.092],[.024,.097],[.001,.098]],CH,18);
  W.fine(()=>{for(let i=0;i<10;i++){const a=i*.6283+.2;W.add('plain',new T.BoxGeometry(.012,.034,.022),W.at(X+s*.05,WY+Math.cos(a)*.152,z+q0+Math.sin(a)*.152,a,0,0),DARK,1)}})}
 W.box('plain',x,.24,z,w*.84,.14,d*.9,DARK,{bottom:true});for(const s of[-1,1])W.box('plain',x+s*(H-.075),.215,z,.05,.05,2*(WZ-AR),BL,{bottom:true});
 // ---- the cabin
 const yb=.915,yt=h-.072,wb=H-.082,wt=H-.262,zf=t=>mix(zf0,zf1,t),zr=t=>mix(zr0,zr1,t),hw=t=>mix(wb,wt,t);
 // a flat piece of the side, cut out like paper: corners [along, how high from 0 to 1], rounded
 const S=(P,r)=>{const g=new T.Shape(),k=1/(yt-yb);P.forEach((p,i)=>{const a=P[(i+P.length-1)%P.length],b=P[(i+1)%P.length],go=q=>{const X=q[0]-p[0],Y=(q[1]-p[1])/k,l=Math.hypot(X,Y),f=Math.min(r,l*.45)/l;return[p[0]+X*f,p[1]+Y*f*k]},A=go(a),B=go(b);i?g.lineTo(...A):g.moveTo(...A);g.quadraticCurveTo(p[0],p[1],...B)});g.closePath();return g};
 const flat=(m,sh,s,out,cc)=>{const g=new T.ShapeGeometry(sh,4),p=g.attributes.position,I=g.index.array;for(let i=0;i<p.count;i++){const q=p.getX(i),t=p.getY(i);p.setXYZ(i,x+s*(hw(t)+out),yb+(yt-yb)*t,z+q)}const a=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(p,I[k]));if((a[1].clone().sub(a[0]).cross(a[2].clone().sub(a[0])).x>0)!=(s>0))for(let i=0;i<I.length;i+=3)[I[i],I[i+1]]=[I[i+1],I[i]];g.computeVertexNormals();W.add(m,g,W.at(0,0,0),cc,1)};
 const B=.05*d,grow=(P,o)=>{const k=o/(yt-yb),m=P.reduce((a,p)=>[a[0]+p[0]/P.length,a[1]+p[1]/P.length],[0,0]);return P.map(p=>[p[0]+Math.sign(p[0]-m[0])*o,p[1]+Math.sign(p[1]-m[1])*k])},
  wins=[[[zf(.09)+.09,.09],[zf(.9)+.085,.9],[B-.036,.9],[B-.036,.09]],[[B+.036,.09],[B+.036,.9],[zr1-.105,.9],[zr0-.33,.09]]];
 for(const s of[-1,1]){const p=S([[zf0,0],[zf1,1],[zr1,1],[zr0,0]],.001);for(const q of wins)p.holes.push(S(q,.035));flat('paint',p,s,0,c);
  for(const q of wins){const r=S(grow(q,.004),.038);r.holes.push(S(grow(q,-.016),.03));flat('plain',r,s,.004,BL);flat('glass',S(q,.03),s,-.012,GL)}
  W.fine(()=>{W.rod('steel',at(s*(wb+.004),yb+.02,zf0+.02),at(s*(wb+.004),yb+.026,zr0-.05),.009,CH,5);W.rod('steel',at(s*(wt+.012),yt+.004,zf1-.01),at(s*(wt+.012),yt+.004,zr1+.01),.009,CH,5);W.rod('steel',at(s*(wb+.002),yb,zf0+.004),at(s*(wt+.012),yt+.004,zf1-.01),.007,CH,5);W.rod('steel',at(s*(wt+.012),yt+.004,zr1+.01),at(s*(wb+.002),yb,zr0-.004),.007,CH,5)})}
 // windscreen and rear window: bent, frame, seal, glass
 for(const[zt,s,bend]of[[zf,-1,.1],[zr,1,.075]]){const P=(a,t,o=0)=>at(a*hw(t),yb+(yt-yb)*t+o*.6,zt(t)+s*(bend*(1-a*a)+o)),sheet=(m,a0,a1,t0,t1,o,cc,n=8)=>W.loft(m,[t0,(t0+t1)/2,t1].map(t=>Array.from({length:n+1},(_,i)=>P(mix(a0,a1,i/n),t,o))),cc,o0);
  sheet('paint',-1,-.92,0,1,0,c,1);sheet('paint',.92,1,0,1,0,c,1);sheet('paint',-.92,.92,.92,1,0,c);sheet('plain',-.92,.92,0,.08,-.002,BL);sheet('glass',-.92,.92,.075,.925,-.01,GL,12);for(const[a0,a1,t0,t1]of[[-.93,-.905,.06,.94],[.905,.93,.06,.94]])sheet('plain',a0,a1,t0,t1,.003,BL,1);sheet('plain',-.92,.92,.9,.93,.003,BL);sheet('plain',-.92,.92,.07,.1,.003,BL);
  if(s<0)W.fine(()=>{for(const a of[-.5,.06]){const A=P(a,.09,.02),C=P(a+.42,.5,.018);W.rod('plain',A,C,.006,BL,4);const D=P(a+.16,.56,.013),E=P(a+.56,.34,.013);W.rod('plain',P(a+.1,.6,.013),P(a+.6,.22,.013),.006,BL,4)}})}
 // the roof: flat in the middle, round at the edges
 {const X=[[1,-.006],[.99,.018],[.945,.04],[.82,.056],[.5,.066],[0,.07]],R=[];for(let i=0;i<=10;i++){const k=i/10,q=mix(zf1-.012,zr1+.012,k),e=Math.abs(2*k-1),bow=e*e*e;R.push([...X.map(([f,y])=>[-f,y]),...X.slice(0,-1).reverse()].map(([f,y])=>at(f*(wt+.01),yt+(y>0?y*(1-.52*bow):y),q+(k<.5?-1:1)*bow*(k<.5?.1:.075)*(1-f*f))))}W.loft('paint',R,c,o0)}
 // ---- seams, strips and handles: thin things that follow the skin
 const SM=dim(c,.16),strip=(m,q0,q1,y,hh,out,cc,n=6)=>{for(const s of[-1,1])W.loft(m,Array.from({length:n+1},(_,i)=>{const q=mix(q0,q1,i/n),X=sideX(q,y);return[[0,-hh],[out,-hh*.8],[out,hh*.8],[0,hh]].map(([o,v])=>at(s*(X+o-.001),y+v,q))}),cc,(j,i)=>at(s*(H-.3),y,mix(q0,q1,j/n)))},
  seam=(q,y0,y1)=>{for(const s of[-1,1])W.loft('plain',Array.from({length:7},(_,i)=>{const y=mix(y0,y1,i/6);return[-.004,.004].map(o=>at(s*(sideX(q,y)+.0015),y,q+o))}),SM,o0)},
  crease=(P,o=.004)=>{for(let i=1;i<P.length;i++){const[a,q]=P[i-1],[b,r]=P[i],l=Math.hypot(b-a,r-q)||1,nx=(r-q)/l*o,nz=-(b-a)/l*o,pt=(e,f,k)=>at(e+nx*k,topY(e,f)+.002,f+nz*k);W.loft('plain',[[pt(a,q,-1),pt(a,q,1)],[pt(b,r,-1),pt(b,r,1)]],SM,o0)}};
 const fD=zf0-.005,rD=WZ-AR-.03,f0=-WZ+AR+.03,r0=WZ+AR+.03;strip('plain',f0,rD,.6,.021,.014,BL);strip('plain',-L+.3,-WZ-AR-.03,.6,.021,.014,BL,4);strip('plain',r0,L-.3,.6,.021,.014,BL,4);
 W.fine(()=>{strip('steel',f0,rD,.6,.006,.018,CH);seam(fD,.25,.925);seam(B,.25,.935);seam(rD+.005,.25,.935);
  for(const s of[-1,1]){const Y=.292;W.loft('plain',[fD,rD].map(q=>[-.004,.004].map(o=>at(s*(sideX(q,Y+o)+.0015),Y+o,q))),SM,o0);for(const q of[B-.17,rD-.16]){W.rb('plain',x+s*(sideX(q,.8)-.002),.803,z+q,.014,.042,.15,SM,{r:.006});W.rb('steel',x+s*(sideX(q,.8)+.012),.806,z+q,.016,.022,.13,CH,{r:.007});W.cyl('steel',x+s*(sideX(q,.8)+.003),.765,z+q+.05,.009,.01,CH,{rz:Math.PI/2,seg:8})}}
  // bonnet, boot, bars of air in front of the glass
  for(const s of[-1,1]){crease([.6,.6,.6,.58].map((a,i)=>[s*a,mix(zf0-.14,-L+.035,i/3)]));crease([0,1,2,3].map(i=>[s*.64,mix(zr0+.1,L-.02,i/3)]))}crease([-.6,-.3,0,.3,.6].map(a=>[a,zf0-.14]));crease([-.64,-.3,0,.3,.64].map(a=>[a,zr0+.1]));for(let i=0;i<9;i++)W.box('plain',x-.4+i*.1,topY(0,zf0-.115)+.004,z+zf0-.115,.07,.004,.012,BL,{bottom:true});
  W.rod('steel',at(-(H-.17),topY(H-.17,-WZ+.42),-WZ+.42),at(-(H-.13),1.5,-WZ+.6),.0045,CH,4)});
 for(const s of[-1,1]){const q=zf0+.17,X=x+s*(H+.05);W.rb('paint',X,1.005,z+q,.15,.095,.075,c,{r:.03,n:2});W.rod('plain',at(s*(H-.05),.95,q+.01),at(s*(H+.02),.985,q+.01),.018,BL,6);W.box('glass',X+s*.004,1.006,z+q+.039,.125,.072,.004,[.55,.6,.64],{bottom:true})}
 // ---- bumpers: one bar that runs round both corners
 const bump=(e,y)=>{const P=[],n=9,go=(a,q)=>P.push([a,q]);go(H+.012,L-.52);go(H+.014,L-.34);for(let i=0;i<=n;i++){const t=i/n*Math.PI/2;go(H-.2+Math.cos(t)*.225,L-.17+Math.sin(t)*.235)}go(.4,L+.072);go(0,L+.078);const F=[...P,...P.slice(0,-1).reverse().map(([a,q])=>[-a,q])],N=F.map((p,i)=>{const a=F[Math.max(0,i-1)],b=F[Math.min(F.length-1,i+1)],u=b[0]-a[0],v=b[1]-a[1],l=Math.hypot(u,v)||1;return[v/l,-u/l]}),
   bar=(m,S,cc)=>W.loft(m,F.map((p,i)=>S.map(([o,v])=>{const k=N[i][1]<-.001||N[i][0]*p[0]<-.001?-1:1;return at(p[0]+N[i][0]*o*k,y+v,e*(p[1]+N[i][1]*o*k))})),cc,(j,i)=>at(F[j][0]*.6,y,e*(F[j][1]-.4)));
  bar('steel',[[-.05,.058],[-.012,.06],[.006,.046],[.012,.02],[.012,-.02],[.006,-.046],[-.012,-.06],[-.05,-.058]],CH);bar('plain',[[.01,.017],[.024,.013],[.024,-.013],[.01,-.017]],BL);for(const s of[-1,1])W.rb('plain',x+s*.42,y,z+e*(L+.1),.05,.13,.03,BL,{r:.012})};
 bump(-1,.43);bump(1,.45);
 // ---- the face: grille, lamps, plate
 const F=z-L,face=(e,a,b,ww,hh,m,cc,o=.004)=>W.box(m,x+a,b,z+e*(L+o),ww,hh,.012,cc,{bottom:true});
 face(-1,0,.585,1.04,.135,'plain',DARK,-.001);W.fine(()=>{for(let i=0;i<7;i++)face(-1,0,.53+i*.0185,1.02,.005,'steel',[.6,.61,.62],.008);for(let i=0;i<9;i++)face(-1,-.44+i*.11,.585,.006,.13,'steel',[.45,.46,.47],.006)});
 for(const[a,b,ww,hh]of[[0,.655,1.06,.012],[0,.515,1.06,.012],[-.525,.585,.012,.15],[.525,.585,.012,.15]])W.box('steel',x+a,b,F-.012,ww,hh,.024,CH,{bottom:true});
 for(const s of[-1,1]){const X=x+s*.655;W.cyl('plain',X,.585,F-.002,.1,.02,DARK,{rx:Math.PI/2,seg:22});W.add('steel',new T.TorusGeometry(.09,.012,6,24),W.at(X,.585,F-.014),CH,1);W.cyl('steel',X,.585,F-.008,.084,.016,CH,{rx:Math.PI/2,seg:22});W.add('glass',new T.SphereGeometry(.084,18,6,0,6.2832,0,1.5708),W.at(X,.585,F-.014,-Math.PI/2,0,0,1,.34,1),[.86,.88,.86],1);
  W.rb('glass',x+s*(H-.12),.43,F-.045,.2,.045,.04,[.95,.42,.06],{r:.012});
  // the tail
  const G=z+L,ex=x+s*(H-.36);W.rb('steel',ex,.625,G+.006,.38,.17,.03,CH,{r:.012});for(const[o,ww,cc]of[[-.13,.1,[.88,.87,.84]],[-.005,.14,[.62,.035,.03]],[.122,.105,[.9,.36,.05]]])W.rb('glass',ex+s*o,.625,G+.02,ww-.006,.145,.025,cc,{r:.01});W.fine(()=>{for(let i=0;i<4;i++)W.box('plain',ex,.575+i*.034,G+.034,.35,.004,.004,[.2,.02,.02],{bottom:true})})}
 W.box('plain',x,.625,z+L+.004,1.1,.13,.012,dim(c,.5),{bottom:true});W.cyl('steel',x-.45,.2,z+L-.02,.024,.18,[.35,.33,.31],{rx:Math.PI/2,seg:10});W.fine(()=>{W.rb('steel',x,.745,z+L+.012,.09,.022,.02,CH,{r:.008});crease([-.64,-.3,0,.3,.64].map(a=>[a,L-.018]))});
 // number plates: made-up numbers
 for(const[e,y,o]of[[-1,.415,.112],[1,.62,.02]]){W.rb('plain',x,y,z+e*(L+o),.5,.105,.012,[.8,.79,.72],{r:.004});W.fine(()=>{for(let i=0;i<6;i++){if(i==2)continue;const n=((seed+11)*(i+1)*(i+7)*37>>3)%10,k=(i-2.5)*.072*-e;for(const g of SEG[n]){const[a,b,ww,hh]={a:[0,.03,.03,.008],b:[.014,.015,.008,.03],c:[.014,-.015,.008,.03],d:[0,-.03,.03,.008],e:[-.014,-.015,.008,.03],f:[-.014,.015,.008,.03],g:[0,0,.03,.008]}[g];W.box('plain',x+k-a*e*-1,y+b,z+e*(L+o+.0075),ww,hh,.003,DARK,{bottom:true})}}})}}
