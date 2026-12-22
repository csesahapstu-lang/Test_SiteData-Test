/* Turing delete PIN — Vercel serverless (test z124, SUBRATA 2026-12-20)
   দৈনিক delete সীমা (Written 10 / Viva 5 / MCQ 50) cross করলেই
   admin-এর প্রাইমারি মেইলে ৬ সংখ্যার PIN। PIN server-এ তৈরি,
   Firestore deletePinState/admin-এ শুধু hash (salt সহ), ১০ মিনিট,
   একবারই ব্যবহার, ভুল চেষ্টা সর্বোচ্চ ৫, resend ৬০ সেকেন্ড gap।
   Environment Variables (কোডে/চ্যাটে key নয়):
   - FIREBASE_SERVICE_ACCOUNT : service account JSON (chunk gate-এরটাই)
   - FIREBASE_API_KEY         : login token যাচাই
   - RESEND_API_KEY           : mail পাঠানো (Resend). না থাকলে PIN
                                পাঠানো হবে না, setup বাকি বলে ফেরত যাবে।
   - DELETE_PIN_FROM          : (ঐচ্ছিক) প্রেরক, default onboarding@resend.dev
                                (Resend-এ নিজের domain verify না হলে
                                শুধু account-এর mail-এই যাবে) */
import crypto from 'crypto';
/* z195: Vercel Hobby default function limit 10s — valid PIN path-এ ৫টা
   sequential upstream call (verify/service-token/Firestore read/Resend/
   Firestore write) cold start-এ 10s পেরিয়ে function কেটে যেত, phone-এ
   Failed to fetch/abort দেখাত (wrong-token path ১ call-এই শেষ, তাই দ্রুত
   403 আসত)। maxDuration 60 + verify/service-token parallel + stage timing log। */
export const config = { maxDuration: 60 };

const PROJECT = process.env.FIREBASE_PROJECT_ID || 'turing-83b2b';
const ADMIN_EMAIL = 'cse.saha.pstu@gmail.com';
let accessToken = '', accessExp = 0;

function b64url(x){return Buffer.from(x).toString('base64url')}
/* z194: প্রতিটা upstream call-এ ৮s timeout — valid path-এর কোনো ধাপ
   (verify/service-token/Firestore/Resend) ঝুলে থাকলে পুরো function
   client-এর ৩০s abort পর্যন্ত ঝুলত, phone-এ শুধু network error দেখাত।
   এখন ধাপের নামসহ দ্রুত error ফেরে। */
