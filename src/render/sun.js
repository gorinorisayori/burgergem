// The sun and its shadows. Two maps side by side in one picture: a sharp one around the player and a wide one further out.
import * as T from'three';import {SunLight} from'three/examples/jsm/lights/SunLight.js';import {SunLightShadow} from'three/examples/jsm/lights/SunLightShadow.js';
const rt=new T.Vector3(),up=new T.Vector3(),D=new T.Vector3(),c=new T.Vector3(),m=new T.Matrix4(),Y=new T.Vector3(0,1,0);
// The wide picture is slow to draw and the map never moves, so it is kept: it is only drawn again after walking or turning a good way.
// People are put on top each time, and the few spots where they stood are first filled in again from a copy without people.
class Shadow extends SunLightShadow{
 constructor(){super();this.r=[11,50];this.at=new T.Vector3();this.yaw=0;this.wide=new T.Vector3(1e9,0,0);this.D0=new T.Vector3();this.far=true;this.busy=false;this.spots=[];this.copy=null;const F=this._frustums,S=new T.Sphere(),v=new T.Vector3();
  this.F=[F[0],/* thin things leave no shadow in the wide picture */{intersectsObject:o=>!!o.userData.mk&&!o.userData.fine&&F[1].intersectsObject(o)},
   {intersectsObject:o=>{if(!o.userData.man||!o.boundingSphere)return false;S.copy(o.boundingSphere).applyMatrix4(o.matrixWorld);if(!F[1].intersectsSphere(S))return false;v.copy(S.center).applyMatrix4(this._matrices[0]);const q=S.radius/this.r[0]*.5,k=this.mapSize.x;if(Math.abs(v.x*2-.5)+q<.41&&Math.abs(v.y-.5)+q<.41)return false;/* the sharp picture has all of it */
    v.copy(S.center).applyMatrix4(this._matrices[1]);const e=S.radius/this.r[1]*.5*k+3,x=v.x*2*k,y=v.y*k,b=[Math.max(k,Math.floor(x-e)),Math.max(0,Math.floor(y-e)),Math.min(2*k,Math.ceil(x+e)),Math.min(k,Math.ceil(y+e))];if(b[2]<=b[0]||b[3]<=b[1])return false;this.spots.push(b);return true}}]}
 // called before every drawing: what has to be done again?
 plan(R,x,y,z,yaw,dir){if(!this.R){this.R=R;const f=R.shadowMap.render;R.shadowMap.render=(...a)=>{const g=R.getContext(),v=R.vmPass;/* the gun is drawn into a sliver of the depth range, its shadow is not */if(v)g.depthRange(0,1);this.busy=true;try{f.apply(R.shadowMap,a)}finally{this.busy=false;if(v)g.depthRange(0,.025)}}}
  this.at.set(x,y,z);this.yaw=yaw;const a=x-Math.sin(yaw)*14,b=z-Math.cos(yaw)*14,w=this.wide;this.far=this.nocopy||!this.map||this.map.height!=this.mapSize.y||!this.copy||!this.D0.equals(dir)||Math.hypot(a-w.x,b-w.z)>10||Math.abs(y-w.y)>3;if(this.far){w.set(a,y,b);this.D0.copy(dir)}this.jobs=this.far?[0,1,2]:[0,2]}
 fresh(){this.wide.x=1e9}
 getViewportCount(){return this.busy?this.jobs.length:2}
 getCamera(i=0){return this._cameras[this.busy&&this.jobs[i]?1:this.busy?0:i]}
 getFrustum(i=0){return this.busy?this.F[this.jobs[i]]:this._frustums[i]}
 getViewport(i=0){if(!this.busy)return this._viewports[i];const j=this.jobs[i];if(j==2)this.refill();return this._viewports[j?1:0]}
 refill(){const R=this.R,g=R.getContext(),n=this.mapSize.x,P=R.properties,B=g.DEPTH_BUFFER_BIT,a=P.get(this.map).__webglFramebuffer;R.state.setScissorTest(false);
  if(!this.copy||this.copy.width!=n){this.copy?.depthTexture.dispose();this.copy?.dispose();const d=new T.DepthTexture(n,n,T.UnsignedIntType);d.format=T.DepthFormat;this.copy=new T.WebGLRenderTarget(n,n,{depthTexture:d});R.initRenderTarget(this.copy);R.state.bindFramebuffer(g.FRAMEBUFFER,null);R.state.bindFramebuffer(g.FRAMEBUFFER,a)}
  const b=P.get(this.copy).__webglFramebuffer;if(this.far){g.bindFramebuffer(g.DRAW_FRAMEBUFFER,b);g.blitFramebuffer(n,0,2*n,n,0,0,n,n,B,g.NEAREST);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,a);if(this.ok===undefined){this.ok=g.getError()==0;this.nocopy=!this.ok}}
  else if(this.spots.length){g.bindFramebuffer(g.READ_FRAMEBUFFER,b);for(const[x,y,X,Y]of this.spots)g.blitFramebuffer(x-n,y,X-n,Y,x,y,X,Y,B,g.NEAREST);g.bindFramebuffer(g.READ_FRAMEBUFFER,a)}this.spots.length=0}
 // two boxes along the sun's direction, moved in whole pixels so the edges stand still
 updateMatrices(light){D.setFromMatrixPosition(light.matrixWorld).normalize();rt.crossVectors(Y,D).normalize();up.crossVectors(D,rt);const n=this.mapSize.x,inset=4/n;m.makeBasis(rt,up,D);if(this.map){this.map.scissor.set(0,0,n,n);this.map.scissorTest=!this.far}
  for(let i=0;i<(this.far?2:1);i++){const r=this.r[i],q=2*r/(n*(1-2*inset));this._viewports[i].set(i+inset,inset,1-2*inset,1-2*inset);if(i)c.copy(this.wide);else c.set(this.at.x-Math.sin(this.yaw)*6.5,this.at.y,this.at.z-Math.cos(this.yaw)*6.5);
   const a=Math.round(c.dot(rt)/q)*q,b=Math.round(c.dot(up)/q)*q,d=c.dot(D),k=this._cameras[i];k.position.set(0,0,0).addScaledVector(rt,a).addScaledVector(up,b).addScaledVector(D,d+(i?86:42));k.quaternion.setFromRotationMatrix(m);k.left=k.bottom=-r;k.right=k.top=r;k.near=1;k.far=i?180:76;k.coordinateSystem=this.camera.coordinateSystem;k._reversedDepth=this.camera._reversedDepth;k.updateProjectionMatrix();k.updateMatrixWorld();this._cascadeData[i].set(0,1e9,1e9,0);this._updateMatrix(k,this._matrices[i],this._frustums[i],this._viewports[i])}}}
