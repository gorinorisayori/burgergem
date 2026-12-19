// Draws the world's tileable textures (colour + normal map) from maths, so there is nothing to download or license.
import fs from'fs';import sharp from'sharp';
const N=512,OUT='src/assets/tex';fs.mkdirSync(OUT,{recursive:true});
const H=(x,y,s)=>{let h=(x*374761393+y*668265263+s*1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const mod=(a,n)=>((a%n)+n)%n,sm=t=>t*t*(3-2*t),cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>sm(cl((x-a)/(b-a)));
// tileable value noise: u,v in 0..1, f = cells across
const vn=(u,v,f,s,fy=f)=>{const x=u*f,y=v*fy,i=Math.floor(x),j=Math.floor(y),a=sm(x-i),b=sm(y-j),g=(p,q)=>H(mod(p,f),mod(q,fy),s);return mix(mix(g(i,j),g(i+1,j),a),mix(g(i,j+1),g(i+1,j+1),a),b)};
const fbm=(u,v,f,s,o=4)=>{let r=0,a=.5,t=0;for(let i=0;i<o;i++){r+=a*vn(u,v,f<<i,s+i*17);t+=a;a*=.5}return r/t};
// tileable cell noise: returns [distance to nearest, distance to edge, cell id]
const cell=(u,v,f,s)=>{const x=u*f,y=v*f,i=Math.floor(x),j=Math.floor(y);let a=9,b=9,id=0;for(let p=-1;p<2;p++)for(let q=-1;q<2;q++){const cx=mod(i+p,f),cy=mod(j+q,f),d=Math.hypot(i+p+.15+.7*H(cx,cy,s)-x,j+q+.15+.7*H(cx,cy,s+1)-y);if(d<a){b=a;a=d;id=H(cx,cy,s+2)}else if(d<b)b=d}return[a,b-a,id]};
const bricks=(u,v,nx,ny,gap,s)=>{const r=Math.floor(v*ny),x=u*nx+(r%2)*.5,c=mod(Math.floor(x),nx),fx=x-Math.floor(x),fy=v*ny-r,e=Math.min(Math.min(fx,1-fx)*ny/nx*(1),Math.min(fy,1-fy));return{e:ss(gap*.4,gap,e),id:H(c,r,s),id2:H(c,r,s+5),fx,fy}};
const G=(c,k)=>c.map(v=>v*k);
// every function returns [r,g,b (0..1, neutral so maps can tint it), height]
const T={
 sand:(u,v)=>{const n=fbm(u,v,6,1),g=vn(u,v,256,3),p=cell(u,v,26,5),peb=p[2]>.8?ss(.3,.12,p[0]):0,rip=vn(u,v,14,8,40),k=.74+.2*(n-.5)+.1*(g-.5)+.06*(rip-.5)-peb*.16;return[...G([1,.975,.93],k),n*.5+g*.12+peb*.5+rip*.12]},
 gravel:(u,v)=>{const p=cell(u,v,40,11),q=cell(u,v,18,21),n=fbm(u,v,5,2),k=.62+.3*(p[2]-.5)+.18*(n-.5)-.25*ss(.16,0,p[1]);return[...G([1,.99,.97],k),(1-p[0])*.5+(q[2]>.7?(1-q[0])*.4:0)]},
 paving:(u,v)=>{const b=bricks(u,v,4,6,.06,31),n=fbm(u,v,8,4),g=vn(u,v,200,6),cr=ss(.03,0,Math.abs(fbm(u,v,5,44)-.5))*(b.id>.6?1:0),k=(.72+.16*(b.id-.5)+.2*(n-.5)+.07*(g-.5))*mix(.6,1,b.e)-cr*.15;return[...G([1,.985,.955],k),b.e*.75+n*.22+g*.05-cr*.2+b.id2*.06]},
 plaster:(u,v)=>{const n=fbm(u,v,4,7,5),g=vn(u,v,180,9),m=fbm(u,v,3,60),ex=ss(.66,.7,m+.1*(vn(u,v,40,61)-.5)),b=bricks(u,v,8,20,.1,35),cr=ss(.012,0,Math.abs(fbm(u,v,3,70,5)-.5)),st=vn(u,v,30,71,3);
  const a=.86+.16*(n-.5)+.05*(g-.5)-cr*.18-.07*st*st,br=(.6+.16*(b.id-.5))*mix(.75,1,b.e);return[mix(a,br,ex),mix(a*.985,br*.8,ex),mix(a*.955,br*.64,ex),mix(.7+n*.22+g*.05-cr*.3,.2+b.e*.3,ex)]},
 brick:(u,v)=>{const b=bricks(u,v,6,16,.09,37),n=fbm(u,v,10,13),g=vn(u,v,160,14),s=fbm(u,v,3,15),k=(.7+.32*(b.id-.5)+.2*(n-.5)+.08*(g-.5))*(.9+.2*s);const m=.72+.12*(n-.5);return[mix(m,k*1.02,b.e),mix(m*.97,k*(.93+.1*b.id2),b.e),mix(m*.92,k*(.86+.14*b.id2),b.e),b.e*.7+n*.2+g*.06]},
 block:(u,v)=>{const b=bricks(u,v,3,5,.045,39),n=fbm(u,v,7,16,5),g=vn(u,v,140,17),p=cell(u,v,30,18),pit=p[2]>.85?ss(.25,.05,p[0]):0,k=(.74+.2*(b.id-.5)+.28*(n-.5)+.07*(g-.5))*mix(.5,1,b.e)-pit*.15;return[...G([1,.98,.94],k),b.e*.6+n*.45-pit*.25+g*.04]},
 concrete:(u,v)=>{const n=fbm(u,v,4,19,5),g=vn(u,v,220,20),fx=mod(u*2,1),fy=mod(v*2,1),e=ss(.004,.014,Math.min(fx,1-fx,fy,1-fy)),hx=Math.min(Math.abs(fx-.18),Math.abs(fx-.82)),hy=Math.min(Math.abs(fy-.2),Math.abs(fy-.8)),hole=ss(.022,.014,Math.hypot(hx,hy)),st=vn(u,v,36,23,2),k=(.75+.2*(n-.5)+.06*(g-.5)-.1*st*st)*mix(.72,1,e)-hole*.32;return[...G([.99,1,.99],k),.6*e+n*.16+g*.07-hole*.5]},
 metal:(u,v)=>{const w=.5+.5*Math.sin(u*Math.PI*2*14),ri=ss(.2,.8,w),n=fbm(u,v,6,24,5),st=vn(u,v,60,25,4),ru=ss(.58,.72,n*.75+st*.3),se=mod(v*2,1),seam=ss(0,.015,Math.min(se,1-se)),k=(.8+.1*(n-.5)-.08*st)*mix(.82,1,ri)*mix(.6,1,seam);return[mix(k,.5*(.7+n*.6),ru),mix(k,.28*(.7+n*.6),ru),mix(k,.16*(.7+n*.6),ru),ri*.9+seam*.1-ru*.03]},
 steel:(u,v)=>{const n=fbm(u,v,5,26,5),s=vn(u,v,300,27,6),p=cell(u,v,9,28),chip=ss(.63,.67,n+.16*(p[2]-.5)),k=.84+.1*(n-.5)+.05*(s-.5);return[mix(k,.45,chip),mix(k,.4,chip),mix(k,.37,chip),.6-chip*.2+n*.06]},
 wood:(u,v)=>{const pl=Math.floor(u*6),f=u*6-pl,id=H(pl,0,29),e=ss(.0,.05,Math.min(f,1-f)),w=vn(u,v,6,30+pl,2)*.4,gr=vn(u+w*.05,v,120,31+pl*7,3),g2=vn(u,v,240,33,10),kn=cell(u,mod(v+id,1),5,32),k=(.72+.24*(id-.5)+.3*(gr-.5)+.12*(g2-.5))*mix(.45,1,e)-(kn[2]>.82?.28*ss(.16,.03,kn[0]):0);return[k*1.02,k*.9,k*.74,e*.7+gr*.22+g2*.08]},
 tiles:(u,v)=>{const r=Math.floor(v*10),x=u*14+(r%2)*.5,fx=mod(x,1),fy=mod(v*10,1),cv=Math.sin(fx*Math.PI),id=H(mod(Math.floor(x),14),r,41),k=(.7+.22*(id-.5))*mix(.55,1,cv)*mix(.6,1,ss(0,.18,fy));return[k,k*.95,k*.9,cv*.7+fy*.3]},
 leaf:(u,v)=>{const a=cell(u,v,18,51),b=cell(u,v,28,52),k=.45+.5*(a[2]-.2)*.8+.25*(b[2]-.5)-.5*ss(.0,.5,a[0])*.4;return[k*.92,k,k*.7,(1-a[0])*.8+(1-b[0])*.3]}};
const STR={sand:3,gravel:6,paving:7,plaster:4,brick:7,block:8,concrete:4,metal:9,steel:2,wood:5,tiles:9,leaf:8};
await Promise.all(Object.entries(T).map(async([name,f])=>{const c=Buffer.alloc(N*N*3),h=new Float32Array(N*N),n=Buffer.alloc(N*N*3);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const r=f((x+.5)/N,(y+.5)/N),i=y*N+x;for(let k=0;k<3;k++)c[i*3+k]=cl(r[k])*255;h[i]=r[3]}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const g=(a,b)=>h[mod(b,N)*N+mod(a,N)],s=STR[name]*1.6,dx=(g(x-1,y)-g(x+1,y))*s,dy=(g(x,y+1)-g(x,y-1))*s,l=Math.hypot(dx,dy,1),i=(y*N+x)*3;n[i]=(dx/l*.5+.5)*255;n[i+1]=(dy/l*.5+.5)*255;n[i+2]=(1/l*.5+.5)*255}
 const raw={raw:{width:N,height:N,channels:3}};await sharp(c,raw).webp({quality:82}).toFile(`${OUT}/${name}.webp`);await sharp(n,raw).webp({quality:80}).toFile(`${OUT}/${name}_n.webp`)}));
// contact sheet for checking by eye
if(process.argv[2]){const k=Object.keys(T);await sharp({create:{width:256*6,height:256*4,channels:3,background:'#000'}}).composite((await Promise.all(k.flatMap((n,i)=>[[n,0],[n+'_n',2]].map(async([f,o])=>({input:await sharp(`${OUT}/${f}.webp`).resize(256,256).toBuffer(),left:(i%6)*256,top:((i/6|0)+o)*256})))))).png().toFile(process.argv[2])}
