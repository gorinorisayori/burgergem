// Public feedback board for server.js. Threads are kept in memory and saved to feedback.json next to the server.
// The owner page is owner-<random>.html; the random part of its file name is what marks a reply as coming from the owner.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const FILE=process.env.FEEDBACK_FILE||path.join(__dirname,'feedback.json'),MAX=200,REPLIES=100;
const clean=(v,n)=>String(v==null?'':v).replace(/[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e]/g,'').trim().slice(0,n);
// attachments: one file per post or reply, kept in feedback-files next to feedback.json. Pictures show in the post, anything else is a download.
const DIR=path.join(path.dirname(FILE),'feedback-files'),FMAX=1572864,FTOTAL=83886080;try{fs.mkdirSync(DIR,{recursive:true})}catch(e){}
const BAD=/\.(exe|com|bat|cmd|msi|msix|scr|pif|cpl|dll|sys|lnk|hta|js|jse|mjs|vbs|vbe|wsf|wsh|ps1|psm1|jar|apk|appx|reg|html?|xhtml|svg|svgz|xml|php|sh|py|dmg|pkg|deb|rpm|iso|img|vhdx?)$/i;
const sniff=b=>b.length>11&&b[0]==0x89&&b[1]==0x50&&b[2]==0x4e&&b[3]==0x47?'image/png':b[0]==0xff&&b[1]==0xd8&&b[2]==0xff?'image/jpeg':b.slice(0,4).toString('latin1')=='GIF8'?'image/gif':b.slice(0,4).toString('latin1')=='RIFF'&&b.slice(8,12).toString('latin1')=='WEBP'?'image/webp':'';
// ---------- keeping the board when the server restarts ----------
// Render's free disk is wiped on every restart. With FEEDBACK_GH_REPO (owner/name of a private repo) and FEEDBACK_GH_TOKEN
// (a token that can only read and write that repo's contents) set, the board and its files are also kept in that repo and
// loaded back when the server starts. The token stays on the server; players never see it.
const GH=process.env.FEEDBACK_GH_REPO&&process.env.FEEDBACK_GH_TOKEN?{repo:process.env.FEEDBACK_GH_REPO.trim(),token:process.env.FEEDBACK_GH_TOKEN.trim(),branch:(process.env.FEEDBACK_GH_BRANCH||'main').trim(),api:(process.env.FEEDBACK_GH_API||'https://api.github.com').replace(/\/$/,'')}:null;
let loaded=!GH,why='';
const gh=(method,p,body,raw)=>fetch(`${GH.api}/repos/${GH.repo}${p==null?'':'/contents/'+p}${method==='GET'&&p!=null?'?ref='+encodeURIComponent(GH.branch):''}`,{method,headers:{Authorization:'Bearer '+GH.token,'User-Agent':'hop-strike-server',Accept:raw?'application/vnd.github.raw':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
const shas={},ghSha=async p=>{const r=await gh('GET',p);if(r.status===404)return null;if(!r.ok)throw new Error('GitHub answered '+r.status);return(await r.json()).sha};
const ghPut=async(p,buf,msg)=>{for(let t=0;t<3;t++){const sha=p in shas?shas[p]:await ghSha(p);const r=await gh('PUT',p,{message:msg,content:buf.toString('base64'),branch:GH.branch,...(sha?{sha}:{})});if(r.ok){shas[p]=((await r.json()).content||{}).sha||null;return}delete shas[p];if(r.status!==409&&r.status!==422)throw new Error('GitHub answered '+r.status+' saving '+p)}throw new Error('GitHub kept refusing '+p)};
const ghDel=async p=>{const sha=await ghSha(p);if(sha){const r=await gh('DELETE',p,{message:'remove '+p,sha,branch:GH.branch});if(!r.ok&&r.status!==404)throw new Error('GitHub answered '+r.status+' removing '+p)}delete shas[p]};
const ghRaw=async p=>{const r=await gh('GET',p,null,true);if(r.status===404)return null;if(!r.ok)throw new Error('GitHub answered '+r.status);return Buffer.from(await r.arrayBuffer())};
// one GitHub change at a time, in order
let queue=Promise.resolve();const later=f=>{if(GH)queue=queue.then(f).catch(e=>console.log('feedback store:',e.message))};
const fileOk=f=>typeof f==='string'&&/^[a-f0-9]{12}$/.test(f);
const drop=a=>{if(a&&fileOk(a.id)){fs.unlink(path.join(DIR,a.id),()=>{});later(()=>ghDel('files/'+a.id))}};
const dropThread=t=>{drop(t.att);for(const r of t.replies||[])drop(r.att)};
// oldest files go first once the folder is over its limit
const trimFiles=()=>{const all=[];for(const t of threads){if(t.att)all.push(t.att);for(const r of t.replies)if(r.att)all.push(r.att)}all.sort((a,b)=>b.at-a.at);let n=0;for(const a of all){n+=a.size;if(n>FTOTAL&&!a.gone){a.gone=true;drop(a)}}};
// returns [status,{error}] or the attachment's details after saving it
function takeFile(f){if(f==null)return null;if(typeof f!=='object'||typeof f.data!=='string')return[400,{error:'That file could not be read'}];
 const name=(clean(f.name,80).replace(/[\\/:*?"<>|]/g,'_')||'file').replace(/^\.+/,'');if(BAD.test(name))return[400,{error:'That kind of file is not allowed. Pictures, videos, text and zip files are fine'}];
 let b;try{b=Buffer.from(f.data.replace(/^data:[^,]*,/,''),'base64')}catch(e){}if(!b||!b.length)return[400,{error:'That file is empty'}];if(b.length>FMAX)return[400,{error:'Files can be up to 1.5 MB'}];
 const img=sniff(b),a={id:id(),name,size:b.length,img:!!img,type:img||'application/octet-stream',at:Date.now()};try{fs.mkdirSync(DIR,{recursive:true});fs.writeFileSync(path.join(DIR,a.id),b)}catch(e){return[500,{error:'The server could not save that file'}]}later(()=>ghPut('files/'+a.id,b,'feedback attachment'));return a}
// GET /feedback/file/<id>: the bytes, and how to send them
async function file(u){const k=u.slice('/feedback/file/'.length);if(!fileOk(k))return null;let a=null;for(const t of threads){if(t.att&&t.att.id===k)a=t.att;for(const r of t.replies)if(r.att&&r.att.id===k)a=r.att}if(!a||a.gone)return null;
 let buf=null;try{buf=fs.readFileSync(path.join(DIR,k))}catch(e){}if(!buf&&GH){try{buf=await ghRaw('files/'+k)}catch(e){console.log('feedback store:',e.message)}if(buf)fs.writeFile(path.join(DIR,k),buf,()=>{})}if(!buf)return null;return{buf,type:a.img?a.type:'application/octet-stream',name:a.name,img:a.img}}
let threads=[];try{const a=JSON.parse(fs.readFileSync(FILE,'utf8'));if(Array.isArray(a))threads=a}catch(e){}
// the owner key: FEEDBACK_OWNER on a host that never gets the owner page (Render), otherwise the owner-<key>.html file next to the server
let owner=/^[A-Za-z0-9!*_.~-]{12,64}$/.test((process.env.FEEDBACK_OWNER||'').trim())?process.env.FEEDBACK_OWNER.trim():null;if(!owner)try{const f=fs.readdirSync(__dirname).find(f=>/^owner-[A-Za-z0-9!*_.~-]{12,64}\.html$/.test(f));if(f)owner=f.slice(6,-5)}catch(e){}
let pushT=null;const push=()=>{if(!GH||pushT)return;pushT=setTimeout(()=>{pushT=null;later(()=>ghPut('feedback.json',Buffer.from(JSON.stringify(threads)),'feedback board'))},2000)};
let saving=null;const save=()=>{push();if(saving)return;saving=setTimeout(()=>{saving=null;const t=FILE+'.tmp';fs.writeFile(t,JSON.stringify(threads),e=>{if(!e)fs.rename(t,FILE,()=>{})})},500)};
const hitsBy=new Map();setInterval(()=>hitsBy.clear(),600000).unref();
const id=()=>crypto.randomBytes(6).toString('hex');
const isOwner=m=>!!owner&&typeof m.owner==='string'&&m.owner.length===owner.length&&crypto.timingSafeEqual(Buffer.from(m.owner.padEnd(64).slice(0,64)),Buffer.from(owner.padEnd(64).slice(0,64)));
// returns [status, body]
function handle(method,u,raw,ip){const all=()=>[200,{threads,kept:GH?(loaded?'github':'loading'):'disk'}];if(method==='GET'&&u==='/feedback')return all();if(method!=='POST')return[404,{error:'Not found'}];if(!loaded)return[503,{error:'The board is still loading. Try again in a moment'}];
 let m;try{m=JSON.parse(raw)}catch(e){}if(!m||typeof m!=='object')return[400,{error:'Bad request'}];const own=isOwner(m);
 if(u==='/feedback/delete'){if(!own)return[403,{error:'Only the owner can delete'}];const t=threads.find(t=>t.id===m.id);if(t){if(m.reply){for(const r of t.replies)if(r.id===m.reply)drop(r.att);t.replies=t.replies.filter(r=>r.id!==m.reply)}else{dropThread(t);threads=threads.filter(q=>q!==t)}save()}return all()}
 if(!own){const n=(hitsBy.get(ip)||0)+1;hitsBy.set(ip,n);if(n>12)return[429,{error:'Too many posts. Try again in a few minutes'}]}
 const who=(clean(m.name,20)||'Player').replace(/owner/gi,'player');
 if(u==='/feedback/new'){const title=clean(m.title,80);if(!title)return[400,{error:'Write a title first'}];const att=takeFile(m.file);if(Array.isArray(att))return att;threads.unshift({id:id(),title,text:clean(m.text,600),name:who,owner:own,at:Date.now(),replies:[],...(att?{att}:{})});if(threads.length>MAX){for(const t of threads.slice(MAX))dropThread(t);threads.length=MAX}trimFiles();save();return all()}
 if(u==='/feedback/reply'){const t=threads.find(t=>t.id===m.id),text=clean(m.text,600);if(!t)return[404,{error:'That thread was deleted'}];if(!text&&!m.file)return[400,{error:'Write something first'}];if(t.replies.length>=REPLIES)return[400,{error:'This thread is full'}];const att=takeFile(m.file);if(Array.isArray(att))return att;t.replies.push({id:id(),name:who,text,owner:own,at:Date.now(),...(att?{att}:{})});trimFiles();save();return all()}
 return[404,{error:'Not found'}]}
// on start: load the board back from GitHub, and keep trying if GitHub can't be reached yet
if(GH){const load=async()=>{try{const r=await gh('GET',null);if(!r.ok)throw new Error(r.status==404||r.status==401||r.status==403?'cannot open the repo '+GH.repo+' (answer '+r.status+'): check FEEDBACK_GH_REPO and the token':'GitHub answered '+r.status);
  const b=await ghRaw('feedback.json');if(b){const a=JSON.parse(b.toString('utf8'));if(Array.isArray(a))threads=a}loaded=true;why='';console.log('feedback store: loaded '+threads.length+' threads from '+GH.repo)}catch(e){why=e.message;console.log('feedback store:',e.message,'- trying again in 30 s');setTimeout(load,30000).unref()}};load()}
module.exports={handle,file,state:()=>({kept:GH?(loaded?'github':'loading'):'disk',why})};
