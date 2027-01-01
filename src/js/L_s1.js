let rawOff=false,SENS=1,VOL=.8,DIFF=1;const $=id=>document.getElementById(id),cv=$('c'),gl=window.HS_GL;
// name, damage, seconds between shots, magazine, reload, spread, auto, pellets, range
const W=[['Knife',40,.5,Infinity,0,0,0,1,2.5],['Glock',24,.15,20,1.8,.015,0,1],['USP',30,.17,12,1.8,.008,0,1],
['Deagle',55,.35,7,2.2,.012,0,1],['MP5',24,.08,30,2.3,.025,1,1],['P90',21,.066,50,3,.03,1,1],['AK-47',36,.1,30,2.4,.022,1,1],
['M4',31,.09,30,2.6,.016,1,1],['Shotgun',13,.8,8,3,.07,0,9],['Scout',75,1.1,10,2.5,.002,0,1],['AWP',115,1.45,5,3.3,.001,0,1]];
// map boxes: x, z, width, depth, height
const B=[[0,-31,64,2,6],[0,31,64,2,6],[-31,0,2,60,6],[31,0,2,60,6],[0,0,8,8,3],[-5,0,2,3,1.2],[5,0,2,3,1.2],
[-15,-12,10,2,4],[15,12,10,2,4],[-18,10,2,12,4],[18,-10,2,12,4],[-8,18,4,4,1.2],[8,-18,4,4,1.2],[-22,-22,5,5,2],[22,22,5,5,2],[0,-12,6,1,1.5],[0,12,6,1,1.5]];
const SPAWN=[[-26,-26],[26,26],[-26,26],[26,-26],[0,-25],[0,25],[-25,0],[25,0]];

const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
const pr=gl.createProgram();
gl.attachShader(pr,sh(35633,`attribute vec3 p,n;uniform vec3 o,q,s,cam;uniform vec2 a,f;uniform float r,rx,vt,rz;uniform mediump float view;varying float d;varying vec3 wp,wn,vp,lp,ln;
vec3 ry(vec3 v,float t){return vec3(cos(t)*v.x+sin(t)*v.z,v.y,cos(t)*v.z-sin(t)*v.x);}
vec3 px(vec3 v,float t){return vec3(v.x,cos(t)*v.y-sin(t)*v.z,sin(t)*v.y+cos(t)*v.z);}
vec3 rzf(vec3 v,float t){return vec3(cos(t)*v.x-sin(t)*v.y,sin(t)*v.x+cos(t)*v.y,v.z);}
void main(){vec3 v=o+ry(px(rzf(q+px(p*s,rx),rz),vt),r);lp=q+px(p*s,rx);ln=px(n,rx);wp=v;wn=normalize(ry(px(rzf(px(n/s,rx),rz),vt),r));
if(view<.5){v=ry(v-cam,-a.x);v=vec3(v.x,cos(a.y)*v.y+sin(a.y)*v.z,cos(a.y)*v.z-sin(a.y)*v.y);}vp=v;d=-v.z;gl_Position=vec4(v.x*f.x,v.y*f.y,-1.001*v.z-.1,-v.z);}`));
gl.attachShader(pr,sh(35632,`precision mediump float;uniform vec3 col;uniform float tex,gloss;uniform float view;uniform sampler2D lm;uniform float half_;uniform float adsc;uniform highp vec3 cam;uniform float usk;uniform sampler2D skL,skR;uniform vec4 skB,skA;varying float d;varying vec3 wp,wn,vp,lp,ln;
float h(vec2 v){return fract(sin(dot(mod(v,289.),vec2(12.99,78.23)))*4375.85);}
float noise(vec2 v){vec2 i=floor(v),k=fract(v);k=k*k*(3.-2.*k);return mix(mix(h(i),h(i+vec2(1,0)),k.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),k.x),k.y);}
void main(){if(view>.5&&adsc>.5&&lp.z>.1)discard;vec3 N=normalize(wn),an=abs(N),c=col;vec2 u=an.x>.6?wp.zy:an.y>.6?wp.xz:wp.xy;
if(usk>.5){vec3 g=(lp-skA.xyz)/skA.w;vec2 uv=clamp(vec2((g.z-skB.x)/(skB.y-skB.x),(skB.w-g.y)/(skB.w-skB.z)),.003,.997);if(ln.x>.3){uv.x=1.-uv.x;c=texture2D(skR,uv).rgb;}else c=texture2D(skL,uv).rgb;}
if(tex>.5){c*=.86+.18*noise(u*1.3)+.1*noise(u*9.);
if(tex>1.5&&tex<2.5){vec2 b=u*vec2(.8,1.6);b.x+=mod(floor(b.y),2.)*.5;vec2 g=fract(b);c*=.9+.18*h(floor(b));if(g.x<.035||g.y<.07)c*=.72;else if(g.y>.9)c*=1.12;}
if(tex>2.5){vec2 g=fract(u/1.2);c*=.9+.2*noise(vec2(u.x*20.,u.y*2.));if(g.x<.1||g.x>.9||g.y<.1||g.y>.9||abs(g.x-g.y)<.06)c*=.62;}
if(tex<1.5){vec2 g=fract(u/2.5);if(g.x<.01||g.y<.01)c*=.88;}
if(an.y<.6)c*=.68+.32*clamp(wp.y/1.6,0.,1.);}
if(gloss>-.5){vec3 sun=normalize(vec3(-.45,.75,-.3)),V=view>.5?normalize(-vp):normalize(cam-wp);
if(tex>.5&&view<.5)N=normalize(N+(vec3(noise(u*6.),noise(u*6.+7.3),noise(u*6.+3.1))-.5)*.2);
float nd=dot(N,sun),dif=max(nd,0.),wrp=max(nd*.5+.5,0.);
vec3 sunC=vec3(1.,.9,.74)*1.05,skyC=vec3(.52,.66,.92),gndC=vec3(.5,.42,.34);
vec3 amb=mix(gndC,skyC,N.y*.5+.5)*.54;
float ao=view>.5?1.:mix(.66,1.,smoothstep(0.,1.6,wp.y)),sh=1.;
if(view<.5&&wp.y<.1&&N.y>.9&&abs(wp.x)<half_&&abs(wp.z)<half_){vec2 L=texture2D(lm,wp.xz/(half_*2.)+.5).rg;sh=L.r;ao*=mix(.55,1.,L.g);}
c*=amb*ao+sunC*dif*sh*1.08+sunC*wrp*.1*ao;
float g2=max(gloss,0.);vec3 R=reflect(-V,N);float fr=pow(1.-max(dot(N,V),0.),4.);
vec3 env=mix(vec3(.45,.4,.34),vec3(.62,.76,1.),smoothstep(-.15,.45,R.y));env+=sunC*pow(max(dot(R,sun),0.),24.)*1.2;
c+=sunC*g2*pow(max(dot(N,normalize(sun+V)),0.),24.+g2*90.)*(.55+g2)*sh;
c=mix(c,c*env*1.5+env*.08,clamp(g2*.5+fr*g2*.8,0.,.75));c+=env*fr*g2*.25;
c*=1.06;c=mix(c,clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.),.65);float lu=dot(c,vec3(.3,.59,.11));c=mix(vec3(lu),c,1.14);
c=mix(c,vec3(.93,.86,.75),view>.5?0.:clamp((d-18.)/110.,0.,.85));}
gl_FragColor=vec4(c,1);}`));
gl.bindAttribLocation(pr,0,'p');gl.bindAttribLocation(pr,1,'n');
gl.linkProgram(pr);if(!gl.getProgramParameter(pr,35714))console.log('LINK',gl.getProgramInfoLog(pr));gl.useProgram(pr);
const U={};for(const n of ['o','q','s','cam','a','f','col','r','rx','vt','rz','view','tex','gloss','usk','adsc','skB','skA','skL','skR'])U[n]=gl.getUniformLocation(pr,n);
// ---- meshes (position + normal) ----
const V=[];
function mesh(build){const start=V.length/6;const tri=(a,b,c,na,nb=na,nc=na)=>V.push(...a,...na,...b,...nb,...c,...nc);build(tri,(a,b,c,d,n)=>{tri(a,b,c,n);tri(a,c,d,n)});return[start,V.length/6-start]}
const CUBE=mesh((tri,quad)=>{for(let ax=0;ax<3;ax++)for(const side of[-1,1]){const p=(i,j)=>{const v=[0,0,0];v[ax]=side/2;v[(ax+1)%3]=i/2;v[(ax+2)%3]=j/2;return v},n=[0,0,0];n[ax]=side;quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),n)}});
function blob(round,seg=8){return mesh((tri)=>{const P=(i,j)=>{const a=i/seg*Math.PI*2,b=(j/seg-.5)*Math.PI,v=[Math.cos(b)*Math.cos(a),Math.sin(b),Math.cos(b)*Math.sin(a)];
 const p=v.map(c=>Math.sign(c)*Math.pow(Math.abs(c),round)*.5);return[p,v.map(c=>Math.sign(c)*Math.pow(Math.abs(c),2-round))]};
 for(let i=0;i<seg;i++)for(let j=0;j<seg;j++){const[a,b,c,d]=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)];tri(a[0],b[0],c[0],a[1],b[1],c[1]);tri(a[0],c[0],d[0],a[1],c[1],d[1])}})}
const BALL=blob(1),ROUND=blob(.35,10);
const CYL=mesh((tri)=>{for(let i=0;i<10;i++){const a=i/10*6.2832,b=(i+1)/10*6.2832,n=[Math.cos(a),Math.sin(a),0],m=[Math.cos(b),Math.sin(b),0],P=(v,z)=>[v[0]/2,v[1]/2,z];
 tri(P(n,-.5),P(m,-.5),P(m,.5),n,m,m);tri(P(n,-.5),P(m,.5),P(n,.5),n,m,n);for(const z of[-.5,.5])tri([0,0,z],P(n,z),P(m,z),[0,0,z*2])}});
