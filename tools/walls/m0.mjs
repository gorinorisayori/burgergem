// Sandstorm: Wadi Samar, a desert town in its third year of war
import{T,S,B,M,G,PRE,RD,K,NV,mural}from'./front.mjs';
export const bg='#d8b88a';
export default[
 T.mines('p0',{},{shot:3}),
 T.order('p1',{place:'WADI SAMAR DISTRICT',title:'CURFEW',big:'20:00 - 05:00',body:['No person may be on the street after dark without a','written permit. Doors stay closed. Windows on the','street side must be covered. Patrols fire without','warning at anyone who runs, climbs or carries a','load. Doctors and midwives wear a white armband.'],sub:'حظر تجول',no:'14'}),
 T.missing('p2',{who:'YUSUF AND SAMI',age:'BROTHERS, 19 AND 34',seed:4,f:{hair:'short',beard:1},two:[17,{hair:'side'}],last:['Last seen at the bus station,','the morning of the first shelling.','Your mother is at the school.'],tel:'مفقود'}),
 T.join('p3',{pic:'up',h:236,a:'STAND UP',b:'YOUR TOWN NEEDS YOU',c:'REGISTER AT THE OLD POST OFFICE - EVERY DAY',ray:'#bda468'}),
 T.mask('p4',{a:'REWARD',b:'DO YOU KNOW THIS MAN?',amt:'10 000',c:'FOR ANY WORD THAT LEADS TO HIM',tel:'ASK FOR THE DUTY OFFICER. NO NAMES.'}),
 T.uxo('p5',{c:'MARK IT. WALK BACK IN YOUR OWN STEPS. TELL US.',tel:'لا تلمس'}),
 T.shelter('p6',{r:0,c:'150 m',cap:'CAPACITY 60'}),
 T.paper('p7',{name:'THE WADI COURIER',date:'WADI SAMAR - ONE SHEET ONLY, THERE IS NO MORE PAPER - PASS IT ON',head:['NORTH ROAD CUT'],cap:'The market street this morning',sd:4}),
 B.side('b0',{a:'WE HOLD',b:'THE GATE',c:'WADI SAMAR GUARD',pic:'left'}),
 B.faces('b1',{a:'WHERE ARE THEY?',b:'214 PEOPLE OF THIS TOWN. SOMEBODY SAW THEM. SOMEBODY KNOWS.',s:1}),
 M.guard('m0',{a:'NOT ONE',b:'STEP BACK',pic:'aim',bg:'#a08d62',tones:['#26231a','#5f5638','#a08d62','#cbb98a']}),
 M.march('m1',{a:'EVERY HOUSE HAS SENT SOMEBODY'}),
 S.mines('s0',{a:'DANGER - MINES',b:'خطر ألغام'}),S.shelter('s1',{b:'ملجأ',m:'150 m',r:0}),
 S.shop('s2',{a:'مخبز الواحة',b:'BAKERY - BREAD FROM 5 TO 7',bg:'#8f2a22'}),S.stop('s3',{b:'قف'}),
 G.say('g0',600,250,2.7,[['WE ARE',220,100,96,360,RD,'',-3,[[90,108,50],[250,106,34]]],['STILL HERE',310,206,96,520,RD,'',-3,[[160,214,30],[430,206,42]]]]),
 G.searched('g1',{t:'14.03',l:'2 C',r:'NE',b:'0'}),G.tally('g2',{a:'DAY 112',k:23}),G.snipe('g3',{a:'SNIPER',b:'قناص',r:0})];
