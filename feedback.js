// Public feedback board for server.js. Threads are kept in memory and saved to feedback.json next to the server.
// The owner page is owner-<random>.html; the random part of its file name is what marks a reply as coming from the owner.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const FILE=process.env.FEEDBACK_FILE||path.join(__dirname,'feedback.json'),MAX=200,REPLIES=100;
const clean=(v,n)=>String(v==null?'':v).replace(/[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e]/g,'').trim().slice(0,n);
let threads=[];try{const a=JSON.parse(fs.readFileSync(FILE,'utf8'));if(Array.isArray(a))threads=a}catch(e){}
let owner=null;try{const f=fs.readdirSync(__dirname).find(f=>/^owner-[a-z0-9]{12,}\.html$/.test(f));if(f)owner=f.slice(6,-5)}catch(e){}
let saving=null;const save=()=>{if(saving)return;saving=setTimeout(()=>{saving=null;const t=FILE+'.tmp';fs.writeFile(t,JSON.stringify(threads),e=>{if(!e)fs.rename(t,FILE,()=>{})})},500)};
const hitsBy=new Map();setInterval(()=>hitsBy.clear(),600000).unref();
const id=()=>crypto.randomBytes(6).toString('hex');
const isOwner=m=>!!owner&&typeof m.owner==='string'&&m.owner.length===owner.length&&crypto.timingSafeEqual(Buffer.from(m.owner.padEnd(64).slice(0,64)),Buffer.from(owner.padEnd(64).slice(0,64)));
// returns [status, body]
function handle(method,u,raw,ip){const all=()=>[200,{threads}];if(method==='GET'&&u==='/feedback')return all();if(method!=='POST')return[404,{error:'Not found'}];
 let m;try{m=JSON.parse(raw)}catch(e){}if(!m||typeof m!=='object')return[400,{error:'Bad request'}];const own=isOwner(m);
 if(u==='/feedback/delete'){if(!own)return[403,{error:'Only the owner can delete'}];const t=threads.find(t=>t.id===m.id);if(t){if(m.reply)t.replies=t.replies.filter(r=>r.id!==m.reply);else threads=threads.filter(q=>q!==t);save()}return all()}
 if(!own){const n=(hitsBy.get(ip)||0)+1;hitsBy.set(ip,n);if(n>12)return[429,{error:'Too many posts. Try again in a few minutes'}]}
 const who=(clean(m.name,20)||'Player').replace(/owner/gi,'player');
 if(u==='/feedback/new'){const title=clean(m.title,80);if(!title)return[400,{error:'Write a title first'}];threads.unshift({id:id(),title,text:clean(m.text,600),name:who,owner:own,at:Date.now(),replies:[]});if(threads.length>MAX)threads.length=MAX;save();return all()}
 if(u==='/feedback/reply'){const t=threads.find(t=>t.id===m.id),text=clean(m.text,600);if(!t)return[404,{error:'That thread was deleted'}];if(!text)return[400,{error:'Write something first'}];if(t.replies.length>=REPLIES)return[400,{error:'This thread is full'}];t.replies.push({id:id(),name:who,text,owner:own,at:Date.now()});save();return all()}
 return[404,{error:'Not found'}]}
module.exports={handle};
