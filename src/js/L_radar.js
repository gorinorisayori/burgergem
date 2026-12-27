// ============ the radar, after CS2: the map seen from above, round, turning with you, and the name of the place you are in ============
// the picture is drawn once for each map, straight from its floor plan: rooms by height, ramps as a slope, crates and cars on top, a thin line where a wall begins
const RPX=5,RDM=34;                                // points of the picture per metre; metres from the middle of the radar to its rim
let radarPic=null,radarKey='',radarBox=null,radarNames=null;
// what every room is called, in the order the rooms of a map are written down (*3 = the next three). After CS2's own names for the maps they follow
const PLACES={
 0:'T Start|Side Alley|Top of Mid|House|Back Alley|Apartments*5|Top of Mid|Middle*2|Underpass*2|Sniper\'s Nest|Catwalk*4|Connector|Jungle|Stairs|Bombsite A|T Ramp*2|Palace Alley*2|Palace Interior|Balcony|CT Start|Ticket Booth|Jungle|CT Start|Shop*2|Bombsite B',
 1:'T Start|Outside Tunnel|T Start|Outside Tunnel|T Ramp*2|Outside Long*3|Top of Mid*2|T Ramp|Top of Mid|Middle*2|Catwalk*2|Short Stairs*2|Extended A|Mid Doors|B Doors*2|CT Start*2|Under A|Bombsite A*5|A Ramp*2|Long A*3|Long Doors|Long A|Pit*2|Side*2|Outside Tunnel|Upper Tunnel|Outside Tunnel|Upper Tunnel*5|Tunnel Stairs*3|Lower Tunnel|Bombsite B|Upper Tunnel|Bombsite B*4|B Doors|B Window',
 2:'T Start*2|Outside*3|Lobby|Squeaky|Hut|Bombsite A|Main|Mini|CT Start*2|Heaven*3|Radio|Trophy Room|Ramp*3|Bombsite B|CT Stairs|Decon|Secret|Tunnels*3',
 3:'Front Yard*3|Street|T Start|Garage|Back Yard*5|Side Entry*3|Side Hall|Main Entry|Stairs*5|Back Entry*3|Back Stairs*3|Back Hall|Main Hall|Middle Hall|Long Hall*2|CT Start|Cubicle Hall|Copy Room*2|Bombsite B*2|Break Room|Kitchen|Meeting Room|East Hall|Office|Reception|East Hall|Bombsite A*2|Cubicles*2|Server Room*2',
 4:'T Start|T Ramp*2|Alley*3|Banana*3|Bombsite B|Speedway|Ruins|Speedway*2|Middle|Top of Mid|Arch*2|CT Start*2|Second Mid|Apartments*2|Boiler|Balcony|Library*2|A Alley|Library|Bombsite A|Short A|Graveyard|Pit*2',
 5:'T Start|T Street*2|Ruins|T Alley*2|A Main|Bombsite B|Bombsite A|Middle|Top of Mid|Canal|Bridge|Canal*2|B Connector|A Connector|CT Start|Temple|A Street*2|B Street*2|A Walkway|B Walkway',
 6:'T Start|Alley*2|Ivy|T Main|Brown Halls*3|Bombsite A|Pop Dog|Connector|Z Connector|Bombsite B|B Alley|Lower B Ramp|Upper B Ramp*2|CT Start|CT Ramp|CT Hall|Hell|Heaven*2|Showers*2|B Halls*2',
 7:'T Start|T Mid|Top of Mid|Middle*2|A Alley*2|A Main*2|Bombsite A|Donut*3|Red Room|B Alley*2|B Main*2|Bombsite B|Cave|Elbow*2|Ruins*3|House|CT Start|A Long*2|B Long*2',
 8:'T Start|Town Gate|Top of Mid*2|Fountain Court|Middle|Tea Room*2|Long Lane*2|Long A*2|Workshop|Short A*3|Arcade*2|Junction*2|CT Ramp|Bombsite A|A Street|CT Start*2|Upper Town*2|B Street*3|Kitchens*3|Covered Passage*2|Bombsite B|Weavers\' Alley|Weavers\' House*2|Side Stairs|Weavers\' House*3|Loggia'};
