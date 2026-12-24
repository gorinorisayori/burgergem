// Loads the engine and its models first, then the game scripts in order, then starts the loop.
(async()=>{const v='?v='+window.HS_BUILD,msg=document.getElementById('hsmsg'),bar=document.getElementById('hsbar'),fail=t=>{msg.textContent=t};
 if(location.protocol==='file:')return fail('This version has to be opened from its server, not by double-clicking the file. Run "node server.js" in the game folder, then open http://localhost:8000 (dev build: http://localhost:8000/dev.html).');
 const script=s=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=s+v;e.async=false;e.onload=ok;e.onerror=()=>no(new Error('could not load '+s));document.body.appendChild(e)});
 // the packed-in font has to be there before anything is painted with it; never wait long for it
 try{if(document.fonts)await Promise.race([Promise.all([500,600,700].map(w=>document.fonts.load(w+' 20px HSSans'))),new Promise(r=>setTimeout(r,4000))]).catch(()=>{});await script('hs/engine.js');await HS3.load('hs/',p=>{bar.style.width=(p*85|0)+'%'});
  let q=null;try{q=localStorage.getItem((window.HS_DEV_BUILD?'dv_':'')+'hs_gfx')||localStorage.getItem('hs_gfx')}catch(e){}q=q||HS3.suggest();HS3.init(document.getElementById('c'),{quality:q});
  // the original modules still contain their old drawing calls; this stand-in swallows them
  const nop=()=>1;window.HS_GL=new Proxy({},{get:(t,k)=>k in t?t[k]:nop,set:(t,k,x)=>{t[k]=x;return true}});
  await Promise.all(["s1","match","fx","more","menu","dm","v12","maps","maps2","hud2","pf","mapimg","settings","srv","shop2","synth","sound","team","v4","cases","hub","net","feedback","lobby","rooms","rounds","drops","attach","modes","feel","nades","board","rules","comm","blood","move","range","show","body","ears","touch"].map(n=>script('hs/js/'+n+'.js')));bar.style.width='94%';await new Promise(r=>setTimeout(r));
  loadMap(typeof mapNo==='number'?mapNo:0);await HS3.warm();window.HS_READY=1;bar.style.width='100%';{const l=document.getElementById('hsload');l.classList.add('out');setTimeout(()=>l.remove(),320)}requestAnimationFrame(frame)}
 catch(e){console.error(e);fail(/WebGL/i.test(e.message)?'Your browser could not start 3D graphics (WebGL). Turn on hardware acceleration in the browser settings and reload.':'Loading failed: '+e.message+'. Reload the page to try again.')}})();
