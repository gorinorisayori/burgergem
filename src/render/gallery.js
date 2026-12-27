// The pictures on the walls: posters, murals, signs, graffiti, and what the war did to the walls. Every map has its own sheet and all maps share two more (tools/walls.mjs paints them,
// walls.json says where each picture is on its sheet). Where they hang was worked out ahead of time by tools/hang.mjs, see hang.json, so a map does not load any slower.
import AT from'./walls.json';import HANG from'./hang.json';
const D=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]];
// the sheet a picture is on (0 the map's own, 1 the shared one, 2 the damage) and its place there: [x, y, w, h, metres wide, metres high]
export const artOf=(no,n)=>{const a=AT[no]&&AT[no][n],b=a?null:AT.team&&AT.team[n],c=a||b?null:AT.war&&AT.war[n];return a?[0,a]:b?[1,b]:c?[2,c]:null};
export const hung=(no,l)=>{if(l)HANG[no]=l;return HANG[no]||[]};
export const Gallery={
 gallery(){for(const q of hung(this.no))this.hang(...q)},
 // damage: back -1 goes over posters and paint, 0 under them. Broken plaster has the colour of the wall it is in, soot and dirt have their own
 // name, the middle, which way it faces, metres wide, turned by (degrees). on: painted straight on a wall of this material, whose picture starts at (du,dv)
 hang(n,x,y,z,d,w,rot=0,on='',du=0,dv=0,back=0){const e=artOf(this.no,n);if(!e)return;const[s,q]=e,h=w*q[5]/q[4],N=D[d],ax=d>1,sg=N[0]+N[2],R=ax?[sg,0,0]:[0,0,-sg],a=Math.cos(rot*.01745),b=Math.sin(rot*.01745),top=s==2&&back<0,g=this.G('art'+(top?3:s)+(on?':'+on:'')),tn=s==2&&/^[ABCS]/.test(n)?this.L.under.map(v=>Math.min(1,.12+v*1.12)):[1,1,1],k=g.count,sc=this.scaleOf(on),nx=Math.max(1,Math.ceil(w/1.3)),ny=Math.max(1,Math.ceil(h/1.3)),o=on?.0085:.0105;
  if(back>0){/* a real board: iron plate or planks, the picture on the front */const F=this.side(x,z,0,0,ax,sg);this.part({o:[N[0]*.12,0,N[2]*.12]},()=>{if(back==1){F.box('steel',0,y,.016,w+.03,h+.03,.032,[.3,.28,.26]);for(const e of[-1,1])for(const f of[-1,1])F.box('steel',e*(w/2-.07),y+f*(h/2-.07),.038,.03,.03,.012,[.42,.4,.37])}
    else{F.box('wood',0,y,.03,w+.02,h+.02,.05,[.5,.4,.3]);for(const f of[-1,1])F.box('wood',0,y+f*(h/2+.045),.04,w+.2,.09,.075,[.42,.32,.22]);for(const f of[-1,1])F.box('wood',f*(w/2+.045),y,.04,.09,h,.075,[.42,.32,.22])}})}
  const O=o+(back==1?.033:back>0?.052:top?.002:0),c=g.w||(g.w=[]);for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/ny,p=(u-.5)*w,r=(v-.5)*h,m=p*a-r*b,X=x+R[0]*m+N[0]*O,Y=y+p*b+r*a,Z=z+R[2]*m+N[2]*O;g.p.push(X,Y,Z);g.n.push(...N);g.c.push(...tn);g.u.push(q[0]+q[2]*u,1-q[1]-q[3]*(1-v));c.push((ax?X:Z)/sc+du,Y/sc+dv)}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const m=k+j*(nx+1)+i;g.i.push(m,m+1,m+nx+2,m,m+nx+2,m+nx+1)}}};
