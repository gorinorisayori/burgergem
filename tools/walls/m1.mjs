// Dustbowl: Tall Hamra, a road town that the front has crossed twice
import{T,S,B,M,G,PRE,RD,K,NV,over}from'./front.mjs';
export const bg='#dccbb2';
export default[
 T.route('p0',{a:'EVACUATION',legs:[[48,238],[62,150],[150,138],[176,96],[212,92]],names:[[104,110,'MOSQUE STREET',-5],[92,196,'OLD ROAD',82],[196,216,'DEPOT']],b:['Walk. Leave the car. One bag for each person.','Keep to the red line, the fields are mined.','Buses leave when full. The last one at 16:00.']}),
 T.ration('p1',{a:'BREAD',day:'FOR ONE PERSON, FOR ONE DAY',rows:[['CHILD','150 g'],['ADULT','200 g'],['HEAVY WORK','300 g'],['HOSPITAL','250 g'],['LOST CARD','0 g']],foot:'NO CARD - NO BREAD'}),
 T.siren('p2',{rows:[['up','AIR','DOWN TO THE CELLAR. NOW.'],['cut','SHELLS','AWAY FROM THE WINDOWS, LIE FLAT'],['flat','CLEAR','COUNT EVERYBODY']],foot:'60 SECONDS IS ALL YOU GET'}),
 T.watch('p3',{}),
 T.memory('p4',{seed:23,f:{hair:'side',old:1},who:'DR. N. HADDAR',yr:'61 YEARS',b:['He stayed with his patients','when the clinic was hit.']}),
 T.enough('p5',{a:'ENOUGH',b:'let our children sleep'}),
 T.mines('p6',{a:'STOP',b:'MINEFIELD',c:'حقل ألغام',d:'WHITE STONES ARE SAFE - RED ONES ARE NOT',bg:'#d3a72c',fg:'#1b1713'},{shot:2}),
 T.before('p7',{svg:PRE.sea({a:'To the Sea!',b:'EVERY FRIDAY - TWO HOURS BY BUS'}),over:'NO MORE BUS',oc:'#1b1713'}),
 B.text('b0',{a:'WATER',b:'IS NOT FOR CARS',c:'TANKER: TUESDAY AND FRIDAY AT THE WELL'}),
 B.side('b1',{a:'THIS ROAD',b:'IS CLOSED',c:'BY ORDER OF THE GARRISON',pic:'snipe',hd:'#5a2a1c',bg:'#cbb284',tones:[K,'#5b4733','#cbb284'],h:286}),
 M.ad('m0',PRE.drink({a:'Zamira',b:'cold as the well'})+over(560,530,'PEOPLE LIVE HERE',104,'#e9e2cf',880,-4)),
 M.words('m1',{a:'NO WAY THROUGH',b:'ROAD UNDER FIRE - 800 m',fg:'#2a2622'}),
 S.stop('s0',{a:'CHECKPOINT 3',b:'LIGHTS OFF - ENGINE OFF - HANDS UP'}),S.place('s1',{a:'HOSPITAL',b:'مستشفى',r:180,bg:'#1f4d86'}),
 S.shop('s2',{a:'GARAGE HAMRA',b:'تصليح سيارات',bg:'#1f5566',f:'Anton'}),S.mines('s3',{a:'MINES',b:''}),
 G.say('g0',560,200,2.5,[['GO HOME',280,110,100,480,'#1d1a18','',-4,[[120,122,40],[380,108,32]]],['WHILE THERE IS ONE',300,176,44,430,'#1d1a18','',-3]]),
 G.searched('g1',{t:'02.11',l:'1 C',r:'GAS',b:'3'},'#2d5f86'),G.snipe('g2',{a:'RUN',b:'they watch the crossing',r:0,c:'#1d1a18'}),G.tally('g3',{a:'no water',k:14})];
