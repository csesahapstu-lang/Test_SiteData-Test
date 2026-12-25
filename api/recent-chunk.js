/* Turing server gate v3 (test, Facebook-style small-chunk delivery)
   Env (Vercel project csesahapstu-lang-testsitedata-test, never chat):
   FIREBASE_SERVICE_ACCOUNT, FIREBASE_API_KEY, FIREBASE_PROJECT_ID=turing-83b2b
   POST {mode:"recent-page", cat, cursor, limit}  -> max 50 questions
   POST {path:"recentExamMeta/published"}         -> meta only
   Locked/disabled users get 403 before any question data is read out.
   Source fields are stripped recursively; never sent to a normal user. */
import crypto from 'crypto';
const PROJECT = process.env.FIREBASE_PROJECT_ID || 'turing-83b2b';
const ADMIN_EMAIL = 'cse.saha.pstu@gmail.com';
const CATS = ['it','bank','psc','govt','auto','teacher'];
let hits = {}, qHits = {}, accessToken = '', accessExp = 0, groupCache = {};
/* z252 quota cache (in-instance only, no visible change):
   - group load in-flight dedupe: concurrent cold requests for one cat
     share ONE meta+groups fetch instead of stampeding Firestore.
   - userFlags/accessControl cached per uid 45s, recentExamMeta 60s,
     all with in-flight dedupe: paging no longer re-reads state docs
     every page. Admin disable/lock takes effect within 45s warm.
   - deliveryCounter/examCounter/examPattern are deliberately NOT
     cached: read+written every time so 180/10min, 2000/day and the
     bot-pattern checks stay exact across instances. */
const STATE_TTL=45000, META_TTL=60000;
const stateCache=new Map(), stateInflight=new Map(), groupInflight={};
async function getDocCached(base,at,path,ttl,now){
  const hit=stateCache.get(path);
  if(hit&&now-hit.t<ttl) return hit.data;
  if(stateInflight.has(path)) return stateInflight.get(path);
  const p=getDoc(base,at,path).then(data=>{
    if(stateCache.size>=500) stateCache.delete(stateCache.keys().next().value);
    stateCache.set(path,{t:Date.now(),data}); return data;
  });
  stateInflight.set(path,p);
  try{return await p}finally{stateInflight.delete(path)}
}
const b64url = x => Buffer.from(x).toString('base64url');
async function serviceToken(){
  if(accessToken && Date.now() < accessExp - 60000) return accessToken;
  const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}');
  if(!sa.client_email || !sa.private_key) throw new Error('FIREBASE_SERVICE_ACCOUNT বসানো হয়নি');
  const now = Math.floor(Date.now()/1000);
  const head = b64url(JSON.stringify({alg:'RS256',typ:'JWT'}));
  const body = b64url(JSON.stringify({iss:sa.client_email,sub:sa.client_email,
    aud:'https://oauth2.googleapis.com/token',iat:now,exp:now+3600,
    scope:'https://www.googleapis.com/auth/datastore'}));
  const sig = crypto.createSign('RSA-SHA256').update(head+'.'+body).sign(sa.private_key,'base64url');
  const r = await fetch('https://oauth2.googleapis.com/token',{method:'POST',
    headers:{'Content-Type':'application/x-www-form-urlencoded'},
    body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion:head+'.'+body+'.'+sig})});
  if(!r.ok) throw new Error('service token '+r.status);
  const j = await r.json(); accessToken = j.access_token;
  accessExp = Date.now() + (j.expires_in||3600)*1000; return accessToken;
}
async function verifyUser(idToken){
  if(!process.env.FIREBASE_API_KEY) throw new Error('FIREBASE_API_KEY বসানো হয়নি');
  const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='
    + process.env.FIREBASE_API_KEY,{method:'POST',
    headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken})});
  if(!r.ok) return null;
  const u = ((await r.json()).users||[])[0];
  if(!u || !u.emailVerified) return null;
  return {uid:u.localId, email:String(u.email||'').toLowerCase()};
}
function decode(v){
  if(!v || typeof v !== 'object') return null;
  if('stringValue' in v) return v.stringValue;
  if('integerValue' in v) return Number(v.integerValue);
  if('doubleValue' in v) return v.doubleValue;
  if('booleanValue' in v) return v.booleanValue;
  if('nullValue' in v) return null;
  if('arrayValue' in v) return (v.arrayValue.values||[]).map(decode);
  if('mapValue' in v){const o={};for(const k in (v.mapValue.fields||{}))o[k]=decode(v.mapValue.fields[k]);return o}
  return null;
}
const STRIP = new Set(['source','sourceUrl','sourceImage','sourceUrl2','sourceImage2','note','submitKey']);
function strip(x){
  if(Array.isArray(x)) return x.map(strip);
  if(x && typeof x === 'object'){const o={};for(const k in x) if(!STRIP.has(k)) o[k]=strip(x[k]);return o}
  return x;
}
async function getDoc(base, at, path){
  const r = await fetch(base + path.split('/').map(encodeURIComponent).join('/'),
    {headers:{Authorization:'Bearer '+at}});
  if(r.status === 404) return null;
  if(!r.ok) throw new Error('Firestore '+r.status);
  const doc = await r.json(), data = {};
  for(const k in (doc.fields||{})) data[k] = decode(doc.fields[k]);
  return data;
}
function encode(v){
  if(v===null||v===undefined) return {nullValue:null};
  if(typeof v==='string') return {stringValue:v};
  if(typeof v==='boolean') return {booleanValue:v};
  if(typeof v==='number') return Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v};
  if(Array.isArray(v)) return {arrayValue:{values:v.map(encode)}};
  const f={}; for(const k in v) f[k]=encode(v[k]); return {mapValue:{fields:f}};
}
async function patchDoc(base, at, path, data){
  const mask=Object.keys(data).map(k=>'updateMask.fieldPaths='+encodeURIComponent(k)).join('&');
  const fields={}; for(const k in data) fields[k]=encode(data[k]);
  const r=await fetch(base+path.split('/').map(encodeURIComponent).join('/')+'?'+mask,
    {method:'PATCH',headers:{Authorization:'Bearer '+at,'Content-Type':'application/json'},
     body:JSON.stringify({fields})});
  if(!r.ok) throw new Error('Firestore write '+r.status);
}
/* z128 ordered rule: >180 delivered questions in rolling 10 min =>
   account temporarily deactivated (userFlags.disabled=true).
   Only newly delivered questions count; scroll/cache/answer views
   never reach the gate. Admin exempt. No auto-reopen: admin unblocks. */
