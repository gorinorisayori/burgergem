import * as T from'three';
const v4=()=>new T.Vector4(0,0,0,0),v3=()=>new T.Vector3();
// pl/pc/pn: short-lived lights in view space. wet: puddles, wa: also mark them for the reflection pass
export const U={time:{value:0},pl:{value:[v4(),v4(),v4()]},pc:{value:[v3(),v3(),v3()]},pn:{value:0},wet:{value:0},wa:{value:0},det:{value:null},mac:{value:null},dust:{value:new T.Vector4(.78,.7,.58,.6)},under:{value:new T.Vector3(.8,.74,.66)},
 // the dirt on the walls: its colour, how much of it
 grim:{value:new T.Vector4(.3,.26,.21,.5)},
 // what the walls under the plaster are made of: its picture, slopes, colour. lowK: repeats per metre (0: this map has none), how much of it shows
 /* on Low guns and people do not read a picture of the sky, six colours do: how it looks above, at the side and below, and the light that falls on something turned up, to the side or down */six:{value:Array.from({length:6},()=>new T.Vector3(.5,.5,.5))},
 low:{value:null},lowN:{value:null},lowC:{value:new T.Vector3(1,1,1)},lowK:{value:new T.Vector2()}};
const PLH='uniform vec4 uPL[3];uniform vec3 uPC[3];uniform float uPN;\n',PLF='if(uPN>.5)for(int i=0;i<3;i++){float w=uPL[i].w;if(w>0.){vec3 l=uPL[i].xyz+vViewPosition;float d2=dot(l,l)+.02;float k=max(0.,dot(normal,l)/sqrt(d2)*.8+.2)*w/(.7+d2*.5)*max(0.,1.-d2/(40.+w*18.));reflectedLight.directDiffuse+=uPC[i]*k*(diffuseColor.rgb*.75+.012);}}';
const plU=s=>Object.assign(s.uniforms,{uPL:U.pl,uPC:U.pc,uPN:U.pn});
const hook=(m,key,f)=>{m.onBeforeCompile=f;m.customProgramCacheKey=()=>key;return m};
// where the plaster is gone: broad patches, more of it near the ground, ragged at the edge. F: how worn it is here, T: from where on the stones show
const LOWC=`if(uLowK.x>0.&&abs(vWu)<.5){lowP=vec2(vWx>.5?vWp.x:vWp.z,vWp.y);vec3 m1=texture2D(uMac,lowP*.16+vec2(.13,.41)).rgb,m2=texture2D(uMac,lowP*1.1+vec2(.71,.17)).rgb;
float hh=max(vWear.x*4.,0.),F=(a.r-.5)*.6+(b.g-.5)*.26+(m1.r-.5)*1.05+(m1.b-.5)*.34+(m2.b-.5)*.13+(dtl.r-.5)*.03+.3*exp(-hh*1.1),T=uLowK.y+(1.-vWear.y)*1.4,w=clamp(fwidth(F)*.7,.003,.2);
lowS=smoothstep(T-w,T+w,F);lowH=smoothstep(T-.02,T+.02,F);float t2=T-.06-.2*m2.r*m1.g;pk*=1.-smoothstep(t2-w,t2+w,F);diffuseColor.rgb*=1.-.14*smoothstep(T-.04,T,F)*(1.-lowS);lowE=1.-.4*(1.-smoothstep(T,T+.045,F))*lowS;}`;
const LOWD=`if(uLowK.x>0.)diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(uLow,lowP*uLowK.x).rgb*uLowC*lowE,lowS);`;
// the stones have their own slopes, and the plaster ends in a lip a finger thick
const LOWN=`if(uLowK.x>0.){if(lowS>.01){vec3 q=texture2D(uLowN,lowP*uLowK.x).xyz*2.-1.;normal=normalize(mix(normal,normalize((viewMatrix*vec4(vWx>.5?vec3(q.x,q.y,0.):vec3(0.,q.y,q.x),0.)).xyz+nonPerturbedNormal*q.z),lowS));}
float hB=-.011*lowH;vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,nonPerturbedNormal),r2=cross(nonPerturbedNormal,sx);float dt=dot(sx,r1);normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(hB)*r1+dFdy(hB)*r2));}`;
// world surfaces: ambient light and lamp light come baked per vertex
// dk: the fine grain close to the eye: how often it repeats, how much light and dark, how rough
// mk: broad light and dark over whole walls (near, far), how much dust and dirt it collects. mask: the picture's alpha says where the paint still is
// low: this is plaster on a wall of stone. Where it has come off you see first the bare coat without paint, then the stones
export function worldMat({sway=0,dk=null,mk=[.2,.24,1],mask=0,low=0,mean=[.5,.5,.5],decal=0,onto=null,ontoN=null,ontoM=.5,...p},cheap=false){const M=p.map?1:0;return hook(cheap?new T.MeshLambertMaterial({vertexColors:true,...p}):new T.MeshStandardMaterial({vertexColors:true,metalness:0,...p}),(cheap?'cheap':'world')+M+(sway?'s':'')+(mask?'m':'')+(low?'l':'')+(decal?'d':'')+(onto?'o':''),s=>{plU(s);Object.assign(s.uniforms,{uTime:U.time,uWet:U.wet,uWA:U.wa,uDet:U.det,uMac:U.mac,uDust:U.dust,uUnder:U.under,uGrim:U.grim,uDk:{value:new T.Vector3(...(dk||[1,0,0]))},uMk:{value:new T.Vector3(...mk)},uMn:{value:new T.Vector3(...mean)}});if(low)Object.assign(s.uniforms,{uLow:U.low,uLowN:U.lowN,uLowC:U.lowC,uLowK:U.lowK});if(onto)Object.assign(s.uniforms,{uOnto:{value:onto},uOntoN:{value:ontoN},uOntoM:{value:ontoM}});
 s.vertexShader='attribute vec4 bake;attribute vec2 wear;varying vec4 vBake;varying vec3 vWp;varying float vWu;varying vec2 vWear;uniform float uTime;\n'+(onto?'attribute vec2 wuv;varying vec2 vWuv;varying float vWx;\n':low?'varying float vWx;\n':'')+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBake=bake;vWp=position;vWu=normal.y;vWear=wear;'+(onto?'vWuv=wuv;vWx=abs(normal.z);':low?'vWx=abs(normal.z);':'')+(sway?'{float k=clamp(position.y*.3-.4,0.,1.);transformed.x+=k*(sin(uTime*1.25+position.x*.5+position.z*.35)*.1+sin(uTime*3.1+position.z*1.7)*.025);transformed.z+=k*cos(uTime*1.05+position.z*.5)*.08;transformed.y+=k*sin(uTime*1.7+position.x*1.3)*.035;}':''));
 let f=`varying vec4 vBake;varying vec3 vWp;varying float vWu;varying vec2 vWear;uniform float uWet,uWA;uniform sampler2D uDet,uMac;uniform vec3 uDk,uMk,uUnder,uMn;uniform vec4 uDust,uGrim;\n${PLH}float wetK=0.,hsD=0.,hsF=0.;
float wh(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*4375.85);}float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1.,0.)),f.x),mix(wh(i+vec2(0.,1.)),wh(i+vec2(1.,1.)),f.x),f.y);}\n`+s.fragmentShader;
 if(low)f='uniform sampler2D uLow,uLowN;uniform vec3 uLowC;uniform vec2 uLowK;varying float vWx;float lowS=0.,lowH=0.,lowE=1.;vec2 lowP=vec2(0.);\n'+f;
 // paint on a wall: the bricks and bumps under it show through
 if(onto)f='uniform sampler2D uOnto,uOntoN;uniform float uOntoM;varying vec2 vWuv;varying float vWx;\n'+f.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=clamp(mix(1.,dot(texture2D(uOnto,vWuv).rgb,vec3(.3,.59,.11))/uOntoM,.8),.3,1.5);').replace('#include <normal_fragment_maps>',cheap?'#include <normal_fragment_maps>':'#include <normal_fragment_maps>\n{vec3 b=texture2D(uOntoN,vWuv).xyz*2.-1.;normal=normalize((viewMatrix*vec4(vWx>.5?vec3(b.x,b.y,0.):vec3(0.,b.y,b.x),0.)).xyz+normal*b.z);}');
 // paint, then the big slow changes, then what the wind blew into the corners
 const LC=low?cheap?LOWC.replace('+(dtl.r-.5)*.03',''):LOWC:'',LD=low?LOWD:'';
 if(!decal)f=f.replace('#include <color_fragment>',M?`
{vec2 q=abs(vWu)>.6?vWp.xz*.073:vec2((vWp.x+vWp.z)*.069,vWp.y*.069+.31);vec3 a=texture2D(uMac,q).rgb,b=texture2D(uMac,${cheap?'(abs(vWu)>.5?q*.23:q*vec2(2.7,.17))':'q*.23'}+vec2(.37,.11)).rgb;
${mask?'float al=diffuseColor.a,pk=mix(1.,al,clamp(vWear.y*smoothstep(.34,.95,a.g*.7+b.g*.45)*1.25,0.,1.));hsF=(1.-al)*pk;diffuseColor.rgb=mix(diffuseColor.rgb,uMn,hsF);'+LC+'diffuseColor.rgb*=mix(uUnder*min(1.,max(vColor.r,max(vColor.g,vColor.b))*1.06),vColor.rgb,pk);'+LD+'diffuseColor.a=1.;':'diffuseColor.rgb*=vColor.rgb;'}diffuseColor.rgb*=1.+(a.r-.5)*uMk.x+(b.r-.5)*uMk.y;
${cheap?/* the dirt of a war without one more look into a picture: on walls the slow changes (b) are pulled long, so they run down */`if(abs(vWu)<.5){float gr=min(.14+clamp((b.r*.6+a.r*.25+b.b*.15-.47)*4.6,0.,.62)+max(0.,.95-vWear.x*4.6)*(a.b*.6+b.r*.6),.94)*uGrim.a;diffuseColor.rgb*=1.-gr*(1.-uGrim.rgb);}`:`{float gr,pt=a.r*.55+b.r*.45;if(abs(vWu)<.5){float sx=vWp.x+vWp.z;vec3 s1=texture2D(uMac,vec2(sx*.21+.17,vWp.y*.013+.4)).rgb,s2=texture2D(uMac,vec2(sx*.83+.6,vWp.y*.03+.1)).rgb;float up=max(vWear.x*4.,0.);
gr=.12+smoothstep(.44,.62,s1.r*.6+s2.b*.22+pt*.2)*.5+smoothstep(.48,.64,pt*.8+a.b*.2)*.5+exp(-up*1.1)*(.2+.9*smoothstep(.3,.6,a.b*.5+s2.r*.5))*.8;}else gr=smoothstep(.47,.66,pt*.7+a.b*.3)*.32;
gr=clamp(gr*uGrim.a,0.,.94);float gl=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(gl),gr*.4)*mix(vec3(1.),uGrim.rgb,gr);}`}
float r=a.b*.6+a.g*.25+b.b*.15,h=vWear.x*4.;hsD=(vWu>.6?smoothstep(.98,.5,vBake.a+(r-.5)*.62):clamp(exp(-h*3.2)*smoothstep(.3,.62,r+exp(-h*9.)*.45)*1.15,0.,1.))*uDust.a*uMk.z;
float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,uDust.rgb*(.62+.5*l),clamp(hsD,0.,.94));}`:'#include <color_fragment>');
 if(!cheap)f=f.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
if(uWet>0.&&vWu>.95){float n=wn(vWp.xz*.24)*.65+wn(vWp.xz*.71+7.)*.35;wetK=smoothstep(.5,.6,n)*uWet*smoothstep(.4,.62,vBake.a);float dk=smoothstep(.36,.56,n)*uWet*smoothstep(.4,.62,vBake.a);diffuseColor.rgb*=1.-.5*dk;roughnessFactor=mix(roughnessFactor*(1.-.3*dk),.045,wetK);}`)
  .replace('#include <map_fragment>','#include <map_fragment>\n'+(M?'vec3 dtl=texture2D(uDet,vMapUv*uDk.x).rgb;diffuseColor.rgb*=1.+(dtl.r-.5)*uDk.y*2.;':'')).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(M&&p.normalMap?'normal=normalize(normal+tbn*vec3((dtl.gb-.5)*uDk.z*2.,0.));float hsG=max(hsD*.6,hsF*.9);if(hsG>.02)normal=normalize(mix(normal,nonPerturbedNormal,hsG));':'')+(low?LOWN:'')+'if(wetK>0.)normal=normalize(mix(normal,nonPerturbedNormal,wetK));')
  .replace('#include <dithering_fragment>','#include <dithering_fragment>\n'+(decal?'':'gl_FragColor.a=1.-wetK*uWA;'));
 // leaves let the light through: seen from below they are as bright as on top
 if(sway)f=f.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(mix(normal,vNormal,.85));');
 s.fragmentShader=f.replace('#include <aomap_fragment>',PLF+'reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*vBake.a+vBake.rgb*diffuseColor.rgb*.55;reflectedLight.indirectSpecular*=vBake.a*vBake.a;')})}
// shallow water: two layers of ripples that drift past each other, clear when you look down, a mirror when you look along it
export function waterMat(cheap=false){const p={vertexColors:true,transparent:true,depthWrite:false};return hook(cheap?new T.MeshLambertMaterial(p):new T.MeshStandardMaterial({...p,roughness:.07,metalness:0}),'water'+(cheap?1:0),s=>{plU(s);Object.assign(s.uniforms,{uTime:U.time,uDet:U.det});
 s.vertexShader='attribute vec4 bake;varying vec4 vBake;varying vec3 vWp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBake=bake;vWp=position;');
 s.fragmentShader='varying vec4 vBake;varying vec3 vWp;uniform float uTime;uniform sampler2D uDet;'+PLH+s.fragmentShader.replace('#include <normal_fragment_maps>',`vec2 r1=texture2D(uDet,vWp.xz*.11+uTime*vec2(.012,.007)).gb-.5,r2=texture2D(uDet,vWp.zx*.19-uTime*vec2(.009,.014)).gb-.5;vec3 wn=normalize(vec3(r1.x+r2.y,2.6,r1.y+r2.x));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);`)
  .replace('#include <aomap_fragment>',PLF+'reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*vBake.a+vBake.rgb*diffuseColor.rgb*.55;reflectedLight.indirectSpecular*=vBake.a;')
  .replace('#include <opaque_fragment>',`${cheap?'':'float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),4.);diffuseColor.a=mix(.55,.96,fr);outgoingLight=mix(outgoingLight,outgoingLight*1.25,fr);'}\n#include <opaque_fragment>`)})}
// moving things: one baked-light value for the whole object, set just before it draws. ext: more shader code of its own {key, u, pars, vp, vs, map, rough, nrm, end}
const dynFrag='reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*uBake.a+uBake.rgb*diffuseColor.rgb*.55;reflectedLight.indirectSpecular=reflectedLight.indirectSpecular*(.15+.85*uBake.a)+uBake.rgb*mix(vec3(.04),diffuseColor.rgb,metalnessFactor)*.4;reflectedLight.directDiffuse*=uSun;reflectedLight.directSpecular*=uSun;';
// Low: the same light for less. Colours of the sky instead of its picture, and a plain formula for the shine
let LO=false;const DYN=new Set();export const dynLow=v=>{if(LO===v)return;LO=v;for(const r of DYN){const m=r.deref();if(m)m.needsUpdate=true;else DYN.delete(r)}};
const LOENV=`uniform vec3 uSix[6];
#ifdef USE_ENVMAP
float loY(vec3 v){return dot(viewMatrix[1].xyz,v);}
vec3 loI(float y){return mix(uSix[4],y>0.?uSix[3]:uSix[5],abs(y));}
vec3 getIBLIrradiance(const in vec3 normal){return PI*loI(loY(normal))*envMapIntensity;}
vec3 getIBLRadiance(const in vec3 viewDir,const in vec3 normal,const in float roughness){float y=loY(reflect(-viewDir,normal)),e=.06+roughness*.45;return mix(mix(uSix[2],mix(uSix[1],uSix[0],sqrt(max(y,0.))),smoothstep(-e,e,y)),loI(y),roughness*roughness)*envMapIntensity;}
#endif
`,LOLIT=`#include <lights_physical_pars_fragment>
void RE_Direct_Low(const in IncidentLight L,const in vec3 P,const in vec3 N,const in vec3 V,const in vec3 C,const in PhysicalMaterial M,inout ReflectedLight o){vec3 c=saturate(dot(N,L.direction))*RECIPROCAL_PI*L.color,h=normalize(L.direction+V);float nh=saturate(dot(N,h)),lh=saturate(dot(L.direction,h)),a=M.roughness*M.roughness,q=a*a,d=nh*nh*(q-1.)+1.;
o.directDiffuse+=c*M.diffuseContribution*.95;o.directSpecular+=c*M.specularColorBlended*(q/(d*d*max(.1,lh*lh)*(M.roughness*4.+2.)));}
void RE_IndirectDiffuse_Low(const in vec3 I,const in vec3 P,const in vec3 N,const in vec3 V,const in vec3 C,const in PhysicalMaterial M,inout ReflectedLight o){o.indirectDiffuse+=I*RECIPROCAL_PI*M.diffuseContribution;}
void RE_IndirectSpecular_Low(const in vec3 R,const in vec3 I,const in vec3 K,const in vec3 P,const in vec3 N,const in vec3 V,const in vec3 C,const in PhysicalMaterial M,inout ReflectedLight o){vec4 r=M.roughness*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a=min(r.x*r.x,exp2(-9.28*saturate(dot(N,V))))*r.x+r.y;vec2 b=vec2(-1.04,1.04)*a+r.zw;
o.indirectSpecular+=R*(M.specularColorBlended*b.x+b.y)*(1.+M.specularColorBlended*(1./max(.2,b.x+b.y)-1.));o.indirectDiffuse+=I*RECIPROCAL_PI*M.diffuseContribution*.95;}
#undef RE_Direct
#undef RE_IndirectDiffuse
#undef RE_IndirectSpecular
#define RE_Direct RE_Direct_Low
#define RE_IndirectDiffuse RE_IndirectDiffuse_Low
#define RE_IndirectSpecular RE_IndirectSpecular_Low
`;
export function dynMat(base,{tint=null,tintK=0,face=null,skin=null,ext=null}={}){const m=base.clone(),u={uBake:{value:new T.Vector4(0,0,0,1)},uSun:{value:1},uTint:{value:new T.Color(...(tint||[1,1,1]))},uTintK:{value:tintK},uFace:{value:new T.Vector2(...(face||[0,0]))},uTime:U.time,uGlow:{value:1}};
 if(skin)Object.assign(u,{skL:{value:skin.L},skR:{value:skin.R},stk:{value:skin.S},skB:{value:new T.Vector4(...skin.b)},skK:{value:skin.k},skHue:{value:skin.hue||0},skG:{value:skin.gloss??.5}});
 if(ext)Object.assign(u,ext.u);const X=ext||{};m.userData.u=u;
 DYN.add(new WeakRef(m));const key='dyn'+(m.userData.glass?'g'+m.userData.glass[0]:'')+(tint?1:0)+(skin?2:0)+(m.map?4:0)+(m.normalMap?8:0)+(X.key||''),done=hook(m,key,s=>{Object.assign(s.uniforms,u);plU(s);
  if(m.userData.glass)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`{vec3 sp=totalSpecular*vec3(${m.userData.glass.map(v=>v.toFixed(2)).join()})*1.25;float a=clamp(.016+dot(sp,vec3(.34)),0.,.86);outgoingLight=sp/max(a,.016);diffuseColor.a=a;}\n#include <opaque_fragment>`);
  s.vertexShader='varying vec3 vO,vOn;\n'+(X.vp||'')+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vOn=normal;'+(X.vs||''));
  s.fragmentShader=PLH+'uniform vec4 uBake;uniform float uSun,uTintK,uTime,uGlow;uniform vec3 uTint;uniform vec2 uFace;varying vec3 vO,vOn;\n'+(X.pars||'')+'\n'+(skin?`uniform sampler2D skL,skR,stk;uniform vec4 skB;uniform float skK,skHue,skG;float gSkin=0.;
vec3 hueRot(vec3 c,float a){const vec3 k=vec3(.57735);float s=sin(a),q=cos(a);return c*q+cross(k,c)*s+k*dot(k,c)*(1.-q);}\n`:'')+s.fragmentShader
   .replace('#include <map_fragment>','#include <map_fragment>\n'+(tint?`{float l=dot(diffuseColor.rgb,vec3(.3,.59,.11)),k=uTintK*(vO.y>uFace.x&&vO.y<uFace.y?0.:1.);diffuseColor.rgb=mix(diffuseColor.rgb,uTint*(.25+l*1.9)*.9,k);}`:'')+(skin?`{vec2 uv=vec2((vO.z-skB.x)/(skB.y-skB.x),(vO.y-skB.z)/(skB.w-skB.z));float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));float r=step(0.,vOn.x);vec4 cc=mix(texture2D(skL,uv),texture2D(skR,vec2(1.-uv.x,uv.y)),r);vec3 c=cc.rgb/max(cc.a,.001);
if(skHue>0.)c=clamp(hueRot(c,uTime*skHue+uv.x*4.),0.,1.);gSkin=skK*cc.a;diffuseColor.rgb=mix(diffuseColor.rgb,c*(.5+.9*smoothstep(0.,.35,l)),gSkin);
vec2 sv=vec2(r>.5?1.-uv.x:uv.x,clamp(uv.y,.004,.996)*.5+(r>.5?0.:.5));vec4 q=texture2D(stk,sv)*step(.2,abs(vOn.x));diffuseColor.rgb=mix(diffuseColor.rgb,q.rgb/max(q.a,.001),q.a);gSkin=max(gSkin,q.a);}`:''))
   .replace('#include <color_fragment>','#include <color_fragment>\n'+(X.map||'')).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(LO&&X.fine?'':X.nrm||''))
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(X.rough||'')+(skin?'roughnessFactor=mix(roughnessFactor,clamp(.62-skG*.36,.2,.7),gSkin*.8);':''))
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n'+(skin?'metalnessFactor=mix(metalnessFactor,clamp(skG*.45,0.,.5),gSkin*.85);':''))
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=uGlow;')
   .replace('#include <aomap_fragment>',(X.end||'')+dynFrag+PLF);
  if(LO){s.uniforms.uSix=U.six;s.fragmentShader=s.fragmentShader.replace('#include <envmap_physical_pars_fragment>',LOENV).replace('#include <lights_physical_pars_fragment>',LOLIT)}});
 m.customProgramCacheKey=()=>key+(LO?'L':'');return done}
// gives a mesh its own baked light even when the material is shared
export function lit(o,L){o.onBeforeRender=(r,s,c,g,m)=>{const u=m.userData.u;if(u){u.uBake.value.set(L.r,L.g,L.b,L.a);u.uSun.value=L.sun??1;u.uGlow.value=L.gl??1;m.uniformsNeedUpdate=true}};return o}
