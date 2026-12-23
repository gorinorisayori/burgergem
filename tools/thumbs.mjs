// node tools/thumbs.mjs   Takes new pictures of the maps for the menu (build first, then build again)
import {startServer,startChrome} from'../test/lib.mjs';import sharp from'sharp';
const s=await startServer('dist'),c=await startChrome();try{const p=await c.page();await p.goto(s.url+'dev.html');await p.until('window.HS_READY',60000);await p.js("document.querySelector('#v3ok')?.click();HS3.setQuality('medium');1");
// where each picture is taken from: x, z, direction in degrees, height above the floor, pitch
const V=[[-41,-16,25,2.6,.02],[41.2,-22.4,20,2.2,.04],[-41.4,-1,-90,2.4,.02],[-37.6,17,0,2.4,.03],[-3.5,-28,20,2.6,.02],[-3.9,40,0,2.4,.02],[1.1,37.5,0,2.2,.02],[-.5,40,0,2.4,.02],[0,24.6,0,2.5,.03]];
for(let m=0;m<9;m++){await p.js(`match=started=false;phase='';document.querySelector('button[data-m="${m}"]').click();$('startSolo').click();1`);await p.until('match&&started');await p.frames(12);
 const[x,z,d,h,pi]=V[m],u=await p.js(`(()=>{const t=HS3.three(),R=t.R;for(const r of t.rigs.values()){r.rig.root.visible=false;if(r.gun)r.gun.visible=false}t.cam.position.set(${x},Math.max(0,floorAt(${x},${z}))+${h},${z});t.cam.rotation.set(${pi},${d}*Math.PI/180,0,'YXZ');t.cam.updateMatrixWorld();R.setRenderTarget(null);R.setScissorTest(false);R.clear();R.render(t.scene,t.cam);return R.domElement.toDataURL('image/png')})()`);
 await sharp(Buffer.from(u.split(',')[1],'base64')).resize(420,540,{fit:'cover'}).flatten({background:'#8fb4dc'}).jpeg({quality:80}).toFile(`src/img/mapimg_${m}.jpg`)}console.log('thumbnails done',p.log)}finally{await c.stop();s.stop()}
