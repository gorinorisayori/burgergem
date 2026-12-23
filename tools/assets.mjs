// Bakes source GLBs into small game-ready files in src/assets.  node tools/assets.mjs <folder with the source GLBs> [only]
import fs from'fs';import path from'path';import sharp from'sharp';import {Document} from'@gltf-transform/core';
import {normals,weld,simplify,prune,dedup,textureCompress,meshopt,metalRough} from'@gltf-transform/functions';
import {MeshoptSimplifier,MeshoptEncoder,MeshoptDecoder} from'meshoptimizer';import {io,mul} from'./glb.mjs';
await MeshoptSimplifier.ready;await MeshoptEncoder.ready;await MeshoptDecoder.ready;io.registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder});
const SRC=process.argv[2],ONLY=process.argv[3],OUT='src/assets';fs.mkdirSync(OUT,{recursive:true});
const FIT=JSON.parse(fs.readFileSync('tools/gunfit.json')),LEG=JSON.parse(fs.readFileSync('src/legacy-guns.json'));
const inb=(c,a,b)=>c.a.every((v,k)=>v>=a[k])&&c.b.every((v,k)=>v<=b[k]);
// which connected pieces move: (component bounds in gun space, node name) -> part name
const PART={
 Deagle:()=>'body',C4:()=>'body',
 'SG 556':c=>c.a[1]<-.06&&c.b[1]<.06&&c.b[2]<-.04?'mag':'body',G3A3:(c,n)=>/013/.test(n)?'mag':'body',Barrett:()=>'body',
 'AK-47':c=>inb(c,[-.1,-.3,-.31],[.1,.045,-.08])?'mag':'body',
 AWP:(c)=>inb(c,[-.05,-.07,-.18],[.04,.06,-.05])&&c.b[1]-c.a[1]>.08?'mag':c.b[0]>.045&&c.b[1]<.1&&c.a[2]>-.2&&c.b[2]<.06?'bolt':'body',
 Glock:(c,n)=>/022/.test(n)?'slide':/024/.test(n)?'mag':'body',
 USP:(c,n)=>/^slide|^sights/.test(n)?'slide':/^magazine/.test(n)?'mag':'body',
 Revolver:(c,n)=>/chamber|bullet|projectile/.test(n)?'cyl':/hammer/.test(n)?'hammer':'body',
 LMG:(c,n)=>/^mag|bullet|projectile/.test(n)?'mag':'body',
 P90:(c,n)=>/translucent/.test(n)||c.a[1]>.1&&c.b[1]<.14&&c.a[2]>-.37&&c.b[2]<.0&&c.n>60?'mag':'body',
 Shotgun:c=>inb(c,[-.05,-.06,-.5],[.05,.065,-.09])&&c.b[2]-c.a[2]>.3?'pump':'body',
 Scout:c=>c.b[0]>.03&&c.b[2]-c.a[2]<.3&&c.a[2]>-.2?'bolt':c.b[1]<.03&&c.a[2]>-.17&&c.b[2]<-.02?'mag':'body',
 MP5:c=>c.b[1]<.06&&c.a[1]<-.1&&c.b[2]<-.08&&c.b[2]-c.a[2]<.2?'mag':'body',
 Uzi:c=>c.b[1]<-.1&&c.a[1]<-.2?'mag':'body',KARAMBIT:()=>'body',Knife:()=>'body',
 Galil:(c,n)=>/magazine/.test(n)?'mag':'body',
 'Zeus x27':()=>'body','Rocket Launcher':c=>{if(process.env.RPGDBG)console.log('part',c.a.map(v=>v.toFixed(3)).join(),c.b.map(v=>v.toFixed(3)).join(),c.n);return c.b[2]<-.17?'rocket':'body'},'Tec-9':(c,n)=>/^(13|16|17|18|19|21)_/.test(n)?'mag':/^5_/.test(n)?'slide':'body'};
