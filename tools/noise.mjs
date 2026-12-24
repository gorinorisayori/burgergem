// Tileable noise for the texture tools.
export const H=(x,y,s)=>{let h=(x*374761393+y*668265263+s*1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
export const mod=(a,n)=>((a%n)+n)%n,sm=t=>t*t*(3-2*t),cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>sm(cl((x-a)/(b-a)));
// tileable value noise: u,v in 0..1, f = cells across
export const vn=(u,v,f,s,fy=f)=>{const x=u*f,y=v*fy,i=Math.floor(x),j=Math.floor(y),a=sm(x-i),b=sm(y-j),g=(p,q)=>H(mod(p,f),mod(q,fy),s);return mix(mix(g(i,j),g(i+1,j),a),mix(g(i,j+1),g(i+1,j+1),a),b)};
// tileable gradient noise, middle at .5: no blocks to be seen, unlike value noise
const DC=Array.from({length:256},(_,i)=>Math.cos(i/256*6.28319)),DS=Array.from({length:256},(_,i)=>Math.sin(i/256*6.28319)),sq=t=>t*t*t*(t*(t*6-15)+10);
export const pn=(u,v,f,s,fy=f)=>{const x=u*f,y=v*fy,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,k=(p,q,X,Y)=>{const t=H(mod(p,f),mod(q,fy),s)*256|0;return DC[t]*X+DS[t]*Y},w=sq(a);return .5+.75*mix(mix(k(i,j,a,b),k(i+1,j,a-1,b),w),mix(k(i,j+1,a,b-1),k(i+1,j+1,a-1,b-1),w),sq(b))};
export const fbm=(u,v,f,s,o=4)=>{let r=0,a=.5,t=0;for(let i=0;i<o;i++){r+=a*vn(u,v,f<<i,s+i*17);t+=a;a*=.5}return r/t};
export const pf=(u,v,f,s,o=5,g=.5,fy=f)=>{let r=0,a=1,t=0;for(let i=0;i<o;i++){r+=a*(pn(u,v,f<<i,s+i*13,fy<<i)-.5);t+=a;a*=g}return .5+r/t*1.45};
export const warp=(u,v,f,s,k)=>[u+(pf(u,v,f,s,3)-.5)*k,v+(pf(u,v,f,s+90,3)-.5)*k];
// tileable cell noise: returns [distance to nearest, distance to edge, cell id]
export const cell=(u,v,f,s)=>{const x=u*f,y=v*f,i=Math.floor(x),j=Math.floor(y);let a=9,b=9,id=0;for(let p=-1;p<2;p++)for(let q=-1;q<2;q++){const cx=mod(i+p,f),cy=mod(j+q,f),d=Math.hypot(i+p+.15+.7*H(cx,cy,s)-x,j+q+.15+.7*H(cx,cy,s+1)-y);if(d<a){b=a;a=d;id=H(cx,cy,s+2)}else if(d<b)b=d}return[a,b-a,id]};
// a net of cracks (the borders of warped cells), only where the mask lets it through
export const net=(u,v,f,s,w,a,b)=>{const m=ss(a,b,pf(u,v,3,s+7,3));if(m<=0)return 0;const[x,y]=warp(u,v,f*3,s+3,.5/f);const[p,q]=warp(x,y,f*12,s+5,.12/f);return ss(w,w*.2,cell(p,q,f,s)[1])*m};
export const rough=(u,v,s,k,f=70)=>[u+(vn(u,v,f,s)-.5)*k+(vn(u,v,f*3,s+1)-.5)*k*.5,v+(vn(u,v,f,s+2)-.5)*k+(vn(u,v,f*3,s+3)-.5)*k*.5];
