// Keeps the months in this browser only. Only when Drive is connected (bottom of the page) is the sales data sent, to that Apps Script.
{
const KEY='otto-sales-report',subs=[];
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return {}}};
const snap=p=>{const d=read()[p];return {id:p.split('/')[1],exists:!!d,data:()=>d}};
const list=c=>({docs:Object.keys(read()).filter(k=>k.startsWith(c+'/')).map(snap)});
const write=o=>{localStorage.setItem(KEY,JSON.stringify(o));subs.forEach(f=>f())};
const db={
  collection:c=>({onSnapshot(f){const g=()=>f(list(c));subs.push(g);g()}}),
  doc:p=>({set:async d=>write({...read(),[p]:d}),onSnapshot(f){const g=()=>f(snap(p));subs.push(g);g()}})
};
const save=async({filename,data})=>{const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)};
// Drive: the Web app link is a secret of the person who fills Sales MIS. It is never in this repository.
const CK=KEY+'-drive',link=()=>{try{return localStorage.getItem(CK)||''}catch{return ''}};
const talk=async(u,body)=>{let r;try{r=await fetch(u,body?{method:'POST',body:JSON.stringify(body)}:{});r=await r.json()}catch{throw Error('Google did not answer. In Apps Script > Deploy, "Who has access" must be "Anyone".')}if(!r.ok)throw Error(r.error||'Google refused the file.');return r};
const b64=async f=>{const b=new Uint8Array(await f.arrayBuffer());let t='';for(let i=0;i<b.length;i+=32768)t+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(t)};
const mcp={on:()=>!!link(),listTools:async()=>({fileArgs:true}),callTool:async(s,n,i)=>talk(link(),{name:i.title,data:await b64(i.base64Content.$file.data)})};
addEventListener('hashchange',()=>{if(location.hash.startsWith('#k-'))location.reload()});
window.claude={use:async n=>n==='db'?db:n==='downloads'?{save}:n==='mcp'?mcp:null};

const $=i=>document.getElementById(i),say=t=>$('bm').textContent=t;
// Past months are in months.enc, locked with AES-256. The key is only in the shared link (after #), never in this repository.
(async()=>{
  const inLink=/^#k-([\w-]{43})$/.exec(location.hash)?.[1];let k=inLink;
  try{k??=localStorage.getItem(KEY+'-key')}catch{}
  if(!k)return;
  try{
    const un=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
    const r=await fetch('months.enc',{cache:'no-cache'});if(!r.ok)throw 0;const b=un((await r.text()).trim());
    const key=await crypto.subtle.importKey('raw',un(k),'AES-GCM',false,['decrypt']);
    const o=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},key,b.slice(12))));
    const mine=read();for(const m in o)if(mine[m]&&!mine[m].note&&o[m].note)mine[m].note=o[m].note; // months added here stay as they are
    write({...o,...mine});if(inLink)localStorage.setItem(KEY+'-key',k);
  }catch{say('Past months could not be opened. Check the link and refresh.')}
})();
$('bs').onclick=()=>save({filename:'Otto sales backup.json',data:new Blob([JSON.stringify(read())],{type:'application/json'})});
$('bl').onclick=()=>$('bf').click();
const cs=t=>$('cm').textContent=t,cr=()=>{$('cx').hidden=!link();if(link())cs('Drive is connected in this browser.')};cr();
$('cf').onsubmit=async e=>{e.preventDefault();const u=$('cu').value.trim();
  if(!/^https:\/\/script\.google\.com\/(a\/)?macros\/([\w.-]+\/)?s\/[\w-]+\/exec$/.test(u))return cs('This is not a Web app link. It starts with https://script.google.com/macros/ and ends with /exec');
  cs('Checking…');try{if(!(await talk(u)).ready)throw Error('This link is not our script.');localStorage.setItem(CK,u);$('cu').value='';cr()}catch(x){cs('Not connected. '+x.message)}};
$('cx').onclick=()=>{localStorage.removeItem(CK);cr();cs('Disconnected.')};
const num=x=>typeof x==='number'&&isFinite(x);
const good=(k,d)=>/^settings\/main$/.test(k)?num(d?.target):/^months\/\d{4}-(0[1-9]|1[0-2])$/.test(k)&&num(d?.amt)&&num(d?.qty)&&d.ym===k.slice(7);
$('bf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const o=JSON.parse(await f.text()),ks=Object.keys(o);if(!ks.length||!ks.every(k=>good(k,o[k])))throw 0;write({...read(),...o});say(ks.filter(k=>k.startsWith('months/')).length+' months loaded.')}
  catch{say('This is not a backup file of this page. Nothing changed.')}};
}