const TRIS={C4:9000,Galil:15000,'SG 556':13000,G3A3:13000,Barrett:13000,'AK-47':15000,AWP:14000,P90:12000,Scout:12000,LMG:13000,Shotgun:11000,'Tec-9':9000};
function components(pos,idx){const n=pos.length/3,key=new Map(),rep=new Int32Array(n);for(let i=0;i<n;i++){const k=`${pos[i*3].toFixed(5)},${pos[i*3+1].toFixed(5)},${pos[i*3+2].toFixed(5)}`;if(!key.has(k))key.set(k,i);rep[i]=key.get(k)}
 const p=Int32Array.from({length:n},(_,i)=>i),f=i=>{while(p[i]!=i){p[i]=p[p[i]];i=p[i]}return i};for(let i=0;i<idx.length;i+=3){const a=f(rep[idx[i]]);for(const j of[1,2]){const b=f(rep[idx[i+j]]);if(a!=b)p[b]=a}}
 const C=new Map();for(let i=0;i<idx.length;i+=3){const r=f(rep[idx[i]]);let c=C.get(r);if(!c)C.set(r,c={n:0,a:[9,9,9],b:[-9,-9,-9],tri:[]});c.n++;c.tri.push(idx[i],idx[i+1],idx[i+2]);for(const j of[0,1,2])for(let k=0;k<3;k++){const v=pos[idx[i+j]*3+k];c.a[k]=Math.min(c.a[k],v);c.b[k]=Math.max(c.b[k],v)}}return[...C.values()]}
const norm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
async function finish(doc,file,tris,size){doc.createBuffer();const count=()=>doc.getRoot().listMeshes().flatMap(m=>m.listPrimitives()).reduce((s,p)=>s+p.getIndices().getCount()/3,0);
 await doc.transform(prune({keepExtras:true}),dedup(),weld());const n0=count();if(tris&&n0>tris){await doc.transform(simplify({simplifier:MeshoptSimplifier,ratio:tris/n0,error:.004}));if(count()>tris*1.6)await doc.transform(simplify({simplifier:MeshoptSimplifier,ratio:tris/count(),error:.02}))}
 await doc.transform(prune({keepExtras:true}),textureCompress({encoder:sharp,targetFormat:'webp',resize:[size,size],quality:84,slots:/^(?!metallicRoughness)/}),textureCompress({encoder:sharp,targetFormat:'webp',resize:[size/2,size/2],quality:80,slots:/metallicRoughness/}),meshopt({encoder:MeshoptEncoder,level:'medium'}));
 const b=await io.writeBinary(doc);fs.writeFileSync(`${OUT}/${file}.glb`,b);console.log(file.padEnd(10),Math.round(n0),'->',Math.round(count()),'tris',(b.length/1024|0)+'KB',doc.getRoot().listNodes().map(n=>n.getName()).join(' '))}
