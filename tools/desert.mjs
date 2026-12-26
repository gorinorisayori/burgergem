// Walls and floors of the desert towns, for tools/textures.mjs: rough stone in rows, plaster with sand in it, long floor slabs, the worn stones of the alleys.
// Every function returns what the ones over there return: [r,g,b, height, paint]
import{H,mod,cl,mix,ss,vn,pn,pf,warp,cell,net,rough}from'./noise.mjs';import{courses,stone,rocks}from'./own.mjs';
const M3=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const MAS=courses(16,.36,.095,.21,57),SLB=courses(7,.14,.29,.55,23);
// little holes of every shape, in groups: how deep
const pits=(u,v,f,s,g,a=.7,fy=f)=>ss(a,a+.075,pn(u,v,f,s,fy)+g*.13);
export const DESERT={
 // rough blocks, no two alike, laid in rows, with pale mortar that was wiped over their edges here and there
 masonry:(u,v)=>{const[x,y]=warp(u,v,7,1101,.014),[a,c]=rough(x,y,1104,.0042,46),s=stone(MAS,a,c,.013);let d=s.d,id=s.a,i2=s.b,i3=s.c;
  /* one in eight is two flat ones, one on top of the other */if(s.w/s.h>1.7&&H(s.i,s.j,1108)>.87){const e=(s.fy-(H(s.i,s.j,1109)-.5)*.2)*s.h;d=Math.min(d,Math.abs(e));if(e>0){id=H(s.i,s.j,1110);i2=H(s.i,s.j,1111)}}
  const n=pf(u,v,6,1112,5),w=pf(u,v,20,1113,5),g=vn(u,v,470,1114),g2=vn(u,v,170,1115),jw=.0004+.0034*cl(pf(u,v,10,1116,4)*1.8-.5),q=d+(w-.5)*.0055,e=ss(jw,jw+.0032,q),r=cl((q-jw)/.017),rd=1-(1-r)*(1-r)*(1-r),
   sm=ss(.57,.66,pf(u,v,12,1117,5)*.78+(1-ss(0,.02,d))*.25),/* hammer marks: shallow, longer than high */dn=pn(a+i2*3,c+i3,20,1118,48),d2=pf(a+i3,c+i2,34,1119,3,.55,64),grp=ss(.45,.7,pf(u,v,9,1120,4)),pit=pits(u,v,130,1121,grp,.7,170),hole=pits(u,v,46,1122,grp,.72,64),cr=i3>.84?net(u,v,7,1123,.024,.2,.3):0,so=ss(.56,.76,pf(u,v,5,1124,5)),
   k=.7+.13*(id-.5)+.11*(n-.5)+.13*(w-.5)+.09*(dn-.5)+.08*(d2-.5)+.09*(g-.5)+.07*(g2-.5)-pit*.08-hole*.1-cr*.16-so*.045+(rd-.75)*.07,m=.875+.09*(g-.5)+.08*(g2-.5)+.09*(n-.5)-pit*.04;
  const st=M3([k,k*mix(.87,.905,i2),k*mix(.71,.775,i2)],[k*.98,k*.935,k*.865],so*.5),mo=[m,m*.95,m*.855],f=Math.max(1-e,sm*.84);
  return[...M3(st,mo,f),mix(.3+rd*.4+s.fx*(i2-.5)*.18+s.fy*(i3-.5)*.14+(dn-.5)*.13+(d2-.5)*.11+(w-.5)*.12-pit*.07-hole*.12-cr*.1,.37+.2*rd*sm+(g2-.5)*.05+(w-.5)*.09,f)]},
 // plaster with coarse sand in it: grains and little holes, cracks like a map, thin places. Where it has come off altogether is up to the wall, see LOWC in mats.js
 ochre:(u,v)=>{const[x,y]=warp(u,v,5,1131,.06),b=pf(u,v,3,1132,5),m=pf(x,y,9,1133,5),w=pf(u,v,30,1134,4),g=vn(u,v,500,1135),g2=vn(u,v,250,1136),g3=vn(u,v,120,1137),grp=ss(.42,.7,pf(u,v,6,1138,5)),pit=pits(u,v,170,1139,grp,.78),hole=pits(u,v,58,1140,grp,.85,66),cr=net(u,v,8,1141,.022,.46,.58),hr=net(u,v,19,1142,.034,.48,.6),tr=pn(u+(m-.5)*.07,v+(b-.5)*.03,9,1143,20),st=Math.pow(cl(pn(u,v,38,1144,2)*1.1),3)*ss(.42,.7,pf(u,v,3,1145,3)),pa=pf(x,y,4,1146,5),thin=ss(.55,.6,pa),ed=ss(.03,0,Math.abs(pa-.575)),
   k=.83+.13*(b-.5)+.14*(m-.5)+.1*(w-.5)+.12*(g-.5)+.08*(g2-.5)+.05*(g3-.5)-pit*.1-hole*.14-cr*.25-hr*.11-st*.1-thin*.04-ed*.02;
  return[k,k*mix(.965,.985,b),k*mix(.915,.95,m),.6+tr*.13+m*.12+w*.08+(g-.5)*.03+(g2-.5)*.04+g3*.02-pit*.06-hole*.1-cr*.13-hr*.06+(1-thin)*.045,cl(1-hole*.4-cr*.35)]},
 // long smooth slabs, end to end; the joints were filled with something lighter than the stone
 slab:(u,v)=>{const[a,c]=rough(u,v,1161,.0011,60),s=stone(SLB,a,c,.004),n=pf(u,v,5,1162,5),w=pf(u,v,18,1163,5),g=vn(u,v,480,1164),g2=vn(u,v,180,1165),d=s.d+(w-.5)*.0022,e=ss(.0011,.0027,d),rd=ss(.001,.009,d),tan=s.a>.66?1:0,/* pits run along the slab */grp=ss(.4,.75,pf(u,v,8,1166,4))*.8+tan*.3,p1=pits(u+s.b,v+s.c,62,1167,grp,.83,150),p2=pits(u,v,190,1168,grp,.8),lay=pn(u+s.b*3,v+s.c*3,5,1169,40),chip=ss(.68,.74,pf(u,v,34,1170,3))*(1-rd),cr=s.c>.84?net(u,v,5,1171,.012,.2,.3):0,worn=ss(.5,.72,pf(u,v,4,1172,5)),
   k=(tan?.75:.85)+.09*(s.b-.5)+.08*(n-.5)+.08*(w-.5)+.04*(lay-.5)+.05*(g-.5)+.045*(g2-.5)-p1*.1-p2*.05-cr*.15-chip*.07+worn*.02,j=.93+.06*(g-.5)+.06*(n-.5);
  const st=tan?[k,k*mix(.91,.935,s.c),k*mix(.78,.83,s.c)]:[k,k*mix(.945,.965,s.c),k*mix(.81,.86,s.c)];return[...M3([j,j*.975,j*.885],st,e),mix(.42+(g2-.5)*.06,.5+rd*.1+s.fx*(s.b-.5)*.08+s.fy*(s.c-.5)*.05+(n-.5)*.05+(w-.5)*.05+(lay-.5)*.02-p1*.08-p2*.03-cr*.09-chip*.13,e)]},
 // the lanes behind the houses: small dark stones, rounded and greasy from feet, sand in the gaps
 alley:(u,v)=>{const[a,c]=rough(u,v,1181,.003,64),[x,y]=warp(a,c,8,1182,.018),p=rocks(x,y,14,1183,19,.6),n=pf(u,v,5,1187,5),w=pf(u,v,24,1188,4),g=vn(u,v,470,1189),g2=vn(u,v,170,1190),j=p[0]+(w-.5)*.05,e=ss(.02,.07,j),r=cl((j-.02)/.3),rd=1-(1-r)*(1-r),sand=ss(.5,.68,pf(u,v,4,1191,5)),pol=ss(.45,.8,rd)*ss(.35,.65,p[3]),pit=pits(u,v,120,1192,p[2],.7),cr=p[2]>.88?net(u,v,9,1193,.03,.2,.3):0,
   k=.6+.17*(p[2]-.5)+.13*(n-.5)+.14*(w-.5)+.09*(g-.5)+.07*(g2-.5)-pit*.07-cr*.12+pol*.05,s=.68+.09*(g-.5)+.08*(g2-.5)+.1*(n-.5),f=cl((1-e)*.92+sand*.7*(1-rd*.8));
  const st=[k,k*mix(.895,.95,p[3]),k*mix(.79,.9,p[3])];return[...M3(st,[s,s*.93,s*.81],f),mix(.28+Math.sqrt(rd)*.42+(p[4]*(p[2]-.5)+p[5]*(p[3]-.5))*.14+(w-.5)*.12+n*.05-pit*.06-cr*.09,.4+(g2-.5)*.06+sand*.06,f)]}};
export const DSTR={masonry:5.6,ochre:3.6,slab:3,alley:5},DCAV={masonry:[10,.55],ochre:[6,.6],slab:[6,.5],alley:[9,.5]},DMASK=['ochre'];
