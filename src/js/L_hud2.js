{const hp2=document.createElement('div'),am2=document.createElement('div'),sl2=document.createElement('div');hp2.id='hp2';am2.id='am2';sl2.id='sl2';for(const d of[hp2,am2,sl2]){d.className='g2';document.body.insertBefore(d,$('menu'))}
 const shield='<svg viewBox="0 0 24 24"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z"/></svg>',heart='<svg viewBox="0 0 24 24"><path d="M12 21s-8-5.3-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.7-8 11-8 11z"/></svg>';
 let k1='',k2='',k3='';
 const f0=frame;frame=function(now){f0(now);if(!started||!window.v12)return;
  const hp=Math.max(0,Math.ceil(me.hp)),ar=Math.ceil(armor),a=hp+'_'+ar+'_'+helmet;
  if(a!=k1){k1=a;hp2.innerHTML=`<div class="st">${shield}${ar}<div class="bar"><i style="width:${ar}%;background:#8cc8ff"></i></div></div><div class="st hp" style="color:${hp<30?'#ff8a8a':'#fff'}">${hp}<div class="bar"><i style="width:${hp}%;background:${hp<30?'#ff5a5a':'#8fe28a'}"></i></div></div>`}
  const w=W[me.w],clip=me.w?(reload>0?'--':ammo[me.w]):'∞',b=clip+'_'+me.w+'_'+res[me.w]+'_'+fireMode(me.w);
  if(b!=k2){k2=b;am2.innerHTML=`<small>${w[0].toUpperCase()}</small><b>${clip}</b>${me.w?`<em>/ ${res[me.w]}</em><i class="fm">${'<s></s>'.repeat({semi:1,burst:3,auto:4}[fireMode(me.w)])} ${fireMode(me.w).toUpperCase()}${MODES(me.w).length>1?'<u>V</u>':''}</i>`:''}`}
  const own2=[...own].sort((x,y)=>slotOf(x)-slotOf(y)),c=own2.join()+'_'+me.w+'_'+nades+flashes+molos+smk;
  if(c!=k3){k3=c;sl2.innerHTML=(nades+flashes+molos+smk?`<div class="gr">${nades?`<span><img src="${EQI.he}"><b>${nades}</b><i>4</i></span>`:''}${flashes?`<span><img src="${EQI.fl}"><b>${flashes}</b><i>5</i></span>`:''}${molos?`<span><img src="${EQI.mo}"><b>${molos}</b><i>6</i></span>`:''}${smk?`<span><img src="${EQI.sm}"><b>${smk}</b><i>7</i></span>`:''}</div>`:'')+own2.map(i=>`<div class="s${i==me.w?' on':''}"><i>${slotOf(i)+1}</i><img src="${ICON[i]}"><span>${W[i][0]}</span></div>`).join('')}}}