async function gun(name,file,fit,slug){const src=await io.read(path.join(SRC,file));if(src.getRoot().listExtensionsUsed().some(e=>/SpecularGloss/.test(e.extensionName)))await src.transform(metalRough());await src.transform(normals({overwrite:false}));
 const doc=new Document(),scene=doc.createScene(),tex=new Map(),mats=new Map(),buf=doc.createBuffer();
 const T=t=>{if(!t)return null;if(!tex.has(t))tex.set(t,doc.createTexture(t.getName()).setImage(t.getImage()).setMimeType(t.getMimeType()));return tex.get(t)};
 const Mt=m=>{if(!mats.has(m)){const q=doc.createMaterial(m.getName()).setBaseColorFactor(m.getBaseColorFactor()).setRoughnessFactor(m.getRoughnessFactor()).setMetallicFactor(m.getMetallicFactor()).setBaseColorTexture(T(m.getBaseColorTexture())).setNormalTexture(T(m.getNormalTexture())).setMetallicRoughnessTexture(T(m.getMetallicRoughnessTexture()));mats.set(m,q)}return mats.get(m)};
 const parts={};
 for(const n of src.getRoot().listNodes()){const me=n.getMesh();if(!me)continue;const M=n.getWorldMatrix();for(const p of me.listPrimitives()){const A=p.getAttribute('POSITION'),NA=p.getAttribute('NORMAL'),UA=p.getAttribute('TEXCOORD_0'),c=A.getCount(),pos=new Float32Array(c*3),nor=new Float32Array(c*3),uv=new Float32Array(c*2),e=[0,0,0];
   const R=fit.R,t=fit.t,f=v=>R.map((r,i)=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]+t[i]),det=M[0]*(M[5]*M[10]-M[6]*M[9])-M[4]*(M[1]*M[10]-M[2]*M[9])+M[8]*(M[1]*M[6]-M[2]*M[5]);
   for(let i=0;i<c;i++){A.getElement(i,e);const P=f(mul(M,e));pos.set(P,i*3);NA.getElement(i,e);const w=[M[0]*e[0]+M[4]*e[1]+M[8]*e[2],M[1]*e[0]+M[5]*e[1]+M[9]*e[2],M[2]*e[0]+M[6]*e[1]+M[10]*e[2]];nor.set(norm(R.map(r=>r[0]*w[0]+r[1]*w[1]+r[2]*w[2])),i*3);if(UA){const u=[0,0];UA.getElement(i,u);uv.set(u,i*2)}}
   const ix=p.getIndices(),idx=ix?Uint32Array.from(ix.getArray()):Uint32Array.from({length:c},(_,i)=>i);if(det<0)for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+1]]=[idx[i+1],idx[i]];
   for(const C of components(pos,idx)){if(fit.skip&&fit.skip(C,n.getName(),p.getMaterial()?.getName()||''))continue;const part=PART[name](C,n.getName(),p.getMaterial()?.getName()),m=Mt(p.getMaterial());((parts[part]??=new Map()).get(m)??parts[part].set(m,[]).get(m)).push({C,pos,nor,uv})}}}
 for(const k in parts){const mesh=doc.createMesh(k);scene.addChild(doc.createNode(k).setMesh(mesh));for(const[m,list]of parts[k]){const P=[],N=[],U=[],I=[];for(const{C,pos,nor,uv}of list){const map=new Map();for(const v of C.tri){if(!map.has(v)){map.set(v,P.length/3);P.push(...pos.subarray(v*3,v*3+3));N.push(...nor.subarray(v*3,v*3+3));U.push(uv[v*2],uv[v*2+1])}I.push(map.get(v))}}
   const ac=(t,a)=>doc.createAccessor().setType(t).setArray(a).setBuffer(buf);mesh.addPrimitive(doc.createPrimitive().setAttribute('POSITION',ac('VEC3',new Float32Array(P))).setAttribute('NORMAL',ac('VEC3',new Float32Array(N))).setAttribute('TEXCOORD_0',ac('VEC2',new Float32Array(U))).setIndices(ac('SCALAR',new Uint32Array(I))).setMaterial(m))}}
 await finish(doc,slug,TRIS[name]||0,fit.size||1024)}