function prism(pts,w){return mesh((tri,quad)=>{const cz=pts.reduce((a,p)=>a+p[0],0)/pts.length,cy=pts.reduce((a,p)=>a+p[1],0)/pts.length,b=Math.min(w*.22,.008);
 const inner=pts.map(([z,y])=>{const dz=cz-z,dy=cy-y,l=Math.hypot(dz,dy)||1;return[z+dz/l*b,y+dy/l*b]});
 pts.forEach((p,i)=>{const j=(i+1)%pts.length,p2=pts[j];let ez=p2[0]-p[0],ey=p2[1]-p[1],l=Math.hypot(ez,ey)||1,n=[0,ez/l,-ey/l];
  if(n[1]*(p[1]-cy)+n[2]*(p[0]-cz)<0)n=n.map(v=>-v);
  const h=w/2-b;quad([-h,p[1],p[0]],[h,p[1],p[0]],[h,p2[1],p2[0]],[-h,p2[1],p2[0]],n);
  for(const k of[-1,1]){quad([k*h,p[1],p[0]],[k*h,p2[1],p2[0]],[k*w/2,inner[j][1],inner[j][0]],[k*w/2,inner[i][1],inner[i][0]],[k*.7,n[1]*.7,n[2]*.7]);
   tri([k*w/2,cy,cz],[k*w/2,inner[i][1],inner[i][0]],[k*w/2,inner[j][1],inner[j][0]],[k,0,0])}})})}
let VT=0,ROLL=0;function slotOf(i){return i}
function part(o,r,q,sz,c,tex=0,m=CUBE,rx=0,gloss=0){gl.uniform3f(U.o,o[0],o[1],o[2]);gl.uniform1f(U.r,r);gl.uniform3f(U.q,q[0],q[1],q[2]);gl.uniform3f(U.s,sz[0],sz[1],sz[2]);
 gl.uniform3f(U.col,c[0],c[1],c[2]);gl.uniform1f(U.tex,tex);gl.uniform1f(U.rx,rx);gl.uniform1f(U.vt,VT);gl.uniform1f(U.rz,ROLL);gl.uniform1f(U.gloss,gloss);gl.drawArrays(4,m[0],m[1])}
const box=(x,y,z,w,h,d,c,tex,m,gloss)=>part([x,y,z],0,[0,0,0],[w,h,d],c,tex,m,0,gloss);

// ---- weapon models. forward is -z, the pistol grip sits at the origin ----
const MET=[.2,.21,.24],BLK=[.09,.09,.1],WOOD=[.52,.26,.09],TAN=[.55,.47,.3],SIL=[.66,.68,.72],OLIVE=[.25,.33,.18],SKIN=[.82,.6,.45],GLOVE=[.14,.13,.11];
const pr_=(pts,w,c,gloss=.15)=>[prism(pts,w),[0,0,0],[1,1,1],c,gloss,0];
const tube=(z,y,r,len,c,gloss=.4)=>[CYL,[0,y,z],[r*2,r*2,len],c,gloss,0];
const bx=(x,y,z,w,h,d,c,rx=0,gloss=.1)=>[ROUND,[x,y,z],[w,h,d],c,gloss,rx];
const guard=()=>[bx(0,-.045,-.055,.012,.008,.085,BLK),bx(0,-.027,-.095,.012,.042,.008,BLK),bx(0,-.022,-.05,.008,.035,.01,SIL,.35)];
const grip=(c)=>pr_([[-.03,0],[.035,0],[.075,-.13],[.02,-.14]],.042,c,.05);
const curve=(z,c,len)=>[pr_([[z-.04,0],[z+.04,0],[z+.025,-len*.5],[z-.055,-len*.5]],.036,c,.3),pr_([[z-.055,-len*.5],[z+.025,-len*.5],[z-.025,-len],[z-.1,-len*.92]],.036,c,.3)];
const pistol=(slide,len,big)=>{const t=big?.062:.048;return[
 pr_([[-len,.022],[-len+.012,.075],[.035,.075],[.045,.022]],t,slide,.5),pr_([[-len+.02,.022],[.04,.022],[.03,-.012],[-len+.06,-.012]],t-.006,BLK),
 grip(BLK),...guard(),tube(-len-.004,.048,.012,.012,BLK),bx(0,.082,-len+.015,.008,.016,.012,BLK),bx(0,.081,.02,.026,.014,.014,BLK),
 bx(0,.05,.012,t+.002,.04,.006,BLK),bx(0,.05,.028,t+.002,.04,.006,BLK),bx(t/2,.056,-.07,.004,.02,.05,BLK)]};
const optic=(z,y,len)=>[tube(z,y,.026,len,BLK,.6),tube(z-len/2-.02,y,.038,.07,BLK,.6),tube(z+len/2+.015,y,.032,.05,BLK,.6),tube(z-len/2-.056,y,.03,.004,[.2,.45,.8],1),
 bx(0,y+.034,z,.02,.025,.025,BLK),bx(0,y-.034,z-len*.3,.02,.03,.025,BLK),bx(0,y-.034,z+len*.3,.02,.03,.025,BLK)];
const MODELS=[
 [pr_([[-.34,.035],[-.27,.062],[-.07,.055],[-.07,.012],[-.27,.008]],.012,SIL,1),bx(0,.034,-.062,.034,.085,.018,MET),bx(0,.025,.005,.036,.046,.125,BLK),bx(0,.025,.075,.04,.05,.02,MET),bx(.006,.044,-.2,.002,.006,.18,MET,0,.8)],
 pistol([.17,.18,.2],.21),
 [...pistol([.24,.25,.28],.22),tube(-.31,.048,.022,.17,BLK,.35),tube(-.4,.048,.016,.02,MET)],
 [...pistol(SIL,.28,1),bx(0,.086,-.14,.02,.012,.22,MET)],
 // MP5
 [pr_([[-.3,0],[.09,0],[.09,.075],[-.3,.075]],.055,BLK),tube(-.12,.082,.022,.36,MET),pr_([[-.46,.005],[-.3,-.012],[-.3,.06],[-.46,.052]],.06,[.13,.13,.14]),tube(-.52,.035,.014,.14,MET),
  grip(BLK),...guard(),...curve(-.17,MET,.2),tube(.17,.05,.012,.18,MET),tube(.17,.005,.012,.18,MET),bx(0,.025,.265,.045,.13,.03,BLK),tube(-.52,.062,.008,.2,MET)],
 // P90
 [pr_([[-.34,-.005],[-.1,-.06],[-.1,.07],[-.34,.07]],.07,TAN),pr_([[-.1,-.06],[-.04,-.02],[-.04,.07],[-.1,.07]],.07,TAN),pr_([[-.04,.02],[.2,.02],[.2,.07],[-.04,.07]],.07,TAN),
  pr_([[.07,-.13],[.2,-.11],[.2,.02],[.1,.02]],.065,TAN),pr_([[-.03,-.12],[.08,-.13],[.1,-.1],[-.01,-.095]],.04,TAN),grip(BLK),
  pr_([[-.27,.075],[.15,.075],[.15,.11],[-.27,.11]],.058,[.5,.34,.16],.8),tube(-.4,.025,.013,.14,BLK),...optic(-.1,.17,.08)],
 // AK-47
 [pr_([[-.24,0],[.08,0],[.08,.058],[-.24,.058]],.058,MET,.35),pr_([[-.24,.058],[.075,.058],[.04,.088],[-.22,.088]],.052,MET,.45),
  pr_([[.08,.052],[.34,.025],[.34,-.09],[.08,-.002]],.05,WOOD,.25),bx(0,-.032,.345,.056,.13,.018,BLK),pr_([[-.42,.004],[-.24,-.012],[-.24,.045],[-.42,.04]],.062,WOOD,.25),
  pr_([[-.4,.05],[-.25,.05],[-.25,.085],[-.4,.08]],.044,WOOD,.25),tube(-.54,.032,.013,.28,MET),tube(-.46,.068,.01,.14,MET),tube(-.69,.032,.018,.05,BLK),
  pr_([[-.645,.03],[-.615,.03],[-.622,.105],[-.636,.105]],.012,BLK),grip(WOOD),...guard(),...curve(-.15,[.16,.14,.14],.22),bx(.033,.05,-.02,.012,.014,.03,SIL)],
 // M4
 [pr_([[-.2,-.005],[.09,-.005],[.09,.07],[-.2,.07]],.056,BLK),pr_([[-.2,-.06],[-.12,-.06],[-.11,0],[-.2,0]],.05,BLK),tube(-.33,.035,.037,.27,MET,.2),
  bx(0,.082,-.2,.026,.016,.52,BLK),...[0,1,2,3,4,5].map(i=>bx(0,.035,-.23-i*.04,.08,.012,.014,BLK)),tube(-.54,.035,.012,.16,MET),tube(-.64,.035,.017,.06,BLK),
  pr_([[-.5,.03],[-.465,.03],[-.472,.125],[-.49,.125]],.012,BLK),tube(.15,.035,.022,.13,MET),pr_([[.17,.065],[.33,.065],[.33,-.07],[.28,-.07],[.17,.01]],.048,BLK),
  grip(BLK),...guard(),pr_([[-.2,-.05],[-.125,-.05],[-.14,-.2],[-.215,-.19]],.034,[.3,.31,.33],.3)],
 // pump shotgun
 [pr_([[-.18,-.008],[.09,-.008],[.07,.072],[-.18,.072]],.058,MET,.4),tube(-.45,.05,.02,.55,BLK),tube(-.4,.008,.018,.44,MET),pr_([[-.5,-.025],[-.31,-.025],[-.31,.032],[-.5,.032]],.065,WOOD,.25),
  ...[0,1,2,3].map(i=>bx(0,0,-.47+i*.042,.071,.045,.014,[.38,.18,.06])),pr_([[.07,.05],[.36,.01],[.36,-.11],[.07,-.01]],.052,WOOD,.25),grip(WOOD),...guard(),bx(0,.075,-.71,.012,.016,.012,SIL)],
 // Scout
 [pr_([[-.38,-.008],[.07,-.008],[.07,.045],[-.38,.04]],.052,TAN),pr_([[.07,.045],[.36,.045],[.36,-.09],[.28,-.09],[.07,-.008]],.05,TAN),tube(-.1,.058,.022,.3,MET),
  tube(-.55,.052,.012,.62,MET),grip(TAN),...guard(),pr_([[-.18,-.07],[-.11,-.07],[-.11,0],[-.18,0]],.034,BLK),...optic(-.1,.125,.24),tube(.03,.05,.007,.06,SIL),bx(.045,.035,.03,.025,.025,.025,SIL)],
 // AWP
 [pr_([[-.42,-.02],[.07,-.02],[.07,.052],[-.42,.045]],.074,OLIVE),pr_([[.07,.052],[.38,.052],[.38,-.12],[.31,-.12],[.2,-.03],[.07,-.02]],.062,OLIVE),bx(0,.072,.24,.055,.045,.14,OLIVE),bx(0,-.034,.39,.064,.17,.02,BLK),
  tube(-.1,.07,.027,.32,MET),tube(-.62,.055,.019,.7,MET),tube(-1,.055,.03,.09,BLK),grip(OLIVE),...guard(),pr_([[-.2,-.09],[-.1,-.09],[-.1,-.01],[-.2,-.01]],.045,BLK),...optic(-.1,.145,.3),tube(.04,.06,.009,.07,SIL),bx(.062,.04,.04,.035,.035,.035,SIL)]];
