// Minimal headless-Chrome driver (DevTools protocol) and server launcher. No dependencies.
import {spawn} from'child_process';import fs from'fs';import os from'os';import path from'path';import net from'net';
export const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const CHROME=process.env.CHROME||['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe','/usr/bin/google-chrome','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(f=>fs.existsSync(f));
const freePort=()=>new Promise(r=>{const s=net.createServer();s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>r(p))})});
export async function startServer(dir){const port=await freePort(),p=spawn(process.execPath,['server.js'],{cwd:dir,env:{...process.env,PORT:port},stdio:['ignore','pipe','pipe']});
 let err='',exited=null;p.stderr.on('data',d=>err+=d);p.on('exit',c=>exited=c);
 await new Promise((ok,no)=>{p.stdout.on('data',ok);p.on('exit',()=>no(new Error('server died: '+err)))});
 return{port,url:`http://127.0.0.1:${port}/`,get dead(){return exited!==null},get err(){return err},stop(){p.kill()}}}
// everything runs but nothing is painted
const NODRAW=`{const t=setInterval(()=>{const q=window.HS_READY&&HS3.three&&HS3.three();if(q&&q.R){q.R.render=()=>{};clearInterval(t)}},40)}`;
class Page{
 constructor(ws){this.ws=ws;this.n=0;this.wait=new Map();this.log=[];
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){const w=this.wait.get(m.id);if(!w)return;/* too late, nobody is waiting any more */this.wait.delete(m.id);m.error?w[1](new Error(m.error.message)):w[0](m.result);return}
   const p=m.params;if(m.method=='Runtime.exceptionThrown'){const d=p.exceptionDetails;this.log.push('EXCEPTION '+(d.exception?.description||d.text).slice(0,600))}
   else if(m.method=='Runtime.consoleAPICalled'&&/error|warning|assert/.test(p.type)&&!/KHR_parallel_shader_compile/.test(p.args[0]?.value)/* says something about this computer, not about the game */)this.log.push(p.type.toUpperCase()+' '+p.args.map(a=>a.value??a.description).join(' ').slice(0,600));
   else if(m.method=='Log.entryAdded'&&p.entry.level=='error')this.log.push('LOG '+p.entry.text.slice(0,300)+' '+(p.entry.url||''))}}
 cmd(method,params={}){const id=++this.n;return new Promise((a,b)=>{const t=setTimeout(()=>{this.wait.delete(id);b(new Error('page did not answer: '+method))},90000),f=q=>v=>{clearTimeout(t);q(v)};this.wait.set(id,[f(a),f(b)]);this.ws.send(JSON.stringify({id,method,params}))})}
 async js(expression){const r=await this.cmd('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true,userGesture:true});if(r.exceptionDetails)throw new Error('in page: '+(r.exceptionDetails.exception?.description||r.exceptionDetails.text)+'\n  '+expression.slice(0,300));return r.result.value}
 async until(expr,ms=20000,what=expr){const end=Date.now()+ms;let last;while(Date.now()<end){try{const v=await this.js(expr);if(v)return v;last=v}catch(e){last=e.message}await sleep(60)}throw new Error('timed out waiting for: '+what+'  (last: '+last+')')}
 async shot(f,opt={}){const r=await this.cmd('Page.captureScreenshot',{format:/\.jpg$/.test(f)?'jpeg':'png',quality:/\.jpg$/.test(f)?82:undefined,...opt});fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,Buffer.from(r.data,'base64'))}
 frames(n=2){return this.js(`new Promise(r=>{let n=${n};const f=()=>--n<0?r(1):requestAnimationFrame(f);f()})`)}
 async goto(url){await this.cmd('Page.navigate',{url})}
 front(){return this.cmd('Page.bringToFront')}
 size(width,height){return this.cmd('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false})}}
export async function startChrome({offline=true}={}){if(!CHROME)throw new Error('Chrome not found, set CHROME=path');const dir=fs.mkdtempSync(path.join(os.tmpdir(),'hs-chrome-'));
 const p=spawn(CHROME,['--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,'--no-first-run','--mute-audio','--window-size=1366,768','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows',...(offline?['--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']:[]),'about:blank'],{stdio:'ignore'});
 const f=path.join(dir,'DevToolsActivePort');for(const end=Date.now()+30000;;){if(fs.existsSync(f)&&fs.readFileSync(f,'utf8').includes('\n'))break;if(Date.now()>end)throw new Error('Chrome did not start');await sleep(40)}
 const[port,bp]=fs.readFileSync(f,'utf8').trim().split('\n');const open=u=>new Promise((a,b)=>{const w=new WebSocket(u);w.onopen=()=>a(w);w.onerror=()=>b(new Error('devtools socket'))});
 const br=new Page(await open(`ws://127.0.0.1:${port}${bp}`));
 return{/* ready: get everything ready before the first match, as in Firefox. That takes this browser half a minute, so only the test that is about it does */async page({isolated=false,ready=false}={}){const ctx=isolated?(await br.cmd('Target.createBrowserContext')).browserContextId:undefined;const{targetId}=await br.cmd('Target.createTarget',{url:'about:blank',browserContextId:ctx,newWindow:true});
   const q=new Page(await open(`ws://127.0.0.1:${port}/devtools/page/${targetId}`));for(const m of['Runtime.enable','Log.enable','Page.enable'])await q.cmd(m);await q.cmd('Emulation.setFocusEmulationEnabled',{enabled:true});await q.size(1366,768);if(!ready)await q.cmd('Page.addScriptToEvaluateOnNewDocument',{source:'window.HS_NOWAIT=1'});if(process.env.DRAW=='0')await q.cmd('Page.addScriptToEvaluateOnNewDocument',{source:NODRAW});return q},
  async stop(){const gone=new Promise(r=>p.once('exit',r));try{await Promise.race([br.cmd('Browser.close'),sleep(3000)])}catch(e){}if(p.exitCode===null)p.kill();await Promise.race([gone,sleep(5000)]);try{fs.rmSync(dir,{recursive:true,force:true,maxRetries:5})}catch(e){}}}}
