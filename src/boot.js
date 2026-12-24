// Loads the engine and its models first, then the game scripts in order, then starts the loop.
(async()=>{const v='?v='+window.HS_BUILD,msg=document.getElementById('hsmsg'),bar=document.getElementById('hsbar'),fail=t=>{msg.textContent=t};
 if(location.protocol==='file:')return fail('This version has to be opened from its server, not by double-clicking the file. Run "node server.js" in the game folder, then open http://localhost:8000 (dev build: http://localhost:8000/dev.html).');
 const script=s=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=s+v;e.async=false;e.onload=ok;e.onerror=()=>no(new Error('could not load '+s));document.body.appendChild(e)});
 // the packed-in font has to be there before anything is painted with it; never wait long for it
 try{if(document.fonts)await Promise.race([Promise.all([500,600,700].map(w=>document.fonts.load(w+' 20px HSSans'))),new Promise(r=>setTimeout(r,4000))]).catch(()=>{});await script('hs/engine.js');
  // an engine from before the last update (opened while it was going out): fetch everything again, past the browser's own copies, and start over once
  if(window.HS_ENG_IS!==window.HS_ENG){let n=0;try{n=+sessionStorage.getItem('hs_heal'+v)||0}catch(e){n=9}if(n<3){msg.textContent='Updating the game…';sessionStorage.setItem('hs_heal'+v,n+1);if(n)await new Promise(r=>setTimeout(r,4000*n));await Promise.all(['hs/engine.js','hs/boot.js','hs/app.css',...__ORDER__.map(k=>'hs/js/'+k+'.js')].map(u=>fetch(u+v,{cache:'reload'}).then(r=>r.arrayBuffer()).catch(()=>{})));location.reload();return}console.error('the engine is not the one this page was made for')}
  await HS3.load('hs/',p=>{bar.style.width=(p*85|0)+'%'});
  let q=null;try{q=localStorage.getItem((window.HS_DEV_BUILD?'dv_':'')+'hs_gfx')||localStorage.getItem('hs_gfx')}catch(e){}q=q||HS3.suggest();HS3.init(document.getElementById('c'),{quality:q});
  // the original modules still contain their old drawing calls; this stand-in swallows them
  const nop=()=>1;window.HS_GL=new Proxy({},{get:(t,k)=>k in t?t[k]:nop,set:(t,k,x)=>{t[k]=x;return true}});
  await Promise.all(__ORDER__.map(n=>script('hs/js/'+n+'.js')));bar.style.width='94%';await new Promise(r=>setTimeout(r));
  loadMap(typeof mapNo==='number'?mapNo:0);await HS3.warm();window.HS_READY=1;bar.style.width='100%';{const l=document.getElementById('hsload');l.classList.add('out');setTimeout(()=>l.remove(),320)}requestAnimationFrame(frame);setTimeout(()=>{window.hsScopeWarm&&hsScopeWarm()},900);setTimeout(()=>HS3.ahead(()=>Object.entries(eqMap).filter(([w,k])=>k>0&&SKINS[k]&&ownedSk.includes(k)&&W[w]).map(([w,k])=>[W[w][0],SKINS[k],V4.bounds(+w)])).catch(e=>console.error(e)),1200)}
 catch(e){console.error(e);fail(/WebGL/i.test(e.message)?'Your browser could not start 3D graphics (WebGL). Turn on hardware acceleration in the browser settings and reload.':'Loading failed: '+e.message+'. Reload the page to try again.')}})();
