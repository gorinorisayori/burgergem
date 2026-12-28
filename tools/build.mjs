// node tools/build.mjs [outdir]   Builds index.html, dev.html and hs/ (default: ./dist, use "." to publish into the project root)
import fs from'fs';import path from'path';import crypto from'crypto';import {build,transform} from'esbuild';import {loadScreen} from'./loadscreen.mjs';
const OUT=process.argv[2]||'dist',S='src/',H=OUT+'/hs/';/* KEEP=1 builds over what is there and removes nothing */if(!process.env.KEEP)fs.rmSync(H,{recursive:true,force:true});for(const d of['js','img','glb','tex'])fs.mkdirSync(H+d,{recursive:true});
const ORDER=['s1','match','fx','more','menu','dm','v12','maps','maps2','hud2','pf','mapimg','settings','srv','shop2','synth','sound','team','v4','cases','hub','net','feedback','lobby','rooms','rounds','drops','attach','modes','feel','nades','board','rules','comm','blood','move','range','show','body','carry','ears','uisnd','radar','scope','mood','touch','view','flash','gfx'];
await build({entryPoints:[S+'render/engine.js'],bundle:true,minify:!process.env.DEBUGNAMES,format:'iife',globalName:'HS3',outfile:H+'engine.js',target:'es2021',logLevel:'error'});
// the engine says which one it is, and the page says which one it wants: see boot.js
const ENG=crypto.createHash('sha1').update(fs.readFileSync(H+'engine.js')).digest('hex').slice(0,10);fs.appendFileSync(H+'engine.js',`;window.HS_ENG_IS='${ENG}';`);
const hash=crypto.createHash('sha1').update(fs.readFileSync(H+'engine.js'));
for(const n of ORDER){const src=n=='hub'?fs.readFileSync('hub.js','utf8'):fs.readFileSync(`${S}js/L_${n}.js`,'utf8');const{code}=await transform(src,{minifyWhitespace:true,target:'es2021',loader:'js'});fs.writeFileSync(`${H}js/${n}.js`,code);hash.update(code)}
const css=fs.readFileSync(S+'css/app.css','utf8')+fs.readFileSync(S+'css/frost.css','utf8')+fs.readFileSync(S+'css/play.css','utf8')+fs.readFileSync(S+'css/hud.css','utf8');fs.writeFileSync(H+'app.css',css);hash.update(css);
for(const f of fs.readdirSync(S+'img'))fs.copyFileSync(S+'img/'+f,H+'img/'+f);for(const f of fs.readdirSync(S+'assets'))if(/\.glb$/.test(f)){fs.copyFileSync(S+'assets/'+f,H+'glb/'+f);hash.update(fs.readFileSync(S+'assets/'+f))}
for(const f of fs.readdirSync(S+'assets/tex'))if(/\.webp$/.test(f)){fs.copyFileSync(S+'assets/tex/'+f,H+'tex/'+f);hash.update(fs.readFileSync(S+'assets/tex/'+f))}
for(const d of['font','snd'])fs.mkdirSync(H+d,{recursive:true});for(const f of fs.readdirSync(S+'assets/font')){fs.copyFileSync(S+'assets/font/'+f,H+'font/'+f);hash.update(fs.readFileSync(S+'assets/font/'+f))}for(const f of fs.readdirSync(S+'assets/snd')){fs.copyFileSync(S+'assets/snd/'+f,H+'snd/'+f);hash.update(fs.readFileSync(S+'assets/snd/'+f))}
const boot=fs.readFileSync(S+'boot.js','utf8').replaceAll('__ORDER__',JSON.stringify(ORDER));hash.update(boot);const v=hash.digest('hex').slice(0,10);fs.writeFileSync(H+'boot.js',boot);
const body=fs.readFileSync(S+'body.html','utf8');
// the owner page is DEV plus owner powers on the feedback board; its random name is the only thing protecting it
const IDF='tools/owner-id.txt';if(!fs.existsSync(IDF))fs.writeFileSync(IDF,crypto.randomBytes(9).toString('hex'));const OID=fs.readFileSync(IDF,'utf8').trim();if(!/^[A-Za-z0-9!*_.~-]{12,64}$/.test(OID))throw Error('tools/owner-id.txt: the owner key must be 12 to 64 letters, numbers or ! * _ . ~ -');
for(const[f,dev,own]of[['dev.html',true],['index.html',false],[`owner-${OID}.html`,true,1]]){const T=own?'HOP STRIKE OWNER v4':dev?'HOP STRIKE DEV v4':'HOP STRIKE v4';fs.writeFileSync(`${OUT}/${f}`,`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${dev?'Hop Strike DEV v4':'Hop Strike v4'}</title><link rel="icon" href="data:,">${[500,600,700].map(w=>`<link rel="preload" as="font" type="font/woff2" href="hs/font/hs-${w}.woff2" crossorigin>`).join('')}<link rel="stylesheet" href="hs/app.css?v=${v}">
<script>window.HS_DEV_BUILD=${dev};window.HS_BUILD='${v}';window.HS_ENG='${ENG}'${own?`;window.HS_OWNER='${OID}'`:''}</script>${own?'<meta name="robots" content="noindex"><meta name="referrer" content="no-referrer">':''}</head><body>
${body.replaceAll('HOP STRIKE DEV v3',T)}
${loadScreen()}
<script src="hs/boot.js?v=${v}"></script></body></html>
`)}
const size=d=>fs.readdirSync(d,{withFileTypes:true}).reduce((s,e)=>s+(e.isDirectory()?size(path.join(d,e.name)):fs.statSync(path.join(d,e.name)).size),0);console.log('built',OUT,'version',v,(size(H)/1048576).toFixed(1)+' MB');
