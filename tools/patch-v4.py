# One-time edits that hook the original modules up to the v4 engine and rules. Run once from the project root.
import re
def ed(f, *subs):
    p='src/js/'+f;s=open(p,encoding='utf8').read()
    for a,b in subs:
        n=s.count(a)
        if n!=1: raise SystemExit(f'{f}: {n} matches for {a[:90]!r}')
        s=s.replace(a,b)
    open(p,'w',encoding='utf8',newline='\n').write(s)
s=open('src/js/L_s1.js',encoding='utf8').read()
i=s.index(" if(cv.width!=innerWidth||cv.height!=innerHeight){cv.width=innerWidth");j=s.index(" const w=W[me.w],X=$('x');")
s=s[:i]+""" const sniperScope=scope&&SCOPED(me.w);$('adsDot').style.display='none';
 adsLerp+=((scope&&!sniperScope&&me.w?1:0)-adsLerp)*Math.min(1,dt*14);
 const spec=match&&me.dead&&Object.values(others).find(e=>!e.dead&&e.team==me.team);
 drawBodies(dt);const speed=Math.hypot(me.vx,me.vz);
 if(started&&me.ground&&speed>3.4&&!walkKey&&me.crouch<.5&&!me.dead&&(step-=dt)<0){step=.32;footStep(me.crouch,speed)}
 kick=Math.max(0,kick-dt*8);flash-=dt;hurt=Math.max(0,hurt-dt);if(inspectWeapon!==me.w)inspectT=0;if(inspectT>0)inspectT=Math.max(0,inspectT-dt);
 hsStep(dt);hsRender(dt,now,spec,sniperScope&&!me.dead);
"""+s[j:]
open('src/js/L_s1.js','w',encoding='utf8',newline='\n').write(s)
ed('L_s1.js',
 ("gl=cv.getContext('webgl')","gl=window.HS_GL"),
 ("window.PSD=window.__PSD;","window.PSD=window.__PSD||{};"),
 ("const drawGun=(","let drawGun=("),("const loadout=","let loadout="),("const reward=","let reward="),
 ("let spotGrace=0;const sees=","let spotGrace=0;let sees="),
 ("let money=Infinity,armor","let money=window.HS_DEV_BUILD?Infinity:800,armor"),
 ("function buy(i){money=Infinity;const","function buy(i){const"),
 ("if(reload<=0)ammo[me.w]=W[me.w][3]}","if(reload<=0)hsReloadDone()}"),
 ("inspectT=1.45;inspectWeapon","inspectT=INSPECT();inspectWeapon"),
 ("adsDot').style.display='none'","adsDot').style.display='none'"),
 ("X.style.setProperty('--g',(4*crouchGap*adsGap+(w[5]*(me.ground?1:2.5)*crouchGap*adsGap)*260+speed*.8*crouchGap+kick*8)+'px');","X.style.setProperty('--g',hsCross().toFixed(1)+'px');"))
ed('L_match.js',
 ("if(phase=='over')return;phase='over';fastFwd=false;clock=5;wins[w]++;money=window.HS_DEV_BUILD?Infinity:Math.min(16000,money+(w==me.team?3250:1900));","if(phase=='over')return;phase='over';fastFwd=false;clock=5;wins[w]++;hsRoundPay(w,why);"),
 ("if(wins[w]>=8)","if(wins[w]>=winsNeed)"),
 ("(me.team=='T'?3:hasKit?4:7)){if(me.team=='T')plant(me);else{money+=300;","(me.team=='T'?PLANT:DEFUSE())){if(me.team=='T')plant(me);else{addMoney(300);"),
 ("(p.team=='T'?3:p.hasKit?4:7)","(p.team=='T'?PLANT:p.hasKit?5:10)"),
 ("money+=p==me?300:0;","if(p==me)addMoney(300);"),
 ("const need=me.team=='T'?3:hasKit?4:7;","const need=me.team=='T'?PLANT:DEFUSE();"),
 ("function die(by){if(!match){loadout();buying=false;me.hp=0;me.d++;me.dead=2;me.crouch=0;return killNotice(by,name,me.w)}","function die(by,kw=me.w,kh=false){if(!match){loadout();buying=false;me.hp=0;me.d++;me.dead=2;me.crouch=0;return killNotice(by,name,kw,kh)}"),
 ("scope=false;killNotice(by,name,me.w)}","scope=false;killNotice(by,name,kw,kh)}"),
 ("if(e.hp<=0){e.dead=match?1e9:3;e.d++;me.k++;reward()","if(e.hp<=0){e.dead=match?1e9:3;e.d++;me.k++;reward(1)"))
