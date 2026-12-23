// ============ blood: a bullet that goes through somebody paints what is behind them. close walls get a splatter with runs, open ground gets drops thrown away from the shooter ============
let gore=true;try{gore=localStorage.getItem(KEY('hs_gore'))!=='0'}catch(e){}
const inWall=(x,y,z)=>B.some(b=>Math.abs(x-b[0])<b[2]/2+.01&&Math.abs(z-b[1])<b[3]/2+.01&&y<b[4]);
// how far the surface goes on to each side of a point, so nothing hangs in the air past a corner. returns the visible part [left,right,bottom,top] of a decal
const bloodClip=(p,n,x,y,size)=>{const o=[p[0]+n[0]*.12,p[1]+n[1]*.12,p[2]+n[2]*.12],back=n.map(v=>-v),on=(a,s)=>{const q=[o[0]+a[0]*s,o[1]+a[1]*s,o[2]+a[2]*s];if(n[1]>.5){const f=floorAt(q[0],q[2],q[1]+.3);return Math.abs(f-p[1])<.09&&!inWall(q[0],p[1]+.05,q[2])}return q[1]>floorAt(q[0],q[2],q[1]+.4)-.02&&wallDist(q,back,.4)<.3},reach=(a,k)=>{const m=size*k;let d=0;for(let i=1;i<=6;i++){const s=m*i/6;if(!on(a,s))return d+m/24;d=s}return m};
 const neg=v=>v.map(c=>-c),l=reach(neg(x),.5),r=reach(x,.5),b=reach(neg(y),.5),t=reach(y,.5);return[l>=size*.5?0:.5-l/size,r>=size*.5?1:.5+r/size,b>=size*.5?0:.5-b/size,t>=size*.5?1:.5+t/size]};
const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function bloodWall(q,n,size,cell,dur){const B=HS3.effects().B,c=[q[0],q[1]-size*.13,q[2]],up=[0,1,0];B.put(c,n,up,size,cell,dur,bloodClip(c,n,cross3(up,n),up,size))}
function bloodFloor(x,z,y0,dir,size,cell,dur=0,al=1){const y=floorAt(x,z,y0);if(y<-50||y0-y>3.5||inWall(x,y+.05,z))return;const l=Math.hypot(dir[0],dir[2])||1,up=[dir[0]/l,0,dir[2]/l],n=[0,1,0],p=[x,y,z];HS3.effects().B.put(p,n,up,size,cell,dur,bloodClip(p,n,cross3(up,n),up,size),al)}
// b: where the bullet went in, d: its direction, pw: how hard (1 = a rifle), kill: it was the last one
window.hsBlood=(b,d,pw,kill)=>{const fx=HS3.effects();if(!gore){fx.impact(b,d.map(v=>-v),'stone');return}
 fx.gore(b,d,pw);const out=b.map((v,i)=>v+d[i]*.3),reach=2.6+pw*.9,w=wallDist(out,d,reach+.1),R=Math.random;
 if(w<reach){const far=out.map((v,i)=>v+d[i]*w);far[1]-=w*w*.035;const n=wallN(far);if(n&&Math.abs(n[0][1])<.5){const k=1-w/reach*.45,size=Math.min(2.1,(1.1+R()*.5)*(.72+pw*.34)*k*(kill?1.2:1));bloodWall(far,n[0],size,R()*4|0,2.2+R()*2.4);
   for(let i=0;i<(kill?2:R()<.4?1:0);i++){const s=[0,1,0],x=cross3(s,n[0]),a=(R()-.5)*1.5*size,c=(R()-.35)*1.2*size,q=[far[0]+x[0]*a,far[1]+c,far[2]+x[2]*a];if(wallDist([q[0]+n[0][0]*.12,q[1],q[2]+n[0][2]*.12],n[0].map(v=>-v),.4)<.3)bloodWall(q,n[0],size*(.35+R()*.3),7,0)}
   // some of it runs down to the floor in front of the wall
   if(kill||R()<.35)bloodFloor(far[0]+n[0][0]*(.25+R()*.3),far[2]+n[0][2]*(.25+R()*.3),far[1],d,.5+R()*.4,7);return}
  if(n)return bloodFloor(far[0],far[2],far[1]+.2,d,.9+R()*.5,4+(R()*2|0))}
 // nothing close behind: it lands on the ground
 if(kill||R()<.3+pw*.25){const f=.9+R()*1.1;bloodFloor(b[0]+d[0]*f,b[2]+d[2]*f,b[1],d,(1.1+R()*.7)*(.75+pw*.25)*(kill?1.2:1),4+(R()*2|0),.35)}};
const bloodPw=(w,fl)=>{return(W[w]&&W[w][7]>1?.42:Math.max(.55,Math.min(2,(W[w]?W[w][1]:30)/34)))*(fl==3?1.45:1)};
{const row=document.createElement('div');row.className='row';row.innerHTML='<label>BLOOD</label><span id="goreR"><button class="chip" data-v="1">On</button><button class="chip" data-v="0">Off</button></span>';const mk=()=>row.querySelectorAll('button').forEach(b=>b.classList.toggle('on',(b.dataset.v=='1')==gore));row.querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();gore=b.dataset.v=='1';try{localStorage.setItem(KEY('hs_gore'),gore?'1':'0')}catch(_){}mk()});mk();const t=$('slowR');t&&t.closest('.row').after(row)}