// guns whose source GLB is gone: old embedded shape + box-projected UVs so the engine can add metal/polymer detail
async function legacy(name,slug){const doc=new Document(),scene=doc.createScene(),buf=doc.createBuffer(),mesh=doc.createMesh('body');scene.addChild(doc.createNode('body').setMesh(mesh));let mag=null;
 LEG[name].forEach((g,gi)=>{const dec=(s,T)=>{const b=Buffer.from(s,'base64');return new T(Uint8Array.from(b).buffer)},P=Float32Array.from(dec(g.p,Int16Array),v=>v/20000),N=Float32Array.from(dec(g.n,Int8Array),v=>v/127),I=dec(g.t,Uint16Array);
  const lum=g.col[0]*.3+g.col[1]*.59+g.col[2]*.11,mat=doc.createMaterial('detail'+gi).setBaseColorFactor([...g.col.map(v=>Math.pow(Math.max(.0,v),1.6)),1]).setMetallicFactor(g.gl>.3?.85:.1).setRoughnessFactor(g.gl>.3?.38:.62);
  for(const C of components(P,I)){const isMag=name=='M4'?C.b[1]<.03&&C.a[1]<-.1&&C.b[2]<-.08&&C.a[2]>-.3:name=='Deagle'?false:false;let tm=mesh;if(isMag){if(!mag){mag=doc.createMesh('mag');scene.addChild(doc.createNode('mag').setMesh(mag))}tm=mag}
   const p=[],n=[],u=[],i2=[];for(const v of C.tri){const q=P.subarray(v*3,v*3+3),m=N.subarray(v*3,v*3+3),a=m.map(Math.abs);p.push(...q);n.push(...m);u.push(...(a[0]>=a[1]&&a[0]>=a[2]?[q[2],q[1]]:a[1]>=a[2]?[q[2],q[0]]:[q[0],q[1]]).map(x=>x*7));i2.push(i2.length)}
   const ac=(t,a)=>doc.createAccessor().setType(t).setArray(a).setBuffer(buf);tm.addPrimitive(doc.createPrimitive().setAttribute('POSITION',ac('VEC3',new Float32Array(p))).setAttribute('NORMAL',ac('VEC3',new Float32Array(n))).setAttribute('TEXCOORD_0',ac('VEC2',new Float32Array(u))).setIndices(ac('SCALAR',new Uint32Array(i2))).setMaterial(mat))}});
 const{join}=await import('@gltf-transform/functions');await doc.transform(join());await finish(doc,slug,name=='M4'?12000:0,1024)}
