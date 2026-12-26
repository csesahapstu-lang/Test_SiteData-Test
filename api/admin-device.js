/* Turing Admin device binding — Vercel serverless (test z229, SUBRATA 2026-12-24)
   Admin Panel সর্বোচ্চ ২টা device-এ bound। Device add/remove — দুটোতেই
   প্রাইমারি মেইলে ৬ সংখ্যার OTP (Resend, delete-PIN-এর একই pattern)।
   OTP server-এ তৈরি, Firestore adminDeviceState/admin-এ শুধু hash (salt সহ),
   ১০ মিনিট, একবারই ব্যবহার, ভুল চেষ্টা সর্বোচ্চ ৫, resend ৬০ সেকেন্ড gap।
   Device id-ও শুধু hash আকারে থাকে। Client সরাসরি এই doc পড়তে/লিখতে
   পারে না — সব server-verified (service account), UI-only নয়।
   Env: FIREBASE_SERVICE_ACCOUNT, FIREBASE_API_KEY, RESEND_API_KEY,
   DELETE_PIN_FROM (ঐচ্ছিক প্রেরক)। Key কোডে/চ্যাটে নয়। */
import crypto from 'crypto';
export const config = { maxDuration: 60 };
const API_VER='admin-device-z337';
/* z241: label মানুষের পড়ার মতো ('Brave · Android')। পুরনো raw label
   ('Linux armv81 Android 10 K') normalize করে দেখানো/মেলানো হয়, যাতে
   rebind-এ একই device-এর পুরনো slot-ই বদলায়, duplicate slot না খায়। */
function prettyLabel(label){
  const s=String(label||'').trim();
  if(!s) return 'Device';
  const browser=/Brave/i.test(s)?'Brave':/Edge/i.test(s)?'Edge'
    :/Opera/i.test(s)?'Opera':/Samsung/i.test(s)?'Samsung Internet'
    :/Firefox/i.test(s)?'Firefox':/Chrome/i.test(s)?'Chrome'
    :/Safari/i.test(s)?'Safari':'';
  const os=/Android/i.test(s)?'Android':/iPhone/i.test(s)?'iPhone'
    :/iPad/i.test(s)?'iPad':/Windows/i.test(s)?'Windows'
    :/Mac/i.test(s)?'Mac':/Linux/i.test(s)?'Linux':'';
  if(browser&&os) return browser+' · '+os;
  if(browser) return browser;
  if(os) return os+' device';
  return s.slice(0,80);
}
function sameDeviceLabel(a,b){
  const pa=prettyLabel(a),pb=prettyLabel(b);
  if(pa===pb) return true;
  /* পুরনো label-এ browser জানা ছিল না ('Android device') — একই OS
     হলে একই device ধরা হয়; OTP-ই আসল প্রমাণ। */
  const osOf=x=>/Android/.test(x)?'Android':/iPhone/.test(x)?'iPhone'
    :/iPad/.test(x)?'iPad':/Windows/.test(x)?'Windows'
    :/Mac/.test(x)?'Mac':/Linux/.test(x)?'Linux':'';
  const oa=osOf(pa),ob=osOf(pb);
  return !!oa&&oa===ob&&(/ device$/.test(pa)||/ device$/.test(pb));
}
const PROJECT = process.env.FIREBASE_PROJECT_ID || 'turing-83b2b';
const ADMIN_EMAIL = 'cse.saha.pstu@gmail.com';
const MAX_DEVICES = 2;
let accessToken = '', accessExp = 0;
function b64url(x){return Buffer.from(x).toString('base64url')}
let STAGE='start';
/* z235: body read-ও timeout-এর ভেতরে (আগে r.json()/r.text() timeout-এর
   বাইরে ছিল — body আটকালে stage timeout কাজ করত না)। Stage 8s
   delete-PIN-এর proven মান; client 45s অপেক্ষা করে। */
