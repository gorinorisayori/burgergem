// Drawing kit for the pictures on the walls (tools/walls.mjs): small helpers that return SVG, and the cast that turns up in every map.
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
export const cloud=(x,y,s,c)=>at(x,y,s,pa('M-46 12Q-60 12-60 0T-44-14Q-40-34-18-32-6-48 14-40 30-38 34-24 56-24 58-4 60 12 44 12Z',c));
export const moon=(x,y,r,c,bg)=>ci(x,y,r,c)+(bg?ci(x+r*.42,y-r*.16,r*.84,bg):'');
export const bolt=(x,y,s,c)=>at(x,y,s,pa('M8-40L-20 6h16L-10 40 22-8H4L18-40Z',c));
export const drip=(x,y,l,w,c)=>li(`M${x} ${y}v${l}`,c,w)+ci(x,y+l,w*.72,c);
// paper: bits of tape, tear-off slips
export const tape=(x,y,w,r=0,c='#d9cfa2')=>g(`rotate(${r} ${x} ${y})`,re(x-w/2,y-9,w,18,c,'opacity=".78"'),re(x-w/2,y-9,w,3,'#fff','opacity=".25"'));
export const slips=(y,w,h,k,t,c,bg,gone=[])=>{let o='';const q=w/k;for(let i=0;i<k;i++)if(!gone.includes(i)){const x=i*q+q*.64,z=y+h-5;o+=re(i*q+1,y,q-2,h,bg)+`<text x="${n(x)}" y="${n(z)}" transform="rotate(-90 ${n(x)} ${n(z)})" font-family="Special Elite" font-size="${n(Math.min(q*.46,13))}" fill="${c}" textLength="${n(h-10)}" lengthAdjust="spacingAndGlyphs">${t}</text>`}return o};
// ---------- the cast ----------
// Hopper, the rabbit of the house. Head about 108 wide, middle at 0,0; the ears go up to -160
export const bunny=({fur='#ece4d4',sh='#cfc3ad',ink='#26221f',inn='#e2a093',eye='dot',mouth='smile',ears=[-13,13],bend=1,w=5,face=''}={})=>{
 const ear=(x,t,b)=>g(`translate(${x} -34) rotate(${t})`,b?pa('M-17 6C-27-32-25-66-12-86L18-80C22-52 20-24 15 6Z',fur,st(ink,w))+pa('M-9 0C-16-28-14-56-6-74L9-71C12-48 11-22 7 0Z',inn)+pa('M-14-84C-10-104 14-112 44-88 56-76 54-56 44-54 34-62 22-70 18-78Z',sh,st(ink,w)):pa('M-17 6C-30-42-28-104-3-122 24-106 25-42 16 6Z',fur,st(ink,w))+pa('M-9 0C-18-38-17-86-3-103 13-86 14-36 7 0Z',inn));
 const E={dot:el(-21,-3,6.5,9.5,ink)+el(21,-3,6.5,9.5,ink)+ci(-18.5,-7,2.6,'#fff')+ci(23.5,-7,2.6,'#fff'),happy:li('M-30 0q9-13 18 0M12 0q9-13 18 0',ink,5),grim:el(-21,0,6.5,8,ink)+el(21,0,6.5,8,ink)+li('M-34-16L-11-9M34-16L11-9',ink,6),x:li('M-28-10l14 14M-14-10l-14 14M14-10l14 14M28-10l-14 14',ink,5),wide:ci(-21,-4,13,'#fff',st(ink,3.5))+ci(21,-4,13,'#fff',st(ink,3.5))+ci(-19,-3,5,ink)+ci(19,-3,5,ink),sleep:li('M-31-2q10 8 20 0M11-2q10 8 20 0',ink,5),none:''}[eye];
 const M={smile:li('M0 20v7M0 27q-11 12-20 2M0 27q11 12 20 2',ink,4),teeth:re(-8,26,16,14,'#fff',st(ink,3))+li('M0 26v14M0 19v7M0 26q-12 10-21 1M0 26q12 10 21 1',ink,3.6),flat:li('M0 20v8M-14 30h28',ink,4),o:li('M0 19v6',ink,4)+el(0,33,7,8,ink),grin:pa('M-24 23Q0 34 24 23 18 47 0 47-18 47-24 23Z','#fff',st(ink,3.6))+li('M-12 28v15M0 30v17M12 28v15',ink,2.4),none:''}[mouth];
 return ear(-24,ears[0],0)+ear(24,ears[1],bend)+pa('M0-46C36-46 56-22 56 10 56 40 32 52 0 52S-56 40-56 10C-56-22-36-46 0-46Z',fur,st(ink,w))+pa('M-52 22C-46 42-26 50 0 50S46 42 52 22C40 38 22 42 0 42S-40 38-52 22Z',sh)+el(-12,23,17,13,'#fff','opacity=".55"')+el(12,23,17,13,'#fff','opacity=".55"')+pa('M-8 9h16Q8 19 0 20-8 19-8 9Z',inn,st(ink,2.6))+M+E+face};
