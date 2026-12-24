// Grenades in real sizes (metres, y up, the middle of the body at 0): turned bodies, fuze heads, spoons, rings.
import * as T from 'three';import {flameMat,flameGeo} from './fx.js';
const mat=(c,r=.6,m=0,o={})=>new T.MeshStandardMaterial({color:new T.Color(...c),roughness:r,metalness:m,...o});
let M=null;const mats=()=>M||(M={olive:mat([.085,.105,.045],.58,.15),olive2:mat([.06,.075,.035],.65,.1),zinc:mat([.42,.43,.44],.38,.85),steel:mat([.2,.205,.21],.45,.85),dark:mat([.018,.018,.02],.6,.3),yellow:mat([.72,.5,.05],.6),grey:mat([.2,.215,.21],.55,.35),lgrey:mat([.36,.37,.36],.5,.45),green:mat([.05,.2,.075],.6),red:mat([.42,.035,.025],.55),white:mat([.62,.62,.58],.7),brass:mat([.5,.34,.1],.35,.9),
 glass:mat([.16,.062,.012],.08,0,{transparent:true,opacity:.62,envMapIntensity:1.6}),fuel:mat([.3,.12,.015],.2,0,{transparent:true,opacity:.8}),rag:mat([.5,.44,.34],.95),paper:mat([.55,.48,.36],.9),tape:mat([.06,.06,.055],.7),flame:flameMat()});
const lathe=(p,s=30)=>new T.LatheGeometry(p.map(([r,y])=>new T.Vector2(Math.max(1e-4,r),y)),s),cyl=(a,b,h,s=20)=>new T.CylinderGeometry(a,b,h,s),box=(x,y,z)=>new T.BoxGeometry(x,y,z),tor=(r,t,a=Math.PI*2)=>new T.TorusGeometry(r,t,6,26,a);
const put=(o,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);q.castShadow=true;o.add(q);return q};
// the head every one of them has: collar, striker body, the spoon that follows the side of the body down, the pin with its ring
// bare: already thrown, so the spoon has sprung off and the pin is gone
function fuze(o,y,path,k=1,bare){const m=mats();put(o,lathe([[0,y+.026],[.0085,y+.0255],[.0105,y+.022],[.0105,y+.012],[.0135,y+.011],[.0135,y+.002],[.016,y+.001],[.016,y-.004],[.012,y-.006]].map(([r,v])=>[r*k,v]),20),m.zinc);
 put(o,box(.013*k,.007,.02*k),m.steel,.004*k,y+.0245,0);if(bare)return;// the hinge
 for(let i=0;i<path.length-1;i++){const[a,b]=path[i],[c,d]=path[i+1],l=Math.hypot(c-a,d-b);put(o,box(.0016,l+.0012,.0125*k*(i>path.length-3?.82:1)),m.steel,(a+c)/2,(b+d)/2,0,0,0,-Math.atan2(c-a,d-b))}
 for(const q of[put(o,cyl(.0013,.0013,.028*k,8),m.brass,0,y+.0165,0,Math.PI/2),put(o,tor(.0115,.0011),m.steel,-.002,y+.0065,.0185*k,.35,.5,0),put(o,cyl(.0022,.0022,.006,8),m.zinc,0,y+.0165,.015*k,Math.PI/2)])q.userData.pin=1;o.userData.ring=[-.002,y+.0065,.0185*k]}
// the ring with its pin, once it is out
export const pinRing=()=>{const o=new T.Group(),m=mats();put(o,tor(.0115,.0011),m.steel,0,0,0,.35,.5,0);put(o,cyl(.0013,.0013,.028,8),m.brass,.002,.01,-.006,Math.PI/2);return o};
// a petrol lighter, lid open, with its flame
export const lighter=()=>{const o=new T.Group(),m=mats();put(o,box(.0125,.036,.0235),m.steel,0,-.02,0);put(o,box(.0128,.0012,.0238),m.dark,0,-.0025,0);put(o,box(.0085,.013,.0125),m.zinc,0,.0045,0);put(o,cyl(.0032,.0032,.0055,12),m.dark,0,.0095,-.0075,0,0,Math.PI/2);put(o,box(.0125,.017,.0235),m.steel,0,.0045,.0205,1.95,0,0);
 const f=put(o,flameGeo(.017,.036),m.flame,0,.0105,0);f.castShadow=f.receiveShadow=false;f.renderOrder=6;f.userData.fire=1;return o};
