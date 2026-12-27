// Kasbah: blue walls, narrow streets, a town that speaks two languages and has run out of everything
import{T,S,B,M,G,PRE,RD,K,NV,over,pa,re,st,g,at,clip,li}from'./front.mjs';
export const bg='#c98f68';
const k='#211a24',cr='#e9dcc0',bl='#1f4f8c',nv='#16234a',te='#b0502c',sf='#cf9c3c',gn='#2f6f55';
// one square of an eight-pointed tile pattern. Some tiles fell off in the blast
const zel=(x,y,s,a,b,c)=>at(x,y,s/100,re(0,0,100,100,cr)+pa('M50 14L60 26 76 24 74 40 86 50 74 60 76 76 60 74 50 86 40 74 24 76 26 60 14 50 26 40 24 24 40 26Z',a,st(k,2.4))+pa('M50 32L55 45 68 50 55 55 50 68 45 55 32 50 45 45Z',b)+[[0,0],[100,0],[0,100],[100,100]].map(q=>g(`translate(${q[0]} ${q[1]})`,pa('M0-26L10-10 26 0 10 10 0 26-10 10-26 0-10-10Z',c,st(k,2.4)))).join('')+[[50,0],[50,100],[0,50],[100,50]].map(q=>g(`translate(${q[0]} ${q[1]}) rotate(45)`,re(-8,-8,16,16,b,st(k,2)))).join(''));
const mosaic=clip(re(0,0,500,500,'#000'),Array.from({length:25},(_,i)=>{const a=i%5,b=i/5|0,n=(a+b)%2;return zel(a*100,b*100,100,n?bl:gn,n?sf:cr,te)}).join(''),re(0,0,500,500,'none',st(nv,22)),re(12,12,476,476,'none',st(sf,5)),pa('M300 500L286 452 318 430 330 392 372 404 392 366 436 372 452 330 500 318V500ZM0 0H92L104 34 70 52 74 86 38 92 0 128Z','#8d8272')+li('M300 500L286 452 318 430 330 392 372 404 392 366 436 372 452 330 500 318M286 452L230 380 244 330 190 270M392 366L410 300 380 250','#3f372e',4));
export default[
 T.mines('p0',{a:'DANGER',b:'MINES',c:'خطر ألغام',d:'NE QUITTEZ PAS LE CHEMIN'},{shot:3}),
 T.order('p1',{org:'COMMANDEMENT DE LA PLACE',place:'VILLE HAUTE',title:'COUVRE-FEU',big:'20 H - 5 H',body:['Personne ne circule après la tombée de la nuit sans','laissez-passer. Les terrasses sont interdites: toute','ombre sur un toit sera prise pour un tireur. Les','portes de la ville ferment à sept heures. Les fours','et la fontaine restent ouverts sous escorte.'],sub:'حظر تجول',sg:'LE COMMANDANT',no:'18'}),
 T.shelter('p2',{a:'ABRI',b:'ملجأ',c:'90 m',cap:'100 PLACES',r:90,bg:'#1f4f8c'}),
 T.missing('p3',{t:'DISPARUE',who:'SALMA, 24 ANS',age:'Foulard gris, veste verte',seed:60,f:{scarf:1},last:['Partie chercher de l\'eau à la fontaine.'],tel:'مفقودة'}),
 T.enough('p4',{a:'ASSEZ',b:'rendez-nous nos rues',c:'#1f4f8c'}),
 T.ration('p5',{a:'PAIN',day:'PAR PERSONNE ET PAR JOUR',rows:[['ENFANTS','150 g'],['ADULTES','200 g'],['MALADES','250 g'],['PORTEURS D\'EAU','300 g'],['SANS CARTE','0 g']],foot:'FOUR DU BAS - 5 H'}),
 T.paper('p6',{name:'LA VILLE HAUTE',date:'UNE FEUILLE - À LIRE ET À LAISSER ICI',head:['LA PORTE EST TOMBÉE'],cap:'Le quartier des teinturiers, hier soir',sd:21}),
 T.before('p7',{svg:PRE.show({a:'NUITS BLEUES',b:'FESTIVAL',c:'PLACE DU PUITS - 7 AU 9 JUIN',pl:'MUSIQUE - THÉ - LUNE',bg:'#173a6b',ac:'#1f4a85'}),over:'ANNULÉ',oc:'#d8d0bc',r:-20}),
 B.side('b0',{a:'LA VILLE',b:'TIENDRA',c:'GARDE DE LA VILLE HAUTE',pic:'aim',hd:'#1d3a66',bg:'#c9a27a',tones:[K,'#5a4438','#c9a27a'],h:270}),
 B.faces('b1',{a:'OÙ SONT-ILS ?',b:'ILS AVAIENT UN NOM. ILS AVAIENT UNE PORTE.',s:11}),
 M.guard('m0',{a:'PAS UN',b:'PAS DE PLUS',pic:'push',bg:'#3f6c99',tones:['#101c2c','#274a70','#3f6c99','#86a6c0'],hd:'#101c2c',fg:'#e6dcc4',h:470,x:290}),
 M.words('m1',{a:'NE TIREZ PAS',b:'ICI VIVENT DES FAMILLES',fg:'#1f2a3f',hl:RD}),
 {n:'w0',k:'sign',w:500,h:500,m:2.1,o:{age:.7,shot:7},svg:mosaic},
 S.shop('s0',{a:'HÔTEL DU PUITS',b:'فندق - FERMÉ',bg:'#1f4f8c',f:'Oswald'}),S.shop('s1',{a:'صيدلية',b:'PHARMACIE - VIDE',bg:'#2b6a4c'}),
 S.stop('s2',{a:'POSTE DE CONTRÔLE',b:'HALTE - MAINS VISIBLES - قف'}),S.shelter('s3',{a:'ABRI',b:'ملجأ',m:'90 m',r:0}),
 G.say('g0',520,220,2.4,[['ON RESTE',260,104,92,440,'#a8261b','',-3,[[120,112,44],[380,108,30]]],['لن نرحل',270,186,64,330,'#1d1a18']]),
 G.searched('g1',{t:'25.10',l:'2 R',r:'EAU',b:'1'}),G.snipe('g2',{a:'TIREUR',b:'sur les toits',r:-90}),G.tally('g3',{a:'jour 140',k:24})];
