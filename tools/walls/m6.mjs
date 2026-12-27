// Rail Yard: the last station before the front
import{T,S,B,M,G,PRE,RD,K,NV,drip,ln,spray}from'./front.mjs';
export const bg='#a89a88';
const block=(t,a,b,o)=>[[14,o],[7,b]].map(q=>ln(300,214,t,'Black Ops One',168,q[1],540,{st:q[1],sw:q[0]*2})).join('')+ln(300,214,t,'Black Ops One',168,a,540)+[[96,220,46],[250,222,30],[404,218,56],[500,220,28]].map(q=>drip(q[0],q[1],q[2],5,a)).join('');
export default[
 T.leave('p0',{sub:'PLATFORM 2 ONLY - THE OTHERS ARE DESTROYED',rows:[['05:20','KAMEN','CANCELLED'],['08:00','RIVER JUNCTION','CANCELLED'],['12:45','WEST CAMP','FULL'],['16:10','WEST CAMP','FULL'],['22:30','WEST CAMP','NO LIGHTS'],['--:--','AFTER THAT','WALK']],foot:'ONE BAG. HOLD HANDS.'}),
 T.route('p1',{a:'EVACUATION',end:'TRAIN',legs:[[44,90],[70,150],[140,158],[160,214],[208,228]],names:[[160,90,'WAREHOUSE ROW',-4],[84,214,'ENGINE SHED'],[214,170,'CROSSING',78]],b:['Leave by the underpass, not over the tracks.','The footbridge is watched. After the whistle you','have two minutes to be on board.']}),
 T.watch('p2',{a:'QUIET',b:'TRAINS HAVE EARS',c:'DO NOT ASK WHAT IS IN THE WAGONS',bg:'#8f2419'}),
 T.mask('p3',{a:'WANTED',b:'BLEW UP THE BRIDGE AT KM 14',amt:'25 000',c:'SEEN IN THE YARD, TRAVELS AT NIGHT',tel:'STATION COMMAND, ROOM 3'}),
 T.join('p4',{pic:'left',h:240,a:'KEEP IT',b:'ROLLING',c:'RAILWAY TROOPS TAKE DRIVERS, WELDERS, GUARDS',bg:'#b8a27a',tones:['#1c1a17','#5a4a36','#b8a27a']}),
 T.check('p5',{a:'BEFORE BOARDING',rows:['PAPERS OUT','ONE BAG PER PERSON','NO WEAPONS','NO PETROL','OBEY THE GUARD'],foot:'THE TRAIN DOES NOT WAIT',c:'#2b3a30'}),
 T.dark('p6',{b:'IN THE WHOLE YARD',c:'NO TORCH, NO CIGARETTE, NO WELDING OUTSIDE'}),
 T.paper('p7',{name:'THE RAILWAYMAN',date:'YARD EDITION - ONE SHEET - READ IT AND LEAVE IT HERE',head:['HOSPITAL TRAIN HIT'],cap:'What is left of the west line',sd:14}),
 B.side('b0',{a:'THE LINE',b:'IS ALIVE',c:'RAILWAY TROOPS',pic:'run',hd:'#2b3a30',bg:'#b5a888',tones:[K,'#4f4a38','#b5a888'],h:290}),
 B.text('b1',{a:'NO CROSSING',b:'TRACKS ARE MINED',c:'USE THE UNDERPASS BY THE ENGINE SHED',bg:'#d6cdb6'}),
 M.guard('m0',{a:'EVERY WAGON',b:'EVERY WHEEL',pic:'wall',bg:'#8e5a3a',tones:['#1f1612','#55382a','#8e5a3a','#bb8a5e'],hd:'#1f1612',fg:'#e8d6b0',h:540}),
 M.march('m1',{a:'THE FRONT BEGINS AT THIS STATION',bg:'#7b2219'}),
 spray('w0',600,290,3.6,block('NO WAR','#d8d2c2','#23211f','#7b2219'),{age:.5}),spray('w1',600,290,3.6,block('HOLD ON','#c99a2f','#1f2a33','#d8d2c2'),{age:.5}),
 S.stop('s0',{a:'STOP',b:'WAIT FOR THE GUARD'}),S.place('s1',{a:'PLATFORM 2',b:'WEST CAMP',r:0,bg:'#23354f'}),
 S.shelter('s2',{a:'UNDERPASS',b:'SHELTER 200',m:'40 m',r:90}),S.mines('s3',{a:'TRACKS MINED',b:'KM 0 - KM 14'}),
 G.say('g0',520,210,2.4,[['TAKE US',250,96,92,420,'#d8d2c2','',-3,[[110,104,36],[350,102,50]]],['WITH YOU',280,176,76,380,'#d8d2c2','',-3]]),
 G.searched('g1',{t:'11.02',l:'1 W',r:'FUEL',b:'0'}),G.tally('g2',{a:'last train',k:9}),G.snipe('g3',{a:'BRIDGE',b:'watched, go under',r:90,c:'#c99a2f'})];
