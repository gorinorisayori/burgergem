// Every picture the effects need, painted by the graphics card for tools/fxbake.mjs: flames that move, a fireball that burns out into smoke,
// puffs that know which way they bulge, muzzle flashes, and the marks bullets leave, with their depth.
import * as T from'three';
const R=Math.random;
let ns=null;function noise(){if(ns)return ns;const S=32,d=new Uint8Array(S*S*S*4);let s=7;for(let i=0;i<d.length;i++){s=Math.imul(s,1103515245)+12345|0;d[i]=s>>>16&255}ns=new T.Data3DTexture(d,S,S,S);ns.format=T.RGBAFormat;ns.minFilter=ns.magFilter=T.LinearFilter;ns.wrapS=ns.wrapT=ns.wrapR=T.RepeatWrapping;ns.unpackAlignment=1;ns.needsUpdate=true;return ns}
const HEAD=`precision highp float;precision highp sampler3D;varying vec2 u;uniform sampler3D ns;
float v1(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture(ns,(i+f+.5)/32.).r;}
float fb(vec3 p){return(v1(p)*.5+v1(p*2.03+5.2)*.25+v1(p*4.1+1.7)*.125+v1(p*8.3+9.1)*.0625+v1(p*16.7+3.3)*.0313)/.9688*2.-1.;}
float f2(vec3 p){return(v1(p)*.68+v1(p*2.03+5.2)*.32)*2.-1.;}
// climbs by s and comes round again after t=1
float lp(vec3 p,float s,float t){float a=fb(p-vec3(0.,t*s,0.)),b=fb(p-vec3(0.,(t-1.)*s,0.));return(a*(1.-t)+b*t)/sqrt(t*t+(1.-t)*(1.-t));}
float wr(vec3 p){vec3 i=floor(p),f=p-i;float m=9.;for(int k=0;k<27;k++){vec3 o=vec3(float(k%3),float((k/3)%3),float(k/9))-1.,r=texture(ns,(i+o+.5)/32.).gba,d=o+r-f;m=min(m,dot(d,d));}return sqrt(m);}
float h1(float a,float b){return texture(ns,(floor(vec3(a*3.+b*7.,b*5.+a,a+11.))+.5)/32.).g;}
`;
// 8 by 8 pictures. 0-15 a flame going round, 16-31 a fireball from flash to smoke, 32-39 puffs (which way they face, how thick), 40-43 wisps, 44-47 thrown dirt,
// 48-51 a muzzle flash from the front, 52-55 from the side, then: 56 glow, 57 streak, 58 chip, 59 splinter, 60 ring, 61 shard, 62 drop, 63 far-away flash
const SHEET=HEAD+`
vec4 flame(vec2 p,float t){float y=p.y,n1=lp(vec3(p.x*.9,y*1.5,2.3),1.6,t),n2=lp(vec3(p.x*2.4,y*2.7,8.1),3.1,t),n3=lp(vec3(p.x*5.5,y*5.,4.7),5.4,t);
 float x=p.x+n1*(.12+1.15*y)+n2*.4*y,w=mix(.62,.09,pow(y,.72))*smoothstep(-.08,.12,y),d=1.-abs(x)/max(w,.02),h=d*.95+.2-y*.6+n2*(.55+.8*y)+n3*.38;
 float a=smoothstep(.06,.4,h)*smoothstep(1.,.78,y)*smoothstep(0.,.06,y)*smoothstep(1.,.8,abs(p.x));return vec4(clamp(h*.92,0.,1.),0.,0.,a);}
float bl(vec2 p,float t){float n=fb(vec3(p*1.6,t*1.7+3.)),m=fb(vec3(p*4.+n*1.5,t*2.6+9.));return .92*(1.-exp(-t*7.-.8))-length(p)+n*.55+m*.34+(.55-wr(vec3(p*3.,t*1.5)))*.25;}
vec4 ball(vec2 p,float t){float d=bl(p,t),up=bl(p+vec2(.05,.12),t),m=fb(vec3(p*5.,t*3.+4.)),a=smoothstep(0.,.3,d)*smoothstep(1.,.8,length(p)),h=clamp(d*1.7+m*.9+.75-t*2.15,0.,1.);
 return vec4(h,clamp(.5+(d-up)*2.2+m*.3,0.,1.),0.,a*(1.-smoothstep(.7,1.,t)));}
float hp(vec2 p,float s){vec2 q=p+vec2(f2(vec3(p*1.5,s)),f2(vec3(p*1.5,s+11.)))*.26;float a=.62-wr(vec3(q*1.9,s*1.3)),b=.6-wr(vec3(q*4.1,s*2.1+4.));return 1.-length(q)*1.2+a*.75+b*.24;}
vec4 puff(vec2 p,float s){float e=.05,h=hp(p,s),x=hp(p+vec2(e,0.),s),y=hp(p+vec2(0.,e),s),d=h+fb(vec3(p*5.,s))*.42;vec3 n=normalize(vec3((h-x)/e*.4,(h-y)/e*.4,1.));return vec4(n.xy*.5+.5,clamp(h*.8+.08,0.,1.),smoothstep(.02,.8,d)*smoothstep(1.,.72,length(p)));}
vec4 wisp(vec2 p,float s){float n=fb(vec3(p.x*1.2,p.y*.9,s)),m=fb(vec3(p*vec2(3.2,1.5)+n*2.,s+3.)),x=p.x+n*1.1;return vec4(.5,.5,.6,smoothstep(1.,.05,length(vec2(x*1.8,p.y)))*smoothstep(-.4,.5,m+.05)*smoothstep(1.,.7,max(abs(p.x),abs(p.y))));}
vec4 jet(vec2 p,float s){vec2 q=vec2(p.x*.62,p.y*.5+.5);float r=length(q),an=atan(q.x,q.y),n=v1(vec3(an*6.,s*5.,1.5))*.55+v1(vec3(an*15.,s*5.,7.5))*.3+v1(vec3(an*37.,s*5.,3.5))*.15,L=(.3+.75*n)*smoothstep(1.15,.05,abs(an));
 float g=v1(vec3(q*17.,s)),a=smoothstep(L,L*.35,r)*(.45+.75*g*smoothstep(.1,.5,r)+.4*smoothstep(.3,0.,r));return vec4(clamp(.5+an*.4,0.,1.),.62,clamp(.4+g*.6,0.,1.),clamp(a,0.,1.)*smoothstep(1.,.9,abs(p.x)));}
vec4 star(vec2 p,float s){float r=length(p),I=.05/(r*r*3.4+.045),k=0.;for(int i=0;i<8;i++){float f=float(i),a=(f+h1(f,s)*.9)*.785+s,L=.3+.68*h1(f+9.,s),w=.05+.09*h1(f+17.,s);vec2 d=vec2(cos(a),sin(a));float y=dot(p,d),c=abs(dot(p,vec2(-d.y,d.x)));if(y>0.)k=max(k,smoothstep(w*(1.05-y/L),0.,c)*smoothstep(L,L*.1,y));}
 float n=fb(vec3(p*3.2,s*7.)),h=clamp((I+k*.85)*(1.+n*.9),0.,1.);return vec4(h,0.,0.,smoothstep(.05,.45,h)*smoothstep(1.,.7,r));}
vec4 side(vec2 p,float s){float y=p.y*.5+.5,n=fb(vec3(p.x*1.6,y*2.6,s*3.)),m=fb(vec3(p.x*4.6,y*6.5,s*5.)),w=(.055+1.05*pow(y,.62)*pow(1.-y,.95)),d=1.-abs(p.x+n*.7*y)/w,h=d*1.05-y*.62+.24+m*.7;return vec4(clamp(h*1.15,0.,1.),0.,0.,smoothstep(.05,.42,h)*smoothstep(1.,.78,y)*smoothstep(0.,.03,y)*smoothstep(1.,.8,abs(p.x)));}
vec4 solid(vec2 p,float s,vec2 k){float an=atan(p.y,p.x),r=length(p*k)*(1.+f2(vec3(cos(an)*1.4,sin(an)*1.4,s))*.55+fb(vec3(p*3.,s))*.3);vec2 g=vec2(fb(vec3(p*2.3,s+2.)),fb(vec3(p*2.3,s+7.)))*1.2+p*.6;return vec4(clamp(g*.5+.5,0.,1.),.75,smoothstep(.62,.54,r));}
void main(){vec2 g=u*8.,c=fract(g),p=c*2.-1.;float k=floor(g.x)+floor(g.y)*8.;vec4 o=vec4(1.);float r=length(p);
 if(k<16.)o=flame(vec2(p.x,c.y),k/16.);else if(k<32.)o=ball(p,(k-16.+.3)/15.4);else if(k<40.)o=puff(p,k*3.7);else if(k<44.)o=wisp(p,k*2.9);else if(k<48.)o=jet(p,k*1.7);else if(k<52.)o=star(p,k-47.);else if(k<56.)o=side(p,k-51.);
 else if(k<57.)o.a=pow(max(0.,1.-r),2.4)*1.1;else if(k<58.)o.a=pow(max(0.,1.-abs(p.x)),1.6)*smoothstep(0.,.75,c.y)*smoothstep(1.,.9,c.y);else if(k<59.)o=solid(p,3.,vec2(1.));else if(k<60.)o=solid(p,8.,vec2(4.,.78));
 else if(k<61.)o=vec4(.5,.5,.5,smoothstep(.55,.86,r+fb(vec3(p*2.,5.))*.2)*smoothstep(1.,.9,r));else if(k<62.){float a=min(min(p.y+.6,.62-p.y*.6-p.x),.55-p.y*.35+p.x*1.1);o=vec4(1.,1.,1.,smoothstep(0.,.04,a)*(.35+.65*smoothstep(.2,0.,a)));}
 else if(k<63.)o.a=smoothstep(.55,.2,length(vec2(p.x*(1.+max(0.,p.y)*1.4),p.y*.8)));else o.a=min(1.,.02/(r*r+.012)+.012/(abs(p.y)*3.+.02)*smoothstep(1.,.1,abs(p.x))+.006/(abs(p.x)*3.+.02)*smoothstep(.7,.05,abs(p.y)))*smoothstep(1.,.6,r);
 gl_FragColor=clamp(o,0.,1.);}`;