async function fetchT(url,opts,stage,ms){
  STAGE=stage; const t0=Date.now();
  const ctl=new AbortController();
  const t=setTimeout(()=>ctl.abort(),ms||8000);
  try{
    const r=await fetch(url,{...(opts||{}),signal:ctl.signal});
    const text=await r.text();
    console.log('admin-device-stage',stage,r.status,(Date.now()-t0)+'ms');
    return {status:r.status,ok:r.ok,
      text:async()=>text,
      json:async()=>JSON.parse(text||'{}')};
  }
  catch(e){ const er=new Error(stage+' ধাপে সাড়া নেই (timeout/network) — আবার চাপুন।'); er.stage=stage; throw er; }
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
const DOC='adminDeviceState/admin';
function fsBase(){return 'https://firestore.googleapis.com/v1/projects/'+PROJECT+'/databases/(default)/documents/'}
async function readState(at){
  const r=await fetchT(fsBase()+DOC,{headers:{Authorization:'Bearer '+at}},'firestore-read');
  if(r.status===404) return {};
  if(r.status===429) throw quotaErr('firestore-read');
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
  if(r.status===429) throw quotaErr('firestore-write');
  if(!r.ok){ const e=new Error('firestore-write ধাপে ব্যর্থ (Firestore '+r.status+')'); e.stage='firestore-write'; throw e; }
}
function hash(salt,val){ return crypto.createHash('sha256').update(salt+':'+val).digest('hex'); }
function devHash(id){ return crypto.createHash('sha256').update('admin-device:'+id).digest('hex'); }
function eq(a,b){
  if(!a||!b||a.length!==b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a),Buffer.from(b));
}
function devices(state,curHash){
  const out=[];
  for(const slot of [1,2]){
    const h=state['bound'+slot+'Hash'];
    if(h) out.push({slot,at:state['bound'+slot+'At']||0,
      lastSeen:state['bound'+slot+'LastSeen']||0,
      label:state['bound'+slot+'Name']||prettyLabel(state['bound'+slot+'Label']||'Device '+slot),
      browserLabel:prettyLabel(state['bound'+slot+'Label']||'Device '+slot),
      current:eq(h,curHash)});
  }
  return out;
}
/* z240 binding history: একই doc-এ logJson (সর্বোচ্চ ৫০টা, নতুন আগে)।
   শুধু event + সময় + device label + slot — Gmail/OTP value কখনো নয়।
   Admin-verified request ছাড়া এই log কেউ পায় না। */
function parseLog(state){
  try{ const a=JSON.parse(state.logJson||'[]'); return Array.isArray(a)?a:[]; }
  catch(_){ return []; }
}
function withLog(state,ev,label,slot){
  const log=parseLog(state);
  log.unshift({t:Date.now(),ev,label:prettyLabel(label),
    ...(slot?{slot}:{})});
  return {...state,logJson:JSON.stringify(log.slice(0,50))};
}
async function sendMail(otp,what){
  if(!process.env.RESEND_API_KEY){
    const e=new Error('Mail setup বাকি: Vercel-এ RESEND_API_KEY বসানো হয়নি — OTP পাঠানো হয়নি।');
    e.setup=true; throw e;
  }
  const r=await fetchT('https://api.resend.com/emails',{method:'POST',
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+process.env.RESEND_API_KEY},
    body:JSON.stringify({
      from:process.env.DELETE_PIN_FROM||'Turing IT Job Solution <onboarding@resend.dev>',
      to:[ADMIN_EMAIL],
      subject:'Turing Admin device OTP: '+otp,
      text:'Admin Panel-এ device '+what+' করার OTP: '+otp+'\n১০ মিনিটের মধ্যে একবারই ব্যবহার করা যাবে। আপনি না চাইলে এই mail উপেক্ষা করুন — কেউ Admin Panel-এ ঢুকতে চেষ্টা করেছে কিনা খেয়াল করুন।'
    })},'resend-mail',8000);
  if(!r.ok){
    let detail='';
    try{ const t=await r.text(); try{ const j=JSON.parse(t); detail=String(j.message||j.name||t); }catch(_){ detail=t; } }catch(_){}
    const e=new Error('resend-mail ধাপে ব্যর্থ (Resend '+r.status+'): '+detail.slice(0,300)+' — OTP পাঠানো হয়নি।');
    e.stage='resend-mail'; throw e;
  }
}
/* z250: নতুন device bound হলে / সন্দেহজনক lock হলে প্রাইমারি মেইলে alert।
   Alert fail হলেও bind আটকায় না — history-তে bind_alert_failed ওঠে। */
