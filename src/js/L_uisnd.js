// ---------- the small sounds of menus and rounds: soft presses and low chords instead of plain beeps ----------
{const fx=(k,v=1)=>window.hsFx&&hsFx(k,v,{wet:.03}),
 // a chord that swells up and goes: notes [Hz, after s], how bright, how long
 chord=(N,br,T,vol)=>{if(!ac)return;const t=ac.currentTime,l=ac.createBiquadFilter(),g=ac.createGain();l.type='lowpass';l.frequency.setValueAtTime(180,t);l.frequency.linearRampToValueAtTime(br,t+T*.28);l.frequency.linearRampToValueAtTime(160,t+T);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*VOL,t+T*.12);g.gain.exponentialRampToValueAtTime(.0004,t+T);l.connect(g);g.connect(ac.destination);for(const[f,d]of N)for(const c of[-.6,.6]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=f+c;o.connect(l);o.start(t+d);o.stop(t+T+.05)}},
 R={square120:'deny',sawtooth220:'deny',triangle660:'gear',square880:'done',triangle880:'done',triangle700:'ui2',triangle980:'ui2',square520:'ui2',square700:'ui',square600:'ui',square440:'ui'};
 snd=(f=>(q,d,v,t)=>{const k=(t||'')+q;
  if(k=='square900'){fx('tense',1.3);return chord([[55,0],[82.4,0],[110,.03],[130.8,.08],[164.8,.16]],620,2.6,.09)}
  if(k=='square660'||k=='triangle523')return window.hsSting&&hsSting(true);if(k=='triangle784')return;
  const n=k=='square880'&&d<.1?'ui':R[k];return n?fx(n):f(q,d,v,t)})(snd);
 // buttons: going over one and pressing one
 const B='button,.it,.chip,[data-mode],[data-m],[data-s],[data-tab],.card',open=()=>!started||buying||$('menu').style.display!='none';let over=null;
 addEventListener('mouseover',e=>{const b=e.target.closest&&e.target.closest(B);if(b===over)return;over=b;if(b&&ac&&!b.disabled&&open()&&document.body.dataset.touch!='1')fx('hov')},true);
 addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest(B);if(b&&ac&&!b.disabled&&open()&&!b.classList.contains('it'))fx('ui')},true);
 // the last ten seconds of a round or of the bomb: a pulse that comes closer
 let beat=-1,was='';
 frame=(f=>now=>{f(now);if(!ac||!match||!started||dm||hsPaused())return;if(phase!=was){if(phase=='live'&&was=='freeze'&&!me.dead){fx('tense',.8);chord([[65.4,0],[98,0],[130.8,.04],[196,.1]],760,1.5,.05)}was=phase}
  const b=phase=='live'&&clock<10&&clock>0?Math.ceil(clock*(clock<5?2:1)):-1;if(b!=beat){beat=b;if(b>0){fx('tense',.45+.5*(1-clock/10));fx('tick',.8)}}})(frame)}
