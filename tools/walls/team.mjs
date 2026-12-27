// The sheet all maps share: the posters both sides paste over each other, their badges, and the two pictures the owner of the game picked.
import fs from'fs';
import{T,F,big,mural,spray,sol,shade,pa,re,ci,el,st,li,po,at,rays,star,ln,drip,crest,heli,K,RD}from'./front.mjs';
export const H=1536;
const pic=(n,f,w,h,m,o,e=0)=>({n,k:'poster',w,h,m,o,svg:`<rect width="${w}" height="${h}" fill="#efe8d8"/><image x="${e}" y="${e}" href="data:image/jpeg;base64,${fs.readFileSync(new URL('./pics/'+f,import.meta.url)).toString('base64')}" width="${w-2*e}" height="${h-2*e}" preserveAspectRatio="xMidYMid meet"/>`});
const nv='#15283f',go='#c9a045',cw='#e2ddcd',cr='#e6dcc4',bk='#151210',P=(svg,o={})=>({svg,o});
// the attackers: black, red, bare paper
const fist=(x,y,s,c,l)=>at(x,y,s,pa('M-34 96L-30 30C-48 18-50-6-44-28-42-44-26-46-20-36-20-54 2-56 6-42 10-56 30-52 30-38 38-46 52-40 52-24 54 4 46 20 32 32L36 96Z',c)+li('M-20-36L-18-8M6-42L6-10M30-38L28-10M-44-8C-20-2 0-2 14-6 26-2 26 12 12 12L-10 14',l,5));
const street=P(re(0,0,256,360,RD)+rays(128,150,420,22,'#8f1f16')+fist(128,170,1.32,bk,RD)+re(0,286,256,74,bk)+ln(128,56,'STREET',F.AN,54,cr,220)+ln(128,326,'BY STREET',F.AN,38,cr,200)+ln(128,348,'HOUSE BY HOUSE, UNTIL THEY LEAVE',F.BC,14,cr,214));
const bridge=P(re(0,0,256,360,'#c9b48a')+sol('push',128,300,206,[bk,'#5e3a26','#c9b48a'],{k:1.35,o:-.06})+re(0,0,256,76,bk)+ln(128,58,'BRING IT',F.AN,50,RD,214)+re(0,286,256,74,RD)+ln(128,338,'DOWN',F.AN,56,cr,150));
const three=P(re(0,0,256,360,bk)+shade('ak',74,292,190,'#5a1711')+shade('creep',196,292,216,'#5a1711')+shade('front',130,304,200,RD)+ln(128,62,'NO SURRENDER',F.AN,44,cr,228)+re(0,300,256,60,RD)+ln(128,342,'THIS IS OUR TOWN',F.AN,32,bk,220));
// the task force: navy, white, gold
const cap=(a,b,c)=>re(0,286,256,74,nv)+re(0,282,256,4,go)+ln(128,324,a,F.AN,34,cw,Math.min(222,a.length*20))+ln(128,346,b,F.BC,15,go,Math.min(218,b.length*8.2),{o:'font-weight="700"'});
const line=P(re(0,0,256,360,'#9fb1bb')+rays(128,180,420,24,'#a9bac3')+sol('wall',134,288,236,['#0f1b2a','#3a5268','#9fb1bb'],{k:1.35,o:-.05})+crest(38,40,.72,nv,'#9fb1bb')+cap('HOLD THE LINE','JOINT TASK FORCE'));
const tip=P(re(0,0,256,360,cw)+re(0,0,256,72,nv)+ln(128,56,'SAW SOMETHING?',F.AN,44,cw,232)+at(128,170,1,pa('M-62-34H62V60H-62Z','#5b5a4a'),pa('M-62-34L-50-46H50L62-34Z','#403f34'),li('M-24-46V-62H24V-46',K,8),li('M-62 2H62',K,4),re(-9,-6,18,16,'#c9a045'),li('M30-46C60-74 74-60 78-36',RD,5))+ln(128,268,'A BAG WITH NO OWNER',F.AN,24,K,214)+cap('TELL A SOLDIER','STEP AWAY - DO NOT USE YOUR PHONE NEAR IT'));
const over=P(re(0,0,256,360,'#b9c0ba')+heli(66,96,.44,'#7d8b91')+heli(196,74,.32,'#8f9ba0')+sol('snipe',128,290,204,['#111a22','#435563','#b9c0ba'],{k:1.35,o:-.05})+ln(128,50,'WE SEE THE ROOFS',F.AN,28,nv,224)+cap('OVERWATCH','DAY AND NIGHT ABOVE YOUR STREET'));
const badgeT=ci(120,130,104,'none',st(RD,13))+pa('M116 40C146 72 128 88 150 100 158 92 158 84 156 76 186 112 178 176 120 190 62 178 58 122 88 96 90 112 98 116 104 114 100 88 104 62 116 40Z',RD)+star(120,148,30,bk);
const badgeC=pa('M120 20Q168 46 216 38C224 138 188 202 120 240 52 202 16 138 24 38Q72 46 120 20Z',nv,st(go,10))+star(120,122,54,go)+ci(120,122,15,nv)+re(66,186,108,8,go);
const j=(n,a,o)=>big(n,T.join('x',a),o);
export default[
 big('t0',three),big('t1',T.rise('x',{a:'THE CITY',b:'IS OURS',c:'WE WERE BORN IN THESE STREETS',pic:'creep'}),{fold:1}),big('t2',bridge,{shot:3}),big('t3',street,{fold:2}),
 j('t4',{pic:'front',h:226,a:'PICK A SIDE',b:'WE ALREADY DID',c:'ASK FOR US IN THE CELLARS',bg:'#a8402c',tones:[bk,'#54211a','#a8402c'],hd:bk,bar:'#e6dcc4'},{shot:2}),
 big('t5',P(re(0,0,256,360,bk)+sol('mask',128,300,214,[bk,'#4a1a14','#a8261b','#d8c7a4'],{k:1.25,o:-.03})+ln(128,58,'NO NAMES',F.AN,52,cr,224)+re(0,290,256,70,RD)+ln(128,338,'NO FACES',F.AN,46,bk,208))),
 big('c0',line),j('c1',{pic:'aim',h:236,a:'STAND WITH US',b:'JOINT TASK FORCE',c:'WE LEAVE WHEN THE LAST CHARGE IS SAFE',bg:'#8fa3ad',tones:['#0f1b2a','#3d5568','#8fa3ad'],hd:nv,bar:go},{fold:1}),
 big('c2',tip,{shot:2}),big('c3',over,{fold:2}),
 big('c4',T.check('x',{a:'STAY ALIVE',rows:['HANDS IN SIGHT','MOVE SLOWLY','ANSWER LOUDLY','OPEN YOUR COAT','WAIT FOR THE SIGN'],foot:'WE CANNOT READ YOUR MIND',c:nv})),
 j('c5',{pic:'left',h:240,a:'NOT TODAY',b:'NOT THIS STREET',c:'EVERY CHARGE FOUND IS A HOUSE THAT STANDS',bg:'#c3b58f',tones:['#14202c','#5a6156','#c3b58f'],hd:nv,bar:go}),
 pic('u0','summer.jpg',362,552,.95,{age:.12}),pic('u1','separatist.jpg',373,499,1,{age:.12},11),
 mural('bT',240,260,1.5,badgeT,{age:.7}),mural('bC',240,260,1.5,badgeC,{age:.7}),
 spray('xT',300,150,1.2,ln(150,104,'OUR STREET','Permanent Marker',62,RD,270,{r:-3})+drip(70,112,30,4,RD)+drip(210,106,22,4,RD)),spray('xC',300,150,1.2,ln(150,104,'CT - CLEAR','Stardos Stencil',58,'#2f6096',270))];
