// ---------- the GRAPHICS and LIGHT AND SHADOWS tabs of the settings. What each setting does to the picture is in src/render/opts.js ----------
(()=>{const G=$('gfxBox'),L=$('ligBox'),M=$('menu');if(!G||!L)return;
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const OFF=[[0,'Off'],[1,'On']],FOUR=[[0,'Low'],[1,'Medium'],[2,'High'],[3,'Ultra']];
// [setting, name, chips or [from, to, step], what it does]
const A=[['res','RESOLUTION',[[0,'Auto'],[50,'50%'],[75,'75%'],[100,'100%'],[125,'125%'],[150,'150%'],[200,'200%']],'100% is every pixel of your screen. More is sharper still, far things most of all'],
 ['dyn','LOWER IT WHEN SLOW',OFF],['aa','SMOOTH EDGES',[[0,'Off'],[2,'2x'],[4,'4x'],[8,'8x']]],['sharp','SHARPNESS',[0,250,10]],['tex','TEXTURES',FOUR],
 ['view','DETAIL DISTANCE',[[0,'Near'],[1,'Medium'],[2,'Far'],[3,'Very far']],'How far away you still see small things and the full player models'],['fx','EFFECTS',FOUR],['refl','PUDDLE REFLECTIONS',[[0,'Off'],[1,'On'],[2,'Fine']]]],
 B=[['shadow','SHADOWS',[[0,'Off'],[1,'Low'],[2,'Medium'],[3,'High'],[4,'Ultra']]],['reach','SHADOW DISTANCE',[[0,'Near'],[1,'Medium'],[2,'Far'],[3,'Whole map']]],['dark','SHADOW DARKNESS',[0,150,5]],['ao','DARK CORNERS',[[0,'Off'],[1,'On'],[2,'Fine']]],
 ['sun','SUNLIGHT',[50,150,5]],['bright','BRIGHTNESS',[60,160,5]],['colour','COLOR',[0,160,5]],['glow','GLOW',[0,200,10]]];
const chips=(id,t,l)=>`<div class="row"><label>${t}</label><span id="${id}">${l.map(([v,n])=>`<button class="chip" data-v="${v}">${n}</button>`).join('')}</span></div>`,
 row=([k,t,o,h])=>(Array.isArray(o[0])?chips('g_'+k,t,o):`<div class="row"><label>${t}</label><input type="range" id="g_${k}" min="${o[0]}" max="${o[1]}" step="${o[2]}"><output for="g_${k}"></output></div>`)+(h?`<p class="hint">${h}</p>`:''),
 end=i=>`<div class="row"><button class="sb" id="${i}rs">Reset this page</button><button class="sb peek" id="${i}pk">Hold to look</button></div>`;
G.innerHTML=chips('gq','QUALITY',[['low','Low'],['medium','Medium'],['high','High'],['ultra','Ultra']])+'<p class="hint" id="gnow"></p>'+A.map(row).join('')+end('ga');L.innerHTML=B.map(row).join('')+end('gb');
// "ANGLE (NVIDIA, NVIDIA GeForce RTX 5060 Laptop GPU (0x2D18) Direct3D11 vs_5_0 ps_5_0, D3D11)" is a bit much to read
const chip=s=>/swiftshader|llvmpipe|basic render/i.test(s)?'none, the processor draws it (turn on hardware acceleration in the browser)':((/^ANGLE \([^,]*, *(?:ANGLE Metal Renderer: *)?(.*)\)$/.exec(s.replace(/, or similar$/,''))||[])[1]||s).replace(/ *(\(0x|Direct3D|OpenGL|Vulkan|vs_|\/PCIe|, *(D3D|OpenGL|Unspecified|Version)).*$/i,'').replace(/^Mesa (DRI )?/,'').trim();
const small=s=>/Windows/.test(navigator.userAgent)&&/intel|radeon(\(tm\))? graphics|vega/i.test(s)&&!/\barc\b/i.test(s);
const show=()=>{const s=HS3.settings(),on=(id,v)=>$(id).querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v==String(v)));on('gq',s.quality);
 for(const[k,,o]of[...A,...B]){const e=$('g_'+k),v=s.now[k];if(Array.isArray(o[0]))on('g_'+k,v);else{e.value=v;e.nextElementSibling.textContent=v+'%'}}now()};
const now=()=>{const s=HS3.settings(),i=HS3.info(),c=k=>Object.keys(s.own).some(q=>k.some(x=>x[0]==q)),t=`Drawn with ${s.size.join(' × ')} pixels, your screen has ${s.screen.join(' × ')}. ${Math.round(1000/Math.max(4,i.ms))} FPS. Graphics chip: ${chip(s.chip)||'unknown'}.`+(c(A.filter(x=>x[0]!='sharp'))||c(B.filter(x=>!/^(sun|dark|bright|colour)$/.test(x[0])))?' Some settings were changed by hand, pick a quality to put them back.':'')+(V4.auto?' The quality was picked for you and goes down by itself if the game gets slow.':'')
 +(small(s.chip)?' This is the small chip inside your processor. If your PC has a stronger one: Windows Settings, System, Display, Graphics, add your browser there, pick High performance and restart the browser.':'');if($('gnow').textContent!=t)$('gnow').textContent=t};
const save=()=>{const s=HS3.settings();V4.auto=null;put('hs_gfx',s.quality);put('hs_gset',JSON.stringify(s.own));show()};
const tap=(id,f)=>$(id).querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();f(b.dataset.v)});
tap('gq',v=>{HS3.setQuality(v);save()});for(const[k,,o]of[...A,...B])if(Array.isArray(o[0]))tap('g_'+k,v=>{HS3.set({[k]:+v});save()});else $('g_'+k).oninput=e=>{HS3.set({[k]:+e.target.value});save()};
for(const[i,l]of[['ga',A],['gb',B]]){$(i+'rs').onclick=()=>{HS3.set(Object.fromEntries(l.map(([k])=>[k,null])));save()};const p=$(i+'pk'),f=v=>M.toggleAttribute('data-peek',v);p.onpointerdown=e=>{f(true);try{p.setPointerCapture(e.pointerId)}catch(_){}};p.onpointerup=p.onpointercancel=p.onlostpointercapture=()=>f(false);p.oncontextmenu=e=>e.preventDefault()}
// nobody picked a quality: the game may lower it by itself, and starts with what worked next time (until the next update of the game)
if(!get('hs_gfx'))V4.auto=q=>{put('hs_gauto',(window.HS_BUILD||'')+' '+q);show()};
// on these two pages the menu steps aside, so you can see what you change
let live=null;const look=()=>{const v=!!(G.offsetParent||L.offsetParent);if(v!==live){live=v;M.toggleAttribute('data-live',v);if(v)show()}else if(v)now()};
window.hsSubShown=(f=>function(){const r=f&&f.apply(this,arguments);setTimeout(look);return r})(window.hsSubShown);addEventListener('click',()=>setTimeout(look));setInterval(look,500);show();
// Firefox and Zen cannot get the graphics ready in the background, so it all happens while the menu is open. Whoever starts faster than that waits here a moment, instead of again and again in the middle of a fight
if(HS3.prep()<1){const w=document.createElement('div');w.id='prep';w.innerHTML='<b>GETTING THE GRAPHICS READY</b><i><u></u></i>';document.body.append(w);let t0=0;const t=setInterval(()=>{const k=HS3.prep(),n=performance.now(),on=started&&$('menu').style.display=='none'&&k<1;if(on&&!t0)t0=n;/* never longer than this, whatever the graphics chip is up to */V4.hold=window.hsPrep=on&&n-t0<20000;w.classList.toggle('on',window.hsPrep);w.lastChild.firstChild.style.width=k*100+'%';if(k>=1){clearInterval(t);w.remove()}},100)}
window.hsGfx={show}})();
