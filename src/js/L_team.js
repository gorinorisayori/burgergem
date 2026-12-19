
{const sm=startMatch;startMatch=function(){window.hsPfRound=(window.hsPfRound||0)+1;return sm.apply(this,arguments)}}
const TEAMW={T:['Glock','AK-47','MAC-10','Revolver','SG 556'],CT:['USP','M4','MP5','Auto Sniper','G3A3']};
{const b2=buy;buy=function(id){if(typeof id=='number'&&id>=0&&W[id]&&!(typeof dm!='undefined'&&dm)){const n=W[id][0];for(const t of['T','CT'])if(TEAMW[t].includes(n)&&me.team!==t){say(n+' is only for '+t+' team');try{snd(120,.15,.2,'square')}catch(e){}return}}return b2.apply(this,arguments)}}
{const nr=newRound;newRound=function(){const r=nr.apply(this,arguments);try{if(!(typeof dm!='undefined'&&dm)){if(me.team==='CT'){armor=Math.max(armor,100);hasKit=true}if(round<=1)say(me.team==='CT'?'CT perk: free armor + defuse kit. CT-only: USP, M4, G3A3, MP5, Auto Sniper':'T perk: +6% move speed. T-only: Glock, AK-47, SG 556, MAC-10, Revolver')}}catch(e){}return r}}

