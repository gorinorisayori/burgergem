import * as T from'three';
const v4=()=>new T.Vector4(0,0,0,0),v3=()=>new T.Vector3();
// pl/pc/pn: short-lived lights in view space. wet: puddles, wa: also mark them for the reflection pass
export const U={time:{value:0},pl:{value:[v4(),v4(),v4()]},pc:{value:[v3(),v3(),v3()]},pn:{value:0},wet:{value:0},wa:{value:0},det:{value:null}};
const PLH='uniform vec4 uPL[3];uniform vec3 uPC[3];uniform float uPN;\n',PLF='if(uPN>.5)for(int i=0;i<3;i++){float w=uPL[i].w;if(w>0.){vec3 l=uPL[i].xyz+vViewPosition;float d2=dot(l,l)+.02;float k=max(0.,dot(normal,l)/sqrt(d2)*.8+.2)*w/(.7+d2*.5)*max(0.,1.-d2/(40.+w*18.));reflectedLight.directDiffuse+=uPC[i]*k*(diffuseColor.rgb*.75+.012);}}';
const plU=s=>Object.assign(s.uniforms,{uPL:U.pl,uPC:U.pc,uPN:U.pn});
const hook=(m,key,f)=>{m.onBeforeCompile=f;m.customProgramCacheKey=()=>key;return m};
// world surfaces: ambient light and lamp light come baked per vertex
// dk: the fine grain close to the eye: how often it repeats, how much light and dark, how rough
export function worldMat({sway=0,dk=null,...p},cheap=false){return hook(cheap?new T.MeshLambertMaterial({vertexColors:true,...p}):new T.MeshStandardMaterial({vertexColors:true,metalness:0,...p}),(cheap?'cheap':'world')+(p.map?1:0)+(sway?'s':''),s=>{plU(s);Object.assign(s.uniforms,{uTime:U.time,uWet:U.wet,uWA:U.wa,uDet:U.det,uDk:{value:new T.Vector3(...(dk||[1,0,0]))}});
 s.vertexShader='attribute vec4 bake;varying vec4 vBake;varying vec3 vWp;varying float vWu;uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBake=bake;vWp=position;vWu=normal.y;'+(sway?'{float k=clamp(position.y*.3-.4,0.,1.);transformed.x+=k*(sin(uTime*1.25+position.x*.5+position.z*.35)*.1+sin(uTime*3.1+position.z*1.7)*.025);transformed.z+=k*cos(uTime*1.05+position.z*.5)*.08;transformed.y+=k*sin(uTime*1.7+position.x*1.3)*.035;}':''));
 s.fragmentShader=`varying vec4 vBake;varying vec3 vWp;varying float vWu;uniform float uWet,uWA;uniform sampler2D uDet;uniform vec3 uDk;\n${PLH}float wetK=0.;
float wh(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*4375.85);}float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1.,0.)),f.x),mix(wh(i+vec2(0.,1.)),wh(i+vec2(1.,1.)),f.x),f.y);}\n`+(cheap?s.fragmentShader:s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
if(uWet>0.&&vWu>.95){float n=wn(vWp.xz*.24)*.65+wn(vWp.xz*.71+7.)*.35;wetK=smoothstep(.5,.6,n)*uWet*smoothstep(.4,.62,vBake.a);float dk=smoothstep(.36,.56,n)*uWet*smoothstep(.4,.62,vBake.a);diffuseColor.rgb*=1.-.5*dk;roughnessFactor=mix(roughnessFactor*(1.-.3*dk),.045,wetK);}`)
  .replace('#include <map_fragment>','#include <map_fragment>\n'+(p.map?'vec3 dtl=texture2D(uDet,vMapUv*uDk.x).rgb;diffuseColor.rgb*=1.+(dtl.r-.5)*uDk.y*2.;':'')).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(p.map&&p.normalMap?'normal=normalize(normal+tbn*vec3((dtl.gb-.5)*uDk.z*2.,0.));':'')+'if(wetK>0.)normal=normalize(mix(normal,nonPerturbedNormal,wetK));')
  .replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.a=1.-wetK*uWA;')).replace('#include <aomap_fragment>',PLF+'reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*vBake.a+vBake.rgb*diffuseColor.rgb*.55;reflectedLight.indirectSpecular*=vBake.a*vBake.a;')})}
// moving things: one baked-light value for the whole object, set just before it draws
const dynFrag='reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*uBake.a+uBake.rgb*diffuseColor.rgb*.55;reflectedLight.indirectSpecular=reflectedLight.indirectSpecular*(.15+.85*uBake.a)+uBake.rgb*mix(vec3(.04),diffuseColor.rgb,metalnessFactor)*.4;reflectedLight.directDiffuse*=uSun;reflectedLight.directSpecular*=uSun;';
export function dynMat(base,{tint=null,tintK=0,face=null,skin=null}={}){const m=base.clone(),u={uBake:{value:new T.Vector4(0,0,0,1)},uSun:{value:1},uTint:{value:new T.Color(...(tint||[1,1,1]))},uTintK:{value:tintK},uFace:{value:new T.Vector2(...(face||[0,0]))},uTime:U.time,uGlow:{value:1}};
 if(skin)Object.assign(u,{skL:{value:skin.L},skR:{value:skin.R},stk:{value:skin.S},skB:{value:new T.Vector4(...skin.b)},skK:{value:skin.k},skHue:{value:skin.hue||0},skG:{value:skin.gloss??.5}});
 m.userData.u=u;
 return hook(m,'dyn'+(tint?1:0)+(skin?2:0)+(m.map?4:0)+(m.normalMap?8:0),s=>{Object.assign(s.uniforms,u);plU(s);
  s.vertexShader='varying vec3 vO,vOn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vOn=normal;');
  s.fragmentShader=PLH+'uniform vec4 uBake;uniform float uSun,uTintK,uTime,uGlow;uniform vec3 uTint;uniform vec2 uFace;varying vec3 vO,vOn;\n'+(skin?`uniform sampler2D skL,skR,stk;uniform vec4 skB;uniform float skK,skHue,skG;float gSkin=0.;
vec3 hueRot(vec3 c,float a){const vec3 k=vec3(.57735);float s=sin(a),q=cos(a);return c*q+cross(k,c)*s+k*dot(k,c)*(1.-q);}\n`:'')+s.fragmentShader
   .replace('#include <map_fragment>','#include <map_fragment>\n'+(tint?`{float l=dot(diffuseColor.rgb,vec3(.3,.59,.11)),k=uTintK*(vO.y>uFace.x&&vO.y<uFace.y?0.:1.);diffuseColor.rgb=mix(diffuseColor.rgb,uTint*(.25+l*1.9)*.9,k);}`:'')+(skin?`{vec2 uv=vec2((vO.z-skB.x)/(skB.y-skB.x),(vO.y-skB.z)/(skB.w-skB.z));float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));float r=step(0.,vOn.x);vec4 cc=mix(texture2D(skL,uv),texture2D(skR,vec2(1.-uv.x,uv.y)),r);vec3 c=cc.rgb/max(cc.a,.001);
if(skHue>0.)c=clamp(hueRot(c,uTime*skHue+uv.x*4.),0.,1.);gSkin=skK*cc.a;diffuseColor.rgb=mix(diffuseColor.rgb,c*(.5+.9*smoothstep(0.,.35,l)),gSkin);
vec2 sv=vec2(r>.5?1.-uv.x:uv.x,clamp(uv.y,.004,.996)*.5+(r>.5?0.:.5));vec4 q=texture2D(stk,sv)*step(.2,abs(vOn.x));diffuseColor.rgb=mix(diffuseColor.rgb,q.rgb/max(q.a,.001),q.a);gSkin=max(gSkin,q.a);}`:''))
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(skin?'roughnessFactor=mix(roughnessFactor,clamp(.62-skG*.36,.2,.7),gSkin*.8);':''))
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n'+(skin?'metalnessFactor=mix(metalnessFactor,clamp(skG*.45,0.,.5),gSkin*.85);':''))
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=uGlow;')
   .replace('#include <aomap_fragment>',dynFrag+PLF)})}
// gives a mesh its own baked light even when the material is shared
export function lit(o,L){o.onBeforeRender=(r,s,c,g,m)=>{const u=m.userData.u;if(u){u.uBake.value.set(L.r,L.g,L.b,L.a);u.uSun.value=L.sun??1;u.uGlow.value=L.gl??1;m.uniformsNeedUpdate=true}};return o}
