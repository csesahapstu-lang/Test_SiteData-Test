import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';import crypto from 'node:crypto';
const DIR=new URL('../',import.meta.url).pathname;
const api=fs.readFileSync(DIR+'api/admin-device.js','utf8');
const client=fs.readFileSync(DIR+'js/admin-device.js','utf8');
const idx=fs.readFileSync(DIR+'index.html','utf8');

/* ---- server handler mock ---- */
const {privateKey}=crypto.generateKeyPairSync('rsa',{modulusLength:2048});
process.env.FIREBASE_SERVICE_ACCOUNT=JSON.stringify({
  client_email:'svc@test.iam.gserviceaccount.com',
  private_key:privateKey.export({type:'pkcs8',format:'pem'})});
process.env.FIREBASE_API_KEY='test-key';process.env.RESEND_API_KEY='test-resend';
let state={},mails=[],pwAt=Date.now()-86400000;
const devHash=id=>crypto.createHash('sha256').update('admin-device:'+id).digest('hex');
function fieldsOf(s){const f={};for(const k in s){if(s[k]==null)continue;
  f[k]=typeof s[k]==='number'?{integerValue:String(s[k])}:{stringValue:String(s[k])}}return f}
function stateOf(f){const o={};for(const k in f){const v=f[k];
  o[k]=('stringValue' in v)?v.stringValue:Number(v.integerValue)}return o}
global.fetch=async(url,opts={})=>{
  const u=String(url);let status=200,body={};
  if(u.includes('oauth2.googleapis.com'))body={access_token:'at',expires_in:3600};
  else if(u.includes('identitytoolkit'))body={users:[{emailVerified:true,
    email:'cse.saha.pstu@gmail.com',localId:'u1',passwordUpdatedAt:pwAt}]};
  else if(u.includes('firestore.googleapis.com')){
    if((opts.method||'GET')==='PATCH'){state=stateOf(JSON.parse(opts.body).fields)}
    else body={fields:fieldsOf(state)};
  }
  else if(u.includes('api.resend.com')){mails.push(JSON.parse(opts.body))}
  else status=404;
  const text=JSON.stringify(body);
  return {status,ok:status<300,text:async()=>text};
};
const handler=(await import(DIR+'api/admin-device.js')).default;
const jwt=authSec=>['x',Buffer.from(JSON.stringify({auth_time:authSec})).toString('base64url'),'y'].join('.');
async function call(body,authSec){
  let code=0,out=null;
  const res={setHeader(){},status(c){code=c;return this},
    json(j){out=j;return this},end(){return this}};
  await handler({method:'POST',headers:{},body:{idToken:jwt(authSec||Math.floor(Date.now()/1000)),
    deviceLabel:'Brave · Windows',...body}},res);
  return {code,out};
}
const BOUND='bound-device-id-0001',NEW='new-device-id-000002',BOUND2='bound-device-id-0002';
function seed(n){
  state={bound1Hash:devHash(BOUND),bound1At:111,bound1Label:'Brave · Android Subrata',
    bound1LastSeen:Date.now(),logJson:JSON.stringify([{t:111,ev:'bind',label:'Brave · Android',slot:1}])};
  if(n===2){state.bound2Hash=devHash(BOUND2);state.bound2At=222;
    state.bound2Label='Chrome · Windows';state.bound2LastSeen=Date.now()}
  mails=[];pwAt=Date.now()-86400000;
}
const otpFromMail=()=>{const m=mails[mails.length-1];return /OTP: (\d{6})/.exec(m.text)[1]};

test('version z337 + client pin',()=>{
  assert.match(fs.readFileSync(DIR+'js/ver.txt','utf8').trim(),/^2026\.12\.26z\d+$/,'version format');
  assert(/admin-device\.js\?v=2026\.12\.26z\d+/.test(idx));
  assert(api.includes("admin-device-z337"));
});