ed('L_fx.js',("+'  +$300'","+'  +$'+(dm?0:wx(me.w)[9])"))
ed('L_more.js',
 ("function buy(i){money=Infinity;const","function buy(i){const"),
 ("if(e.prog>(e.team=='T'?3.2:7))","if(e.prog>(e.team=='T'?3.2:8))"),
 ("\nrequestAnimationFrame(frame);","\n"))
s=open('src/js/L_v12.js',encoding='utf8').read()
i=s.index("function gunBounds(i){");j=s.index("const ICON={},EQI={};")
s=s[:i]+"""function gunBounds(i){return HS3.gunBounds(i===window.KARAM_I?'Knife':W[i][0],i===window.KARAM_I)}
// pixel grids for skins and stickers need the real triangles; they are fetched from the engine the first time a gun is edited
GUNS.forEach((g,i)=>{let c=null;Object.defineProperty(g,'parts',{get(){if(!c){c=HS3.geom(i===window.KARAM_I?'Karambit':W[i][0]).parts.map(([p,ix])=>{const st=V.length/6;for(let k=0;k<ix.length;k++){const j=ix[k]*3;V.push(p[j],p[j+1],p[j+2],0,0,0)}return[[st,ix.length],[0,0,0],[1,1,1],[.3,.3,.3],.3,0]})}return c}})});
function renderGun(i,skin){const b=gunBounds(i);return HS3.gunIcon(W[i][0],skin,window.hsStkPrev&&window.STK?STK[W[i][0]]:null,[b[0][2],b[1][2],b[0][1],b[1][1]],window.hsPrevYaw||0,window.hsPrevPit||0)}
"""+s[j:]
i=s.index("function charThumb(i,team){");j=s.index("function renderCharacterSkins(){")
s=s[:i]+"function charThumb(i,team){const key=i+'_'+team;return CHARP[key]||(CHARP[key]=HS3.charIcon(i,team).toDataURL())}\n"+s[j:]
open('src/js/L_v12.js','w',encoding='utf8',newline='\n').write(s)
ed('L_v12.js',
 ("let wallet=Infinity,ownedSk","let wallet=window.HS_DEV_BUILD?Infinity:(()=>{const v=+(LSget('hs_wallet')||0);if(!isFinite(v)){['hs_wallet','hs_owned2','hs_skins2','hs_char_owned','hs_char'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});return 0}return Math.max(0,v)})(),ownedSk"),
 ("else if(wallet>=s.p){wallet=Infinity;","else if(wallet>=s.p){wallet-=s.p;"),
 ("Math.min(1,mine/8)","Math.min(1,mine/winsNeed)"),
 ("{fl:200,he:300,mo:400}" if False else "{vest:650,helm:1000,kit:400,fl:200,he:300,mo:400}","{vest:650,helm:1000,kit:400,fl:200,he:300,mo:400,sm:300}"),
 ("id=='mo'?molos:0,max=","id=='mo'?molos:id=='sm'?smk:0,max="),("['fl','he','mo'].includes(id)","['fl','he','mo','sm'].includes(id)"),
 ("nades,flashes,molos,free","nades,flashes,molos,smk,free"))
ed('L_hud2.js',("+'_'+nades+flashes+molos;","+'_'+nades+flashes+molos+smk;"),("(nades+flashes+molos?","(nades+flashes+molos+smk?"),("${molos}</span>`:''}","${molos}</span>`:''}${smk?`<span><img src=\"${EQI.sm}\">${smk}</span>`:''}"),
 ("b=clip+'_'+me.w;","b=clip+'_'+me.w+'_'+res[me.w];"),("<em>| ${w[3]}</em>","<em>| ${res[me.w]}</em>"))