window.PSD=window.__PSD||{};window.PSP={};
window.PSM=new Set(Object.keys(PSD));
{const dec=(s,T)=>{const a=atob(s),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return new T(u.buffer)};
 for(const n in PSD){const parts=[];for(const g of PSD[n]){const P=dec(g.p,Int16Array),N=dec(g.n,Int8Array),T=dec(g.t,Uint16Array),st=V.length/6;
  for(let i=0;i<T.length;i++){const k=T[i]*3;V.push(P[k]/20000,P[k+1]/20000,P[k+2]/20000,N[k]/127,N[k+1]/127,N[k+2]/127)}
  parts.push([[st,T.length],[0,0,0],[1,1,1],g.col,g.gl,0])}
  const wi=W.findIndex(w=>w[0]==n);window.PSP=window.PSP||{};PSP[n]=parts;if(wi>=0)MODELS[wi]=parts}}
const GUNS=MODELS.map(parts=>({parts,muzzle:[-.36,-.23,-.41,-.3,-.6,-.48,-.73,-.68,-.74,-.87,-1.06]}));
GUNS.forEach((g,i)=>g.muzzle=g.muzzle[i]);
let drawGun=(i,o,r,at,k=1,sk=null)=>{if(sk&&sk.model&&window.hsGlbFirstPerson&&window.hsGlbActive)return;let n=0;const _ut=typeof hsSkinTex==='function'&&hsSkinTex(i,sk,at,k);for(const[m,q,sz,c,gloss,rx]of GUNS[(i===0&&sk&&sk.kb&&window.KARAM_I!==undefined)?window.KARAM_I:i].parts){n++;if(_ut)gl.uniform1f(U.usk,(sz[0]*sz[1]*sz[2]>.0001&&!(gloss<0))?1:0);const cc=sk?skinColor(c,n,sk,q):c,gg=sk&&!(gloss<0)?Math.max(gloss||0,sk.gloss??.5):gloss;part(o,r,[at[0]+q[0]*k,at[1]+q[1]*k,at[2]+q[2]*k],[sz[0]*k,sz[1]*k,sz[2]*k],cc,0,m,rx,gg)}if(_ut)gl.uniform1f(U.usk,0);if((window.hsGlbFirstPerson||window.hsStkPrev)&&window.STK)drawStickers(i,o,r,at,k);if(sk&&sk.n=='Koi Current'&&W[i][0]=='AK-47'){const f=(p,sz,c,m=BALL)=>part(o,r,[at[0]+p[0]*k,at[1]+p[1]*k,at[2]+p[2]*k],[sz[0]*k,sz[1]*k,sz[2]*k],c,0,m,0,.35);f([.09,.105,-.12],[.095,.075,.22],[.02,.48,.72]);f([.092,.065,-.105],[.085,.027,.17],[.92,.9,.82]);f([.095,.11,-.245],[.072,.065,.07],[.95,.39,.12]);f([.09,.17,-.09],[.025,.065,.12],[.03,.31,.55]);f([.09,.06,.005],[.04,.06,.075],[.96,.47,.13]);f([.145,.125,-.27],[.018,.018,.018],[.03,.04,.06]);f([.151,.132,-.276],[.007,.007,.007],[1,1,1])}else if(sk&&sk.weapon==W[i][0]){const f=(p,sz,c,m=CUBE)=>part(o,r,[at[0]+p[0]*k,at[1]+p[1]*k,at[2]+p[2]*k],[sz[0]*k,sz[1]*k,sz[2]*k],c,0,m,0,.5);if(sk.n=='Voltage Guard'){for(const z of[-.22,-.06,.1])f([.12,.13,z],[.018,.22,.035],[.08,.9,1],ROUND)}else if(sk.n=='Frostline'){for(const z of[-.3,-.18,.02,.18])f([.1,.12,z],[.15,.025,.035],[.83,.94,1],ROUND);f([.11,.2,-.23],[.08,.025,.18],[.38,.72,.95],ROUND)}else if(sk.n=='Neon Circuit'){for(const z of[-.27,-.19,-.11,-.03,.05])f([.11,.16,z],[.13,.018,.018],[.45,1,.18],ROUND);f([.12,.11,-.18],[.16,.11,.04],[.08,.22,.09],ROUND)}else if(sk.n=='Ember Serpent'){f([.1,.15,-.31],[.13,.03,.16],[1,.28,.05],ROUND);for(const z of[-.18,-.04,.1])f([.11,.11,z],[.12,.018,.025],[1,.68,.12],ROUND)}}};
function limb(o,r,a,b,t,c){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz),n=Math.max(3,Math.ceil(l/(t*.42)));for(let i=0;i<=n;i++){const f=i/n,w=t*(1.06-.2*f)*(1+.1*Math.sin(f*Math.PI));part(o,r,[a[0]+dx*f,a[1]+dy*f,a[2]+dz*f],[w,w,w],c,0,BALL,0,.15)}}
const CHAR_LOOKS=[{ct:[.17,.25,.43],t:[.55,.43,.25],pantsCT:[.12,.15,.25],pantsT:[.34,.3,.21],vestCT:[.09,.11,.15],vestT:[.25,.2,.12]},{ct:[.28,.34,.42],t:[.38,.4,.32],pantsCT:[.12,.16,.2],pantsT:[.24,.25,.2],vestCT:[.08,.12,.18],vestT:[.17,.2,.17]},{ct:[.38,.35,.25],t:[.62,.45,.24],pantsCT:[.28,.24,.17],pantsT:[.37,.28,.16],vestCT:[.18,.16,.11],vestT:[.3,.19,.09]},{ct:[.12,.2,.25],t:[.23,.26,.22],pantsCT:[.08,.1,.14],pantsT:[.13,.16,.13],vestCT:[.06,.09,.13],vestT:[.13,.13,.1]},{ct:[.06,.42,.48],t:[.85,.34,.1],pantsCT:[.08,.18,.22],pantsT:[.32,.16,.08],vestCT:[.04,.18,.22],vestT:[.25,.1,.04]},{ct:[.26,.39,.54],t:[.63,.48,.52],pantsCT:[.16,.25,.35],pantsT:[.35,.23,.28],vestCT:[.12,.2,.3],vestT:[.34,.21,.25]},{ct:[.46,.26,.38],t:[.78,.42,.62],pantsCT:[.3,.15,.24],pantsT:[.46,.2,.32],vestCT:[.3,.12,.23],vestT:[.62,.2,.43]},{ct:[.36,.31,.53],t:[.48,.3,.56],pantsCT:[.22,.19,.34],pantsT:[.29,.17,.38],vestCT:[.22,.15,.35],vestT:[.34,.14,.4]},{ct:[.2,.44,.3],t:[.55,.39,.26],pantsCT:[.12,.28,.18],pantsT:[.28,.2,.13],vestCT:[.08,.32,.15],vestT:[.4,.24,.12]}];
function soldier(e){const ct=(e.look||e.team)=='CT',skin=e.skin|0,school=skin>=5&&skin<=8,style=CHAR_LOOKS[Number.isInteger(e.skin)?Math.max(0,Math.min(CHAR_LOOKS.length-1,e.skin|0)):Array.from(e.name||'').reduce((a,c)=>a+c.charCodeAt(0),0)%CHAR_LOOKS.length],cloth=ct?style.ct:style.t,pants=ct?style.pantsCT:style.pantsT,vest=ct?style.vestCT:style.vestT,o=[e.x,e.y||0,e.z],r=e.yaw||0,crouch=Math.max(0,Math.min(1,e.crouch||0)),shape=q=>[q[0],q[1]*(1-crouch*.32),q[2]];
 const moved=Math.hypot(e.x-(e.px??e.x),e.z-(e.pz??e.z));e.px=e.x;e.pz=e.z;e.walk=(e.walk||0)+moved*3.2;e.amp=(e.amp||0)*.85+Math.min(moved*18,1)*.15;
 const P=(q,sz,c,m=ROUND,rx=0,g=0)=>part(o,r,shape(q),sz,c,0,m,rx,g);
 for(const k of[-1,1]){const ph=Math.sin(e.walk)*k*e.amp,lift=Math.max(0,Math.cos(e.walk)*k)*e.amp*.12;
  const hip=[k*.13,.86,0],knee=[k*.14,.48+lift*.5,-ph*.2-.04],foot=[k*.15,.1+lift,-ph*.42];
  limb(o,r,shape(hip),shape(knee),.2,pants);limb(o,r,shape(knee),shape(foot),.165,pants);P([knee[0],knee[1],knee[2]-.085],[.13,.14,.07],BLK);P([foot[0],foot[1]-.025,foot[2]-.06],[.17,.15,.3],[.1,.08,.06])}
 P([0,.88,0],[.47,.27,.31],school?[[.22,.19,.25],[.12,.16,.25],[.2,.18,.24],[.14,.19,.22]][skin-5]:pants,BALL);P([0,.95,0],[.45,.09,.3],school?[[.26,.2,.25],[.18,.18,.24],[.28,.2,.26],[.2,.2,.24]][skin-5]:BLK);P([0,1.2,0],[.58,.6,.34],school?[[.92,.86,.74],[.94,.91,.84],[.92,.88,.78],[.95,.92,.86]][skin-5]:cloth,BALL);
 if(school){const j=skin-5,skirt=[[.42,.16,.25],[.16,.22,.38],[.3,.18,.34],[.22,.2,.3]][j],tie=[[.78,.18,.3],[.28,.42,.72],[.42,.22,.62],[.48,.2,.28]][j],ribbon=[[.9,.24,.38],[.84,.35,.56],[.48,.3,.7],[.4,.65,.42]][j];P([0,.94,-.015],[.5,.25,.34],skirt);for(let k=-2;k<=2;k++)P([k*.075,.94,-.19],[.035,.2,.018],j%2?[.75,.72,.68]:[.85,.78,.72]);P([0,1.38,-.16],[.3,.16,.06],[.98,.95,.87]);P([-.12,1.33,-.17],[.14,.18,.04],[.98,.95,.87]);P([.12,1.33,-.17],[.14,.18,.04],[.98,.95,.87]);P([0,1.25,-.19],[.075,.2,.035],tie);P([0,1.42,-.18],[.11,.08,.04],ribbon,BALL);P([-.11,1.38,-.02],[.15,.1,.18],ribbon,BALL);for(const x of[-.27,.27])P([x,1.1,-.03],[.12,.11,.15],[.96,.92,.84]);P([0,1.06,-.19],[.31,.035,.025],j%2?[.72,.72,.78]:[.72,.55,.34]);}
 else{P([0,1.22,-.025],[.52,.5,.4],vest,BALL);P([0,1.23,-.205],[.34,.32,.045],ct?[.16,.19,.24]:[.3,.24,.16]);P([0,1.46,-.012],[.19,.08,.22],ct?[.1,.12,.16]:[.22,.18,.12]);for(const x of[-.18,.18]){P([x,1.05,-.19],[.12,.16,.09],ct?[.13,.16,.2]:[.28,.2,.12]);P([x,1.08,-.241],[.105,.05,.018],ct?[.24,.29,.34]:[.55,.39,.2]);P([x,1.26,-.19],[.14,.17,.11],ct?[.19,.24,.3]:[.35,.26,.16]);}P([0,1.01,-.2],[.36,.06,.06],ct?[.08,.1,.13]:[.2,.16,.1]);}
 for(const x of[-.13,0,.13])P([x,1.07,-.185],[.11,.15,.07],ct?[.06,.07,.1]:[.18,.14,.08]);
 P([0,1.24,.2],[.34,.36,.16],ct?[.07,.08,.11]:[.3,.24,.14]);
 for(const k of[-1,1])P([k*.28,1.37,0],[.2,.18,.22],cloth,BALL);
 limb(o,r,shape([.29,1.36,0]),shape([.27,1.1,-.06]),.14,cloth);limb(o,r,shape([.27,1.1,-.06]),shape([.12,1.14,-.27]),.11,cloth);
 limb(o,r,shape([-.29,1.36,0]),shape([-.24,1.13,-.2]),.14,cloth);limb(o,r,shape([-.24,1.13,-.2]),shape([.06,1.17,-.5]),.11,cloth);
 P([.11,1.14,-.29],[.1,.11,.11],GLOVE,BALL);P([.07,1.18,-.52],[.11,.09,.11],GLOVE,BALL);
 drawGun(e.gun??6,o,r,[.1,1.2,-.28],1.05);
 P([0,1.48,0],[.17,.16,.17],ct?SKIN:BLK,BALL);P([0,1.595,-.035],[.2,.13,.2],ct?SKIN:[.12,.11,.1],BALL);P([0,1.64,0],[.27,.31,.28],ct?SKIN:[.12,.11,.1],BALL);
 if(ct&&!school){const H1=[.14,.18,.27],H2=[.09,.12,.19],ST=[.05,.05,.06];
  P([0,1.775,.012],[.335,.23,.355],H1,BALL,0,.45);P([0,1.705,.012],[.35,.035,.37],H2);P([0,1.745,-.165],[.27,.03,.085],H2);P([0,1.69,.17],[.3,.05,.06],H2);P([0,1.86,0],[.06,.04,.2],ST);
  for(const k of[-1,1]){P([k*.172,1.7,0],[.035,.085,.21],H2);P([k*.18,1.7,-.03],[.02,.03,.1],[.35,.38,.42],ROUND,0,.9);limb(o,r,shape([k*.15,1.65,-.02]),shape([k*.075,1.49,-.1]),.014,ST);P([k*.17,1.58,0],[.05,.1,.1],ST,BALL)}
  P([0,1.485,-.115],[.1,.03,.06],ST,BALL);P([0,1.8,-.17],[.1,.07,.05],[.07,.08,.11]);
  for(const k of[-1,1]){P([k*.04,1.795,-.2],[.052,.052,.07],[.05,.06,.07],BALL);P([k*.04,1.795,-.238],[.036,.036,.01],[.2,.9,.55],BALL,0,-1)}
  P([0,1.775,-.182],[.07,.03,.012],[.85,.85,.88]);P([0,1.62,.14],[.28,.1,.06],H2)}
 else if(!school){const BK=[.1,.1,.11],CL=[.5,.11,.08],SH=[.34,.3,.22];
  P([0,1.645,.005],[.292,.335,.282],BK,BALL);P([0,1.676,-.133],[.19,.06,.02],SKIN);
  P([0,1.785,.008],[.315,.17,.33],CL,BALL,0,.2);P([0,1.718,.008],[.325,.05,.34],[.38,.07,.05]);
  P([0,1.5,-.02],[.3,.11,.3],SH);P([0,1.46,-.09],[.22,.06,.14],SH,BALL);P([0,1.545,-.125],[.22,.09,.07],BK,BALL);
  P([0,1.745,-.15],[.2,.03,.04],[.14,.14,.15])}else{const skinTone=[.94,.72,.65];P([0,1.66,0],[.28,.31,.27],skinTone,BALL);P([-.075,1.67,-.14],[.035,.04,.025],[.18,.13,.18],BALL);P([.075,1.67,-.14],[.035,.04,.025],[.18,.13,.18],BALL);P([-.075,1.68,-.16],[.012,.015,.012],[1,.92,.82],BALL);P([.075,1.68,-.16],[.012,.015,.012],[1,.92,.82],BALL);P([0,1.56,-.14],[.06,.022,.015],[.72,.31,.38],BALL)}if(!school){const dark=[.08,.1,.13],edge=ct?[.31,.4,.49]:[.47,.36,.23],glass=[.12,.29,.39];P([0,1.23,-.248],[.29,.31,.025],ct?[.15,.2,.27]:[.25,.21,.14]);limb(o,r,shape([-.22,1.42,-.22]),shape([.18,1.04,-.23]),.045,edge);limb(o,r,shape([.22,1.42,-.22]),shape([-.18,1.04,-.23]),.045,edge);for(const x of[-.19,.19]){P([x,1.42,-.01],[.21,.09,.22],ct?[.2,.28,.36]:[.4,.31,.19],BALL);P([x,1.42,-.13],[.13,.13,.07],edge);P([x,1.43,-.18],[.09,.09,.025],dark);P([x*1.5,.49,-.12],[.17,.2,.09],ct?[.18,.23,.29]:[.35,.29,.18]);P([x*1.5,.49,-.18],[.12,.12,.04],edge)}P([0,1.09,-.24],[.18,.09,.035],[.68,.53,.25]);P([.24,1.55,-.02],[.12,.19,.13],dark);P([.24,1.55,-.09],[.045,.16,.035],edge);P([.24,1.58,-.08],[.035,.035,.035],[.75,.19,.08],BALL);P([-.19,1.7,-.15],[.13,.105,.045],dark);P([.19,1.7,-.15],[.13,.105,.045],dark);P([-.19,1.71,-.18],[.09,.065,.018],glass);P([.19,1.71,-.18],[.09,.065,.018],glass);P([0,1.52,-.17],[.15,.14,.1],dark);P([0,1.5,-.23],[.11,.085,.07],ct?[.2,.28,.32]:[.42,.31,.2],BALL);P([-.13,1.49,-.24],[.055,.07,.06],dark,BALL);P([.13,1.49,-.24],[.055,.07,.06],dark,BALL);P([0,1.91,.01],[.37,.1,.38],ct?[.1,.14,.2]:[.23,.19,.12],BALL);P([0,1.96,-.08],[.2,.045,.1],edge);for(const x of[-.3,.3])P([x,1.73,0],[.095,.11,.1],dark,BALL)}if((e.skin|0)>=5){const j=(e.skin|0)-5,hair=[[.58,.25,.16],[.94,.58,.75],[.38,.19,.52],[.43,.28,.17]][j];P([0,1.82,.015],[.33,.18,.3],hair,BALL);if(j==0){P([.19,1.82,-.12],[.14,.1,.08],[.91,.22,.34],BALL);P([.23,1.82,-.12],[.09,.07,.07],[1,.48,.55],BALL)}else if(j==1){P([-.2,1.78,-.11],[.12,.08,.07],[1,.32,.65],BALL)}else if(j==2){P([-.13,1.77,-.1],[.13,.12,.08],[.52,.25,.78],BALL);P([.13,1.77,-.1],[.13,.12,.08],[.52,.25,.78],BALL)}else{P([0,1.89,.02],[.22,.12,.21],[.24,.58,.32],BALL);P([.15,1.89,-.12],[.14,.1,.08],[.23,.65,.34],BALL)}}}
