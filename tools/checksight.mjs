// Aims every gun and measures whether a hand or forearm of any character reaches up into the line of sight.
// node tools/build.mjs dist && cp server.js hub.js feedback.js dist/ && node tools/checksight.mjs [guns] [looks: t,ct,...]
import {handPage} from'./handpage.mjs';
import {eyeOf} from'./eye.mjs';
{const[,,gs,looks='t,ct,xt,xct,sayori,natsuki,yuri,monika']=process.argv,H=await handPage(),G=JSON.parse(await H.p.js('JSON.stringify(HS3.GUNS())')),nm={LH:'left palm',LF:'left fingers',LA:'left forearm',RH:'right palm',RF:'right fingers',RA:'right forearm'};let bad=0,all=0;
 try{for(const n of H.names.filter(n=>!gs||gs=='all'||gs.split(',').includes(n))){const d=G[n];if(!d||!d.ads)continue;const see=eyeOf(d),o=[];for(const lk of looks.split(',')){const F=await H.frames(n,lk,2),V=F[0].V;let w=[-9];for(const k in V)for(let i=0;i<V[k].length;i+=3){const[x,y,z]=see(V[k][i],V[k][i+1],V[k][i+2]);if(z>.06&&Math.abs(x)<.16&&y>w[0])w=[y,k,x]}all++;const deg=Math.atan(w[0])*57.3;if(deg>-1.4)bad++;o.push(`${lk} ${deg.toFixed(1)}${deg>-1.4?' '+nm[w[1]]:''}`)}console.log(n.padEnd(14),o.join('  '))}}finally{await H.stop()}
 console.log(bad+' of '+all+' reach into the view (degrees above the sight line, should stay under -1.4)')}
