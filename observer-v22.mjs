// No identifier is sent with behavioral events.
const BASE='https://heirloom-observer.urnanabhaya.workers.dev/v2';
const ACTIONS=['verify','alter','remove','restore','download_current','download_original'];
export function attribution(search){const p=new URLSearchParams(search);const sources=['qr','link','nfc','email'];const s=p.getAll('source'),b=p.getAll('batch');const source=s.length===1&&sources.includes(s[0])?s[0]:'unknown';const batch=source!=='unknown'&&b.length===1&&/^B[0-9]{2}$/.test(b[0])?b[0]:'none';return {source,batch}}
export function cardAttribution(search){const a=attribution(search),p=new URLSearchParams(search),c=p.getAll("card");const card=(a.source==="qr"||a.source==="nfc")&&a.batch==="B02"&&c.length===1&&["HC-B02-01","HC-B02-02"].includes(c[0])?c[0]:null;return {...a,card}}
export function makeObserver(ctx=globalThis){
 const page=()=>ctx.location.origin==='https://urnanabhaya-alt.github.io'&&ctx.location.pathname==='/heirloom-continuity-demo/';
 let paused=false,seq=0;
 const allowed=()=>page()&&!paused&&!ctx.navigator.globalPrivacyControl&&ctx.navigator.doNotTrack!=='1'&&ctx.doNotTrack!=='1';
 async function send(path,body,attributed=false){
  try{const r=await ctx.fetch((attributed==='card'?BASE.replace(/\/v2$/,'/v22'):attributed?BASE.replace(/\/v2$/,'/v21'):BASE)+path,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error',keepalive:true,...(body===undefined?{}:{headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify(body)})});return r.status===204?'accepted':'unconfirmed'}catch{return 'unconfirmed'}
 }
 async function once(path,key,attributed=false){
  if(!allowed()||ctx.document.visibilityState!=='visible')return 'disabled';
  try{if(ctx.sessionStorage.getItem(key))return 'already-attempted';ctx.sessionStorage.setItem(key,'1')}catch{return 'storage-unavailable'}
  return send(path,undefined,attributed);
 }
 return {
  allowed,
  pause(value){paused=Boolean(value);if(paused)seq=0;try{ctx.sessionStorage.setItem('heirloom-observer-v2-paused',paused?'1':'0')}catch{}},
  init(){try{paused=ctx.sessionStorage.getItem('heirloom-observer-v2-paused')==='1'}catch{}},
  visit(){const a=cardAttribution(ctx.location.search||'');return once('/visit?source='+a.source+'&batch='+a.batch+(a.card?'&card='+a.card:''),'heirloom-observer-v1-attempted',a.card?'card':true)},
  action(name){if(!allowed()||!ACTIONS.includes(name))return Promise.resolve('disabled');return once('/event/'+name,'heirloom-observer-v2-'+name)},
  result(name,matches,total,extras){
   if(!allowed())return Promise.resolve('disabled');
   if(name==='automatic')return Promise.resolve('incomplete');
   const expected=[['verify',3],['alter',2],['remove',1],['restore',3]];
   if(total===3&&extras===0&&name===expected[seq]?.[0]&&matches===expected[seq]?.[1])seq++;
   else seq=name==='verify'&&matches===3&&total===3&&extras===0?1:0;
   if(seq===4){seq=0;return once('/event/sequence_completed','heirloom-observer-v2-sequence_completed')}
   return Promise.resolve('incomplete');
  },
  feedback(data){if(!page()||data.consent!==true)return Promise.resolve('disabled');return send('/feedback',data)}
 };
}
export function installObserver(ctx=globalThis){
 const o=makeObserver(ctx),doc=ctx.document;o.init();
 const toggle=doc.getElementById('observer-optout');toggle.checked=o.allowed();
 toggle.addEventListener('change',()=>{o.pause(!toggle.checked);toggle.checked=o.allowed()});
 const start=()=>{if(doc.visibilityState==='visible'){doc.removeEventListener('visibilitychange',start);void o.visit()}};
 doc.addEventListener('visibilitychange',start);start();
 const map={verify:'verify',alter:'alter',remove:'remove',restore:'restore',download:'download_current',downloadClean:'download_original'};
 for(const [id,name] of Object.entries(map))doc.getElementById(id).addEventListener('click',()=>void o.action(name));
 ctx.addEventListener('heirloom-verify-result',e=>{const d=e.detail;void o.result(d.action,d.matches,d.total,d.extras)});
 const form=doc.getElementById('observer-feedback'), status=doc.getElementById('feedback-status'),button=doc.getElementById('feedback-submit');
 let attempted=false;
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(attempted||!form.reportValidity())return;
  const rating=Number(doc.getElementById('feedback-rating').value),observerCode=doc.getElementById('feedback-code').value.trim(),comment=doc.getElementById('feedback-comment').value.trim(),consent=doc.getElementById('feedback-consent').checked;
  if(!Number.isInteger(rating)||rating<1||rating>5||!/^[A-Za-z0-9_-]{0,24}$/.test(observerCode)||comment.length>500||!consent){status.textContent='Please check the rating, optional code and consent.';return}
  attempted=true;button.disabled=true;status.textContent='Sending feedback...';
  const r=await o.feedback({rating,observerCode,comment,consent});
  status.textContent=r==='accepted'?'Thank you. Your feedback was accepted.':'Delivery could not be confirmed. No automatic retry was made.';
  if(r==='accepted')form.reset();
 });
}
