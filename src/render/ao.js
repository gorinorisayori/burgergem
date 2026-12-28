// Dark corners: how much of the sky each point loses to what stands close to it, read from the depth of the finished picture.
// Drawn at half size (fine: full size, more reads), smoothed without crossing edges, and used by the last pass in engine.js.
import * as T from'three';
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',mk=(fs,un)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 u;\n'+fs,uniforms:un,depthTest:false,depthWrite:false,toneMapped:false});
// distance is kept next to the shade (two bytes, up to 80 m) so the smoothing does not have to read the depth again
export const PACK='vec2 pk(float z){float v=clamp(z/80.,0.,.9999)*255.;return vec2(floor(v)/255.,fract(v));}float unz(vec2 p){return(p.x*255.+p.y)/255.*80.;}';
export class Ao{constructor(){this.a=this.b=null;this.w=this.h=0;const v2=()=>({value:new T.Vector2()});
  this.ms=[11,20].map(N=>mk(`${PACK}uniform sampler2D dp;uniform vec2 px,nf,tn;uniform float R;
float vz(vec2 q){float d=textureLod(dp,q,0.).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-d*(nf.y-nf.x));}
vec3 P(vec2 q){float z=vz(q);return vec3((q*2.-1.)*tn*z,-z);}
void main(){float d=textureLod(dp,u,0.).r;vec3 p=P(u);float z=-p.z;if(d<.026||z>70.){gl_FragColor=vec4(1.,pk(z),1.);return;}
 vec3 l=P(u-vec2(px.x,0.)),r=P(u+vec2(px.x,0.)),b=P(u-vec2(0.,px.y)),t=P(u+vec2(0.,px.y));
 vec3 dx=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p,dy=abs(b.z-p.z)<abs(t.z-p.z)?p-b:t-p,n=normalize(cross(dx,dy));
 float s=min(R/(z*2.*tn.y),.16),f=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),o=0.,c=0.;
 for(int i=0;i<${N};i++){float a=(float(i)+.6)/${N}.,h=f+a*${N>11?'31.4':'18.85'};vec2 q=u+vec2(cos(h)*tn.y/tn.x,sin(h))*s*a;if(textureLod(dp,q,0.).r<.026||q.x<0.||q.x>1.||q.y<0.||q.y>1.)continue;vec3 v=P(q)-p;float vv=dot(v,v),g=max(1.-vv/(R*R),0.);
  /* the angle counts, not how close it is: a frame a few cm deep gets a soft line, not a black one */o+=g*max((dot(v,n)-.006-z*.0022)/sqrt(vv+.0009)-.06,0.);}
 gl_FragColor=vec4(max(.4,1.-o*${(2.2/N).toFixed(3)}),pk(z),1.);}`,{dp:{value:null},px:v2(),nf:v2(),tn:v2(),R:{value:.62}}));
  this.s=mk(`${PACK}uniform sampler2D t;uniform vec2 d;void main(){vec4 c=textureLod(t,u,0.);float z=unz(c.gb),a=c.r*.2,w=.2;for(int i=1;i<4;i++)for(int k=-1;k<2;k+=2){vec4 q=textureLod(t,u+d*float(i*k)*1.34,0.);float g=(.19-.035*float(i))*max(0.,1.-abs(unz(q.gb)-z)/(.05+z*.03));a+=q.r*g;w+=g;}gl_FragColor=vec4(a/w,c.gb,1.);}`,{t:{value:null},d:v2()})}
 size(w,h){if(this.w==w&&this.h==h)return;this.w=w;this.h=h;this.a?.dispose();this.b?.dispose();const o={type:T.UnsignedByteType,depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter};this.a=new T.WebGLRenderTarget(w,h,o);this.b=this.a.clone()}
 // pass: engine.js's "draw this material into that picture"
 draw(pass,depth,cam,w,h,fine){this.size(w,h);const m=this.ms[fine?1:0],u=m.uniforms,k=Math.tan(cam.fov*Math.PI/360);u.dp.value=depth;u.px.value.set(1/this.w,1/this.h);u.nf.value.set(cam.near,cam.far);u.tn.value.set(k*cam.aspect,k);pass(m,this.a);const q=this.s.uniforms;q.t.value=this.a.texture;q.d.value.set(1/this.w,0);pass(this.s,this.b);q.t.value=this.b.texture;q.d.value.set(0,1/this.h);pass(this.s,this.a);return this.a.texture}
 free(){this.a?.dispose();this.b?.dispose();this.a=this.b=null;this.w=0}}
