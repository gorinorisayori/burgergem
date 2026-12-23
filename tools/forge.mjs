// Builds the guns that are made in code.  node tools/forge.mjs [names, comma separated]   -> src/assets/<name>.glb
import fs from'fs';import {Worker,isMainThread,workerData}from'worker_threads';import {pathToFileURL}from'url';import {Kit}from'./forge/kit.mjs';import {bake}from'./forge/bake.mjs';
const OPT={};
if(!isMainThread){const f=workerData,k=new Kit(),m=await import('./forge/'+f+'.mjs');await m.default(k);const i=await bake(m.file||f,k,m.opt||OPT);if(process.env.INFO)for(const p in i)console.log('   ',p,i[p])}
else{const all=fs.readdirSync(new URL('./forge/',import.meta.url)).filter(f=>!/^(kit|bake|mats)\.mjs$/.test(f)).map(f=>f.slice(0,-4)),q=process.argv[2]?process.argv[2].split(','):all;const run=async()=>{let f;while(f=q.shift())await new Promise(ok=>{const w=new Worker(new URL(import.meta.url),{workerData:f});w.on('error',e=>{console.log(f,'FAILED',e.stack.split('\n').slice(0,4).join('\n'));process.exitCode=1;ok()});w.on('exit',ok)})};await Promise.all([run(),run()])}