ed('L_srv.js',("<script>",""),("</script>",""))
ed('L_net.js',
 ("send({t:'room:join',id,","send({t:'room:join',v:4,id,"),("const msg={t:'room:create',","const msg={t:'room:create',v:4,"),
 ("phase='freeze';clock=10;act=0;called=0;","phase='freeze';clock=15;act=0;called=0;smokes.length=0;"),
 ("ammo[i]=w[3]);reload=0;buying=false;","ammo[i]=w[3]);refill();reload=0;buying=false;"),
 ("money=window.HS_DEV_BUILD?Infinity:Math.min(16000,money+(m.w==me.team?3250:1900));","hsRoundPay(m.w,m.why);"),
 ("skin:b.skin||0,crouch:b.crouch})}","skin:b.skin||0,crouch:b.crouch,ar:b.ar||0,helm:!!b.helm,pit:b.pit||0})}"),
 ("b.crouch=v.crouch;","b.crouch=v.crouch;b.ar=v.ar;b.helm=v.helm;b.pit=v.pit;"),
 ("damage(m.dmg);","damage(m.dmg,m.w,m.head,m.legs);"),
 ("if(me.hp<=0){die(m.name);","if(me.hp<=0){die(m.name,m.w,m.head);"),
 ("b:[tg.x,(tg.y||0)+1,tg.z],w:e.gun","b:e.lastEnd||[tg.x,(tg.y||0)+1,tg.z],w:e.gun"),
 ("by:myId,head:headHit,w:me.w,name})","by:myId,head:headHit,legs:!!window.hsLegs,w:me.w,name})"),
 ("window.hsBotHitHuman=(e,tg,n,head)=>","window.hsBotHitHuman=(e,tg,n,head,legs)=>"),("by:keyOf(e),head,w:e.gun","by:keyOf(e),head,legs,w:e.gun"),
 ("{const tn0=throwNade;","window.hsHalf=()=>{if(hsRoomHost&&online())send({t:'room:swap'})};window.hsSmokeSync=a=>{if(hsRoomHost&&online())send({t:'nade',type:'sm',x:a[0],y:.1,z:a[1],vx:0,vy:0,vz:0,t0:.1})};\n{const tn0=throwNade;"),
 ("if(row&&hsRoomMode!=='dm'){hsRoomTeam=row.team;","if(row&&hsRoomMode!=='dm'){const sw=r.swap&&me.team!==row.team&&!hsRoomHost;if(sw){setTimeout(()=>{resetSide();announce('HALFTIME  -  SIDES SWAPPED',5)},0)}hsRoomTeam=row.team;"))
s=open('src/js/L_shop2.js',encoding='utf8').read();s=s.replace('HOP STRIKE v3</h2>','HOP STRIKE v4</h2>').replace('hs_v3_seen','hs_v4_seen')
s=re.sub(r'(HOP STRIKE v4</h2><ul[^>]*>).*?</ul>',r'\1<li><b>All-new look:</b> real soldier and gun models, sun shadows, textured maps, smoke and fire</li><li><b>CS2-style gunplay:</b> learnable recoil, stop before you shoot, armour, headshots, wallbangs</li><li><b>New rounds:</b> loss bonus, halftime side swap, smoke grenades (X or 7), reserve ammo, dropped guns</li><li><b>SHIFT is now quiet walk.</b> Crouch is C or CTRL. Hold SPACE to hop, same as always</li><li>Too slow? Settings, then Graphics</li></ul>',s,flags=re.S)
open('src/js/L_shop2.js','w',encoding='utf8',newline='\n').write(s)
b=open('src/body.html',encoding='utf8').read()
b=b.replace('C / SHIFT / CTRL    crouch (more accurate + quieter)','C / CTRL  crouch      SHIFT  walk quietly').replace('6 molotov  Q last weapon','6 molotov  7 smoke  Q last weapon').replace('T  molotov\n','T  molotov   X  smoke\n').replace('<canvas id="c">','<canvas id="c">')
b=b.replace('Desert Eagle and M4 models by KalashCG (shapes only)','CT soldier by DenisAlbu (CC-BY-SA 4.0) · T soldier by 42manako · Combat knife by DireRaven · M4 Carbine by SINNIK · G3A3 by Aldensin · M82A1 by zombitt · Desert Eagle and SG 556 shapes by KalashCG')
open('src/body.html','w',encoding='utf8',newline='\n').write(b)
