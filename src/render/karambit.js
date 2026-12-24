// The karambit's own moves, like CS2: held in reverse with the index finger through the ring, spun round that finger when it comes out and when it is looked at.
// Everything is written down from the ring's middle, in camera space (x right, y up, z towards you): where the ring is, which way the blade points, which way its tip curves, which way the forearm goes.
import * as T from'three';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},TAU=Math.PI*2,m4=new T.Matrix4();
export const RING=[0,-.003,.0925];// middle of the ring in the model
const turn=(bl,cu)=>{const z=V(...bl).normalize().negate(),y=V(...cu).negate();y.addScaledVector(z,-y.dot(z)).normalize();return new T.Quaternion().setFromRotationMatrix(m4.makeBasis(y.clone().cross(z),y,z))};
// a pose: ring, blade, curve, forearm, then {o: hand open, s: turns round the finger, l: left hand up}
const P=(p,bl,cu,e,x={})=>({p,q:turn(bl,cu),e,o:x.o||0,s:x.s||0,l:x.l??1});
const IDLE=[[.028,-.092,-.365],[.95,-.2,-.02],[-.33,.52,-.79],[.62,-.52,.58]],SPIN=[[.8,.5,.16],[-.52,.82,-.24],[.42,-.78,.42]],HOLD=[[-.3,-.95,.08],[-.95,.3,.05],[.44,-.78,.4]];
const idle=x=>P(...IDLE,x),spin=(p,x)=>P(p,...SPIN,x),hold=(p,x)=>P(p,...HOLD,x);
const CLIP={
 // up from the pocket, once and a bit round the finger, caught, down into the hold
 draw:[[0,spin([.21,-.34,-.34],{o:1,s:1.3,l:0})],[.12,spin([.14,-.045,-.4],{o:1,s:1.12,l:0})],[.23,spin([.105,-.005,-.42],{o:1,s:.74,l:0})],[.35,spin([.1,-.012,-.42],{o:1,s:.3,l:0})],[.45,spin([.09,-.035,-.41],{o:.45,s:.03,l:.15})],[.53,P([.07,-.066,-.392],[.9,.16,.28],[-.32,.72,-.6],[.44,-.68,.55],{l:.45})],[.68,P([.024,-.102,-.362],[.94,-.26,-.02],[-.31,.47,-.83],[.62,-.52,.58],{l:.96})],[.86,idle()]],
 // backhand: across to the left, whipped out to the right
 cutA:[[0,idle()],[.065,P([-.125,-.125,-.33],[.3,.12,-.95],[-.35,.9,0],[.62,-.55,.45],{l:.5})],[.13,P([.09,-.03,-.41],[-.74,.42,-.42],[.05,.85,-.5],[.0,-.9,.42],{l:0})],[.2,P([.4,.0,-.36],[-.82,.36,.1],[.1,.75,-.62],[.2,-.9,.4],{l:0})],[.31,P([.24,-.25,-.32],[.75,-.2,-.5],[-.1,.6,-.75],[.42,-.7,.5],{l:.45})],[.42,P([.075,-.128,-.345],[.94,-.24,.15],[-.05,.5,-.86],[.45,-.6,.62],{l:.92})],[.54,idle()]],
 // forehand: from the right, dragged through to the left
 cutB:[[0,idle()],[.065,P([.24,-.02,-.35],[.62,.5,.52],[-.3,.62,-.7],[.45,-.72,.45],{l:.7})],[.13,P([-.07,-.055,-.41],[.62,.62,-.1],[-.45,.55,-.7],[.74,-.4,.5],{l:.2})],[.2,P([-.4,-.12,-.35],[.7,.5,.1],[-.45,.5,-.72],[.8,-.35,.45],{l:0})],[.31,P([-.1,-.29,-.32],[.88,.1,.2],[-.2,.5,-.82],[.6,-.55,.55],{l:.4})],[.42,P([-.005,-.14,-.345],[.93,-.14,.25],[-.08,.5,-.86],[.5,-.57,.62],{l:.9})],[.54,idle()]],
 // the heavy one: dips, then rips straight up
 rip:[[0,idle()],[.09,P([.055,-.165,-.335],[.55,-.75,.35],[-.45,.25,-.85],[.42,-.7,.55],{l:.6})],[.19,P([.05,.075,-.41],[-.45,-.86,.1],[-.8,.5,-.3],[.3,-.88,.36],{l:0})],[.28,P([.13,.3,-.39],[-.5,-.8,.15],[-.8,.5,-.2],[.2,-.95,.25],{l:0})],[.46,P([.14,.29,-.385],[-.45,-.84,.15],[-.82,.45,-.2],[.2,-.95,.25],{l:0})],[.66,P([.085,.045,-.37],[-.1,-.96,.2],[-.75,.1,-.6],[.34,-.82,.45],{l:.5})],[.82,P([.038,-.102,-.352],[.8,-.52,.3],[-.2,.35,-.9],[.45,-.6,.65],{l:.95})],[1,idle()]],
 // looking at it: a spin on the way up, the palm turned to you with the blade hanging out below, then a spin back into the hold
 look:[[0,idle({s:-1})],[.14,P([.06,-.16,-.36],[.9,.1,.3],[-.3,.7,-.6],[.44,-.68,.55],{o:.5,s:-1,l:.6})],[.28,spin([.085,-.02,-.4],{o:1,s:-.72,l:0})],[.44,spin([.095,.0,-.4],{o:1,s:-.24,l:0})],[.56,spin([.1,-.0,-.39],{o:.5,s:-.02,l:0})],[.74,P([.105,.03,-.355],[.15,-.8,.3],[-.95,-.1,-.2],[.44,-.78,.42],{l:0})],[.92,hold([.105,.035,-.335],{l:0})],[1.5,P([.095,.038,-.33],[-.42,-.9,-.02],[-.86,.42,-.24],[.46,-.76,.42],{l:0})],[2.05,P([.1,.036,-.33],[-.24,-.95,.2],[-.93,.22,.3],[.42,-.78,.4],{l:0})],[2.4,hold([.105,.032,-.335],{l:0})],[2.56,spin([.105,-.0,-.38],{o:.8,s:-.04,l:0})],[2.72,spin([.1,-.005,-.4],{o:1,s:-.45,l:0})],[2.88,spin([.085,-.04,-.39],{o:.5,s:-.97,l:.3})],[3.0,P([.046,-.082,-.36],[.93,-.1,.26],[-.12,.6,-.78],[.46,-.6,.62],{s:-1,l:.8})],[3.2,idle({s:-1})]]};