const BLOCK_LIMIT=180, BLOCK_WINDOW=600000;
/* z132 daily cap (admin-only knowledge, never user-visible): max 2000
   NEW delivered questions/user/Asia-Dhaka day. Crossing stops further
   new downloads that day + admin alert; NO deactivation for cap alone.
   Cache re-scroll/answer tap never reach the gate. Admin exempt. */
const DAILY_CAP=2000;
export function dhakaDay(now){return new Date(now+6*3600000).toISOString().slice(0,10)}
/* z131 reading pattern (SUBRATA's logic): constant 160-180 new questions, more than 5 times in a row (6th window triggers)
   in EACH of 6 consecutive 10-min windows (~1h) = script, since a human
   cannot sustain 16/min constant and a fast human crosses 180 in some
   window (caught above). Lock 2h minimum, admin permission to reopen. */
export function readingPattern(events, now){
  const buckets=[0,0,0,0,0,0];
  for(const e of events){const b=Math.floor((now-e.t)/BLOCK_WINDOW);
    if(b>=0&&b<6)buckets[b]+=e.n}
  return buckets.every(v=>v>=160&&v<=180)?buckets:null;
}
/* z131 exam pattern: ALL together, never mark alone (real user may test
   an exam 3 times): 3 finishes/10min, same score 0 or max each time,
   abnormally fast (<=2.4s/question), near-constant duration. */
