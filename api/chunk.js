/* Turing chunk gate — Vercel serverless (test, এখনো চালু নয়)
   কাজ: login করা user-এর Firebase ID token যাচাই করে, per-user rate limit
   মেনে, Firestore থেকে একটা content doc/part এনে দেয়। Client সরাসরি
   Firestore পড়তে পারবে না — তবে সেটা সত্যি হতে Firestore rules-এ
   content read বন্ধ করতে হবে (admin/server ছাড়া)।
   Vercel Environment Variables লাগবে (কোডে/চ্যাটে key নয়):
   - FIREBASE_SERVICE_ACCOUNT : service account JSON পুরোটা
   - FIREBASE_API_KEY         : web apiKey (firebase-config.js-এরটা)
   - FIREBASE_PROJECT_ID      : turing-83b2b (না দিলে এটাই ধরা হবে) */
import crypto from 'crypto';
export const config={maxDuration:60}; /* z208: 10s default valid path কাটত */

function fetchT(url,opt,ms){const c=new AbortController();const t=setTimeout(()=>c.abort(),ms||8000);return fetch(url,{...(opt||{}),signal:c.signal}).finally(()=>clearTimeout(t));}
const PROJECT = process.env.FIREBASE_PROJECT_ID || 'turing-83b2b';
const FILES = ['questions_json','questions-py_json','questions-cm_json','mcqs_json','flashcards_json','syllabus-explorer_json'];
const ADMIN_EMAIL = 'cse.saha.pstu@gmail.com';
let hits = {}; // uid -> [timestamps] loop guard only
let qEvents = {}; // uid -> [{t,n}] delivered questions, best-effort + Firestore counter
let accessToken = '', accessExp = 0;
/* z252 quota cache (in-instance only, no visible change):
   - content doc/part cached 5 min + in-flight dedupe: cursor paging and
     repeat part loads no longer re-GET the whole part from Firestore.
     Content is the same doc for every user; per-user lock + counter
     checks below still run on EVERY request, cache never bypasses them.
   - accessControl (locked list) cached per uid 45s: a burst of parts
     costs 1 read instead of 1 per part. Admin lock/unlock takes effect
     within 45s on a warm instance.
   - deliveryCounter is deliberately NOT cached: it is read+written on
     every delivery so the 180/10min + 2000/day limits stay exact
     across instances (caching it could under-count and weaken them). */
const CONTENT_TTL=300000, ACCESS_TTL=45000, CACHE_MAX=300;
const contentCache=new Map(), contentInflight=new Map(), accessCache=new Map(), verifyCache=new Map(); /* z346 */
function cacheSet(map,key,val){
  if(map.size>=CACHE_MAX) map.delete(map.keys().next().value);
  map.set(key,val);
}
async function getContent(base,at,pathKey,url,now){
  const hit=contentCache.get(pathKey);
  if(hit&&now-hit.t<(hit.data===null?30000:CONTENT_TTL)) return hit.data;
  /* z367 SWR: 5-10min stale হলেও সঙ্গে সঙ্গে serve, refresh পেছনে।
     Lock check প্রতি request-এই হয়, cache lock bypass করে না। */
  if(hit&&hit.data!==null&&now-hit.t<600000){
    if(!contentInflight.has(pathKey)) getContentFresh(base,at,pathKey,url).catch(()=>{});
    return hit.data;
  }
  return getContentFresh(base,at,pathKey,url);
}
async function getContentFresh(base,at,pathKey,url){
  if(contentInflight.has(pathKey)) return contentInflight.get(pathKey);
  const p=(async()=>{
    const r=await fetchT(url,{headers:{Authorization:'Bearer '+at}},8000);
    if(r.status===404){cacheSet(contentCache,pathKey,{t:Date.now(),data:null});return null}
    if(!r.ok) throw Object.assign(new Error('Firestore '+r.status),{status:502});
    const doc=await r.json(); const data={};
    for(const k in (doc.fields||{})) data[k]=decode(doc.fields[k]);
    cacheSet(contentCache,pathKey,{t:Date.now(),data});
    return data;
  })();
  contentInflight.set(pathKey,p);
  try{return await p}finally{contentInflight.delete(pathKey)}
}
async function getLocked(base,at,uid,now){
  const hit=accessCache.get(uid);
  if(hit&&now-hit.t<ACCESS_TTL) return hit.locked;
  let locked=[];
  const ar=await fetchT(base+'accessControl/'+encodeURIComponent(uid),
    {headers:{Authorization:'Bearer '+at}},5000);
  if(ar.ok){
    const adoc=await ar.json();
    const l=decode((adoc.fields||{}).locked)||[];
    if(Array.isArray(l)) locked=l;
  }
  cacheSet(accessCache,uid,{t:now,locked});
  return locked;
}