// a rabbit on the run, as a plain shape (signs, stencils, weather vanes)
export const hop=(c='#222',e='')=>pa('M-62 22C-70 4-50-14-26-14-6-16 6-10 18-14 22-24 30-32 42-34 34-52 12-66 4-84 22-84 44-62 52-44 54-60 48-78 56-92 68-78 68-52 62-34 76-30 86-20 88-8 88 2 76 6 64 4 56 14 50 22 44 26L58 48 48 54 26 34C10 36-6 34-14 32L-40 52-66 50-68 42-48 38-40 28C-50 30-60 30-62 22Z',c)+(e?ci(68,-16,4.5,e):'');
// a hen from the side, walking right. About 130 wide
export const hen=({b='#f0e7d6',d='#d3c4a8',k='#26221f',comb='#c8372b',bk='#e0982e',w=4.5,eye=1}={})=>li('M-6 44L-10 74M-10 74l-12 6M-10 74l10 7M14 44L20 74M20 74l-10 7M20 74l13 5',bk,5)+pa('M-68-34C-60-46-50-34-46-24-40-6-20-6-4-8 14-10 18-30 24-46 30-62 54-60 56-42 58-28 54-20 54-8 56 28 34 50 4 50-34 50-52 26-54 0-56-12-66-20-68-34Z',b,st(k,w))+pa('M-34 8C-22-6 8-4 20 6 12 30-14 36-30 24Z',d,st(k,w*.7))+li('M-18 12q12 8 26 0M-14 20q9 6 18 0',k,2.6)+pa('M26-56C22-70 32-76 36-66 38-80 50-78 48-66 58-72 60-60 52-54 44-60 34-60 26-56Z',comb,st(k,w*.7))+pa('M56-44L74-36 56-30Z',bk,st(k,w*.7))+pa('M52-30q10 4 4 16-10-2-8-14Z',comb,st(k,w*.6))+(eye?ci(44,-44,4,k):'');
// a cat that sits with its back to us, or looks at us
export const cat=(c='#2b2a33',{look=0,e='#e9c24a',tail=1}={})=>pa(`M0-78C22-78 32-62 30-44 28-32 24-28 24-22 42-4 48 26 44 58H-44C-48 26-42-4-24-22-24-28-28-32-30-44-32-62-22-78 0-78Z`,c)+pa('M-28-54L-32-92-8-74ZM28-54L32-92 8-74Z',c)+(tail?li('M36 52q38 8 40-20 0-20 16-20',c,12):'')+(look?el(-11,-52,6,7,e)+el(11,-52,6,7,e)+el(-11,-52,2,6,'#111')+el(11,-52,2,6,'#111')+pa('M-4-42h8l-4 5Z','#d98a7e')+li('M0-37v3M0-34q-6 5-10 1M0-34q6 5 10 1',e,1.6)+li('M-16-40l-20-4M-16-37l-20 2M16-40l20-4M16-37l20 2',e,1.2):'');
// a camel walking right. About 230 wide, feet at y 100
export const camel=(c='#8b5a34',d='#5d3a22',leg=1)=>(leg?li('M-62 30L-70 98M-46 34L-40 98M48 30L42 98M62 28L74 98',d,11)+li('M-76 99h12M-46 99h12M36 99h12M68 99h12',d,8):'')+pa('M-92-4C-94-24-78-34-66-36-58-66-40-78-28-58-18-40-8-34 2-38 12-70 34-80 46-54 52-38 60-30 70-32 82-36 84-58 86-78 88-96 98-106 116-106 130-106 142-96 144-86 142-76 130-78 120-78 112-76 112-62 110-44 108-14 92 10 74 18 66 40 36 42-10 42-50 44-84 40-92-4Z',c)+li('M-90 0Q-104 22-96 44',d,5)+pa('M98-104l-4-12 12 8Z',c)+ci(118,-94,3.2,'#1d1511')+li('M128-86h14',d,3);
// a tortoise walking right. The shell is a dome to put things on (top at -58)
export const tort=(sk='#7f8a54',sh='#a0683a',ln='#5c3a20')=>pa('M70 14C88-2 98-22 116-22 132-22 138-10 134 2 126 16 104 18 88 30Z',sk,st(ln,4))+ci(121,-10,4,'#1c1712')+li('M112 2q10 4 20-2',ln,3)+pa('M-66 24h32v34h-34ZM34 24h34v34H36Z',sk,st(ln,4))+pa('M-92 26q-22 4-30 14 18 4 34-2Z',sk,st(ln,4))+pa('M-94 30C-94-34-46-58 0-58S94-34 94 30Z',sh,st(ln,5))+pa('M-30-46L-44-8 0 8 44-8 30-46M-44-8L-88 6M44-8L88 6M0 8v22',"none",st(ln,4));
export const penguin=(k='#23262e',b='#f2efe6',bk='#e79a2c')=>pa('M0-70C34-70 40-40 40-6 40 40 28 62 0 62S-40 40-40-6C-40-40-34-70 0-70Z',k)+pa('M0-34C22-44 28-18 28 6 28 38 18 52 0 52S-28 38-28 6C-28-18-22-44 0-34Z',b)+pa('M-38-14C-60 6-62 28-54 34-44 26-38 14-36 4ZM38-14C60 6 62 28 54 34 44 26 38 14 36 4Z',k)+ci(-12,-46,7,'#fff')+ci(12,-46,7,'#fff')+ci(-10,-45,3.4,'#111')+ci(10,-45,3.4,'#111')+pa('M-9-36h18L0-25Z',bk)+pa('M-26 60q12-10 22 0 2 6-6 6h-14q-6-2-2-6ZM26 60q-12-10-22 0-2 6 6 6h14q6-2 2-6Z',bk);
export const frog=(c='#5f8f3e',d='#3d6328',k='#1f2616')=>pa('M-60 40C-84 40-86 10-62 4-54-24-26-30 0-30S54-24 62 4C86 10 84 40 60 40Z',c,st(k,4))+ci(-28,-32,17,c,st(k,4))+ci(28,-32,17,c,st(k,4))+ci(-28,-32,9,'#f1e7a8')+ci(28,-32,9,'#f1e7a8')+el(-28,-32,6,3,k)+el(28,-32,6,3,k)+li('M-34 4Q0 26 34 4',k,4)+li('M-62 40l-10 10M-50 42l-2 12M-38 42l6 11M62 40l10 10M50 42l2 12M38 42l-6 11',d,6);
export const croc=(c='#5a7d45',k='#26301c')=>pa('M-120 20C-90 6-60-8-30-10L-22-20-12-10 0-20 10-9 22-18 32-7C50-6 58-10 64-20 72-28 84-24 86-14L150-6Q158 0 150 6L86 10 84 14 150 14Q156 20 148 24L70 26Q20 36-40 28-90 28-120 20Z',c,st(k,4))+ci(74,-16,4,'#f3e6a0')+ci(75,-16,2,k)+li('M96 10l4 6 5-6 5 6 5-6 5 6 5-6 5 6 5-6','#f4f0e2',3)+li('M-20 28v16h-10M40 28v16h-10',c,10);
export const fish=(c='#3f8fa0',k='#17333b')=>pa('M-44 0C-24-28 24-28 44 0 24 28-24 28-44 0Z',c,st(k,3.5))+pa('M-40 0l-26-20v40Z',c,st(k,3.5))+ci(24,-5,4,k)+li('M8-16q8 16 0 32M-6-17q7 17 0 34',k,2.4);
export const palm=(x,y,s,t='#6b4a2c',l='#3f7a4a')=>at(x,y,s,li('M0 0Q-8-60 8-120',t,11),pa('M8-122Q-30-160-74-128-40-138 8-118ZM8-122Q50-164 90-126 56-138 8-118ZM8-122Q-20-116-54-84-20-104 8-116ZM8-122Q40-118 66-80 38-104 8-116ZM8-122Q-10-160-34-178-2-168 12-120ZM8-122Q22-160 50-176 24-160 12-118Z',l));
export const carrot=(x,y,s,r=0)=>g(`translate(${x} ${y}) rotate(${r}) scale(${s})`,pa('M-14-20C-14-32 14-32 14-20 14 4 4 34 0 44-4 34-14 4-14-20Z','#e0772a',st('#5a2c12',3))+li('M-10-8h9M10 2H2M-7 14h6','#8d4315',3)+pa('M0-28C-4-44-16-50-20-46-14-40-8-34-3-27ZM0-28C-2-48 2-58 6-56 8-46 6-36 2-27ZM0-28C6-42 16-46 20-42 14-36 8-32 3-27Z','#4f8a3c'));
export const cup=(x,y,s,c,k)=>at(x,y,s,pa('M-30-18h60v22q0 28-30 28T-30 4Z',c,st(k,4)),li('M30-10q20 0 16 16-4 12-18 10',k,5),li('M-12-30q-8-10 0-20M4-30q-8-10 0-20M20-30q-8-10 0-20',k,3.5));
export const gear=(x,y,r,k,c,h=0,hc='#fff')=>{let d='';for(let i=0;i<k;i++){const a=i/k*6.2832,q=6.2832/k;for(const[e,f]of[[-.3,.82],[-.2,1],[.2,1],[.3,.82]])d+=(d?'L':'M')+n(x+Math.cos(a+e*q)*r*f)+' '+n(y+Math.sin(a+e*q)*r*f)}return pa(d+'Z',c)+(h?ci(x,y,r*h,hc):'')};
// a small bundle with a clock on it, as cartoons have it
export const boom=(x,y,s,k='#26221f')=>at(x,y,s,[-24,-8,8,24].map(q=>re(q-8,-34,16,68,'#b5382b',`rx="4" ${st(k,3.5)}`)).join(''),re(-36,-12,72,24,'#3b3a38',st(k,3)),re(-20,-9,40,18,'#1a1f16'),tx(0,6,'0:40','VT323',20,'#8fe06a'),li('M-10-34q-10-26 14-26 26 0 26 20',k,3),li('M28-40l6-8M32-38h9M30-34l7 5','#e8a42c',3));
export const glove=(x,y,s,c,k,m=1)=>g(`translate(${x} ${y}) scale(${s*m} ${s})`,pa('M-30 30C-46 8-42-30-14-38 16-46 44-30 44-4 44 22 26 34 8 34Z',c,st(k,5))+pa('M-8-2C-22 0-28 18-14 24 0 28 14 18 12 6',c,st(k,5))+re(-34,30,44,22,'#efe7d6',`rx="5" ${st(k,5)}`));
// people as plain shapes: a figure with helmet and rifle, walking right (feet at y 60)
export const trooper=(c='#222')=>pa('M-4-62C6-62 13-55 13-46L17-45 17-41 12-41C12-35 8-31 2-30L12-22C16-18 18-14 20-10L44-14 44-18 52-18 52-14 74-15 74-11 52-9 50-4 40-3 36 6 30 5 31-3 16-1 14 14 20 34 28 56 38 58 38 62 18 62 6 34-2 18-10 36-26 52-22 60-28 62-38 50-22 28-18 6C-24-4-24-18-16-26L-8-31C-14-35-17-40-16-48-15-56-10-62-4-62Z',c);
// what they wear. Drawn over the head of bunny() with face:
export const helmet=(c='#4a5a3c',k='#26221f',b='#2b2f26')=>pa('M-64-8C-70-62-36-78 0-78S70-62 64-8Q32-24 0-24T-64-8Z',c,st(k,5))+pa('M-64-8Q-32-24 0-24T64-8L62 0Q32-15 0-15T-62 0Z',b,st(k,3))+li('M-46-58q8-8 18-12','#fff',4,'opacity=".25"');
export const beret=(c='#1d1b1b',k='#26221f',bd='#d9a83a')=>pa('M-62-20C-76-58-24-80 28-72 70-64 80-36 60-20 22-34-26-34-62-20Z',c,st(k,5))+pa('M-62-20C-26-34 22-34 60-20L58-12C22-25-26-25-60-12Z',c,st(k,4))+star(-26,-46,11,bd);
export const goggles=(l='#7fd0d2',s='#5b3a22',k='#26221f')=>re(-56,-26,112,14,s,st(k,4))+ci(-23,-18,20,l,st(k,7))+ci(23,-18,20,l,st(k,7))+li('M-34-26q8-8 16-6M12-26q8-8 16-6','#fff',4);
export const shades=(k='#111')=>re(-42,-17,36,22,k,'rx="7"')+re(6,-17,36,22,k,'rx="7"')+li('M-6-11h12M-42-12l-14-4M42-12l14-4',k,5)+li('M-34-10l10-4M14-10l10-4','#fff',2.6,'opacity=".5"');
export const phones=(c='#d9a83a',k='#26221f')=>li('M-56 2C-62-62 62-62 56 2',k,12)+li('M-56 2C-62-62 62-62 56 2',c,6)+re(-72,-14,26,42,c,st(k,5)+'rx="11"')+re(46,-14,26,42,c,st(k,5)+'rx="11"');
// a hand that points straight at you
export const point=(x,y,s,c,k)=>at(x,y,s,pa('M-50 36C-60-4-40-36-8-40 30-44 54-20 54 14 54 48 30 64 2 64S-44 62-50 36Z',c,st(k,5))+li('M-34 8q-8 18 0 34M-16-6q34-12 50 4M34 26q8 14-2 26',k,4)+pa('M-44 4C-66-6-70-32-54-38-38-40-30-22-22-14Z',c,st(k,5))+ci(6,0,24,c,st(k,5))+el(6,-4,13,10,'#fff','opacity=".22"'));
// both arms up, holding something (at 0,-120)
export const lifter=(c,k,v)=>pa('M-60 92C-66 40-46 14 0 14S66 40 60 92Z',c,st(k,5))+pa('M-52 48C-96 30-100-30-84-92L-58-90C-66-40-60-8-28 22ZM52 48C96 30 100-30 84-92L58-90C66-40 60-8 28 22Z',c,st(k,5))+re(-90,-108,36,24,v,st(k,4)+'rx="8"')+re(54,-108,36,24,v,st(k,4)+'rx="8"');
// what every sheet is made of: poster, board, mural, sign, graffiti, carved panel, small joke
export const P=(n,svg,o={},w=256,h=360,m=.72)=>({n,k:'poster',w,h,m,o,svg}),BD=(n,svg,o={})=>({n,k:'poster',w:512,h:340,m:3,o:{age:.42,...o},svg}),
 MU=(n,w,h,m,svg,o={})=>({n,k:'mural',w,h,m,o:{age:.42,...o},svg}),SG=(n,svg,o={},w=512,h=128,m=2.2)=>({n,k:'sign',w,h,m,o:{age:.5,...o},svg}),GF=(n,w,h,m,svg,o={})=>({n,k:'spray',w,h,m,o,svg}),
 CV=(n,w,h,m,svg,o={})=>({n,k:'carve',w,h,m,o,svg}),EG=(n,w,h,m,svg,k='mural')=>({n,k,w,h,m,o:{age:0},svg});
