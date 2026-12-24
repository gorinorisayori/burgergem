// First-person hand poses. Hand space: fingers point to -z, the palm faces -y, the thumb sits on the +x side of a left hand and the -x side of a right hand.
// Where each character holds each gun comes from tools/grips.mjs (grips.json); the poses below are for hands on the move: bolt, charging handle, loose rounds, grenades.
import * as T from'three';import DATA from'./grips.json';import HD from'./handles.json';import {FREE as RAW,HANDS} from'./poses.mjs';import {SEQ} from'./reloads.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),mx=new T.Matrix4(),mixA=(a,b,k)=>a&&b?a.map((v,i)=>v+(b[i]-v)*k):null;
// which way the palm faces (n) and the fingers point (f)
export function basis(n,f){n=n.clone().normalize();const y=n.clone().negate(),z=f.clone().addScaledVector(n,-f.dot(n)).normalize().negate(),x=V().crossVectors(y,z);return new T.Quaternion().setFromRotationMatrix(mx.makeBasis(x,y,z))}
const G=(n,f,c,th,i=c)=>({q:basis(V(...n).normalize(),V(...f)),F:[i,c,c,c],th});
const FREE=Object.fromEntries(Object.entries(RAW).map(([k,[n,f,c,th,i]])=>[k,G(n,f,c,th,i)]));
// a pose for a hand of this size, with the wrist given from the point the palm touches
export const free=(k,P)=>{const c=P.free||(P.free={});if(!c[k]){const g=FREE[k];c[k]={...g,o:V(0,.02,P.pb.LeftHandMiddle1.distanceTo(P.pb.LeftHand)*.55).applyQuaternion(g.q)}}return c[k]};
export const grips=(kind,file)=>{const r=DATA[kind]&&DATA[kind][file];if(r&&!r.ok){for(const k of['R','L','M','S','T'])if(r[k]){r[k].o=V(...r[k].w);r[k].q=new T.Quaternion(...r[k].q);r[k].e=r[k].e?V(...r[k].e):null}r.ok=1}return r||{}};
// how this character takes this gun's own handle, from tools/handles.mjs: wrist from the point that is grabbed, turn, fingers, and which way the forearm goes
export const handleK=file=>HD[file]&&HD[file].K||null;
export const handle=(kind,file)=>{const h=HD[file],r=h&&h[kind];if(!r)return null;if(!r.ok){r.o=V(...r.o);r.q=new T.Quaternion(...r.q);r.e=V(...r.e);r.turn=h.turn||0;r.s=h.s;r.ok=1}return r};
// single moments of a move, each fitted to the gun as it is right then: [gun][move][hand][line] -> pose
{const K=HD.moments||{};for(const n in K)for(const m in K[n])for(const h in K[n][m])for(const i in K[n][m][h]){const k=SEQ[n]&&SEQ[n][m]&&SEQ[n][m][h]&&SEQ[n][m][h][i];if(k&&Array.isArray(k[1]))k.fit=K[n][m][h][i]}}
export const moment=(k,kind)=>{const r=k.fit&&k.fit[HANDS[kind]];if(!r)return null;if(!r.ok){r.o=V(...r.o);r.q=new T.Quaternion(...r.q);r.e=V(...r.e);r.ok=1}return r};
// a hand never moves through a gun: between two places it swings round the outside, the left hand by the left, the right hand by the right.
// a and b are wrists in gun space, cy the height of the gun's middle
export const travel=(a,b,u,left,cy)=>{const k=left?-1:1,ax=a.x*k,ay=a.y-cy,bx=b.x*k,by=b.y-cy,ta=Math.atan2(ay,ax),tb=Math.atan2(by,bx),t=ta+(tb-ta)*u,ra=Math.hypot(ax,ay),rb=Math.hypot(bx,by),x=ax+(bx-ax)*u,y=ay+(by-ay)*u,r=Math.max(Math.hypot(x,y),Math.min(ra+(rb-ra)*u,.14))+.022*Math.sin(Math.PI*u)*Math.min(1,Math.abs(tb-ta)/1.6),near=Math.min(1,Math.abs(tb-ta)/.5);
 return V((x+(Math.cos(t)*r-x)*near)*k,y+(Math.sin(t)*r-y)*near+cy,a.z+(b.z-a.z)*u)};
export const blend=(a,b,k)=>k<=0?a:k>=1?b:{o:a.o.clone().lerp(b.o,k),q:a.q.clone().slerp(b.q,k),F:a.F.map((f,i)=>mixA(f,b.F[i],k)),th:mixA(a.th,b.th,k)};
// fingers loosened by k
export const open=(g,k)=>k<.01?g:{...g,F:g.F.map(f=>f&&f.map(v=>v*(1-k)))};