export const NADE={
 he(bare){const o=new T.Group(),m=mats(),R=.0325,p=[];for(let i=0;i<=18;i++){const a=-Math.PI/2+i/18*Math.PI*.93;p.push([Math.cos(a)*R,Math.sin(a)*R*.98])}p.push([.0125,.034],[.0125,.037]);put(o,lathe(p,34),m.olive);put(o,tor(R-.0002,.0011),m.olive2,0,0,0,Math.PI/2);put(o,lathe([[R*.86+.0006,.0165],[R*.8+.0006,.0195],[R*.79+.0006,.0198]],34),m.yellow);
  fuze(o,.0405,[[.006,.069],[.018,.0675],[.0275,.056],[.033,.041],[.0365,.022],[.0372,.002],[.0385,-.012]],1,bare);return o},
 fl(bare){const o=new T.Group(),m=mats(),h=.047;put(o,cyl(.0168,.0168,h*2,18),m.dark);for(const s of[-1,1]){put(o,cyl(.0222,.0222,.0135,6),m.lgrey,0,s*h);put(o,cyl(.0195,.0222,.0035,6),m.lgrey,0,s*(h+.0085),0,s<0?Math.PI:0)}
  for(let i=0;i<6;i++){const a=(i+.5)*Math.PI/3;put(o,box(.0032,h*2,.0105),m.grey,Math.cos(a)*.0183,0,Math.sin(a)*.0183,0,-a);for(const y of[-.022,0,.022])put(o,box(.0034,.006,.0225),m.grey,Math.cos(a+Math.PI/6)*.0177,y+.011,Math.sin(a+Math.PI/6)*.0177,0,-a-Math.PI/6)}
  put(o,lathe([[.0226,-.0525],[.0226,-.0565]],6),m.green);fuze(o,.0625,[[.006,.091],[.016,.0895],[.0225,.077],[.0255,.055],[.0262,.02],[.0275,-.008]],.92,bare);return o},
 sm(bare){const o=new T.Group(),m=mats(),R=.0305;put(o,lathe([[0,-.0585],[R-.002,-.0585],[R,-.057],[R,-.0545],[R-.0012,-.0535],[R-.0012,.044],[R,.045],[R,.0485],[R-.0015,.0505],[.02,.0555],[.0145,.0565],[.0145,.059]],34),m.grey);put(o,lathe([[R-.0006,-.018],[R-.0006,.0055]],34),m.green);put(o,lathe([[R-.0005,.0105],[R-.0005,.0135]],34),m.white);for(let i=0;i<4;i++){const a=i*Math.PI/2+.5;put(o,cyl(.003,.003,.0012,10),m.dark,Math.cos(a)*.0235,.0537,Math.sin(a)*.0235,0,0,-.4*Math.cos(a))}
  fuze(o,.0625,[[.006,.091],[.02,.0895],[.0315,.077],[.034,.055],[.0345,.02],[.036,-.012]],1,bare);return o},
 de(bare){const o=new T.Group(),m=mats();put(o,lathe([[0,-.05],[.0235,-.05],[.0255,-.048],[.0255,-.04],[.0238,-.0385],[.0238,-.012],[.0252,-.011],[.0252,.012],[.0238,.013],[.0238,.034],[.0225,.0385],[.0135,.0425],[.0135,.046]],30),m.olive2);put(o,lathe([[.0256,-.0085],[.0256,.0095]],30),m.lgrey);
  for(let j=0;j<2;j++)for(let i=0;i<10;i++){const a=i*Math.PI/5+j*.314;put(o,cyl(.0024,.0024,.0014,8),m.dark,Math.cos(a)*.0239,.021+j*.0085,Math.sin(a)*.0239,0,-a,Math.PI/2)}put(o,lathe([[.0242,-.031],[.0242,-.0275]],30),m.yellow);
  fuze(o,.0495,[[.006,.078],[.017,.0765],[.0255,.064],[.028,.045],[.0285,.012],[.03,-.012]],1,bare);return o},
 // the T side's bottle: fuel swilling in brown glass, a rag stuffed in the neck and burning
 mo(){const o=new T.Group(),m=mats();put(o,lathe([[0,-.084],[.026,-.084],[.029,-.081],[.0295,-.076],[.0295,.026],[.0285,.036],[.021,.053],[.0142,.064],[.0125,.075],[.0122,.099],[.0138,.1],[.0138,.106],[.012,.1065]],32),m.glass);put(o,lathe([[0,-.0815],[.0265,-.081],[.0272,-.076],[.0272,.018],[0,.0185]],26),m.fuel);put(o,lathe([[.0298,-.044],[.0298,.006]],32),m.paper);put(o,lathe([[.03,-.031],[.03,-.0265]],32),m.red);put(o,lathe([[.0136,.079],[.0142,.081],[.0142,.092],[.0136,.094]],24),m.tape);
  put(o,lathe([[.0105,.07],[.0108,.108],[.0135,.114],[.0125,.124],[.0088,.131],[0,.133]],9),m.rag);const s=put(o,box(.017,.042,.0022),m.rag,.0125,.094,.008,.1,.5,-.16);s.scale.y=1;
  const f=put(o,flameGeo(.085,.125),m.flame,0,.116,0);f.castShadow=f.receiveShadow=false;f.renderOrder=6;f.userData.fire=1;o.userData.ring=[-.004,.131,.004];return o},
 // the CT side's incendiary can
 in(bare){const o=new T.Group(),m=mats(),R=.0305;put(o,lathe([[0,-.0585],[R-.002,-.0585],[R,-.057],[R,-.0545],[R-.0012,-.0535],[R-.0012,.044],[R,.045],[R,.0485],[R-.0015,.0505],[.02,.0555],[.0145,.0565],[.0145,.059]],34),m.lgrey);put(o,lathe([[R-.0006,-.012],[R-.0006,.012]],34),m.red);put(o,lathe([[R-.0005,.0185],[R-.0005,.0215]],34),m.red);
  fuze(o,.0625,[[.006,.091],[.02,.0895],[.0315,.077],[.034,.055],[.0345,.02],[.036,-.012]],1,bare);return o}};