// soldiers: every material packed into one atlas so each character is a single draw call
async function soldier(file,slug,tris,weights){const doc=await io.read(path.join(SRC,file));for(const a of doc.getRoot().listAnimations())a.dispose();const prims=[];for(const n of doc.getRoot().listNodes())if(n.getMesh())for(const p of n.getMesh().listPrimitives())prims.push([n,p]);
 const mats=[...new Set(prims.map(p=>p[1].getMaterial()))],key=m=>m.getBaseColorTexture(),uniq=[...new Set(mats.map(key))],S=2048;
 const big=uniq.filter(t=>mats.some(m=>key(m)==t&&weights.test(m.getName()))),small=uniq.filter(t=>!big.includes(t));const slot=new Map();let i=0;for(const t of big.slice(0,2))slot.set(t,[i++*1024,0,1024]);const rest=[...big.slice(2),...small];rest.forEach((t,j)=>slot.set(t,[(j%4)*512,1024+(j>>2)*512,512]));console.log(slug,'materials',mats.map(m=>m.getName()).join(),'slots',slot.size);
 const layer=async(get,bg,fix)=>{const comp=[];for(const t of uniq){const m=mats.find(m=>key(m)==t),im=get(m),[x,y,s]=slot.get(t);if(!im){if(fix){comp.push({input:{create:{width:s,height:s,channels:3,background:fix(m)}},left:x,top:y})}continue}comp.push({input:await sharp(im.getImage()).resize(s,s,{fit:'fill'}).removeAlpha().png().toBuffer(),left:x,top:y})}return sharp({create:{width:S,height:S,channels:3,background:bg}}).composite(comp).png().toBuffer()};
 const C=await layer(m=>m.getBaseColorTexture(),{r:90,g:90,b:80}),Nn=await layer(m=>m.getNormalTexture(),{r:128,g:128,b:255}),Rr=await layer(m=>m.getMetallicRoughnessTexture(),{r:255,g:215,b:0},m=>({r:255,g:215,b:0}));
 const at={POSITION:[],NORMAL:[],TEXCOORD_0:[],JOINTS_0:[],WEIGHTS_0:[]},I=[];let off=0,out=0;for(const[n,p]of prims){const[sx,sy,ss]=slot.get(key(p.getMaterial())),c=p.getAttribute('POSITION').getCount();for(const k in at){const A=p.getAttribute(k),e=[];for(let i=0;i<c;i++){A.getElement(i,e);if(k=='TEXCOORD_0'){let[u,v]=e;if(u<-.01||u>1.01||v<-.01||v>1.01)out++;u-=Math.floor(Math.min(u,.99999));v-=Math.floor(Math.min(v,.99999));const pad=2/ss;u=pad+u*(1-2*pad);v=pad+v*(1-2*pad);at[k].push((sx+u*ss)/S,(sy+v*ss)/S)}else at[k].push(...e)}}const ix=p.getIndices().getArray();for(const v of ix)I.push(v+off);off+=c}console.log(' uv outside 0-1:',out,'of',off);
 const buf=doc.getRoot().listBuffers()[0],ac=(t,a)=>doc.createAccessor().setType(t).setArray(a).setBuffer(buf),mat=doc.createMaterial('soldier').setMetallicFactor(1).setRoughnessFactor(1).setBaseColorTexture(doc.createTexture('c').setImage(C).setMimeType('image/png')).setNormalTexture(doc.createTexture('n').setImage(Nn).setMimeType('image/png')).setMetallicRoughnessTexture(doc.createTexture('r').setImage(Rr).setMimeType('image/png'));
 const mesh=doc.createMesh('soldier').addPrimitive(doc.createPrimitive().setMaterial(mat).setIndices(ac('SCALAR',new Uint32Array(I))).setAttribute('POSITION',ac('VEC3',new Float32Array(at.POSITION))).setAttribute('NORMAL',ac('VEC3',new Float32Array(at.NORMAL))).setAttribute('TEXCOORD_0',ac('VEC2',new Float32Array(at.TEXCOORD_0))).setAttribute('JOINTS_0',ac('VEC4',new Uint16Array(at.JOINTS_0))).setAttribute('WEIGHTS_0',ac('VEC4',new Float32Array(at.WEIGHTS_0))));
 const keep=prims[0][0];for(const[n]of prims)if(n!=keep)n.setMesh(null);const old=keep.getMesh();keep.setMesh(mesh).setName('soldier');old.dispose();
 await finish(doc,slug,tris,2048)}