const DECKN={0:'Catwalk',1:'Extended A',5:'Bridge'};
const roomNames=n=>(PLACES[n]||'').split('|').flatMap(s=>{const[m,k]=s.split('*');return Array(+k||1).fill(m)});
// where somebody is. a wall you lean on belongs to the room next to it
function placeOf(x,z,y=0){const F=FL;if(!F||!radarNames)return'';const N=radarNames;for(const d of F.decks)if(y>d[4]-.5&&x>d[0]-.3&&x<d[2]+.3&&z>d[1]-.3&&z<d[3]+.3)return DECKN[mapNo]||'';
 const i=Math.floor(x/F.q+F.o),j=Math.floor(z/F.q+F.o);let r=-1;for(let k=0;k<4&&r<0;k++)for(let b=-k;b<=k&&r<0;b++)for(let a=-k;a<=k;a++){if(Math.max(Math.abs(a),Math.abs(b))!=k)continue;const u=i+a,v=j+b;if(u<0||v<0||u>=F.M||v>=F.M)continue;const q=F.id[v*F.M+u];if(q>=0){r=q;break}}
 if(r<0)return'';if(mapNo==1&&r==14&&z<-13.7)return'Mid Doors';return N[r]||''}
function radarMap(){const F=FL,H=HALF+1,n=Math.min(1400,Math.ceil(H*2*RPX)),K=n/(H*2),c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),P=v=>(v+H)*K;radarBox=[-H,-H,H,H];
 if(!F){g.fillStyle='#747a7e';for(const b of B)if(b[2]>0&&b[3]>0){if(b[2]>HALF*1.5||b[3]>HALF*1.5)continue;g.fillRect(P(b[0]-b[2]/2),P(b[1]-b[3]/2),Math.max(1,b[2]*K),Math.max(1,b[3]*K))}return c}
 // how high the floors go on this map: the lowest is dark, the highest light. every map keeps a little of its own colour
 const hs=[],L=(MAPS[mapNo]||{}).sand||[.6,.6,.6],m=(L[0]+L[1]+L[2])/3,tn=L.map(v=>.72+.28*v/m);let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(let j=0;j<F.M;j++)for(let i=0;i<F.M;i++){const r=F.R[F.id[j*F.M+i]];if(r){hs.push(r.a?(r.h+r.e)/2:r.h);const x=(i-F.o)*F.q,z=(j-F.o)*F.q;x0=Math.min(x0,x);z0=Math.min(z0,z);x1=Math.max(x1,x+F.q);z1=Math.max(z1,z+F.q)}}radarBox=[x0,z0,x1,z1];hs.sort((a,b)=>a-b);
 const lo=hs[hs.length*.03|0],hi=Math.max(lo+1.5,hs[hs.length*.97|0]),sh=h=>{const k=Math.max(0,Math.min(1,(h-lo)/(hi-lo)));return[70+56*k,74+54*k,77+51*k]},rgb=(a,k=1)=>`rgb(${a.map((v,i)=>v*k*tn[i]|0)})`,q=F.q*K,at=i=>P((i-F.o)*F.q);
 // the line around everything you can walk on
 g.fillStyle='#b9c0c4';for(let j=0;j<F.M;j++)for(let i=0;i<F.M;i++)if(F.id[j*F.M+i]>=0)g.fillRect(at(i)-1.3,at(j)-1.3,q+2.6,q+2.6);
 for(let j=0;j<F.M;j++)for(let i=0;i<F.M;i++){const k=F.id[j*F.M+i];if(k<0)continue;g.fillStyle=rgb(sh(floorOf(F,(i+.5-F.o)*F.q,(j+.5-F.o)*F.q)));g.fillRect(at(i),at(j),q+.6,q+.6)}
 // steps: thin lines across every ramp
 g.fillStyle='rgba(18,22,26,.3)';for(const r of F.R){if(!r.a)continue;const l=r.a==1?r.x1-r.x0:r.z1-r.z0;for(let s=.45;s<l;s+=.9)if(r.a==1)g.fillRect(P(r.x0+s),P(r.z0),1,(r.z1-r.z0)*K);else g.fillRect(P(r.x0),P(r.z0+s),(r.x1-r.x0)*K,1)}
 // a drop you cannot simply walk over is a thin dark line
 g.fillStyle='rgba(16,19,22,.6)';for(let j=1;j<F.M;j++)for(let i=1;i<F.M;i++){if(F.id[j*F.M+i]<0)continue;const m=(a,b)=>floorOf(F,(a+.5-F.o)*F.q,(b+.5-F.o)*F.q),h=m(i,j);if(F.id[j*F.M+i-1]>=0&&Math.abs(m(i-1,j)-h)>.75)g.fillRect(at(i)-.6,at(j),1.3,q);if(F.id[(j-1)*F.M+i]>=0&&Math.abs(m(i,j-1)-h)>.75)g.fillRect(at(i),at(j)-.6,q,1.3)}
 // things that stand on the floor
 for(const b of B){const x=b[0],z=b[1],f=floorOf(F,x,z);if(f<-50||!b[5]||b[2]>14||b[3]>14)continue;const h=b[4]-f;if(h<.5)continue;g.fillStyle='rgba(18,21,24,.7)';g.fillRect(P(x-b[2]/2)-.7,P(z-b[3]/2)-.7,b[2]*K+1.4,b[3]*K+1.4);g.fillStyle=rgb(sh(f+Math.min(3,h)),h>1.3?1.32:1.14);g.fillRect(P(x-b[2]/2)+.3,P(z-b[3]/2)+.3,Math.max(1,b[2]*K-.6),Math.max(1,b[3]*K-.6))}
 for(const d of F.decks){g.fillStyle='rgba(18,21,24,.8)';g.fillRect(P(d[0])-1,P(d[1])-1,(d[2]-d[0])*K+2,(d[3]-d[1])*K+2);g.fillStyle=rgb(sh(d[4]),1.12);g.fillRect(P(d[0]),P(d[1]),(d[2]-d[0])*K,(d[3]-d[1])*K)}
 return c}
