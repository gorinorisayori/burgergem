// Drawing kit for the pictures on the walls (tools/walls.mjs): small helpers that return SVG. The posters themselves are in front.mjs.
// Everything in here is our own drawing.
let U=0;export const uid=()=>'i'+(++U);
export const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
const n=v=>+(+v).toFixed(2);
export const pa=(d,f='none',o='')=>`<path d="${d}" fill="${f}" ${o}/>`;
export const re=(x,y,w,h,f,o='')=>`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f}" ${o}/>`;
export const ci=(x,y,r,f,o='')=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}" ${o}/>`;
export const el=(x,y,a,b,f,o='')=>`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f}" ${o}/>`;
export const st=(c,w,o='')=>`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}`;
export const li=(d,c,w,o='')=>`<path d="${d}" fill="none" ${st(c,w,o)}/>`;
export const po=(p,f,o='')=>`<polygon points="${p.map(q=>n(q[0])+','+n(q[1])).join(' ')}" fill="${f}" ${o}/>`;
export const g=(t,...b)=>`<g transform="${t}">${b.join('')}</g>`;
export const at=(x,y,s,...b)=>g(`translate(${n(x)} ${n(y)}) scale(${s})`,...b);
export const gr=(o,...b)=>`<g ${o}>${b.join('')}</g>`;
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;');
// letters. f: family, s: size, w: squeeze or stretch to this width, ls: spacing, a: start|middle|end
export const tx=(x,y,t,f,s,c,{w=0,a='middle',ls=0,r=0,o='',sk=0}={})=>`<text x="${n(x)}" y="${n(y)}" font-family="${f}" font-size="${s}" fill="${c}" text-anchor="${a}" ${w?`textLength="${w}" lengthAdjust="spacingAndGlyphs"`:''} ${ls?`letter-spacing="${ls}"`:''} ${r||sk?`transform="rotate(${r} ${x} ${y}) ${sk?`skewX(${sk})`:''}"`:''} ${o}>${esc(t)}</text>`;
// letters on a bow. b > 0 bends upwards (a hill), b < 0 downwards
export const bow=(x,y,wd,b,t,f,s,c,o='')=>{const i=uid();return`<defs><path id="${i}" d="M${x-wd/2} ${y}Q${x} ${y-b*2} ${x+wd/2} ${y}"/></defs><text font-family="${f}" font-size="${s}" fill="${c}" text-anchor="middle" ${o}><textPath href="#${i}" startOffset="50%" textLength="${n(wd*(1+.9*(b/wd)**2)*.97)}" lengthAdjust="spacingAndGlyphs">${esc(t)}</textPath></text>`};
export const lg=(a,b,x2=0,y2=1)=>{const i=uid();return[`<defs><linearGradient id="${i}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`,`url(#${i})`]};
export const grad=(x,y,w,h,a,b)=>{const[d,u]=lg(a,b);return d+re(x,y,w,h,u)};
export const clip=(shape,...b)=>{const i=uid();return`<defs><clipPath id="${i}">${shape}</clipPath></defs><g clip-path="url(#${i})">${b.join('')}</g>`};
// rays of a sun
export const rays=(x,y,r,k,c,o=0,f=.5)=>{let d='';for(let i=0;i<k;i++){const a=(i+o)/k*6.2832,b=a+f/k*6.2832;d+=`M${n(x)} ${n(y)}L${n(x+Math.cos(a)*r)} ${n(y+Math.sin(a)*r)}L${n(x+Math.cos(b)*r)} ${n(y+Math.sin(b)*r)}Z`}return pa(d,c)};
export const star=(x,y,r,c,k=5,q=.45,rot=-Math.PI/2)=>po(Array.from({length:k*2},(_,i)=>{const a=rot+i*Math.PI/k,e=i%2?r*q:r;return[x+Math.cos(a)*e,y+Math.sin(a)*e]}),c);
// printed dots that grow towards one side
export const dots=(x,y,w,h,c,q=8,dir=1,m=.62)=>{let d='';for(let j=0;j*q*.5<h;j++)for(let i=0;i*q<w+q;i++){const px=x+i*q+(j%2)*q*.5,py=y+j*q*.5,t=(py-y)/h,r=q*.5*m*(dir>0?t:1-t);if(r>.35)d+=`M${n(px-r)} ${n(py)}a${n(r)} ${n(r)} 0 1 0 ${n(2*r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2*r)} 0`}return pa(d,c)};
// a line of hills or dunes from x0 to x1, filled down to yb
export const hills=(x0,x1,y,h,k,yb,c,s=1,sharp=0)=>{const r=rng(s*7919+3),w=(x1-x0)/k;let d=`M${n(x0)} ${n(yb)}L${n(x0)} ${n(y)}`;for(let i=0;i<k;i++){const a=x0+i*w,p=h*(.55+r()*.6),t=a+w*(.35+r()*.3),e=y+(r()-.5)*h*.25;d+=sharp?`L${n(t)} ${n(y-p)}L${n(a+w)} ${n(e)}`:`Q${n((a+t)/2)} ${n(y-p*.9)} ${n(t)} ${n(y-p)}T${n(a+w)} ${n(e)}`}return pa(d+`L${n(x1)} ${n(yb)}Z`,c)};
export const waves=(x0,x1,y,a,k,c,w)=>{let d=`M${x0} ${y}`;const q=(x1-x0)/k;for(let i=0;i<k;i++)d+=`q${n(q/4)} ${-a} ${n(q/2)} 0t${n(q/2)} 0`;return li(d,c,w)};
export const drip=(x,y,l,w,c)=>li(`M${x} ${y}v${l}`,c,w)+ci(x,y+l,w*.72,c);
// paper: bits of tape, tear-off slips
export const tape=(x,y,w,r=0,c='#d9cfa2')=>g(`rotate(${r} ${x} ${y})`,re(x-w/2,y-9,w,18,c,'opacity=".78"'),re(x-w/2,y-9,w,3,'#fff','opacity=".25"'));
export const slips=(y,w,h,k,t,c,bg,gone=[])=>{let o='';const q=w/k;for(let i=0;i<k;i++)if(!gone.includes(i)){const x=i*q+q*.64,z=y+h-5;o+=re(i*q+1,y,q-2,h,bg)+`<text x="${n(x)}" y="${n(z)}" transform="rotate(-90 ${n(x)} ${n(z)})" font-family="Special Elite" font-size="${n(Math.min(q*.46,13))}" fill="${c}" textLength="${n(h-10)}" lengthAdjust="spacingAndGlyphs">${t}</text>`}return o};
// a carved stone: grey is height
export const CV=(n,w,h,m,svg,o={})=>({n,k:'carve',w,h,m,o,svg});
