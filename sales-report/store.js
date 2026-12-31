// Report data for everyone with the link.
// APP is a small Cloudflare Worker. It gives only encrypted text, and takes data only with the owner's upload key.
// Agent, state, department and day details are locked with the upload key, so the team link cannot open them.
// The view key and the upload key are only in the shared links (after #), never in this repository.
{
const APP='https://otto-sales-report.candb-otms.workers.dev';
const KEY='otto-sales-report',subs=[];
const ls={get:k=>{try{return localStorage.getItem(KEY+k)||''}catch{return ''}},set:(k,v)=>{try{v?localStorage.setItem(KEY+k,v):localStorage.removeItem(KEY+k)}catch{}}};
const hash=/^#k-([\w-]{43})(?:\.([\w-]{43}))?$/.exec(location.hash);
if(hash){ls.set('-key',hash[1]);if(hash[2]){ls.set('-up',hash[2]);history.replaceState(null,'',location.pathname+location.search+'#k-'+hash[1])}}
const VIEW=hash?.[1]||ls.get('-key'),UP=ls.get('-up');
window.OWNER=!!UP;if(UP)document.querySelectorAll('.own').forEach(e=>e.hidden=false);
addEventListener('hashchange',()=>{if(location.hash.startsWith('#k-'))location.reload()});

let mem={};try{mem=JSON.parse(ls.get(''))||{}}catch{}
const write=o=>{mem=o;ls.set('',JSON.stringify(o));subs.forEach(f=>f())};
const snap=p=>{const d=mem[p];return {id:p.split('/')[1],exists:!!d,data:()=>d}};
const list=c=>({docs:Object.keys(mem).filter(k=>k.startsWith(c+'/')).map(snap)});
const sub=(f,g)=>{const h=()=>f(g());subs.push(h);h()};
const db={collection:c=>({onSnapshot:f=>sub(f,()=>list(c))}),doc:p=>({set:async d=>{ls.set('-dirty','1');write({...mem,[p]:d});push()},onSnapshot:f=>sub(f,()=>snap(p))})};
const save=async({filename,data})=>{const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)};

const $=i=>document.getElementById(i),say=t=>$('bm').textContent=t;
const un=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const b64=b=>{let t='';for(let i=0;i<b.length;i+=32768)t+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(t)};
const aes=own=>crypto.subtle.importKey('raw',un(own?UP:VIEW),'AES-GCM',false,['encrypt','decrypt']);
const open_=async (t,own)=>{const b=un(t.trim());return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},await aes(own),b.slice(12))))};
const only=(o,d)=>Object.fromEntries(Object.entries(o).filter(([k])=>k.startsWith('details/')===d));
const lock=async (o,own)=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await aes(own),new TextEncoder().encode(JSON.stringify(o))));const b=new Uint8Array(12+c.length);b.set(iv);b.set(c,12);return b64(b)};
const talk=async body=>{
  if(!APP)throw Error('Drive is not connected to this page yet.');
  let r;try{r=await fetch(APP,body?{method:'POST',body:JSON.stringify({key:UP,...body})}:{});r=await r.json()}catch{throw Error('The server did not answer. Check the internet and try again.')}
  if(!r.ok)throw Error(r.error||'The server refused the data.');return r};

// everyone: newest data. The owner's own unsent changes are never overwritten.
(async()=>{
  if(!VIEW)return;
  const take=o=>{write(ls.get('-dirty')?{...o,...mem}:{...mem,...o})};
  try{const r=await fetch('months.enc',{cache:'no-cache'});if(r.ok){const o=await open_(await r.text());write({...o,...mem})}}catch{$('empty').textContent='The report could not be opened. Check that the link is complete.'}
  if(UP)try{const r=await fetch('details.enc',{cache:'no-cache'});if(r.ok){const o=await open_(await r.text(),true);write({...o,...mem})}}catch{}
  if(APP)try{const r=await talk();if(r.enc)take(await open_(r.enc));if(UP&&r.own)take(await open_(r.own,true));if(ls.get('-dirty'))push()}catch{}
})();

// owner: send the locked report data so that everyone sees it
let timer=0;
function push(){if(!UP||!APP||!VIEW)return;clearTimeout(timer);timer=setTimeout(async()=>{const now=JSON.stringify(mem);try{await talk({enc:await lock(only(mem,false)),own:await lock(only(mem,true),true)});if(JSON.stringify(mem)===now)ls.set('-dirty','');say('Everyone can see the latest report now.')}catch(e){say('Saved here, but not sent to the others. '+e.message)}},800)}
const mcp={on:()=>!!UP,listTools:async()=>({fileArgs:true}),callTool:async(s,n,i)=>talk({name:i.title,data:b64(new Uint8Array(await i.base64Content.$file.data.arrayBuffer()))})};
window.claude={use:async n=>n==='db'?db:n==='downloads'?{save}:n==='mcp'?mcp:null};

$('bs').onclick=()=>save({filename:'Otto sales backup.json',data:new Blob([JSON.stringify(mem)],{type:'application/json'})});
$('bl').onclick=()=>$('bf').click();
const num=x=>typeof x==='number'&&isFinite(x);
const good=(k,d)=>/^details\/\d{4}-\d{2}$/.test(k)?Array.isArray(d?.agent)&&Array.isArray(d?.state)&&Array.isArray(d?.dept)&&Array.isArray(d?.day)&&Array.isArray(d?.rday)&&[d.agent,d.state,d.dept].every(l=>l.every(x=>[x.q,x.a,x.r,x.c,x.mp].every(num))):/^settings\/main$/.test(k)?num(d?.target):/^months\/\d{4}-(0[1-9]|1[0-2])$/.test(k)&&num(d?.amt)&&num(d?.qty)&&d.ym===k.slice(7);
$('bf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const o=JSON.parse(await f.text()),ks=Object.keys(o);if(!ks.length||!ks.every(k=>good(k,o[k])))throw 0;ls.set('-dirty','1');write({...mem,...o});push();say(ks.filter(k=>k.startsWith('months/')).length+' months loaded.')}
  catch{say('This is not a backup file of this page. Nothing changed.')}};
}
