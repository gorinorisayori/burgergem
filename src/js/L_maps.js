// ============ maps made of rooms ============
// where a covered room meets the open air, the opening gets a wall above it, so it reads as a doorway
function lintels(F,roofs){const{q,o,M,id}=F,cov=(i,j)=>{const x=(i+.5-o)*q,z=(j+.5-o)*q;return roofs.find(r=>Math.abs(x-r[0])<r[2]/2&&Math.abs(z-r[1])<r[3]/2)},edge=(a,b,ax)=>{let run=null;const end=()=>{if(run){const{s,e,f,t}=run,u0=(s-o)*q,u1=(e-o)*q,c=(a-o)*q;F.slabs.push(ax?[c-.25,f+2.9,u0,c+.25,t,u1,'over']:[u0,f+2.9,c-.25,u1,t,c+.25,'over'])}run=null};
  for(let k=0;k<=M;k++){const A=ax?[a-1,k]:[k,a-1],C=ax?[a,k]:[k,a];let g=null;if(k<M&&id[A[1]*M+A[0]]>=0&&id[C[1]*M+C[0]]>=0){const r1=cov(...A),r2=cov(...C);if(!r1!=!r2){const r=r1||r2,f=Math.max(floorOf(F,(A[0]+.5-o)*q,(A[1]+.5-o)*q),floorOf(F,(C[0]+.5-o)*q,(C[1]+.5-o)*q)),t=5.3+r[4]+.9;if(t-f>3.2&&t-f<9.5)g=[f,t]}}
   if(g&&run&&Math.abs(run.f-g[0])<.5&&run.t==g[1]){run.e=k+1;run.f=Math.max(run.f,g[0])}else{end();if(g)run={s:k,e:k+1,f:g[0],t:g[1]}}}};for(let a=1;a<M;a++){edge(a,a,1);edge(a,a,0)}}
// A map is a list of floor rectangles with a height (or a ramp). Everything that is not a room becomes a building. Map units: px on the plan picture.
// room: [x0,y0,x1,y1,height] or [x0,y0,x1,y1,h0,h1,'x'|'y'], then an optional floor look. Heights are in plan units of U metres.
const PLAN=p=>{const q=p.q,S=p.s,Y=h=>(h-p.low)*p.u+.5,X=v=>(v-p.cx)*S,Z=v=>(v-p.cy)*S,o=Math.ceil((p.half+1)/q),M=o*2,id=new Int16Array(M*M).fill(-1),R=[],at=v=>Math.round(v/q)+o;
 for(const r of p.rooms){const ramp=typeof r[6]=='string'&&/^[xy]$/.test(r[6]),n=R.length;R.push({h:Y(r[4]),e:ramp?Y(r[5]):Y(r[4]),a:ramp?r[6]=='x'?1:2:0,x0:X(r[0]),z0:Z(r[1]),x1:X(r[2]),z1:Z(r[3]),look:(ramp?r[7]:r[5])||''});for(let j=at(Z(r[1]));j<at(Z(r[3]));j++)for(let i=at(X(r[0]));i<at(X(r[2]));i++)id[j*M+i]=n}
 const decks=(p.decks||[]).map(d=>[X(d[0]),Z(d[1]),X(d[2]),Z(d[3]),Y(d[4])]),F={q,o,M,id,R,decks,slabs:[],top:Math.max(...R.map(r=>Math.max(r.h,r.e))),base:Y(0)};
 for(const[x0,z0,x1,z1,y]of decks)F.slabs.push([x0,y-.45,z0,x1,y,z1,'deck']);
 const fl=(x,z)=>floorOf(F,x,z);
 // a wall above a doorway: [x0,y0,x1,y1, floor height, opening height in metres, how far it goes up]
 for(const[x0,y0,x1,y1,h,open,up]of p.over||[])F.slabs.push([X(x0),Y(h)+open,Z(y0),X(x1),Y(h)+open+up,Z(y1),'over']);
 // buildings: the biggest rectangles that fit between the rooms, one after the other
 const G=5,wall=new Uint8Array(M*M),isR=(i,j)=>i>=0&&j>=0&&i<M&&j<M&&id[j*M+i]>=0;for(let j=0;j<M;j++)for(let i=0;i<M;i++)if(isR(i,j))for(let b=-G;b<=G;b++)for(let a=-G;a<=G;a++){const u=i+a,v=j+b;if(u>=0&&v>=0&&u<M&&v<M&&id[v*M+u]<0)wall[v*M+u]=1}
 const boxes=[],tall=p.tall||[4.6,5.3,6.1,7.2];let seed=p.seed||7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,H=new Int16Array(M),MAX=Math.round(17/q);
 for(;;){let best=0,B0=null;H.fill(0);for(let j=0;j<M;j++){for(let i=0;i<M;i++)H[i]=wall[j*M+i]?Math.min(MAX,H[i]+1):0;for(let i=0;i<M;i++){let m=H[i];for(let k=i;m&&k>i-MAX&&k>=0;k--){m=Math.min(m,H[k]);const w=i-k+1;if(m*w>best){best=m*w;B0=[k,j-m+1,w,m]}}}}
  if(!best)break;const[i,j,w,d]=B0;for(let b=0;b<d;b++)for(let a=0;a<w;a++)wall[(j+b)*M+i+a]=0;
  let hi=-9,lo=99;for(let b=-2;b<d+2;b++)for(let a=-2;a<w+2;a++)if(isR(i+a,j+b)){const f=fl((i+a+.5-o)*q,(j+b+.5-o)*q);hi=Math.max(hi,f);if(a>=-1&&b>=-1&&a<=w&&b<=d)lo=Math.min(lo,f)}
  if(hi<0)hi=F.base;if(lo>90)lo=hi;boxes.push([(i+w/2-o)*q,(j+d/2-o)*q,w*q,d*q,hi+tall[rnd()*tall.length|0],undefined,lo-.4])}
 for(const[k,x,y,w,d,h,extra]of p.props||[]){const b=Math.max(.1,fl(X(x),Z(y)));boxes.push([X(x),Z(y),w,d,b+h,k,b,extra])}
 const roofs=(p.roofs||[]).map(([x0,y0,x1,y1,h,c,ty])=>[(X(x0)+X(x1))/2,(Z(y0)+Z(y1))/2,X(x1)-X(x0),Z(y1)-Z(y0),Y(h)+(c||3.7)-5.3,ty||'home']);
 if(p.auto)lintels(F,roofs);
 const pt=([x,y])=>[X(x),Z(y)];return{...p.look,title:p.title,half:p.half,nc:1,custom:1,F,boxes,roofs,arches:[],sites:{A:pt(p.sites.A),B:pt(p.sites.B)},spots:{T:p.spots.T.map(pt),CT:p.spots.CT.map(pt)},palmAt:(p.palms||[]).map(pt),decor:(p.decor||[]).map(([k,x,y,...a])=>[k,X(x),Z(y),Math.max(.1,fl(X(x),Z(y))),...a]),signs:(p.signs||[]).map(([k,x,y,h,ax,s])=>[k,X(x),Y(h),Z(y),ax,s])}};