async function sendAlertMail(subject,text){
  if(!process.env.RESEND_API_KEY) throw new Error('RESEND_API_KEY নেই');
  const r=await fetchT('https://api.resend.com/emails',{method:'POST',
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+process.env.RESEND_API_KEY},
    body:JSON.stringify({from:process.env.DELETE_PIN_FROM||'Turing IT Job Solution <onboarding@resend.dev>',
      to:[ADMIN_EMAIL],subject,text})},'resend-alert',8000);
  if(!r.ok) throw new Error('Resend '+r.status);
}
const INACTIVE_MS=90*24*3600*1000;
const LOCK_MS=30*60*1000, FAIL_WINDOW_MS=30*60*1000, FAIL_MAX=10;
function dhaka(ts){try{return new Date(ts).toLocaleString('bn-BD',{timeZone:'Asia/Dhaka',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}catch(_){return new Date(ts).toISOString()}}
/* z251: Firestore 429 = আজকের free quota শেষ (RESOURCE_EXHAUSTED)।
   Quota reset Pacific midnight-এ, ঢাকায় প্রায় দুপুর ২টা। কাঁচা
   'firestore-read ধাপে ব্যর্থ (Firestore 429)' না দেখিয়ে পরিষ্কার
   বাংলা বার্তা + reset সময় যায়, client তখন auto-check থামিয়ে দেয়। */
function nextQuotaReset(){
  try{
    const now=new Date();
    const parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',
      hour12:false,hour:'2-digit',minute:'2-digit',second:'2-digit'}).formatToParts(now);
    const g=t=>Number((parts.find(p=>p.type===t)||{}).value||0);
    let left=((24-g('hour')%24)*3600-g('minute')*60-g('second'))*1000;
    if(left<=0)left+=86400000;
    return now.getTime()+left;
  }catch(_){return Date.now()+3600000}
}
function quotaErr(stage){
  const resetAt=nextQuotaReset();
  const e=new Error('Firestore-এর আজকের quota শেষ হয়ে গেছে, তাই device binding যাচাই এখন হচ্ছে না। '
    +'Quota reset হবে প্রায় '+dhaka(resetAt)+' (ঢাকা)। ততক্ষণ বারবার চেষ্টা করলে quota আরো পুড়বে — '
    +'reset-এর পর আবার চেষ্টা করুন। Bound device-এর binding মুছে যায়নি।');
  e.stage=stage;e.quota=true;e.resetAt=resetAt;return e;
}
/* z250 সন্দেহজনক চেষ্টা: ৩০ মিনিটে ১০ বার OTP ভুল / bound-নয় চেষ্টা হলে
   ৩০ মিনিটের সাময়িক lock (শুধু bound-নয় device-এর OTP পথে)। Bound
   device আটকায় না, lock শেষে মেইল OTP পথ আবার খোলে — স্থায়ী lockout নয়। */