export class Sun extends SunLight{constructor(c,i){super(c,i);this.shadow.dispose?.();this.shadow=new Shadow();this.target={position:new T.Vector3()}}}
// smooth edges without the dotted noise: nine reads that together cover 5x5 pixels (the weights of a small tent, after I. Castano)
const PCF=`
float hsPcf(sampler2DShadow s,vec2 sz,vec3 p){vec2 uv=p.xy*sz,b=floor(uv+.5);vec2 f=uv+.5-b;b=(b-.5)/sz;vec2 w0=4.-3.*f,w1=vec2(7.),w2=1.+3.*f,o0=(3.-2.*f)/w0-2.,o1=(3.+f)/w1,o2=f/w2+2.,t=1./sz;
 return(w0.x*w0.y*texture(s,vec3(b+vec2(o0.x,o0.y)*t,p.z))+w1.x*w0.y*texture(s,vec3(b+vec2(o1.x,o0.y)*t,p.z))+w2.x*w0.y*texture(s,vec3(b+vec2(o2.x,o0.y)*t,p.z))
 +w0.x*w1.y*texture(s,vec3(b+vec2(o0.x,o1.y)*t,p.z))+w1.x*w1.y*texture(s,vec3(b+vec2(o1.x,o1.y)*t,p.z))+w2.x*w1.y*texture(s,vec3(b+vec2(o2.x,o1.y)*t,p.z))
 +w0.x*w2.y*texture(s,vec3(b+vec2(o0.x,o2.y)*t,p.z))+w1.x*w2.y*texture(s,vec3(b+vec2(o1.x,o2.y)*t,p.z))+w2.x*w2.y*texture(s,vec3(b+vec2(o2.x,o2.y)*t,p.z)))/144.;}
// the same with four reads over 3x3 pixels, for everything further out
float hsPcf4(sampler2DShadow s,vec2 sz,vec3 p){vec2 uv=p.xy*sz,b=floor(uv+.5);vec2 f=uv+.5-b;b=(b-.5)/sz;vec2 w0=3.-2.*f,w1=1.+2.*f,o0=(2.-f)/w0-1.,o1=f/w1+1.,t=1./sz;
 return(w0.x*w0.y*texture(s,vec3(b+vec2(o0.x,o0.y)*t,p.z))+w1.x*w0.y*texture(s,vec3(b+vec2(o1.x,o0.y)*t,p.z))+w0.x*w1.y*texture(s,vec3(b+vec2(o0.x,o1.y)*t,p.z))+w1.x*w1.y*texture(s,vec3(b+vec2(o1.x,o1.y)*t,p.z)))/16.;}
float getSunShadow(sampler2DShadow shadowMap,SunLightShadow s,int k){vec3 w=vSunShadowWorldPosition.xyz,n=vSunShadowWorldNormal;
#ifndef DOUBLE_SIDED
 if(dot(n,vec3(sunShadowMatrix[0][0][2],sunShadowMatrix[0][1][2],sunShadowMatrix[0][2][2]))>0.)return 1.-s.shadowIntensity;// turned away from the sun: no need to look
#endif
 vec3 a=(sunShadowMatrix[0]*vec4(w+n*.014,1.)).xyz;vec2 q=abs(vec2(a.x*4.-1.,a.y*2.-1.));float e=smoothstep(.84,.96,max(q.x,q.y)),r=1.;
 if(e>0.){vec3 b=(sunShadowMatrix[1]*vec4(w+n*.05,1.)).xyz;vec2 g=abs(vec2(b.x*4.-3.,b.y*2.-1.));float h=max(g.x,g.y);if(h<.985&&b.z<1.)r=mix(hsPcf4(shadowMap,s.shadowMapSize,vec3(b.xy,b.z-.00035)),1.,smoothstep(.9,.985,h));}
 if(e<1.)r=mix(hsPcf(shadowMap,s.shadowMapSize,vec3(a.xy,a.z-.00012)),r,e);return mix(1.,r,s.shadowIntensity);}
`;
{let s=T.ShaderChunk.shadowmap_pars_fragment;const i=s.indexOf('float getSunShadow('),j=s.indexOf('return shadow;',i),k=s.indexOf('}',j)+1;if(i<0||j<0)throw new Error('three changed its sun shadow');s=s.slice(0,i)+PCF+s.slice(k);
 // the gun view has a shadow of its own, with the same smooth edges
 const a=s.indexOf('float getShadow( sampler2DShadow'),b=s.indexOf('shadow = (',a),e=s.indexOf('* 0.2;',b);if(a<0||b<0||e<0||s.indexOf('interleavedGradientNoise( gl_FragCoord',a)>b)throw new Error('three changed its shadow');
 const V=PCF.slice(0,PCF.indexOf('// the same with four')).replace('hsPcf(','hsPcfV(');s=s.slice(0,a)+V+s.slice(a,b)+'shadow = hsPcfV(shadowMap,shadowMapSize,shadowCoord.xyz);'+s.slice(e+6);T.ShaderChunk.shadowmap_pars_fragment=s}
