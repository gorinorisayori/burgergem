// Power Station: Block 4, the last one that still runs. Both sides want it
import{T,S,B,M,G,PRE,RD,K,NV}from'./front.mjs';
export const bg='#b7b4ac';
export default[
 T.dark('p0',{}),
 T.order('p1',{org:'STATION COMMAND',place:'BLOCK 4 - ALL SHIFTS',title:'SHIFT ORDER',big:'12 HOURS ON - 12 OFF',body:['Nobody leaves the control room before the next man','sits in his chair. The gate stays locked from both','sides. When the alarm sounds the turbine crew stays','until the steam is off. All others go to the cable','cellar. There will be no second warning.'],sub:'IF WE STOP, THE HOSPITAL STOPS',sg:'CHIEF ENGINEER',no:'31',red:'#1d3b5c'}),
 T.uxo('p2',{a:'FOUND ONE?',b:'DO NOT TOUCH IT',c:'THERE ARE 9 OF THEM STILL IN THE YARD',tel:'INTERNAL LINE 112'}),
 T.watch('p3',{a:'TALK',b:'CAN CUT THE LINE',c:'WHO WORKS WHERE, AND WHEN, IS NOBODY\'S BUSINESS',bg:'#c79a2c'}),
 T.siren('p4',{a:'ALARMS IN BLOCK 4',rows:[['up','RAID','CABLE CELLAR, STAIR C'],['cut','FIRE','MASK ON, SHUT THE DOORS'],['flat','STEAM','LEAVE BY THE NEAREST GATE']],foot:'DO NOT USE THE LIFT'}),
 T.join('p5',{pic:'run',h:240,a:'GUARD IT',b:'NO POWER - NO CITY',c:'THE STATION COMPANY TAKES 40 MORE PEOPLE',bg:'#9fb0b3',tones:[K,'#46555a','#9fb0b3'],bar:'#d3a72c'}),
 T.check('p6',{a:'GATE CONTROL',rows:['SHOW YOUR PASS','OPEN YOUR BAG','GIVE UP YOUR PHONE','WAIT BEHIND THE LINE','DO NOT RUN'],foot:'GUARDS ARE ARMED'}),
 T.missing('p7',{t:'NIGHT SHIFT',who:'THEY DID NOT COME UP',seed:31,f:{cap:1,hair:'short'},two:[42,{beard:1}],last:['Pump hall 2, the night of the','second strike. If you were there,','tell the foreman what you saw.'],tel:'FIND THEM',c:'#2b2f33'}),
 B.text('b0',{a:'KEEP OUT',b:'STRATEGIC SITE',c:'PATROLS SHOOT WITHOUT WARNING',bg:'#d8d4c6'}),
 B.side('b1',{a:'KEEP',b:'THE LIGHTS',c:'BLOCK 4 STANDS',pic:'wall',hd:'#22343f',bg:'#a9b4b2',tones:[K,'#4a5a5f','#a9b4b2'],h:310}),
 M.guard('m0',{a:'BLOCK 4',b:'STANDS',pic:'snipe',bg:'#8b9290',tones:['#1d2224','#4b5557','#8b9290','#b9bdb6'],hd:'#1d2224',fg:'#e0ddd0',h:520}),
 M.words('m1',{a:'HIGH VOLTAGE',b:'IT DOES NOT CARE WHO YOU ARE',fg:'#23211f',hl:'#b3261a'}),
 S.shelter('s0',{a:'CABLE CELLAR',m:'STAIR C',r:90}),S.mines('s1',{a:'DANGER OF DEATH',b:'UNEXPLODED SHELLS IN THE YARD'}),
 S.stop('s2',{a:'GATE 2',b:'STOP - SHOW YOUR HANDS'}),S.place('s3',{a:'TURBINE HALL',b:'BLOCK 3 - DESTROYED',r:180,bg:'#3b4246'}),
 G.say('g0',540,220,2.4,[['HOLD ON',270,100,100,450,'#b3261a','',-2,[[110,112,50],[360,108,36]]],['ONE MORE NIGHT',280,176,58,440,'#1d1a18','',-2]]),
 G.searched('g1',{t:'09.12',l:'4 B',r:'WET',b:'1'}),G.tally('g2',{a:'shift 88',k:18}),G.snipe('g3',{a:'EXIT',b:'only on the left',r:0,c:'#e2dccb'})];