function b64url(x){return Buffer.from(x).toString('base64url')}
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
    body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:head+'.'+body+'.'+sig})},5000);
  if(!r.ok) throw new Error('service token '+r.status);
  const j=await r.json(); accessToken=j.access_token; accessExp=Date.now()+(j.expires_in||3600)*1000;
  return accessToken;
}
/* z367: local JWT verify — identitytoolkit RTT (মাপা 0.3-0.8s+) বাদ।
   Google cert cache (max-age), RS256+iss+aud+exp+email_verified যাচাই।
   Cert আনা fail হলে আগের lookup পথে fallback। */
let certCache=null,certExp=0;
async function googleCerts(){
  if(certCache&&Date.now()<certExp) return certCache;
  const r=await fetchT('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com',{},2500);
  if(!r.ok) throw new Error('certs '+r.status);
  const cc=r.headers.get('cache-control')||'';
  const m=/max-age=(\d+)/.exec(cc);
  certCache=await r.json();
  certExp=Date.now()+Math.min(m?+m[1]*1000:3600000,21600000);
  return certCache;
}
async function verifyLocal(idToken){
  const parts=idToken.split('.');
  if(parts.length!==3) return null;
  const head=JSON.parse(Buffer.from(parts[0],'base64url').toString());
  const pl=JSON.parse(Buffer.from(parts[1],'base64url').toString());
  if(head.alg!=='RS256'||!head.kid) return null;
  if(pl.iss!=='https://securetoken.google.com/'+PROJECT) return null;
  if(pl.aud!==PROJECT||!pl.sub) return null;
  if(!pl.exp||pl.exp*1000<=Date.now()) return null;
  if(pl.email_verified!==true) return null;
  let certs=await googleCerts();
  let pem=certs[head.kid];
  if(!pem){certCache=null;certExp=0;certs=await googleCerts();pem=certs[head.kid];}
  if(!pem) return null;
  const ok=crypto.createVerify('RSA-SHA256').update(parts[0]+'.'+parts[1])
    .verify(pem,parts[2],'base64url');
  if(!ok) return null;
  return {uid:pl.sub,email:String(pl.email||'').toLowerCase()};
}
async function verifyUser(idToken){
  try{
    const local=await verifyLocal(idToken);
    if(local) return local;
    /* z367: valid token local-এই pass (RTT 0); local null হলে পুরনো
       lookup fallback — আচরণ আগের মতোই, শুধু valid পথ fast */
  }catch(e){ /* cert fetch fail -> lookup fallback */ }
  if(!process.env.FIREBASE_API_KEY) throw new Error('FIREBASE_API_KEY বসানো হয়নি');
  /* z346 speed: token verify cache সর্বোচ্চ 60s, শুধু positive result,
     key=token-এর sha256 (token নিজে store নয়), token exp পেরোলে নয়।
     Tradeoff: account disable/revoke সর্বোচ্চ 60s দেরিতে কার্যকর —
     access/locked cache 45s-এর মতোই সীমিত window। */
  const key=crypto.createHash('sha256').update(idToken).digest('hex');
  const hit=verifyCache.get(key);
  if(hit&&Date.now()-hit.t<60000)return hit.user;
  const r=await fetchT('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+process.env.FIREBASE_API_KEY,
    {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken})},4000);
  if(!r.ok) return null;
  const j=await r.json(); const u=(j.users||[])[0];
  if(!u||!u.emailVerified) return null;
  const user={uid:u.localId, email:String(u.email||'').toLowerCase()};
  let expOk=true;
  try{const pl=JSON.parse(Buffer.from(idToken.split('.')[1],'base64url').toString());
    expOk=!pl.exp||pl.exp*1000>Date.now()+60000;}catch(e){}
  if(expOk)cacheSet(verifyCache,key,{t:Date.now(),user});
  return user;
}
function decode(v){
  if(!v||typeof v!=='object') return null;
  if('stringValue' in v) return v.stringValue;
  if('integerValue' in v) return Number(v.integerValue);
  if('doubleValue' in v) return v.doubleValue;
  if('booleanValue' in v) return v.booleanValue;
  if('nullValue' in v) return null;
  if('arrayValue' in v) return (v.arrayValue.values||[]).map(decode);
  if('mapValue' in v){const o={};for(const k in (v.mapValue.fields||{}))o[k]=decode(v.mapValue.fields[k]);return o}
  return null;
}

