
(function(){
const COST=1000;
const tier=s=>s.p>=1000?2:s.p>=700?1:0;
const TN=['COMMON','RARE','LEGENDARY'],TC=['#4b69ff','#8847ff','#eb4b4b'];
if(window.HS_DEV_BUILD){ownedSk=SKINS.map((_,i)=>i).filter(i=>!SKINS[i].del);}
const pool=()=>{const o=[[],[],[]];SKINS.forEach((s,i)=>{if(s.case&&!s.del)o[tier(s)].push(i)});return o};
const roll=()=>{const P=pool(),r=Math.random();const t=r<.07?2:r<.30?1:0;let a=P[t];if(t==2){const k=Math.random()<.3,q=a.filter(i=>!!SKINS[i].kb==k);if(q.length)a=q}if(!a.length)a=P[0];return a[Math.random()*a.length|0]};
// the skins that roll past in the strip: a small set whose pictures are made while you look at the page, with a few new ones each time
let spool=[];const strp=keep=>{if(!spool.length)spool=Array.from({length:14},()=>roll());else if(!keep)for(let i=0;i<2;i++)spool[Math.random()*14|0]=roll();return spool};
const gunOf=s=>{const k=s.weapon?widx(s.weapon):widx('AK-47');return k<0?widx('AK-47'):k};
const col=s=>{const c=(s.pal&&s.pal[0])||[.7,.7,.75];return`rgb(${c.map(v=>Math.round(Math.min(1,v)*255)).join(',')})`};
window.rarityBg=i=>{const s=SKINS[i];if(s&&s.dev)return'radial-gradient(circle at 50% 60%,#ffd60acc,#5c4700 85%)';if(!s||i==0||s.p<=0)return'';const c=TC[tier(s)];return`radial-gradient(circle at 50% 60%,${c}99,#10141c 78%)`};
let busy=false;
function open(auto){
 if(document.getElementById('csBox'))return;
 const m=document.createElement('div');m.id='csBox';
 m.innerHTML='<h2>HOP CASE</h2><p>'+(window.HS_DEV_BUILD?'DEV: free, you own everything':'$'+COST+' per open')+'</p><canvas id="csBig3" width="900" height="520"></canvas><div id="csWin"><div id="csStrip"></div><i></i></div><div id="csRes"></div><div class="bt"><button id="csGo" class="go">OPEN CASE'+(window.HS_DEV_BUILD?'':' · $'+COST)+'</button><button id="csX">CLOSE</button></div>';
 document.body.appendChild(m);
 const cv3=m.querySelector('#csBig3'),big=(y,o)=>{HS3.before(()=>HS3.crate(cv3,y,o))};big(.35,0);const strip=m.querySelector('#csStrip'),res=m.querySelector('#csRes');
 const card=i=>{const s=SKINS[i],c=TC[tier(s)];return`<div class="cc" style="--c:${c}"><img ${skImg(gunOf(s),i)} alt=""><b>${s.n}</b></div>`};
 const fill=win=>{const a=[],pool=strp();for(let k=0;k<60;k++)a.push(k==48?win:pool[Math.random()*pool.length|0]);strip.style.transition='none';strip.style.transform='translateX(0)';strip.innerHTML=a.map(card).join('');return a};
 fill(roll());
 m.querySelector('#csX').onclick=()=>{if(!busy){m.remove();if(typeof renderSkins=='function')renderSkins()}};
 m.querySelector('#csGo').onclick=()=>{
  if(busy)return;
  if(wallet<COST){res.innerHTML='<b style="color:#f66">Not enough money - win matches to earn $'+COST+'</b>';return}
  busy=true;wallet-=COST;saveAll();updWal();res.innerHTML='';m.classList.remove('done');const win=roll();fill(win);
  // the case shakes, the lid swings up, then the strip runs
  const t0=performance.now();m.classList.remove('run');const lid=()=>{const t=(performance.now()-t0)/1000,o=Math.max(0,Math.min(1,(t-.45)/.55)),e=1-Math.pow(1-o,3);big(.35+Math.sin(t*46)*.03*(t<.45?1:0)-e*.35,e);if(m.isConnected&&(t<1.15||t<8&&strip.querySelector('img[data-sk]')))requestAnimationFrame(lid);else{m.classList.add('run');spin()}};setTimeout(()=>{try{sndSweep(190,70,.4,.5,'triangle');sndBand(1500,1.5,.2,.35)}catch(e){}},420);requestAnimationFrame(lid);
  const spin=()=>{
  const w=m.querySelector('#csWin').clientWidth;void strip.offsetWidth;
  const off=48*176+88+(Math.random()*80-40)-w/2;
  strip.style.transition='transform 5.2s cubic-bezier(.08,.6,.12,1)';strip.style.transform='translateX(-'+off+'px)';
  let n=0;const tk=setInterval(()=>{try{snd(900+(n++%4)*60,.03,.1,'square')}catch(e){}},170);
  setTimeout(()=>{clearInterval(tk);const s=SKINS[win],t=tier(s);let note;
   if(ownedSk.includes(win)){const back=s.p;if(!window.HS_DEV_BUILD)wallet+=back;note=window.HS_DEV_BUILD?'Already owned (DEV owns all)':'Duplicate - refunded $'+back}
   else{ownedSk.push(win);note='NEW! Find it in Skins'}
   if(s.weapon){eqMap[gunOf(s)]=win}
   saveAll();updWal();
   let img='';try{img=HS3.gunIcon(s.weapon||'AK-47',s,null,V4.bounds(gunOf(s)),0,0,720,360).toDataURL()}catch(e){}
   res.innerHTML=`<div class="won" style="--c:${TC[t]}"><small>${s.kb?'RARE SPECIAL ITEM':TN[t]}</small><img src="${img}" alt=""><b>${s.n}</b><span>${note}${s.weapon?' · equipped on '+s.weapon:''}</span></div>`;
   busy=false;m.classList.add('done');try{snd(1400,.2,.2,'triangle');if(t==2)setTimeout(()=>snd(1900,.35,.2,'triangle'),130)}catch(e){}},5400)};
 };
 if(auto===true)setTimeout(()=>m.querySelector('#csGo').click(),300);
}
const R='position:relative;pointer-events:auto;white-space:normal;';
function mount(){
 if(document.getElementById('p-cases'))return;
 const nav=document.querySelector('#menu nav'),skT=nav.querySelector('[data-t=skins]'),body=document.querySelector('#menu .body'),skP=document.getElementById('p-skins');
 const tb=document.createElement('button');tb.className='tab';tb.dataset.t='cases';tb.textContent='CASES';nav.insertBefore(tb,skT);
 const sec=document.createElement('section');sec.id='p-cases';sec.className='pane';
 sec.innerHTML='<div class="main glass wide"><div id="csPage" style="'+R+'overflow-y:auto;overflow-x:hidden;max-height:calc(100vh - 170px);padding-right:8px"></div></div>';
 body.insertBefore(sec,skP);
 const menu=document.getElementById('menu');
 tb.onclick=()=>{menu.querySelectorAll('.tab,.pane').forEach(x=>x.classList.remove('on'));tb.classList.add('on');sec.classList.add('on');page()};
 let built=0;
 function page(){
  const pg=document.getElementById('csPage'),P=pool(),dev=!!window.HS_DEV_BUILD;
  const total=P[0].length+P[1].length+P[2].length;
  if(!built){
   built=1;
   const crate='<canvas id="csCrate" width="960" height="620"></canvas>';
   const sp=P[2].filter(i=>SKINS[i].kb).length;
   let h='<div style="'+R+'display:flex;gap:16px;align-items:flex-start"><div style="'+R+'width:46%;flex:0 0 46%;text-align:center"><div style="'+R+'font-size:22px;font-weight:800">Unlock Container</div><div style="'+R+'opacity:.7;margin-bottom:12px">Unlock <b>Hop Case</b></div>'+crate
    +'<div style="'+R+'margin:12px 0 8px;opacity:.8">'+(dev?'DEV: free opens, you already own everything':'$'+COST+' per open')+' · duplicates refund 100%</div>'
    +'<button id="csBig" style="padding:14px 34px;font-size:18px;font-weight:900;cursor:pointer;background:#ffb300;color:#111;text-shadow:none;border:0;border-radius:8px;pointer-events:auto;position:relative">OPEN CASE'+(dev?'':' · $'+COST)+'</button></div>'
    +'<div style="'+R+'flex:1"><div style="'+R+'margin:0 0 8px;font-weight:700;opacity:.85">Contains one of the following:</div>';
   const RI=[['COMMON','$500 skins · ~70%'],['RARE','$700 skins · ~23%'],['LEGENDARY','$1000 skins · ~7%']];
   RI.forEach((r,t)=>{h+='<div style="'+R+'display:flex;align-items:center;gap:8px;margin-bottom:6px"><div style="'+R+'width:96px;font-weight:900;color:'+TC[t]+';font-size:13px">'+r[0]+'<span style="display:block;pointer-events:none;white-space:normal;color:#fff;opacity:.7;font-weight:600;font-size:11px">'+r[1]+'<br>'+P[t].length+' skins</span></div><div id="csG'+t+'" style="'+R+'display:flex;gap:6px"></div></div>'});
   h+='</div></div>';pg.innerHTML=h;for(const i of strp(true))skImg(gunOf(SKINS[i]),i);document.getElementById('csBig').onclick=()=>open(true);{const k=document.getElementById('csCrate');let y=.35,dr=null,l=0;k.onpointerdown=e=>{dr=e.clientX;k.setPointerCapture(e.pointerId)};k.onpointermove=e=>{if(dr!=null){y+=(e.clientX-dr)*.01;dr=e.clientX}};k.onpointerup=()=>dr=null;k.onclick=()=>open(true);const go=n=>{requestAnimationFrame(go);if(n-l<32||!sec.classList.contains('on')||started||document.getElementById('csBox'))return;l=n;HS3.before(()=>HS3.crate(k,y+Math.sin(n/1900)*.22,0))};requestAnimationFrame(go)}
   const q=[];for(let t=0;t<3;t++){const a=P[t].filter(i=>!SKINS[i].kb).sort(()=>Math.random()-.5).slice(0,4);for(const i of a)q.push([t,i])}
   {const g=document.getElementById('csG2');const d=document.createElement('div');d.style.cssText=R+'width:88px;height:96px;box-sizing:border-box;background:linear-gradient(#5a4300,#2a2000);border-bottom:4px solid #ffd24a;text-align:center;font-size:11px;font-weight:800;color:#ffd24a;padding-top:20px';d.innerHTML='★ RARE SPECIAL ITEM ★<span style="display:block;pointer-events:none;white-space:normal;color:#fff;font-weight:600;margin-top:4px">'+sp+' knives</span>';g.appendChild(d)}
   const step=()=>{const it=q.shift();if(!it)return;const [t,i]=it,s=SKINS[i];const g=document.getElementById('csG'+t);if(!g)return;
    const d=document.createElement('div');d.style.cssText=R+'width:88px;height:96px;box-sizing:border-box;border-bottom:4px solid '+TC[t]+';background:radial-gradient(circle at 50% 45%,'+TC[t]+'88,#171b26 80%);text-align:center;font-size:10px;font-weight:700;overflow:hidden';
    let img='';try{img='<img src="'+skPrev(gunOf(s),i)+'" style="width:86px;height:54px;object-fit:contain;pointer-events:none">'}catch(e){}
    d.innerHTML=img+'<span style="display:block;pointer-events:none;white-space:normal">'+s.n+'</span>';g.insertBefore(d,t==2?g.lastChild:null);setTimeout(step,0)};
   step();
  }
 }
}
if(window.HS_DEV_BUILD)setInterval(()=>{try{if(typeof name=='string'&&!name.startsWith('[DEV]'))name='[DEV] '+name.replace(/^\s+/,'')}catch(e){}},200);
mount();window.hsOpenCase=open;
if(typeof renderSkins=='function')renderSkins();
})();

