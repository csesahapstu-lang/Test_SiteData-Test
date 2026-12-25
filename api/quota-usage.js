/* Turing exact Firestore usage — Vercel serverless (test z258, 2026-12-25)
   Browser estimate বাদ: Google Cloud Monitoring-এর নিজের document
   read/write/delete count (Firebase console Usage dashboard-এর একই
   metrics data) service account দিয়ে এনে Admin Panel-এ দেখায়।
   - Firestore read/write খরচ: শূন্য। এই endpoint Firestore ছোঁয়ই না;
     শুধু identitytoolkit admin যাচাই + monitoring.googleapis.com।
   - Monitoring API: মাসে প্রথম ১০ লাখ time series returned free;
     এখানে ৫ মিনিট server cache + client cache, Admin Panel খুললেই
     শুধু fetch — দিনে বড়জোর কয়েকশো call, free সীমার অনেক নিচে।
   - Metrics প্রতি মিনিটে sample, dashboard-এ আসতে সর্বোচ্চ ~৪ মিনিট
     দেরি হতে পারে (Google-এর নিজের সীমা)। Billing-এর হুবহু সংখ্যা
     Google API-তেও নেই; console dashboard-ও একই metrics দেখায়।
   - Service account-এর roles/monitoring.viewer লাগবে; না থাকলে
     403 আসবে আর client সেটা স্পষ্ট লিখে fallback estimate দেখাবে।
   Env: FIREBASE_SERVICE_ACCOUNT, FIREBASE_API_KEY (omega-তেই আছে)। */
import crypto from 'crypto';
export const config = { maxDuration: 60 };

const PROJECT = process.env.FIREBASE_PROJECT_ID || 'turing-83b2b';
const ADMIN_EMAIL = 'cse.saha.pstu@gmail.com';
const API_VER = 'quota-usage-z258';
let accessToken = '', accessExp = 0;
let cache = null, cacheAt = 0;
const CACHE_MS = 5 * 60 * 1000;

function b64url(x){return Buffer.from(x).toString('base64url')}
async function fetchT(url,opts,stage){
  const ctl=new AbortController();
  const t=setTimeout(()=>ctl.abort(),10000);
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
    scope:'https://www.googleapis.com/auth/monitoring.read'}));
  const sig=crypto.createSign('RSA-SHA256').update(head+'.'+body).sign(sa.private_key,'base64url');
  const r=await fetchT('https://oauth2.googleapis.com/token',{method:'POST',
    headers:{'Content-Type':'application/x-www-form-urlencoded'},
    body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:head+'.'+body+'.'+sig})},'service-token');
  if(!r.ok){ const e=new Error('service-token ধাপে ব্যর্থ (Google '+r.status+')'); e.stage='service-token'; e.status=r.status; throw e; }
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
/* Pacific মধ্যরাত (quota দিনের শুরু) UTC instant হিসেবে */
function quotaDayStart(now){
  const tz='America/Los_Angeles';
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
  let guess=Date.parse(parts+'T00:00:00Z');
  for(let i=0;i<3;i++){
    const la=new Date(new Date(guess).toLocaleString('en-US',{timeZone:tz}));
    const utc=new Date(new Date(guess).toLocaleString('en-US',{timeZone:'UTC'}));
    const off=utc-la;
    const target=Date.parse(parts+'T00:00:00Z')+off;
    if(target===guess) break;
    guess=target;
  }
  return new Date(guess);
}
async function metricSum(at,metric,start,end){
  const q=new URLSearchParams({
    filter:'metric.type="firestore.googleapis.com/document/'+metric+'"',
    'interval.startTime':start.toISOString(),
    'interval.endTime':end.toISOString(),
    'aggregation.alignmentPeriod':'3600s',
    'aggregation.perSeriesAligner':'ALIGN_SUM',
    'aggregation.crossSeriesReducer':'REDUCE_SUM',
    view:'FULL'
  });
  const r=await fetchT('https://monitoring.googleapis.com/v3/projects/'+PROJECT+'/timeSeries?'+q.toString(),
    {headers:{Authorization:'Bearer '+at}},'monitoring');
  if(!r.ok){
    let detail=''; try{ const j=await r.json(); detail=(j.error&&j.error.message)||''; }catch(e){}
    const er=new Error('monitoring ধাপে ব্যর্থ (Google '+r.status+')'+(detail?' — '+detail.slice(0,200):''));
    er.stage='monitoring'; er.status=r.status; throw er;
  }
  const j=await r.json(); let sum=0;
  for(const ts of (j.timeSeries||[])){
    for(const p of (ts.points||[])){
      const v=p.value||{};
      sum+=Number(v.int64Value!=null?v.int64Value:(v.doubleValue||0));
    }
  }
  return sum;
}
async function usage(){
  if(cache && Date.now()-cacheAt<CACHE_MS) return {...cache,cached:true};
  const at=await serviceToken();
  const end=new Date(); const start=quotaDayStart(end);
  const [r,w,x]=await Promise.all([
    metricSum(at,'read_count',start,end),
    metricSum(at,'write_count',start,end),
    metricSum(at,'delete_count',start,end)
  ]);
  cache={ok:true,api:API_VER,read:r,write:w,del:x,
    quotaDayStart:start.toISOString(),asOf:end.toISOString(),
    limits:{read:50000,write:20000,del:20000}};
  cacheAt=Date.now();
  return {...cache,cached:false};
}
function cors(res){
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type');
  res.setHeader('X-Turing-Api',API_VER);
  res.setHeader('Cache-Control','no-store');
}
export default async function handler(req,res){
  cors(res);
  if(req.method==='OPTIONS'){ res.status(204).end(); return; }
  if(req.method!=='POST'){ res.status(405).json({ok:false,api:API_VER,error:'POST লাগবে'}); return; }
  let body={};
  try{
    const raw=typeof req.body==='string'?req.body:JSON.stringify(req.body||{});
    body=JSON.parse(raw||'{}');
    if(body.payload) body=JSON.parse(body.payload);
  }catch(e){ body={}; }
  try{
    if(body.action==='ping'){
      /* শুধু permission আছে কিনা — কোনো usage সংখ্যা নয় */
      try{ await usage(); res.status(200).json({ping:true,api:API_VER,monitoring:'ok'}); }
      catch(e){ res.status(200).json({ping:true,api:API_VER,monitoring:'error',stage:e.stage||'',status:e.status||0,detail:String(e.message||'').slice(0,300)}); }
      return;
    }
    const admin=await verifyAdmin(body.idToken||'');
    if(!admin){ res.status(403).json({ok:false,api:API_VER,error:'admin যাচাই হয়নি'}); return; }
    const u=await usage();
    res.status(200).json(u);
  }catch(e){
    res.status(200).json({ok:false,api:API_VER,stage:e.stage||'',status:e.status||0,
      error:e.message||'usage আনা যায়নি'});
  }
}
