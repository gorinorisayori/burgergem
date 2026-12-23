// Hop Strike renderer. The game hands it a plain snapshot of the world every frame; nothing in here changes gameplay.
import {reduce,ready as lodReady} from'./lod.js';import {free,grips,blend,open,basis} from'./hands.js';
import * as T from'three';import {GLTFLoader} from'three/examples/jsm/loaders/GLTFLoader.js';import {MeshoptDecoder} from'three/examples/jsm/libs/meshopt_decoder.module.js';
import {WorldBuilder,lookOf,SCALE,roughOf} from'./world.js';import {worldMat,dynMat,lit,U} from'./mats.js';import {Proto,Rig} from'./rig.js';import {GUN,FILES,addGun,makeGun,skinKey,iconStart,iconDone} from'./guns.js';import {pose as cratePose} from'./crate.js';import {Fx} from'./fx.js';import {Life} from'./life.js';import {SEQ,key,hand,pull} from'./reloads.js';export {sounds} from'./reloads.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,sm=t=>{t=cl(t);return t*t*(3-2*t)},mixn=(a,b,t)=>a+(b-a)*t;
const TEX=['sand','gravel','paving','plaster','brick','block','concrete','metal','steel','wood','tiles','leaf'];
// uniform colour and how strongly it replaces the camouflage: [CT, T]
// character looks: 0 default, 1 extra, 5-8 the DDLC operators (2-4 were removed and fall back to 0)
const OPS=['sayori','natsuki','yuri','monika'],KINDS=['ct','t','xt','xct',...OPS],kindOf=(sk,ct)=>OPS[sk-5]||(sk==1?(ct?'ct':'xt'):ct?'xct':'t');
const TINT=(sk,ct)=>ct&&kindOf(sk,ct)=='ct'?[[.2,.28,.42],.72]:[[1,1,1],0];
let R,cam,scene,vmScene,vmCam,sun,vmSun,hemi,fx,W=null,mats={},proto={},rigs=new Map(),map=null,sky,env,pm,quality='high',scale=1,post=null,arms={},vmGun=null,vmKey='',vmRoot,flashes=[],props={},gunPool=new Map(),siteG=null,stat={ms:16,n:0,frames:0},thumbs,lastT=0,wctx={r:0,g:0,b:0,a:1,sun:1},started=0;
const loadTex=u=>new Promise((ok,no)=>new T.TextureLoader().load(u,ok,undefined,()=>no(new Error('texture '+u))));
export async function load(base,progress){const jobs=[],gl=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);let done=0;const total=TEX.length*2+FILES.length+3,track=p=>p.then(v=>{progress(++done/total);return v}),v=window.HS_BUILD?'?v='+window.HS_BUILD:'';
 const tx={};for(const n of TEX)for(const s of['','_n'])jobs.push(track(loadTex(`${base}tex/${n}${s}.webp${v}`)).then(t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(!s)t.colorSpace=T.SRGBColorSpace;tx[n+s]=t}));
 jobs.push(track(loadTex(`${base}tex/clouds.webp${v}`)).then(t=>{t.generateMipmaps=false;t.minFilter=T.LinearFilter;props.clouds=t}));
 for(const f of FILES)jobs.push(track(gl.loadAsync(`${base}glb/${f}.glb${v}`)).then(g=>addGun(f,g)));jobs.push(track(gl.loadAsync(`${base}glb/c4.glb${v}`)).then(g=>{props.c4src=g.scene;c4Fit()}).catch(()=>{}));for(const c of KINDS)jobs.push(track(gl.loadAsync(`${base}glb/${c=='ct'||c=='t'?'':'op_'}${c}.glb${v}`)).then(g=>proto[c]=new Proto(g,{ct:1.83,t:1.84,xt:1.84,xct:1.84}[c]||1.74)));
 jobs.push(lodReady);await Promise.all(jobs);for(const c in proto)proto[c].far=reduce(proto[c].mesh.geometry,4200);
 for(const n of TEX)mats[n]=worldMat({map:tx[n],normalMap:tx[n+'_n'],roughness:roughOf(n),metalness:n=='metal'?.25:n=='steel'?.35:0,normalScale:new T.Vector2(1,1),...(n=='leaf'?{side:T.DoubleSide,sway:1}:{})});
 mats.plain=worldMat({roughness:.8});mats.wood2=worldMat({roughness:.9,side:T.DoubleSide});mats.glass=worldMat({roughness:.08,metalness:.6});mats.glow=new T.MeshBasicMaterial({vertexColors:true});mats.glow.color.setScalar(2.4);props.tx=tx}