test('unbound check: no device list/history/details leak',async()=>{
  seed(1);
  const r=await call({action:'check',deviceId:NEW});
  assert.equal(r.code,200);assert.equal(r.out.trusted,false);
  assert.equal(r.out.count,1);assert.deepEqual(r.out.devices,[]);
  assert.deepEqual(r.out.log,[]);
  assert(!JSON.stringify(r.out).includes('Subrata'),'name leak');
  assert(!JSON.stringify(r.out).includes('Brave'),'label leak');
});

test('unbound cannot send remove OTP or rename',async()=>{
  seed(1);
  let r=await call({action:'send',mode:'remove',slot:1,deviceId:NEW,requestId:'r1'});
  assert.equal(r.code,403);assert.equal(mails.length,0,'no OTP mail');
  assert.deepEqual(r.out.devices,[]);
  r=await call({action:'rename',slot:1,name:'x',deviceId:NEW});
  assert.equal(r.code,403);assert.deepEqual(r.out.devices,[]);
});

test('unbound verify of pre-fix remove OTP is cancelled, binding intact',async()=>{
  seed(1);
  state.otpSalt='salt1';state.otpExp=Date.now()+600000;state.otpAttempts=0;
  state.otpHash=crypto.createHash('sha256').update('salt1:123456').digest('hex');
  state.pendingAction='remove';state.pendingSlot=1;state.pendingHash=devHash(NEW);
  const r=await call({action:'verify',otp:'123456',deviceId:NEW});
  assert.equal(r.code,403);
  assert.equal(state.bound1Hash,devHash(BOUND),'binding intact');
  assert(!state.otpHash,'otp cancelled');
});

test('bound device still sees list/history and can remove with OTP',async()=>{
  seed(1);
  let r=await call({action:'check',deviceId:BOUND});
  assert.equal(r.out.trusted,true);assert.equal(r.out.devices.length,1);
  assert.equal(r.out.log.length,1);
  r=await call({action:'send',mode:'remove',slot:1,deviceId:BOUND,requestId:'r2'});
  assert.equal(r.code,200);
  r=await call({action:'verify',otp:otpFromMail(),deviceId:BOUND});
  assert.equal(r.code,200);assert.equal(r.out.count,0);
  assert.deepEqual(r.out.devices,[],'self-removed: no list after');
});

test('2/2 full unbound: no list, add refused without details',async()=>{
  seed(2);
  let r=await call({action:'check',deviceId:NEW});
  assert.equal(r.out.count,2);assert.deepEqual(r.out.devices,[]);
  r=await call({action:'send',mode:'add',deviceId:NEW,requestId:'r3'});
  assert.equal(r.code,409);assert.deepEqual(r.out.devices,[]);
  assert(!JSON.stringify(r.out).includes('Chrome'));
});

test('add OTP still works when slot free',async()=>{
  seed(1);
  let r=await call({action:'send',mode:'add',deviceId:NEW,requestId:'r4'});
  assert.equal(r.code,200);
  r=await call({action:'verify',otp:otpFromMail(),deviceId:NEW});
  assert.equal(r.code,200);assert.equal(r.out.trusted,true);assert.equal(r.out.count,2);
});

test('client: unbound renders no list/history/remove, add only if slot free',()=>{
  assert(client.includes('var canRemove=state.trusted;'));
  assert(client.includes("state.known&&state.trusted?devicesHtml():''"));
  assert(client.includes("state.known&&state.trusted?logHtml():''"));
  assert(client.includes('state.count<state.max?btn('),'add only slot free');
  assert(client.includes('bound device থেকে আগে একটা binding remove করুন'),'full message');
  assert(!client.includes('আগে নিচ থেকে একটা remove'),'old remove hint gone');
  assert(client.includes('state.devices=state.trusted?(j.devices||[]):[]'));
  assert(!client.includes('reset-all'),'no unbind-all path in this batch');
  assert(!api.includes('reset-all'),'server has no unbind-all path');
});
