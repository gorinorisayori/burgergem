// Ruins: a temple in the jungle with a front line through it
import{T,S,B,M,G,PRE,RD,K,NV,pa,re,ci,el,st,li,po,g,at,clip,rays,ln,rng,mural}from'./front.mjs';
import{CV}from'./kit.mjs';
export const bg='#a9a487';
// what people painted here a very long time ago: straight on the stone, two earths and soot
const E1='#8f3a1c',E2='#b0702c',SO='#2a211a';
const hand=(x,y,s,r,c)=>g(`translate(${x} ${y}) rotate(${r}) scale(${s})`,pa('M-18 30C-26 8-24-6-20-10L-26-44Q-20-52-14-44L-10-16-8-54Q0-62 6-54L6-16 14-50Q22-56 26-46L20-10 32-28Q42-32 42-22L24 14 16 32Z',c));
const man=(x,y,s,c,m=1)=>g(`translate(${x} ${y}) scale(${s*m} ${s})`,ci(0,-36,6,c)+li('M0-30L2 2M2 2L-14 28M2 2L16 26M0-22L18-14M0-22L-14-10',c,4.6)+li('M-22-2L44-26',c,2.6)+pa('M42-30L56-31 46-21Z',c));
const deer=(x,y,s,c,m=1)=>g(`translate(${x} ${y}) scale(${s*m} ${s})`,pa('M-58-14C-40-30 10-28 34-22 44-34 50-46 58-50L76-42 82-34 70-34C60-24 54-8 42 2 20 10-30 8-50 4-60 0-64-8-58-14Z',c)+li('M-46 0L-54 42M-34 4L-30 44M24 4L18 44M38 0L46 42',c,6)+li('M60-50L52-78M56-64L42-74M64-50L76-80M70-66L84-72',c,4));
const cat_=(x,y,s,c,d)=>at(x,y,s,pa('M-96-6C-80-32 20-34 56-30 60-48 78-54 94-50L100-60 106-46C120-38 124-24 116-16 104-8 84-10 74-4 72 12 40 14 0 12-40 14-90 16-96-6Z',c)+li('M-80 0C-84 26-92 32-86 52M-60 6C-60 28-66 34-60 52M44 6C46 26 38 34 44 52M62 0C68 24 62 32 70 52M-94-8C-124-16-128-50-108-62',c,11)+[[-66,-10],[-40,-14],[-14,-12],[14,-14],[38,-12],[-52,2],[-26,2],[2,0],[28,2]].map(q=>ci(q[0],q[1],4.6,d)).join(''));
const hunt=cat_(500,300,2.7,E1,E2)+[[150,440],[250,480],[350,510]].map((q,i)=>man(q[0],q[1],1.7,SO)).join('')+[[860,450],[930,500]].map(q=>man(q[0],q[1],1.7,SO,-1)).join('')+[[90,120,1.1,-14,E1],[190,90,1,8,E2],[260,150,1.1,20,E1],[880,110,1.1,10,E2],[960,180,1,-12,E1]].map(q=>hand(...q)).join('')+li('M700 110a10 10 0 1 1-14-14 26 26 0 1 1 30 40 44 44 0 1 1 26-66',E2,8);
const herd=[...Array(7)].map((_,i)=>deer(130+i*156,196+(i%3)*24,1.02-(i%2)*.16,i%3==2?E2:E1)).join('')+[[60,80],[1180,90],[620,60]].map((q,i)=>hand(q[0],q[1],1.05,[-10,12,4][i],[E2,E1,E2][i])).join('')+[180,330,480,900,1050].map((x,i)=>man(x,330,1.15,SO,i%2?1:-1)).join('')+rays(330,70,46,12,E2,0,.4)+ci(330,70,22,E2);
// reliefs: grey is height
const H='#8a8a8a',D='#2e2e2e';
const visage=(s=1)=>g(`scale(${s})`,ci(0,0,104,'#c0c0c0',st(D,9))+re(-66,-34,44,30,H,st(D,8)+'rx="6"')+re(22,-34,44,30,H,st(D,8)+'rx="6"')+ci(-44,-18,8,D)+ci(44,-18,8,D)+pa('M-14-30H14L22 26H-22Z','#d8d8d8',st(D,8))+re(-46,44,92,30,H,st(D,8)+'rx="6"')+li('M-24 44V74M0 44V74M24 44V74',D,7)+li('M-70-56H70M-40-76H40',D,8));
const disc=re(0,0,640,640,H)+ci(320,320,304,'#b4b4b4',st(D,9))+ci(320,320,232,'none',st(D,8))+ci(320,320,160,'none',st(D,8))+Array.from({length:20},(_,i)=>g(`rotate(${i*18} 320 320)`,li('M320 92V156',D,7),[re(306,40,28,28,'none',st(D,8)),ci(320,54,15,'none',st(D,8)),po([[304,68],[320,38],[336,68]],'none',st(D,8)),li('M304 44h32M304 56h32M304 68h20',D,8)][i%4])).join('')+Array.from({length:16},(_,i)=>g(`rotate(${i*22.5+9} 320 320)`,[ci(320,122,9,D),li('M306 110v24h28M306 122h20',D,8),li('M308 112h24v22h-24z',D,8),li('M320 106v30M306 120h28',D,8)][i%4])).join('')+at(320,320,1.3,visage());
const fret=(x,y,s)=>li(`M${x} ${y+60*s}V${y}H${x+60*s}V${y+42*s}H${x+22*s}V${y+22*s}H${x+40*s}`,D,9*s);
const frieze=re(0,0,1100,300,H)+re(0,0,1100,18,'#5a5a5a')+re(0,282,1100,18,'#5a5a5a')+[40,130,220,310,730,820,910,1000].map(x=>fret(x,60,1.05)+fret(x,170,1.05)).join('')+at(550,150,1.12,visage());
const steps=re(0,0,620,430,H)+re(10,10,600,410,'none',st(D,10))+[0,1,2,3,4].map(i=>re(110+i*40,330-i*52,400-i*80,52,['#a4a4a4','#acacac','#b6b6b6','#c0c0c0','#cccccc'][i],st(D,7))).join('')+ci(310,74,30,'#d8d8d8',st(D,8))+[60,560].map(x=>fret(x-30,60,.9)+fret(x-30,170,.9)+fret(x-30,280,.9)).join('');
const W=(b)=>re(0,0,512,128,'#7a5c3c')+[0,1,2].map(i=>li(`M0 ${32+i*32}q128 ${(i%2?-1:1)*7} 256 0t256 0`,'#5f452c',3)).join('')+[[20,20],[492,20],[20,108],[492,108]].map(q=>ci(q[0],q[1],5,'#3b3128')).join('')+b,cr='#e4dcc6',wood=(n,b)=>({n,k:'sign',w:512,h:128,m:2.2,o:{wood:1,age:.75,shot:5},svg:W(b)});
const ar=(x,d)=>g(`translate(${x} 64) scale(${d} 1)`,li('M-26 0H24M8-18L28 0 8 18',cr,10));
export default[
 T.mines('p0',{a:'PELIGRO',b:'MINAS',c:'NO SALGA DEL SENDERO',d:'PIEDRAS BLANCAS: SEGURO - ROJAS: ALTO'},{shot:2}),
 T.order('p1',{org:'COMANDO DE LA SELVA',place:'SECTOR DEL TEMPLO',title:'TOQUE DE QUEDA',big:'18:00 - 06:00',body:['Nadie sale del campamento cuando cae el sol. Sin fuego,','sin radio, sin linterna. Quien vuelva de noche dice la','palabra del día antes de cruzar el puente. Las piedras','del templo no se tocan: hay cables entre ellas. Todo','herido se lleva al patio norte, sin preguntas.'],sub:'EN SILENCIO SE VIVE MÁS',sg:'EL COMANDANTE',no:'9',pap:'#d9d2b4'}),
 T.missing('p2',{t:'DESAPARECIDO',who:'TOMÁS',age:'GUÍA DEL VALLE, 41 AÑOS',seed:33,f:{beard:1,hair:'side'},last:['Salió hacia las terrazas. No volvió.'],tel:'Avise en el río'}),
 T.join('p3',{pic:'creep',h:240,a:'EL VALLE',b:'NO SE RINDE',c:'VEN AL PUENTE CUANDO SALGA LA LUNA',bg:'#8f9a63',tones:['#16190f','#434c2b','#8f9a63']}),
 T.uxo('p4',{a:'NO TOCAR',b:'PUEDE MATAR',c:'MARCA EL LUGAR Y VUELVE POR TUS PASOS',tel:'PREGUNTA POR EL ZAPADOR',bg:'#c79a34'}),
 T.enough('p5',{a:'BASTA',b:'el río es de todos',c:'#2d4a2c'}),
 T.water('p6',{a:'AGUA',b:'POZO DEL PATIO',rows:['06:00 - 08:00','HERVIR SIEMPRE','UNA FILA','SIN ARMAS'],foot:'EL RÍO ESTÁ ENVENENADO'}),
 T.rise('p7',{a:'SEGUIMOS',b:'AQUÍ',c:'FRENTE DEL VALLE',bg:'#12160e',fg:'#8f9a3c',pic:'ak',h:220}),
 B.text('b0',{a:'ALTO',b:'ZONA DE GUERRA',c:'EXCAVACIÓN CERRADA - TERRENO MINADO',bg:'#cfc8a6'}),
 B.faces('b1',{a:'¿DÓNDE ESTÁN?',b:'SALIERON POR LA MAÑANA. EL VALLE LOS ESPERA.',s:7}),
 mural('m0',1024,600,7,hunt,{age:.7,z:.82}),mural('m1',1240,380,8.4,herd,{age:.7,z:.86}),
 CV('k0',640,640,3.3,clip(ci(320,320,318,'#000'),disc),{dep:1.25,z:.82}),CV('k1',1100,300,4.6,frieze,{dep:1.2,z:.8}),CV('k2',620,430,2.7,steps,{dep:1.2,z:.8}),
 wood('s0',ar(66,-1)+ln(296,64,'TEMPLO','Anton',46,cr,300)+ln(296,106,'NO ENTRAR - CABLES','Barlow Condensed',30,cr,300)),
 wood('s1',ln(256,64,'CAMPO BASE','Anton',46,cr,360)+ln(256,106,'QUITE EL SEGURO SOLO AFUERA','Barlow Condensed',28,cr,400)),
 wood('s2',ln(256,84,'MINAS','Anton',66,'#c8402a',260)+ar(66,-1)+ar(446,1)),
 wood('s3',ar(446,1)+ln(216,64,'ENFERMERÍA','Anton',44,cr,320)+ln(216,106,'PATIO NORTE','Barlow Condensed',30,cr,230)),
 G.say('g0',520,220,2.4,[['NO PASAR',260,104,92,440,'#d9d2b8','',-3,[[110,112,40],[360,108,54]]],['hay cables',270,180,60,330,'#d9d2b8','',-3]]),
 G.searched('g1',{t:'06.07',l:'3 V',r:'CABLE',b:'0'},'#d9d2b8'),G.tally('g2',{a:'día 51',k:21,c:'#d9d2b8'}),G.snipe('g3',{a:'TIRADOR',b:'en la terraza',r:-90,c:'#c8402a'})];
