// Public feedback board for server.js. Threads are kept in memory and saved to feedback.json next to the server.
// The owner page is owner-<random>.html; the random part of its file name is what marks a reply as coming from the owner.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const FILE=process.env.FEEDBACK_FILE||path.join(__dirname,'feedback.json'),MAX=200,REPLIES=100;
const clean=(v,n)=>String(v==null?'':v).replace(/[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e]/g,'').trim().slice(0,n);
// attachments: one file per post or reply, kept in feedback-files next to feedback.json. Pictures show in the post, anything else is a download.
const DIR=path.join(path.dirname(FILE),'feedback-files'),FMAX=1572864,FTOTAL=83886080;try{fs.mkdirSync(DIR,{recursive:true})}catch(e){}
const BAD=/\.(exe|com|bat|cmd|msi|msix|scr|pif|cpl|dll|sys|lnk|hta|js|jse|mjs|vbs|vbe|wsf|wsh|ps1|psm1|jar|apk|appx|reg|html?|xhtml|svg|svgz|xml|php|sh|py|dmg|pkg|deb|rpm|iso|img|vhdx?)$/i;
const sniff=b=>b.length>11&&b[0]==0x89&&b[1]==0x50&&b[2]==0x4e&&b[3]==0x47?'image/png':b[0]==0xff&&b[1]==0xd8&&b[2]==0xff?'image/jpeg':b.slice(0,4).toString('latin1')=='GIF8'?'image/gif':b.slice(0,4).toString('latin1')=='RIFF'&&b.slice(8,12).toString('latin1')=='WEBP'?'image/webp':'';
const fileOk=f=>typeof f==='string'&&/^[a-f0-9]{12}$/.test(f);
const drop=a=>{if(a&&fileOk(a.id))fs.unlink(path.join(DIR,a.id),()=>{})};
const dropThread=t=>{drop(t.att);for(const r of t.replies||[])drop(r.att)};
// oldest files go first once the folder is over its limit
const trimFiles=()=>{const all=[];for(const t of threads){if(t.att)all.push(t.att);for(const r of t.replies)if(r.att)all.push(r.att)}all.sort((a,b)=>b.at-a.at);let n=0;for(const a of all){n+=a.size;if(n>FTOTAL&&!a.gone){a.gone=true;drop(a)}}};
// returns [status,{error}] or the attachment's details after saving it
function takeFile(f){if(f==null)return null;if(typeof f!=='object'||typeof f.data!=='string')return[400,{error:'That file could not be read'}];
 const name=(clean(f.name,80).replace(/[\\/:*?"<>|]/g,'_')||'file').replace(/^\.+/,'');if(BAD.test(name))return[400,{error:'That kind of file is not allowed. Pictures, videos, text and zip files are fine'}];
 let b;try{b=Buffer.from(f.data.replace(/^data:[^,]*,/,''),'base64')}catch(e){}if(!b||!b.length)return[400,{error:'That file is empty'}];if(b.length>FMAX)return[400,{error:'Files can be up to 1.5 MB'}];
 const img=sniff(b),a={id:id(),name,size:b.length,img:!!img,type:img||'application/octet-stream',at:Date.now()};try{fs.writeFileSync(path.join(DIR,a.id),b)}catch(e){return[500,{error:'The server could not save that file'}]}return a}
// GET /feedback/file/<id>: the bytes, and how to send them
function file(u){const k=u.slice('/feedback/file/'.length);if(!fileOk(k))return null;let a=null;for(const t of threads){if(t.att&&t.att.id===k)a=t.att;for(const r of t.replies)if(r.att&&r.att.id===k)a=r.att}if(!a||a.gone)return null;
 let buf;try{buf=fs.readFileSync(path.join(DIR,k))}catch(e){return null}return{buf,type:a.img?a.type:'application/octet-stream',name:a.name,img:a.img}}
let threads=[];try{const a=JSON.parse(fs.readFileSync(FILE,'utf8'));if(Array.isArray(a))threads=a}catch(e){}
let owner=null;try{const f=fs.readdirSync(__dirname).find(f=>/^owner-[a-z0-9]{12,}\.html$/.test(f));if(f)owner=f.slice(6,-5)}catch(e){}
let saving=null;const save=()=>{if(saving)return;saving=setTimeout(()=>{saving=null;const t=FILE+'.tmp';fs.writeFile(t,JSON.stringify(threads),e=>{if(!e)fs.rename(t,FILE,()=>{})})},500)};
const hitsBy=new Map();setInterval(()=>hitsBy.clear(),600000).unref();
const id=()=>crypto.randomBytes(6).toString('hex');
const isOwner=m=>!!owner&&typeof m.owner==='string'&&m.owner.length===owner.length&&crypto.timingSafeEqual(Buffer.from(m.owner.padEnd(64).slice(0,64)),Buffer.from(owner.padEnd(64).slice(0,64)));
// returns [status, body]
function handle(method,u,raw,ip){const all=()=>[200,{threads}];if(method==='GET'&&u==='/feedback')return all();if(method!=='POST')return[404,{error:'Not found'}];
 let m;try{m=JSON.parse(raw)}catch(e){}if(!m||typeof m!=='object')return[400,{error:'Bad request'}];const own=isOwner(m);
 if(u==='/feedback/delete'){if(!own)return[403,{error:'Only the owner can delete'}];const t=threads.find(t=>t.id===m.id);if(t){if(m.reply){for(const r of t.replies)if(r.id===m.reply)drop(r.att);t.replies=t.replies.filter(r=>r.id!==m.reply)}else{dropThread(t);threads=threads.filter(q=>q!==t)}save()}return all()}
 if(!own){const n=(hitsBy.get(ip)||0)+1;hitsBy.set(ip,n);if(n>12)return[429,{error:'Too many posts. Try again in a few minutes'}]}
 const who=(clean(m.name,20)||'Player').replace(/owner/gi,'player');
 if(u==='/feedback/new'){const title=clean(m.title,80);if(!title)return[400,{error:'Write a title first'}];const att=takeFile(m.file);if(Array.isArray(att))return att;threads.unshift({id:id(),title,text:clean(m.text,600),name:who,owner:own,at:Date.now(),replies:[],...(att?{att}:{})});if(threads.length>MAX){for(const t of threads.slice(MAX))dropThread(t);threads.length=MAX}trimFiles();save();return all()}
 if(u==='/feedback/reply'){const t=threads.find(t=>t.id===m.id),text=clean(m.text,600);if(!t)return[404,{error:'That thread was deleted'}];if(!text&&!m.file)return[400,{error:'Write something first'}];if(t.replies.length>=REPLIES)return[400,{error:'This thread is full'}];const att=takeFile(m.file);if(Array.isArray(att))return att;t.replies.push({id:id(),name:who,text,owner:own,at:Date.now(),...(att?{att}:{})});trimFiles();save();return all()}
 return[404,{error:'Not found'}]}
module.exports={handle,file};