// one smooth line through the keys, without swinging past a key where the move holds still
const lane=(t,y)=>{const n=t.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((y[i+1]-y[i])/(t[i+1]-t[i]));for(let i=0;i<n;i++){if(!i||i==n-1){m.push(0);continue}const a=d[i-1],b=d[i];m.push(a*b<=0?0:2*a*b/(a+b))}return x=>{if(x<=t[0])return y[0];if(x>=t[n-1])return y[n-1];let i=0;while(x>t[i+1])i++;const h=t[i+1]-t[i],u=(x-t[i])/h,u2=u*u,u3=u2*u;return y[i]*(2*u3-3*u2+1)+h*m[i]*(u3-2*u2+u)+y[i+1]*(3*u2-2*u3)+h*m[i+1]*(u3-u2)}};
const track=k=>{for(let i=1;i<k.length;i++)if(k[i][1].q.dot(k[i-1][1].q)<0){const q=k[i][1].q;q.set(-q.x,-q.y,-q.z,-q.w)}const t=k.map(a=>a[0]),row=a=>[...a.p,a.q.x,a.q.y,a.q.z,a.q.w,...a.e,a.o,a.s,a.l],R=k.map(a=>row(a[1]));return{end:t[t.length-1],L:R[0].map((_,i)=>lane(t,R.map(r=>r[i])))}};
let TR=null;const read=(n,t)=>{const a=TR[n].L.map(f=>f(t));return{p:V(a[0],a[1],a[2]),q:new T.Quaternion(a[3],a[4],a[5],a[6]).normalize(),e:V(a[7],a[8],a[9]),o:a[10],s:a[11],l:a[12]}};
const st={k:'',now:null,from:null,t:0,w:.1};
// which move is going on and how far it is -> the pose for this picture. a new move takes over from wherever the hand is
export function karambit(v,dt){if(!TR){TR={};for(const n in CLIP)TR[n]=track(CLIP[n])}
 const sw=v.swing<8?v.swing*(v.heavy?.75:.42):9,dn=v.drawn??9,cut=v.heavy?'rip':v.alt?'cutA':'cutB';let k='idle',t=0;
 if(sw<TR[cut].end){k=cut+(v.alt?1:0);t=sw}else if(v.inspect>0&&v.inspect<1){k='look';t=v.inspect*3.2}else if(dn<TR.draw.end){k='draw';t=dn}
 const n=k=='idle'?'draw':k.replace(/\d$/,''),a=read(n,k=='idle'?9:t);
 if(k!==st.k||t<st.lt-.05){st.from=k=='draw'||!st.now?null:st.now;st.t=0;st.w=k=='idle'?.16:/^(cut|rip)/.test(k)?.05:.12;st.k=k}st.lt=t;st.t+=dt;
 if(st.from&&st.t<st.w){const u=sm(st.t/st.w),f=st.from;a.p.lerpVectors(f.p,a.p.clone(),u);a.q.copy(f.q.clone().slerp(a.q,u));a.e.lerpVectors(f.e,a.e.clone(),u);a.o=f.o+(a.o-f.o)*u;a.l=f.l+(a.l-f.l)*u;let ds=f.s-a.s;ds-=Math.round(ds);a.s+=ds*(1-u)}else st.from=null;
 st.now=a;return{...a,p:a.p.clone(),q:a.q.clone(),e:a.e.clone(),a:a.s*TAU}}
export const moving=()=>st.k;
// other people and the lobby: the fist in front of the chest, the blade out below it with its tip forward
export const FAR=turn([.3,-.9,.05],[.05,-.1,-1]);