// a mouse's front door. body: what the door is like
export const mouseDoor=(door,k,sill,extra='',knob='#e0b64c')=>pa('M34 216V92Q34 20 100 20T166 92V216Z',door,st(k,9))+extra+ci(144,136,7,knob,st(k,3))+pa('M36 216h128v-8H36Z',sill);
// a painted window: what is behind it, frame, sill, something in front
export const win=(inside,frame,back,sill='#a98d64',front='',bars=1)=>re(0,0,300,340,'#5a4030')+re(16,16,268,308,back)+clip(re(16,16,268,308,'#000'),inside)+re(16,16,268,308,'none',st(frame,18))+(bars?li('M150 16v308M16 170h268',frame,10):'')+re(-4,316,308,24,sill)+front;
export const pot=(x,y,s,c,k,leaf='#4c8a4a')=>at(x,y,s,pa('M0 0Q-26-20-20-44-4-30 0 0 6-40 24-48 22-16 0 0ZM0-2Q-40-6-44-26-20-24 0-2 20-24 44-26 38-6 0-2Z',leaf),pa('M-22 0h44l-8 34h-28Z',c,st(k,3)));
// a house as children draw it, for skylines
export const hut=(x,y,w,h,c,k,{r=0,rc='#b5532f',win:wn=2,dc='#5b3b22',dome=0,wc='#3b2f28'}={})=>re(x,y-h,w,h,c,st(k,3))+(r?pa(`M${x-6} ${y-h}L${x+w/2} ${y-h-r}L${x+w+6} ${y-h}Z`,rc,st(k,3)):'')+(dome?pa(`M${x+w*.12} ${y-h}A${w*.38} ${w*.42} 0 0 1 ${x+w*.88} ${y-h}Z`,rc,st(k,3)):'')+Array.from({length:wn},(_,i)=>pa(`M${x+w*(i+.5)/wn-5} ${y-h*.52}v-10a5 5 0 0 1 10 0v10Z`,wc)).join('')+pa(`M${x+w*.5-6} ${y}v-14a6 6 0 0 1 12 0v14Z`,dc);
