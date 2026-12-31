// Keeps the months in this browser only. Nothing is sent anywhere.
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
window.claude={use:async n=>n==='db'?db:n==='downloads'?{save}:null};

const $=i=>document.getElementById(i),say=t=>$('bm').textContent=t;
$('bs').onclick=()=>save({filename:'Otto sales backup.json',data:new Blob([JSON.stringify(read())],{type:'application/json'})});
$('bl').onclick=()=>$('bf').click();
const num=x=>typeof x==='number'&&isFinite(x);
const good=(k,d)=>/^settings\/main$/.test(k)?num(d?.target):/^months\/\d{4}-(0[1-9]|1[0-2])$/.test(k)&&num(d?.amt)&&num(d?.qty)&&d.ym===k.slice(7);
$('bf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const o=JSON.parse(await f.text()),ks=Object.keys(o);if(!ks.length||!ks.every(k=>good(k,o[k])))throw 0;write({...read(),...o});say(ks.filter(k=>k.startsWith('months/')).length+' months loaded.')}
  catch{say('This is not a backup file of this page. Nothing changed.')}};
}
