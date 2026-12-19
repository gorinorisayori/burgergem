// Mixamo-skeleton character posed by code: feet and hands are placed with two-bone IK, everything else is aimed.
// Rig space: +y up, +z forward, +x = the character's left.
import * as T from'three';import {clone} from'three/examples/jsm/utils/SkeletonUtils.js';import {dynMat,lit} from'./mats.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion();
const PARENT={Spine:'Hips',Spine1:'Spine',Spine2:'Spine1',Neck:'Spine2',Head:'Neck'};for(const s of['Left','Right']){PARENT[s+'Shoulder']='Spine2';PARENT[s+'Arm']=s+'Shoulder';PARENT[s+'ForeArm']=s+'Arm';PARENT[s+'Hand']=s+'ForeArm';PARENT[s+'UpLeg']='Hips';PARENT[s+'Leg']=s+'UpLeg';PARENT[s+'Foot']=s+'Leg';PARENT[s+'ToeBase']=s+'Foot';for(const f of['Thumb','Index','Middle','Ring','Pinky'])for(const n of[1,2,3])PARENT[s+'Hand'+f+n]=n==1?s+'Hand':s+'Hand'+f+(n-1)}
const ORDER=Object.keys(PARENT).sort((a,b)=>depth(a)-depth(b));function depth(b){let n=0;while(PARENT[b]){b=PARENT[b];n++}return n}
const mB=new T.Matrix4(),vx=V(),vy=V(),vz=V();
function frame(dir,pole,out){vy.copy(dir).normalize();vx.crossVectors(vy,pole);if(vx.lengthSq()<1e-8)vx.set(1,0,0).cross(vy);vx.normalize();vz.crossVectors(vx,vy);return out.setFromRotationMatrix(mB.makeBasis(vx,vy,vz))}
const BIND={Hips:['Spine',0,0,1],Spine:['Spine1',0,0,1],Spine1:['Spine2',0,0,1],Spine2:['Neck',0,0,1],Neck:['Head',0,0,1],Head:['',0,0,1],LeftShoulder:['LeftArm',0,1,0],RightShoulder:['RightArm',0,1,0],LeftArm:['LeftForeArm',0,0,-1],LeftForeArm:['LeftHand',0,0,-1],RightArm:['RightForeArm',0,0,-1],RightForeArm:['RightHand',0,0,-1],LeftHand:['LeftHandMiddle1',0,1,0],RightHand:['RightHandMiddle1',0,1,0],LeftUpLeg:['LeftLeg',0,0,1],LeftLeg:['LeftFoot',0,0,1],RightUpLeg:['RightLeg',0,0,1],RightLeg:['RightFoot',0,0,1],LeftFoot:['LeftToeBase',0,1,0],RightFoot:['RightToeBase',0,1,0]};
export class Proto{constructor(gltf,height){this.scene=gltf.scene;this.scene.updateMatrixWorld(true);const b={};let mesh;this.scene.traverse(o=>{if(o.isSkinnedMesh)mesh=o;const m=/^mixamorig:?([A-Za-z0-9]+?)(?:_\d+)?$/.exec(o.name);if(m)b[m[1]]=o});this.bones=b;this.mesh=mesh;
  // real size from skinned vertices
  mesh.skeleton.update();const P=mesh.geometry.attributes.position,v=V();let lo=1e9,hi=-1e9;for(let i=0;i<P.count;i+=3){v.fromBufferAttribute(P,i);mesh.applyBoneTransform(i,v);v.applyMatrix4(mesh.matrixWorld);lo=Math.min(lo,v.y);hi=Math.max(hi,v.y)}
  const k=this.k=height/(hi-lo);this.lo=lo;this.qb={};this.pb={};for(const n in b){this.qb[n]=b[n].getWorldQuaternion(Q());this.pb[n]=b[n].getWorldPosition(V());this.pb[n].y-=lo;this.pb[n].multiplyScalar(k)}
  const cx=this.pb.Hips.x,cz=this.pb.Hips.z;for(const n in b){this.pb[n].x-=cx;this.pb[n].z-=cz}this.off=V(-cx,0,-cz);
  this.f0={};for(const n in BIND){const[c,x,y,z]=BIND[n];const d=c&&this.pb[c]?this.pb[c].clone().sub(this.pb[n]):V(0,1,0);this.f0[n]=frame(d,V(x,y,z),Q()).invert()}
  this.ofs={};this.ql={};for(const n of ORDER)if(b[n]&&b[PARENT[n]]){const qi=this.qb[PARENT[n]].clone().invert();this.ofs[n]=this.pb[n].clone().sub(this.pb[PARENT[n]]).applyQuaternion(qi);this.ql[n]=qi.multiply(this.qb[n])}
  this.len=(a,c)=>this.pb[a].distanceTo(this.pb[c]);this.arm=[this.len('LeftArm','LeftForeArm'),this.len('LeftForeArm','LeftHand')];this.leg=[this.len('LeftUpLeg','LeftLeg'),this.len('LeftLeg','LeftFoot')];
  // finger curl axes (bind space) : bend towards the palm, which faces down in the T-pose
  // hand axes (see hands.js) and the thumb's direction in the bind pose
  this.hb={};this.td={};for(const S of['Left','Right'])if(b[S+'HandThumb2']){const d=this.pb[S+'HandMiddle1'].clone().sub(this.pb[S+'Hand']).normalize(),y=V(0,1,0).addScaledVector(d,-d.y).normalize();this.hb[S]=Q().setFromRotationMatrix(mB.makeBasis(d.clone().cross(y),y,d.clone().negate()));this.td[S]=this.pb[S+'HandThumb2'].clone().sub(this.pb[S+'HandThumb1']).normalize()}this.gc=new Map();
  this.curl={};for(const n of ORDER){const S=n.startsWith('Left')?'Left':'Right';if(/Hand(Thumb|Index|Middle|Ring|Pinky)/.test(n)&&b[n]&&this.hb[S])this.curl[n]=(/Thumb/.test(n)?V(-.42,S=='Left'?.9:-.9,0):V(-1,0,0)).normalize().applyQuaternion(this.hb[S]).applyQuaternion(this.qb[n].clone().invert())}
  // arms-only triangles for the first-person view
  const si=mesh.geometry.attributes.skinIndex,sw=mesh.geometry.attributes.skinWeight,names=mesh.skeleton.bones.map(o=>o.name),isArm=names.map(n=>/(Arm|Hand)/.test(n)&&!/Shoulder/.test(n)),ok=new Uint8Array(P.count);for(let i=0;i<P.count;i++){let s=0;for(let c=0;c<4;c++)if(isArm[si.getComponent(i,c)])s+=sw.getComponent(i,c);ok[i]=s>.6?2:s>.1?1:0}
  // every triangle that touches the arm is kept. whatever hangs on another bone follows the nearest part of that arm instead, so a sleeve never stretches back to the body
  const ix=mesh.geometry.index.array,keep=[],sd=new Int8Array(P.count),ak=names.map(n=>isArm[names.indexOf(n)]?(/Left/.test(n)?1:-1):0),main=i=>{let w=0,b=-1;for(let c=0;c<4;c++){const j=si.getComponent(i,c),q=sw.getComponent(i,c);if(ak[j]&&q>w){w=q;b=j}}return b};
  for(let i=0;i<ix.length;i+=3){const t=[ix[i],ix[i+1],ix[i+2]],m=t.find(v=>ok[v]==2);if(m===undefined)continue;keep.push(...t);for(const v of t)sd[v]=ak[main(m)]}
  // the arm bone closest to a point of the bind pose. below the elbow nothing may hang on a leg or the chest, on the whole body either
  const near=(i,L)=>{const S=L>0?'Left':'Right',v=V().fromBufferAttribute(P,i);mesh.applyBoneTransform(i,v);v.applyMatrix4(mesh.matrixWorld);v.y-=lo;v.multiplyScalar(k).add(this.off);let m=9,b=0;for(const[n,e]of[['Arm','ForeArm'],['ForeArm','Hand'],['Hand','HandMiddle1']]){const A=this.pb[S+n],D=this.pb[S+e].clone().sub(A),t=Math.max(0,Math.min(1,v.clone().sub(A).dot(D)/D.lengthSq())),d=A.clone().addScaledVector(D,t).distanceTo(v);if(d<m){m=d;b=names.findIndex(q=>new RegExp(S+n+'(_\\d+)?$').test(q))}}return b};
  for(let i=0;i<P.count;i++)if(sd[i]){const m=near(i,sd[i]);if(/(ForeArm|Hand)/.test(names[m]))for(let c=0;c<4;c++)if(ak[si.getComponent(i,c)]!=sd[i]&&sw.getComponent(i,c)>0)si.setComponent(i,c,m)}
  this.armGeo=mesh.geometry.clone();this.armGeo.setIndex(keep);const ji=this.armGeo.attributes.skinIndex=si.clone();
  for(let i=0;i<P.count;i++)if(sd[i]){const m=ok[i]==2?main(i):near(i,sd[i]);for(let c=0;c<4;c++)if(ak[si.getComponent(i,c)]!=sd[i])ji.setComponent(i,c,m)}
  // bind-pose height of a raw vertex is not rig height, so find the raw range that covers the face
  this.raw=y=>{let best=[1e9,-1e9];const v=V();for(let i=0;i<P.count;i+=2){v.fromBufferAttribute(P,i);const r=v.y;mesh.applyBoneTransform(i,v);v.applyMatrix4(mesh.matrixWorld);const h=(v.y-lo)*k;if(Math.abs(h-y)<.02){best[0]=Math.min(best[0],r);best[1]=Math.max(best[1],r)}}return(best[0]+best[1])/2};
  this.face=[this.raw(height*.845),this.raw(height*.93)]}}
