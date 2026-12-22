// Hop Strike renderer. The game hands it a plain snapshot of the world every frame; nothing in here changes gameplay.
import {reduce,ready as lodReady} from'./lod.js';import {free,grips,blend,open,basis} from'./hands.js';
import * as T from'three';import {GLTFLoader} from'three/examples/jsm/loaders/GLTFLoader.js';import {MeshoptDecoder} from'three/examples/jsm/libs/meshopt_decoder.module.js';
import {WorldBuilder,LOOK,SCALE,roughOf} from'./world.js';import {worldMat,dynMat,lit,U} from'./mats.js';import {Proto,Rig} from'./rig.js';import {GUN,FILES,addGun,makeGun,skinKey,iconStart,iconDone} from'./guns.js';import {pose as cratePose} from'./crate.js';import {Fx} from'./fx.js';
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
 for(const n of TEX)mats[n]=worldMat({map:tx[n],normalMap:tx[n+'_n'],roughness:roughOf(n),metalness:n=='metal'?.25:n=='steel'?.35:0,normalScale:new T.Vector2(1,1),...(n=='leaf'?{side:T.DoubleSide}:{})});
 mats.plain=worldMat({roughness:.8});mats.wood2=worldMat({roughness:.9,side:T.DoubleSide});mats.glass=worldMat({roughness:.08,metalness:.6});mats.glow=new T.MeshBasicMaterial({vertexColors:true});mats.glow.color.setScalar(2.4);props.tx=tx}
