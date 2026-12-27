// Office: Northgate, winter, the heating has been off since November
import{T,S,B,M,G,PRE,RD,K,NV}from'./front.mjs';
export const bg='#a9836f';
export default[
 T.leave('p0',{a:'LAST TRAINS',sub:'NORTHGATE CENTRAL - ALL LINES',rows:[['06:10','EAST BRIDGE','CANCELLED'],['09:40','HARBOUR','CANCELLED'],['13:05','WEST VALLEY','CANCELLED'],['17:30','SOUTH PASS','FULL'],['21:15','SOUTH PASS','TODAY'],['--:--','AFTER THAT','NOTHING']],foot:'WOMEN AND CHILDREN FIRST'}),
 T.ration('p1',{a:'COAL',day:'ONE SACK, EVERY SECOND MONDAY',rows:[['1-2 PEOPLE','5 kg'],['3-5 PEOPLE','8 kg'],['WITH A BABY','10 kg'],['SCHOOL','40 kg'],['OFFICES','0 kg']],foot:'BRING YOUR OWN SACK',c:'#22262b',bg:'#d5d8d4'}),
 T.order('p2',{org:'CITY OF NORTHGATE',place:'CIVIL DEFENCE',title:'ALL TO WORK',big:'SNOW AND RUBBLE',body:['Every person between 16 and 60 clears the street in','front of the own house until 8 in the morning, so','that ambulances can pass. Shovels are given out at','the fire station. Who finds something made of metal','leaves it where it is and calls the warden.'],sub:'KEEP THE ROAD TO THE HOSPITAL OPEN',sg:'THE MAYOR',no:'7',red:'#1d3b5c'}),
 T.shelter('p3',{b:'BASEMENT LEVEL -2',r:90,c:'STAIR B',cap:'CAPACITY 140',bg:'#23507a'}),
 T.blood('p4',{b:'TODAY, NOT TOMORROW',c:'NORTHGATE HOSPITAL - LOWER ENTRANCE',tel:'0 NEGATIVE IS URGENT'}),
 T.memory('p5',{seed:9,f:{hair:'long'},who:'ANNA LINDT',yr:'27 YEARS',b:['Ambulance driver.','She went back for the others.']}),
 T.paper('p6',{name:'NORTHGATE EVENING',date:'WINTER EDITION - FOUR PAGES - FREE',head:['BRIDGE IS GONE'],cap:'The river side, seen from the post office',sd:9}),
 T.before('p7',{svg:PRE.show({a:'NEW YEAR',b:'GRAND BALL',c:'CITY HALL - 31 DECEMBER',pl:'BAND - DINNER - FIREWORKS'}),over:'CANCELLED',oc:'#c9301f',r:-24}),
 B.faces('b0',{a:'NOBODY IS FORGOTTEN',b:'NORTHGATE, THE FIRST WINTER. LIGHT A CANDLE.',s:4}),
 B.text('b1',{a:'CITY CLOSED',b:'NO WAY IN - NO WAY OUT',c:'TURN AROUND AT THE BARRIER',bg:'#d2d6d4'}),
 M.hands('m0',{a:'WE STILL GO TO SCHOOL',b:'please do not shoot',sd:5}),
 M.march('m1',{a:'THE CITY DOES NOT SLEEP',bg:'#2b4560',k_:'#0f151b',fg:'#dfe3df',list:['creep','wall','run','creep','wall']}),
 S.shelter('s0',{a:'SHELTER',b:'BASEMENT -2',r:90,m:'STAIR B'}),S.place('s1',{a:'NORTHGATE HOSPITAL',b:'ENTRANCE IN THE YARD',r:0,bg:'#23507a'}),
 S.stop('s2',{a:'NO ENTRY',b:'BUILDING CAN COLLAPSE'}),S.shop('s3',{a:'OFFICE PARK',b:'FLOORS 3 TO 6 ARE GONE',bg:'#3a4148',f:'Anton'}),
 G.say('g0',500,200,2.3,[['NO HEAT',250,96,92,410,'#23507a','',-3,[[110,106,40],[330,102,30]]],['no light, no news',260,162,46,390,'#1d1a18','',-3]]),
 G.searched('g1',{t:'21.01',l:'3 F',r:'ICE',b:'2'}),G.tally('g2',{a:'day 64',k:24,c:'#23211f'})];