function noteFail(state,now){
  const start=Number(state.failWindowStart||0);
  if(!start||now-start>FAIL_WINDOW_MS){state.failWindowStart=now;state.failCount=1;}
  else state.failCount=Number(state.failCount||0)+1;
  if(state.failCount>=FAIL_MAX&&!(Number(state.lockUntil||0)>now)){
    state.lockUntil=now+LOCK_MS;state.failCount=0;state.failWindowStart=0;
    Object.assign(state,withLog(state,'lock','সন্দেহজনক চেষ্টা',0));
    state._lockAlert=true;
  }
  return state;
}
export default async function handler(req,res){
  const reqT0=Date.now();
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Expose-Headers','X-Turing-Api');
  res.setHeader('Vary','Origin');
  res.setHeader('X-Turing-Api',API_VER);
  res.setHeader('Access-Control-Allow-Methods','POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type,Authorization');
  if(req.method==='OPTIONS') return res.status(204).end();
  if(req.method!=='POST') return res.status(405).json({error:'POST only'});
  try{
    let body={};
    if(typeof req.body==='string'){
      const raw=req.body||'';
      try{ body=JSON.parse(raw||'{}'); }
      catch(_){ try{ body=JSON.parse(new URLSearchParams(raw).get('payload')||'{}'); }catch(__){ body={}; } }
    }else if(req.body&&typeof req.body==='object'){
      body=req.body.payload?JSON.parse(req.body.payload):req.body;
    }
    /* z237 warm-up ping: unauthenticated, OTP side-effect নেই। Cold
       function জাগায় + service-token cache গরম করে, যাতে আসল OTP
       request-টা প্রথম attempt-এই দ্রুত যায়। কোনো data ফেরত দেয় না। */
    if(body.action==='ping'){
      try{ await serviceToken(); }catch(_){}
      return res.status(200).json({ok:true,ping:true,api:API_VER,serverMs:Date.now()-reqT0});
    }
    const tok=(req.headers.authorization||'').replace(/^Bearer\s+/i,'')||String(body.idToken||'');
    if(!tok) return res.status(401).json({error:'login token নেই',api:API_VER});
    const deviceId=String(body.deviceId||'');
    if(deviceId.length<16||deviceId.length>128) return res.status(400).json({error:'device id ঠিক নেই'});
    const curHash=devHash(deviceId);
    const label=prettyLabel(String(body.deviceLabel||'').replace(/[^\w\s\-\.\(\)\/·]/g,'').slice(0,80));
    const atP=serviceToken();
    const [admin,at,state]=await Promise.all([verifyAdmin(tok),atP,atP.then(readState)]);
    if(!admin) return res.status(403).json({error:'শুধু admin-এর জন্য',api:API_VER,serverMs:Date.now()-reqT0});
    const now=Date.now();
    let list=devices(state,curHash);
    let trusted=list.some(d=>d.current);
    /* z250 auto-remove: ৯০ দিন ব্যবহার না হলে binding নিজে থেকে উঠে যায়।
       বর্তমান device কখনো নয়, শেষ একটা device কখনো নয়। History-তে
       auto_remove ওঠে (সতর্কবার্তাসহ)। */
    if(list.length>1){
      const stale=list.filter(d=>!d.current&&(d.lastSeen||d.at)&&now-(d.lastSeen||d.at)>INACTIVE_MS);
      for(const d of stale){
        if(list.length<=1)break;
        state['bound'+d.slot+'Hash']=null;state['bound'+d.slot+'At']=0;
        state['bound'+d.slot+'Label']=null;state['bound'+d.slot+'Name']=null;state['bound'+d.slot+'LastSeen']=0;
        Object.assign(state,withLog(state,'auto_remove',d.label,d.slot));
        list=devices(state,curHash);
      }
      if(stale.length){try{await writeState(at,state)}catch(_){}}
    }
    trusted=list.some(d=>d.current);
    const lockUntil=Number(state.lockUntil||0);
    const locked=!trusted&&lockUntil>now;
    /* z337 SECURITY: bound নয় এমন device existing device-এর নাম/সময়/
       list/history কিচ্ছু পাবে না — server থেকেই পাঠানো হয় না।
       শুধু count/max/trusted/lock জানা যায়। */
    const status={ok:true,trusted,count:list.length,max:MAX_DEVICES,
      devices:trusted?list:[],log:trusted?parseLog(state):[],
      lockUntil:locked?lockUntil:0};
    if(body.action==='check'){
      /* z240: bound নয় এমন device Admin Panel খুলতে এলে history-তে
         ওঠে, কিন্তু ২০s পরপর check-এ spam/write নয় — একই device
         থেকে ১ ঘণ্টায় একবার (z251 quota বাঁচাতে)। ২টা bound থাকলে client auto-logout
         করে, সেটা আলাদা event। */
      if(!trusted&&list.length>0
        &&!(state.lastUnboundHash===curHash&&now-(state.lastUnboundAt||0)<3600000)){
        try{
          let base={...state,lastUnboundHash:curHash,lastUnboundAt:now};
          base=noteFail(base,now);
          const upd=withLog(base,
            list.length>=MAX_DEVICES?'auto_logout':'unbound',label,0);
          const lockAlert=upd._lockAlert;delete upd._lockAlert;
          await writeState(at,upd);
          if(trusted)status.log=parseLog(upd);
          if(lockAlert){status.lockUntil=Number(upd.lockUntil||0);
            try{await sendAlertMail('Turing Admin: সন্দেহজনক চেষ্টায় সাময়িক lock',
              'Bound নয় এমন device থেকে বারবার চেষ্টা হওয়ায় OTP পথ ৩০ মিনিটের জন্য lock করা হয়েছে। Unlock: '+dhaka(upd.lockUntil)+' (ঢাকা)। Bound device-এ কোনো বাধা নেই।');}catch(_){}}
        }catch(_){}
      }
      /* last-seen: bound device check করলে হালনাগাদ, ১২ ঘণ্টায় একবার
         write (z251 quota বাঁচাতে; ৯০ দিনের auto-remove-এ এটাই যথেষ্ট)। পুরনো binding-এ timestamp না থাকলে
         client 'সময় জানা নেই' দেখায় — বানানো সময় নয়। */
      const cur=list.find(d=>d.current);
      if(cur&&now-(cur.lastSeen||0)>43200000){
        try{
          const upd={...state}; upd['bound'+cur.slot+'LastSeen']=now;
          if(label&&label!=='Device')upd['bound'+cur.slot+'Label']=label;
          await writeState(at,upd);
          cur.lastSeen=now; if(upd['bound'+cur.slot+'Label'])cur.label=upd['bound'+cur.slot+'Label'];
        }catch(_){}
      }
      return res.status(200).json({...status,api:API_VER});
    }
    if(body.action==='rename'){
      if(!trusted) return res.status(403).json({error:'নাম বদলাতে bound device থেকেই করতে হবে।',...status});
      const slot=Number(body.slot||0);
      const name=String(body.name||'').replace(/[<>&"']/g,'').trim().slice(0,40);
      if(!list.some(d=>d.slot===slot)) return res.status(400).json({error:'ওই slot-এ কোনো bound device নেই।',...status});
      const upd=withLog({...state,['bound'+slot+'Name']:name||null},'rename',name||list.find(d=>d.slot===slot).browserLabel,slot);
      await writeState(at,upd);
      const list2=devices(upd,curHash);
      return res.status(200).json({ok:true,trusted:true,count:list2.length,max:MAX_DEVICES,devices:list2,log:parseLog(upd),api:API_VER});
    }
    if(body.action==='send'){
      if(locked) return res.status(429).json({error:'সন্দেহজনক চেষ্টার জন্য OTP পথ সাময়িক lock। Unlock হবে '+dhaka(lockUntil)+' (ঢাকা)। Bound device থেকে ঢুকতে বাধা নেই।',lockUntil,...status});
      const mode=body.mode==='remove'?'remove':'add';
      const slot=Number(body.slot||0);
      /* z337: OTP থাকলেও unbound device existing binding remove করতে
         পারবে না — remove শুধু বর্তমানে bound device থেকে। */
      if(mode==='remove'&&!trusted)
        return res.status(403).json({error:'Binding remove শুধু bound device থেকেই করা যাবে। এই device যোগ করতে OTP পাঠান, অথবা bound device থেকে remove করুন।',...status});
      if(mode==='add'){
        if(trusted) return res.status(200).json({...status,already:true});
        /* z240: storage মুছে একই device-এর id হারালে label মিলিয়ে
           পুরনো slot-ই বদলাবে — ২টা bound থাকলেও OTP পাঠানো যাবে,
           duplicate slot খরচ হবে না। OTP-ই প্রমাণ, label শুধু কোন
           slot বদলাবে সেটা ঠিক করে। */
        if(list.length>=MAX_DEVICES)
          return res.status(409).json({error:'ইতিমধ্যে ২টা device bound আছে। নতুন device যোগ করতে bound device থেকে আগে একটা binding remove করুন।',...status});
      }else{
        if(!list.some(d=>d.slot===slot))
          return res.status(400).json({error:'ওই slot-এ কোনো bound device নেই।',...status});
      }
      /* z237 idempotency: client auto-retry একই requestId পাঠায়।
         আগের attempt server-এ পৌঁছে OTP পাঠিয়ে থাকলে আবার mail
         নয় — একই OTP-ই valid থাকে, শুধু sent বলে ফেরত। */
      const reqId=String(body.requestId||'').slice(0,80);
      const reqHash=reqId?hash('request',reqId):'';
      if(reqHash&&state.pendingRequestHash&&eq(state.pendingRequestHash,reqHash)
        &&state.otpHash&&state.otpExp&&now<state.otpExp
        &&eq(state.pendingHash||'',curHash)&&state.pendingAction===mode)
        return res.status(200).json({ok:true,sent:true,deduped:true,mode,expiresInSec:600,api:API_VER,serverMs:Date.now()-reqT0});
      if(state.lastSentAt && now-state.lastSentAt<60000)
        return res.status(429).json({error:'একটু অপেক্ষা করুন — ৬০ সেকেন্ডের মধ্যে আবার OTP পাঠানো যাবে না।'});
      const otp=String(crypto.randomInt(100000,1000000));
      const salt=crypto.randomBytes(16).toString('hex');
      /* mail আর hash-write parallel (দ্রুত); mail fail হলে hash rollback —
         OTP তখন verify হবে না, আগের মতোই। Security একই: hash, ১০ মিনিট,
         একবার, ৫ চেষ্টা, ৬০s resend gap। */
      const [mailR,writeR]=await Promise.allSettled([
        sendMail(otp,mode==='add'?'যোগ':'remove'),
        writeState(at,withLog({...state,otpHash:hash(salt,otp),otpSalt:salt,otpExp:now+600000,
          otpAttempts:0,lastSentAt:now,pendingAction:mode,pendingHash:curHash,
          pendingSlot:mode==='remove'?slot:0,pendingLabel:label,
          pendingRequestHash:reqHash||null},'otp_sent',label,mode==='remove'?slot:0))]);
      if(mailR.status==='rejected'){
        try{ await writeState(at,withLog({...state},'otp_failed',label,mode==='remove'?slot:0)); }catch(_){}
        throw mailR.reason;
      }
      if(writeR.status==='rejected'){
        const e=new Error('OTP মেইলে গেছে কিন্তু server-এ বসেনি — ওই OTP কাজ করবে না, আবার OTP পাঠান।');
        e.stage='firestore-write'; throw e;
      }
      return res.status(200).json({ok:true,sent:true,mode,expiresInSec:600,api:API_VER,serverMs:Date.now()-reqT0});
    }
    if(body.action==='verify'){
      if(locked) return res.status(429).json({error:'সন্দেহজনক চেষ্টার জন্য সাময়িক lock। Unlock হবে '+dhaka(lockUntil)+' (ঢাকা)।',lockUntil,...status});
      const otp=String(body.otp||'').trim();
      if(!state.otpHash||!state.otpExp||now>state.otpExp)
        return res.status(400).json({error:'OTP-এর মেয়াদ শেষ বা OTP পাঠানো হয়নি — নতুন OTP পাঠান।'});
      if((state.otpAttempts||0)>=5){
        await writeState(at,{...state,otpHash:null,otpSalt:null,otpExp:0,pendingAction:null,pendingHash:null});
        return res.status(429).json({error:'৫ বার ভুল OTP — OTP বাতিল। নতুন OTP পাঠান।'});
      }
      /* OTP যে device থেকে চাওয়া, verify-ও সেই device থেকেই হতে হবে */
      if(!eq(state.pendingHash||'',curHash))
        return res.status(400).json({error:'OTP অন্য device থেকে চাওয়া হয়েছিল — এই device থেকে নতুন OTP পাঠান।'});
      if(!eq(hash(state.otpSalt||'',otp),state.otpHash)){
        let base=noteFail({...state,otpAttempts:(state.otpAttempts||0)+1},now);
        const lockAlert=base._lockAlert;delete base._lockAlert;
        await writeState(at,withLog(base,'otp_failed',label,Number(state.pendingSlot||0)));
        if(lockAlert){try{await sendAlertMail('Turing Admin: সন্দেহজনক চেষ্টায় সাময়িক lock',
          'বারবার ভুল OTP/চেষ্টার জন্য OTP পথ ৩০ মিনিট lock। Unlock: '+dhaka(base.lockUntil)+' (ঢাকা)। Bound device-এ বাধা নেই।');}catch(_){}}
        return res.status(400).json({error:lockAlert?'OTP ভুল। সন্দেহজনক চেষ্টার জন্য OTP পথ ৩০ মিনিট lock — unlock '+dhaka(base.lockUntil)+' (ঢাকা)।':'OTP ভুল।',lockUntil:lockAlert?base.lockUntil:0});
      }
      let next={...state,otpHash:null,otpSalt:null,otpExp:0,otpAttempts:0,failCount:0,failWindowStart:0,lockUntil:0,
        pendingAction:null,pendingHash:null,pendingSlot:0,pendingLabel:null,
        pendingRequestHash:null};
      if(state.pendingAction==='remove'&&!trusted){
        /* z337: fix-এর আগে চাওয়া remove OTP-ও unbound device-এ কাজ
           করবে না — OTP বাতিল করে দেওয়া হয়। */
        await writeState(at,{...state,otpHash:null,otpSalt:null,otpExp:0,
          pendingAction:null,pendingHash:null,pendingSlot:0,pendingLabel:null,pendingRequestHash:null});
        return res.status(403).json({error:'Binding remove শুধু bound device থেকেই করা যাবে।',...status});
      }
      if(state.pendingAction==='remove'){
        const slot=Number(state.pendingSlot||0);
        if(![1,2].includes(slot)||!next['bound'+slot+'Hash'])
          return res.status(400).json({error:'ওই slot-এ কোনো bound device নেই।'});
        const removedLabel=String(next['bound'+slot+'Label']||label);
        next['bound'+slot+'Hash']=null; next['bound'+slot+'At']=0; next['bound'+slot+'Label']=null; next['bound'+slot+'Name']=null; next['bound'+slot+'LastSeen']=0;
        next=withLog(next,'remove',removedLabel,slot);
      }else{
        if(trusted) return res.status(200).json({...status,already:true});
        const pendLabel=String(state.pendingLabel||label);
        /* z240: একই label-এর পুরনো slot থাকলে সেটাই বদল (rebind),
           নতুন slot নয় — id হারানো একই device duplicate খাবে না */
        const same=list.find(d=>sameDeviceLabel(d.label,pendLabel));
        const free=same?same.slot:[1,2].find(s=>!next['bound'+s+'Hash']);
        if(!free) return res.status(409).json({error:'ইতিমধ্যে ২টা device bound আছে। আগে একটা remove করুন।',...status});
        next['bound'+free+'Hash']=curHash; next['bound'+free+'At']=now;
        next['bound'+free+'LastSeen']=now;
        next['bound'+free+'Label']=pendLabel;
        next=withLog(next,same?'rebind':'bind',pendLabel,free);
      }
      await writeState(at,next);
      /* z250: নতুন bind/rebind হলে মেইলে alert (fail হলেও bind থাকে) */
      if(state.pendingAction!=='remove'){
        const boundSlot=[1,2].find(s2=>next['bound'+s2+'Hash']&&eq(next['bound'+s2+'Hash'],curHash));
        try{
          await sendAlertMail('Turing Admin: নতুন device bound হয়েছে',
            'Admin Panel-এ নতুন device bound হয়েছে: '+String(next['bound'+boundSlot+'Name']||next['bound'+boundSlot+'Label']||label)+' (Device '+boundSlot+'), '+dhaka(now)+' (ঢাকা)। আপনি না করে থাকলে bound device থেকে binding remove করুন।');
          next=withLog(next,'bind_alert',label,boundSlot||0);
        }catch(_){ next=withLog(next,'bind_alert_failed',label,boundSlot||0); }
        try{await writeState(at,next)}catch(_){}
      }
      const list2=devices(next,curHash);
      const trusted2=list2.some(d=>d.current);
      return res.status(200).json({ok:true,trusted:trusted2,
        count:list2.length,max:MAX_DEVICES,
        devices:trusted2?list2:[],log:trusted2?parseLog(next):[]});
    }
    return res.status(400).json({error:'ভুল action'});
  }catch(e){
    console.error('admin-device fail stage='+STAGE+' '+(e.message||e));
    return res.status(e.quota?503:(e.setup?503:500)).json({error:String(e.message||e),setup:!!e.setup,quota:!!e.quota,resetAt:e.resetAt||0,stage:e.stage||STAGE,api:API_VER,serverMs:Date.now()-reqT0});
  }
}