// The sky is drawn straight to the screen: some small graphics chips (Mali, in Chromebooks and phones) garble a sky that is first painted into an off-screen cube. The clouds are an ordinary picture, see tools/clouds.mjs.
const SKYF=`varying highp vec3 d;uniform vec3 top,hor,haze,sunD,sunC;uniform float cl;uniform sampler2D clouds;
void main(){vec3 v=normalize(d);float y=max(v.y,1e-5);vec3 c=mix(hor,top,pow(y,.55));c=mix(haze,c,smoothstep(0.,.22,v.y));float s=clamp(dot(v,sunD),1e-4,1.);c+=sunC*((s>.95?pow(s,900.)*18.:0.)+pow(s,24.)*.22+pow(s,5.)*.1);
vec2 q=v.xz/(1.+y)*.48+.5;q.x*=.5;float k=texture2D(clouds,q).r*.75+.25,li=texture2D(clouds,q+vec2(.5,0.)).r*.5+.3;
if(v.y>.015){float m=smoothstep(.62-cl*.28,.95-cl*.22,k);c=mix(c,mix(vec3(.72,.76,.84),vec3(1.12,1.08,1.02),smoothstep(.35,.75,li))*1.05,m*smoothstep(.02,.2,v.y)*.85);}
if(v.y<0.)c=mix(haze,haze*.55,smoothstep(0.,.4,-v.y));gl_FragColor=vec4(clamp(c,0.,32.),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 ACESFilmicToneMapping( vec3 color ) {','vec3 ACESFilmicToneMapping( vec3 color ) {\n\tcolor*=vec3(1.1,1.,.85);');
export function init(canvas,opts={}){R=new T.WebGLRenderer({canvas,antialias:opts.quality=='medium',alpha:true,powerPreference:'high-performance',stencil:false});R.debug.checkShaderErrors=!!window.HS_DEBUG;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.02;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=false;R.autoClear=false;R.info.autoReset=false;R.setClearColor(0,0);
 cam=new T.PerspectiveCamera(74,1,.06,420);cam.rotation.order='YXZ';scene=new T.Scene();vmScene=new T.Scene();vmCam=new T.PerspectiveCamera(60,1,.01,10);
 sun=new T.DirectionalLight(0xffffff,3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.035;scene.add(sun,sun.target);vmSun=new T.DirectionalLight(0xffffff,3);vmScene.add(vmSun,vmSun.target);
 pm=new T.PMREMGenerator(R);fx=new Fx(scene);vmRoot=new T.Group();vmScene.add(vmRoot);
 // warm grade, applied to everything the player sees
 const fm=new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,map:fx.add.mesh.material.uniforms.map.value});props.flash=new T.Mesh(new T.PlaneGeometry(1,1),fm);{const u=props.flash.geometry.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,.5+u.getX(i)*.5,.5+u.getY(i)*.5)}fm.color.setRGB(4,2.6,1.2);props.flash.visible=false;vmScene.add(props.flash);
 buildProps();setQuality(opts.quality||'high')}
export function suggest(){try{const g=document.createElement('canvas').getContext('webgl2'),x=g.getExtension('WEBGL_debug_renderer_info'),n=x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):'';g.getExtension('WEBGL_lose_context')?.loseContext();if(/swiftshader|llvmpipe|basic render|mali|adreno|powervr|videocore/i.test(n)||navigator.deviceMemory<=4)return'low';return/intel|radeon\(tm\) (graphics|vega)|radeon graphics|vega \d/i.test(n)&&!/arc/i.test(n)?'medium':'high'}catch(e){return'medium'}}
const simple={};// Low swaps the map to a much cheaper lighting model
function matFor(m){const b=mats[m];if(quality!='low'||!b.isMeshStandardMaterial)return b;return simple[m]??=worldMat({map:b.map,side:b.side},true)}
// cut the map into blocks so the parts outside the view are never drawn
function chunks(g){const ix=g.index.array,P=g.attributes.position,C=44,out=new Map();if(ix.length<6000)return[g];for(let i=0;i<ix.length;i+=3){const k=Math.floor((P.getX(ix[i])+P.getX(ix[i+1])+P.getX(ix[i+2]))/3/C)+'_'+Math.floor((P.getZ(ix[i])+P.getZ(ix[i+1])+P.getZ(ix[i+2]))/3/C);let a=out.get(k);if(!a)out.set(k,a=[]);a.push(ix[i],ix[i+1],ix[i+2])}
 // tiny leftovers share one mesh
 const rest=[],r=[];const mk=a=>{const q=new T.BufferGeometry();for(const n in g.attributes)q.setAttribute(n,g.attributes[n]);q.setIndex(new T.BufferAttribute(P.count>65535?new Uint32Array(a):new Uint16Array(a),1));const b=new T.Box3(),v=new T.Vector3();for(const i of a)b.expandByPoint(v.fromBufferAttribute(P,i));q.boundingBox=b;q.boundingSphere=b.getBoundingSphere(new T.Sphere());r.push(q)};for(const a of out.values())if(a.length<900)for(const i of a)rest.push(i);else mk(a);if(rest.length)mk(rest);return r}
export function setQuality(q){quality=q;for(const o of props.world||[])if(o.userData.mk)o.material=matFor(o.userData.mk);stat.bad=0;document.body.dataset.gfx=q;for(const m of Object.values(mats))if(m.isMeshStandardMaterial){const u=m.userData;u.nm??=m.normalMap;m.normalMap=q=='low'?null:u.nm}scale=1;stat.lock=0;post=null;const sh=q!='low';sun.castShadow=sh;sun.shadow.mapSize.setScalar(q=='high'?2048:1536);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}R.shadowMap.needsUpdate=true;for(const m of Object.values(mats))m.needsUpdate=true}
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
export function setMap(no,theme,B,half){const key=no+":"+B.length+":"+(theme.look?theme.look.id:'');if(map===key&&W)return;const t0=performance.now();map=key;for(const o of props.world||[]){scene.remove(o);o.geometry.dispose()}props.world=[];const L={...(LOOK[no]||LOOK[0]),...(theme.look||{})};
 W=new WorldBuilder(no,theme,B,half);W.build();
 // broad colour variation and grime near the ground so big surfaces do not look stamped
 for(const m in W.g){const g=W.g[m];if(m=='glow'||m=='glass')continue;for(let i=0;i<g.p.length/3;i++){const x=g.p[i*3],y=g.p[i*3+1],z=g.p[i*3+2],v=.93+.07*Math.sin(x*.23+Math.sin(z*.17)*2)+.05*Math.sin(z*.31+x*.11+y*.4),gr=g.n[i*3+1]>.5?1:.8+.2*cl((y-W.floor(x+g.n[i*3]*.2,z+g.n[i*3+2]*.2))/1.3);for(let k=0;k<3;k++)g.c[i*3+k]*=v*gr}}
 const geo=W.bake();for(const m in geo)for(const part of chunks(geo[m])){const o=new T.Mesh(part,matFor(m));o.userData.mk=m;o.castShadow=m!='glow'&&m!='glass';o.receiveShadow=m!='glow';o.matrixAutoUpdate=false;scene.add(o);props.world.push(o)}
 const D=V(...L.sun).normalize();props.sunD=D;sun.color.setRGB(...L.sc);sun.intensity=3.5;vmSun.color.copy(sun.color);
 if(!sky){const m=new T.ShaderMaterial({side:T.DoubleSide,depthWrite:false,uniforms:{top:{value:V()},hor:{value:V()},haze:{value:V()},sunD:{value:V()},sunC:{value:V()},cl:{value:0},clouds:{value:props.clouds}},vertexShader:'varying highp vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',fragmentShader:SKYF}),g=new T.BoxGeometry(2,2,2);sky=new T.Mesh(g,m);sky.frustumCulled=false;sky.renderOrder=1000;props.envSky=new T.Scene();const e=new T.Mesh(g,m);e.frustumCulled=false;props.envSky.add(e)}
 {const u=sky.material.uniforms;u.top.value.set(...L.sky[0]);u.hor.value.set(...L.sky[1]).multiplyScalar(.92);u.haze.value.set(...L.haze);u.sunD.value.copy(D);u.sunC.value.set(...L.sc);u.cl.value=L.cloud}scene.add(sky);if(env)env.dispose();env=pm.fromScene(props.envSky);scene.environment=env.texture;vmScene.environment=env.texture;scene.environmentIntensity=.82;vmScene.environmentIntensity=.95;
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
function character(e,S,dt){let r=rigs.get(e);const ct=(e.look||e.team)=='CT',sk=e.skin|0;const kd=kindOf(sk,ct);if(!r||r.kd!==kd){if(r){scene.remove(r.rig.root);r.gun&&scene.remove(r.gun)}r={kd,rig:new Rig(proto[kd]),ph:Math.random()*6,amp:0,vf:0,vr:0,cr:0,pit:0,kick:0,x:e.x,z:e.z,sk:-1};rigs.set(e,r);scene.add(r.rig.root)}
 r.seen=stat.frames;const g=r.rig;if(r.sk!==sk||r.ct!==ct){r.sk=sk;r.ct=ct;g.tint(...TINT(sk,ct));if(sk>4)band(g,ct)}
 sample(g.L,e.x,(e.y||0)+1,e.z);
 if(e.dead){if(r.gun)r.gun.visible=false;if(e.rag){g.root.visible=true;g.root.position.set(0,0,0);g.root.rotation.y=0;if(!(e.rag.sleep>.7&&r.slept===e.rag)){g.rag(e.rag.P);if(e.rag.sleep>.7)r.slept=e.rag}bandPose(g)}else g.root.visible=false;return}
 r.slept=null;const hide=S.hide&&S.hide(e);g.root.visible=!hide;const yaw=e.yaw||0,dx=e.x-r.x,dz=e.z-r.z;r.x=e.x;r.z=e.z;let vx=dx/Math.max(dt,.001),vz=dz/Math.max(dt,.001);if(Math.hypot(vx,vz)>14)vx=vz=0;const s=Math.sin(yaw),c=Math.cos(yaw),f=-s*vx-c*vz,ri=c*vx-s*vz,a=1-Math.exp(-dt*12);r.vf+=(f-r.vf)*a;r.vr+=(ri-r.vr)*a;const sp=Math.hypot(r.vf,r.vr);r.amp+=(cl(sp/4.2)-r.amp)*a;r.ph+=dt*sp*Math.PI/(.6+sp*.16);
 r.cr+=((e.crouch||0)-r.cr)*a;r.pit+=((e.pit||0)-r.pit)*a;r.kick=Math.max(0,r.kick-dt*9);if(e.shotT&&e.shotT!==r.shotT){r.shotT=e.shotT;r.kick=1}if(hide){if(r.gun)r.gun.visible=false;return}
 const gi=e.gun??6,nm=S.W[gi][0],sk2=S.skinOf(e,gi),k=skinKey(nm,sk2,null);if(r.gk!==k){if(r.gun)scene.remove(r.gun);r.gun=makeGun(nm,sk2,null,S.bounds(gi),{far:true});r.gk=k;scene.add(r.gun)}r.gun.visible=true;const d=r.gun.userData.def;
 const sh=e.show;g.pose({show:sh,vf:r.vf,vr:r.vr,phase:r.ph,amp:r.amp,crouch:r.cr,pitch:cl(r.pit,-1.2,1.2),air:(e.y||0)>.05&&e.air,t:S.now/1000,kick:r.kick,reload:e.rel>0?cl(1-e.rel/2.2):0,two:!d.pis,st:d.pis?0:ct?1:-1,gun:sh?{out:sh.out,up:sh.up,l:d.l,pis:d.pis,two:d.two,grip:grips(kd,d.f)}:{out:d.pis?.5:ct?.39:.31,up:d.pis?.02:ct?.015:-.17,l:d.knife?[-.22,-.18,.12]:d.l,pis:d.pis,grip:grips(kd,d.f)}});
 g.root.position.set(e.x,e.y||0,e.z);g.root.rotation.y=yaw+Math.PI;g.root.updateMatrix();
 {const dd=Math.hypot(e.x-cam.position.x,e.z-cam.position.z)*cam.fov/75,fr=!e.show&&dd>(quality=='high'?9:quality=='low'?3.5:6)/* the rough model never close up */,G=fr?g.P.far:g.P.mesh.geometry;if(g.mesh.geometry!==G)g.mesh.geometry=G}
 bandPose(g);
 const o=r.gun;o.position.copy(g.gun).applyMatrix4(g.root.matrix);const rl=e.rel>0?cl(1-e.rel/2.2):0,rh=sm(rl/.15)*(1-sm((rl-.82)/.18));o.rotation.set(r.pit+rh*.22,yaw,-rh*.45,'YXZ');o.scale.setScalar(d.s||1);if(sh)o.rotation.set(sh.pit,yaw+sh.yaw,0,'YXZ');const mg=o.userData.parts.mag;if(mg){const go=sm((rl-.2)/.12)*(1-sm((rl-.48)/.14));mg.position.y=-go*.3;mg.visible=go<.97}Object.assign(o.userData.L,{r:g.L.r,g:g.L.g,b:g.L.b,a:g.L.a});r.mz=V(0,d.mz[1],d.mz[0]).multiplyScalar(d.s||1).applyEuler(o.rotation).add(o.position)}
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
 // bolt or pump worked after each shot
 if(v.cycle>0&&v.cycle<1){const c=v.cycle;if(P.pump){const s=Math.sin(sm((c-.15)/.6)*Math.PI);P.pump.position.z=s*.09;L.z+=s*.09;rx+=s*.03}else if(d.zoom&&nm!='Auto Sniper'){const s=sm((c-.15)/.2)*(1-sm((c-.75)/.2)),pu=sm((c-.32)/.16)*(1-sm((c-.55)/.16));rz-=s*.16;rx+=s*.05;x-=s*.02;if(P.bolt)P.bolt.position.z=pu*.07;v.rh=s;v.rp=pu}}
 // after raising a long gun the left hand works the charging handle, the way soldiers check a fresh weapon
 {const on=v.rack>0&&!d.pis&&!P.pump&&!P.cyl&&!d.zoom?v.rack:0,k=on?sm((on-.5)/.14)*(1-sm((on-.86)/.14)):0;vmIn.rk+=(k-vmIn.rk)*(1-Math.exp(-dt*30));if(vmIn.rk>.01){const k=vmIn.rk,pu=on?Math.sin(cl((on-.66)/.16)*Math.PI):0;L.lerp(V(-.02,d.mz[1]+.055,-.07+pu*.06),k);kR=k;rz+=k*.16;rx+=k*.05;x-=k*.02;z+=pu*.016;ry+=k*.06}
  if(P.slide&&v.rack>0&&d.pis){const c=sm((v.rack-.5)/.12)*(1-sm((v.rack-.8)/.1));P.slide.position.z=Math.max(P.slide.position.z,Math.sin(cl((v.rack-.62)/.18)*Math.PI)*.03);L.lerp(V(0,d.mz[1]+.025,.02),c);kR=c;rz+=c*.12}}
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
  else if(P.cyl){const o=sm((r-.06)/.12)*(1-sm((r-.82)/.1));rz+=o*.5;rx+=o*(.3+.25*sm((r-.14)/.06)*(1-sm((r-.34)/.08)));x-=o*.09;y+=o*.125;P.cyl.position.x-=o*.045;P.cyl.position.y-=o*.012;L.set(-.06,-.02-.16*sm((r-.2)/.1)*(1-sm((r-.42)/.1)),-.05);if(P.hammer)P.hammer.rotation.x=.4*o;kM=o}
  else if(P.pump){const n=5,u=cl((r-.12)/.72)*n,f=u%1,dn=u<n?Math.sin(f*Math.PI):0;rz-=h*.5;rx+=h*.22;ry+=h*.2;y+=h*.12;x-=h*.05;L.set(-.03,-.05-.16*dn*(r>.12?1:0),-.1+.05*dn);if(r>.86){const s=Math.sin(cl((r-.86)/.12)*Math.PI);P.pump.position.z=s*.09;L.set(...d.l);L.z+=s*.09}kM=h*(r>.12?1:0)*(1-sm((r-.82)/.05));if(r<=.12||r>.86)L.lerp(V(...d.l),r<=.12?1-sm(r/.12):0)}
  else{const mo=sm((r-.17)/.13),mi=sm((r-.45)/.17),gone=mo*(1-mi),big=nm=='LMG'||nm=='Auto Sniper';
   // bring the gun up and roll its belly towards the eye so the swap happens in view; tip it up to rack it at the end
   const rk=sm((r-.66)/.08)*(1-sm((r-.9)/.08)),sw=h*(1-rk*.75);rz-=sw*(d.pis?.42:nm=='P90'?-.2:.62);rx+=h*(d.pis?.34:.2)-rk*.1;ry+=sw*(d.pis?.22:.3);y+=h*(d.pis?.085:big?.115:.125)-rk*.03;x-=h*(d.pis?.05:.055);z-=h*.03;
   // weight: the gun jumps when the old magazine lets go, when the new one seats and when the bolt slams home
   const J=(t,k)=>r>t&&r<t+.16?Math.exp(-(r-t)*34)*Math.sin((r-t)*62)*k:0,j1=J(.18,.6),j2=J(.61,1.25),j3=J(.86,1);y+=j2*.022-j1*.012;rx+=j2*.07-j3*.06;rz+=j2*.07+j1*.05;z+=j3*.02;
   const M=P.mag,up=nm=='P90';if(M){const dir=up?[-.34,-.24,.16]:nm=='LMG'?[-.14,-.18,0]:d.pis?[0,-.34,.09]:[-.03,-.36,.04];M.position.set(dir[0]*(up?gone*gone:gone),dir[1]*(up?gone*gone:gone)+(up?Math.sin(gone*Math.PI)*.1:0),dir[2]*gone);M.rotation.x=up?0:-gone*.5;M.rotation.z=gone*.25;M.visible=gone<.985}
   const mag=magAt(d.f,P),hold=V(mag[0],mag[1],mag[2]-.05);if(M){M.updateMatrix();hold.applyMatrix4(M.matrix)}const k1=sm((r-.02)/.12)*(1-sm((r-.68)/.1));L.lerp(hold,k1);kM=k1;
   if(r>.7&&r<.95){const c=sm((r-.72)/.08)*(1-sm((r-.88)/.07));const ch=d.pis?V(0,d.mz[1]+.025,.02):V(-.02,d.mz[1]+.055,-.07);L.lerp(ch,c);kR=c;z+=Math.sin(cl((r-.76)/.1)*Math.PI)*.012;if(P.slide)P.slide.position.z=.034*c;rz+=c*.1}else if(P.slide&&r<.8)P.slide.position.z=v.empty||v.was?.034:0}}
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
 if(!d.knife){const tg=[x-x0,y-y0,z-z0,rx-rx0,ry-ry0,rz-rz0],on=r>0&&r<1||I>0&&I<1;if(vmSp.k!==vmKey){vmSp.k=vmKey;vmSp.p.fill(0);vmSp.v.fill(0)}const n=Math.max(1,Math.ceil(dt/.008)),q=dt/n,w_=on?19:15,zt=.82;for(let s=0;s<n;s++)for(let i=0;i<6;i++){vmSp.v[i]+=((tg[i]-vmSp.p[i])*w_*w_-2*zt*w_*vmSp.v[i])*q;vmSp.p[i]+=vmSp.v[i]*q}[x,y,z,rx,ry,rz]=[x0+vmSp.p[0],y0+vmSp.p[1],z0+vmSp.p[2],rx0+vmSp.p[3],ry0+vmSp.p[4],rz0+vmSp.p[5]]}
 // red sight inside the SG 556's scope: it sits on the middle of the screen, where the bullets go, like a real one
 {const on=d.dot?sm((a-.75)/.25)*(r>0&&r<1||I>0&&I<1?0:1):0;if(on&&!vmDot){const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');q.translate(128,128);q.strokeStyle=q.fillStyle='#ff2d1c';q.shadowColor='#ff2d1c';q.shadowBlur=8;q.lineWidth=7;q.beginPath();q.arc(0,0,84,0,7);q.stroke();for(let i=0;i<4;i++){q.rotate(Math.PI/2);q.fillRect(-3.5,84,7,30)}q.beginPath();q.arc(0,0,11,0,7);q.fill();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;vmDot=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));vmDot.renderOrder=99;vmDot.position.z=-.4;vmScene.add(vmDot)}if(vmDot){vmDot.visible=on>.01;vmDot.material.opacity=on;vmDot.scale.setScalar((d.s||1)*.8*.08*Math.tan(vmCam.fov*Math.PI/360))}}
 vmRoot.visible=true;const kd=kindOf(v.look|0,v.ct),lk=kd+(v.ct?'c':'t');if(arms.k!==lk){arms.k=lk;if(arms.rig)arms.rig.root.visible=false;let h=arms[kd];if(!h){h=arms[kd]=new Rig(proto[kd],{arms:true});h.root.rotation.y=Math.PI;vmScene.add(h.root)}arms.rig=h;h.tint(...TINT(v.look|0,v.ct))}
 // keep the whole thing inside the near range so it never pokes through walls; it is drawn in its own pass
 vmGun.position.set(x,y,z);vmGun.rotation.set(rx,ry,rz,'YXZ');vmGun.scale.setScalar(d.s||1);vmGun.updateMatrix();
 // hands: each one is a contact point on the gun plus a grip; blend between grips while the hand travels
 const M=vmGun.matrix,gq=vmGun.quaternion;
 // the whole arm follows the gun: the elbow hangs off the wrist and swings round with the gun's turn, the sleeve twists with its roll
 const ins=I>0&&I<1,aY=d.knife?(ins?ry-ry0-.32:0):vmSp.p[4],aX=d.knife?(ins?rx-rx0-.42:0):vmSp.p[3];
 const elbow=(p,e,rest,k)=>{const o=e.sub(V(x0+rest[0],y0+rest[1],z0+rest[2])),w=aY*(aY>0?.75:.55)*k;o.applyAxisAngle(V(1,0,0),-aX*.35*k).applyAxisAngle(V(0,1,0),w);return o.add(p)};kB=v.rh&&!d.pis?v.rh:0;
 const H=arms.rig,HP=H.P,sc=d.s||1,gr=grips(kd,d.f),place=w=>w.applyQuaternion(gq).add(vmGun.position);let noL=!!d.knife;
 {let g=gr.R;if(kB){const b=free('bolt',HP);g=blend(g,{...b,o:V(.05,d.mz[1]+.005,.05+v.rp*.07).multiplyScalar(sc).add(b.o)},kB)}v.rh=0;if(!d.knife&&v.kick>.2&&!kB)g={...g,F:[g.F[0].map((n,i)=>n+(i?.12:.04)),...g.F.slice(1)]};
  const p=place(g.o.clone()),q=gq.clone().multiply(g.q);H.arm('Right',p,{...g,q},elbow(p,d.knife?V(.5,-.46,.12):d.pis?V(.3,-.5,.02):V(.34,-.46,.2),[.02,-.04,.09],1).add(V(eR+vmIn.ex,vmIn.ey+Math.max(0,eR)*.25,-Math.max(0,eR)*1.1)))}
 // every left-hand pose is kept as an offset from the point it holds, so the hand can travel between them
 {const rel=(k,c)=>{const m=gr[k];return m.rel||(m.rel={...m,o:m.o.clone().sub(c.multiplyScalar(sc))})};let g=gr.L?rel('L',V(...d.l)):free('fore',HP);
  if(kM>0){let m=free('mag',HP);if(gr.M&&P.mag){const c=magAt(d.f,P),r=rel('M',V(c[0],c[1],c[2]-.05)),mq=P.mag.quaternion;m={...r,o:r.o.clone().applyQuaternion(mq),q:mq.clone().multiply(r.q)}}g=blend(g,m,kM)}if(kR>0)g=blend(g,free('rack',HP),kR);
  g=open(g,Math.max(kM*(1-kM),kR*(1-kR))*2.2);const p=place(L.multiplyScalar(sc).add(g.o)),q=gq.clone().multiply(g.q),el=V(-.06+(kM+kR>0?-.1*Math.max(kM,kR):0)+vmIn.ex,-.56+vmIn.ey,d.pis?.02:.06);if(ins&&!d.knife)elbow(p,el,d.l,.6);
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
 const G=vmGun.userData.L;sample(wctx,S.me.x,S.me.y+1.3,S.me.z);if(stat.frames%6==0)props.sv=sunAt(S.me.x,S.me.y+1.45,S.me.z);wctx.sun+=((props.sv??1)-wctx.sun)*.14;for(const q of[G,H.L]){q.r=wctx.r+(v.flash>0?.9:0);q.g=wctx.g+(v.flash>0?.6:0);q.b=wctx.b+(v.flash>0?.25:0);q.a=wctx.a;q.sun=wctx.sun*.85}
 const D=props.sunD.clone().applyQuaternion(cam.quaternion.clone().invert());vmSun.position.copy(D);vmSun.intensity=sun.intensity;return true}
// spins a part around an axis along the barrel that does not pass through the origin
function turnAbout(p,x,y,a){p.rotation.z=a;p.position.set(x-(x*Math.cos(a)-y*Math.sin(a)),y-(x*Math.sin(a)+y*Math.cos(a)),p.position.z)}
const magC={};function magAt(f,P){if(magC[f])return magC[f];let b=null;if(P.mag){b=new T.Box3();P.mag.children.forEach(m=>b.union(m.geometry.boundingBox))}const c=b?b.getCenter(V()):V(0,-.1,-.1);return magC[f]=[b?b.min.x:c.x,b?mixn(b.min.y,c.y,.5):c.y,c.z+.05]}
export const geom=name=>{const g=makeGun(name,null,null,[0,1,0,1]),out=[];let a=[9,9,9],b=[-9,-9,-9];g.traverse(o=>{if(o.isMesh){const p=o.geometry.attributes.position.array,i=o.geometry.index.array;out.push([p,i]);for(let j=0;j<i.length;j++)for(let k=0;k<3;k++){const v=p[i[j]*3+k];if(v<a[k])a[k]=v;if(v>b[k])b[k]=v}}});return{parts:out,a,b}};
// ---------- post: bloom, grade, vignette ----------
function makePost(){const o={},q=new T.PlaneGeometry(2,2),vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',mk=(fs,un)=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 u;\n'+fs,uniforms:un,depthTest:false,depthWrite:false,toneMapped:true});o.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);o.mesh=new T.Mesh(q);o.mesh.frustumCulled=false;o.sc=new T.Scene();o.sc.add(o.mesh);
 o.dn=mk('uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,mod(float(i),2.)*2.-1.);vec3 s=min(texture2D(t,u+o*p).rgb,vec3(12.));c+=s;}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.1,2.6,l),1.);}',{t:{value:null},p:{value:new T.Vector2()}});
 o.bl=mk('uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;c+=(texture2D(t,u+d*3.231).rgb+texture2D(t,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{t:{value:null},d:{value:new T.Vector2()}});
 o.fin=mk('uniform sampler2D t,b;uniform vec2 p;void main(){vec3 c=texture2D(t,u).rgb;vec3 n=(texture2D(t,u+vec2(p.x,0.)).rgb+texture2D(t,u-vec2(p.x,0.)).rgb+texture2D(t,u+vec2(0.,p.y)).rgb+texture2D(t,u-vec2(0.,p.y)).rgb)*.25;c=max(c+(c-n)*clamp(.35/(1.+dot(c,vec3(1.))),0.,.35),0.);c+=texture2D(b,u).rgb*.55;float l=dot(c,vec3(.25,.6,.15));c=mix(vec3(l),c,1.1);c*=mix(vec3(1.02,.99,.95),vec3(1.03,1.,.97),smoothstep(0.,.9,l));vec2 q=u-.5;c*=1.-dot(q,q)*.22;c=max(vec3(0.),mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.14));gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',{t:{value:null},b:{value:null},p:{value:new T.Vector2()}});return o}
function sizePost(w,h){if(post.w==w&&post.h==h)return;post.w=w;post.h=h;for(const k of['rt','a','b'])post[k]?.dispose();post.rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:4});const a=w>>2,b=h>>2;post.a=new T.WebGLRenderTarget(a,b,{type:T.HalfFloatType,depthBuffer:false});post.b=post.a.clone()}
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
 fx.step(dt,S,cam.position);const vm=viewmodel(S,dt);
 // shadow box follows the camera, snapped so edges do not crawl
 if(sun.castShadow&&(stat.frames%2==0||R.shadowMap.needsUpdate)){const D=props.sunD,r=quality=='high'?40:34,cx=c.x-Math.sin(c.yaw)*16,cz=c.z-Math.cos(c.yaw)*16,s=sun.shadow.camera,q=2*r/sun.shadow.mapSize.x;if(s.right!==r){s.left=s.bottom=-r;s.right=s.top=r;s.near=1;s.far=150;s.updateProjectionMatrix()}
  const rt=V().crossVectors(V(0,1,0),D).normalize(),up=V().crossVectors(D,rt),a=Math.round((cx*rt.x+cz*rt.z)/q)*q,e=Math.round((cx*up.x+cz*up.z+W.gy*up.y)/q)*q,f=cx*D.x+cz*D.z+W.gy*D.y;sun.target.position.set(0,0,0).addScaledVector(rt,a).addScaledVector(up,e).addScaledVector(D,f);sun.position.copy(sun.target.position).addScaledVector(D,75);R.shadowMap.needsUpdate=true}
 else if(!sun.castShadow){sun.position.copy(props.sunD).multiplyScalar(50);sun.target.position.set(0,0,0)}
 R.info.reset();const hi=quality=='high';if(hi){post=post||makePost();sizePost(w,h);R.setRenderTarget(post.rt)}else R.setRenderTarget(null);R.setScissorTest(false);R.setViewport(0,0,w,h);R.clear();R.render(scene,cam);if(vm){R.clearDepth();const bg=vmScene.background;R.render(vmScene,vmCam)}
 stat.draws=R.info.render.calls;stat.tris=R.info.render.triangles;
 if(hi){post.dn.uniforms.t.value=post.rt.texture;post.dn.uniforms.p.value.set(1/w,1/h);pass(post.dn,post.a);for(let i=0;i<3;i++){const k=1+i*1.4;post.bl.uniforms.t.value=post.a.texture;post.bl.uniforms.d.value.set(k/(w>>2),0);pass(post.bl,post.b);post.bl.uniforms.t.value=post.b.texture;post.bl.uniforms.d.value.set(0,k/(h>>2));pass(post.bl,post.a)}post.fin.uniforms.t.value=post.rt.texture;post.fin.uniforms.b.value=post.a.texture;post.fin.uniforms.p.value.set(1/w,1/h);R.setRenderTarget(null);pass(post.fin,null)}}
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
export const sunny=(x,y,z)=>!!W&&sunAt(x,y,z)>0;export const info=()=>({...stat,scale,quality,map:setMap.ms,rigs:rigs.size,gl:R.info.memory,prog:R.info.programs.length});export const effects=()=>fx;export const cover=()=>W;export const three=()=>({R,scene,cam,vmScene,vmCam,rigs,arms,sun,env});
export async function warm(){await R.compileAsync(scene,cam);await R.compileAsync(vmScene,vmCam)}
export {partsOf,gunParts} from'./guns.js';

// for tools/grips.mjs
export const protoOf=()=>proto,GUNS=()=>GUN;