function questionCount(data){
  if(!data||typeof data!=='object') return 0;
  for(const k of ['items','questions','cards']) if(Array.isArray(data[k])) return data[k].length;
  if(Array.isArray(data.sets)) return data.sets.reduce((a,x)=>a+((x&&x.questions&&x.questions.length)||0),0);
  if(typeof data.count==='number'&&data.items) return data.count;
  return 0;
}
function encode(v){ if(v===null||v===undefined)return{nullValue:null};
  if(typeof v==='string')return{stringValue:v}; if(typeof v==='boolean')return{booleanValue:v};
  if(typeof v==='number')return Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v};
  if(Array.isArray(v))return{arrayValue:{values:v.map(encode)}};
  const f={};for(const k in v)f[k]=encode(v[k]);return{mapValue:{fields:f}}; }
/* z209 question-count limit: 180 NEW delivered questions/10min,
   2000/Asia-Dhaka day, server-side, admin exempt. Meta (0 questions)
   never counts. Generic error only; limits never shown to users. */
async function recordQuestions(base,at,uid,n,now){
  const day=new Date(now+6*3600000).toISOString().slice(0,10);
  let c={};
  try{const r=await fetchT(base+'deliveryCounter/'+encodeURIComponent(uid),{headers:{Authorization:'Bearer '+at}},5000);
    if(r.ok){const d=await r.json();for(const k in (d.fields||{}))c[k]=decode(d.fields[k]);}}catch(e){}
  const dayCount=(c.day===day?Number(c.dayCount)||0:0);
  if(dayCount+n>2000) return false;
  const events=(Array.isArray(c.events)?c.events:[]).filter(e=>now-e.t<3600000);
  if(events.filter(e=>now-e.t<600000).reduce((a,e)=>a+e.n,0)+n>180) return false;
  events.push({t:now,n});
  const fields={events:encode(events),day:encode(day),dayCount:encode(dayCount+n),updatedAt:encode(now)};
  const mask=Object.keys(fields).map(k=>'updateMask.fieldPaths='+k).join('&');
  await fetchT(base+'deliveryCounter/'+encodeURIComponent(uid)+'?'+mask,
    {method:'PATCH',headers:{Authorization:'Bearer '+at,'Content-Type':'application/json'},body:JSON.stringify({fields})},5000).catch(()=>{});
  return true;
}