let STAGE='start';
async function fetchT(url,opts,stage){
  STAGE=stage; const t0=Date.now();
  const ctl=new AbortController();
  const t=setTimeout(()=>ctl.abort(),8000);
  try{ const r=await fetch(url,{...(opts||{}),signal:ctl.signal}); console.log('pin-stage',stage,r.status,(Date.now()-t0)+'ms'); return r; }
  catch(e){ const er=new Error(stage+' ধাপে সাড়া নেই (timeout/network) — PIN পাঠানো হয়নি, আবার চাপুন।'); er.stage=stage; throw er; }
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
async function verifyAdmin(idToken){
  if(!process.env.FIREBASE_API_KEY) throw new Error('FIREBASE_API_KEY বসানো হয়নি');
  const r=await fetchT('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+process.env.FIREBASE_API_KEY,
    {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken})},'admin-verify');
  if(!r.ok) return null;
  const j=await r.json(); const u=(j.users||[])[0];
  if(!u||!u.emailVerified) return null;
  if(String(u.email||'').toLowerCase()!==ADMIN_EMAIL) return null;
  return {uid:u.localId};
}
const DOC='deletePinState/admin';
function fsBase(){return 'https://firestore.googleapis.com/v1/projects/'+PROJECT+'/databases/(default)/documents/'}
async function readState(at){
  const r=await fetchT(fsBase()+DOC,{headers:{Authorization:'Bearer '+at}},'firestore-read');
  if(r.status===404) return {};
  if(!r.ok){ const e=new Error('firestore-read ধাপে ব্যর্থ (Firestore '+r.status+')'); e.stage='firestore-read'; throw e; }
  const doc=await r.json(), out={};
  for(const k in (doc.fields||{})){
    const v=doc.fields[k];
    out[k]=('stringValue' in v)?v.stringValue:('integerValue' in v)?Number(v.integerValue):null;
  }
  return out;
}
async function writeState(at,state){
  const fields={};
  for(const k in state){
    if(state[k]==null) continue;
    fields[k]=typeof state[k]==='number'?{integerValue:String(state[k])}:{stringValue:String(state[k])};
  }
  const r=await fetchT(fsBase()+DOC,{method:'PATCH',
    headers:{Authorization:'Bearer '+at,'Content-Type':'application/json'},
    body:JSON.stringify({fields})},'firestore-write');
  if(!r.ok){ const e=new Error('firestore-write ধাপে ব্যর্থ (Firestore '+r.status+')'); e.stage='firestore-write'; throw e; }
}
function hashPin(salt,pin){
  return crypto.createHash('sha256').update(salt+':'+pin).digest('hex');
}
async function sendMail(pin){
  if(!process.env.RESEND_API_KEY){
    const e=new Error('Mail setup বাকি: Vercel-এ RESEND_API_KEY বসানো হয়নি — PIN পাঠানো হয়নি, কিছুই delete হয়নি।');
    e.setup=true; throw e;
  }
  const r=await fetchT('https://api.resend.com/emails',{method:'POST',
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+process.env.RESEND_API_KEY},
    body:JSON.stringify({
      from:process.env.DELETE_PIN_FROM||'Turing IT Job Solution <onboarding@resend.dev>',
      to:[ADMIN_EMAIL],
      subject:'Turing delete PIN: '+pin,
      text:'আজকের delete সীমা cross করার PIN: '+pin+'\n১০ মিনিটের মধ্যে একবারই ব্যবহার করা যাবে। আপনি না চাইলে এই mail উপেক্ষা করুন — কেউ delete করতে চেষ্টা করেছে কিনা খেয়াল করুন।'
    })},'resend-mail');
  if(!r.ok){
    /* z197: Resend error body surface করো — onboarding@resend.dev
       (domain verify ছাড়া) শুধু Resend account-owner-এর mail-এ পাঠাতে
       পারে; admin mail তার সঙ্গে না মিললে Resend 403 দেয়। সেটা
       generic network error হিসেবে হারিয়ে যেত। */
    let detail='';
    try{ const t=await r.text(); try{ const j=JSON.parse(t); detail=String(j.message||j.name||t); }catch(_){ detail=t; } }catch(_){}
    detail=detail.slice(0,300);
    const from=process.env.DELETE_PIN_FROM||'onboarding@resend.dev';
    let hint='';
    if(/only send|testing emails|verify a domain|own email/i.test(detail))
      hint=' কারণ: প্রেরক '+from+' (domain verify হয়নি) — Resend শুধু নিজের account-এর mail-এ পাঠাতে দেয়, admin mail-এ নয়। সমাধান: Resend-এ domain verify করে DELETE_PIN_FROM বসানো, অথবা Resend account-এর mail admin mail-এর সঙ্গে মেলানো।';
    const e=new Error('resend-mail ধাপে ব্যর্থ (Resend '+r.status+'): '+detail+hint+' — কিছুই delete হয়নি।');
    e.stage='resend-mail'; throw e;
  }
}
export default async function handler(req,res){
  const reqT0=Date.now();
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type,Authorization');
  if(req.method==='OPTIONS') return res.status(204).end();
  if(req.method!=='POST') return res.status(405).json({error:'POST only'});
  try{
    const body=typeof req.body==='string'?JSON.parse(req.body||'{}'):(req.body||{});
    /* z167: token body-তেও (preflight-ছাড়া simple request-এর জন্য) */
    const tok=(req.headers.authorization||'').replace(/^Bearer\s+/i,'')||String(body.idToken||'');
    if(!tok) return res.status(401).json({error:'login token নেই'});
    /* z196: Firestore read admin-verify-এর সঙ্গে parallel (service-token
       পেলেই read শুরু; admin না হলে state ব্যবহার হয় না) */
    const atP=serviceToken();
    const [admin,at,state]=await Promise.all([verifyAdmin(tok),atP,atP.then(readState)]);
    if(!admin) return res.status(403).json({error:'শুধু admin PIN চাইতে পারবেন'});
    const now=Date.now();
    if(body.action==='send'){
      if(state.lastSentAt && now-state.lastSentAt<60000)
        return res.status(429).json({error:'একটু অপেক্ষা করুন — ৬০ সেকেন্ডের মধ্যে আবার PIN পাঠানো যাবে না।'});
      const pin=String(crypto.randomInt(100000,1000000));
      await sendMail(pin); // mail না গেলে hash-ও বসবে না
      const salt=crypto.randomBytes(16).toString('hex');
      await writeState(at,{hash:hashPin(salt,pin),salt,exp:now+600000,
        attempts:0,lastSentAt:now});
      return res.status(200).json({ok:true,sent:true,expiresInSec:600});
    }
    if(body.action==='verify'){
      const pin=String(body.pin||'').trim();
      if(!state.hash||!state.exp||now>state.exp)
        return res.status(400).json({error:'PIN-এর মেয়াদ শেষ বা PIN পাঠানো হয়নি — নতুন PIN পাঠান। কিছুই delete হয়নি।'});
      if((state.attempts||0)>=5){
        await writeState(at,{hash:null,salt:null,exp:0,attempts:state.attempts,lastSentAt:state.lastSentAt||0});
        return res.status(429).json({error:'৫ বার ভুল PIN — PIN বাতিল। নতুন PIN পাঠান। কিছুই delete হয়নি।'});
      }
      const ok=crypto.timingSafeEqual(
        Buffer.from(hashPin(state.salt||'',pin)),
        Buffer.from(state.hash));
      if(!ok){
        await writeState(at,{...state,attempts:(state.attempts||0)+1});
        return res.status(400).json({error:'PIN ভুল — কিছুই delete হয়নি।'});
      }
      await writeState(at,{hash:null,salt:null,exp:0,attempts:0,lastSentAt:state.lastSentAt||0});
      return res.status(200).json({ok:true});
    }
    return res.status(400).json({error:'ভুল action'});
  }catch(e){
    console.error('delete-pin fail stage='+STAGE+' '+(e.message||e));
    return res.status(e.setup?503:500).json({error:String(e.message||e),setup:!!e.setup,stage:e.stage||STAGE,serverMs:Date.now()-reqT0});
  }
}