const FN=['Index','Middle','Ring','Pinky'],q1=Q(),q2=Q(),v1=V(),v2=V(),v3=V(),UP=V(0,1,0),FW=V(0,0,1);
export class Rig{
 constructor(proto,{tint=null,tintK=0,arms=false}={}){this.P=proto;this.L={r:0,g:0,b:0,a:1,sun:1};const s=this.scene=clone(proto.scene);this.b={};s.traverse(o=>{if(o.isSkinnedMesh)this.mesh=o;const m=/^mixamorig:?([A-Za-z0-9]+?)(?:_\d+)?$/.exec(o.name);if(m)this.b[m[1]]=o});
  this.mesh.material=dynMat(proto.mesh.material,{tint:tint||[1,1,1],tintK,face:proto.face});if(arms)this.mesh.geometry=proto.armGeo;this.mesh.frustumCulled=false;this.mesh.castShadow=this.mesh.receiveShadow=!arms;lit(this.mesh,this.L);
  this.root=new T.Group();this.inner=new T.Group();this.inner.scale.setScalar(proto.k);this.inner.position.copy(proto.off);this.inner.position.y=-proto.lo*proto.k;this.inner.add(s);this.root.add(this.inner);this.root.updateMatrixWorld(true);
  const hp=this.b.Hips.parent;this.hpQ=hp.getWorldQuaternion(Q()).invert();this.hpM=hp.matrixWorld.clone().invert();this.ls=this.b.LeftArm.position.length()/proto.ofs.LeftArm.length();this.q={};this.p={};for(const n in this.b){this.q[n]=proto.qb[n].clone();this.p[n]=proto.pb[n].clone()}
  s.traverse(o=>{o.matrixAutoUpdate=!!this.b&&Object.values(this.b).includes(o)});this.inner.matrixAutoUpdate=true;this.set={};this.curlA={Left:0,Right:0};this.fing={}}
 tint(c,k){const u=this.mesh.material.userData.u;u.uTint.value.setRGB(...c);u.uTintK.value=k}
 aim(n,dir,pole){frame(dir,pole,this.q[n]).multiply(this.P.f0[n]).multiply(this.P.qb[n]);this.set[n]=1}
 // recompute world rotation/position of n (and only n) from its parent
 fk(n){const p=PARENT[n];if(!this.set[n])this.q[n].copy(this.q[p]).multiply(this.P.ql[n]);this.p[n].copy(this.P.ofs[n]).applyQuaternion(this.q[p]).add(this.p[p])}
 ik(a,b,c,target,pole,[l1,l2]){const A=this.p[a];v1.copy(target).sub(A);const d=Math.min(v1.length(),(l1+l2)*.998)||.01;v1.normalize();const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));v2.copy(pole).addScaledVector(v1,-pole.dot(v1)).normalize();v3.copy(v1).multiplyScalar(x).addScaledVector(v2,h);const back=v2.clone();this.aim(a,v3.clone(),back);v3.negate().addScaledVector(v1,d);this.aim(b,v3.clone(),back)}
 write(){const b=this.b,H=b.Hips;H.position.copy(this.p.Hips).applyMatrix4(this.hpM);H.quaternion.copy(this.hpQ).multiply(this.q.Hips);for(const n of ORDER){const o=b[n];if(!o)continue;if(this.P.curl[n]){const s=n.startsWith('Left')?'Left':'Right',fq=this.fing[s];if(fq&&fq[n]){o.quaternion.copy(fq[n]);continue}const th=/Thumb/.test(n),c=this.curlA[s]*(th?.45:/1$/.test(n)?.85:1.1);o.quaternion.copy(this.P.ql[n]).multiply(q1.setFromAxisAngle(this.P.curl[n],c*(/Index/.test(n)&&s=='Right'?.55:1)));continue}
   o.quaternion.copy(q1.copy(this.q[PARENT[n]]).invert()).multiply(this.q[n])}}
 hands(R,Rd,Rb,L,Ld,Lb){this.ik('RightArm','RightForeArm','RightHand',R,this.poleR,this.P.arm);this.ik('LeftArm','LeftForeArm','LeftHand',L,this.poleL,this.P.arm);this.fk('RightForeArm');this.fk('LeftForeArm');this.fk('RightHand');this.fk('LeftHand');this.aim('RightHand',Rd,Rb);this.aim('LeftHand',Ld,Lb)}
 // finger bends and thumb of one hand -> bone rotations
 fingers(S,g,out={}){const P=this.P;for(let i=0;i<4;i++){const c=g.F[i];if(c)for(let j=1;j<4;j++){const n=S+'Hand'+FN[i]+j;if(P.curl[n])(out[n]||(out[n]=Q())).copy(P.ql[n]).multiply(q1.setFromAxisAngle(P.curl[n],c[j-1]))}}
  const t=g.th,n=S+'HandThumb';if(P.td[S]){v1.set(S=='Left'?t[0]:-t[0],t[1],t[2]).normalize().applyQuaternion(P.hb[S]);q2.setFromUnitVectors(P.td[S],v1);q1.copy(P.qb[n+1]).invert();(out[n+1]||(out[n+1]=Q())).copy(P.ql[n+1]).multiply(q1).multiply(q2).multiply(P.qb[n+1]);for(const j of[2,3])if(P.curl[n+j])(out[n+j]||(out[n+j]=Q())).copy(P.ql[n+j]).multiply(q1.setFromAxisAngle(P.curl[n+j],t[3]*(j==2?1:.9)))}return out}
 grab(S,g){if(!g){this.fing[S]=null;return}let o=this.P.gc.get(g);if(!o)this.P.gc.set(g,o=this.fingers(S,g));this.fing[S]=o}
 // s: {vf,vr speed forward/right, phase, amp, crouch, pitch, air, gun:{pos,two-handed...}, t}
 // s.st: how the side stands with a long gun. 1 = CT: stock in the shoulder, sights at the eye, leaning in. -1 = T: gun held low, feet wide, chest back, head up
 pose(s){this.set={};const c=s.crouch,am=s.amp,still=1-am,ct=s.st>0?1:0,tt=s.st<0?1:0,ph=s.phase,br=Math.sin(s.t*1.7)*.004,spd=Math.min(8,Math.hypot(s.vf,s.vr)),run=Math.max(0,Math.min(1,(spd-2.6)/3.2)),duty=.46-.15*run,S=(.6+spd*.16)*duty,fwd=Math.max(-1,Math.min(1,s.vf/4)),lean=.1+(ct*.1-tt*.1)*(1-c)+c*.28+am*(.03+.1*run)*fwd*(1-c*.6),roll=-Math.max(-1,Math.min(1,s.vr/6))*.09*am,P=this.P;
  const hipY=P.pb.Hips.y*(1-.43*c)-.02-(ct*.03+tt*.05)*still*(1-c)-am*(.035+.025*run)-(s.air?0:am*(.014+.022*run)*Math.cos(2*(ph-Math.PI*duty)));this.p.Hips.set(am*.028*Math.cos(ph-Math.PI*duty)*(1-run*.4),hipY+br,-c*.1);
  const mv=V(-s.vr,0,s.vf),ml=mv.length();if(ml>0)mv.multiplyScalar(1/ml);
  const tw=s.two?-.38:0,hy=Math.max(-.6,Math.min(.6,s.vf>=-.1?-s.vr*.1:s.vr*.1));
  const tilt=(pit,yaw)=>{const u=V(Math.sin(yaw)*Math.sin(pit)+roll,Math.cos(pit),Math.cos(yaw)*Math.sin(pit)),f=V(Math.sin(yaw)*Math.cos(pit),-Math.sin(pit),Math.cos(yaw)*Math.cos(pit));return[u,f]};
  const sw=Math.cos(ph)*am*(s.air?0:1)*fwd;// pelvis turns with the leading leg, the chest turns back against it
  let[u,f]=tilt(lean*.4,hy+tw*.3-sw*.17);this.aim('Hips',u,f);const bend=-s.pitch*.5;[u,f]=tilt(lean*.8+bend*.3,hy*.4+tw*.6-sw*.05);this.fk('Spine');this.aim('Spine',u,f);this.fk('Spine1');[u,f]=tilt(lean+bend*.7,tw*.8+sw*.05);this.aim('Spine1',u,f);this.fk('Spine2');[u,f]=tilt(lean+bend+am*.04,tw+sw*.08);this.aim('Spine2',u,f);
  this.fk('Neck');[u,f]=tilt(lean*.7+bend,tw*.3);this.aim('Neck',u,f);this.fk('Head');[u,f]=tilt(-s.pitch*.85+.02+ct*.1-tt*.06,0);u.x+=s.two?(s.show||tt?.03:ct?.2:.14):0;this.aim('Head',u,f);
  // legs
  for(const sd of[1,-1]){const n=sd>0?'Left':'Right';this.fk(n+'UpLeg');const a=ph+(sd>0?0:Math.PI),u=((a/6.28318531)%1+1)%1,ft=V(sd*(.115+(ct*.02+tt*.05)*still+c*.05-am*run*.045),.085,(sd>0?.1+ct*.15+tt*.17:-.13-ct*.1-tt*.08)*(1-am)+c*(sd>0?.16:-.2)*(1-am*.5));
   // stance: the foot stays planted while the body passes over it. swing: heel kicks up behind, knee drives forward, toes lift for the landing
   let z,h=0,tp=0;if(u<duty){const q=u/duty;z=S*(1-2*q);const e=Math.max(0,(q-.55)/.45);h=.075*e*e;tp=-.75*e*e+.3*Math.max(0,1-q*5)}else{const q=(u-duty)/(1-duty),e=q*q*(3-2*q);z=S*(2*e-1);h=(.1+.27*run*(fwd<0?.5:1))*Math.sin(Math.PI*Math.pow(q,.72))+.075*Math.max(0,1-q*4);tp=-.75*(1-q)-.9*run*Math.sin(Math.PI*Math.min(1,q*1.5))*(fwd<0?.3:1)+.3*q}
   ft.addScaledVector(mv,z*am);ft.y+=h*am*(1-c*.45);if(s.air){ft.y+=.16+(sd>0?.12:0);ft.z+=sd>0?.16:-.18}
   ft.z-=.02;this.ik(n+'UpLeg',n+'Leg',n+'Foot',ft,V(sd*.18+hy*.6,0,1),P.leg);this.fk(n+'Leg');this.fk(n+'Foot');const toe=V(sd*.16+hy*.7,-.42+tp*am-(s.air?.5:0)-(c>.5&&sd<0?.6*c*(1-am*.6):0),1);this.aim(n+'Foot',toe,UP)}
  this.fk('LeftShoulder');this.fk('RightShoulder');
  // the weapon hangs off the right shoulder and follows the aim, hands go to it
  const g=s.gun,gp=s.show?s.show.pit:s.pitch,gy=s.show?s.show.yaw:0,cp=Math.cos(gp),sp=Math.sin(gp),sy=Math.sin(gy),cy_=Math.cos(gy),fw=V(sy*cp,sp,cy_*cp),up=V(-sy*sp,cp,-cy_*sp),rt=V(-cy_,0,sy);this.fk('RightArm');this.fk('LeftArm');
  const sh=this.p.RightArm.clone().lerp(this.p.LeftArm,s.two?.22:.46);const G=this.gun=sh.addScaledVector(fw,g.out-s.kick*.05).addScaledVector(up,g.up-am*.015+Math.sin(ph*2)*am*.012).addScaledVector(rt,0);
  if(s.show){G.copy(this.p.RightArm).add(V(...s.show.at));if((g.pis||g.two)&&g.grip&&g.grip.L)G.add(g.two?V(.08,.07,.09):V(.17,.07,.05))}/* pistols in front of the chest, so both hands get there */const at=(x,y,z)=>G.clone().addScaledVector(rt,x).addScaledVector(up,y).addScaledVector(fw,-z);this.gq=frame(fw,up,Q());
  this.poleR=s.show?V(-1,-.75,.1):V(-.75,-1,-.25);this.poleL=s.show?V(1,-.9,.25):V(.55,-1,-.1);
  const gr=g.grip;if(gr&&gr.R){this.hold(s,g,gr,G,gp,gy);return}this.fing.Left=this.fing.Right=null;let l=at(...g.l);if(s.reload>0){const w=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},q=s.reload,m=w(.04,.18,q)*(1-w(.82,.96,q)),d=w(.2,.32,q)*(1-w(.48,.62,q)),c=w(.64,.72,q)*(1-w(.78,.86,q));l=l.lerp(at(-.02,g.pis?-.12:-.1,g.pis?.07:-.1),m).lerp(at(-.1,-.42,.08),d).lerp(at(-.03,.07,g.pis?-.02:-.08),c)}
  this.hands(at(.005,-.055,.1),fw.clone().addScaledVector(up,-.3),rt.clone(),l,fw.clone().addScaledVector(rt,g.pis?.35:.5).addScaledVector(up,g.pis?-.2:.1),rt.clone().multiplyScalar(g.pis?-.9:-.75).addScaledVector(up,g.pis?.1:-.65));
  this.curlA.Right=1.05;this.curlA.Left=g.pis?1.0:.85;this.write()}
 // both hands on the gun, each where tools/grips.mjs put it
 hold(s,g,gr,G,gp,gy){const w=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},q=s.reload>0?s.reload:0,rh=w(0,.15,q)*(1-w(.82,1,q)),pt=gp+rh*.22,ro=-rh*.45,cp=Math.cos(pt),sp=Math.sin(pt),sy=Math.sin(gy),cy=Math.cos(gy),fw=V(sy*cp,sp,cy*cp),u0=V(-sy*sp,cp,-cy*sp),r0=V(-cy,0,sy),rt=r0.clone().multiplyScalar(Math.cos(ro)).addScaledVector(u0,Math.sin(ro)),up=u0.multiplyScalar(Math.cos(ro)).addScaledVector(r0,-Math.sin(ro));
  const D=v=>V().addScaledVector(rt,v.x).addScaledVector(up,v.y).addScaledVector(fw,-v.z),at=v=>D(v).add(G),dir=k=>D(V(0,0,-1).applyQuaternion(k.q)),back=k=>D(V(0,1,0).applyQuaternion(k.q)),R=gr.R,L=gr.L;
  if(!L){this.grab('Right',R);this.fing.Left=null;this.curlA.Left=.6;this.hands(at(R.o),dir(R),back(R),at(V(...g.l)),fw.clone().addScaledVector(rt,.35).addScaledVector(up,-.2),rt.clone().multiplyScalar(-.9).addScaledVector(up,.1));this.write();return}
  // long handguards: draw the gun in until the left arm can reach
  {const o=this.p.LeftArm,m=(this.P.arm[0]+this.P.arm[1])*.985;for(let i=0;i<12&&at(L.o).distanceTo(o)>m;i++)G.addScaledVector(fw,-.02)}
  let p=L.o.clone(),d=dir(L),b=back(L),use=L;if(q>0){const M=gr.M||L,m=w(.04,.18,q)*(1-w(.82,.96,q)),dn=w(.2,.32,q)*(1-w(.48,.62,q)),c=w(.64,.72,q)*(1-w(.78,.86,q));p.lerp(gr.M?M.o:V(-.06,-.12,-.04),m);p.y-=dn*.3;p.lerp(V(-.07,.1,g.pis?.06:-.02),c);d.lerp(dir(M),m);b.lerp(back(M),m);if(m>.5)use=M}
  this.grab('Right',R);this.grab('Left',use);this.hands(at(R.o),dir(R),back(R),at(p),d,b);this.write()}
 // ragdoll particles are in world space
 rag(p){this.set={};const g=n=>V(p[n].x,p[n].y,p[n].z),pel=g('pelvis'),neck=g('neck'),sx=g('shL').sub(g('shR')),hx=g('hipL').sub(g('hipR')),up=neck.clone().sub(g('chest')),lo=g('chest').sub(pel);
  this.p.Hips.copy(pel);const f1=hx.clone().cross(lo),f2=sx.clone().cross(up);this.aim('Hips',lo,f1);this.fk('Spine');this.aim('Spine',lo.clone().lerp(up,.3),f1.clone().lerp(f2,.3));this.fk('Spine1');this.aim('Spine1',lo.clone().lerp(up,.7),f2);this.fk('Spine2');this.aim('Spine2',up,f2);this.fk('Neck');const hd=g('head').sub(neck);this.aim('Neck',hd,f2);this.fk('Head');this.aim('Head',hd,f2);
  for(const[n,s]of[['Left','L'],['Right','R']]){this.fk(n+'Shoulder');this.fk(n+'Arm');const a=g('sh'+s),b=g('el'+s),c=g('ha'+s),d1=b.clone().sub(a),d2=c.clone().sub(b),pl=b.clone().sub(a.clone().add(c).multiplyScalar(.5)).addScaledVector(f2,-.02);this.aim(n+'Arm',d1,pl);this.fk(n+'ForeArm');this.aim(n+'ForeArm',d2,pl);this.fk(n+'Hand');
   const h=g('hip'+s),k=g('kn'+s),t=g('ft'+s),e1=k.clone().sub(h),e2=t.clone().sub(k),pk=k.clone().sub(h.clone().add(t).multiplyScalar(.5)).addScaledVector(f1,.05);this.fk(n+'UpLeg');this.aim(n+'UpLeg',e1,pk);this.fk(n+'Leg');this.aim(n+'Leg',e2,pk);this.fk(n+'Foot')}
  this.fing.Left=this.fing.Right=null;this.curlA.Left=this.curlA.Right=.5;this.write()}
 // first person: the hand is given (wrist, orientation, fingers) together with a point the elbow hangs towards, all in camera space; the arm is built backwards from it
 arm(S,p,g,el,hide){const L=S=='Left',cv=v=>V(-v.x,v.y,-v.z),h=cv(p),d=cv(V(0,0,-1).applyQuaternion(g.q)),b=cv(V(0,1,0).applyQuaternion(g.q)),[l1,l2]=this.P.arm,e=cv(el).sub(h).normalize();
  // the wrist only bends so far
  const bend=e.dot(d);if(bend>-.5)e.addScaledVector(d,-(bend+.5)*.9).normalize();
  this.p[S+'Hand'].copy(h);this.aim(S+'Hand',d,b);const tw=d.clone().cross(b).multiplyScalar(L?-1:1),elb=h.clone().addScaledVector(e,l2);this.aim(S+'ForeArm',e.clone().negate(),tw);const a=elb.clone().sub(V(L?.24:-.24,-.42,-.12)).normalize();this.aim(S+'Arm',a,tw);this.p[S+'ForeArm'].copy(elb);this.p[S+'Arm'].copy(elb).addScaledVector(a,-l1);if(hide)this.p[S+'Arm'].y-=9;this.fing[S]=this.fingers(S,g,this.fing[S]||{})}
 arms(){this.write();for(const n of['LeftArm','RightArm']){const p=PARENT[n];this.b[n].position.copy(this.p[n]).sub(this.p[p]).applyQuaternion(q2.copy(this.q[p]).invert()).multiplyScalar(this.ls)}}}