export default async function handler(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type,Authorization');
  if(req.method==='OPTIONS') return res.status(204).end();
  if(req.method!=='POST') return res.status(405).json({error:'POST only',gate:'z372'});
  try{
    const body=typeof req.body==='string'?JSON.parse(req.body||'{}'):(req.body||{});
    const tok=(req.headers.authorization||'').replace(/^Bearer\s+/i,'')||String(body.idToken||'');
    if(!tok) return res.status(401).json({error:'login token নেই'});
    const [user,at0]=await Promise.all([verifyUser(tok),serviceToken().catch(()=>null)]);
    if(!user) return res.status(401).json({error:'login যাচাই হয়নি'});
    const uid=user.uid;
    const now=Date.now();
    hits[uid]=(hits[uid]||[]).filter(t=>now-t<600000);
    if(hits[uid].length>=1500) /* z208: প্রতি part request গুনলে স্বাভাবিক first load-ই 180 পার হয়; ceiling শুধু loop আটকাতে, bot deactivation client/server pattern-এ */ return res.status(429).json({error:'এখন এই সেবা সাময়িকভাবে পাওয়া যাচ্ছে না। পরে আবার চেষ্টা করুন।'});
    hits[uid].push(now);
    const parts=String(body.path||'').split('/');
    // content|contentV2/{file} অথবা .../parts/{gid} ছাড়া কিছু নয়।
    // z127: recentExamGroups/{cat}-{bucket} + recentExamMeta/published-ও
    // এই gate দিয়ে যাবে (server-mediated delivery-র প্রথম ধাপ; client
    // switch + rules-এ direct read বন্ধ পরের ধাপ, env বসার পর)।
    const isRecent=(parts[0]==='recentExamGroups'&&parts.length===2&&
        /^(it|bank|psc|govt|auto|teacher)-[0-9]{1,2}$/.test(parts[1]))||
      (parts[0]==='recentExamMeta'&&parts.length===2&&parts[1]==='published');
    /* z271 gate-mandatory: payload key-ও gate দিয়ে, যাতে rules-এ
       content direct read বন্ধ হলেও login-এর পর site খোলে।
       শুধু extra.key ফেরত যায়, question counter-এ গোনা হয় না। */
    const isKey=(parts[0]==='content'&&parts.length===2&&parts[1]==='code-key_json');
    if(!isKey&&!isRecent&&(!['content','contentV2'].includes(parts[0])||!FILES.includes(parts[1])||
       !(parts.length===2||(parts.length===4&&parts[2]==='parts'&&/^[A-Za-z0-9_-]{1,80}$/.test(parts[3])))))
      return res.status(400).json({error:'ভুল path'});
    const at=at0||await serviceToken();
    const base='https://firestore.googleapis.com/v1/projects/'+PROJECT+'/databases/(default)/documents/';
    const url=base+parts.map(encodeURIComponent).join('/');
    // 🔐 level-2 lock: service account rules এড়িয়ে যায়, তাই gate
    // নিজেই lock যাচাই করে — lock করা chapter-এর part 403।
    // z252: locked list (cached 45s) is checked BEFORE the content GET
    // wherever the path alone decides it (recentExamGroups cat is in the
    // path); chapter lock needs data.chapter, so that check stays after
    // the (now cached) content read. Lock is enforced on every request.
    const needLock=((parts[0]==='contentV2'&&parts.length===4)||
        (parts[0]==='recentExamGroups'&&parts.length===2))&&user.email!==ADMIN_EMAIL;
    /* z346 speed: locked list আর content fetch parallel — delivery
       আগের মতোই lock check-এর পরেই, শুধু অপেক্ষা serial নয়। */
    const lockedP=needLock?getLocked(base,at,uid,now):Promise.resolve([]);
    const dataP=getContent(base,at,parts.join('/'),url,now);
    let locked=await lockedP;
    if(needLock&&parts[0]==='recentExamGroups'){
      const cat=parts[1].replace(/-[0-9]{1,2}$/,'');
      if(cat!=='it'&&(locked.includes('non-it')||locked.includes('non-it-'+cat)))
        return res.status(403).json({error:'এই section admin lock করে রেখেছেন'});
    }
    let data;
    try{ data=await dataP; }
    catch(e){ if(e.status===502) return res.status(502).json({error:e.message}); throw e; }
    if(data===null) return res.status(200).json({data:null});
    if(isKey){
      const k=data.extra&&data.extra.key;
      if(!k) return res.status(500).json({error:'key নেই'});
      return res.status(200).json({data:{extra:{key:k}},nextCursor:null});
    }
    if(needLock){
      if(data.chapter&&locked.includes(data.chapter))
        return res.status(403).json({error:'এই chapter admin lock করে রেখেছেন'});
      if(data.cat&&data.cat!=='it'&&
         (locked.includes('non-it')||locked.includes('non-it-'+data.cat)))
        return res.status(403).json({error:'এই section admin lock করে রেখেছেন'});
    }
    /* z209: small chunk on demand — cursor page max 50 questions */
    let out=data, nextCursor=null;
    const listKey=['items','questions','cards'].find(k=>Array.isArray(data[k]));
    if(listKey&&body.cursor!==undefined){
      const cur=Math.max(0,Number(body.cursor)||0);
      out={...data,[listKey]:data[listKey].slice(cur,cur+50)};
      nextCursor=cur+50<data[listKey].length?cur+50:null;
    }
    const nq=questionCount(out);
    if(nq>0&&user.email!==ADMIN_EMAIL){
      const ok=await recordQuestions(base,at,uid,nq,now);
      if(!ok) return res.status(429).json({error:'এখন এই সেবা সাময়িকভাবে পাওয়া যাচ্ছে না। পরে আবার চেষ্টা করুন।'});
    }
    return res.status(200).json({data:out,nextCursor});
  }catch(e){ return res.status(500).json({error:String(e.message||e)}) }
}
