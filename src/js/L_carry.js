// ============ what people carry, where you can see it, after CS2 ============
// the main gun hangs on the back while something else is in the hands: a knife, a pistol, a grenade or the bomb. the bomb hangs on the back of the one who has it
const isMain=i=>i>0&&!!W[i]&&slotOf(i)==0,mainGun=()=>[...own].find(isMain)||0;
V4.mainOf=e=>e.own&&e.of===me?mainGun():isMain(e.gun)?e.gun:isMain(e.mg)?e.mg:0;
// typing the code, or both hands on the ticking bomb
V4.busyOf=e=>{const p=e.own&&e.of||e;if(!match||dm||p.dead||phase!='live'||bomb.x===undefined&&bomb.on)return null;
 if(p.team=='T')return!bomb.on&&bomb.carrier===p&&(p===me?hsC4P.open:p.bot?p.prog>0||p.df==2:!!(p.act||p.ac))&&canAct(p)?'c4':null;
 return bomb.on&&(p===me?act>0:p.bot?p.prog>0||p.df==1:!!p.act)&&nearBomb(p)?[bomb.x,Math.max(0,floorAt(bomb.x,bomb.z))+.1,bomb.z]:null};
camHooks.push((V,dt,now,spec)=>{V.carrier=match&&!dm&&!bomb.on?bomb.carrier:null;const s=V.self;if(!s)return;const q=s.of=spec||me;if(q===me){s.nd=heldN;s.thrK=throwK;if(heldN)s.thrT=0}else{s.nd=q.nd;s.thrK=q.thrK;s.mg=q.mg}});
const skinHeld=g=>{if(g in heldSk)return heldSk[g];const k=eqMap[g],s=SKINS[k];return k>0&&ownedSk.includes(k)&&(!s.weapon||s.weapon==W[g][0])?s:null};
// what the others need to know to show it on you
window.hsCarry=()=>{const g=mainGun();return g&&g!=me.w?{mg:g,ms:hsKeyFor(skinHeld(g)),mt:window.hsAtt?hsAtt(g):0,nd:heldN||undefined}:{nd:heldN||undefined}};
window.hsCarried=(e,m)=>{const g=m.mg|0;e.mg=isMain(g)?g:0;e.nd=NADES[m.nd]?m.nd:null;if(e.mg){(e.sks||(e.sks={}))[g]=m.ms;(e.ats||(e.ats={}))[g]=m.mt&7}};