gl.bindBuffer(34962,gl.createBuffer());gl.bufferData(34962,new Float32Array(V),35044);
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,5126,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,5126,false,24,12);gl.enable(2929);

// upgraded multi-layered procedural gun sound synthesizer
function footStep(crouch,speed){const run=speed>7,weight=Math.min(1,Math.max(.35,speed/7)),v=(crouch?.055:run?.17:.12)*weight,pitch=.9+Math.random()*.22,stepKind=Math.floor(Math.random()*4);sndSweep((crouch?125:run?215:175)*pitch,(crouch?54:run?76:65)*pitch,.075,v*(run?1.25:1),'triangle');sndBand((stepKind===0?520:stepKind===1?760:stepKind===2?1120:1450)*pitch,stepKind===2?2.2:1.1,.045,v*(stepKind===3?.65:.48));sndBand(run?2600:stepKind===0?1750:2200,2.6,.028,v*(crouch?.08:.2));if(run){sndBand(310,1,.11,v*.28);sndSweep(95,48,.09,v*.35,'sine')}}
function shotSound(w,v){
 if(!ac)return;
 const name=(W[w]&&W[w][0])||'';
 if(name=='Plasma Rifle'){
  sndSweep(1800,320,.16,v*.55,'sawtooth');
  sndSweep(950,180,.2,v*.4,'sine');
  sndBand(3200,4,.09,v*.3);
  return;
 }
 if(name=='Rocket Launcher'){
  sndSweep(140,38,.45,v*.9,'sawtooth');
  sndBand(420,1.2,.45,v*.85);
  return;
 }
 if(name=='USP'){
  sndSweep(240,75,.07,v*.5,'sine');
  sndBand(2400,2.8,.06,v*.35);
  return;
 }
 if(name=='Shotgun'||name=='Double Barrel'){
  sndSweep(135,34,.26,v*.95,'triangle');
  sndBand(950,1.1,.28,v*.95);
  sndBand(2800,1.8,.16,v*.65);
  return;
 }
 if(name=='AWP'||name=='Scout'||name=='Auto Sniper'){
  sndSweep(165,30,.34,v,'sawtooth');
  sndBand(1400,1.2,.38,v);
  sndBand(3800,2.2,.24,v*.8);
  return;
 }
 if(name=='Deagle'||name=='Revolver'){
  sndSweep(190,42,.24,v*.9,'triangle');
  sndBand(1700,1.5,.24,v*.85);
  sndBand(3600,2.5,.14,v*.6);
  return;
 }
 if(w>=4&&w<=5||name=='MAC-10'){
  sndSweep(195,58,.1,v*.65,'triangle');
  sndBand(2100,1.8,.1,v*.6);
  return;
 }
 // Assault rifles, LMG, Minigun
 sndSweep(165,44,.15,v*.8,'triangle');
 sndBand(1550,1.4,.16,v*.85);
 sndBand(3400,2.2,.09,v*.55);
}
let ac,noiseBuf;
function audio(){if(ac)return;try{ac=new AudioContext();noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const c=noiseBuf.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1}catch(e){ac=null}}
function snd(freq,dur,vol,type){if(!ac)return;const t=ac.currentTime,g=ac.createGain();g.gain.setValueAtTime(Math.max(.0011,vol*VOL),t);g.gain.exponentialRampToValueAtTime(.001,t+dur);g.connect(ac.destination);
 if(type){const o=ac.createOscillator();o.type=type;o.frequency.value=freq;o.connect(g);o.start(t);o.stop(t+dur)}
 else{const n=ac.createBufferSource(),fl=ac.createBiquadFilter();n.buffer=noiseBuf;fl.frequency.value=freq;n.connect(fl);fl.connect(g);n.start(t,Math.random()*.4,dur)}}
