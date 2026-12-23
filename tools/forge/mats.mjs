// What the surfaces of a forged gun are made of. Colours are what the eye sees (sRGB), sizes in metres.
const R=new Float32Array(64*64*64);{let s=12345;for(let i=0;i<R.length;i++){s=Math.imul(s^(s>>>15),2246822519)+1013904223|0;s^=s>>>13;R[i]=((s>>>0)%65536)/65535}}
export const noise=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let u=x-i,v=y-j,w=z-k;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);const a=(i&63)<<12,b=(i+1&63)<<12,c=(j&63)<<6,d=(j+1&63)<<6,e=k&63,f=k+1&63;return((R[a|c|e]*(1-w)+R[a|c|f]*w)*(1-v)+(R[a|d|e]*(1-w)+R[a|d|f]*w)*v)*(1-u)+((R[b|c|e]*(1-w)+R[b|c|f]*w)*(1-v)+(R[b|d|e]*(1-w)+R[b|d|f]*w)*v)*u};
export const fbm=(x,y,z,n=3)=>{let s=0,a=.5,t=0;for(let i=0;i<n;i++){s+=noise(x,y,z)*a;t+=a;a*=.5;x=x*2.03+17.1;y=y*2.03+9.7;z=z*2.03+31.3}return s/t};
export const ss=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
export const lin=h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255].map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)})};
const M=(base,rough,metal,o={})=>({base:lin(base),rough,metal,grain:2.2e-5,gs:1500,vary:.16,rv:.12,wear:null,ww:.0009,wa:.5,scr:.35,dirt:lin('#1b1712'),da:.5,dust:.05,fx:null,...o,...(o.wear?{wear:lin(o.wear)}:{}),...(o.dirt?{dirt:lin(o.dirt)}:{})});
// checkering, stippling, knurling as heights 0..1
const cellp=(a,b)=>{const u=a-Math.floor(a)-.5,v=b-Math.floor(b)-.5;return[u,v]};
export const PAT={
 stip:(p,n)=>{const a=Math.abs(n[0])>.5?p[2]:p[0],b=p[1]*.9+p[2]*(Math.abs(n[0])>.5?0:1);const s=1/.0017,y=b*s,x=a*s+(Math.floor(y)&1)*.5+noise(a*900,b*900,3)*.35,[u,v]=cellp(x,y);return 1-ss(.12,.42,Math.hypot(u,v))},
 check:(p,n)=>{const a=Math.abs(n[0])>.5?p[2]:p[0],b=p[1],s=1/.0026,u=(a+b*.55)*s,v=(a-b*.55)*s,f=t=>{t=t-Math.floor(t);return Math.min(1,Math.min(t,1-t)*4.4)};return Math.min(f(u),f(v))},
 rib:(p,n)=>{const t=p[2]/.0045;const f=t-Math.floor(t);return ss(.08,.24,f)*(1-ss(.76,.92,f))},
 ribv:(p,n)=>{const t=p[1]/.0048;const f=t-Math.floor(t);return ss(.08,.24,f)*(1-ss(.76,.92,f))},
 knurl:(p,n,o)=>{const a=Math.atan2(p[1]-(o.cy||0),p[0]-(o.cx||0))*(o.r||.012),b=p[2],s=1/.0021,f=t=>{t=t-Math.floor(t);return Math.min(1,Math.min(t,1-t)*3)};return Math.min(f((a+b)*s),f((a-b)*s))},
 brush:(p)=>fbm(p[0]*2600,p[1]*2600,p[2]*70,2)};