// ---------- everybody has a colour for the match, the same on every screen ----------
const PCOL=['#6fb2ff','#f09a35','#1fb878','#c062e0','#efe23f'];let pcT=-1e9,pcM=new Map();
const pcOf=p=>{const t=performance.now();if(t-pcT>1000||!pcM.has(p)){pcT=t;pcM=new Map();const l=everyone();for(const tm of['T','CT']){const a=l.filter(e=>e.team==tm).map(e=>[onlinePlay?String(hsKeyOf(e)):e==me?'':String(Object.keys(others).find(k=>others[k]==e)),e]).sort((a,b)=>a[0].localeCompare(b[0],'en',{numeric:true}));a.forEach((e,i)=>pcM.set(e[1],PCOL[i%PCOL.length]))}}return pcM.get(p)||PCOL[0]};
// ---------- drawing it ----------
const plc=document.createElement('div');plc.id='plc';document.body.insertBefore(plc,$('menu'));
let rdS=0,rdAt=-1e9,rdWas='',seenM=new Map(),deadM=[],rdDead=new Set();
const TAU=Math.PI*2;
function radarFrame(now){const cv=$('radar'),R=cv.getContext('2d');if(!R)return;const big=match&&!dm&&!kz&&(me.dead||boardOn)&&!!FL,st=big?'1':'0';
 if(document.body.dataset.map!=st){document.body.dataset.map=st;rdAt=-1e9}
 if(now-rdAt>700){rdAt=now;const s=Math.round(cv.clientWidth*Math.min(2,devicePixelRatio||1));if(s>20&&s!=cv.width){cv.width=s;cv.height=s}}
 const key=mapNo+'_'+HALF+'_'+B.length+'_'+(FL?FL.R.length:0);if(key!=radarKey){radarKey=key;radarPic=radarMap();radarNames=FL&&roomNames(mapNo);seenM.clear();deadM=[];rdDead.clear()}
 const S=cv.width,c=S/2,u=S/223,H=HALF+1,cs=getHudCol(),eye=me.dead&&match&&hsSpec()||me;
 // small: round, you in the middle, forward is up. big (scoreboard, or you are dead): the whole map, north is up
 const rim=c-3*u,W_=radarBox[2]-radarBox[0],D_=radarBox[3]-radarBox[1],k=big?(S-16*u)/Math.max(W_,D_):rim/RDM,yaw=big?0:me.yaw,cx=big?(radarBox[0]+radarBox[2])/2:me.x,cz=big?(radarBox[1]+radarBox[3])/2:me.z,co=Math.cos(yaw),si=Math.sin(yaw),at=(x,z)=>{const dx=(x-cx)*k,dz=(z-cz)*k;return[c+dx*co-dz*si,c+dx*si+dz*co]};
 R.setTransform(1,0,0,1,0,0);R.clearRect(0,0,S,S);R.save();R.beginPath();if(big)R.rect(0,0,S,S);else R.arc(c,c,rim,0,TAU);R.clip();R.fillStyle=big?'rgba(12,15,18,.78)':'rgba(14,17,20,.56)';R.fillRect(0,0,S,S);
 R.translate(c,c);R.rotate(yaw);const pk=k*(H*2)/radarPic.width;R.scale(pk,pk);R.globalAlpha=big?.95:.86;R.drawImage(radarPic,-(cx+H)/(H*2)*radarPic.width,-(cz+H)/(H*2)*radarPic.width);R.globalAlpha=1;R.setTransform(1,0,0,1,0,0);
 // how far your steps can be heard right now
 if(!big&&!me.dead&&me.ground&&me.crouch<.5&&Math.hypot(me.vx,me.vz)>3.4&&!walkKey){R.strokeStyle='rgba(255,255,255,.5)';R.lineWidth=1.1*u;R.beginPath();R.arc(c,c,18*k,0,TAU);R.stroke()}
 // whoever you are watching from the big map: what they look at
 if(big&&!eye.dead){const[x,y]=at(eye.x,eye.z),a=-eye.yaw-Math.PI/2,g=R.createRadialGradient(x,y,0,x,y,34*u);g.addColorStop(0,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');R.fillStyle=g;R.beginPath();R.moveTo(x,y);R.arc(x,y,34*u,a-.62,a+.62);R.fill()}
 R.restore();
 const lim=rim-7*u,clampR=([x,y],m=lim)=>{if(big)return[x,y,0];const dx=x-c,dy=y-c,d=Math.hypot(dx,dy);return d>m?[c+dx/d*m,c+dy/d*m,Math.atan2(dy,dx)]:[x,y,0]},far=([x,y])=>!big&&Math.hypot(x-c,y-c)>rim-3*u;
 const text=(t,x,y,col,px)=>{R.font=`700 ${px}px HSSans,sans-serif`;R.textAlign='center';R.textBaseline='middle';R.lineWidth=2.4*u;R.strokeStyle='rgba(0,0,0,.55)';R.strokeText(t,x,y+u*.6);R.fillStyle=col;R.fillText(t,x,y+u*.6)};
 // sites, held at the rim when they are further away
 if(match&&!dm)for(const n in SITES){const[x,y]=clampR(at(...SITES[n]),rim-1*u);text(n,x,y,'#f0c14a',(big?17:18)*u)}
 // pings
 if(typeof pings!='undefined')for(const p of pings){const[x,y]=clampR(at(p.x,p.z)),a=((now-p.t)%900)/900,e=p.k=='e';R.strokeStyle=e?`rgba(255,70,60,${1-a})`:`rgba(255,255,255,${1-a})`;R.lineWidth=2*u;R.beginPath();R.arc(x,y,(3+a*13)*u,0,TAU);R.stroke();R.fillStyle=e?'#ff4a3c':'#fff';R.beginPath();R.arc(x,y,3*u,0,TAU);R.fill()}
 // a player: a dot in their colour with a white arrow for where they look. too far away: an arrow at the rim. on another floor: an arrow up or down
 const dot=(p,col,own)=>{const q=at(p.x,p.z),r=(own?6.4:5.6)*u;if(!own&&far(q)){const[x,y,a]=clampR(q,rim-3*u);R.save();R.translate(x,y);R.rotate(a);R.fillStyle=col;R.beginPath();R.moveTo(6.500*u,0);R.lineTo(-5*u,-6.500*u);R.lineTo(-5*u,6.500*u);R.fill();R.restore();return}
  const[x,y]=q,dy=big?0:(p.y||0)-(me.y||0);R.save();R.translate(x,y);R.save();R.rotate(yaw-(p.yaw||0));R.fillStyle='#fff';R.beginPath();R.moveTo(0,-r*1.95);R.lineTo(-r*.78,-r*.72);R.lineTo(r*.78,-r*.72);R.fill();R.restore();R.fillStyle=col;R.strokeStyle='rgba(0,0,0,.4)';R.lineWidth=1*u;R.beginPath();if(!own&&Math.abs(dy)>2.300){const s=dy>0?-1:1;R.moveTo(0,s*r*1.15);R.lineTo(-r*1.1,-s*r*.8);R.lineTo(r*1.1,-s*r*.8);R.closePath()}else R.arc(0,0,r,0,TAU);R.fill();R.stroke();R.restore()};
 const cross=(x,y,col,al)=>{R.globalAlpha=al;R.strokeStyle='rgba(0,0,0,.5)';for(const[w,s]of[[4,'rgba(0,0,0,.55)'],[2.200,col]]){R.lineWidth=w*u;R.strokeStyle=s;R.beginPath();R.moveTo(x-4.500*u,y-4.500*u);R.lineTo(x+4.500*u,y+4.500*u);R.moveTo(x+4.500*u,y-4.500*u);R.lineTo(x-4.500*u,y+4.500*u);R.stroke()}R.globalAlpha=1};
 for(const e of Object.values(others)){const ally=match&&!dm&&e.team==me.team;if(e.dead){if(!rdDead.has(e)){rdDead.add(e);if(ally||seenM.has(e))deadM.push({x:e.x,z:e.z,t:now,c:ally?pcOf(e):'#ff3d30'});seenM.delete(e)}}else rdDead.delete(e)}
 for(let i=deadM.length-1;i>=0;i--){const d=deadM[i],a=now-d.t;if(a>9000){deadM.splice(i,1);continue}const q=at(d.x,d.z);if(!far(q))cross(q[0],q[1],d.c,Math.min(1,(9000-a)/1500))}
 // enemies: red while your team sees them, a question mark where they were last seen
 for(const e of Object.values(others)){if(e.dead||match&&!dm&&e.team==me.team)continue;const on=match?e.spotted>0:Math.hypot(e.x-me.x,e.z-me.z)<22;if(on){seenM.set(e,{x:e.x,z:e.z,t:now});const q=at(e.x,e.z);if(!far(q)||big){R.fillStyle='#ff3b2f';R.strokeStyle='rgba(0,0,0,.45)';R.lineWidth=1*u;R.beginPath();R.arc(q[0],q[1],5.6*u,0,TAU);R.fill();R.stroke()}else{const[x,y,a]=clampR(q,rim-3*u);R.save();R.translate(x,y);R.rotate(a);R.fillStyle='#ff3b2f';R.beginPath();R.moveTo(6.500*u,0);R.lineTo(-5*u,-6.500*u);R.lineTo(-5*u,6.500*u);R.fill();R.restore()}}
  else{const s=seenM.get(e);if(s){const a=now-s.t;if(a>3500)seenM.delete(e);else if(match&&!dm){const q=at(s.x,s.z);if(!far(q)){R.globalAlpha=Math.min(1,(3500-a)/900);text('?',q[0],q[1],'#ff4a3c',15*u);R.globalAlpha=1}}}}}
 for(const e of Object.values(others))if(!e.dead&&match&&!dm&&e.team==me.team&&e!=eye)dot(e,pcOf(e));
 // the bomb: whoever of your team has it, where it lies, where it ticks
 if(match&&!dm&&typeof bomb!='undefined'){const c4=(x,y,col,s=1)=>{R.save();R.translate(x,y);R.scale(u*s,u*s);R.fillStyle='rgba(0,0,0,.55)';R.fillRect(-7.500,-5.500,15,12);R.fillStyle=col;R.fillRect(-6.500,-4.500,13,10);R.fillRect(-2.500,-7.500,5,3);R.fillStyle='rgba(0,0,0,.6)';R.fillRect(-4.500,-2.500,6,3.500);R.fillRect(3,-2.500,2,2);R.fillRect(3,1.500,2,2);R.restore()},cr=bomb.carrier;
  if(bomb.on){const[x,y]=clampR(at(bomb.x,bomb.z)),a=(now%700)/700;R.strokeStyle=`rgba(255,60,48,${1-a})`;R.lineWidth=2*u;R.beginPath();R.arc(x,y,(5+a*12)*u,0,TAU);R.stroke();c4(x,y,now%700<350?'#ff4a3c':'#c9281d',1.1)}
  else if(me.team=='T'){if(cr&&cr!=me&&!cr.dead){const q=at(cr.x,cr.z);if(!far(q))c4(q[0]+8*u,q[1]+7*u,'#f0a33c',.72)}else if(!cr&&phase!='over'){const[x,y]=clampR(at(bomb.x,bomb.z));c4(x,y,'#f0a33c')}}}
 if(!eye.dead)dot(eye,pcOf(eye),1);
 // the rim, in the colour of your team, and a small arrow for north just outside of it
 if(big){R.strokeStyle=cs;R.lineWidth=2*u;R.strokeRect(u,u,S-2*u,S-2*u)}else{R.strokeStyle=cs;R.lineWidth=1.9*u;R.beginPath();R.arc(c,c,rim,0,TAU);R.stroke();const a=yaw-Math.PI/2;R.save();R.translate(c+Math.cos(a)*(rim-.5*u),c+Math.sin(a)*(rim-.5*u));R.rotate(a);R.fillStyle='#fff';R.strokeStyle='rgba(0,0,0,.5)';R.lineWidth=u;R.beginPath();R.moveTo(3.500*u,0);R.lineTo(-5.500*u,-4*u);R.lineTo(-3.500*u,0);R.lineTo(-5.500*u,4*u);R.closePath();R.stroke();R.fill();R.restore()}
 const pn=started&&!kz&&!dmCourse()?placeOf(eye.x,eye.z,eye.y||0):'';if(pn!=rdWas&&(pn||!FL)){rdWas=pn;plc.textContent=pn}}
const dmCourse=()=>MODE=='surf'||MODE=='kz'||MODE=='kzf';
const getHudCol=()=>hudTeam()=='T'?'#ecc561':'#a9d8ff';
const hudTeam=()=>dm?'CT':me.team=='T'?'T':'CT';
