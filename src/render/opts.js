// Graphics settings. A preset fills in all of them, and every one can also be changed on its own (src/js/L_gfx.js draws the settings page).
// res: size of the picture in percent of the screen's own pixels, 0 = the preset decides. dyn: make the picture smaller while the machine cannot keep up
// aa: samples per pixel that smooth the edges. tex, view, fx, shadow, ao, refl: 0 is the lightest. reach: how far shadows are drawn. glow: percent
export const PRESET={
 low:{res:0,dyn:1,aa:0,tex:0,view:0,fx:0,shadow:0,reach:1,ao:0,glow:0,refl:0},
 medium:{res:0,dyn:1,aa:4,tex:1,view:1,fx:1,shadow:2,reach:1,ao:0,glow:0,refl:0},
 high:{res:0,dyn:1,aa:4,tex:2,view:2,fx:2,shadow:3,reach:2,ao:1,glow:100,refl:1},
 ultra:{res:0,dyn:1,aa:8,tex:3,view:3,fx:3,shadow:4,reach:3,ao:2,glow:100,refl:2}};
// how bright and how colourful it is. the same in every preset, in percent
export const LOOK={sun:100,dark:100,bright:100,colour:100,sharp:100};
const RANGE={res:[25,200],dyn:[0,1],aa:[0,2,4,8],tex:[0,3],view:[0,3],fx:[0,3],shadow:[0,4],reach:[0,3],ao:[0,2],glow:[0,200],refl:[0,2],sun:[50,150],dark:[0,150],bright:[60,160],colour:[0,160],sharp:[0,250]};
// what somebody changed by hand: only things we know, inside their limits
export const clean=o=>{const r={};if(o&&typeof o=='object')for(const k in RANGE){const v=Math.round(+o[k]),a=RANGE[k];if(o[k]==null||!Number.isFinite(v))continue;if(k=='res'&&v==0)r[k]=0;else r[k]=a.length>2?a.reduce((b,q)=>Math.abs(q-v)<Math.abs(b-v)?q:b):Math.max(a[0],Math.min(a[1],v))}return r};
// what each step means
export const SHADOW=[0,1024,1536,2560,4096],NEAR=[9,9,10,11,15],REACH=[26,50,64,120],PROPS=[15,24,34,60],BODY=[3.5,6,11,30],FX=['low','medium','high','ultra'];
// a preset draws no more than this many million pixels, unless the resolution is picked by hand
export const PIXELS={low:1,medium:1.6,high:4.2,ultra:9};
