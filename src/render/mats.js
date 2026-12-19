import * as T from'three';
export const U={time:{value:0}};
const hook=(m,key,f)=>{m.onBeforeCompile=f;m.customProgramCacheKey=()=>key;return m};
// world surfaces: ambient light and lamp light come baked per vertex
export function worldMat(p,cheap=false){return hook(cheap?new T.MeshLambertMaterial({vertexColors:true,...p}):new T.MeshStandardMaterial({vertexColors:true,metalness:0,...p}),(cheap?'cheap':'world')+(p.map?1:0),s=>{
 s.vertexShader='attribute vec4 bake;varying vec4 vBake;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBake=bake;');
 s.fragmentShader='varying vec4 vBake;\n'+s.fragmentShader.replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*vBake.a+vBake.rgb*diffuseColor.rgb*.55;reflectedLight.indirectSpecular*=vBake.a*vBake.a;')})}
// moving things: one baked-light value for the whole object, set just before it draws
const dynFrag='reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*uBake.a+uBake.rgb*diffuseColor.rgb*.55;reflectedLight.indirectSpecular=reflectedLight.indirectSpecular*(.15+.85*uBake.a)+uBake.rgb*mix(vec3(.04),diffuseColor.rgb,metalnessFactor)*.4;reflectedLight.directDiffuse*=uSun;reflectedLight.directSpecular*=uSun;';
export function dynMat(base,{tint=null,tintK=0,face=null,skin=null}={}){const m=base.clone(),u={uBake:{value:new T.Vector4(0,0,0,1)},uSun:{value:1},uTint:{value:new T.Color(...(tint||[1,1,1]))},uTintK:{value:tintK},uFace:{value:new T.Vector2(...(face||[0,0]))},uTime:U.time};
 if(skin)Object.assign(u,{skL:{value:skin.L},skR:{value:skin.R},stk:{value:skin.S},skB:{value:new T.Vector4(...skin.b)},skK:{value:skin.k},skHue:{value:skin.hue||0},skG:{value:skin.gloss??.5}});
 m.userData.u=u;
 return hook(m,'dyn'+(tint?1:0)+(skin?2:0)+(m.map?4:0)+(m.normalMap?8:0),s=>{Object.assign(s.uniforms,u);
  s.vertexShader='varying vec3 vO,vOn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vOn=normal;');
  s.fragmentShader='uniform vec4 uBake;uniform float uSun,uTintK,uTime;uniform vec3 uTint;uniform vec2 uFace;varying vec3 vO,vOn;\n'+(skin?`uniform sampler2D skL,skR,stk;uniform vec4 skB;uniform float skK,skHue,skG;float gSkin=0.;
vec3 hueRot(vec3 c,float a){const vec3 k=vec3(.57735);float s=sin(a),q=cos(a);return c*q+cross(k,c)*s+k*dot(k,c)*(1.-q);}\n`:'')+s.fragmentShader
   .replace('#include <map_fragment>','#include <map_fragment>\n'+(tint?`{float l=dot(diffuseColor.rgb,vec3(.3,.59,.11)),k=uTintK*(vO.y>uFace.x&&vO.y<uFace.y?0.:1.);diffuseColor.rgb=mix(diffuseColor.rgb,uTint*(.25+l*1.9)*.9,k);}`:'')+(skin?`{vec2 uv=vec2((vO.z-skB.x)/(skB.y-skB.x),(vO.y-skB.z)/(skB.w-skB.z));float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));float r=step(0.,vOn.x);vec4 cc=mix(texture2D(skL,uv),texture2D(skR,vec2(1.-uv.x,uv.y)),r);vec3 c=cc.rgb/max(cc.a,.001);
if(skHue>0.)c=clamp(hueRot(c,uTime*skHue+uv.x*4.),0.,1.);gSkin=skK*cc.a;diffuseColor.rgb=mix(diffuseColor.rgb,c*(.5+.9*smoothstep(0.,.35,l)),gSkin);
vec2 sv=vec2(r>.5?1.-uv.x:uv.x,clamp(uv.y,.004,.996)*.5+(r>.5?0.:.5));vec4 q=texture2D(stk,sv)*step(.2,abs(vOn.x));diffuseColor.rgb=mix(diffuseColor.rgb,q.rgb/max(q.a,.001),q.a);gSkin=max(gSkin,q.a);}`:''))
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(skin?'roughnessFactor=mix(roughnessFactor,clamp(.62-skG*.36,.2,.7),gSkin*.8);':''))
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n'+(skin?'metalnessFactor=mix(metalnessFactor,clamp(skG*.45,0.,.5),gSkin*.85);':''))
   .replace('#include <aomap_fragment>',dynFrag)})}
// gives a mesh its own baked light even when the material is shared
export function lit(o,L){o.onBeforeRender=(r,s,c,g,m)=>{const u=m.userData.u;if(u){u.uBake.value.set(L.r,L.g,L.b,L.a);u.uSun.value=L.sun??1;m.uniformsNeedUpdate=true}};return o}