export const MATS={
 steel:M('#34363a',.42,.8,{wear:'#aaa8a2',wa:.6}),
 dark:M('#232427',.48,.72,{wear:'#7d7b77',wa:.42}),
 park:M('#3f403f',.56,.74,{wear:'#96938b',wa:.55,grain:3.4e-5,vary:.22}),
 alu:M('#2d2f32',.5,.6,{wear:'#8b8e91',wa:.44,grain:2.8e-5}),
 grey:M('#6e7276',.46,.65,{wear:'#c4c6c8',wa:.55}),
 bare:M('#9b9a96',.3,1,{vary:.1,scr:.7,pat:'brush',pa:3e-5,da:.7}),
 chrome:M('#c9cbcd',.14,1,{vary:.05,scr:.5,da:.5}),
 blued:M('#262a35',.27,.9,{wear:'#a4a29d',wa:.52,vary:.25,grain:.6e-5,scr:.5,fx:(c,p,n,o)=>{const t=fbm(p[0]*30,p[1]*30,p[2]*14,3);c[0]*=mix(.8,1.25,t);c[2]*=mix(1.35,.85,t)}}),
 // colour case hardening: straw, blue and purple clouds
 cased:M('#7d7468',.3,.92,{wear:'#c9c5bb',wa:.42,grain:.8e-5,vary:.05,fx:(c,p,n,o)=>{const w=fbm(p[0]*55+11,p[1]*55,p[2]*55,2)*2.4,a=fbm(p[0]*88+3+w,p[1]*88+w,p[2]*88,4),b=fbm(p[0]*210+9,p[1]*210+w,p[2]*210+4,3),A=CH[0],B=CH[1],C=CH[2],D=CH[3];const t=ss(.3,.56,a),u=ss(.46,.68,a),v=ss(.36,.68,b);for(let k=0;k<3;k++){c[k]=mix(mix(A[k],B[k],t),mix(C[k],D[k],v),u*.75)*mix(.86,1.12,b)}}}),
 poly:M('#1c1d1f',.6,.02,{wear:'#4b4d50',wa:.34,ww:.0009,grain:4.5e-5,gs:1100,vary:.12,scr:.22,dust:.09}),
 polyL:M('#2c2e31',.58,.02,{wear:'#64676b',wa:.34,ww:.0009,grain:4.5e-5,gs:1100,vary:.12,scr:.25,dust:.08}),
 rubber:M('#1a1b1c',.86,0,{wear:'#2e2f30',wa:.3,grain:5e-5,gs:900,vary:.1,scr:.1,dust:.16}),
 walnut:M('#5a341d',.4,0,{wear:'#8a5b36',wa:.36,ww:.0016,grain:0,vary:0,scr:.25,da:.65,dirt:'#120a05',dust:.03,fx:(c,p,n,o)=>{/* long grain that follows the gun, with dark pores */const wx=fbm(p[0]*26,p[1]*26,p[2]*5,3),r=Math.sin((p[1]*1.1+p[0]*.8+wx*.045)*560+fbm(p[0]*8,p[1]*8,p[2]*2.4,2)*22)*.5+.5,f=fbm(p[0]*700,p[1]*700,p[2]*16,2),po=ss(.66,.78,noise(p[0]*1500,p[1]*1500,p[2]*42));for(let k=0;k<3;k++){c[k]=mix(WD[0][k],WD[1][k],.14+r*.36+f*.5)*(1-po*.4)}o.h-=po*3.5e-5;o.rough+=po*.18}}),
 brass:M('#b38f48',.26,1,{vary:.18,scr:.5,da:.8,wa:0}),copper:M('#b4683c',.3,1,{vary:.15,scr:.3}),
 hullR:M('#8c1d18',.42,0,{vary:.08,wear:'#b8544c',wa:.2,grain:1.4e-5}),
 white:M('#c9ccce',.42,.05,{wear:'#6b6e72',wa:.5,grain:1.2e-5,vary:.05,scr:.4,da:.55}),
 tan:M('#8d7a58',.6,.05,{wear:'#4a4a48',wa:.45,vary:.1,da:.6}),
 od:M('#363b25',.62,.02,{wear:'#575c3e',wa:.34,vary:.16,grain:4e-5,gs:1000,da:.6}),
 green:M('#434a31',.6,.02,{wear:'#666e4d',wa:.34,vary:.14,grain:4e-5,gs:1000,da:.6}),
 orange:M('#c8641e',.5,.05,{wear:'#6b6e72',wa:.4}),
 glassy:M('#0c1016',.06,.1,{vary:0,scr:.05,grain:0,da:.1,dust:.02}),
 black:M('#08090a',.8,0,{vary:0,scr:0,grain:0,dust:0}),
 // lit from inside: stored in the glow map
 glow:M('#0a2a33',.25,0,{vary:0,scr:0,grain:0,dust:0,da:0,glow:[.02,.5,1]}),
 glowY:M('#33260a',.25,0,{vary:0,scr:0,grain:0,dust:0,da:0,glow:[1,.62,.14]}),
 dotW:M('#e8efe6',.4,0,{vary:0,scr:0,grain:0,dust:0,da:.2}),dotG:M('#57e07a',.4,0,{vary:0,scr:0,grain:0,dust:0,da:.1,glow:[.05,.5,.12]}),
 // machined and brushed, a bit lighter: bolts, triggers, pins
 mach:M('#77787a',.36,.95,{wear:'#c2c1bd',wa:.5,pat:'brush',pa:3e-5,scr:.5,da:.75})};
const CH=['#69645c','#74706a','#5e6169','#66626a'].map(lin),WD=['#2f190e','#6d4326'].map(lin);
for(const[n,b,pat,pa]of[['polyS','poly','stip',1.3e-4],['polyC','poly','check',2.4e-4],['polyR','poly','rib',3e-4],['polyLC','polyL','check',2.4e-4],['polyLS','polyL','stip',1.3e-4],['rubR','rubber','rib',3.5e-4],['rubV','rubber','ribv',3.5e-4],['walC','walnut','check',2.2e-4],['steelK','steel','knurl',2.2e-4],['darkK','dark','knurl',2.2e-4],['greenC','green','check',2.2e-4]])MATS[n]={...MATS[b],pat,pa};