export function examPattern(finishes, now){
  const f=finishes.filter(x=>now-x.t<BLOCK_WINDOW).slice(-3);
  if(f.length<3)return null;
  const sameMark=f.every(x=>x.score===f[0].score&&(x.score===0||x.score===x.total));
  const fast=f.every(x=>x.total>0&&x.total<=50&&x.durationMs<=x.total*2400);
  const ds=f.map(x=>x.durationMs), lo=Math.min(...ds), hi=Math.max(...ds);
  const constant=lo>0&&hi<=lo*1.25;
  return (sameMark&&fast&&constant)?f:null;
}
async function lockAccount(base,at,uid,now,reason,detail){
  await patchDoc(base,at,'userFlags/'+uid,{disabled:true,
    downloadBlock:{reason,at:now,lockUntil:now+7200000,...detail},updatedAt:now});
  await patchDoc(base,at,'adminAlerts/block-'+uid+'-'+now,
    {type:'download-block',uid,reason,at:now,read:false,...detail});
}
async function recordDelivery(base, at, uid, n, now){
  const c=(await getDoc(base,at,'deliveryCounter/'+uid))||{};
  const day=dhakaDay(now);
  const dayCount=(c.day===day?Number(c.dayCount)||0:0);
  if(dayCount+n>DAILY_CAP){
    if(c.capAlertDay!==day){
      await patchDoc(base,at,'adminAlerts/daily-cap-'+uid+'-'+day,
        {type:'daily-cap',uid,day,count:dayCount,at:now,read:false});
      await patchDoc(base,at,'deliveryCounter/'+uid,{capAlertDay:day,updatedAt:now});
    }
    return -1; /* cap: page withheld, account NOT deactivated */
  }
  const events=(Array.isArray(c.events)?c.events:[]).filter(e=>now-e.t<BLOCK_WINDOW*6);
  events.push({t:now,n});
  const total=events.filter(e=>now-e.t<BLOCK_WINDOW).reduce((a,e)=>a+e.n,0);
  await patchDoc(base,at,'deliveryCounter/'+uid,{events,day,dayCount:dayCount+n,updatedAt:now});
  if(total>BLOCK_LIMIT){
    await lockAccount(base,at,uid,now,'10min-180plus',{count:total});
    return total;
  }
  const pat=readingPattern(events,now);
  if(pat){
    await lockAccount(base,at,uid,now,'pattern-160-179-1h',{count:pat.reduce((a,b)=>a+b,0)});
    return pat.reduce((a,b)=>a+b,0);
  }
  return 0;
}
export default async function handler(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type,Authorization');
  if(req.method === 'OPTIONS') return res.status(204).end();
  if(req.method !== 'POST') return res.status(405).json({error:'POST only'});
  try{
    const body = typeof req.body === 'string' ? JSON.parse(req.body||'{}') : (req.body||{});
    const tok = (req.headers.authorization||'').replace(/^Bearer\s+/i,'') || String(body.idToken||'');
    if(!tok) return res.status(401).json({error:'login token নেই'});
    const [user, atEarly] = await Promise.all([verifyUser(tok), serviceToken().catch(()=>null)]);
    if(!user) return res.status(401).json({error:'login যাচাই হয়নি'});
    const now = Date.now(), uid = user.uid, isAdmin = user.email === ADMIN_EMAIL;
    hits[uid] = (hits[uid]||[]).filter(t => now-t < 600000);
    if(!isAdmin && hits[uid].length >= 180)
      return res.status(429).json({error:'এখন এই সেবা সাময়িকভাবে পাওয়া যাচ্ছে না। পরে আবার চেষ্টা করুন।'});
    hits[uid].push(now);
    qHits[uid] = (qHits[uid]||[]).filter(e => now-e.t < 3600000);
    const qHour = qHits[uid].reduce((s,e)=>s+e.n,0);
    if(!isAdmin && qHour > 1000)
      return res.status(429).json({error:'এখন এই সেবা সাময়িকভাবে পাওয়া যাচ্ছে না। পরে আবার চেষ্টা করুন।'});
    const at = atEarly || await serviceToken();
    const base = 'https://firestore.googleapis.com/v1/projects/'+PROJECT+'/databases/(default)/documents/';
    if(body.mode==='admin-unblock'){
      if(!isAdmin) return res.status(403).json({error:'শুধু admin'});
      if(!body.uid) return res.status(400).json({error:'uid নেই'});
      await patchDoc(base,at,'userFlags/'+body.uid,{disabled:false,downloadBlock:null,updatedAt:now});
      await patchDoc(base,at,'deliveryCounter/'+body.uid,{events:[],dayCount:0,capAlertDay:null,updatedAt:now});
      await patchDoc(base,at,'examPattern/'+body.uid,{finishes:[],updatedAt:now});
      stateCache.delete('userFlags/'+body.uid); /* z252: unblock effective at once */
      return res.status(200).json({ok:true,uid:body.uid});
    }
    if(body.mode==='exam-start'){
      if(isAdmin) return res.status(200).json({ok:true,admin:true});
      const c=(await getDoc(base,at,'examCounter/'+uid))||{};
      const starts=(Array.isArray(c.starts)?c.starts:[]).filter(t=>now-t<600000);
      if(starts.length>=3){
        return res.status(429).json({error:'এখন এই সেবা সাময়িকভাবে পাওয়া যাচ্ছে না। পরে আবার চেষ্টা করুন।'});
      }
      starts.push(now);
      await patchDoc(base,at,'examCounter/'+uid,{starts,updatedAt:now});
      return res.status(200).json({ok:true});
    }
    if(body.mode==='exam-finish'){
      if(isAdmin) return res.status(200).json({ok:true,admin:true});
      const total=Math.max(0,Math.min(50,Number(body.total)||0));
      const score=Math.max(0,Math.min(total,Number(body.score)||0));
      const durationMs=Math.max(0,Number(body.durationMs)||0);
      if(!total||!durationMs) return res.status(400).json({error:'ভুল exam report'});
      const c=(await getDoc(base,at,'examPattern/'+uid))||{};
      const finishes=(Array.isArray(c.finishes)?c.finishes:[])
        .filter(x=>now-x.t<BLOCK_WINDOW);
      finishes.push({t:now,total,score,durationMs});
      await patchDoc(base,at,'examPattern/'+uid,{finishes,updatedAt:now});
      if(examPattern(finishes,now)){
        await lockAccount(base,at,uid,now,'exam-pattern-3x',{count:total*3});
        return res.status(403).json({blocked:true,error:'আপনার account সাময়িকভাবে বন্ধ আছে। Admin-এর সঙ্গে যোগাযোগ করুন।'});
      }
      return res.status(200).json({ok:true});
    }
    if(body.path === 'recentExamMeta/published'){
      const meta = await getDocCached(base, at, body.path, META_TTL, now);
      return res.status(200).json({data: strip(meta)});
    }
    if(body.mode !== 'recent-page' || !CATS.includes(body.cat))
      return res.status(400).json({error:'ভুল request'});
    if(!isAdmin){
      const [flags, ac] = await Promise.all([getDocCached(base, at, 'userFlags/'+uid, STATE_TTL, now), getDocCached(base, at, 'accessControl/'+uid, STATE_TTL, now)]);
      if(flags && flags.disabled) return res.status(403).json({error:'আপনার account সাময়িকভাবে বন্ধ আছে। Admin-এর সঙ্গে যোগাযোগ করুন।',blocked:true});
      const locked = (ac && Array.isArray(ac.locked)) ? ac.locked : [];
      if(body.cat !== 'it' && (locked.includes('non-it') || locked.includes('non-it-'+body.cat)))
        return res.status(403).json({error:'এই section admin lock করে রেখেছেন'});
    }
    const limit = Math.max(1, Math.min(50, Number(body.limit)||50));
    const cursor = Math.max(0, Number(body.cursor)||0);
    /* Group docs are cached in-instance 5 min so paging does not re-read
       Firestore per page; client only ever receives `limit` questions. */
    const ck = body.cat;
    if(!groupCache[ck] || now - groupCache[ck].t > 300000){
      /* z252: one shared cold load per cat; waiters reuse its result */
      if(!groupInflight[ck]){
        groupInflight[ck]=(async()=>{
          const meta = await getDocCached(base, at, 'recentExamMeta/published', META_TTL, Date.now());
          const groups = ((meta && meta.groups)||[]).filter(g => String(g.id||g).startsWith(body.cat+'-'));
          const docs = await Promise.all(groups.map(g=>{
            const gid = typeof g === 'string' ? g : g.id;
            return getDoc(base, at, 'recentExamGroups/'+gid);
          }));
          let sets = [];
          for(const doc of docs) if(doc && Array.isArray(doc.sets)) sets = sets.concat(doc.sets);
          const flat = [];
          for(const s of strip(sets)) for(const q of (s.questions||[])) flat.push({...q, exam:s.exam, category:s.category});
          groupCache[ck] = {t:Date.now(), sets: strip(sets), flat};
        })().finally(()=>{delete groupInflight[ck]});
      }
      await groupInflight[ck];
    }
    const all = groupCache[ck].flat || [];
    const page = all.slice(cursor, cursor+limit);
    qHits[uid].push({t:now, n:page.length});
    let blockedCount=0;
    if(!isAdmin && page.length) blockedCount=await recordDelivery(base,at,uid,page.length,now);
    if(blockedCount===-1) return res.status(429).json({error:'এখন এই সেবা সাময়িকভাবে পাওয়া যাচ্ছে না। পরে আবার চেষ্টা করুন।'});
    if(blockedCount) return res.status(403).json({blocked:true,error:'আপনার account সাময়িকভাবে বন্ধ আছে। Admin-এর সঙ্গে যোগাযোগ করুন।'});
    return res.status(200).json({questions:page, total:all.length,
      nextCursor: cursor+page.length < all.length ? cursor+page.length : null});
  }catch(e){ return res.status(500).json({error:String(e.message||e)}) }
}
