// Old Town: San Rocco, a small town in the hills, in its own language
import{T,S,B,M,G,PRE,RD,K,NV,over,re,at,board}from'./front.mjs';
export const bg='#d8a56e';
export default[
 T.mines('p0',{a:'PERICOLO',b:'MINE',c:'NON LASCIARE LA STRADA',d:'CAMPI - FOSSI - CASE VUOTE'},{shot:2}),
 T.order('p1',{org:'COMANDO DI ZONA',place:'COMUNE DI SAN ROCCO',title:'COPRIFUOCO',big:'20:00 - 06:00',body:['Dal tramonto all\'alba nessuno esce di casa senza un','permesso scritto. Porte chiuse, finestre oscurate.','Le campane tacciono fino a nuovo ordine: se suonano,','tutti in cantina. Chi nasconde armi o radio le porta','in municipio entro domani a mezzogiorno.'],sub:'CHI CORRE, RISCHIA',sg:'IL COMANDANTE',no:'22'}),
 T.shelter('p2',{a:'RIFUGIO',b:'SOTTO LA CHIESA',c:'80 m',cap:'120 POSTI',r:180}),
 T.missing('p3',{t:'SCOMPARSA',who:'LUCIA, 19 ANNI',age:'Capelli scuri, cappotto grigio',seed:12,f:{hair:'long'},last:['Vista al ponte il giorno del bombardamento.'],tel:'Chiedere al forno'}),
 T.memory('p4',{a:'CI HA LASCIATI',seed:27,f:{hair:'bald',old:1},who:'PIETRO MORI',yr:'ANNI 73',b:['Il campanaro di San Rocco.','La famiglia, gli amici, il paese.']}),
 T.ration('p5',{a:'PANE',day:'A TESSERA, UNA VOLTA AL GIORNO',rows:[['BAMBINI','150 g'],['ADULTI','200 g'],['LAVORI PESANTI','300 g'],['MALATI','250 g'],['SENZA TESSERA','0 g']],foot:'IN FILA DALLE CINQUE'}),
 T.enough('p6',{a:'BASTA',b:'vogliamo tornare a casa'}),
 T.before('p7',{svg:PRE.show({a:'FESTA',b:'IN PIAZZA',c:'SABATO 12 - ORE 21',pl:'BALLO - VINO - FUOCHI',bg:'#7b2a1d',ac:'#93382a'}),over:'ANNULLATA',oc:'#1b1713',r:-22}),
 B.side('b0',{a:'IL PAESE',b:'RESISTE',c:'GUARDIA DI SAN ROCCO',pic:'push',hd:'#4a2a20',tones:[K,'#5b4636','#c4b48a'],h:250}),
 board('b1',at(0,0,.6,PRE.drink({a:'Amaro Rocco',b:'dal 1911',bg:'#d3b46a',ac:'#7b2a1d'}))+over(256,300,'NON C\'È PIÙ NIENTE',52,K,440,-4),{age:1,tear:2.2,shot:12}),
 M.ad('m0',PRE.drink({a:'Limonetta',b:'la sete è finita',bg:'#d9c07a',ac:'#3f6b4a'})+over(540,540,'QUI VIVONO BAMBINI',100,RD,900,-3)),
 M.words('m1',{a:'NON SPARATE',b:'ABBIAMO ANCORA UNA SCUOLA',fg:'#e6dfca'}),
 S.shelter('s0',{a:'RIFUGIO',b:'80 POSTI',m:'80 m',r:180}),S.shop('s1',{a:'FORNO MORI',b:'PANE - DALLE 5 ALLE 7',bg:'#6b3a1f',f:'Playfair Display'}),
 S.stop('s2',{a:'POSTO DI BLOCCO',b:'ALT - SPEGNERE IL MOTORE'}),S.place('s3',{a:'OSPEDALE',b:'STRADA INTERROTTA',r:0,bg:'#23507a'}),
 G.say('g0',520,230,2.4,[['VIVI O MORTI',260,96,84,460,RD,'',-3,[[100,106,46],[340,102,30]]],['SIAMO QUI',270,186,84,380,RD,'',-3]]),
 G.searched('g1',{t:'18.09',l:'2 S',r:'OK',b:'0'}),G.tally('g2',{a:'giorno 97',k:22}),G.snipe('g3',{a:'CECCHINO',b:'corri',r:0})];
