// node tools/thumbs.mjs   Takes new pictures of the maps for the menu (build first, then build again)
import {startServer,startChrome} from'../test/lib.mjs';import sharp from'sharp';
const s=await startServer('dist'),c=await startChrome();try{const p=await c.page();await p.goto(s.url+'dev.html');await p.until('window.HS_READY',60000);await p.js("document.querySelector('#v3ok')?.click();HS3.setQuality('high');shOff=true;1");await p.size(840,1080);
// where each picture is taken from: x, z, direction in degrees, height above the floor, pitch
const V=[[-41,-16,25,2.6,.02],[41.2,-22.4,20,2.2,.04],[-41.4,-1,-90,2.4,.02],[-37.6,17,0,2.4,.03],[-3.5,-28,20,2.6,.02],[-3.9,40,0,2.4,.02],[1.1,37.5,0,2.2,.02],[-.5,40,0,2.4,.02],[0,24.6,0,2.5,.03]];
for(let m=0;m<9;m++){await p.js(`match=started=false;phase='';document.querySelector('button[data-m="${m}"]').click();$('startSolo').click();1`);await p.until('match&&started',40000);
 // the real picture of the game, with nobody and nothing on it
 const[x,z,d,h,pi]=V[m];await p.js(`shEnd();matchStep=()=>{};think=()=>{};phase='live';window.__t={x:${x},y:Math.max(0,floorAt(${x},${z}))+${h},z:${z},yaw:${d}*Math.PI/180,pit:${pi},roll:0,fov:66};if(!window.__h){window.__h=1;camHooks.push(V=>{Object.assign(V.cam,window.__t);V.vm=null;V.gr=null;V.hide=()=>true})}document.querySelectorAll('body>*').forEach(e=>{if(!e.querySelector('canvas')&&e.tagName!='CANVAS')e.style.visibility='hidden'});1`);await new Promise(r=>setTimeout(r,2600));
 const f=process.env.TEMP+'/hsthumb.png';await p.shot(f);await sharp(f).resize(420,540,{fit:'cover'}).jpeg({quality:84}).toFile(`src/img/mapimg_${m}.jpg`)}console.log('thumbnails done',p.log)}finally{await c.stop();s.stop()}