// The sky is drawn straight to the screen: some small graphics chips (Mali, in Chromebooks and phones) garble a sky that is first painted into an off-screen cube. The clouds are an ordinary picture, see tools/clouds.mjs.
const SKYF=`varying highp vec3 d;uniform vec3 top,hor,haze,sunD,sunC,cc;uniform float cl,nt;float hs(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,45.16)))*4375.85);}uniform sampler2D clouds;
void main(){vec3 v=normalize(d);float y=max(v.y,1e-5);vec3 c=mix(hor,top,pow(y,.55));c=mix(haze,c,smoothstep(0.,.22,v.y));float s=clamp(dot(v,sunD),1e-4,1.);c+=sunC*((s>.95?pow(s,900.)*18.:0.)+(pow(s,24.)*.22+pow(s,5.)*.1)*(1.-nt*.8));
if(nt>0.&&v.y>.02){vec3 g=v*95.,i=floor(g);float h=hs(i);if(h>.984){float r=length(fract(g)-.5);c+=vec3(.75,.85,1.)*smoothstep(.34,.0,r)*(h-.984)*75.*smoothstep(.02,.3,v.y);}c+=smoothstep(.9994,.99965,dot(v,sunD))*vec3(1.6,1.75,2.);}
vec2 q=v.xz/(1.+y)*.48+.5;q.x*=.5;float k=texture2D(clouds,q).r*.75+.25,li=texture2D(clouds,q+vec2(.5,0.)).r*.5+.3;
if(v.y>.015){float m=smoothstep(.62-cl*.28,.95-cl*.22,k);c=mix(c,mix(vec3(.72,.76,.84),vec3(1.12,1.08,1.02),smoothstep(.35,.75,li))*1.05*cc,m*smoothstep(.02,.2,v.y)*.85);}
if(v.y<0.)c=mix(haze,haze*.55,smoothstep(0.,.4,-v.y));gl_FragColor=vec4(clamp(c,0.,32.),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 ACESFilmicToneMapping( vec3 color ) {','vec3 ACESFilmicToneMapping( vec3 color ) {\n\tcolor*=vec3(1.1,1.,.85);');
export function init(canvas,opts={}){R=new T.WebGLRenderer({canvas,antialias:opts.quality=='medium',alpha:true,powerPreference:'high-performance',stencil:false});R.debug.checkShaderErrors=!!window.HS_DEBUG;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.02;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=false;R.autoClear=false;R.info.autoReset=false;R.setClearColor(0,0);
 cam=new T.PerspectiveCamera(74,1,.06,420);cam.rotation.order='YXZ';scene=new T.Scene();vmScene=new T.Scene();vmCam=new T.PerspectiveCamera(60,1,.01,10);
 sun=new T.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.035;scene.add(sun,sun.target);vmSun=new T.DirectionalLight(0xffffff,3);vmScene.add(vmSun,vmSun.target);
 pm=new T.PMREMGenerator(R);fx=new Fx(scene);life=new Life(scene,fx);vmRoot=new T.Group();vmScene.add(vmRoot);
 // warm grade, applied to everything the player sees
 const fm=new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,map:fx.add.mesh.material.uniforms.map.value});props.flash=new T.Mesh(new T.PlaneGeometry(1,1),fm);{const u=props.flash.geometry.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,.5+u.getX(i)*.5,.5+u.getY(i)*.5)}fm.color.setRGB(4,2.6,1.2);props.flash.visible=false;vmScene.add(props.flash);
 buildProps();setQuality(opts.quality||'high')}
export function suggest(){try{const g=document.createElement('canvas').getContext('webgl2'),x=g.getExtension('WEBGL_debug_renderer_info'),n=x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):'';g.getExtension('WEBGL_lose_context')?.loseContext();if(/swiftshader|llvmpipe|basic render|videocore/i.test(n)||navigator.deviceMemory<=2)return'low';return'high'}catch(e){return'medium'}}
const simple={};// Low swaps the map to a much cheaper lighting model
function matFor(m){const b=mats[m];if(quality!='low'||!b.isMeshStandardMaterial)return b;return simple[m]??=worldMat({map:b.map,side:b.side,sway:m=='leaf'?1:0},true)}
// cut the map into blocks so the parts outside the view are never drawn
function chunks(g){const ix=g.index.array,P=g.attributes.position,C=44,out=new Map();if(ix.length<6000)return[g];for(let i=0;i<ix.length;i+=3){const k=Math.floor((P.getX(ix[i])+P.getX(ix[i+1])+P.getX(ix[i+2]))/3/C)+'_'+Math.floor((P.getZ(ix[i])+P.getZ(ix[i+1])+P.getZ(ix[i+2]))/3/C);let a=out.get(k);if(!a)out.set(k,a=[]);a.push(ix[i],ix[i+1],ix[i+2])}
 // tiny leftovers share one mesh
 const rest=[],r=[];const mk=a=>{const q=new T.BufferGeometry();for(const n in g.attributes)q.setAttribute(n,g.attributes[n]);q.setIndex(new T.BufferAttribute(P.count>65535?new Uint32Array(a):new Uint16Array(a),1));const b=new T.Box3(),v=new T.Vector3();for(const i of a)b.expandByPoint(v.fromBufferAttribute(P,i));q.boundingBox=b;q.boundingSphere=b.getBoundingSphere(new T.Sphere());r.push(q)};for(const a of out.values())if(a.length<900)for(const i of a)rest.push(i);else mk(a);if(rest.length)mk(rest);return r}
export function setQuality(q){quality=q;for(const o of props.world||[])if(o.userData.mk)o.material=matFor(o.userData.mk);stat.bad=0;document.body.dataset.gfx=q;for(const m of Object.values(mats))if(m.isMeshStandardMaterial){const u=m.userData;u.nm??=m.normalMap;m.normalMap=q=='low'?null:u.nm}scale=1;stat.lock=0;if(post)for(const k of['rt','a','b'])if(post[k]){post[k].depthTexture?.dispose();post[k].dispose()}post=null;const sh=q!='low';sun.castShadow=sh;sun.shadow.mapSize.setScalar(q=='high'?2048:1536);sun.shadow.radius=q=='high'?2.6:1.7;if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}R.shadowMap.needsUpdate=true;for(const m of Object.values(mats))m.needsUpdate=true}
const std=(c,r=.6,m=0,e)=>new T.MeshStandardMaterial({color:new T.Color(...c),roughness:r,metalness:m,...(e?{emissive:new T.Color(...e)}:{})});
function buildProps(){const g=(parts)=>{const o=new T.Group();for(const[geo,mat,x=0,y=0,z=0,rx=0,rz=0]of parts){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,0,rz);m.castShadow=true;o.add(m)}return o},c=(a,b,h,s=14)=>new T.CylinderGeometry(a,b,h,s),b=(x,y,z)=>new T.BoxGeometry(x,y,z),grn=std([.16,.22,.12],.7,.2),st=std([.5,.52,.54],.35,.8),bl=std([.04,.04,.045],.5,.3),cam2=std([.34,.3,.2],.85);
 props.he=()=>g([[new T.SphereGeometry(.05,16,12),grn],[c(.018,.022,.04),st,0,.055],[b(.012,.075,.022),st,.03,.03]]);props.fl=()=>g([[c(.028,.028,.12),st],[c(.03,.03,.014),bl,0,.05],[c(.03,.03,.014),bl,0,-.05],[b(.01,.08,.018),bl,.034,.02]]);props.sm=()=>g([[c(.032,.032,.13),std([.4,.44,.42],.6,.3)],[c(.034,.034,.03),std([.25,.4,.3],.6),0,-.01],[b(.01,.08,.018),st,.037,.03]]);
 props.mo=()=>g([[c(.038,.038,.13),new T.MeshStandardMaterial({color:0x7a4a12,roughness:.12,metalness:.1,transparent:true,opacity:.85})],[c(.014,.034,.06),std([.35,.2,.06],.15),0,.095],[c(.016,.012,.06),std([.85,.8,.7],.9),0,.14],[new T.SphereGeometry(.035,8,6),new T.MeshBasicMaterial({color:new T.Color(5,2,.4)}),0,.18]]);
 const led=props.led=new T.MeshBasicMaterial({color:0x300000});props.bomb=g([[b(.34,.1,.24),cam2,0,.05],...[-.1,0,.1].map(x=>[c(.035,.035,.22),std([.78,.7,.5],.8),x,.12,0,Math.PI/2]),[b(.36,.02,.03),bl,0,.155,.06],[b(.36,.02,.03),bl,0,.155,-.06],[b(.15,.05,.11),bl,.0,.165],[b(.09,.01,.04),new T.MeshBasicMaterial({color:new T.Color(.5,1.6,.4)}),0,.193,-.02],[new T.SphereGeometry(.011,8,6),led,.055,.195,.035]]);props.bomb.visible=false;scene.add(props.bomb);c4Fit();
 props.med=()=>g([[b(.42,.26,.28),std([.9,.9,.88],.5),0,.2],[b(.43,.05,.29),std([.75,.1,.1],.5),0,.2],[b(.06,.16,.295),std([.8,.08,.08],.5,0,[.3,0,0]),0,.2],[b(.16,.06,.295),std([.8,.08,.08],.5,0,[.3,0,0]),0,.2],[c(.012,.012,.16),bl,0,.36,0,0,Math.PI/2]]);props.rocket=()=>g([[c(.04,.04,.4),grn,0,0,0,Math.PI/2]]);props.pool={}}
// hands out cheap copies of small props, hides the unused ones
// the C4 model (by ByapY, CC-BY 4.0) replaces the boxes of the old bomb; its blinking light sits on top of the model
function c4Fit(){const B=props.bomb,M=props.c4src;if(!B||!M||B.userData.model)return;const m=M.clone(true);m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 B.children.forEach(o=>{if(o.material!==props.led)o.visible=false;else o.position.set(.07,.088,.06)});B.add(m);B.userData.model=m}
function poolUse(kind,n){const p=props.pool[kind]||(props.pool[kind]=[]);while(p.length<n){const o=props[kind]();scene.add(o);p.push(o)}p.forEach((o,i)=>o.visible=i<n);return p}
export{SEQ};let tod=0,life=null;export const setTime=t=>{tod=t|0};export const time=()=>tod;
export function setMap(no,theme,B,half){const key=no+":"+B.length+":"+(theme.look?theme.look.id:'')+':'+tod;if(map===key&&W)return;const t0=performance.now();map=key;for(const o of props.world||[]){scene.remove(o);o.geometry.dispose()}props.world=[];const L=props.L=lookOf(no,theme,tod);
 W=new WorldBuilder(no,theme,B,half,L);W.build();
 // broad colour variation and grime near the ground so big surfaces do not look stamped
 for(const m in W.g){const g=W.g[m];if(m=='glow'||m=='glass')continue;for(let i=0;i<g.p.length/3;i++){const x=g.p[i*3],y=g.p[i*3+1],z=g.p[i*3+2],v=.93+.07*Math.sin(x*.23+Math.sin(z*.17)*2)+.05*Math.sin(z*.31+x*.11+y*.4),gr=g.n[i*3+1]>.5?1:.8+.2*cl((y-W.floor(x+g.n[i*3]*.2,z+g.n[i*3+2]*.2))/1.3);for(let k=0;k<3;k++)g.c[i*3+k]*=v*gr}}
 const geo=W.bake();for(const m in geo)for(const part of chunks(geo[m])){const o=new T.Mesh(part,matFor(m));o.userData.mk=m;o.castShadow=m!='glow'&&m!='glass';o.receiveShadow=m!='glow';o.matrixAutoUpdate=false;scene.add(o);props.world.push(o)}
 const D=V(...L.sun).normalize();props.sunD=D;sun.color.setRGB(...L.sc);sun.intensity=L.si;U.wet.value=L.wet;vmSun.color.copy(sun.color);
 if(!sky){const m=new T.ShaderMaterial({side:T.DoubleSide,depthWrite:false,uniforms:{top:{value:V()},hor:{value:V()},haze:{value:V()},sunD:{value:V()},sunC:{value:V()},cl:{value:0},nt:{value:0},cc:{value:V()},clouds:{value:props.clouds}},vertexShader:'varying highp vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',fragmentShader:SKYF}),g=new T.BoxGeometry(2,2,2);sky=new T.Mesh(g,m);sky.frustumCulled=false;sky.renderOrder=1000;props.envSky=new T.Scene();const e=new T.Mesh(g,m);e.frustumCulled=false;props.envSky.add(e)}
 {const u=sky.material.uniforms;u.top.value.set(...L.sky[0]);u.hor.value.set(...L.sky[1]).multiplyScalar(.92);u.haze.value.set(...L.haze);u.sunD.value.copy(D);u.sunC.value.set(...L.sc);u.cl.value=L.cloud;u.nt.value=L.nt;u.cc.value.set(...L.cc)}scene.add(sky);if(env)env.dispose();env=pm.fromScene(props.envSky);scene.environment=env.texture;vmScene.environment=env.texture;scene.environmentIntensity=L.env;vmScene.environmentIntensity=L.env*1.15;life.map(W,L,half);
 scene.fog=new T.Fog(new T.Color(...L.haze).convertSRGBToLinear(),...(L.fog||[40,L.back=='jungle'?190:260]));cam.far=L.far||420;cam.updateProjectionMatrix();
 sites(theme);fx.clear();for(const[k,e]of gunPool)scene.remove(e.o);gunPool.clear();R.shadowMap.needsUpdate=true;setMap.ms=performance.now()-t0}
function sites(theme){if(siteG)scene.remove(siteG);siteG=new T.Group();for(const k in theme.sites){const[x,z]=theme.sites[k],c=document.createElement('canvas');c.width=c.height=512;const q=c.getContext('2d');q.strokeStyle=q.fillStyle='rgba(214,60,40,.85)';q.lineWidth=14;q.setLineDash([60,26]);q.strokeRect(24,24,464,464);q.setLineDash([]);q.lineWidth=10;q.beginPath();q.arc(256,256,120,0,7);q.stroke();q.font='700 220px HSSans,Impact,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(k,256,268);q.globalCompositeOperation='destination-out';for(let i=0;i<900;i++){q.fillStyle=`rgba(0,0,0,${Math.random()*.5})`;q.beginPath();q.arc(Math.random()*512,Math.random()*512,Math.random()*7,0,7);q.fill()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(7,7),new T.MeshStandardMaterial({map:t,transparent:true,roughness:.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.rotation.x=-Math.PI/2;m.position.set(x,W.floor(x,z)+.012,z);m.receiveShadow=true;m.renderOrder=1;siteG.add(m)}
 siteG.visible=false;scene.add(siteG)}
const tmpL=[0,0,0];function sample(L,x,y,z,force){const k=Math.round(x*2)+','+Math.round(z*2)+','+Math.round(y);if(L.k!==k||force){L.k=k;const a=W.ambient(x,y,z,0,1,0)*.7+W.ambient(x,y,z,.6,.2,.6)*.15+W.ambient(x,y,z,-.6,.2,-.6)*.15;W.lampAt(x,y,z,null,0,0,tmpL);L.t=[tmpL[0],tmpL[1],tmpL[2],a];if(L.first===undefined){L.first=1;[L.r,L.g,L.b,L.a]=L.t}}const t=L.t;L.r+=(t[0]-L.r)*.15;L.g+=(t[1]-L.g)*.15;L.b+=(t[2]-L.b)*.15;L.a+=(t[3]-L.a)*.15}
function sunAt(x,y,z){const D=props.sunD;for(let i=0;i<14;i++){const t=.3+i*1.7;const px=x+D.x*t,py=y+D.y*t,pz=z+D.z*t;if(py>14+W.gy*1.6)break;if(W.hit(px,py,pz,D.x,D.y,D.z,1.75,W.near(px,pz))>=0)return 0}return 1}
function gunFor(id,name,sk,stk,b){const k=skinKey(name,sk,stk);let e=gunPool.get(id);if(!e||e.k!==k){if(e)scene.remove(e.o);e={k,o:makeGun(name,sk,stk,b)};gunPool.set(id,e);scene.add(e.o)}e.seen=stat.frames;e.o.visible=true;return e.o}
// operators look the same on both teams, so they wear a team-coloured band on each arm
const bandG=new T.CylinderGeometry(.058,.054,.07,14,1,true),bandM={};
function band(rig,ct){if(rig.bandK===ct)return;rig.bandK=ct;const m=bandM[ct]||(bandM[ct]=new T.MeshStandardMaterial({color:ct?0x2f7fe0:0xf0b020,roughness:.7,side:T.DoubleSide}));if(!rig.bands)rig.bands=['Left','Right'].map(s=>{const o=new T.Mesh(bandG,m);o.s=s;rig.root.add(o);return o});for(const o of rig.bands)o.material=m}
function bandPose(g){if(!g.bands)return;for(const o of g.bands){const a=g.p[o.s+'Arm'],b=g.p[o.s+'ForeArm'];o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(bandUp,bandD.copy(a).sub(b).normalize())}}
const bandUp=new T.Vector3(0,1,0),bandD=new T.Vector3();
function character(e,S,dt){let r=rigs.get(e);const ct=(e.look||e.team)=='CT',sk=e.skin|0;const kd=kindOf(sk,ct);if(!r||r.kd!==kd){if(r){scene.remove(r.rig.root);r.gun&&scene.remove(r.gun)}r={kd,rig:new Rig(proto[kd]),ph:Math.random()*6,m:{lf:0,lr:0,dip:0,sd:Math.random()*6,hy:0,fl:0,fr:0,ul:0,ur:0,hp:0,hr:0,look:0,vy:0,gp:0,gy:0},fy:null,sf:0,sr:0,v:[0,0,0,0,0],amp:0,vf:0,vr:0,cr:0,pit:0,kick:0,x:e.x,z:e.z,sk:-1};rigs.set(e,r);scene.add(r.rig.root)}
 r.seen=stat.frames;const g=r.rig;if(r.sk!==sk||r.ct!==ct){r.sk=sk;r.ct=ct;g.tint(...TINT(sk,ct));if(sk>4)band(g,ct)}
 sample(g.L,e.x,(e.y||0)+1,e.z);
 if(e.dead){if(r.gun)r.gun.visible=false;if(e.rag){g.root.visible=true;g.root.position.set(0,0,0);g.root.rotation.y=0;if(!(e.rag.sleep>.7&&r.slept===e.rag)){g.rag(e.rag.P);if(e.rag.sleep>.7)r.slept=e.rag}bandPose(g)}else g.root.visible=false;return}
 r.slept=null;const hide=S.hide&&S.hide(e);g.root.visible=!hide;const yaw=e.yaw||0,dx=e.x-r.x,dz=e.z-r.z;r.x=e.x;r.z=e.z;let vx=dx/Math.max(dt,.001),vz=dz/Math.max(dt,.001);if(Math.hypot(vx,vz)>14)vx=vz=0;const s=Math.sin(yaw),c=Math.cos(yaw),f=-s*vx-c*vz,ri=c*vx-s*vz,a=1-Math.exp(-dt*12);r.vf+=(f-r.vf)*a;r.vr+=(ri-r.vr)*a;const sp=Math.hypot(r.vf,r.vr);r.amp+=(cl(sp/4.2)-r.amp)*a;r.ph+=dt*sp*Math.PI/((.6+sp*.16)*(1-.24*r.cr));motion(r,e,dt,f,ri,sp,yaw,S.now/1000);
 r.cr+=((e.crouch||0)-r.cr)*(1-Math.exp(-dt*15));r.pit+=((e.pit||0)-r.pit)*a;r.kick=Math.max(0,r.kick-dt*9);if(e.shotT&&e.shotT!==r.shotT){r.shotT=e.shotT;r.kick=1}if(hide){if(r.gun)r.gun.visible=false;return}
 const gi=e.gun??6,nm=S.W[gi][0],sk2=S.skinOf(e,gi),k=skinKey(nm,sk2,null);if(r.gk!==k){if(r.gun)scene.remove(r.gun);r.gun=makeGun(nm,sk2,null,S.bounds(gi),{far:true});r.gk=k;scene.add(r.gun)}r.gun.visible=true;const d=r.gun.userData.def;
 const sh=e.show;r.posed=stat.frames;g.pose({m:r.m,show:sh,vf:r.vf,vr:r.vr,phase:r.ph,amp:r.amp,crouch:r.cr,pitch:cl(r.pit,-1.2,1.2),air:r.air>0,t:S.now/1000,kick:r.kick,reload:e.rel>0?cl(1-e.rel/2.2):0,two:!d.pis,st:d.pis?0:ct?1:-1,gun:sh?{out:sh.out,up:sh.up,l:d.l,pis:d.pis,two:d.two,grip:grips(kd,d.f)}:{out:d.pis?.5:ct?.39:.31,up:d.pis?.02:ct?.015:-.17,l:d.knife?[-.22,-.18,.12]:d.l,pis:d.pis,grip:grips(kd,d.f)}});
 g.root.position.set(e.x,e.y||0,e.z);g.root.rotation.y=yaw+Math.PI;g.root.updateMatrix();
 {const dd=Math.hypot(e.x-cam.position.x,e.z-cam.position.z)*cam.fov/75,fr=!e.show&&dd>(quality=='high'?9:quality=='low'?3.5:6)/* the rough model never close up */,G=fr?g.P.far:g.P.mesh.geometry;if(g.mesh.geometry!==G)g.mesh.geometry=G}
 bandPose(g);
 const o=r.gun;o.position.copy(g.gun).applyMatrix4(g.root.matrix);const rl=e.rel>0?cl(1-e.rel/2.2):0,rh=sm(rl/.15)*(1-sm((rl-.82)/.18));o.rotation.set(r.pit+r.m.gp+rh*.22,yaw+r.m.gy,-rh*.45,'YXZ');o.scale.setScalar(d.s||1);if(sh)o.rotation.set(sh.pit,yaw+sh.yaw,0,'YXZ');const mg=o.userData.parts.mag;if(mg){const go=sm((rl-.2)/.12)*(1-sm((rl-.48)/.14));mg.position.y=-go*.3;mg.visible=go<.97}Object.assign(o.userData.L,{r:g.L.r,g:g.L.g,b:g.L.b,a:g.L.a});r.mz=V(0,d.mz[1],d.mz[0]).multiplyScalar(d.s||1).applyEuler(o.rotation).add(o.position)}
// weight: what the body does between two poses. leaning into a start, rocking back on a stop, feet that stay planted until the aim has turned too far, a dip on landing, a jerk when hit
function motion(r,e,dt,f,ri,sp,yaw,now){const m=r.m,q=(k,rate,to)=>{m[k]+=(to-m[k])*(1-Math.exp(-dt*rate))},wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),rt=1-Math.exp(-dt*5.5);
 const y=e.y||0,vy=r.py===undefined||dt<=0?0:(y-r.py)/dt;r.py=y;const was=m.vy;m.vy=Math.abs(vy)>25?0:vy;if(Math.abs(m.vy)>1.4+sp*.75)r.air=.22;else if(r.air>0){r.air-=dt;if(was<-2&&m.vy>-.6){r.air=0;r.v[0]+=Math.min(1.9,-was*.24)}}
 r.sf+=(f-r.sf)*rt;r.sr+=(ri-r.sr)*rt;const yr=dt>0&&r.yw!==undefined?wrap(yaw-r.yw)/dt:0;r.yw=yaw;
 q('lf',11,cl((f-r.sf)*.055,-.2,.24));q('lr',11,cl((ri-r.sr)*.045-yr*sp*.006,-.16,.16));
 // springs: dip, flinch pitch, flinch roll
 const sg=(i,k,w,z)=>{r.v[i]+=(-m[k]*w*w-2*z*w*r.v[i])*dt;m[k]+=r.v[i]*dt};if(e.hp<r.hp-1&&r.hp-e.hp<200){const h=e.hitFrom,a=h?Math.atan2(h[0]-e.x,h[1]-e.z)-yaw:Math.PI,k=Math.min(1,(r.hp-e.hp)/40)*.7+.5;r.v[1]+=(Math.cos(a)>0?1:-1)*(Math.random()*.6+1.7)*k;r.v[2]+=(Math.random()-.5)*3*k}r.hp=e.hp;const st=Math.min(dt,.04);dt=st;sg(0,'dip',17,.75);sg(1,'hp',19,.55);sg(2,'hr',17,.55);
 // hips face the way you run; running backwards they turn the other way round
 {const an=Math.atan2(-r.vr,r.vf),back=r.back?Math.abs(an)>1.45:Math.abs(an)>1.85;r.back=back;q('hy',9,sp>.5?cl(back?wrap(an+Math.PI):an,-1.3,1.3)*.58*cl(sp/2):0)}
 // feet, each at its own angle in the world
 if(!r.fy)r.fy=[yaw,yaw];if(sp>.7){for(const i of[0,1])r.fy[i]+=wrap(yaw-r.fy[i])*(1-Math.exp(-dt*14));r.fs=null}
 else{if(!r.fs){const d=[wrap(yaw-r.fy[0]),wrap(yaw-r.fy[1])],i=Math.abs(d[0])>Math.abs(d[1])?0:1,lim=r.fl>now?.12:.55;if(Math.abs(d[i])>lim)r.fs={i,t:0,a:r.fy[i],to:d[i]*1.12};r.fl=r.fs?now+.45:r.fl}
  if(r.fs){const s=r.fs;s.t+=dt/(Math.abs(yr)>3?.13:.21);const u=Math.min(1,s.t);r.fy[s.i]=s.a+s.to*u*u*(3-2*u);m[s.i?'ur':'ul']=Math.sin(u*Math.PI)*.075;if(u>=1)r.fs=null}}
 if(!r.fs)m.ul=m.ur=0;m.fl=cl(wrap(r.fy[0]-yaw),-1.1,1.1);m.fr=cl(wrap(r.fy[1]-yaw),-1.1,1.1);
 // eyes wander while nothing happens, the gun sways with the steps and climbs with each shot
 if((r.lt=(r.lt||0)-dt)<0){r.lt=.8+Math.random()*2.4;r.lk=Math.random()<.45?(Math.random()-.5)*.9:0}q('look',5,e.vis?0:r.lk);const am=r.amp;m.gp=Math.sin(r.ph*2)*.018*am+r.kick*.055+m.hp*.25+Math.sin(now*1.3+m.sd)*.006;m.gy=Math.sin(r.ph)*.024*am-cl(yr*.012,-.09,.09)}
// where every joint of a living body is right now, for the ragdoll to take over from
const JOINT={head:'Head',neck:'Neck',chest:'Spine2',pelvis:'Hips',shL:'LeftArm',shR:'RightArm',elL:'LeftForeArm',elR:'RightForeArm',haL:'LeftHand',haR:'RightHand',hipL:'LeftUpLeg',hipR:'RightUpLeg',knL:'LeftLeg',knR:'RightLeg',ftL:'LeftFoot',ftR:'RightFoot'};
export const jointsOf=e=>{const r=rigs.get(e);if(!r||!r.posed||stat.frames-r.posed>4)return null;const o={};for(const k in JOINT){const p=r.rig.p[JOINT[k]];if(!p)return null;const v=p.clone().applyMatrix4(r.rig.root.matrix);if(k=='head')v.y+=.1;if(!Number.isFinite(v.x+v.y+v.z))return null;o[k]=[v.x,v.y,v.z]}const s=Math.sin(r.yw||0),c=Math.cos(r.yw||0);return{P:o,v:[c*r.vr-s*r.vf,-s*r.vr-c*r.vf]}};
const nadeQ=new T.Quaternion().setFromEuler(new T.Euler(0,0,-Math.PI/2));
const fq=new T.Quaternion();function frameQ(q,b,out){out.copy(q).multiply(fq.copy(b).invert())}
export const muzzleOf=e=>{const r=rigs.get(e);return r&&r.mz&&r.gun.visible?[r.mz.x,r.mz.y,r.mz.z]:null};
// ---------- first-person weapon ----------
const vp={x:0,y:0,z:0},vr={x:0,y:0,z:0};
const vmIn={vy:0,side:0,ex:0,ey:0,rk:0,w:0};let vmNade=null;
let vmDot=null;const vmSp={k:'',p:[0,0,0,0,0,0],v:[0,0,0,0,0,0]};
function viewmodel(S,dt){const v=S.vm;if(!v){if(vmNade)vmNade.visible=false;if(vmDot)vmDot.visible=false;vmRoot.visible=false;if(arms.rig)arms.rig.root.visible=false;props.flash.visible=false;return false}
 // typing the bomb code: hold the C4 low in front of you in both hands, keypad up, instead of the gun
 if(v.c4){if(!props.c4vm){const g=props.c4src?props.c4src.clone(true):props.bomb.clone(true),o=new T.Group(),glove=new T.MeshStandardMaterial({color:0x26282b,roughness:.8}),skin=new T.MeshStandardMaterial({color:0x3a3d33,roughness:.9});g.visible=true;g.traverse(q=>q.visible=true);g.position.set(0,0,0);g.rotation.set(0,0,0);g.scale.setScalar(1);{const bb=new T.Box3().setFromObject(g),sz=bb.getSize(V()),c=bb.getCenter(V()),k=.19/Math.max(sz.x,sz.z);g.scale.setScalar(k);g.position.copy(c).multiplyScalar(-k)}o.add(g);
   for(const s of[-1,1]){/* fingertips over the edges, the gloves under the sides */const h=new T.Mesh(new T.BoxGeometry(.035,.03,.08),glove);h.position.set(s*.098,.012,.02);o.add(h);const u=new T.Mesh(new T.BoxGeometry(.05,.035,.09),glove);u.position.set(s*.085,-.025,.03);o.add(u)}
   vmScene.add(o);props.c4vm=o}
  const o=props.c4vm,t=S.now/1000;o.visible=true;o.position.set(-.03,-.12+Math.sin(t*1.6)*.004,-.36);o.rotation.set(.75+Math.sin(t*1.1)*.01,0,0);
  if(vmGun)vmGun.visible=false;if(arms.rig)arms.rig.root.visible=false;if(vmNade)vmNade.visible=false;if(vmDot)vmDot.visible=false;props.flash.visible=false;vmRoot.visible=true;return true}
 if(props.c4vm)props.c4vm.visible=false;if(vmGun)vmGun.visible=true;
 const nm=S.W[v.w][0],k=skinKey(nm,v.skin,v.stk);if(k!==vmKey){if(vmGun)vmRoot.remove(vmGun);vmGun=makeGun(nm,v.skin,v.stk,S.bounds(v.w),{vm:true});vmRoot.add(vmGun);vmKey=k}
 const d=vmGun.userData.def,P=vmGun.userData.parts,a=sm(v.ads),r=v.reload,I=v.inspect,t=S.now/1000,mv=v.speed/6.25;
 for(const q in P){P[q].position.set(0,0,0);P[q].rotation.set(0,0,0);P[q].visible=true}
 const am=d.aim||[0,0];let x=mixn(d.vm[0],am[0]*(d.s||1),a),y=mixn(d.vm[1]-(d.knife?0:d.pis?.012:.004),-d.sy*(d.s||1),a),z=mixn(d.vm[2]+(d.knife?-.02:d.pis?-.03:.035),am[2]||(d.pis?-.42:-.3),a),rx=d.vr?d.vr[0]*(1-a):0,ry=mixn(d.knife?.035:d.pis?.1:.12,am[1],a)+(d.vr?d.vr[1]*(1-a):0),rz=0;/* vr: a gun's own hold angle, gone when aiming */const L=V(...d.l);let lh=1,kM=0,kR=0,kB=0;
 // idle breathing, walking bob, sway, landing dip
 const b=v.ground?cl(mv)*(1-a*.8):0,w=S.bob;x+=Math.sin(w)*.009*b+v.sx;y+=-Math.abs(Math.cos(w))*.009*b+Math.sin(t*1.5)*.0012*(1-a)+v.sy-v.land*.035;rz+=Math.sin(w)*.008*b-v.sx*1.4;ry+=v.sx*1.6;rx+=v.sy*1.6;if(!v.ground){y-=.006;rx+=.02}y-=v.crouch*.008;x-=v.crouch*.01*(1-a);
 // the arms have weight: they trail behind when you jump, fall, strafe or whip the mouse around
 {const e=1-Math.exp(-dt*9);vmIn.vy+=((v.vy||0)-vmIn.vy)*e;vmIn.side+=((v.side||0)-vmIn.side)*e;vmIn.ex+=(v.sx*3.2-vmIn.side*.05-vmIn.ex)*(1-Math.exp(-dt*6));vmIn.ey+=(v.sy*2.4-vmIn.vy*.006-v.land*.06-vmIn.ey)*(1-Math.exp(-dt*6));const q=1-a*.85;y-=vmIn.vy*.0021*q;rx+=vmIn.vy*.0045*q;rz-=vmIn.side*.035*q;x-=vmIn.side*.004*q;z+=b*.008}
 // recoil
 const ki=v.kick,kk=d.knife?1:1.6;z+=ki*kk*(d.pis?.035:.028)*(1-a*.35);rx+=ki*kk*(d.pis?.11:.04)*(1-a*.65);y+=ki*kk*.004;rz+=ki*kk*v.kr*.02;
 const dr=sm(1-v.draw);y-=dr*.28;rx-=dr*.7;rz+=dr*.25;
 if(P.slide){const s=v.empty?1:cl(ki*1.6-.25);P.slide.position.z=s*.034}if(P.hammer)P.hammer.rotation.x=0;if(P.cyl){const s=v.shots*Math.PI/3+(1-cl(1-ki))*-.5;turnAbout(P.cyl,0,.0545,s)}
 const x0=x,y0=y,z0=z,rx0=rx,ry0=ry,rz0=rz;
 // reload: each family moves the way its own parts allow
 if(P.rocket&&!(r>0&&r<1)){P.rocket.position.set(0,0,0);P.rocket.rotation.set(0,0,0);P.rocket.visible=!v.empty}
 if(r>0&&r<1){const in_=sm(r/.14),out=1-sm((r-.86)/.14),h=in_*out;
  if(P.rocket){// RPG-7: tip the tube up, reach back over the shoulder for a warhead, bring it round to the muzzle and push it in tail first until it seats
   const tilt=sm(r/.16)*(1-sm((r-.84)/.14));rx+=tilt*.3;rz+=tilt*.5;ry+=tilt*.75;y-=tilt*.02;x-=tilt*.02;z+=tilt*.12;
   const back=sm((r-.05)/.2)*(1-sm((r-.36)/.16)),front=sm((r-.36)/.16)*(1-sm((r-.58)/.18)),push=sm((r-.56)/.2),home=sm((r-.8)/.12);
   const over=V(-.16,-.4,.18),ahead=V(0,.03,-.2),seat=V(0,0,0);
   const o=r<.36?over.clone():r<.56?over.clone().lerp(ahead,sm((r-.36)/.18)):ahead.clone().lerp(seat,push);
   o.x-=r>.36&&r<.56?Math.sin(sm((r-.36)/.18)*Math.PI)*.06:0;o.y+=r>.36&&r<.56?Math.sin(sm((r-.36)/.18)*Math.PI)*.05:0;
   const shove=r>.66&&r<.8?Math.exp(-(r-.66)*40)*Math.sin((r-.66)*70)*.02:0;z+=shove;rx-=shove*2;
   P.rocket.visible=r>.3;P.rocket.position.copy(o);P.rocket.rotation.set(r<.5?-(1-sm((r-.3)/.2))*.9:0,0,r<.5?(1-sm((r-.3)/.2))*.5:0);
   const hold=V(0,.035,-.03).add(o);L.lerp(hold,sm((r-.04)/.12)*(1-home));kM=Math.max(back,front,push*(1-home))*.9}
 }
 // every other move with the hands on the gun comes from that gun's own timeline (reloads.js)
 const sq=SEQ[nm],A=sq&&!d.knife?r>0&&r<1&&sq.re?[sq.re,r,'re']:v.cycle>0&&v.cycle<1&&sq.cy?[sq.cy,v.cycle,'cy']:v.rack>=0&&v.rack<1&&sq.dr?[sq.dr,v.rack,'dr']:null:null;let glow=0,tL=null,tR=null;
 const HN=P.ch||P.bolt||P.slide||P.pump;
 if(A){const[q,u,kd]=A,k=1-a*.75,B=q.b?key(q.b,u):null;if(B){x+=B[0]*k;y+=B[1]*k;z+=B[2]*k;rx+=B[3]*k;ry+=B[4]*k;rz+=B[5]*k}
  if(q.m&&P.mag){const m=key(q.m,u),M=P.mag,[py,pz]=sq.mp||[0,0];M.rotation.set(m[3],0,m[4]);M.position.set(0,-py,-pz).applyEuler(M.rotation).add(V(m[0],m[1]+py,m[2]+pz));M.visible=m[5]>.5;M.updateMatrix()}
  if(q.c&&HN){const c=key(q.c,u);if(P.slide===HN&&d.pis&&v.was&&kd=='re'){/* an empty pistol waits with its slide back until it is let go */const e=q.c.filter(n=>n[1]>0).pop();if(u<e[0])c[0]=Math.max(c[0],.036)}HN.position.z=c[0];if(c[1])turnAbout(HN,0,sq.ax||knobOf(d.f,P,sq)[1]-.006,c[1])}
  if(q.o){const o=key(q.o,u)[0];for(const n of sq.brk?['barrel','cyl']:['cover'])if(P[n])hinge(P[n],sq.op,o)}
  if(q.sp&&P.cyl){const w=P.cyl.position.clone(),e=P.cyl.quaternion.clone();P.cyl.position.set(0,0,0);P.cyl.rotation.set(0,0,0);turnAbout(P.cyl,0,.0545,v.shots*Math.PI/3+key(q.sp,u)[0]);if(q.o)hinge(P.cyl,sq.op,key(q.o,u)[0])}
  if(q.j){const j=key(q.j,u)[0]*.0022;x+=Math.sin(t*97)*j;y+=Math.sin(t*113+1)*j;rz+=Math.sin(t*89)*j*3}
  if(q.glow)glow=key(q.glow,u)[0];
  const pr=sq.prop&&(vmGun.userData.prop||(vmGun.userData.prop=makeProp(sq.prop,vmGun)));if(pr){pr.visible=false;if(q.p){const p=key(q.p,u);pr.visible=p[4]>.5;pr.position.set(p[0],p[1],p[2]);pr.rotation.set(sq.prop=='crank'?p[3]:sq.prop=='loader'?-1:0,0,sq.prop=='loader'?p[3]:0)}}
  tL=q.l?hand(q.l,u):null;tR=q.r?hand(q.r,u):null;
  // jolts: the moment something seats, slams or lets go the whole gun jumps
  const id=vmKey+kd;if(vmHit.k!==id||u<vmHit.u){vmHit.k=id;vmHit.u=u<.06?-1:u}for(const h of q.h||[])if(h[0]>vmHit.u&&h[0]<=u){const w=JOLT[h[2]];for(let i=0;i<6;i++)vmSp.v[i]+=w[i]*h[1]*k}
  for(const e of q.ev||[])if(e>vmHit.u&&e<=u){const sd=V(.4,0,0).applyQuaternion(cam.quaternion);for(let i=0;i<6;i++){const p=V(x+.02*Math.cos(i),y+.09,z-.1).applyMatrix4(cam.matrixWorld);fx.shell([p.x,p.y,p.z],[sd.x*(1+Math.random())+Math.random()-.5,1.6+Math.random()*.9,sd.z*(1+Math.random())+Math.random()-.5],1)}}vmHit.u=u}
 else{vmHit.k='';if(vmGun.userData.prop)vmGun.userData.prop.visible=false}
 // knife swings and inspects
 let kO=0,eR=0;if(d.knife){rx+=.42;ry+=.32;rz+=.12;lh=0;const s=v.swing;if(s<1){// wind up, whip through, then let the wrist settle
 const an=sm(s/.1)*(1-sm((s-.1)/.12)),q=sm((s-.07)/.2),e=1-sm((s-.36)/.6),h=q*e;if(v.heavy){z+=an*.07-h*.25;y+=an*.05-h*.01;rx+=an*.35-h*.5;x-=h*.09;rz+=h*.35;eR=-h*.12}else{const g=v.alt?-1:1;x+=(an*.07-h*.24)*g;ry+=(h*1.15-an*.5)*g;rz+=(h*1.05-an*.35)*g;rx-=h*.2;z-=h*.13;y+=h*.06-an*.02;eR=-h*.22*g}}}
 if(I>0&&I<1){const h=sm(I/.16)*(1-sm((I-.84)/.16));if(d.knife){if(nm=='Knife'&&v.skin&&v.skin.kb&&!v.skin.kn){// karambit: just lift it up, a calm look with a small tilt of the wrist, and back down
   const n=Math.sin(S.now/520)*.03,tl=Math.sin(cl((I-.2)/.6)*Math.PI);x-=h*.12;y+=h*.12;z-=h*.03;ry+=h*(.5+.12*tl+n);rx+=h*(.08+n*.5);rz+=h*(-.2+.3*tl)}else{// blade up across the view, a slow look, then the wrist rolls it over to the other face
   const fl=sm((I-.43)/.2),n=Math.sin(S.now/420)*.03,dip=Math.sin(cl((I-.43)/.2)*Math.PI);x-=h*(.13+.02*fl);y+=h*(.13+.01*fl-.02*dip);z-=h*.03;ry+=h*(.62-.5*fl+n);rx+=h*(.1+.42*fl+n*.5);rz+=h*(-.25+1.42*fl)}}
   else if(P.cyl){x-=h*.06;y+=h*.05;ry+=h*.5;rz+=h*.35;const s=sm((I-.25)/.4);turnAbout(P.cyl,0,.0545,s*Math.PI*6);P.cyl.position.x-=.04*h}
   else if(d.pis){// one-handed: show the left side with the barrel up, roll the forearm to show the other side (the barrel never swings right: no wrist does that), drop back into both hands
 const fl=sm((I-.45)/.18),n=Math.sin(S.now/340)*.025,dip=Math.sin(cl((I-.45)/.18)*Math.PI);kO=sm(I/.1)*(1-sm((I-.8)/.14));x-=h*(.05+.045*fl);y+=h*(.095+.02*fl-.02*dip);z-=h*.05;ry+=h*(.82-.62*fl+n);rx+=h*(.34+.36*fl+n*.6);rz+=h*(-.05+1.2*fl);if(P.slide&&fl>.95&&I<.76)P.slide.position.z=.018*Math.sin(cl((I-.64)/.12)*Math.PI)}
   else{// long guns: left side with the muzzle up, hold, roll it over to the right side with the left hand off, hold, back into both hands
   const big=d.zoom||nm=='LMG',fl=sm((I-.43)/.15),n=Math.sin(S.now/430)*.03,n2=Math.sin(S.now/610)*.025,dip=Math.sin(cl((I-.43)/.15)*Math.PI);
   x-=h*(big?.1:.1)+h*.03*fl;y+=h*((big?.07:.08)+.005*fl-.03*dip);z-=h*(big?.12:.07)+h*(big?.08:.05)*fl;ry+=h*((big?.62:.7)-.5*fl+n);rx+=h*(.16+.4*fl+n2);rz+=h*(.02+1.16*fl+n2);kO=sm((I-.4)/.1)*(1-sm((I-.8)/.12))}}
 // the big moves go through a spring so they start and settle with weight instead of snapping between poses
 if(!d.knife){const tg=[x-x0,y-y0,z-z0,rx-rx0,ry-ry0,rz-rz0],on=!!A||r>0&&r<1||I>0&&I<1;if(vmSp.k!==vmKey){vmSp.k=vmKey;vmSp.p.fill(0);vmSp.v.fill(0)}const n=Math.max(1,Math.ceil(dt/.008)),q=dt/n,w_=on?19:15,zt=.82;for(let s=0;s<n;s++)for(let i=0;i<6;i++){vmSp.v[i]+=((tg[i]-vmSp.p[i])*w_*w_-2*zt*w_*vmSp.v[i])*q;vmSp.p[i]+=vmSp.v[i]*q}[x,y,z,rx,ry,rz]=[x0+vmSp.p[0],y0+vmSp.p[1],z0+vmSp.p[2],rx0+vmSp.p[3],ry0+vmSp.p[4],rz0+vmSp.p[5]]}
 // red sight inside the SG 556's scope: it sits on the middle of the screen, where the bullets go, like a real one
 {const on=d.dot?sm((a-.75)/.25)*(r>0&&r<1||I>0&&I<1?0:1):0;if(on&&!vmDot){const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');q.translate(128,128);q.strokeStyle=q.fillStyle='#ff2d1c';q.shadowColor='#ff2d1c';q.shadowBlur=8;q.lineWidth=7;q.beginPath();q.arc(0,0,84,0,7);q.stroke();for(let i=0;i<4;i++){q.rotate(Math.PI/2);q.fillRect(-3.5,84,7,30)}q.beginPath();q.arc(0,0,11,0,7);q.fill();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;vmDot=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));vmDot.renderOrder=99;vmDot.position.z=-.4;vmScene.add(vmDot)}if(vmDot){vmDot.visible=on>.01;vmDot.material.opacity=on;vmDot.scale.setScalar((d.s||1)*.8*.08*Math.tan(vmCam.fov*Math.PI/360))}}
 vmRoot.visible=true;const kd=kindOf(v.look|0,v.ct),lk=kd+(v.ct?'c':'t');if(arms.k!==lk){arms.k=lk;if(arms.rig)arms.rig.root.visible=false;let h=arms[kd];if(!h){h=arms[kd]=new Rig(proto[kd],{arms:true});h.root.rotation.y=Math.PI;vmScene.add(h.root)}arms.rig=h;h.tint(...TINT(v.look|0,v.ct))}
 // keep the whole thing inside the near range so it never pokes through walls; it is drawn in its own pass
 vmGun.position.set(x,y,z);vmGun.rotation.set(rx,ry,rz,'YXZ');vmGun.scale.setScalar(d.s||1);vmGun.updateMatrix();
 // hands: each one is a contact point on the gun plus a grip; blend between grips while the hand travels
 const M=vmGun.matrix,gq=vmGun.quaternion;
 // the whole arm follows the gun: the elbow hangs off the wrist and swings round with the gun's turn, the sleeve twists with its roll
 const ins=I>0&&I<1,aY=d.knife?(ins?ry-ry0-.32:0):vmSp.p[4],aX=d.knife?(ins?rx-rx0-.42:0):vmSp.p[3];
 const elbow=(p,e,rest,k)=>{const o=e.sub(V(x0+rest[0],y0+rest[1],z0+rest[2])),w=aY*(aY>0?.75:.55)*k;o.applyAxisAngle(V(1,0,0),-aX*.35*k).applyAxisAngle(V(0,1,0),w);return o.add(p)};
 const H=arms.rig,HP=H.P,sc=d.s||1,gr=grips(kd,d.f),place=w=>w.applyQuaternion(gq).add(vmGun.position);let noL=!!d.knife;
 {let g=gr.R;if(tR){const f=k=>k[1]=='g'?gr.R:(b=>({...b,o:whereOf(k[1],d,P,HN,sq,A[0]).multiplyScalar(sc).add(b.o)}))(free(k[2]||'bolt',HP));g=open(blend(f(tR.a),f(tR.b),tR.u),tR.a[1]===tR.b[1]?0:tR.u*(1-tR.u)*1.6);kB=1}if(!d.knife&&v.kick>.2&&!kB)g={...g,F:[g.F[0].map((n,i)=>n+(i?.12:.04)),...g.F.slice(1)]};
  const p=place(g.o.clone()),q=gq.clone().multiply(g.q);H.arm('Right',p,{...g,q},elbow(p,d.knife?V(.5,-.46,.12):d.pis?V(.3,-.5,.02):V(.34,-.46,.2),[.02,-.04,.09],1).add(V(eR+vmIn.ex,vmIn.ey+Math.max(0,eR)*.25,-Math.max(0,eR)*1.1)))}
 // every left-hand pose is kept as an offset from the point it holds, so the hand can travel between them
 {const rel=(k,c)=>{const m=gr[k];return m.rel||(m.rel={...m,o:m.o.clone().sub(c.multiplyScalar(sc))})};let g=gr.L?rel('L',V(...d.l)):free('fore',HP);if(tL){const magP=on=>{if(!gr.M||!P.mag)return free('mag',HP);const c=magAt(d.f,P),r=rel('M',V(c[0],c[1],c[2]-.05));if(!on)return r;const mq=P.mag.quaternion;return{...r,o:r.o.clone().applyQuaternion(mq),q:mq.clone().multiply(r.q)}},base=g,f=k=>k[1]=='f'||k[1]=='q'?base:k[1]=='m'?magP(1):k[2]=='mag'?magP(0):free(k[2]||'rack',HP),same=tL.a===tL.b||tL.a[1]===tL.b[1]&&typeof tL.a[1]=='string';
    L.copy(whereOf(tL.a[1],d,P,HN,sq,A[0])).lerp(whereOf(tL.b[1],d,P,HN,sq,A[0]),tL.u);g=open(blend(f(tL.a),f(tL.b),tL.u),same||tL.a[2]===tL.b[2]?0:tL.u*(1-tL.u)*1.8);kM=Math.min(1,L.distanceTo(V(...d.l))*5)}
  else if(kM>0){let m=free('mag',HP);if(gr.M&&P.mag){const c=magAt(d.f,P),r=rel('M',V(c[0],c[1],c[2]-.05)),mq=P.mag.quaternion;m={...r,o:r.o.clone().applyQuaternion(mq),q:mq.clone().multiply(r.q)}}g=blend(g,m,kM)}if(kR>0)g=blend(g,free('rack',HP),kR);
  if(!tL)g=open(g,Math.max(kM*(1-kM),kR*(1-kR))*2.2);const p=place(L.multiplyScalar(sc).add(g.o)),q=gq.clone().multiply(g.q),el=V(-.06+(kM+kR>0?-.1*Math.max(kM,kR):0)+vmIn.ex,-.56+vmIn.ey,d.pis?.02:.06);if(ins&&!d.knife)elbow(p,el,d.l,.6);
  if(tL){const hi=sm((p.y+.24)/.15);el.x-=.4*hi;el.y+=.12*hi;el.z+=.14*hi}
  // left hand out of the way, or coming up late while the gun is drawn
  {const o=Math.max(kO,dr);if(o>0){p.add(V(-.14*o,-.6*o,.14*o));el.x-=.1*o}}
  // grenade: the free hand brings it up beside the face, snaps it forward and follows through
  let gl={...g,q};if(vmNade)vmNade.visible=false;if(v.nade){noL=false;const t=v.nade.t,wn=sm(t/.09)*(1-sm((t-.42)/.3)),up=sm(t/.13),fw=sm((t-.12)/.1),dn=sm((t-.26)/.3),np=V(-.2+fw*.13-dn*.04,-.34+up*.29-fw*.03-dn*.3,-.34+up*.05-fw*.26+dn*.12),nq=basis(V(1,-.15+fw*.5,-.35-fw*.5),V(.1,.75-fw*.75,-.6-fw*.5));
   if(d.knife){p.copy(np);q.copy(nq);p.y-=(1-wn)*.4}else{p.lerp(np,wn);q.slerp(nq,wn)}el.lerp(V(-.34,-.5,.08),wn);const op=sm((t-.15)/.05),c=[1.05-.75*op,1.1-.8*op,.6-.4*op],fr=free('fore',HP);gl={...blend(g,{...fr,F:[c,c,c,c]},wn),q};
   if(!vmNade||vmNade.k!==v.nade.k){if(vmNade)vmScene.remove(vmNade);vmNade=(props[v.nade.k]||props.he)();vmNade.k=v.nade.k;vmNade.scale.setScalar(.72);vmNade.traverse(o=>{o.frustumCulled=false});vmScene.add(vmNade)}vmNade.visible=t<.165;vmNade.position.copy(p).add(V(.002,-.052,-.075).applyQuaternion(q));vmNade.quaternion.copy(q).multiply(nadeQ)}
  H.arm('Left',p,gl,el,noL)}
 H.arms();H.root.visible=a<.985||!d.zoom;if(vmNade&&!H.root.visible)vmNade.visible=false;
 // muzzle flash
 const f=props.flash;f.visible=v.flash>0&&!d.knife;if(f.visible){const p=V(0,d.mz[1],d.mz[0]-.03).applyMatrix4(M);f.position.copy(p);f.scale.setScalar((v.sil?.1:.24)*(nm=='Shotgun'||d.zoom?1.5:1)*(.8+Math.random()*.4));f.rotation.z=Math.random()*6.3}
 const G=vmGun.userData.L;sample(wctx,S.me.x,S.me.y+1.3,S.me.z);if(stat.frames%6==0)props.sv=sunAt(S.me.x,S.me.y+1.45,S.me.z);wctx.sun+=((props.sv??1)-wctx.sun)*.14;for(const q of[G,H.L]){q.r=wctx.r+(v.flash>0?.9:0);q.g=wctx.g+(v.flash>0?.6:0);q.b=wctx.b+(v.flash>0?.25:0);if(glow){const c=nm=='Zeus x27'?[.3,.6,1.2]:[.1,.9,1.1];q.r+=glow*c[0];q.g+=glow*c[1];q.b+=glow*c[2]}q.a=wctx.a;q.sun=wctx.sun*.85}
 const D=props.sunD.clone().applyQuaternion(cam.quaternion.clone().invert());vmSun.position.copy(D);vmSun.intensity=sun.intensity;return true}
const vmHit={k:'',u:0},JOLT={up:[0,.55,0,2.6,0,1.3],dn:[0,-.6,0,-3,0,-.5],bk:[0,0,.55,-1.9,.2,-.6],out:[0,-.35,0,-.8,.3,1.6],tw:[-.3,.12,0,0,.8,5]};
// turns a part around a hinge that lies across the gun
const hq=new T.Quaternion();function hinge(p,[y,z],a){hq.setFromAxisAngle(V(1,0,0),a);const c=V(0,y,z);p.position.sub(c).applyQuaternion(hq).add(c);p.quaternion.premultiply(hq)}
// where the hand takes the handle: the outer end of it
const knC={};function knobOf(f,P,sq){if(knC[f])return knC[f];if(P.ch){const b=new T.Box3();P.ch.children.forEach(m=>{m.geometry.computeBoundingBox();b.union(m.geometry.boundingBox)});const c=b.getCenter(V());return knC[f]=[c.x>.012?b.max.x-.008:c.x<-.012?b.min.x+.008:c.x,c.y,c.z]}return knC[f]=sq.kn||(P.bolt?[.05,.045,-.04]:[-.03,.045,-.092])}
function whereOf(w,d,P,H,sq,q){if(w=='f')return V(...d.l);if(w=='q')return V(...d.l).add(V(0,0,H?H.position.z:0));if(w=='m'){const c=magAt(d.f,P),h=V(c[0],c[1],c[2]-.05);if(P.mag){P.mag.updateMatrix();h.applyMatrix4(P.mag.matrix)}return h}if(w=='c'||w=='k'){const k=V(...knobOf(d.f,P,sq));if(w=='k')return k.add(V(0,0,pull(q.c)));if(H){H.updateMatrix();k.applyMatrix4(H.matrix)}return k}return V(...w)}
// things carried in the hand while loading
function makeProp(k,g){const o=new T.Group(),M=(c,r,m)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),brass=M(0xc99a3e,.3,1),add=(ge,mt,x=0,y=0,z=0)=>{const q=new T.Mesh(ge,mt);q.position.set(x,y,z);q.frustumCulled=false;o.add(q);return q},cz=(r,h)=>new T.CylinderGeometry(r,r,h,12).rotateX(Math.PI/2);
 const shell=x=>{add(cz(.0095,.044),M(0xa81f1a,.55,0),x,0,-.012);add(cz(.0102,.016),brass,x,0,.017)};
 if(k=='shell')shell(0);else if(k=='shells2'){shell(-.0105);shell(.0105)}
 else if(k=='loader'){add(cz(.017,.014),M(0x1d1e20,.5,.5),0,0,.02);add(cz(.006,.02),M(0x8c8f94,.3,1),0,0,.034);for(let i=0;i<6;i++){const a=i*Math.PI/3;add(cz(.0052,.036),brass,Math.cos(a)*.0135,Math.sin(a)*.0135,-.004);add(cz(.0045,.012),M(0x9a5a35,.4,.9),Math.cos(a)*.0135,Math.sin(a)*.0135,-.027)}}
 else{add(new T.BoxGeometry(.01,.056,.014),M(0x222427,.4,.8),0,.025,0);add(new T.CylinderGeometry(.009,.009,.034,12).rotateZ(Math.PI/2),M(0x111214,.8,.1),-.02,.05,0);add(new T.CylinderGeometry(.013,.013,.014,14).rotateZ(Math.PI/2),M(0x55585d,.3,1))}
 g.add(o);return o}
// spins a part around an axis along the barrel that does not pass through the origin
function turnAbout(p,x,y,a){p.rotation.z=a;p.position.set(x-(x*Math.cos(a)-y*Math.sin(a)),y-(x*Math.sin(a)+y*Math.cos(a)),p.position.z)}
const magC={};function magAt(f,P){if(magC[f])return magC[f];let b=null;if(P.mag){b=new T.Box3();P.mag.children.forEach(m=>b.union(m.geometry.boundingBox))}const c=b?b.getCenter(V()):V(0,-.1,-.1);return magC[f]=[b?b.min.x:c.x,b?mixn(b.min.y,c.y,.5):c.y,c.z+.05]}
export const geom=name=>{const g=makeGun(name,null,null,[0,1,0,1]),out=[];let a=[9,9,9],b=[-9,-9,-9];g.traverse(o=>{if(o.isMesh){const p=o.geometry.attributes.position.array,i=o.geometry.index.array;out.push([p,i]);for(let j=0;j<i.length;j++)for(let k=0;k<3;k++){const v=p[i[j]*3+k];if(v<a[k])a[k]=v;if(v>b[k])b[k]=v}}});return{parts:out,a,b}};
// ---------- post: bloom, grade, vignette ----------
function makePost(){const o={},q=new T.PlaneGeometry(2,2),vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',mk=(fs,un)=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 u;\n'+fs,uniforms:un,depthTest:false,depthWrite:false,toneMapped:true});o.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);o.mesh=new T.Mesh(q);o.mesh.frustumCulled=false;o.sc=new T.Scene();o.sc.add(o.mesh);
 o.dn=mk('uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,mod(float(i),2.)*2.-1.);vec3 s=min(texture2D(t,u+o*p).rgb,vec3(12.));c+=s;}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.1,2.6,l),1.);}',{t:{value:null},p:{value:new T.Vector2()}});
 o.bl=mk('uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;c+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{t:{value:null},d:{value:new T.Vector2()}});
 o.fin=mk(`uniform sampler2D t,b,dp;uniform vec2 p;uniform mat4 pr,ip;uniform vec3 up;uniform vec4 fk;