const back=(k,y,z)=>({R:[[-k,0,0],[0,k,0],[0,0,-k]],t:[0,y,z]});
const JOBS={
 // skins that are a gun model of their own, lined up with the normal gun
 ak47gold:()=>gun('AK-47','gold_ak-47_-_game_ready_assault_rifle_weapon.glb',{R:[[0,0,1.057],[0,1.057,0],[-1.057,0,0]],t:[0,-.04,-.1805]},'ak47gold'),
 ak47print:()=>gun('AK-47','ak-47_prinstream__csgo_2.glb',{R:[[-0.010784,0,-0.025829],[0,0.02799,0],[0.025829,0,-0.010784]],t:[-.2609,.1405,.2684]},'ak47print'),
 awpdragon:()=>gun('AWP','original_awp__dragon_lore.glb',back(.95,-.155,.123),'awpdragon'),ak47:()=>gun('AK-47',FIT['AK-47'].file,FIT['AK-47'],'ak47'),awp:()=>gun('AWP','awp.glb',FIT.AWP,'awp'),glock:()=>gun('Glock','glock.glb',FIT.Glock,'glock'),karambit:()=>gun('KARAMBIT','karambit.glb',FIT.KARAMBIT,'karambit'),lmg:()=>gun('LMG','lmg.glb',FIT.LMG,'lmg'),mp5:()=>gun('MP5','mp5.glb',FIT.MP5,'mp5'),p90:()=>gun('P90','p90_final.glb',FIT.P90,'p90'),revolver:()=>gun('Revolver','revolver.glb',FIT.Revolver,'revolver'),shotgun:()=>gun('Shotgun','spas_shotgun.glb',FIT.Shotgun,'shotgun'),scout:()=>gun('Scout','steur_scout.glb',FIT.Scout,'scout'),uzi:()=>gun('Uzi','usi.glb',FIT.Uzi,'uzi'),usp:()=>gun('USP','usp_9mm_reworked.glb',FIT.USP,'usp'),
 // knife lies along (1,1,0) in its file: rotate the blade to -z, edge down, 0.33 m long, origin in the handle
 knife:()=>{const k=.33/2.2,q=Math.SQRT1_2;return gun('Knife','combat_knife(1).glb',{R:[[0,0,k],[k*q,-k*q,0],[-k*q,-k*q,0]],t:[0,.02,-.06]},'knife')},
 // these face +z in their files: turn around, scale to real length, put the top of the grip at the origin
 // Galil by MilotoR1 (CC-BY 4.0): lies along x with the muzzle at +x
 galil:()=>gun('Galil','imi_galil_weapon.glb',{R:[[0,0,.1146],[0,.1146,0],[-.1146,0,0]],t:[0,-.178,-.135],size:768,skip:c=>c.a[0]>.017&&c.a[2]>-.28&&c.b[2]<-.17&&c.b[1]<.066/* the folded carry handle sat where the fingers go */},'galil'),
g3a3:()=>gun('G3A3','g3a3_3d_model.glb',back(.2125,-.2295,-.0956),'g3a3'),barrett:()=>gun('Barrett','m82a1_barret.glb',back(.84,.074,-.35),'barrett'),
 m4:()=>legacy('M4','m4'),
 // the file holds the gun twice, put together and taken apart (names ending in .001 or .002): only the first is used
 tec9:()=>gun('Tec-9','tec-9.glb',{...back(.00054,.016,-.166),skip:(c,n)=>/\.\d/.test(n)},'tec9'),
 // the rifle lies along +y with its top towards -z in the file
 sg556:()=>gun('SG 556','sg556.glb',{R:[[-1.28,0,0],[0,0,-1.28],[0,-1.28,0]],t:[-.0115,-.005,.12],skip:(c,n,m)=>/glass|lens/.test(m)},'sg556'),// Desert Eagle by mibalsk (CC-BY 4.0): muzzle at -z like the old one, scaled and moved onto the old model's box so grips and aim still fit
 deagle:()=>gun('Deagle','deagle_mibalsk.glb',{R:[[.15336,0,0],[0,.15103,.02663],[0,-.02663,.15103]],t:[.3273,.41213,.10565]},'deagle')/* nose 10° down like the old one, turned about the grip */,
 // C4 by ByapY (CC-BY 4.0): lies flat with its long side along z in the file; turned so the long side is x, sized like the old bomb, bottom at y=0
 c4:()=>gun('C4','c4_byapy.glb',{R:[[0,0,.0353],[0,.0353,0],[-.0353,0,0]],t:[.0272,.0475,-.0047]},'c4'),
 // CS2 viewmodel, skinning baked flat first (rest pose): muzzle +z in the file, grip top about (0,.107,-.02)
 zeus:()=>gun('Zeus x27','zeus.glb',back(.85,-.091,-.017),'zeus'),
 // RPG-7: lies along x with the warhead at -x; origin at the top of the trigger grip; the warhead is its own part for the reload
 rpg:()=>gun('Rocket Launcher','rpg.glb',{R:[[0,0,-.55],[0,.55,0],[.55,0,0]],t:[0,.022,.06]},'rpg'),
 ct:()=>soldier('rigged_and_textured_mid-poly_soldier.glb','ct',15000,/^(Top|Bottom)mat/)};
for(const j in JOBS)if(!ONLY||ONLY.split(',').includes(j))await JOBS[j]();
