/* Turing error tracking — Vercel serverless (test z268, 2026-12-25)
   Site-এ JS error হলে Admin Panel-এ জমা হয়: module/page, message,
   সময়, version, কতবার। User কিছু দেখে না, Gmail/uid জমা হয় না
   (uid-এর hash-এর ছোট অংশ শুধু, পরিচয় বের করা যায় না)।
   Quota: শুধু error হলেই — একই error একই doc-এ dedupe (count বাড়ে),
   client throttle: একই error ১০ মিনিটে ১ বার, session-এ সর্বোচ্চ ৫,
   দিনে device প্রতি সর্বোচ্চ ২০। Data OFF হলে client পাঠায়ই না।
   Retention: সাধারণ error ৭ দিন (lastSeen থেকে); admin তালিকা খুললে
   মেয়াদোত্তীর্ণ সর্বোচ্চ ২০টা মুছে যায়। Critical error (fatal message
   pattern অথবা count >= ১০) কখনো auto-delete হয় না, একটা করে বা
   সব একসঙ্গে — কোনোভাবেই মোছা যায় না। সব মোছা (critical ছাড়া)
   admin-এর login password reauth-এর পর client থেকে আসে।
   তালিকায় ১০০-এর limit নেই (server safety ২০০০, নতুন আগে);
   ১০০-এর বেশি (overflow) client device-এ একটাই CSV file-এ জমে,
   download-এ ১৫ দিনের log, auto-download optional।
   Storage: errorLogs/{fingerprint} — শুধু service account ছোঁয়,
   Firestore Rules বদল লাগে না।
   Env: FIREBASE_SERVICE_ACCOUNT, FIREBASE_API_KEY (omega-তেই আছে)। */
import crypto from 'crypto';
export const config = { maxDuration: 60 };

const PROJECT = process.env.FIREBASE_PROJECT_ID || 'turing-83b2b';
const ADMIN_EMAIL = 'cse.saha.pstu@gmail.com';
const API_VER = 'error-log-z312';
const KEEP_MS = 7 * 86400000;
const CRITICAL_COUNT = 10;
const CRITICAL_RE = /SyntaxError|ReferenceError|ChunkLoadError|Loading chunk|Failed to fetch|NetworkError|permission-denied|resource-exhausted|quota|Cannot read propert|is not a function|is not defined|Unexpected token|auth\//i;
function isCritical(d){
  if(!d) return false;
  if(d.critical) return true;
  if((d.count||0) >= CRITICAL_COUNT) return true;
  return CRITICAL_RE.test(String(d.message||''));
}
let accessToken = '', accessExp = 0;

