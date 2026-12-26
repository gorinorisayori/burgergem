(function(){
 const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
 const menu=$('menu');
 {const oc=menu.onclick;menu.onclick=e=>{if(e.target.closest('#resume'))oc.call(menu,e)}}
 for(const t of menu.querySelectorAll('.tab'))t.onclick=()=>{menu.querySelectorAll('.tab,.pane').forEach(x=>x.classList.remove('on'));t.classList.add('on');$('p-'+t.dataset.t).classList.add('on')};
 const sens=$('sens'),vol=$('vol');
 const setS=()=>{SENS=sens.value/100;$('sensv').textContent=SENS.toFixed(2)+'x, '+(SENS*5.73).toFixed(2)+' in CS2';store('hs_sens',sens.value)},setV=()=>{VOL=vol.value/100;$('volv').textContent=vol.value+'%';store('hs_vol',vol.value)};
 if(store('hs_sens'))sens.value=store('hs_sens');if(store('hs_vol'))vol.value=store('hs_vol');
 sens.oninput=setS;vol.oninput=setV;setS();setV();
 for(const b of document.querySelectorAll('#diff button'))b.onclick=()=>{DIFF=+b.dataset.d;document.querySelectorAll('#diff button').forEach(x=>x.classList.toggle('on',x==b));store('hs_diff',b.dataset.d)};
 {const d=store('hs_diff');if(d){const b=[...document.querySelectorAll('#diff button')].find(x=>x.dataset.d==d);if(b)b.click()}}
 const size=m=>(m.half||30)>=50?'Large':(m.half||30)>=40?'Medium':'Compact';
 for(const b of document.querySelectorAll('button[data-m]')){const m=MAPS[+b.dataset.m],c=a=>'rgb('+a.map(v=>Math.round(v*255))+')';
  b.innerHTML=`<i style="background:linear-gradient(#5f9bd8,#cfe0ee 55%,${c(m.wall)} 55%,${c(m.wall)} 72%,${c(m.sand)} 72%)"></i><span>${m.title||b.textContent.replace(/ \(big\)/,'')}<small>${size(m)} map</small></span>`}
 const nm=store('hs_name')||'Player'+(Math.random()*99|0);store('hs_name',nm);$('mname').textContent=nm;name=nm;const wu=$('wsurl');if(wu){wu.value=store('hs_wsurl')||'';wu.onchange=()=>store('hs_wsurl',wu.value.trim())}const ji=$('joinOnline');if(ji)ji.addEventListener('click',e=>{e.stopPropagation();onlinePlay=true;store('hs_wsurl',wu.value.trim());if(ws&&ws.readyState==1)send({t:'rooms'});else if(!ws||ws.readyState>1)connect()});
 const cols=['#ffd27a','#6ab4ff','#ff8e8e','#9dffb4','#c9a0ff'];
 $('party').innerHTML=[nm,...NAMES.slice(0,4)].map((n,i)=>`<div><i style="background:${cols[i]}"></i>${n}<em>${i?'BOT':'YOU'}</em></div>`).join('');
 if($('armory'))$('armory').innerHTML=W.map((w,i)=>`<div><b>${w[0]}</b>${i?`$${PRICE[i]}  ·  ${w[1]*(w[7]||1)} dmg  ·  ${w[6]?'auto':'semi'}`:'free'}</div>`).join('');
 const sm=startMatch;startMatch=()=>{sm();for(const e of Object.values(others))if(e.bot)e.skill*=DIFF};
 let lt=0,o=frame;frame=function(now){const up=menu.style.display!='none';document.body.dataset.lobby=up?1:0;
  if(up&&!started){lt+=.0035;const r=HALF*.55;Object.assign(me,{x:Math.cos(lt)*r,z:Math.sin(lt)*r,y:14+(FL?FL.base:0),yaw:Math.PI/2-lt,pit:-.38,dead:1e9,vx:0,vy:0,vz:0});scope=false}
  o(now)};
 document.addEventListener('pointerlockchange',()=>{$('resume').style.display=started?'block':'none'});
 $('resume').addEventListener('click',()=>{});
})();