float vz(vec2 q){float d=texture2D(dp,q).r*2.-1.;return -2.*fk.x*fk.y/(fk.y+fk.x-d*(fk.y-fk.x));}
void main(){vec2 u=vUv;float de=texture2D(dp,u).r;
// hot air over far ground
if(fk.z>0.&&de>.05){float far=-vz(u);if(far>20.){vec2 o=vec2(sin(u.y*310.+fk.w*7.)+sin(u.y*170.-fk.w*4.3+u.x*40.),cos(u.y*230.+fk.w*5.))*vec2(.0008,.0005)*smoothstep(20.,55.,far)*fk.z;if(-vz(u+o)>19.)u+=o;}}
vec4 c4=texture2D(t,u);vec3 c=c4.rgb;
// puddles: follow the mirrored ray through the picture
if(c4.a<.97&&de>.03){vec4 q=ip*vec4(vec3(vUv,de)*2.-1.,1.);vec3 P=q.xyz/q.w,E=normalize(P),D=reflect(E,up),Q=P+up*.02;float st=.12,ok=0.;vec2 h=u;for(int i=0;i<22;i++){Q+=D*st;vec4 k=pr*vec4(Q,1.);if(k.w<=0.)break;vec2 s=k.xy/k.w*.5+.5;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)break;float sd=texture2D(dp,s).r;if(sd<.03)break;float z=vz(s);if(z>Q.z&&z<Q.z+st*1.8+.15){h=s;ok=1.;break;}st*=1.24;}
if(ok>0.){vec2 e=smoothstep(vec2(0.),vec2(.12),h)*smoothstep(vec2(1.),vec2(.88),h);float fr=.12+.8*pow(1.-max(0.,dot(-E,up)),3.);c=mix(c,min(texture2D(t,h).rgb,vec3(6.)),(1.-c4.a)*fr*e.x*e.y);}}
vec3 n=`+'(texture2D(t,u+vec2(p.x,0.)).rgb+texture2D(t,u-vec2(p.x,0.)).rgb+texture2D(t,u+vec2(0.,p.y)).rgb+texture2D(t,u-vec2(0.,p.y)).rgb)*.25;c=max(c+(c-n)*clamp(.35/(1.+dot(c,vec3(1.))),0.,.35),0.);c+=texture2D(b,u).rgb*.55;float l=dot(c,vec3(.25,.6,.15));c=mix(vec3(l),c,1.1);c*=mix(vec3(1.02,.99,.95),vec3(1.03,1.,.97),smoothstep(0.,.9,l));vec2 q=u-.5;c*=1.-dot(q,q)*.22;c=max(vec3(0.),mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.14));gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',{t:{value:null},b:{value:null},dp:{value:null},p:{value:new T.Vector2()},pr:{value:new T.Matrix4()},ip:{value:new T.Matrix4()},up:{value:V()},fk:{value:new T.Vector4()}});o.fin.fragmentShader=o.fin.fragmentShader.replace('varying vec2 u;','varying vec2 vUv;');o.fin.vertexShader='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';return o}
function sizePost(w,h){if(post.w==w&&post.h==h)return;post.w=w;post.h=h;post.rt?.depthTexture?.dispose();for(const k of['rt','a','b'])post[k]?.dispose();post.rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:4,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)});const a=w>>2,b=h>>2;post.a=new T.WebGLRenderTarget(a,b,{type:T.HalfFloatType,depthBuffer:false});post.b=post.a.clone()}
const pass=(m,rt)=>{post.mesh.material=m;R.setRenderTarget(rt);R.render(post.sc,post.cam)};
// ---------- per frame ----------
// menu pictures share the big canvas: they are drawn right before the picture of the world, so they never show through
const pre=[];export const before=f=>{pre.push(f)};
export function frame(S){for(const f of pre.splice(0))try{f()}catch(e){console.error(e)}const dt=Math.min(.05,S.dt);stat.frames++;U.time.value=S.now/1000;adapt(S);
 const w=Math.max(320,Math.round(innerWidth*scale)),h=Math.max(180,Math.round(innerHeight*scale));if(stat.w!==w||stat.h!==h){stat.w=w;stat.h=h;R.setSize(w,h,false)}
 const c=S.cam;cam.position.set(c.x,c.y,c.z);cam.rotation.set(c.pit,c.yaw,c.roll||0);if(cam.fov!==c.fov||cam.aspect!==w/h){cam.fov=c.fov;cam.aspect=w/h;cam.updateProjectionMatrix();vmCam.aspect=w/h;vmCam.updateProjectionMatrix()}
 for(const e of S.chars)character(e,S,dt);for(const[e,r]of rigs)if(r.seen!==stat.frames){scene.remove(r.rig.root);if(r.gun)scene.remove(r.gun);rigs.delete(e)}
 S.drops.forEach(d=>{const o=gunFor(d.id||(d.id='d'+Math.random()),S.W[d.gun][0],d.skin||null,null,S.bounds(d.gun));o.scale.setScalar(o.userData.def.s||1);o.position.set(d.x,d.y,d.z);o.rotation.set(0,d.yaw,d.roll,'YXZ');sample(o.userData.L,d.x,d.y+.4,d.z)});for(const[k,e]of gunPool)if(e.seen!==stat.frames){scene.remove(e.o);gunPool.delete(k)}
 const by={he:[],fl:[],mo:[],sm:[]};for(const g of S.flying)(by[g.type]||by.he).push(g);for(const k in by)poolUse(k,by[k].length).forEach((o,i)=>{const g=by[k][i];if(g){o.position.set(g.x,g.y,g.z);o.rotation.set(S.now/90+i,S.now/140,0);if(g.rest)o.rotation.set(0,0,Math.PI/2)}});
 poolUse('med',S.medkits.length).forEach((o,i)=>{const m=S.medkits[i];if(m){o.position.set(m.x,(m.y||0)+.1+Math.sin(S.now/400+i)*.05,m.z);o.rotation.y=S.now/900}});poolUse('rocket',S.rockets.length).forEach((o,i)=>{const r=S.rockets[i];if(r)o.position.set(...r.p)});
 const b=S.bomb;props.bomb.visible=!!b;if(b){props.bomb.position.set(b.x,b.y||0,b.z);props.led.color.setRGB(b.blink?9:.15,0,0);if(b.blink)fx.add&&0}siteG.visible=S.sites;
 cam.updateMatrixWorld();S.low=quality=='low';S.frame=stat.frames;S.sunny=(x,y,z)=>props.L.nt?0:sunAt(x,y,z);fx.step(dt,S,cam.position,()=>life.step(dt,S,cam.position,quality));const vm=viewmodel(S,dt);if(vm&&S.vm.flash>0&&!S.vm.sil&&S.vm.w){const p=V(.1,-.05,-1).applyMatrix4(cam.matrixWorld);fx.light([p.x,p.y,p.z],[1,.68,.36],3.4,.03)}fx.lights(cam,dt);
 // shadow box follows the camera, snapped so edges do not crawl
 if(sun.castShadow&&(stat.frames%2==0||R.shadowMap.needsUpdate)){const D=props.sunD,r=quality=='high'?40:34,cx=c.x-Math.sin(c.yaw)*16,cz=c.z-Math.cos(c.yaw)*16,s=sun.shadow.camera,q=2*r/sun.shadow.mapSize.x;if(s.right!==r){s.left=s.bottom=-r;s.right=s.top=r;s.near=1;s.far=150;s.updateProjectionMatrix()}
  const rt=V().crossVectors(V(0,1,0),D).normalize(),up=V().crossVectors(D,rt),a=Math.round((cx*rt.x+cz*rt.z)/q)*q,e=Math.round((cx*up.x+cz*up.z+W.gy*up.y)/q)*q,f=cx*D.x+cz*D.z+W.gy*D.y;sun.target.position.set(0,0,0).addScaledVector(rt,a).addScaledVector(up,e).addScaledVector(D,f);sun.position.copy(sun.target.position).addScaledVector(D,75);R.shadowMap.needsUpdate=true}
 else if(!sun.castShadow){sun.position.copy(props.sunD).multiplyScalar(50);sun.target.position.set(0,0,0)}
 R.info.reset();const hi=quality=='high';U.wa.value=hi?1:0;if(hi){post=post||makePost();sizePost(w,h);R.setRenderTarget(post.rt)}else R.setRenderTarget(null);R.setScissorTest(false);R.setViewport(0,0,w,h);R.clear();R.render(scene,cam);if(vm){/* the gun gets the very front of the depth range, so the world's depth stays readable */const g=R.getContext();g.depthRange(0,.025);R.render(vmScene,vmCam);g.depthRange(0,1)}U.pn.value=0;
 stat.draws=R.info.render.calls;stat.tris=R.info.render.triangles;
 if(hi){post.dn.uniforms.t.value=post.rt.texture;post.dn.uniforms.p.value.set(1/w,1/h);pass(post.dn,post.a);for(let i=0;i<3;i++){const k=1+i*1.4;post.bl.uniforms.t.value=post.a.texture;post.bl.uniforms.d.value.set(k/(w>>2),0);pass(post.bl,post.b);post.bl.uniforms.t.value=post.b.texture;post.bl.uniforms.d.value.set(0,k/(h>>2));pass(post.bl,post.a)}{const f=post.fin.uniforms,L=props.L;f.dp.value=post.rt.depthTexture;f.pr.value.copy(cam.projectionMatrix);f.ip.value.copy(cam.projectionMatrixInverse);f.up.value.set(0,1,0).transformDirection(cam.matrixWorldInverse);f.fk.value.set(cam.near,cam.far,L.back=='desert'&&!L.far&&L.tod<2?1:0,S.now/1000%600)}post.fin.uniforms.t.value=post.rt.texture;post.fin.uniforms.b.value=post.a.texture;post.fin.uniforms.p.value.set(1/w,1/h);R.setRenderTarget(null);pass(post.fin,null)}}
// lowers the internal resolution when the machine cannot keep up, and raises it again when it can
function adapt(S){const n=performance.now(),d=n-lastT;lastT=n;if(d>200||!S.adapt)return;stat.ms+=(d-stat.ms)*.05;if(++stat.n<45)return;stat.n=0;const lo=quality=='low'?.5:.6;if(scale<=lo+.001&&stat.ms>21&&quality!='low'&&S.auto){if(++stat.bad>2){setQuality(quality=='high'?'medium':'low');S.auto(quality);return}}else stat.bad=0;if(stat.ms>19.5&&scale>lo){stat.lock=n+12000;scale=Math.max(lo,scale*(stat.ms>28?.82:.92))}else if(stat.ms<17.4&&scale<1&&n>(stat.lock||0))scale=Math.min(1,scale*1.06)}
// ---------- small pictures for menus ----------
function snap(w,h,sc,cm){R.setRenderTarget(null);const cv=R.domElement;if(cv.width<w||cv.height<h){R.setSize(Math.max(w,cv.width),Math.max(h,cv.height),false);stat.w=0}R.setScissorTest(true);R.setScissor(0,0,w,h);R.setViewport(0,0,w,h);R.setClearColor(0,0);R.clear();R.render(sc,cm);const c=document.createElement('canvas');c.width=w;c.height=h;const r=R.getPixelRatio();c.getContext('2d').drawImage(cv,0,cv.height-h*r,w*r,h*r,0,0,w,h);R.setScissorTest(false);return c}
function studio(){if(thumbs)return thumbs;const s=new T.Scene(),k=new T.DirectionalLight(0xfff2dd,3.2),f=new T.DirectionalLight(0x9fc4ff,1.6);k.position.set(-2,3,2.5);f.position.set(2,1,-2);s.add(k,f);const e=new T.Scene();e.add(new T.Mesh(new T.SphereGeometry(9,16,12),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){vec3 v=normalize(d);float b=smoothstep(.35,.8,v.y)+.8*smoothstep(.9,.97,abs(v.x))*step(-.2,v.y);gl_FragColor=vec4(vec3(.3)+vec3(1.,.97,.92)*b*1.6,1.);}'})));s.environment=pm.fromScene(e).texture;return thumbs=s}
const white=L=>Object.assign(L,{r:0,g:0,b:0,a:1,sun:1});
export function gunIcon(name,sk,stk,bd,yaw=0,pit=0,w=256,h=128){const s=studio(),io=iconStart(sk),g=makeGun(name,sk,stk,bd);white(g.userData.L);const b=geomB(name,sk),cx=(b[0][2]+b[1][2])/2,cy=(b[0][1]+b[1][1])/2,L=b[1][2]-b[0][2],Hh=b[1][1]-b[0][1];const p=new T.Group(),q=new T.Group();g.position.set(0,-cy,-cz(cx));function cz(v){return v}q.add(g);p.add(q);q.rotation.y=Math.PI/2+yaw;p.rotation.x=pit;s.add(p);const asp=w/h,fit=Math.max(L/asp,Hh)*.56,cm=new T.OrthographicCamera(-fit*asp,fit*asp,fit,-fit,.01,10);cm.position.z=3;const c=snap(w,h,s,cm);s.remove(p);iconDone(io,sk);return c}
let cGlow=null;export function crate(out,yaw,open){const s=studio(),g=cratePose(yaw,open),w=out.width,h=out.height;s.add(g);const cm=new T.PerspectiveCamera(30,w/h,.1,20);cm.position.set(0,1.25,4.1);cm.lookAt(0,.12+open*.12,0);const c=snap(w,h,s,cm);s.remove(g);const x=out.getContext('2d');x.clearRect(0,0,w,h);x.drawImage(c,0,0)}
// straight side view that fills exactly the area a skin picture covers
export function gunSide(name,b,side,w,h){const s=studio(),g=makeGun(name,null,null,b);white(g.userData.L);s.add(g);const hw=(b[1]-b[0])/2,hh=(b[3]-b[2])/2,cm=new T.OrthographicCamera(-hw,hw,hh,-hh,.01,10),d=side=='L'?-3:3;cm.position.set(d,(b[2]+b[3])/2,(b[0]+b[1])/2);cm.lookAt(0,(b[2]+b[3])/2,(b[0]+b[1])/2);const c=snap(w,h,s,cm);s.remove(g);return c}
export {touchSkin} from'./guns.js';
const gb={};function geomB(name,sk){const k=sk&&sk.kb&&name=='Knife'?sk.kn||'Karambit':sk&&sk.model&&sk.weapon==name?sk.model:name;if(!gb[k]){const g=geom(k);gb[k]=[g.a,g.b]}return gb[k]}
export const gunBounds=(name,kb)=>geomB(kb?'Karambit':name);
const thR={};export function charIcon(i,team,w=160,h=220){const s=studio(),ct=team=='CT',k=kindOf(i,ct),r=thR[k]||(thR[k]=new Rig(proto[k]));r.tint(...TINT(i,ct));if(i>4)band(r,ct);white(r.L);const g=makeGun(ct?'M4':'AK-47',null,null,[0,1,0,1]);white(g.userData.L);const d=g.userData.def;r.pose({vf:0,vr:0,phase:0,amp:0,crouch:0,pitch:-.25,air:0,t:0,kick:0,reload:0,two:1,st:ct?1:-1,gun:{out:ct?.39:.31,up:ct?.0:-.17,l:d.l,grip:grips(k,d.f)}});const p=new T.Group();p.add(r.root);g.position.copy(r.gun);g.rotation.set(-.25*-1*-1,Math.PI,0,'YXZ');g.rotation.x=-.25;p.add(g);bandPose(r);p.rotation.y=-.45;s.add(p);const cm=new T.PerspectiveCamera(24,w/h,.1,20);cm.position.set(0,1.15,4.75);cm.lookAt(0,.95,0);const o=snap(w,h,s,cm);s.remove(p);return o}
export const sunny=(x,y,z)=>!!W&&sunAt(x,y,z)>0;export const info=()=>({...stat,scale,quality,map:setMap.ms,rigs:rigs.size,gl:R.info.memory,prog:R.info.programs.length});export const effects=()=>fx;export const birds=()=>life;export const cover=()=>W;export const three=()=>({R,scene,cam,vmScene,vmCam,rigs,arms,sun,env});
// gets the shaders ready while the loading screen is up. they differ by where the picture is drawn to, so this has to
// aim at the same place as frame() does; and a driver that never answers must not keep anybody on the loading screen
export async function warm(){const hi=quality=='high';if(hi){post=post||makePost();sizePost(Math.max(320,innerWidth|0),Math.max(180,innerHeight|0))}
 R.setRenderTarget(hi?post.rt:null);const l=[R.compileAsync(scene,cam),R.compileAsync(vmScene,vmCam)];R.setRenderTarget(null);await Promise.race([Promise.all(l),new Promise(r=>setTimeout(r,8000))])}
export {partsOf,gunParts} from'./guns.js';

// for tools/grips.mjs
export const protoOf=()=>proto,GUNS=()=>GUN;
