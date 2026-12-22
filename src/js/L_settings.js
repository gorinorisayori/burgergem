{const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
 const sec=document.querySelector('#p-settings .main');
 sec.insertAdjacentHTML('beforeend',`<div class="sset"><h3>PROFILE</h3>
 <div class="row"><label>YOUR NAME</label><input type="text" id="s-name" maxlength="14"></div>
 <div class="row"><label>LOBBY NAMES</label><input type="text" class="bn" maxlength="14" placeholder="random"><input type="text" class="bn" maxlength="14" placeholder="random"><input type="text" class="bn" maxlength="14" placeholder="random"><input type="text" class="bn" maxlength="14" placeholder="random"></div>
 <div class="row"><label>YOUR PROFILE PIC</label><span class="pfpv" id="mypfpv"></span><button class="sb" id="pf-up">Upload</button><button class="sb" id="pf-clr">Reset</button><input type="file" id="pf-file" accept="image/*" hidden></div>
 <div class="row"><label>BOT PROFILE PICS</label><span id="bpcount" style="font:12px HSSans,system-ui;opacity:.8"></span><button class="sb" id="bp-up">Add images</button><button class="sb" id="bp-clr">Clear</button><input type="file" id="bp-file" accept="image/*" multiple hidden></div>
 <h3>CROSSHAIR</h3>
 <div class="row"><label>STYLE</label><span id="xstyle"><button class="chip on" data-v="dyn">Dynamic</button><button class="chip" data-v="sta">Static</button></span></div>
 <div class="row"><label>COLOR</label><input type="color" id="xc" value="#33ff66"></div>
 <div class="row"><label>LENGTH</label><input type="range" id="xl" min="2" max="20" value="7"></div>
 <div class="row"><label>THICKNESS</label><input type="range" id="xw" min="1" max="6" value="2"></div>
 <div class="row"><label>GAP (static)</label><input type="range" id="xg" min="0" max="20" value="4"></div>
 <div class="row"><label>CENTER DOT</label><input type="range" id="xd" min="0" max="8" value="0"></div>
 <div class="row"><label>OPACITY</label><input type="range" id="xo" min="20" max="100" value="100"><div id="xpw"><div id="xp"><i></i><i></i><i></i><i></i></div></div></div><h3>CONTROLS</h3><div class="row"><label>MOVE</label><span class="kb">W A S D</span></div><div class="row"><label>JUMP</label><span class="kb">SPACE</span></div><div class="row"><label>WALK (quiet steps)</label><span class="kb">C</span></div><div class="row"><label>CROUCH</label><span class="kb">SHIFT or CTRL</span></div><div class="row"><label>SHOOT / AIM</label><span class="kb">LEFT / RIGHT MOUSE</span></div><div class="row"><label>RELOAD</label><span class="kb">R</span></div><div class="row"><label>SCOPE</label><span class="kb">E (in the air) or RIGHT MOUSE</span></div><div class="row"><label>PLANT / DEFUSE</label><span class="kb">HOLD E</span></div><div class="row"><label>INSPECT WEAPON</label><span class="kb">F</span></div><div class="row"><label>FIRE MODE</label><span class="kb">V</span></div><div class="row"><label>LAST WEAPON</label><span class="kb">Q</span></div><div class="row"><label>DROP WEAPON</label><span class="kb">G</span></div><div class="row"><label>BUY MENU</label><span class="kb">B</span></div><div class="row"><label>PRIMARY</label><span class="kb">1</span></div><div class="row"><label>PISTOL</label><span class="kb">2</span></div><div class="row"><label>KNIFE / ZEUS</label><span class="kb">3 (press again to switch)</span></div><div class="row"><label>HE GRENADE</label><span class="kb">4</span></div><div class="row"><label>FLASHBANG</label><span class="kb">5</span></div><div class="row"><label>MOLOTOV</label><span class="kb">6 or T</span></div><div class="row"><label>SMOKE</label><span class="kb">7 or X</span></div><div class="row"><label>RESPAWN AT CHECKPOINT (bhop)</label><span class="kb">R</span></div><div class="row"><label>SKIP KILL CAM</label><span class="kb">SPACE or CLICK</span></div><div class="row"><label>START NOW (warmup, host)</label><span class="kb">ENTER</span></div><div class="row"><label>FAST FORWARD (dead)</label><span class="kb">F</span></div><div class="row"><label>MENU</label><span class="kb">ESC or P</span></div></div>`);
 // ---- avatars
 const rng=s=>{let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}return()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}};
 const AV={};
 function genAvatar(seed){if(AV[seed])return AV[seed];const r=rng(seed),c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),h=r()*360,h2=(h+40+r()*120)%360;
  const g=x.createRadialGradient(20,16,4,32,32,46);g.addColorStop(0,`hsl(${h},80%,62%)`);g.addColorStop(1,`hsl(${h2},70%,28%)`);x.fillStyle=g;x.fillRect(0,0,64,64);
  x.fillStyle='rgba(255,255,255,.9)';x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=4;const k=r()*6|0;
  if(k==0){x.beginPath();x.arc(32,32,16,0,6.3);x.stroke();x.beginPath();x.arc(32,32,5,0,6.3);x.fill()}
  else if(k==1){x.beginPath();x.moveTo(32,12);x.lineTo(52,50);x.lineTo(12,50);x.closePath();x.fill();x.fillStyle=`hsl(${h2},70%,25%)`;x.beginPath();x.arc(32,38,5,0,6.3);x.fill()}
  else if(k==2){for(let i=0;i<3;i++){x.beginPath();x.moveTo(12,26+i*10);x.lineTo(32,14+i*10);x.lineTo(52,26+i*10);x.stroke()}}
  else if(k==3){x.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?8:20;x.lineTo(32+Math.cos(a)*rr,33+Math.sin(a)*rr)}x.closePath();x.fill()}
  else if(k==4){x.beginPath();x.arc(32,34,19,0,6.3);x.fill();x.fillStyle=`hsl(${h2},60%,20%)`;x.fillRect(17,28,30,8);x.fillStyle='rgba(255,255,255,.9)';x.fillRect(21,31,8,3);x.fillRect(35,31,8,3);x.fillStyle=`hsl(${h2},60%,20%)`;x.fillRect(24,44,16,3)}
  else{x.beginPath();x.moveTo(32,8);x.lineTo(54,32);x.lineTo(32,56);x.lineTo(10,32);x.closePath();x.fill();x.fillStyle=`hsl(${h},70%,35%)`;x.beginPath();x.arc(32,32,7,0,6.3);x.fill()}
  return AV[seed]=c.toDataURL('image/jpeg',.85)}
 const shrink=(file,cb)=>{const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=64;const s=Math.min(im.width,im.height);c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,64,64);cb(c.toDataURL('image/jpeg',.8))};im.src=fr.result};fr.readAsDataURL(file)};
 let myPfp=LS('hs_pfp')||'',botPf=[];try{botPf=JSON.parse(LS('hs_bpfp')||'[]')}catch(e){}
 const DEFPF=["hs/img/settings_0.jpg","hs/img/settings_1.jpg","hs/img/settings_2.jpg","hs/img/settings_3.jpg","hs/img/settings_4.jpg", "hs/img/settings_5.jpg", "hs/img/settings_6.jpg", "hs/img/settings_7.jpg", "hs/img/settings_8.jpg", "hs/img/settings_9.jpg", "hs/img/settings_10.jpg"];
 window.BOTX=["hs/img/settings_11.jpg", "hs/img/settings_12.jpg", "hs/img/settings_13.jpg", "hs/img/settings_14.jpg", "hs/img/settings_15.jpg", "hs/img/settings_16.jpg", "hs/img/settings_17.jpg"];window.hsMyPfp=()=>myPfp;window.pfpOf=(p,isme)=>{if(!isme&&p&&p.pf)return p.pf;if(isme)return myPfp||genAvatar(name||'you');{const pool=botPf.concat(DEFPF,window.BOTX||[]);let D=window.hsDeck;if(!D||D.r!==window.hsPfRound||D.n!==pool.length)D=window.hsDeck={r:window.hsPfRound,n:pool.length,map:{},q:[]};const nm=p&&p.name||'?';let k=D.map[nm];if(k===undefined){if(!D.q.length){D.q=pool.map((_,i)=>i);for(let i=D.q.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[D.q[i],D.q[j]]=[D.q[j],D.q[i]]}}k=D.map[nm]=D.q.pop()}return pool[k]}};
 const upd=()=>{$('mypfpv').style.backgroundImage=`url(${myPfp||genAvatar(name||'you')})`;$('bpcount').textContent=botPf.length?botPf.length+' images':'14 built-in pics'};
 $('pf-up').onclick=()=>$('pf-file').click();$('pf-file').onchange=e=>{const f=e.target.files[0];if(f)shrink(f,d=>{myPfp=d;LS('hs_pfp',d);upd()})};$('pf-clr').onclick=()=>{myPfp='';LS('hs_pfp','');upd()};
 $('bp-up').onclick=()=>$('bp-file').click();$('bp-file').onchange=e=>{for(const f of [...e.target.files].slice(0,20))shrink(f,d=>{botPf.push(d);if(botPf.length>20)botPf.shift();LS('hs_bpfp',JSON.stringify(botPf));upd()})};$('bp-clr').onclick=()=>{botPf=[];LS('hs_bpfp','[]');upd()};
 // ---- names
 const sn=$('s-name');sn.value=LS('hs_name')||$('mname').textContent;name=sn.value;
 const renderParty=()=>{const cols=['#ffd27a','#6ab4ff','#ff8e8e','#9dffb4','#c9a0ff'];$('party').innerHTML=[$('mname').textContent,...NAMES.slice(0,4)].map((n,i)=>`<div><i style="background:${cols[i]}"></i>${n}<em>${i?'BOT':'YOU'}</em></div>`).join('')};
 sn.oninput=()=>{const v=sn.value.trim().slice(0,14)||'Player';name=v;LS('hs_name',v);$('mname').textContent=v;renderParty();upd()};
 let bn=[];try{bn=JSON.parse(LS('hs_bn')||'[]')}catch(e){}
 const bi=[...document.querySelectorAll('.bn')];bi.forEach((el,i)=>{el.value=bn[i]||'';el.oninput=()=>{bn[i]=el.value.trim().slice(0,14);LS('hs_bn',JSON.stringify(bn));applyCustom();renderParty()}});
 window.applyCustom=()=>{const c=bn.filter(Boolean);if(!c.length)return;const rest=NAMES.filter(n=>!c.includes(n));const slots=[0,1,2,3].map(i=>bn[i]||null);let ri=0;const out=slots.map(s=>s||rest[ri++]);while(out.length<10)out.push(rest[ri++]);NAMES.splice(0,NAMES.length,...out)};
 applyCustom();renderParty();upd();
 // ---- crosshair
 let xh={st:'dyn',c:'#33ff66',l:7,w:2,g:4,d:0,o:100};try{Object.assign(xh,JSON.parse(LS('hs_xh')||'{}'))}catch(e){}
 const ids={c:'xc',l:'xl',w:'xw',g:'xg',d:'xd',o:'xo'};
 const applyX=()=>{for(const el of[$('x'),$('xp')]){const s=el.style;s.setProperty('--cc',xh.c);s.setProperty('--cl',xh.l+'px');s.setProperty('--cw',xh.w+'px');s.setProperty('--dot',xh.d+'px');s.setProperty('--co',xh.o/100)}$('xp').style.setProperty('--g',(xh.st=='sta'?xh.g:6)+'px');LS('hs_xh',JSON.stringify(xh))};
 for(const k in ids){const el=$(ids[k]);el.value=xh[k];el.oninput=()=>{xh[k]=k=='c'?el.value:+el.value;applyX()}}
 document.querySelectorAll('#xstyle button').forEach(b=>{b.classList.toggle('on',b.dataset.v==xh.st);b.onclick=()=>{xh.st=b.dataset.v;document.querySelectorAll('#xstyle button').forEach(x=>x.classList.toggle('on',x==b));applyX()}});
 applyX();
 const f0=frame;frame=function(n){f0(n);if(xh.st=='sta')$('x').style.setProperty('--g',xh.g+'px')}}
