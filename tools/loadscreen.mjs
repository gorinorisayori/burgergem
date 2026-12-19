// The loading screen: orange, with slanted black lettering that slams together. Only transform and opacity are animated, so it keeps moving while the game is busy loading.
const G={H:[80,'M8 0V60M72 0V60M8 30H72'],O:[80,'M14 8H66L72 14V46L66 52H14L8 46V14Z'],P:[80,'M8 60V8H66L72 14V30L66 36H24'],S:[80,'M76 8H14L8 14V24L14 30H66L72 36V46L66 52H4'],T:[80,'M0 8H80M42 8V60'],R:[80,'M8 60V8H66L72 14V28L66 34H26M46 34L70 60'],I:[16,'M8 0V60'],K:[78,'M8 0V60M74 2L40 30L74 58M24 30H40'],E:[78,'M78 8H14L8 14V46L14 52H78M22 30H68']};
const word=(w,x=0)=>{let o='';for(const c of w){o+=`<path transform="translate(${x} 0)" d="${G[c][1]}"/>`;x+=G[c][0]+14}return[o,x-14]};
const svg=(w,cls)=>{const[p,n]=word(w);return`<svg class="${cls}" viewBox="-12 -2 ${n+32} 64"><g transform="translate(18 0) skewX(-18)" fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="bevel">${p}</g></svg>`};
const rows=(w,n,cls)=>`<div class="${cls}">${Array(n).fill(svg(w,'')).join('')}</div>`;
export const loadScreen=()=>`<style>
#hsload{position:fixed;inset:0;z-index:99999;overflow:hidden;background:#ffab05;color:#0c0805;font:700 14px HSSans,system-ui,sans-serif;letter-spacing:1px;transition:opacity .3s}
#hsload.out{opacity:0;pointer-events:none}#hsload svg{display:block;overflow:visible}#hsload>*{position:absolute}
#hsload .glow{inset:-20%;background:radial-gradient(closest-side,#f26a0099,#f26a0000);opacity:0;animation:hsGlow 6s infinite}
#hsload .big{width:150vw;left:-20vw;top:-22vh;color:#1a0d04;opacity:0;animation:hsBig .55s .02s cubic-bezier(.2,.7,.3,1) both}#hsload .big.b{top:62vh;left:-60vw;color:#7c2a08;animation-name:hsBigB}
#hsload .rows{width:70vw;left:15vw;top:-10vh;opacity:0;animation:hsRows 6s infinite}#hsload .rows svg{margin-bottom:.7vw}#hsload .rows svg:nth-child(2n){opacity:.55;transform:translateX(5vw)}
#hsload .rows.e{width:24vw;left:50vw;animation-name:hsRowsE}#hsload .rows.e svg{margin-bottom:1vw}
#hsload .logo{left:50%;top:46%;width:min(62vw,760px);transform:translate(-50%,-50%);display:flex;gap:3.5%}#hsload .w1{width:35.5%;animation:hsW1 .5s .5s cubic-bezier(.15,.9,.25,1) both}#hsload .w2{width:61%;animation:hsW2 .5s .68s cubic-bezier(.15,.9,.25,1) both}
#hsload .bit{width:9vw;opacity:0;animation:hsBit 3s 2s steps(1) infinite}#hsload .bit.b{animation-name:hsBitB;animation-delay:2.7s;width:6vw}#hsload .bit.c{animation-name:hsBitC;animation-delay:3.4s;width:13vw}
#hsload .grit{inset:0;opacity:.45;mix-blend-mode:multiply;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3CfeColorMatrix values='0 0 0 0 .75 0 0 0 0 .3 0 0 0 0 0 0 0 0 5 -2.9'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)'/%3E%3C/svg%3E")}
#hsload .bar{left:50%;bottom:11vh;width:min(62vw,760px);height:6px;margin-left:calc(min(62vw,760px)/-2);transform:skewX(-18deg);background:#0c080526}#hsbar{display:block;height:100%;width:0;background:#0c0805;transition:width .25s}
#hsmsg{left:50%;bottom:6vh;transform:translateX(-50%);width:max-content;max-width:min(86vw,560px);text-align:center;line-height:1.5}
@keyframes hsBig{0%{opacity:1;transform:translate(0,0)}70%{opacity:1;transform:translate(-3vw,-12vh)}100%{opacity:0;transform:translate(-4vw,-50vh)}}
@keyframes hsBigB{0%{opacity:1;transform:translate(0,0)}70%{opacity:1;transform:translate(5vw,8vh)}100%{opacity:0;transform:translate(6vw,45vh)}}
@keyframes hsRows{0%,4%{opacity:0;transform:translate(0,0)}5%{opacity:.9}9%{opacity:.9;transform:translate(6vw,-8vh)}12%,100%{opacity:0;transform:translate(8vw,-12vh)}}
@keyframes hsRowsE{0%,21%{opacity:0;transform:translate(-26vw,0)}22%{opacity:.92}29%{opacity:.92;transform:translate(16vw,-9vh)}32%,100%{opacity:0;transform:translate(40vw,-12vh)}}
@keyframes hsGlow{0%,19%{opacity:0}25%{opacity:1}34%,100%{opacity:0}}
@keyframes hsW1{0%{opacity:0;transform:translate(-30vw,10vh) scale(5)}30%{opacity:1}100%{opacity:1;transform:none}}
@keyframes hsW2{0%{opacity:0;transform:translate(26vw,-12vh) scale(3.4)}25%{opacity:1}72%{transform:translate(0,-14%)}100%{opacity:1;transform:none}}
@keyframes hsBit{0%{opacity:1;left:74vw;top:20vh}4%{left:78vw;top:24vh}8%,100%{opacity:0}}@keyframes hsBitB{0%{opacity:1;left:16vw;top:68vh}4%{left:12vw;top:30vh}9%,100%{opacity:0}}@keyframes hsBitC{0%{opacity:1;left:84vw;top:58vh}5%{left:22vw;top:16vh}9%,100%{opacity:0}}
@media(prefers-reduced-motion:reduce){#hsload *{animation:none!important}#hsload .big,#hsload .rows,#hsload .bit{display:none}}
</style><div id="hsload"><div class="glow"></div>${svg('KE','big')}${svg('STR','big b')}${rows('STRIKE',9,'rows')}${rows('E',12,'rows e')}<div class="logo" role="img" aria-label="Hop Strike">${svg('HOP','w1')}${svg('STRIKE','w2')}</div>${svg('IK','bit')}${svg('S','bit b')}${svg('HOP','bit c')}<div class="grit"></div><div class="bar"><i id="hsbar"></i></div><span id="hsmsg">Loading</span></div>`;
