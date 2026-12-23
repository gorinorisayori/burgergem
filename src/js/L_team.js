
{const sm=startMatch;startMatch=function(){window.hsPfRound=(window.hsPfRound||0)+1;return sm.apply(this,arguments)}}
const TEAMW={T:['AK-47','SG 556','Galil'],CT:['M4','G3A3','Auto Sniper']};
{const b2=buy;buy=function(id){if(typeof id=='number'&&id>=0&&W[id]&&!(typeof dm!='undefined'&&dm)){const n=W[id][0];for(const t of['T','CT'])if(TEAMW[t].includes(n)&&me.team!==t){say(n+' is only for '+t+' team');try{snd(120,.15,.2,'square')}catch(e){}return}}return b2.apply(this,arguments)}}
{const nr=newRound;newRound=function(){const r=nr.apply(this,arguments);try{if(!(typeof dm!='undefined'&&dm)){if(me.team==='CT'){armor=Math.max(armor,100);hasKit=true}if(round<=1)say(me.team==='CT'?'CT perk: free armor + defuse kit. CT-only rifles: M4, G3A3, Auto Sniper':'T perk: +6% move speed. T-only rifles: AK-47, Galil, SG 556')}}catch(e){}return r}}