// 8 by 4 marks. colour: how much brighter than the wall round it (half = as bright), alpha, and in the second picture which way it faces
// 0-3 stone, 4-7 plaster, 8-11 metal, 12-14 wood, 15 cloth, 16-18 glass, 19-21 earth, 22-23 tiles, 24-27 soot, 28-29 burnt floor, 30-31 leaves
const MARK=HEAD+`uniform float nm;
float rag(vec2 p,float s,float k){float a=atan(p.y,p.x);vec3 d=vec3(cos(a),sin(a),s*3.7);return length(p)/max(.45,1.+(f2(d*1.15)*.62+f2(d*2.7)*.3+fb(vec3(p*5.,s))*.34)*k);}
float crk(vec2 p,float s,float n,float L){float o=0.;for(int i=0;i<7;i++){float f=float(i);if(f>=n)break;float a=(f+h1(f,s)*.8)/n*6.283,l=L*(.45+.6*h1(f+5.,s));vec2 d=vec2(cos(a),sin(a));float y=dot(p,d),x=dot(p,vec2(-d.y,d.x))+(v1(vec3(y*11.,f*3.,s))-.5)*.16*smoothstep(0.,.3,y);if(y>0.)o=max(o,smoothstep(.02,.006,abs(x))*smoothstep(l,l*.55,y));}return o;}
// height in x, brightness in y, alpha in z
vec3 mark(vec2 p,float k){float r=length(p);
 if(k<4.){float s=k+1.,q=rag(p,s,.8),w=wr(vec3(p*6.,s)),in_=smoothstep(.44,.38,q),ho=smoothstep(.17,.1,rag(p,s+9.,.5)),c=crk(p,s,4.,.85)*(1.-in_);
  return vec3(-1.*ho-.5*smoothstep(.44,.1,q)+(w-.45)*.3*in_-c*.2,mix(mix(.34,.60+(w-.4)*.34+fb(vec3(p*9.,s))*.14,in_),.02,ho)*(1.-c*.8),max(max(in_*.96,c*.8),smoothstep(1.,.25,q)*.34));}
 if(k<8.){float s=k+2.,q=rag(p,s,1.15),w=wr(vec3(p*4.2,s)),in_=smoothstep(.6,.575,q),deep=smoothstep(.36,.32,rag(p,s+4.,1.)),ho=smoothstep(.13,.075,rag(p,s+9.,.5)),c=crk(p,s,5.,.98)*(1.-in_);
  return vec3(-1.*ho-.34*in_-.3*deep+(w-.45)*.2*in_-c*.15,mix(mix(mix(.4,.72+fb(vec3(p*11.,s))*.12,in_),.5+(w-.4)*.26,deep),.02,ho)*(1.-c*.75),max(max(in_*.97,c*.7),smoothstep(1.,.45,q)*.26));}
 if(k<12.){float s=k+3.,q=rag(p,s,.22),ho=smoothstep(.17,.135,rag(p,s+2.,.4)),ri=smoothstep(.31,.24,q)*(1.-ho),pa=smoothstep(.43,.4,rag(p,s+6.,1.25)),st=fb(vec3(p*vec2(16.,3.),s));
  return vec3(-1.2*ho+.36*exp(-pow((q-.2)*17.,2.))-.55*smoothstep(.7,.16,r),mix(mix(mix(.42,.3+.1*st,pa),1.15+st*.35,ri),.01,ho),max(max(pa*.8,ri),max(ho,smoothstep(.8,.3,r)*.3)));}
 if(k<15.){float s=k+4.;vec2 q=vec2(p.x*(1.9+fb(vec3(p.y*3.,s,1.))*.5),p.y*.92);float g=fb(vec3(p.x*17.,p.y*1.4,s)),sp=smoothstep(.62+g*.75,.4+g*.75,length(q)),ho=smoothstep(.19,.12,rag(p*vec2(1.25,.9),s,.7));
  return vec3(-1.1*ho-.45*sp+g*.5*sp,mix(mix(.42,.76+g*.45,sp),.02,ho),max(max(sp*.95,ho),smoothstep(.95,.3,length(q))*.22));}
 if(k<16.){float ho=smoothstep(.2,.14,rag(p,k,.6)),e=smoothstep(.36,.18,rag(p,k+3.,.9));return vec3(-ho-.3*e,mix(.3,.03,ho),max(ho,e*.7));}
 if(k<19.){float s=k,c=crk(p,s,7.,.98),ho=smoothstep(.1,.075,rag(p,s,.4)),ring=0.;for(int i=0;i<3;i++){float a=atan(p.y,p.x),R=(.2+.2*float(i))*(1.+.12*v1(vec3(a*2.5,s,float(i)*3.)));ring=max(ring,smoothstep(.014,.004,abs(r-R))*step(.45,v1(vec3(a*3.+float(i)*4.,s,2.))));}float fz=smoothstep(.24,.08,r);
  return vec3(-ho+c*.3,mix(1.7,.05,ho),max(max(ho,max(c*.85,ring*.6)),fz*.6));}
 if(k<22.){float s=k,q=rag(p,s,.7);return vec3(-.9*smoothstep(.4,.05,q)+.4*exp(-pow((q-.5)*8.,2.))+fb(vec3(p*8.,s))*.14*smoothstep(.8,.5,q),mix(.5,.26,smoothstep(.42,.08,q))+.07*exp(-pow((q-.52)*8.,2.)),smoothstep(.86,.4,q)*.85);}
 if(k<24.){float s=k,c=crk(p,s,6.,.98),in_=smoothstep(.34,.31,rag(p,s,1.4)),ho=smoothstep(.13,.09,rag(p,s+3.,.6));return vec3(-ho-.35*in_-c*.3,mix(mix(.46,.6+fb(vec3(p*12.,s))*.2,in_),.03,ho)*(1.-c*.85*(1.-in_)),max(max(in_*.95,c*.9),smoothstep(.7,.3,r)*.12));}
 if(k<28.){float s=k,a=atan(p.y,p.x),l=.45+.5*(v1(vec3(a*5.,s,3.))*.5+v1(vec3(a*13.,s,6.))*.5),n=fb(vec3(p*5.,s));return vec3(0.,.07+.05*n,clamp(smoothstep(l,l*.2,r)*(.92+n*.6),0.,.94)*smoothstep(1.,.85,r));}
 if(k<30.){float s=k,n=fb(vec3(p*3.6,s)),m=fb(vec3(p*11.,s));return vec3(m*.2,.08+.1*smoothstep(.0,.5,m)+.12*smoothstep(.2,.5,n),clamp(smoothstep(.95,.3,r+n*.7)*(.8+m*.4),0.,.9)*smoothstep(1.,.86,r));}
 {float ho=smoothstep(.34,.2,rag(p,k,1.3));return vec3(-ho*.4,.12,ho*.8);}}
void main(){vec2 g=u*vec2(8.,4.),p=fract(g)*2.-1.;float k=floor(g.x)+floor(g.y)*8.;vec3 m=mark(p,k);float ed=smoothstep(1.,.93,max(abs(p.x),abs(p.y)));
 if(nm<.5){gl_FragColor=vec4(vec3(clamp(m.y,0.,1.)),clamp(m.z,0.,1.)*ed);return;}
 float e=.012;vec3 x=mark(p+vec2(e,0.),k),y=mark(p+vec2(0.,e),k);vec3 n=normalize(vec3((m.x-x.x)/e*.16,(m.x-y.x)/e*.16,1.));gl_FragColor=vec4(n*.5+.5,1.);}`;
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function paintAll(R_,S){const sc=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1),q=new T.Mesh(new T.PlaneGeometry(2,2));q.frustumCulled=false;sc.add(q);
 const rt=(w,h)=>new T.WebGLRenderTarget(w,h,{minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true,depthBuffer:false,anisotropy:4}),o={sheet:rt(S,S),mark:rt(S,S/2),markN:rt(S,S/2)},m=(f,un={})=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:f,uniforms:{ns:{value:noise()},...un},depthTest:false,depthWrite:false,toneMapped:false,blending:T.NoBlending});
 const a=m(SHEET),b=m(MARK,{nm:{value:0}}),c=m(MARK,{nm:{value:1}});
 o.paint=()=>{const old=R_.getRenderTarget(),tm=R_.toneMapping;R_.toneMapping=T.NoToneMapping;for(const[mt,t]of[[a,o.sheet],[b,o.mark],[c,o.markN]]){q.material=mt;R_.setRenderTarget(t);R_.render(sc,cam)}R_.setRenderTarget(old);R_.toneMapping=tm};
 o.paint();return o}
