/* Turing two-factor authentication (test z234) — admin + user সবার জন্য।
   User Settings থেকে চালু করলে login-এর পর মেইল OTP লাগবে।
   OTP hash আকারে Firestore twoFactor/{uid}-এ (server-only), ১০ মিনিট,
   একবার, ভুল চেষ্টা সর্বোচ্চ ৫, resend ৬০ সেকেন্ড gap।
   Admin per-user control: force-on / force-off / reset (email দিয়ে)।
   Mail যাবে শুধু verified token-এর নিজের email-এ — client email দিতে পারে না।
   Env: FIREBASE_SERVICE_ACCOUNT, FIREBASE_API_KEY, RESEND_API_KEY। */
import crypto from 'crypto';
export const config = { maxDuration: 20 };
const PROJECT = process.env.FIREBASE_PROJECT_ID || 'turing-83b2b';
const ADMIN_EMAIL = 'cse.saha.pstu@gmail.com';
let accessToken = '', accessExp = 0;
function b64url(x){return Buffer.from(x).toString('base64url')}
async function fetchT(url,opts,stage,ms){
  const ctl=new AbortController();
  const t=setTimeout(()=>ctl.abort(),ms||4000);
  try{ return await fetch(url,{...(opts||{}),signal:ctl.signal}); }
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
    scope:'https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/identitytoolkit'}));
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
    {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken})},'user-verify');
  if(!r.ok) return null;
  const j=await r.json(); const u=(j.users||[])[0];
  if(!u||!u.emailVerified||!u.email) return null;
  return {uid:u.localId,email:String(u.email).toLowerCase()};
}
function fsBase(){return 'https://firestore.googleapis.com/v1/projects/'+PROJECT+'/databases/(default)/documents/'}
async function readDoc(at,path){
  const r=await fetchT(fsBase()+path,{headers:{Authorization:'Bearer '+at}},'firestore-read');
  if(r.status===404) return {};
  if(!r.ok){ const e=new Error('firestore-read ধাপে ব্যর্থ (Firestore '+r.status+')'); e.stage='firestore-read'; throw e; }
  const doc=await r.json(), out={};
  for(const k in (doc.fields||{})){
    const v=doc.fields[k];
    out[k]=('stringValue' in v)?v.stringValue:('integerValue' in v)?Number(v.integerValue)
      :('booleanValue' in v)?v.booleanValue:null;
  }
  return out;
}
async function writeDoc(at,path,state){
  const fields={};
  for(const k in state){
    if(state[k]==null) continue;
    fields[k]=typeof state[k]==='boolean'?{booleanValue:state[k]}
      :typeof state[k]==='number'?{integerValue:String(state[k])}:{stringValue:String(state[k])};
  }
  const r=await fetchT(fsBase()+path,{method:'PATCH',
    headers:{Authorization:'Bearer '+at,'Content-Type':'application/json'},
    body:JSON.stringify({fields})},'firestore-write');
  if(!r.ok){ const e=new Error('firestore-write ধাপে ব্যর্থ (Firestore '+r.status+')'); e.stage='firestore-write'; throw e; }
}
function hash(salt,val){ return crypto.createHash('sha256').update(salt+':'+val).digest('hex'); }
function eq(a,b){
  if(!a||!b||a.length!==b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a),Buffer.from(b));
}
function effective(st){
  if(st.adminOverride==='force-on') return true;
  if(st.adminOverride==='force-off') return false;
  return !!st.enabled;
}
async function sendMail(to,otp,what){
  if(!process.env.RESEND_API_KEY){
    const e=new Error('Mail setup বাকি: RESEND_API_KEY বসানো হয়নি — OTP পাঠানো হয়নি।');
    e.setup=true; throw e;
  }
  const r=await fetchT('https://api.resend.com/emails',{method:'POST',
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+process.env.RESEND_API_KEY},
    body:JSON.stringify({
      from:process.env.DELETE_PIN_FROM||'Turing IT Job Solution <onboarding@resend.dev>',
      to:[to],
      subject:'Turing 2FA OTP: '+otp,
      text:'Turing IT Job Solution-এ '+what+' করার OTP: '+otp+'\n১০ মিনিটের মধ্যে একবারই ব্যবহার করা যাবে। আপনি না চাইলে এই mail উপেক্ষা করুন।'
    })},'resend-mail',6000);
  if(!r.ok){
    let detail='';
    try{ const t=await r.text(); try{ const j=JSON.parse(t); detail=String(j.message||j.name||t); }catch(_){ detail=t; } }catch(_){}
    const e=new Error('resend-mail ধাপে ব্যর্থ (Resend '+r.status+'): '+detail.slice(0,300)+' — OTP পাঠানো হয়নি।');
    e.stage='resend-mail'; throw e;
  }
}
async function lookupUidByEmail(at,email){
  const r=await fetchT('https://identitytoolkit.googleapis.com/v1/projects/'+PROJECT+'/accounts:lookup',
    {method:'POST',headers:{Authorization:'Bearer '+at,'Content-Type':'application/json'},
     body:JSON.stringify({email:[email]})},'user-lookup');
  if(!r.ok){ const e=new Error('user-lookup ধাপে ব্যর্থ (Google '+r.status+')'); e.stage='user-lookup'; throw e; }
  const j=await r.json(); const u=(j.users||[])[0];
  return u?u.localId:null;
}
export default async function handler(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Expose-Headers','X-Turing-Api');
  res.setHeader('Vary','Origin');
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
    const tok=(req.headers.authorization||'').replace(/^Bearer\s+/i,'')||String(body.idToken||'');
    if(!tok) return res.status(401).json({error:'login token নেই'});
    const atP=serviceToken();
    const [user,at]=await Promise.all([verifyUser(tok),atP]);
    if(!user) return res.status(403).json({error:'login যাচাই হয়নি'});
    const isAdmin=user.email===ADMIN_EMAIL;
    const path='twoFactor/'+user.uid;
    const st=await readDoc(at,path);
    const now=Date.now();
    const status={ok:true,enabled:effective(st),ownEnabled:!!st.enabled,
      adminOverride:st.adminOverride||'none',isAdmin};
    if(body.action==='status') return res.status(200).json(status);
    if(body.action==='send'){
      const purpose=['login','enable','disable'].includes(body.purpose)?body.purpose:'login';
      if(purpose==='login'&&!effective(st)) return res.status(200).json({...status,notRequired:true});
      if(st.lastSentAt && now-st.lastSentAt<60000)
        return res.status(429).json({error:'একটু অপেক্ষা করুন — ৬০ সেকেন্ডের মধ্যে আবার OTP পাঠানো যাবে না।'});
      const otp=String(crypto.randomInt(100000,1000000));
      const salt=crypto.randomBytes(16).toString('hex');
      const what=purpose==='login'?'login যাচাই':purpose==='enable'?'2FA চালু':'2FA বন্ধ';
      const [mailR,writeR]=await Promise.allSettled([
        sendMail(user.email,otp,what),
        writeDoc(at,path,{...st,otpHash:hash(salt,otp),otpSalt:salt,otpExp:now+600000,
          otpAttempts:0,lastSentAt:now,pendingPurpose:purpose})]);
      if(mailR.status==='rejected'){
        if(writeR.status==='fulfilled') try{ await writeDoc(at,path,{...st}); }catch(_){}
        throw mailR.reason;
      }
      if(writeR.status==='rejected'){
        const e=new Error('OTP মেইলে গেছে কিন্তু server-এ বসেনি — ওই OTP কাজ করবে না, আবার পাঠান।');
        e.stage='firestore-write'; throw e;
      }
      return res.status(200).json({ok:true,sent:true,purpose,expiresInSec:600});
    }
    if(body.action==='verify'){
      const otp=String(body.otp||'').trim();
      if(!st.otpHash||!st.otpExp||now>st.otpExp)
        return res.status(400).json({error:'OTP-এর মেয়াদ শেষ বা OTP পাঠানো হয়নি — নতুন OTP পাঠান।'});
      if((st.otpAttempts||0)>=5){
        await writeDoc(at,path,{...st,otpHash:null,otpSalt:null,otpExp:0,pendingPurpose:null});
        return res.status(429).json({error:'৫ বার ভুল OTP — OTP বাতিল। নতুন OTP পাঠান।'});
      }
      if(!eq(hash(st.otpSalt||'',otp),st.otpHash)){
        await writeDoc(at,path,{...st,otpAttempts:(st.otpAttempts||0)+1});
        return res.status(400).json({error:'OTP ভুল।'});
      }
      const next={...st,otpHash:null,otpSalt:null,otpExp:0,otpAttempts:0,pendingPurpose:null};
      if(st.pendingPurpose==='enable') next.enabled=true;
      if(st.pendingPurpose==='disable') next.enabled=false;
      await writeDoc(at,path,next);
      return res.status(200).json({ok:true,verified:true,purpose:st.pendingPurpose||'login',
        enabled:effective(next),ownEnabled:!!next.enabled});
    }
    if(body.action==='admin-set'){
      if(!isAdmin) return res.status(403).json({error:'শুধু admin-এর জন্য'});
      const email=String(body.email||'').trim().toLowerCase();
      const mode=['force-on','force-off','none','reset'].includes(body.mode)?body.mode:'';
      if(!email||!mode) return res.status(400).json({error:'user email ও mode দিন।'});
      const uid=await lookupUidByEmail(at,email);
      if(!uid) return res.status(404).json({error:'ওই email-এর user পাওয়া যায়নি।'});
      const p2='twoFactor/'+uid;
      const st2=await readDoc(at,p2);
      const next={...st2};
      if(mode==='reset'){ next.enabled=false; next.adminOverride='none';
        next.otpHash=null; next.otpSalt=null; next.otpExp=0; }
      else next.adminOverride=mode;
      await writeDoc(at,p2,next);
      return res.status(200).json({ok:true,email,enabled:effective(next),
        ownEnabled:!!next.enabled,adminOverride:next.adminOverride||'none'});
    }
    return res.status(400).json({error:'ভুল action'});
  }catch(e){
    console.error('two-factor fail '+(e.message||e));
    return res.status(e.setup?503:500).json({error:String(e.message||e),setup:!!e.setup,stage:e.stage||''});
  }
}
