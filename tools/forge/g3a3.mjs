// The battle rifle keeps its shape (tools/forge/src/g3a3.glb) and gets real surfaces, a proper cocking handle and a round in the magazine.
import {fileURLToPath}from'url';
export default async k=>{const inb=(c,a,b)=>c.a.every((v,i)=>v>=a[i])&&c.b.every((v,i)=>v<=b[i]);
 await k.load(fileURLToPath(new URL('./src/g3a3.glb',import.meta.url)),(m,n,c)=>{const part=n=='mag'?'mag':'body';if(/003/.test(m)&&inb(c,[-.03,.05,-.45],[.01,.07,-.39]))return null;return{part,mat:/002/.test(m)?'od':/001/.test(m)?'dark':/00[34]/.test(m)?'mach':part=='mag'?'dark':'park'}});
 // cocking handle in its slot
 k.use('ch','dark');k.box(-.0112,-.0045,.0555,.0665,-.4445,-.4125,{b:.0012,r:.002});k.at({x:-.0105,y:.0612,z:-.4285,rz:.32},()=>{k.lathe([[-.0415,.0002],[-.0405,.0038],[-.0375,.0058],[-.0065,.0058],[-.0045,.0046],[.0005,.0046],[.0005,.0002]],{ax:'x',seg:18,mat:'darkK',o:{r:.0058}});});
 k.use('mag','brass');k.rod('z',0,.0262,-.139,.0056,.046,{b:.0004});k.use('mag','copper');k.lathe([[-.184,.0002],[-.1825,.0014],[-.1745,.0034],[-.1625,.0039],[-.162,.0002]],{y:.0262,seg:14});
 k.mark('L','text',{txt:'HOP STRIKE  G3A3',z:-.0355,y:.0085,w:.052,h:.0058,deep:2.2e-4,part:'body',min:.008,max:.0145});k.mark('L','text',{txt:'7.62x51',z:-.156,y:.0445,w:.024,h:.0052,deep:2.2e-4,part:'body'});k.mark('L','text',{txt:'HS 1729 3/68',z:-.075,y:.0445,w:.038,h:.0046,deep:2e-4,part:'body'});
 k.mark('L','text',{txt:'S',z:-.0265,y:.0112,w:.004,h:.0052,color:'#e4e1d6',part:'body'});k.mark('L','text',{txt:'E',z:-.0365,y:-.0032,w:.004,h:.0048,color:'#c4342a',part:'body'});k.mark('L','text',{txt:'F',z:-.0362,y:-.0115,w:.004,h:.0048,color:'#c4342a',part:'body'});
 k.stains=[{c:[0,.034,-.69],r:.05,k:.5,col:[.014,.012,.011],rough:.75},{c:[.014,.055,-.15],r:.05,k:.35,col:[.014,.012,.01],rough:.75}]};
