// ---------- the colour of the picture, after CS2: grey while everybody waits for the round to start, with the colours coming back over the last seconds; red when you die, then black, then you watch somebody ----------
{const cv=$('c'),red=document.createElement('div'),blk=document.createElement('div');red.id='redfx';blk.id='blackout';for(const e of[red,blk])document.body.insertBefore(e,$('hurt'));let g=0,b=0,css='',ro=-1,bo=-1;
 camHooks.push((V,dt)=>{const live=started&&match,fz=live&&!dm&&phase=='freeze'&&!me.dead&&!shw,G=fz?Math.min(1,Math.max(0,clock)/2.8):0,left=kc?kc.T-kc.t:9,r=!live||!kc?0:Math.min(1,kc.t/.06)*(kc.k?1-.62*Math.min(1,Math.max(0,kc.t-1.15)/.6):1);
  g=fz?g+(G-g)*Math.min(1,dt*(G<g?14:7)):0;b=left<.17?Math.min(1,1-left/.17):Math.max(0,b-dt/.24);
  // the last pass of the picture does it if there is one (High and Ultra), the lighter settings leave it to the browser
  const hi=HS3.info().post;V.gr=[g*.88,r];const s=1-.88*g-.55*(hi?0:r),f=!hi&&s<.985?`saturate(${s.toFixed(2)})`:'';if(f!=css)cv.style.filter=css=f;
  const R=hi?0:Math.round(r*50)/50;if(R!=ro)red.style.opacity=ro=R;const K=Math.round(b*50)/50;if(K!=bo){blk.style.opacity=bo=K}})}
