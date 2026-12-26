// ============ your own body and the chickens, after CS2 ============
// look down and you see your legs, and in the sun you throw a shadow. the same for a team mate whose eyes you look through
const SELF={own:true,name:'',dead:0};
camHooks.push((V,dt,now,spec)=>{const q=!started||kc||shw?null:spec?(specEye&&!dm?spec:null):me.dead?null:me;V.self=q?Object.assign(SELF,{x:q.x,y:q.y||0,z:q.z,yaw:q.yaw,pit:q.pit||0,crouch:q.crouch||0,team:q.team,look:q.look,skin:q.skin|0,gun:q==me?me.w:q.gun,hp:q.hp,rel:q==me?(reload>0?reload/W[me.w][4]*2.2:0):q.rel||0,shotT:q==me?lastShot*1000:q.shotT||0,thrT:q==me?(throwT<1?now-throwT*1000:0):q.thrT||0,thrK:null}):null});
// chickens: shots and blasts end them, a knife too, E makes one follow you (E again sends it away)
const hens=()=>{const b=HS3.alive();return b&&b.hens};
loadMap=(f=>function(){const h=hens();if(h&&!h.hit)h.hit=(x,y,z)=>hits(x,y+.02,z,.4);return f.apply(this,arguments)})(loadMap);
addEventListener('keydown',e=>{if(e.code!='KeyE'||e.repeat||!started||me.dead||buying||hsPaused()||match&&canAct(me)||me.pit>-.22||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||''))return;const h=hens();if(h&&h.follow(me)){e.stopImmediatePropagation();e.preventDefault()}},true);
shoot=(f=>()=>{const a=lastShot,w=me.w;f();if(!w&&lastShot!==a){const h=hens();if(h&&me.pit<-.3)h.stab(me)}})(shoot);
newRound=(f=>()=>{f();const h=hens();if(h)h.reset()})(newRound);
let henT=0;frame=(f=>now=>{f(now);const h=hens();if(!h||!h.ev.length)return;for(const e of h.ev.splice(0)){const d=Math.hypot(e.x-me.x,e.z-me.z);if(!ac||!started||d>26||!window.hsCall)continue;const v=1/(1+d*d/26),o={x:e.x,z:e.z,clear:1/(1+d/14),wet:.12};if(e.k=='cluck')for(let i=0;i<(e.n||1);i++)hsCall('cluck',.17*v,{...o,rate:.92+Math.random()*.2,at:i*(.19+Math.random()*.12)});else hsCall('squawk',(e.k=='die'?.34:.24)*v,{...o,rate:(e.k=='die'?.9:1.05)+Math.random()*.14})}})(frame);