// ---------- Dustbowl: measured from "De_Dust 2 with real light" by Neo_minigan (CC-BY 4.0), at full size ----------
MAPS[1]=PLAN({title:'DUSTBOWL',half:56,q:.8128,s:.1016,u:.2032,cx:584,cy:680,low:-24,seed:4711,
 look:{sand:[.82,.68,.45],wall:[.84,.68,.44],crate:[.62,.43,.2],shadow:[.5,.4,.27],palms:0},
 sites:{A:[920,296],B:[256,284]},spots:{T:[[376,1150],[336,1136],[416,1136],[296,1152],[456,1152]],CT:[[680,332],[684,368],[676,404],[636,400],[600,396]]},
 rooms:[
  // T side
  [80,1072,512,1200,16,'pave'],[192,976,288,1072,16,'pave'],[288,1016,400,1072,16,'pave'],[128,976,192,1104,0,16,'y','pave'],[512,1104,640,1200,16,0,'x'],[640,1104,736,1168,0],
  [512,1072,736,1104,0],[672,1040,736,1072,0],[672,880,832,1040,0],[640,824,736,880,0],[448,816,736,880,0],[512,880,544,1072,0],
  // middle and short
  [512,752,608,816,0],[512,624,576,752,-16,0,'y'],[512,432,576,624,-16],[576,552,608,752,0,'pave'],[608,552,704,592,0,'pave'],[704,544,768,592,0,'pave'],[704,496,768,544,12,0,'y','pave'],[704,432,768,496,12,'pave'],
  // CT side
  [448,312,576,432,-16],[344,304,448,432,0,-16,'x'],[320,304,344,432,0],[576,368,656,440,-16],[656,312,768,432,-16,'pave'],[768,344,896,432,-16,0,'x','road'],
  // A
  [704,256,960,312,12,'pave'],[768,312,960,344,12,'pave'],[896,344,960,368,12,'pave'],[896,176,1040,240,16,'pave'],[896,240,960,256,16,12,'y','pave'],[960,240,1040,368,16,0,'y','road'],
  [896,368,1040,432,0,'road'],[960,432,1040,752,0,'road'],[1040,368,1088,504,1,'tile'],[768,648,960,752,0],[768,752,832,880,0],[880,752,952,880,0],
  [960,752,1040,880,0,-24,'y','road'],[960,880,1040,944,-24,'road'],[1040,672,1088,720,0,8,'y','pave'],[1040,720,1088,864,8,'pave'],
  // tunnels
  [128,816,288,976,0],[128,768,288,800,4],[128,800,288,816,4,0,'y'],[208,688,240,768,4,'pave'],[96,624,288,656,4,'pave'],[192,656,288,688,4,'pave'],[128,592,224,624,4,'pave'],[128,496,160,592,4,'pave'],
  [288,656,352,688,4,-5,'x','pave'],[352,656,384,688,-5,'pave'],[352,624,384,656,-14,-5,'y','pave'],[336,560,512,624,-14,'pave'],
  // B
  [112,336,304,480,0],[128,480,160,496,0,4,'y'],[208,224,304,336,0],[112,168,208,320,4,'pave'],[112,320,208,336,4,0,'y','pave'],[208,480,240,536,0],[304,376,320,424,0,'pave'],[304,304,320,328,5,'pave']],
 decks:[[704,312,768,432,12]],
 over:[[208,752,240,768,4,3.7,3.2],[128,496,160,504,4,3.7,3.4],[504,560,512,624,-14,3.7,3.6],[352,624,384,632,-5,3.7,3],[512,532,576,542,-16,3.3,3.6],[768,756,832,766,0,3.3,2.6],[768,868,832,878,0,3.3,2.6],[304,376,320,424,0,3.3,2.8],[304,304,320,328,5,1.9,3.2]],
 roofs:[[208,688,240,768,4],[96,624,288,656,4],[192,656,384,688,4],[128,592,224,624,4],[128,496,160,592,4],[352,624,384,656,4],[336,560,512,624,-14]],
 props:[
  // doors: closed leaves beside the gap
  ['pdoor',522,537,2.03,.2,3.2],['pdoor',566,537,2.03,.2,3.2],['pdoor',779,761,2.24,.2,3.2],['pdoor',822,772,.2,2.2,3.2],['pdoor',780,873,2.4,.2,3.2],['pdoor',821,862,.2,2.2,3.2],['pdoor',312,383,.2,1.42,3.2],
  // A
  ['ptarp',888,336,1.7,1.7,1.7],['ptarp',948,354,2,2,2.1],['ptarp',946,330,1.7,1.7,1.35],['pbarrel',714,264,.7,.7,1],['pbarrel',722,264,.7,.7,1],['pbarrel',968,250,.8,.8,1.1],['pbarrel',978,248,.8,.8,1.1],
  ['plow',832,342,13,.3,12*0+.95],['plow',928,366,6.2,.3,.95],['plow',958,330,.3,7.4,.95],['pcrate',910,188,1.7,1.7,1.7],['pcar',1064,470,1.9,4.3,1.45,'#3f8f96'],['pcrate',888,424,1.3,1.3,1.3],
  // long
  ['pblue',848,658,3.1,1.9,2.5],['pcrate',872,656,1.2,1.2,1.2],['pcrate',824,788,1.5,1.5,1.5],['pcrate',890,868,1.7,1.7,1.7],['pcrate',970,930,1.7,1.7,1.7],['pbarrel',1080,860,.8,.8,1.1],['pcrate',1078,742,1.5,1.5,1.4],
  // middle
  ['pcrate',564,586,2,2,1.62],['pcrate',456,828,1.5,1.5,1.5],['pcrate',728,1094,1.6,1.6,1.6],['pcrate',822,1030,1.6,1.6,1.6],['pbarrel',680,960,.8,.8,1.1],['pcrate',536,1064,1,1,1],
  // CT and B doors
  ['ptarp',648,376,1.6,1.6,1.7],['pcrate',360,420,2.1,2.1,2.1],['pcrate',360,400,1.3,1.3,1.2],['pcrate',412,316,2.1,2.1,1.4],['pcrate',330,310,1.2,1.2,1.1],
  // B
  ['pcrate',220,352,2.2,2.2,2.4],['pcrate',290,240,2.1,2.1,2.5],['ptarp',272,246,1.4,1.4,1.3],['ptarp',232,296,1.9,1.9,1.4],['pcrate',124,180,2.1,2.1,2.5],['pcrate',146,178,2.1,2.1,1.4],['pbarrel',120,312,.8,.8,1.1],['pcar',288,458,2,4.2,1.45,'#b9a27a'],['plow',206,236,.3,10,.9],
  // tunnels and T
  ['pcrate',104,640,1.4,1.4,1.4],['pcrate',404,616,1.4,1.4,1.4],['pcrate',138,778,1.5,1.5,1.5],['pcrate',278,940,1.6,1.6,1.6],['pcrate',208,990,2.6,2.6,2.4],['pcrate',388,1030,2,2,2],['pcrate',96,1090,2,2,1.5],['pbarrel',280,1066,.8,.8,1.1],['pbarrel',500,1112,.8,.8,1.1]],
 palms:[[640,836],[768,262],[820,262],[904,236],[452,872],[92,1192],[1084,372]],
 signs:[['goose',980,177,16,'z',1],['A',834,257,12,'z',1],['B',303,262,0,'x',-1]]});