function sndSweep(f0,f1,dur,vol,type='triangle'){if(!ac)return;const t=ac.currentTime,g=ac.createGain(),o=ac.createOscillator();
 g.gain.setValueAtTime(Math.max(.0011,vol*VOL),t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
 o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
 o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+dur)}
function sndBand(freq,q,dur,vol){if(!ac||!noiseBuf)return;const t=ac.currentTime,g=ac.createGain(),n=ac.createBufferSource(),fl=ac.createBiquadFilter();
 g.gain.setValueAtTime(Math.max(.0011,vol*VOL),t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
 n.buffer=noiseBuf;fl.type='bandpass';fl.frequency.value=freq;fl.Q.value=q;
 n.connect(fl);fl.connect(g);g.connect(ac.destination);n.start(t,Math.random()*.4,dur)}

const me={x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,pit:0,hp:100,k:0,d:0,w:6,ground:true,dead:0,crouch:0};
const ammo=W.map(w=>w[3]),keys={},others={},tracers=[];const ONE_TAP_GUNS=new Set([4,5,6,7,9,10,12,13,14,16]);
let ws=null,myId=0,cool=0,reload=0,mouse=false,scope=false,adsLerp=0,inspectT=0,inspectWeapon=-1,feed=[],name='Player'+(Math.random()*99|0);
const say=t=>{feed.push([t,performance.now()+5000])};
function killNotice(killer,victim,weapon=me.w,head=false){const box=$('kf');if(!box)return;if(/ \(headshot\)$/.test(killer)){killer=killer.replace(/ \(headshot\)$/,'');head=true}const row=document.createElement('div'),who=n=>Object.values(others).find(p=>p.name===n),ka=who(killer),vi=who(victim),side=p=>((p||me).look||(p||me).team)=='CT'?'ct':'t';row.className='kfr'+(head?' hs':'')+(!ka?' mine':!vi?' lost':'');
 const el=(t,c,x)=>{const e=document.createElement(t);e.className=c;if(x)e.textContent=x;return e},gun=el('img','');gun.src=window.hudIcon?hudIcon(weapon)||hudIcon(6):ICON[weapon]||ICON[6];row.append(el('span','killer '+side(ka),killer),gun);if(head)row.append(el('span','skull','☠'));row.append(el('span','victim '+side(vi),victim));
 // newest kill goes underneath the older ones
 box.append(row);while(box.children.length>6)box.firstElementChild.remove();setTimeout(()=>row.remove(),6000)}
const PRICE=[0,200,200,700,1500,2350,2700,3100,1200,1700,4750];
let money=window.HS_DEV_BUILD?Infinity:800,armor=0,nades=0,flashes=0,molos=0,helmet=false,hasKit=false,own=new Set([0,1]),buying=false,kick=0,flash=0,hurt=0,step=0;const flying=[];
let loadout=()=>{const _c=me.team==='CT'&&!(typeof dm!='undefined'&&dm);own=new Set([0,_c?2:1]);armor=_c?100:0;nades=0;flashes=0;molos=0;helmet=false;hasKit=_c;me.w=_c?2:1;scope=false};
let reward=()=>{money=window.HS_DEV_BUILD?Infinity:Math.min(16000,money+300);snd(880,.15,.2,'square')};
function damage(n){if(armor>0){const a=Math.min(armor,n);armor-=a;n-=a;if(armor<1)helmet=false}me.hp-=n;hurt=.5;snd(300,.1,.3)}
function buy(i){const cost=i<11?PRICE[i]:i==11?650:300;if(money<cost||me.dead)return snd(120,.15,.2,'square');
 if(i<11){if(own.has(i))return pick(i);own.add(i);money-=cost;ammo[i]=W[i][3];pick(i)}else if(i==11){if(armor>=100)return;armor=100;money-=cost}else{if(nades>=2)return;nades++;money-=cost}snd(660,.1,.2,'triangle')}
function throwNade(kind='he'){const count=kind=='fl'?flashes:kind=='mo'?molos:nades;if(!count||me.dead)return;if(kind=='fl')flashes--;else if(kind=='mo')molos--;else nades--;sndSweep(kind=='fl'?1700:kind=='mo'?260:520,kind=='fl'?800:kind=='mo'?130:230,.1,.13,'triangle');sndBand(kind=='fl'?3400:900,2,.055,.08);const c=Math.cos(me.pit),eyeH=1.5-me.crouch*.55;flying.push({kind,x:me.x,y:me.y+eyeH,z:me.z,vx:-Math.sin(me.yaw)*c*18+me.vx*.5,vy:Math.sin(me.pit)*18+4,vz:-Math.cos(me.yaw)*c*18+me.vz*.5,t:1.8})}
function hurtEnemy(id,n){const e=others[id];if(e.bot){e.hp-=n;if(e.hp<=0){e.dead=3;e.d++;me.k++;reward();killNotice(name,e.name,me.w,headHit)}}else send({t:'hit',to:+id,dmg:n,name})}
function nadeStep(dt){for(let i=flying.length-1;i>=0;i--){const g=flying[i];g.vy-=20*dt;
 for(const[p,v]of[['x','vx'],['y','vy'],['z','vz']]){const old=g[p];g[p]+=g[v]*dt;if(g.y<.1||B.some(b=>Math.abs(g.x-b[0])<b[2]/2&&Math.abs(g.z-b[1])<b[3]/2&&g.y<b[4])){g[p]=old;g[v]*=-.45;g.vx*=.9;g.vz*=.9}}
 if((g.t-=dt*.6)<0){flying.splice(i,1);snd(400,.9,1);snd(60,.7,.9,'sine');snd(2500,.15,.6);const o=[g.x,g.y+.2,g.z];
  for(let k=0;k<14;k++)tracers.push([o,[g.x+Math.random()*6-3,g.y+Math.random()*3,g.z+Math.random()*6-3],.15]);
  hsNadeBoom(g,o)}}}
const send=m=>{if(ws&&ws.readyState==1)ws.send(JSON.stringify(m))};

function spawn(){const enemies=Object.values(others);let best,bd=-1;
 for(const s of SPAWN){const d=Math.min(999,...enemies.map(e=>Math.hypot(e.x-s[0],e.z-s[1])))+Math.random()*5;if(d>bd){bd=d;best=s}}
 Object.assign(me,{x:best[0],z:best[1],y:0,vx:0,vy:0,vz:0,hp:100,dead:0,pit:0,yaw:Math.atan2(best[0],best[1]),crouch:0});
 W.forEach((w,i)=>ammo[i]=w[3]);reload=0}

// bots for solo play
let match=false,phase='',HALF=30,fastFwd=false;
function bots(){for(let i=1;i<=5;i++)others['b'+i]={bot:true,name:'Bot'+i,x:SPAWN[i][0],y:0,z:SPAWN[i][1],hp:100,k:0,d:0,dead:0,t:1,tx:0,tz:0}}
let onlinePlay=false,hsRoomId=null,hsRoom=null,hsRoomJoined=false,hsRoomHost=false,hsRoomMode="bomb",hsRoomTeam="CT",hsRoomBotCount=0,hsRoomPending=null,hsRoomStarted=false,roomNet=0;
function connect(){if(!onlinePlay){startMatch();return}if(window.hsNetConnect)hsNetConnect()}
function die(by){loadout();buying=false;me.hp=0;me.d++;me.dead=2;me.crouch=0;killNotice(by,name,me.w)}

// ---------- ground height ----------
// FL is the floor of the current map: null means flat at 0. y is where you are now, so a bridge and the ground under it stay apart.
let FL=null;
const floorOf=(F,x,z)=>{const i=Math.floor(x/F.q)+F.o,j=Math.floor(z/F.q)+F.o;if(!(i>=0&&j>=0&&i<F.M&&j<F.M))return-99;const n=F.id[j*F.M+i];if(n<0)return-99;const r=F.R[n];if(!r.a)return r.h;const t=r.a==1?(x-r.x0)/(r.x1-r.x0):(z-r.z0)/(r.z1-r.z0);return r.h+(r.e-r.h)*Math.max(0,Math.min(1,t))};
const floorAt=(x,z,y)=>{if(!FL)return 0;if(y!==undefined)for(const d of FL.decks)if(x>d[0]&&x<d[2]&&z>d[1]&&z<d[3]&&y>d[4]-1.2)return d[4];return floorOf(FL,x,z)};
const STEP=.6,FEET=[[0,0],[.35,0],[-.35,0],[0,.35],[0,-.35],[.25,.25],[-.25,.25],[.25,-.25],[-.25,-.25]];
const standAt=(x,z,y)=>{if(!FL)return 0;let m=-99;for(const[a,b]of FEET){const f=floorAt(x+a,z+b,y);if(f<=y+STEP&&f>m)m=f}return m<-90?0:m};
const ledge=(x,z,y)=>{for(const[a,b]of FEET)if(floorAt(x+a,z+b,y)>y+STEP)return true;return false};
// feet height of anyone: you and other people send theirs, bots stand on the ground
const feet=e=>!FL?0:e==me||e.human?e.y||0:floorAt(e.x,e.z,e.y);
// how far a ray goes until it meets the ground
const floorRay=(o,d,max)=>{if(!FL)return d[1]<0?Math.min(max,-o[1]/d[1]):max;for(let t=.3;t<max;t+=.3){const y=o[1]+d[1]*t;if(y<=0)return t;if(d[1]>=0&&y>FL.top)return max;const f=floorOf(FL,o[0]+d[0]*t,o[2]+d[2]*t);if(y<f){let a=t-.3,b=t;for(let k=0;k<6;k++){const m=(a+b)/2;o[1]+d[1]*m<floorOf(FL,o[0]+d[0]*m,o[2]+d[2]*m)?b=m:a=m}return a}}return max};
const inSlab=(x,y,z)=>!!FL&&FL.slabs.some(s=>x>s[0]&&x<s[3]&&y>s[1]&&y<s[4]&&z>s[2]&&z<s[5]);
const hits=(x,y,z,h=1.8)=>FL!==null&&y!==0&&ledge(x,z,y)||B.some(b=>Math.abs(x-b[0])<b[2]/2+.4&&Math.abs(z-b[1])<b[3]/2+.4&&y<b[4]-.001&&y+h>0);
function ray(o,d,min,max){let a=0,b=1e9;for(let i=0;i<3;i++){let p=(min[i]-o[i])/(d[i]||1e-9),q=(max[i]-o[i])/(d[i]||1e-9);if(p>q)[p,q]=[q,p];a=Math.max(a,p);b=Math.min(b,q)}return a<=b?a:Infinity}
function raySpan(o,d,min,max){let a=-1e9,b=1e9;for(let i=0;i<3;i++){let p=(min[i]-o[i])/(d[i]||1e-9),q=(max[i]-o[i])/(d[i]||1e-9);if(p>q)[p,q]=[q,p];a=Math.max(a,p);b=Math.min(b,q)}return b>=Math.max(0,a)?[Math.max(0,a),b]:null}
const wallDist=(o,d,lim=170)=>{let m=Math.min(170,...B.map(b=>ray(o,d,[b[0]-b[2]/2,0,b[1]-b[3]/2],[b[0]+b[2]/2,b[4],b[1]+b[3]/2])));if(!FL)return d[1]<0?Math.min(m,-o[1]/d[1]):m;for(const s of FL.slabs)m=Math.min(m,ray(o,d,[s[0],s[1],s[2]],[s[3],s[4],s[5]]));return m<lim?m:Math.min(m,floorRay(o,d,Math.min(m,lim)+.3))};

// wallbang penetration power per weapon (in effective meters of concrete; crates are 0.65x resistance)
const PEN=[0,.45,.45,1.4,.55,.65,1.8,1.5,0,2.8,4.2,.95,.45,1.9,2.6,1.1,1.6,0,0,1.8,2,.6];
function traceShot(eye,d,maxRange,penPower){
 const segs=[];
 B.forEach((b,idx)=>{
  const sp=raySpan(eye,d,[b[0]-b[2]/2,0,b[1]-b[3]/2],[b[0]+b[2]/2,b[4],b[1]+b[3]/2]);
  if(sp&&sp[0]<maxRange){
   const outerWall=idx<4,crate=idx>=4&&b[4]-(b[6]||0)<=2.2&&b[5]!='plow';
   segs.push({t0:sp[0],t1:sp[1],res:outerWall?999:(crate?.65:1)});
  }
 });
 if(FL){for(const s of FL.slabs){const sp=raySpan(eye,d,[s[0],s[1],s[2]],[s[3],s[4],s[5]]);if(sp&&sp[0]<maxRange)segs.push({t0:sp[0],t1:sp[1],res:1})}const tg=floorRay(eye,d,maxRange);if(tg<maxRange)segs.push({t0:tg,t1:tg+999,res:999})}else if(d[1]<0){const tg=-eye[1]/d[1];if(tg>=0&&tg<maxRange)segs.push({t0:tg,t1:tg+999,res:999})}
 segs.sort((a,b)=>a.t0-b.t0);
 let rem=penPower,stopDist=maxRange;
 const bands=[{t0:0,t1:maxRange,mult:1}];
 for(const s of segs){
  if(s.t0>=stopDist)break;
  const thick=Math.max(.08,s.t1-s.t0)*s.res;
  if(s.res>100||rem<thick){
   stopDist=Math.min(stopDist,s.t0);
   bands[bands.length-1].t1=stopDist;
   break;
  }
  rem-=thick;
  const mult=Math.max(.25,rem/(penPower||1));
  bands[bands.length-1].t1=s.t0;
  bands.push({t0:s.t1,t1:maxRange,mult,exit:eye.map((v,i)=>v+d[i]*(s.t1+.05))});
 }
 return{stopDist,bands};
}

function accel(wx,wz,speed,a,dt){const add=speed-(me.vx*wx+me.vz*wz);if(add<=0)return;const s=Math.min(add,a*dt);me.vx+=wx*s;me.vz+=wz*s}
function move(dt){
 const wantCrouch=!!(keys.KeyC||keys.ShiftLeft||keys.ShiftRight||keys.ControlLeft||keys.ControlRight);
 const blockedAbove=hits(me.x,me.y,me.z,1.8);
 const targetCrouch=(wantCrouch||blockedAbove)?1:0;
 me.crouch+=(targetCrouch-me.crouch)*Math.min(1,dt*14);
 const colH=1.8-me.crouch*.45;

 const f=(keys.KeyW?1:0)-(keys.KeyS?1:0),r=(keys.KeyD?1:0)-(keys.KeyA?1:0),sin=Math.sin(me.yaw),cos=Math.cos(me.yaw);
 let wx=-sin*f+cos*r,wz=-cos*f-sin*r;const l=Math.hypot(wx,wz)||1;wx/=l;wz/=l;
 if(me.ground&&keys.Space){me.vy=7;me.ground=false;sndSweep(170,420,.09,.09,'triangle');sndBand(1200,1.4,.035,.035)}
 if(me.ground){
  const maxSp=(8*(me.team==='T'?1.06:1)-me.crouch*3.8)*(scope?.65:1);
  const sp=Math.hypot(me.vx,me.vz),k=sp?Math.max(0,sp-Math.max(sp,3)*6*dt)/sp:0;
  me.vx*=k;me.vz*=k;
  if(f||r)accel(wx,wz,maxSp,80,dt);
 }
 else if(f||r)accel(wx,wz,1,100,dt);
 const sp=Math.hypot(me.vx,me.vz);if(sp>30){me.vx*=30/sp;me.vz*=30/sp}
 me.vy-=20*dt;
 if(!hits(me.x+me.vx*dt,me.y,me.z,colH))me.x+=me.vx*dt;else me.vx=0;
 if(!hits(me.x,me.y,me.z+me.vz*dt,colH))me.z+=me.vz*dt;else me.vz=0;
 let ny=me.y+me.vy*dt;me.ground=false;
 if(ny<=0){if(me.vy<-7){sndSweep(115,48,.11,.19,'triangle');sndBand(480,1.2,.08,.11)}ny=0;me.vy=0;me.ground=true}
 else if(hits(me.x,ny,me.z,colH)){if(me.vy<0){ny=Math.max(...B.filter(b=>Math.abs(me.x-b[0])<b[2]/2+.4&&Math.abs(me.z-b[1])<b[3]/2+.4).map(b=>b[4]));me.ground=true}else ny=me.y;me.vy=0}
 me.y=ny}

function shoot(){const w=W[me.w];if(cool>0||reload>0||inspectT>0||me.dead)return;if(ammo[me.w]<=0){startReload();return}
 ammo[me.w]--;cool=w[2];kick=1;if(me.w){flash=.05;shotSound(me.w,.6)}else snd(4000,.08,.2);if(!w[6])mouse=false;
 const eyeH=1.6-me.crouch*.45;
 const eye=[me.x,me.y+eyeH,me.z],dmg={};headHit=false;
 const crouchAcc=1-me.crouch*.45;
 const adsAcc=scope?(SCOPED(me.w)?.15:.42):1;
 const spread=(w[5]*(me.ground?1:2.5)+(SCOPED(me.w)&&!scope?.04:0))*crouchAcc*adsAcc;
 const penPower=PEN[me.w]||0;
 for(let p=0;p<w[7];p++){
  const yaw=me.yaw+(Math.random()-.5)*2*spread,pit=me.pit+(Math.random()-.5)*2*spread;
  const d=[-Math.sin(yaw)*Math.cos(pit),Math.sin(pit),-Math.cos(yaw)*Math.cos(pit)];
  const tr=traceShot(eye,d,w[8]||170,penPower);
  let best=tr.stopDist,who=null,head=false,dmgMult=1;
  for(const id in others){const e=others[id];if(e.dead||match&&e.team==me.team)continue;
   const body=ray(eye,d,[e.x-.45,e.y,e.z-.45],[e.x+.45,e.y+1.4,e.z+.45]),hd=ray(eye,d,[e.x-.25,e.y+1.4,e.z-.25],[e.x+.25,e.y+1.9,e.z+.25]);
   const t=Math.min(body,hd);
   if(t<best){
    const band=tr.bands.find(b=>t>=b.t0&&t<=b.t1);
    if(band){best=t;who=id;head=hd<body;dmgMult=band.mult}
   }}
  for(const b of tr.bands)if(b.exit&&b.t0<best)for(let k=0;k<3;k++)puffs.push({p:[...b.exit],v:[Math.random()*2-1,Math.random()*2,Math.random()*2-1],t:.3});
  if(who&&head)headHit=true;
  if(who)dmg[who]=(dmg[who]||0)+(ONE_TAP_GUNS.has(me.w)?200:w[1])*(head?2.5:1)*dmgMult;
  if(me.w){const end=eye.map((v,i)=>v+d[i]*best),start=[eye[0]+Math.cos(me.yaw)*(scope?0:.2),eye[1]-(scope?.08:.2),eye[2]-Math.sin(me.yaw)*(scope?0:.2)];tracers.push([start,end,.05]);send({t:'shot',a:start,b:end,w:me.w})}}
 for(const id in dmg){$('x').classList.add('hit');setTimeout(()=>$('x').classList.remove('hit'),90);hurtEnemy(id,dmg[id])}
 if(me.w>2)me.pit+=w[1]*.0002*(scope?.65:1)}
function startReload(){const i=Number.isInteger(me.w)?me.w:-1,w=W[i],clip=ammo[i];if(!w||!Number.isFinite(clip)||clip>=w[3]||reload>0)return;const dur=Number.isFinite(w[4])&&w[4]>.05?w[4]:1;reload=dur;scope=false;try{reloadSnd(dur)}catch(e){}}
function pick(i){if(!own.has(i))return;me.w=i;reload=0;inspectT=0;inspectWeapon=-1;cool=.25;scope=false}

// 2m grid for path finding
let N=30,NC=2;const cell=v=>Math.max(0,Math.min(N-1,Math.floor((v+HALF)/NC))),mid=i=>i*NC-HALF+NC/2;
const OPEN=[];
let grid=()=>{N=Math.round(HALF*2/NC);OPEN.length=0;for(let i=0;i<N*N;i++)OPEN[i]=!hits(mid(i%N),0,mid(i/N|0))&&(!FL||(f=>f>-90&&!ledge(mid(i%N),mid(i/N|0),f))(floorAt(mid(i%N),mid(i/N|0))))};grid();
function path(x,z,tx,tz){const a=cell(z)*N+cell(x),b=cell(tz)*N+cell(tx),from={[b]:b},q=[b];
 for(let h=0;h<q.length&&!(a in from);h++){const c=q[h];for(const n of[c%N?c-1:-1,c%N<N-1?c+1:-1,c-N,c+N])if(n>=0&&n<N*N&&!(n in from)&&(OPEN[n]||n==a)&&!hits((mid(c%N)+mid(n%N))/2,0,(mid(c/N|0)+mid(n/N|0))/2)){from[n]=c;q.push(n)}}
 const out=[];if(a in from)for(let c=a;c!=b;){c=from[c];out.push([mid(c%N),mid(c/N|0)])}return out}
let spotGrace=0;let sees=(e,t)=>{if(t==me&&(performance.now()<spotGrace||(match&&!dm&&phase=='freeze')))return false;const ey=feet(e)+1.6,o=[e.x,ey,e.z],v=[t.x-e.x,(FL?feet(t):t.y)+1.2-ey,t.z-e.z],l=Math.hypot(...v)||1;return wallDist(o,v.map(a=>a/l),l)>=l};
function walk(e,dx,dz,speed,dt){if(!Number.isFinite(dx+dz+speed))return false;/* no valid direction: stand still instead of breaking the position */const l=Math.hypot(dx,dz)||1,nx=e.x+dx/l*speed*dt,nz=e.z+dz/l*speed*dt;let ok=false;
 const y0=FL?floorAt(e.x,e.z,e.y):0,on=FL&&ledge(e.x,e.z,y0),go=(x,z)=>{if(hits(x,0,z))return false;if(!FL)return true;const f=floorAt(x,z,y0);return Math.abs(f-y0)<STEP&&(on||!ledge(x,z,f))};if(go(nx,e.z)){e.x=nx;ok=true}if(go(e.x,nz)){e.z=nz;ok=true}if(FL&&e.bot)e.y=floorAt(e.x,e.z,y0);
 if(!ok&&e.bot){const a0=Math.atan2(dx,dz);for(const da of[.7,-.7,1.3,-1.3]){const mx=e.x+Math.sin(a0+da)*speed*dt,mz=e.z+Math.cos(a0+da)*speed*dt;if(go(mx,mz)){e.x=mx;e.z=mz;if(FL)e.y=floorAt(mx,mz,y0);return true}}}
 return ok}
let PY;function clearSeg(x0,z0,x1,z1){const d=Math.hypot(x1-x0,z1-z0),n=Math.ceil(d/.4);const ox=(z1-z0)/(d||1)*.35,oz=(x0-x1)/(d||1)*.35;let y=FL?floorAt(x0,z0,PY):0;for(let i=1;i<n;i++){const t=i/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;if(hits(x,0,z))return false;if(FL){const f=floorAt(x,z,y);if(Math.abs(f-y)>STEP||floorAt(x+ox,z+oz,f)>f+STEP||floorAt(x-ox,z-oz,f)>f+STEP)return false;y=f}}return true}
function botThink(dt){for(const id in others){const e=others[id];if(!e.bot)continue;
 if(e.dead){e.dead-=dt;if(e.dead<=0){const sp=SPAWN[Math.random()*8|0];Object.assign(e,{x:sp[0],z:sp[1],hp:100,dead:0,path:[],seen:0,last:null})}continue}
 if(e.old===undefined)e.old=e.hp;const shot=e.hp<e.old;e.old=e.hp;
 const dist=Math.hypot(me.x-e.x,me.z-e.z);
 const facing=-Math.sin(e.yaw||0)*(me.x-e.x)-Math.cos(e.yaw||0)*(me.z-e.z)>0;
 const spot=!me.dead&&(facing||e.seen>0||dist<5)&&sees(e,me);
 if(!me.dead&&(shot||kick>.5&&dist<30||Math.hypot(me.vx,me.vz)>6&&me.crouch<.5&&dist<12)){e.last=[me.x,me.z];e.path=null;if(shot)e.yaw=Math.atan2(e.x-me.x,e.z-me.z)}
 if(spot){e.last=[me.x,me.z];e.path=null;e.seen=(e.seen||0)+dt;e.yaw=Math.atan2(e.x-me.x,e.z-me.z);
  if((e.flip=(e.flip||0)-dt)<0){e.flip=.3+Math.random()*.7;e.side=Math.random()<.5?-1:1}
  const fx=(me.x-e.x)/dist,fz=(me.z-e.z)/dist,go=e.hp<35?-1:dist>16?.8:dist<7?-.6:0;
  if(!walk(e,-fz*e.side+fx*go,fx*e.side+fz*go,3.8,dt))e.side*=-1;
  e.t-=dt;if(e.seen>.35&&e.t<=0){e.burst=(e.burst||0)+1;e.t=e.burst%4?.13:.5+Math.random()*.4;
   const o=[e.x,1.5,e.z];tracers.push([o,[me.x+Math.random()-.5,me.y+1-me.crouch*.4+Math.random()-.5,me.z+Math.random()-.5],.05]);shotSound(6,.5/(1+dist/8));
   if(Math.random()<Math.max(.08,.65-dist/70-Math.hypot(me.vx,me.vz)/35-me.crouch*.08)){damage(9,e.gun|0);if(me.hp<=0){e.k++;die(e.name);e.last=null;e.seen=0}}}
  continue}
 e.seen=0;e.t=Math.max(e.t,.15);
 if(!e.path||!e.path.length){if(!e.last&&!(e.path&&e.path.length))e.goal=[Math.random()*56-28,Math.random()*56-28];const g=e.last||e.goal;e.path=path(e.x,e.z,g[0],g[1]);e.last=null}
 const p=e.path[0];if(!p)continue;const dx=p[0]-e.x,dz=p[1]-e.z;
 if(Math.hypot(dx,dz)<.5){e.path.shift();continue}
 e.yaw=Math.atan2(-dx,-dz);if(!walk(e,dx,dz,4.8,dt))e.path=[];
 if((e.stp=(e.stp||0)-dt)<0){e.stp=.34;if(dist<16){const hear=.2/(1+dist/5);botStep(e,hear)}}}}

addEventListener('keydown',e=>{keys[e.code]=true;if(e.code=='Space'&&!/^(INPUT|TEXTAREA|SELECT)$/.test(e.target&&e.target.tagName||'')&&!(e.target&&e.target.isContentEditable))e.preventDefault();
 const i=['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0','Minus'].indexOf(e.code);
 if(e.code=='KeyB'&&!e.repeat&&!me.dead)buying=!buying;else if(e.code=='Escape'&&buying)buying=false;
 if(buying){buyKey(e.code);return}
 if(e.code=='KeyE'&&!e.repeat&&!me.dead&&!(match&&canAct(me)&&me.ground)&&me.w>0)hsZoom();
 if(e.code=='KeyF'&&match&&me.dead&&phase=='live'){fastFwd=!fastFwd;snd(fastFwd?880:440,.08,.2,'square')}else if(e.code=='KeyF'&&!e.repeat&&!me.dead&&!buying){inspectT=INSPECT();inspectWeapon=me.w;scope=false;window.inspectSnd&&inspectSnd()}
 if(e.code=='Digit4'){throwNade('he');return}if(e.code=='Digit5'){throwNade('fl');return}if(e.code=='Digit6'){throwNade('mo');return}if(i>=0)pickSlot(i);if(e.code=='KeyG')window.hsDrop&&hsDrop();if(e.code=='KeyT')throwNade('mo');if(e.code=='KeyR')startReload()});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('mousedown',e=>{if(buying||!active()||e.target!=cv&&e.target.id!='x')return;if(e.button==0){mouse=true;shoot()}if(e.button==2&&me.w>0)hsZoom()});
addEventListener('mouseup',e=>{if(e.button==0)mouse=false});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',e=>{if(buying)return;const l=[...own].sort((a,b)=>slotOf(a)-slotOf(b));pick(l[(l.indexOf(me.w)+Math.sign(e.deltaY)+l.length)%l.length])});
addEventListener('mousemove',e=>{if(!active())return;const s=(scope?(inScope()?scopeSens():SCOPED(me.w)?.0022:.0013):.0022)*SENS;me.yaw-=e.movementX*s;me.pit=Math.max(-1.5,Math.min(1.5,me.pit-e.movementY*s))});
let started=false,free=false;
const active=()=>free||document.pointerLockElement==cv;
function freeMode(){if(started&&document.pointerLockElement!=cv)$('banner').textContent='Click the game to capture your mouse (use Chrome if this keeps failing)'}

addEventListener('keydown',e=>{if(e.code.startsWith('Arrow'))e.preventDefault();if(e.code=='KeyP'&&free){free=false;mouse=false;$('menu').style.display='flex'}});
function fullscreen(){try{const r=document.documentElement.requestFullscreen();if(r&&r.then)r.then(()=>{navigator.keyboard&&navigator.keyboard.lock&&navigator.keyboard.lock(['KeyW','Escape']).catch(()=>{})}).catch(()=>{})}catch(e){}}
// the browser refuses to capture the mouse for about a second after Esc, so keep asking for a moment instead of giving up
let lockTry=0;const lockMouse=(n=0)=>{const id=n?lockTry:++lockTry,again=()=>{if(id!=lockTry||!started||document.pointerLockElement==cv||$('menu').style.display!='none')return;if(n<8)setTimeout(()=>{if(id==lockTry&&document.pointerLockElement!=cv)lockMouse(n+1)},250);else freeMode()};try{/* straight from the mouse, without Windows speeding it up, like CS2. where that is not possible the usual way */const r=cv.requestPointerLock(rawOff?undefined:{unadjustedMovement:true});if(r&&r.catch)r.catch(e=>{if(!rawOff&&e&&e.name=='NotSupportedError'){rawOff=true;lockMouse(n)}else again()});else setTimeout(again,300)}catch(e){again()}};
$('menu').onclick=()=>{audio();if(ac&&ac.resume)ac.resume();if(!started){onlinePlay=false;started=true;connect();if(ws)spawn()}$('menu').style.display='none';lockMouse();setTimeout(fullscreen,150);setTimeout(()=>{if(document.pointerLockElement!=cv)freeMode()},2600)};
addEventListener('mousedown',()=>{if(started&&!buying&&$('menu').style.display=='none'&&document.pointerLockElement!=cv)lockMouse()});
document.addEventListener('pointerlockchange',()=>{const on=document.pointerLockElement==cv;window.hsKeepGame=!on&&!!window.hsFreed&&hsFreed();if(hsKeepGame)return;$('menu').style.display=on?'none':'flex';if(on&&$('banner').textContent.startsWith('Click the game'))$('banner').textContent='';if(!on){for(const k in keys)keys[k]=false;mouse=false}});

let last=performance.now(),net=0;
// a solo match stands still while the menu is open; an online one has to go on for the others
const hsPaused=()=>started&&!(onlinePlay&&hsRoomJoined)&&(!!window.hsPrep||$('menu').style.display!='none');
// every part of a frame runs on its own: if one of them trips, the rest still goes on and the game never stands still
let hsRan=0;
function frame(now){hsRan++;const part=HS3.attempt;if(window.HS_DEV_BUILD){money=Infinity;wallet=Infinity}const el=now-last,paused=hsPaused(),real=Math.min(.03,el/1000),dt=paused?0:real;last=now;
 if(paused){spotGrace+=el;lastShot+=el/1000;window.__bh=(window.__bh||0)+el;for(const f of feed)f[1]+=el}
 if(!(match&&me.dead&&phase=='live'))fastFwd=false;
 if(started&&!paused&&(ws||active())){
  part('you',()=>{cool-=dt;if(reload>0){reload-=dt;if(reload<=0)hsReloadDone()}
   if(me.dead){me.dead-=dt;if(me.dead<=0)spawn()}else if(phase!='freeze'){if(!acting())move(dt);if(mouse||window.hsBurst&&hsBurst())shoot()}
   me.yaw+=((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))*2.5*dt;me.pit+=((keys.ArrowUp?1:0)-(keys.ArrowDown?1:0))*1.5*dt});
  const simSteps=fastFwd&&!onlinePlay?4:1;
  for(let s=0;s<simSteps;s++){part('bots',()=>{if(window.hsNetClient&&hsNetClient())clientStep(dt);else botThink(dt)});part('grenades',()=>nadeStep(dt),()=>{flying.length=0})}}
 if(window.hsNetTick)part('net',()=>hsNetTick(dt));
 const sniperScope=inScope();$('adsDot').style.display='none';
 adsLerp+=((scope&&!SCOPED(me.w)&&me.w?1:0)-adsLerp)*Math.min(1,dt*14);
 part('steps',()=>{drawBodies(dt);const speed=Math.hypot(me.vx,me.vz);
  if(started&&me.ground&&speed>3.4&&!walkKey&&me.crouch<.5&&!me.dead&&(step-=dt)<0){step=.32;footStep(me.crouch,speed)}});
 kick=Math.max(0,kick-dt*8);flash-=dt;hurt=Math.max(0,hurt-dt);if(inspectWeapon!==me.w)inspectT=0;if(inspectT>0)inspectT=Math.max(0,inspectT-dt);
 part('gun',()=>hsStep(dt));part('picture',()=>hsRender(real,now,match&&me.dead&&hsSpec(),sniperScope&&!me.dead));
 part('screen',()=>{const X=$('x');
  X.style.display=me.dead||sniperScope?'none':'block';
  $('x').style.visibility=adsLerp>.35?'hidden':'';
  X.style.setProperty('--g',hsCross().toFixed(1)+'px');
  $('hurt').style.opacity=hurt;$('scope').style.display=sniperScope&&!me.dead?'block':'none'});
 part('feedback',()=>feedback(dt));
 part('shop',()=>{$('buy').style.display=buying?'block':'none';document.body.dataset.buying=buying?'1':'0';
  if(window.v12){if(buying)buyRender();else buyCol=-1}});
 if(started)part('radar',()=>radarFrame(now));
 part('numbers',()=>{if(match)matchHud();else $('score').textContent=[{...me,name:name+' (you)'},...Object.values(others)].sort((a,b)=>b.k-a.k).map(p=>`${p.name}  ${p.k} / ${p.d}`).join('\n')});
 part('feed',()=>{feed=feed.filter(f=>f[1]>now).slice(-5);if(window.hsFeed&&started)hsFeed(feed);else $('feed').textContent=feed.map(f=>f[0]).join('\n')})}
// asks for the next picture first, so nothing that goes wrong in this one can stop the game. if something that wraps the frame trips before the frame itself had its turn, it gets it here
const hsBase=frame;function hsRun(now){requestAnimationFrame(hsRun);const n=hsRan;HS3.attempt('frame',()=>frame(now));if(hsRan==n)HS3.attempt('frame',()=>hsBase(now))}