function b64url(x){return Buffer.from(x).toString('base64url')}
async function fetchT(url,opts,stage){
  const ctl=new AbortController();
  const t=setTimeout(()=>ctl.abort(),8000);
  try{ return await fetch(url,{...(opts||{}),signal:ctl.signal}); }
  catch(e){ const er=new Error(stage+' ধাপে সাড়া নেই (timeout/network)'); er.stage=stage; throw er; }
  finally{ clearTimeout(t); }
}
async function serviceToken(){
  if(accessToken && Date.now()<accessExp-60000) return accessToken;
  const sa=JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT||'{}');
  if(!sa.client_email||!sa.private_key) throw new Error('FIREBASE_SERVICE_ACCOUNT বসানো হয়নি');
  const now=Math.floor(Date.now()/1000);
  const head=b64url(JSON.stringify({alg:'RS256',typ:'JWT'}));
  const body=b64url(JSON.stringify({iss:sa.client_email,sub:sa.client_email,
    aud:'https://oauth2.googleapis.com/token',iat:now,exp:now+3600,
    scope:'https://www.googleapis.com/auth/datastore'}));
  const sig=crypto.createSign('RSA-SHA256').update(head+'.'+body).sign(sa.private_key,'base64url');
  const r=await fetchT('https://oauth2.googleapis.com/token',{method:'POST',
    headers:{'Content-Type':'application/x-www-form-urlencoded'},
    body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:head+'.'+body+'.'+sig})},'service-token');
  if(!r.ok){ const e=new Error('service-token ধাপে ব্যর্থ (Google '+r.status+')'); e.stage='service-token'; throw e; }
  const j=await r.json(); accessToken=j.access_token; accessExp=Date.now()+(j.expires_in||3600)*1000;
  return accessToken;
}
async function verifyUser(idToken){
  if(!process.env.FIREBASE_API_KEY) throw new Error('FIREBASE_API_KEY বসানো হয়নি');
  const r=await fetchT('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+process.env.FIREBASE_API_KEY,
    {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken})},'verify');
  if(!r.ok) return null;
  const j=await r.json(); const u=(j.users||[])[0];
  if(!u||!u.emailVerified) return null;
  return {uid:u.localId, admin:String(u.email||'').toLowerCase()===ADMIN_EMAIL};
}
function fsBase(){return 'https://firestore.googleapis.com/v1/projects/'+PROJECT+'/databases/(default)/documents/'}
function clean(s,max){
  return String(s||'').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,'[mail]')
    .replace(/\s+/g,' ').trim().slice(0,max);
}
function fingerprint(mod,msg,ver){
  return crypto.createHash('sha256').update(mod+'|'+msg+'|'+ver).digest('hex').slice(0,32);
}
function toFields(o){
  const f={};
  for(const k in o){
    if(o[k]==null) continue;
    f[k]=typeof o[k]==='number'?{integerValue:String(Math.round(o[k]))}:{stringValue:String(o[k])};
  }
  return f;
}
function fromFields(fields){
  const o={};
  for(const k in (fields||{})){
    const v=fields[k];
    o[k]=('stringValue' in v)?v.stringValue:('integerValue' in v)?Number(v.integerValue):null;
  }
  return o;
}
async function report(at,user,body){
  const mod=clean(body.module,80)||'অজানা';
  const msg=clean(body.message,300);
  if(!msg) return {ok:false,error:'message নেই'};
  const ver=clean(body.version,30);
  const page=clean(body.page,120);
  const kind=clean(body.kind,30)||'error';
  const id=fingerprint(mod,msg,ver);
  const now=Date.now();
  const url=fsBase()+'errorLogs/'+id;
  const r=await fetchT(url,{headers:{Authorization:'Bearer '+at}},'firestore-read');
  let prev={};
  if(r.ok) prev=fromFields((await r.json()).fields);
  else if(r.status!==404) throw new Error('firestore-read ব্যর্থ (Firestore '+r.status+')');
  /* server-side throttle: একই error ৫ মিনিটের মধ্যে আবার এলে write নয় */
  if(prev.lastSeen && now-prev.lastSeen<5*60000) return {ok:true,deduped:true};
  const crit = isCritical({message:msg,count:(prev.count||0)+1,critical:prev.critical});
  const doc={
    module:mod,message:msg,version:ver,page:page,kind:kind,
    count:(prev.count||0)+1,critical:crit?1:0,
    firstSeen:prev.firstSeen||now,lastSeen:now,expireAt:crit?0:now+KEEP_MS,
    uidHash:crypto.createHash('sha256').update(String(user.uid)).digest('hex').slice(0,10),
  };
  const w=await fetchT(url,{method:'PATCH',
    headers:{Authorization:'Bearer '+at,'Content-Type':'application/json'},
    body:JSON.stringify({fields:toFields(doc)})},'firestore-write');
  if(!w.ok) throw new Error('firestore-write ব্যর্থ (Firestore '+w.status+')');
  return {ok:true,count:doc.count};
}
async function list(at){
  const r=await fetchT(fsBase()+':runQuery',{method:'POST',
    headers:{Authorization:'Bearer '+at,'Content-Type':'application/json'},
    body:JSON.stringify({structuredQuery:{
      from:[{collectionId:'errorLogs'}],
      orderBy:[{field:{fieldPath:'lastSeen'},direction:'DESCENDING'}],
      limit:2000}})},'firestore-query');
  if(!r.ok) throw new Error('firestore-query ব্যর্থ (Firestore '+r.status+')');
  const rows=await r.json(),now=Date.now(),items=[];let pruned=0;
  for(const row of rows){
    if(!row.document) continue;
    const d=fromFields(row.document.fields);
    d.id=String(row.document.name||'').split('/').pop();
    d.critical = isCritical(d) ? 1 : 0;
    if(!d.critical && ((d.lastSeen && d.lastSeen<now-KEEP_MS) || (d.expireAt && d.expireAt<now)) && pruned<20){
      pruned++;
      fetchT(fsBase()+'errorLogs/'+d.id,{method:'DELETE',
        headers:{Authorization:'Bearer '+at}},'firestore-prune').catch(()=>{});
      continue;
    }
    items.push(d);
  }
  return {ok:true,items:items,pruned:pruned};
}
async function clear(at,body){
  const id=clean(body.id,40);
  if(!/^[a-f0-9]{32}$/.test(id)) return {ok:false,error:'id ঠিক নয়'};
  const g=await fetchT(fsBase()+'errorLogs/'+id,{headers:{Authorization:'Bearer '+at}},'firestore-read');
  if(g.ok && isCritical(fromFields((await g.json()).fields)))
    return {ok:false,error:'🔴 Critical error মোছা যাবে না'};
  const r=await fetchT(fsBase()+'errorLogs/'+id,{method:'DELETE',
    headers:{Authorization:'Bearer '+at}},'firestore-delete');
  if(!r.ok) throw new Error('firestore-delete ব্যর্থ (Firestore '+r.status+')');
  return {ok:true};
}
async function clearAll(at){
  let deleted=0, keptCritical=0;
  for(let round=0; round<4; round++){
    const r=await fetchT(fsBase()+':runQuery',{method:'POST',
      headers:{Authorization:'Bearer '+at,'Content-Type':'application/json'},
      body:JSON.stringify({structuredQuery:{from:[{collectionId:'errorLogs'}],limit:500}})},
      'firestore-query');
    if(!r.ok) throw new Error('firestore-query ব্যর্থ (Firestore '+r.status+')');
    const rows=await r.json(), writes=[];
    for(const row of rows){
      if(!row.document) continue;
      const d=fromFields(row.document.fields);
      if(isCritical(d)){ keptCritical++; continue; }
      writes.push({delete:row.document.name});
    }
    if(!writes.length) break;
    const base=fsBase().replace(/documents\/$/,'documents');
    const c=await fetchT(base+':commit',{method:'POST',
      headers:{Authorization:'Bearer '+at,'Content-Type':'application/json'},
      body:JSON.stringify({writes:writes})},'firestore-commit');
    if(!c.ok) throw new Error('firestore-commit ব্যর্থ (Firestore '+c.status+')');
    deleted+=writes.length;
    if(rows.length<500) break;
  }
  return {ok:true,deleted:deleted,keptCritical:keptCritical};
}
export default async function handler(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type');
  if(req.method==='OPTIONS'){res.status(204).end();return}
  if(req.method!=='POST'){res.status(405).json({ok:false,api:API_VER,error:'POST লাগবে'});return}
  try{
    let body=req.body;
    if(typeof body==='string'){try{body=JSON.parse(body)}catch(e){body={}}}
    body=body||{};
    const [user,at]=await Promise.all([verifyUser(body.idToken||''),serviceToken()]);
    if(!user){res.status(403).json({ok:false,api:API_VER,error:'login যাচাই হয়নি'});return}
    let out;
    if(body.action==='report') out=await report(at,user,body);
    else if(body.action==='list'||body.action==='clear'||body.action==='clearAll'){
      if(!user.admin){res.status(403).json({ok:false,api:API_VER,error:'শুধু admin'});return}
      out=body.action==='list'?await list(at)
        :body.action==='clear'?await clear(at,body):await clearAll(at);
    }else{res.status(400).json({ok:false,api:API_VER,error:'action জানা নেই'});return}
    res.status(200).json(Object.assign({api:API_VER},out));
  }catch(e){
    res.status(500).json({ok:false,api:API_VER,error:String(e&&e.message||e).slice(0,160),stage:e&&e.stage});
  }
}
export const __test={clean,fingerprint,isCritical,KEEP_MS,CRITICAL_COUNT};
