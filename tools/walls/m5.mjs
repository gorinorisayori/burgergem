// Bazaar: Suq al-Mina, old stones, a market where only bread is sold now
import{T,S,B,M,G,PRE,RD,K,NV,over,pa,re,ci,st,li,po,at}from'./front.mjs';
import{waves,CV}from'./kit.mjs';
export const bg='#d4b283';
// carved bands: grey is height
const eyeH=(x,y,s,c,i='none')=>at(x,y,s,pa('M-52 0C-30-30 30-32 54-4 30 20-24 20-52 0Z',i,st(c,6)),ci(2,-4,15,c),li('M-56-26C-26-52 28-52 58-28',c,8),li('M-14 16C-14 34-26 46-36 50M8 18L14 50',c,7)),ank=(x,y,s,c)=>at(x,y,s,li('M0 6V52M-24 12H24',c,11),li('M0 6C-26-20-18-46 0-46S26-20 0 6Z',c,9));
const D=[(x,y,s,c)=>eyeH(x,y,s*.62,c),(x,y,s,c)=>ank(x,y,s*.72,c),(x,y,s,c)=>waves(x-36*s,x+36*s,y-10*s,9*s,3,c,5*s)+waves(x-36*s,x+36*s,y+8*s,9*s,3,c,5*s),(x,y,s,c)=>ci(x,y,20*s,'none',st(c,6*s))+ci(x,y,6*s,c),(x,y,s,c)=>po([[x-30*s,y+24*s],[x,y-26*s],[x+30*s,y+24*s]],'none',st(c,6*s)),
 // a long-legged bird, a feather, a seated man
 (x,y,s,c)=>at(x,y,s*.62,pa('M-40 8C-22-14 10-16 24-4 28-22 22-34 32-42 44-48 54-38 70-22 58-28 48-32 42-28 40-10 40 12 20 18 0 24-14 18-46 26Z',c),li('M-2 20V52M12 20V52M-8 52H4M6 52H18',c,6)),(x,y,s,c)=>at(x,y,s*.6,pa('M-6 50C-14 10-16-40 8-50 24-30 14 0 4 20V50Z',c)),(x,y,s,c)=>at(x,y,s*.6,ci(0,-34,13,c),pa('M-20 48V20C-20-8-14-20 0-20S16-8 16 4L34 6V18H8L30 48Z',c))];
const cv=(w,h,l)=>re(0,0,w,h,'#808080')+re(0,0,w,14,'#5a5a5a')+re(0,h-14,w,14,'#5a5a5a')+re(0,18,w,5,'#a8a8a8')+re(0,h-23,w,5,'#a8a8a8')+l,row=(x0,w,h,s,ids)=>ids.map((n,i)=>D[n](x0+w*(i+.5)/ids.length,h/2,s,'#2a2a2a')).join(''),cart=(x,y,w,h)=>re(x-w/2,y-h/2,w,h,'#9a9a9a',st('#383838',9)+`rx="${h*.42}"`);
export default[
 T.mines('p0',{a:'خطر',b:'ألغام',c:'MINES IN THE ORCHARDS',d:'DO NOT LEAVE THE PAVED ROAD'},{shot:3}),
 T.water('p1',{b:'ماء للشرب',rows:['06:00 - 09:00','BY THE OLD GATE','BRING A CAN','ONE LINE','NO FIGHTING']}),
 T.rise('p2',{a:'لن نرحل',b:'WE ARE NOT LEAVING',c:'SUQ AL-MINA',bg:'#17130f',fg:'#b5642a',pic:'creep'}),
 T.order('p3',{place:'SUQ AL-MINA',title:'MARKET CLOSED',big:'UNTIL FURTHER NOTICE',body:['No more than three persons may stand together. Stalls','open only for bread, water and medicine. Prices are','fixed: who takes more loses the stall. Gold, fuel and','tyres may not be sold. The covered street is a','shelter and has to stay empty at all times.'],sub:'السوق مغلق',no:'40'}),
 T.missing('p4',{who:'HAJAR',age:'8 YEARS, YELLOW DRESS, LEFT-HANDED',seed:52,f:{hair:'bob'},last:['Lost in the crowd at the harbour gate.'],tel:'مفقودة'}),
 T.route('p5',{a:'TO THE HARBOUR',end:'SHIP',legs:[[40,96],[90,112],[104,180],[166,190],[206,240]],names:[[150,84,'COPPER STREET',-4],[60,216,'GRAIN MARKET'],[204,150,'OLD WALL',80]],b:['Go before sunrise. Stay under the roofs.','Old people first, then families. No furniture,','no animals. The ship does not wait.'],c:'#1f5a7a'}),
 T.uxo('p6',{a:'لا تلمس',b:'DO NOT TOUCH',c:'CHILDREN: THIS IS NOT A TOY',tel:'TELL THE FIRST GROWN-UP YOU MEET',bg:'#cf9a3a'}),
 T.before('p7',{svg:PRE.match({a:'THE FINAL',b:'MINA - OLD GATE',c:'FRIDAY AFTER PRAYERS, 16:00'}),over:'NO PITCH LEFT',oc:RD,r:-18}),
 B.side('b0',{a:'OUR STREET',b:'OUR WALL',c:'DEFENDERS OF THE SUQ',pic:'ak',hd:'#5a3420',bg:'#cfae78',tones:[K,'#5f4a30','#cfae78'],h:270}),
 B.text('b1',{a:'سوق المينا',b:'BOMBED ON MARKET DAY',c:'WE COUNT 61. WE KNOW EVERY NAME.',bg:'#dcc79a'}),
 M.ad('m0',PRE.drink({a:'Mina',b:'the tea of the harbour',bg:'#2f7f7a',ac:'#c2602c',fg:'#eed9a6'})+over(540,540,'FAMILIES INSIDE',108,'#efe6d0',880,-3)),
 M.march('m1',{a:'لن نرحل - WE ARE NOT LEAVING',bg:'#a4552a',k_:'#1a120d',fg:'#ecd7a8',list:['creep','wall','run','creep','wall']}),
 CV('k0',1100,190,4.4,cv(1100,190,row(0,1100,190,1.18,[0,2,1,5,3,6,4,7,0,5]))),CV('k1',900,190,3.6,cv(900,190,row(0,300,190,1.18,[1,7])+row(600,300,190,1.18,[5,2])+cart(450,95,270,124)+row(330,240,190,.86,[3,6,4]))),
 S.shop('s0',{a:'HOTEL AL-MINA',b:'NO ROOMS - NO ROOF',bg:'#23467f',f:'Oswald'}),S.shop('s1',{a:'عطارة السوق',b:'SPICES AND HERBS',bg:'#8f3a22'}),
 S.shelter('s2',{a:'SHELTER',b:'ملجأ',m:'60 m',r:180}),S.mines('s3',{a:'NO ENTRY - MINES',b:'ممنوع الدخول'}),
 G.say('g0',540,230,2.5,[['كفى',150,120,120,230,RD],['ENOUGH',376,112,92,280,RD,'',-3,[[270,120,40],[430,116,54]]],['whose war is this',280,196,46,440,'#1d1a18','',-2]]),
 G.searched('g1',{t:'30.04',l:'5 C',r:'GAS',b:'4'}),G.snipe('g2',{a:'SNIPER',b:'قناص',r:180}),G.tally('g3',{a:'DAY 203',k:25})];
