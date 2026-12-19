// node tools/clouds.mjs   Paints the clouds into src/assets/tex/clouds.webp. Left half: how thick, right half: how bright.
// The half sphere above the player is folded flat into a disk: straight up is the middle, the horizon is the rim.
import sharp from'sharp';const N=1024,P=.96;
const h=(x,y)=>{const a=Math.imul(x,1597334677),b=Math.imul(y,3812015801|0);let k=Math.imul(a^b,1597334677);k^=k>>>15;k=Math.imul(k,2246822519|0);k^=k>>>13;return(k>>>16)/65536};
const n=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=h(i,j),b=h(i+1,j),c=h(i,j+1),d=h(i+1,j+1);return(a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v};
const fb=(x,y)=>{let a=.5,r=0;for(let i=0;i<6;i++){r+=a*n(x,y);x=x*2.03+17;y=y*2.03+9;a*=.5}return r};
const o=Buffer.alloc(N*2*N),c8=v=>Math.max(0,Math.min(255,Math.round(v*255)));
for(let j=0;j<N;j++)for(let i=0;i<N;i++){let x=((i+.5)/N*2-1)/P,y=((j+.5)/N*2-1)/P;const r=Math.hypot(x,y);if(r>1){x/=r;y/=r}const q=x*x+y*y,up=(1-q)/(1+q),s=2/(1+q)/(up+.12)*1.25,a=x*s,b=y*s;
 const k=fb(a+3,b+3)+.25*fb(a*3.1,b*3.1)-.12,l=fb(a*1.6+.17,b*1.6-.12);o[j*N*2+i]=c8((k-.25)/.75);o[j*N*2+N+i]=c8((l-.3)/.5)}
const r=await sharp(o,{raw:{width:N*2,height:N,channels:1}}).toColourspace('srgb').webp({quality:92,effort:6}).toFile('src/assets/tex/clouds.webp');console.log('clouds.webp',(r.size/1024|0)+' KB');
