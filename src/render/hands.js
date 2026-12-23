// First-person hand poses. Hand space: fingers point to -z, the palm faces -y, the thumb sits on the +x side of a left hand and the -x side of a right hand.
// Where each character holds each gun comes from tools/grips.mjs (grips.json); the poses below are for hands on the move: bolt, charging handle, loose rounds, grenades.
import * as T from'three';import DATA from'./grips.json';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),mx=new T.Matrix4(),mixA=(a,b,k)=>a&&b?a.map((v,i)=>v+(b[i]-v)*k):null;
// which way the palm faces (n) and the fingers point (f)
export function basis(n,f){const y=n.clone().negate(),z=f.clone().addScaledVector(n,-f.dot(n)).normalize().negate(),x=V().crossVectors(y,z);return new T.Quaternion().setFromRotationMatrix(mx.makeBasis(x,y,z))}
const G=(n,f,c,th,i=c)=>({q:basis(V(...n).normalize(),V(...f)),F:[i,c,c,c],th});
const FREE={
 fore:G([.12,1,0],[.66,-.05,-.75],[.8,.95,.55],[.5,-.68,-.55,.25]),
 mag:G([1,.1,.05],[.05,.35,-.9],[.95,1.1,.6],[.5,-.55,-.65,.3]),
 rack:G([.3,-1,.05],[.75,-.05,-.65],[.85,1.05,.6],[.5,-.5,-.7,.3]),
 bolt:G([-.75,-.6,0],[-.35,.25,-.9],[1.0,1.2,.7],[.4,-.6,-.7,.4]),
 // open palm from the side, flat hand from above, palm from below, thumb and finger
 slap:G([1,-.15,0],[.12,.55,-.8],[.14,.2,.12],[.35,.1,-.9,.1]),
 press:G([.12,-1,-.05],[.72,0,-.69],[.5,.45,.25],[.55,-.1,-.8,.2]),
 up:G([.1,1,0],[.75,.05,-.65],[.35,.35,.2],[.5,.1,-.85,.1]),
 pinch:G([.55,-.7,-.1],[.6,-.1,-.78],[.95,1.0,.6],[.35,-.8,-.5,.45],[.55,.75,.45])};
// a pose for a hand of this size, with the wrist given from the point the palm touches
export const free=(k,P)=>{const c=P.free||(P.free={});if(!c[k]){const g=FREE[k];c[k]={...g,o:V(0,.02,P.pb.LeftHandMiddle1.distanceTo(P.pb.LeftHand)*.55).applyQuaternion(g.q)}}return c[k]};
export const grips=(kind,file)=>{const r=DATA[kind]&&DATA[kind][file];if(r&&!r.ok){for(const k of['R','L','M'])if(r[k]){r[k].o=V(...r[k].w);r[k].q=new T.Quaternion(...r[k].q)}r.ok=1}return r||{}};
export const blend=(a,b,k)=>k<=0?a:k>=1?b:{o:a.o.clone().lerp(b.o,k),q:a.q.clone().slerp(b.q,k),F:a.F.map((f,i)=>mixA(f,b.F[i],k)),th:mixA(a.th,b.th,k)};
// fingers loosened by k
export const open=(g,k)=>k<.01?g:{...g,F:g.F.map(f=>f&&f.map(v=>v*(1-k)))};
