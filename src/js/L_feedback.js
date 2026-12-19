// Feedback tab: a public board of threads. Anyone can post or reply; replies from the owner page carry an OWNER badge.
{const pane=$('p-feedback'),own=window.HS_OWNER||'',LSf=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
 // same server the game uses: this site when it runs server.js itself, otherwise the one set in HS_SERVER
 const hosted=/\.vercel\.app$|\.netlify\.app$|\.github\.io$/.test(location.hostname),BASE=hosted?'https://'+String(window.HS_SERVER||'').replace(/^\w+:\/\//,'').replace(/\/.*$/,''):'';
 let threads=[],open=null,busy=false,timer=null;
 pane.innerHTML=`<div class="main glass wide"><h3>FEEDBACK${own?'  ·  OWNER':''}</h3><p class="hint">Ask a question, report a bug or suggest something to add. Everyone can see this board.</p>
 <div class="fbnew"><input id="fbt" maxlength="80" placeholder="Title, e.g. Add a zombies mode"><textarea id="fbm" maxlength="600" rows="2" placeholder="More detail (optional)"></textarea><button class="chip" id="fbgo">POST</button></div><p class="hint" id="fbs" role="status"></p><div id="fbl"></div></div>`;
 const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},st=t=>$('fbs').textContent=t||'';
 const ago=t=>{const s=(Date.now()-t)/1000;return s<60?'just now':s<3600?(s/60|0)+' min ago':s<86400?(s/3600|0)+' h ago':(s/86400|0)+' d ago'};
 async function api(path,body){const r=await fetch(BASE+'/feedback'+path,body?{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(Object.assign({owner:own},body))}:{cache:'no-store'});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'The server did not answer');return j}
 async function load(){try{threads=(await api('')).threads||[];draw()}catch(e){st('Could not load the board. The game server may be asleep: wait a minute, then open this tab again.')}}
 async function act(path,body,ok){if(busy)return;busy=true;st('Sending…');try{threads=(await api(path,body)).threads;st('');ok&&ok();draw()}catch(e){st(e.message)}busy=false}
 function draw(){const L=$('fbl'),ae=document.activeElement,typing=ae&&ae.closest&&ae.closest('.fbr')?ae.value:null;L.innerHTML='';if(!threads.length){L.append(el('p','hint','Nothing here yet. Post the first one.'));return}
  for(const t of threads){const c=el('div','fbt glass'),h=el('button','fbh');h.append(el('b','',t.title),el('small','',`${t.name} · ${ago(t.at)} · ${t.replies.length} ${t.replies.length==1?'reply':'replies'}${t.replies.some(r=>r.owner)?' · ANSWERED':''}`));h.setAttribute('aria-expanded',open==t.id);h.onclick=()=>{open=open==t.id?null:t.id;draw()};c.append(h);
   const del=(b,txt)=>{const d=el('button','chip fbx',txt);let armed=0;d.onclick=()=>{if(!armed){armed=1;d.textContent='Sure?';setTimeout(()=>{armed=0;d.textContent=txt},2500);return}act('/delete',b)};return d};
   if(open==t.id){const b=el('div','fbb');if(t.text)b.append(el('p','fbq',t.text));for(const r of t.replies){const m=el('div','fbm'+(r.owner?' own':'')),n=el('div','fbn',r.name+' ');if(r.owner)n.append(el('em','','OWNER'));n.append(el('small','',' '+ago(r.at)));m.append(n,el('p','',r.text));if(own)m.append(del({id:t.id,reply:r.id},'Delete'));b.append(m)}
    const f=el('form','fbr'),i=el('input');i.maxLength=600;i.placeholder=own?'Answer as owner':'Reply';f.append(i,el('button','chip','SEND'));f.onsubmit=e=>{e.preventDefault();const v=i.value.trim();if(v)act('/reply',{id:t.id,name:who(),text:v},()=>{i.value='';i.blur()})};b.append(f);if(typing!==null){i.value=typing;setTimeout(()=>i.focus())}if(own)b.append(del({id:t.id},'Delete thread'));c.append(b)}
   L.append(c)}}
 const who=()=>String(name||'Player').replace(/^\[DEV\]\s*/,'');
 $('fbgo').onclick=()=>{const title=$('fbt').value.trim(),text=$('fbm').value.trim();if(!title)return st('Write a title first');act('/new',{title,text,name:who()},()=>{$('fbt').value=$('fbm').value='';open=threads[0]&&threads[0].id})};
 pane.addEventListener('click',e=>e.stopPropagation());pane.addEventListener('keydown',e=>e.stopPropagation());pane.addEventListener('keyup',e=>e.stopPropagation());
 document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>{clearInterval(timer);if(t.dataset.t=='feedback'){load();timer=setInterval(()=>{if(pane.classList.contains('on')&&$('menu').style.display!='none'&&!busy)load()},12000)}}))}
