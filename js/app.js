const $=id=>document.getElementById(id),LV=()=>{const t=(typeof I18N!=='undefined'&&I18N[LANG])||{easy:'সহজ',mid:'মাঝারি',hard:'কঠিন',roleA:'অ্যাডমিন',roleU:'ইউজার',adminLogout:'লগআউট',adminLogin:'অ্যাডমিন লগইন',found:n=>n+'টি',readN:n=>n+'টি পড়া',starN:n=>n+'টি স্টার',revN:n=>n+'টি রিভিশন',localOn:'',showA:'উত্তর দেখান / লুকান',markRead:'পড়া হয়েছে মার্ক করুন',markedRead:'✓ পড়া হয়েছে',markRev:'🔁 রিভিশন মার্ক',markedRev:'🔁 রিভিশন দিতে হবে',starEmpty:'☆☆☆ স্টার',allCh:'সব অধ্যায়',allLv:'সব লেভেল',allSt:'সব স্ট্যাটাস',unread:'না পড়া',read:'পড়া হয়েছে',rev:'🔁 রিভিশন দিতে হবে',starAll:'স্টার',s3:'★★★',s2:'★★☆',s1:'★☆☆',search:'সার্চ',reset:'↺ রিসেট',more:'আরও',passPh:'পাসকোড',loginBtn:'লগইন',wrongPass:'ভুল',closeMenu:'বন্ধ',sugTitle:'দুর্বল টপিক',slow:'⏱ বেশি সময় (দুর্বল)',sugEmpty:'',sugHint:''};return[t.easy,t.mid,t.hard]};
let DB=[],CFG={adminHash:''},admin=false,S={read:{},star:{},time:{},rev:{},dis:{},rtag:{}},edit=null,limit=100,local=false,openTimers={},openAnswers=new Set();
function H(s){let h=5381;for(const c of s)h=((h<<5)+h+c.charCodeAt(0))|0;return String(h)}






const PW_ITER=600000,PW_MIN=10,ADM_IDLE_MS=15*60*1000,ADM_LOCK_KEY='itqa_adm_lock';
const HAS_SUBTLE=!!(typeof crypto!=='undefined'&&crypto.subtle&&crypto.getRandomValues);
function b64e(u){let s='';u.forEach(b=>s+=String.fromCharCode(b));return btoa(s)}
function b64d(s){const r=atob(s),u=new Uint8Array(r.length);for(let i=0;i<r.length;i++)u[i]=r.charCodeAt(i);return u}
function ctEq(a,b){if(a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a[i]^b[i];return d===0}
async function pbk(pw,salt,it,len){
 const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveBits']);
 return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:salt,iterations:it},k,len*8));
}
async function mkHash(pw){
 if(!HAS_SUBTLE)throw new Error('HTTPS required');                          
 const salt=crypto.getRandomValues(new Uint8Array(16));
 return 'pbkdf2$sha256$'+PW_ITER+'$'+b64e(salt)+'$'+b64e(await pbk(pw,salt,PW_ITER,32));
}
 
const hasPw=()=>String(CFG.adminHash||'').indexOf('pbkdf2$sha256$')===0;
async function verifyAdmin(pw){
 if(!hasPw())return{ok:false};
 if(!HAS_SUBTLE)return{ok:false,nosubtle:true};
 const p=String(CFG.adminHash).split('$');if(p.length!==5)return{ok:false};
 let it=+p[2],want,salt;try{want=b64d(p[4]);salt=b64d(p[3])}catch(e){return{ok:false}}
 if(!(it>0&&it<=5e6)||!want.length)return{ok:false};
 return{ok:ctEq(await pbk(pw,salt,it,want.length),want)};
}
function pwPolicy(p,en){
 const bad=['admin123','admin1234','password','password1','12345678','123456789','1234567890','qwertyuiop','itqa1234'],l=p.toLowerCase();
 if(p.length<PW_MIN)return en?'Use at least '+PW_MIN+' characters.':'কমপক্ষে '+PW_MIN+' অক্ষরের পাসকোড দিন।';
 if(!/\p{L}/u.test(p)||!/\p{Nd}/u.test(p))return en?'Include at least one letter and one digit.':'অন্তত একটি অক্ষর ও একটি সংখ্যা রাখুন।';
 if(bad.some(w=>l.indexOf(w)>=0))return en?'That password is too common.':'এই পাসকোড খুব সাধারণ — অন্যটি দিন।';
 return '';
}
function admLockGet(){try{return JSON.parse(localStorage.getItem(ADM_LOCK_KEY)||'{}')||{}}catch(e){return{}}}
function admLockLeft(){return Math.max(0,Math.ceil(((+admLockGet().until||0)-Date.now())/1000))}
function admFail(){
 const n=(+admLockGet().n||0)+1,sec=n>=3?Math.min(900,30*Math.pow(2,n-3)):0;
 try{localStorage.setItem(ADM_LOCK_KEY,JSON.stringify({n:n,until:sec?Date.now()+sec*1000:0}))}catch(e){}
 return{n:n,sec:sec};
}
function admOk(){try{localStorage.removeItem(ADM_LOCK_KEY)}catch(e){}}
function admLockMsg(s,en){const t=s>=60?Math.ceil(s/60)+(en?' min':' মিনিট'):s+(en?' s':' সেকেন্ড');
 return en?'Too many wrong attempts. Try again in '+t+'.':'অনেকবার ভুল হয়েছে। '+t+' পরে আবার চেষ্টা করুন।'}
function admNote(msg){
 try{let b=document.getElementById('admNote');
  if(!b){b=document.createElement('div');b.id='admNote';b.setAttribute('role','status');
   b.style.cssText='position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:rgba(20,20,25,.92);color:#fff;padding:10px 16px;border-radius:999px;font-size:14px;z-index:2147483000;max-width:88vw;text-align:center;pointer-events:none';
   document.body.appendChild(b)}
  b.textContent=msg;b.style.display='block';clearTimeout(b._t);b._t=setTimeout(()=>{b.style.display='none'},4000)}catch(e){}
}
let _admT=null;
function admIdleArm(){
 clearTimeout(_admT);if(!admin)return;
 _admT=setTimeout(()=>{if(!admin)return;admin=false;edit=null;try{mcqEdit=null}catch(e){}
  try{render();if(mcqMode)renderMcq()}catch(e){}
  admNote(LANG==='en'?'Admin session ended (inactive).':'নিষ্ক্রিয় থাকায় অ্যাডমিন সেশন বন্ধ হয়েছে।')},ADM_IDLE_MS);
}
['click','keydown','touchstart','input'].forEach(ev=>document.addEventListener(ev,admIdleArm,true));
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const strip=h=>String(h).replace(/<[^>]+>/g,' ');
function clean(html){const d=new DOMParser().parseFromString(html,'text/html');d.querySelectorAll('script,iframe,object,embed,link,meta,style').forEach(e=>e.remove());d.querySelectorAll('*').forEach(e=>{for(const a of [...e.attributes]){if(/^on/i.test(a.name)||/^\s*javascript:/i.test(a.value))e.removeAttribute(a.name)}});return d.body.innerHTML}
 
var IDB_NAME='itqa-store-v1',IDB_ST='kv',ADM_KEY='itqa_adm',_idbP=null;
function idbOpen(){if(_idbP)return _idbP;_idbP=new Promise(function(res,rej){try{var r=indexedDB.open(IDB_NAME,1);r.onupgradeneeded=function(){r.result.createObjectStore(IDB_ST)};r.onsuccess=function(){res(r.result)};r.onerror=function(){rej(r.error)};r.onblocked=function(){rej(new Error('blocked'))}}catch(e){rej(e)}});_idbP.catch(function(){_idbP=null});return _idbP}
function idbGet(k){return idbOpen().then(function(db){return new Promise(function(res,rej){var q=db.transaction(IDB_ST,'readonly').objectStore(IDB_ST).get(k);q.onsuccess=function(){res(q.result)};q.onerror=function(){rej(q.error)}})})}
function idbPut(k,v){return idbOpen().then(function(db){return new Promise(function(res,rej){var t=db.transaction(IDB_ST,'readwrite');t.objectStore(IDB_ST).put(v,k);t.oncomplete=function(){res(true)};t.onerror=t.onabort=function(){rej(t.error||new Error('idb'))}})})}
function idbDel(k){return idbOpen().then(function(db){return new Promise(function(res,rej){var t=db.transaction(IDB_ST,'readwrite');t.objectStore(IDB_ST).delete(k);t.oncomplete=function(){res(true)};t.onerror=t.onabort=function(){rej(t.error||new Error('idb'))}})})}
var _idbFailAt=0;
function saveDB(){
 try{if(CFG.adminHash)localStorage.setItem(ADM_KEY,CFG.adminHash);else localStorage.removeItem(ADM_KEY)}    
 catch(e){alert('সেভ করা যায়নি (স্টোরেজ ভরা বা বন্ধ)।');return false}
 local=true;
 idbPut('itqa_db',{questions:DB,base:REMOTE_FP}).catch(function(){
  var n=Date.now();if(n-_idbFailAt>15000){_idbFailAt=n;alert('প্রশ্ন সেভ করা যায়নি (ব্রাউজার ডেটাবেস বন্ধ বা ফোনের জায়গা শেষ)। প্রাইভেট মোড বন্ধ করুন বা জায়গা খালি করুন।')}});
 return true}
function saveMarks(){try{S.lastRead=S.lastRead||{};S.time=S.time||{};S.read=S.read||{};S.star=S.star||{};S.rev=S.rev||{};S.dis=S.dis||{};S.rtag=S.rtag||{};localStorage.setItem('itqa',JSON.stringify({read:S.read,star:S.star,rev:S.rev,dis:S.dis,rtag:S.rtag,v2:S.v2,time:S.time,lastRead:S.lastRead}))}catch(e){}}
const MAX_READ_SEC=600;
const REM_KEY='itqa_reminisce';
let REM={date:'',entries:[]};
function localDayKey(d=new Date()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function localClock(ts){return new Date(ts).toLocaleTimeString(LANG==='en'?'en-US':'bn-BD',{hour:'2-digit',minute:'2-digit',second:'2-digit'})}
function ensureRemDay(){const today=localDayKey();if(REM.date!==today){Object.keys(openTimers).forEach(k=>delete openTimers[k]);openAnswers.clear();archiveRem(REM);REM={date:today,entries:[]};saveRem();renderRem();}}
function loadRem(){try{const r=JSON.parse(localStorage.getItem(REM_KEY)||'null');if(r&&r.date&&r.date!==localDayKey()&&Array.isArray(r.entries))archiveRem(r);REM=(r&&r.date===localDayKey()&&Array.isArray(r.entries))?r:{date:localDayKey(),entries:[]};}catch(e){REM={date:localDayKey(),entries:[]}}}
function saveRem(){try{localStorage.setItem(REM_KEY,JSON.stringify(REM))}catch(e){}}
let REM_ORDER='desc';try{REM_ORDER=localStorage.getItem('itqa_rem_order')==='asc'?'asc':'desc'}catch(e){}
function renderRem(){const d=$('remDate'),s=$('remSummary'),l=$('remLogs'),sel=$('remOrder');if(!d||!s||!l)return;if(sel)sel.value=REM_ORDER;d.textContent=new Date().toLocaleDateString(LANG==='en'?'en-US':'bn-BD',{month:'short',day:'numeric'});const es=REM.entries||[],now=Date.now(),active=Object.keys(openTimers).map(id=>{const start=openTimers[id],seconds=Math.max(0,(now-start)/1000),q=DB.find(x=>x.id===id);return{id,question:q?strip(q.q).trim():id,start:localClock(start),end:LANG==='en'?'In progress':'চলছে',seconds,startAt:start,active:true}}),total=es.reduce((a,x)=>a+(+x.seconds||0),0)+active.reduce((a,x)=>a+x.seconds,0);s.textContent=(LANG==='en'?'Today: ':'আজ: ')+(es.length+active.length)+(LANG==='en'?' sessions · ':'টি সেশন · ')+fmtTime(total);const completed=es.map((x,i)=>({...x,_order:i,_time:+(x.endAt||x.startAt||0)})),items=completed.concat(active.map((x,i)=>({...x,_order:es.length+i,_time:x.startAt})));items.sort((a,b)=>{const diff=a._time&&b._time?a._time-b._time:a._order-b._order;return REM_ORDER==='asc'?diff:-diff});const rows=items.map(x=>'<div style="padding:8px 0;border-bottom:1px solid var(--border)"><b>'+esc(x.question||x.id)+'</b><div class="meta" style="margin:2px 0">'+esc(x.start)+' – '+esc(x.end)+' · '+fmtTime(x.seconds)+'</div></div>');l.innerHTML=rows.length?rows.join(''):'<div class="meta">'+(LANG==='en'?'No study logs yet. Open an answer to start tracking.':'এখনো কোনো পড়ার লগ নেই। উত্তর খুললে সময় গণনা শুরু হবে।')+'</div>'}
function addRemLog(id,start,end,seconds){ensureRemDay();const q=DB.find(x=>x.id===id);if(seconds>0)REM.entries.push({id,question:q?strip(q.q).trim():id,start:localClock(start),end:localClock(end),startAt:start,endAt:end,seconds:Math.round(seconds)});saveRem();renderRem();}
function fmtStamp(ms){const d=new Date(+ms);if(isNaN(d))return'';const M=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];let h=d.getHours();const ap=h>=12?'PM':'AM';h=h%12||12;return d.getDate()+' '+M[d.getMonth()]+' '+h+'.'+String(d.getMinutes()).padStart(2,'0')+' '+ap}
function lastReadOf(id){if(S.lastRead&&S.lastRead[id])return S.lastRead[id];try{const es=(typeof REM!=='undefined'&&REM&&REM.entries)||[];for(let i=es.length-1;i>=0;i--)if(es[i].id===id&&es[i].endAt)return es[i].endAt}catch(e){}return 0}
function fmtTime(sec){sec=Math.round(+sec||0);if(sec<60)return sec+'সে';const m=Math.floor(sec/60),s=sec%60;return m+'মি'+(s?' '+s+'সে':'')}
function stopTimer(id){openAnswers.delete(id);if(!openTimers[id])return;const start=openTimers[id],end=Date.now(),elapsed=(end-start)/1000;delete openTimers[id];addRemLog(id,start,end,elapsed);S.time=S.time||{};
 S.time[id]=Math.min(MAX_READ_SEC,(S.time[id]||0)+elapsed);
 S.lastRead=S.lastRead||{};S.lastRead[id]=end;
 if(S.dis)delete S.dis[id];
 saveMarks()}
function stopAllTimers(){Object.keys(openTimers).forEach(stopTimer);openAnswers.clear()}
function startTimer(id){if((S.time[id]||0)>=MAX_READ_SEC)return;if(!openTimers[id])openTimers[id]=Date.now();openAnswers.add(id)}
 
var MAX_RUNNING_TIMERS=3;
function limitRunningTimers(keepId){var ids=Object.keys(openTimers);while(ids.length>MAX_RUNNING_TIMERS){var oldest=null;ids.forEach(function(k){if(k===keepId)return;if(oldest===null||openTimers[k]<openTimers[oldest])oldest=k});if(oldest===null)break;stopTimer(oldest);openAnswers.add(oldest);ids=Object.keys(openTimers)}}
function isAutoRev(id,avg){const t=+(S.time&&S.time[id]||0);if(!t)return false;if(avg===undefined)avg=avgReadTime();return t>=MAX_READ_SEC||(avg>0&&t>avg*1.6)}
var RTAGS=[{k:'deep',n:'Deep Concept',i:'🧠',tip:'তত্ত্বটি বুঝতে সমস্যা হচ্ছে'},{k:'mem',n:'High Memory',i:'🔁',tip:'বারবার মুখস্থ করতে হয় বা ভুলে যান'},{k:'conf',n:'Confusing Terms',i:'🔀',tip:'কাছাকাছি দুটি টার্মে প্যাঁচ লাগে'},{k:'solve',n:'Solve Needed',i:'✍️',tip:'গাণিতিক/লজিক্যাল সমস্যা — নিজে হাতে সমাধান করুন'}];
function isRev(id,avg){return !!S.rev[id]||(isAutoRev(id,avg)&&!(S.dis&&S.dis[id]))}
function avgReadTime(){const vals=Object.values(S.time||{}).filter(v=>v>0);if(!vals.length)return 0;return vals.reduce((a,b)=>a+b,0)/vals.length}
setInterval(function(){ensureRemDay();Object.keys(openTimers).forEach(function(id){var elapsed=(Date.now()-openTimers[id])/1000;var total=(S.time[id]||0)+elapsed;if(total>=MAX_READ_SEC){S.time[id]=MAX_READ_SEC;(S.lastRead=S.lastRead||{})[id]=Date.now();addRemLog(id,openTimers[id],Date.now(),elapsed);delete openTimers[id];if(S.dis)delete S.dis[id];saveMarks();try{render()}catch(e){}}});try{renderRem()}catch(e){}},1000);


var REMOTE_FP=null;
 
 
var JST={files:{},src:{q:'none',m:'builtin'},phase:'idle',open:false,dismissed:false};
var JST_NAMES=['questions-py.json','questions-cm.json','mcqs.json'];
function jstEn(){try{return LANG==='en'}catch(e){return false}}
function jstSet(n,st,info){JST.files[n]={st:st,info:info==null?'':info};try{jstRender()}catch(e){}}
function jstNum(x){try{return (+x).toLocaleString(jstEn()?'en':'bn-BD')}catch(e){return String(x)}}
 
var JC_NAME='itqa-json-v1',JC_TO=9000;
function jcUrl(n){return new URL('__itqa_json/'+n,location.href).href}
async function jcGet(n){
 try{if(!window.caches)return null;const c=await caches.open(JC_NAME),r=await c.match(jcUrl(n));
  if(!r)return null;return{text:await r.text(),ts:+r.headers.get('x-itqa-ts')||0}}catch(e){return null}
}
async function jcPut(n,text){
 try{if(!window.caches)return;const c=await caches.open(JC_NAME);
  await c.put(jcUrl(n),new Response(text,{headers:{'Content-Type':'application/json','x-itqa-ts':String(Date.now())}}))}catch(e){}
}
function jcRace(p,ms){
 return new Promise(function(res,rej){var t=setTimeout(function(){rej(new Error('timeout'))},ms);
  p.then(function(v){clearTimeout(t);res(v)},function(e){clearTimeout(t);rej(e)})});
}
function jcValid(n,t){try{var j=JSON.parse(t),has=function(a){return Array.isArray(a)&&a.length>0};
 if(n==='mcqs.json')return has(j)||has(j&&j.mcqs);return has(j&&j.questions)}catch(e){return false}}
async function jcLoad(n){
 if(window.ITQA_DATA_SOURCE==='firebase'&&window.ITQA_DATA_LOADER){
  

  try{var ft=await window.ITQA_DATA_LOADER(n);
   return ft!=null?{text:ft,from:'net'}:{text:null,from:'none',err:'net'}}
  catch(e){return{text:null,from:'none',err:'net'}}
 }
 var err=null,text=null;
 for(var a=0;a<2&&text==null&&err!=='http';a++){            
  try{text=await jcRace(fetchRemote(n),JC_TO);if(text==null)err='http'}
  catch(e){err='net';if(a===0)await new Promise(function(r){setTimeout(r,700)})}
 }
 if(text!=null){
  var ok=jcValid(n,text);
  if(ok){jcPut(n,text);return{text:text,from:'net'}}          
  var c0=await jcGet(n);                                       
  return c0?{text:c0.text,from:'cache',ts:c0.ts,err:'invalid'}:{text:text,from:'net',err:'invalid'};
 }
 var c=await jcGet(n);
 return c?{text:c.text,from:'cache',ts:c.ts,err:err}:{text:null,from:'none',err:err};
}
async function jstFetch(n){
 var r=await jcLoad(n);
 if(r.from==='cache'){JST.files[n]={st:'cache',info:{ts:r.ts,why:r.err}};try{jstRender()}catch(e){}}
 else if(r.text==null)jstSet(n,'fail',r.err==='net'?'net':'http');
 else jstSet(n,'got');
 return r.text;
}
async function jcClear(){try{if(window.caches)await caches.delete(JC_NAME)}catch(e){}}
function jstDate(ts){
 try{return ts?new Date(ts).toLocaleString(jstEn()?'en':'bn-BD',{dateStyle:'medium',timeStyle:'short'}):''}catch(e){return ''}
}
function jstCheck(n,t,kind){
 if(t==null)return null;
 try{const j=JSON.parse(t);
  const c=kind==='m'?(Array.isArray(j)?j.length:(j&&Array.isArray(j.mcqs)?j.mcqs.length:0)):(j&&Array.isArray(j.questions)?j.questions.length:0);
  var pv=JST.files[n];
  if(pv&&pv.st==='cache'){JST.files[n]={st:'cache',info:pv.info,count:c};try{jstRender()}catch(e){}}
  else jstSet(n,'ok',c);
  return j}
 catch(e){jstSet(n,'invalid');return null}
}


var JST_PCT=1,JST_TICK=null;
function jstPctTarget(){
 var names=Object.keys(JST.files);if(!names.length)return 1;
 var done=names.filter(function(n){return JST.files[n].st!=='loading'}).length;
 if(JST.phase==='done')return 100;
 return [28,61,92][Math.min(done,2)]||92;
}
function jstPctPaint(){
 var el=document.getElementById('jsonStatus');if(!el)return;
 var p=Math.max(1,Math.min(100,Math.round(JST_PCT)));
 var bn=function(x){return jstEn()?String(x):String(x).replace(/\d/g,function(d){return '০১২৩৪৫৬৭৮৯'[+d]})};
 var lab=el.querySelector('.jload-lab'),fill=el.querySelector('.jbar-fill'),bar=el.querySelector('.jbar');
 if(lab)lab.textContent=(jstEn()?'Loading questions… ':'প্রশ্ন লোড হচ্ছে… ')+bn(p)+'%';
 if(fill)fill.style.width=p+'%';
 if(bar)bar.setAttribute('aria-valuenow',String(p));
 try{if(window.__tsp)window.__tsp.data(p)}catch(e){}
}
function jstTick(){
 if(JST_TICK)return;
 JST_TICK=setInterval(function(){
  var t=jstPctTarget();
  if(JST_PCT<t)JST_PCT=Math.min(t,JST_PCT+Math.max(0.6,(t-JST_PCT)*0.14));
  jstPctPaint();
  if(JST.phase==='done'&&JST_PCT>=100){clearInterval(JST_TICK);JST_TICK=null}
 },110);
}
function jstRender(){
 var el=document.getElementById('jsonStatus');if(!el)return;
 if(JST.dismissed&&JST.phase==='done'){el.hidden=true;return}
 var en=jstEn(),fs=JST.files,names=Object.keys(fs);
 var T=function(b,e){return en?e:b};
 var bad=names.filter(function(n){return fs[n].st==='fail'||fs[n].st==='invalid'});
 var pending=names.filter(function(n){return fs[n].st==='loading'}).length;
 var cached=names.filter(function(n){return fs[n].st==='cache'});
 var cls,msg,retry=false;
 if(JST.phase!=='done'){
  cls='load';
  msg='<span class="jload-lab"></span><span class="jbar" role="progressbar" aria-valuemin="1" aria-valuemax="100" aria-valuenow="1"><span class="jbar-fill"></span></span>';
 }else if(!bad.length&&JST.src.q!=='seed'&&cached.length){
  cls='warn';retry=true;
  var ts=Math.min.apply(null,cached.map(function(n){return fs[n].info.ts||Date.now()}));
  var off2=(typeof navigator!=='undefined'&&navigator.onLine===false),dt=jstDate(ts);
  msg=T('💾 '+(off2?'ইন্টারনেট নেই':'সার্ভার পাওয়া যায়নি')+' — শেষবার সফলভাবে লোড করা কপি ব্যবহার হচ্ছে'+(dt?' ('+dt+')':''),
        '💾 '+(off2?'Offline':'Server unreachable')+' — using the last successfully loaded copy'+(dt?' ('+dt+')':''));
 }else if(bad.length||JST.src.q==='none'){
  cls='warn';retry=true;
  var off=(typeof navigator!=='undefined'&&navigator.onLine===false);
  var qs=JST.src.q==='local'?T('এই ডিভাইসের সেভ করা কপি','this device’s saved copy'):JST.src.q==='server'?T('সার্ভার','server'):T('login করলে আসবে','available after login');
  var ms=JST.src.m==='server'?T('সার্ভার','server'):T('built-in সেট','built-in set');
  msg=T('⚠️ সব প্রশ্ন লোড হয়নি'+(off?' (ইন্টারনেট নেই)':'')+' — প্রশ্ন: '+qs+' · MCQ: '+ms,
        '⚠️ Not all questions loaded'+(off?' (offline)':'')+' — Questions: '+qs+' · MCQ: '+ms);
 }else{
  cls='ok';JST_PCT=100;
  msg='<span class="jload-lab"></span><span class="jbar" role="progressbar" aria-valuemin="1" aria-valuemax="100" aria-valuenow="100"><span class="jbar-fill"></span></span>'
   +'<span class="jok">✓ '+T('সার্ভার থেকে সর্বশেষ ডেটা লোড হয়েছে','Latest data loaded from the server')+(JST.src.q==='local'?T(' · এই ডিভাইসের অ্যাডমিন কপি ব্যবহার হচ্ছে',' · using this device’s admin copy'):'')+'</span>';
 }
 el.className='jstat '+cls;el.hidden=false;
 el.innerHTML='<div class="jrow"><span class="jmsg">'+msg+'</span><span class="jact">'
  +(retry?'<button type="button" data-ja="retry">↻ '+T('আবার চেষ্টা','Retry')+'</button>':'')
  +(JST.phase==='done'?'<button type="button" data-ja="x" aria-label="close">×</button>':'')
  +'</span></div>';
 if(JST.phase!=='done'){jstTick();jstPctPaint()}
 else if(cls==='ok'){JST_PCT=100;jstPctPaint()}
}
(function(){
 var el=document.getElementById('jsonStatus');if(!el)return;
 el.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-ja]');if(!b)return;
  var a=b.getAttribute('data-ja');
  if(a==='retry')location.reload();
  else if(a==='det'){JST.open=!JST.open;jstRender()}
  else if(a==='x'){JST.dismissed=true;el.hidden=true}
 });
})();
function jstDone(){
 Object.keys(JST.files).forEach(function(n){if(JST.files[n].st==='loading')JST.files[n]={st:'fail',info:'net'}});
 JST.phase='done';try{if(window.__tsp)window.__tsp.data(100)}catch(e){}jstRender();
 var el=document.getElementById('jsonStatus');
 if(el&&el.classList.contains('ok')){
  var tries=0;(function w(){
   var g=document.getElementById('authGate'),cs=g?getComputedStyle(g):null;
   var gone=!g||g.hidden||cs.display==='none'||cs.visibility==='hidden';
   if(gone||++tries>50)setTimeout(function(){if(!JST.open&&el.classList.contains('ok'))el.hidden=true},6000);
   else setTimeout(w,300);
  })();
 }
}
async function fetchRemote(name){
 if(window.ITQA_DATA_SOURCE==='firebase'&&window.ITQA_DATA_LOADER)return window.ITQA_DATA_LOADER(name);
 let r=null;
 try{if(/\.github\.io$/.test(location.hostname)){const repo=location.pathname.split('/')[1];if(repo){const rr=await fetch('https://raw.githubusercontent.com/'+location.hostname.split('.')[0]+'/'+repo+'/main/'+name+'?t='+Date.now(),{cache:'no-store'});if(rr.ok)r=rr}}}catch(e){}
 if(!r)r=await fetch(name,{cache:'no-cache'});    
 return r.ok?await r.text():null}
function mergeMcqs(a){if(!Array.isArray(a))return;const ix=new Map();MCQ_DB.forEach(function(x,i){ix.set(x.id,i)});a.forEach(function(x){if(!x||!x.id)return;if(ix.has(x.id))MCQ_DB[ix.get(x.id)]=x;else{ix.set(x.id,MCQ_DB.length);MCQ_DB.push(x)}})}
async function load(){
 let data=null;  
 JST.phase='loading';JST.files={};JST_NAMES.forEach(function(n){jstSet(n,'loading')});
 try{
  const nul=function(){return null};
  const rs=await Promise.all([jstFetch('questions-py.json'),jstFetch('questions-cm.json'),jstFetch('mcqs.json')]);
  let tq=rs[0];const tc=rs[1],tm=rs[2];
  jstCheck('questions-py.json',tq,'q');jstCheck('questions-cm.json',tc,'q');jstCheck('mcqs.json',tm,'m');
  if(tq){const j=JSON.parse(tq);let fp=tq,qs=Array.isArray(j.questions)?j.questions:null;
   if(tc){try{const c=JSON.parse(tc);if(qs&&Array.isArray(c.questions)){qs=qs.concat(c.questions);fp=tq+tc}else qs=null}catch(e){qs=null}}else if(!j.__legacy)fp=null;
   if(fp)REMOTE_FP=fp.length+':'+H(fp);
   if(qs){j.questions=qs;data=j;JST.src.q='server'}
   if(Array.isArray(j.examWise))window.EXT_EXAM=j.examWise;if(j&&j.syllabus&&typeof j.syllabus==='object')window.EXT_SYL=j.syllabus;if(Array.isArray(j.mcqs))mergeMcqs(j.mcqs)}
  else{const t0=((await jcLoad('questions.json').catch(nul))||{}).text;if(t0){const j=JSON.parse(t0);REMOTE_FP=t0.length+':'+H(t0);if(Array.isArray(j.questions)){data=j;JST.src.q='server';jstSet('questions-py.json','legacy');if(!JST.files['questions-cm.json']||JST.files['questions-cm.json'].st!=='ok')jstSet('questions-cm.json','legacy')}if(Array.isArray(j.examWise))window.EXT_EXAM=j.examWise;if(j.syllabus&&typeof j.syllabus==='object')window.EXT_SYL=j.syllabus;if(Array.isArray(j.mcqs))mergeMcqs(j.mcqs)}}
  if(tm){try{const m=JSON.parse(tm);mergeMcqs(Array.isArray(m)?m:m&&m.mcqs);JST.src.m='server'}catch(e){}}
 }catch(e){}
 try{
  let j=null;
  try{j=await idbGet('itqa_db')}catch(e){}
  if(!j){    
   try{const l=localStorage.getItem('itqa_db');
    if(l){const o=JSON.parse(l);
     if(o&&Array.isArray(o.questions)){
      if(o.adminHash&&!localStorage.getItem(ADM_KEY))localStorage.setItem(ADM_KEY,o.adminHash);
      await idbPut('itqa_db',{questions:o.questions,base:o.base});j=o;localStorage.removeItem('itqa_db')}}}catch(e){}
  }
  try{const lb=localStorage.getItem('itqa_db_backup');if(lb){const o=JSON.parse(lb);await idbPut('itqa_db_backup',{questions:o.questions,base:o.base});localStorage.removeItem('itqa_db_backup')}}catch(e){}
  if(j&&Array.isArray(j.questions)){
   if(REMOTE_FP&&j.base!==REMOTE_FP){try{await idbPut('itqa_db_backup',{questions:j.questions,base:j.base});await idbDel('itqa_db')}catch(e){}}
   else{data=j;local=true;JST.src.q='local'}}
 }catch(e){}
 if(!data)data={questions:[]};
 try{const m=localStorage.getItem('itqa');if(m)S=JSON.parse(m)}catch(e){}
 S.read=S.read||{};S.star=S.star||{};S.rev=S.rev||{};S.dis=S.dis||{};S.rtag=(S.rtag&&typeof S.rtag==='object'&&!Array.isArray(S.rtag))?S.rtag:{};S.time=(S.time&&typeof S.time==='object'&&!Array.isArray(S.time))?S.time:{};S.lastRead=(S.lastRead&&typeof S.lastRead==='object'&&!Array.isArray(S.lastRead))?S.lastRead:{};
 if(!S.v2){  
  Object.keys(S.rev).forEach(function(k){if(+S.time[k]>0)delete S.rev[k]});
  S.v2=1;
 }
 {let ah=null;try{ah=localStorage.getItem(ADM_KEY)}catch(e){}ah=ah||data.adminHash||'';CFG.adminHash=String(ah).indexOf('pbkdf2$sha256$')===0?String(ah):''}DB=data.questions;
 try{if(Array.isArray(window.EXT_EXAM)&&window.EXT_EXAM.length&&!DB.some(function(x){return x&&x.sec==='ex'})){
  var chn={};DB.forEach(function(x){if(x&&x.ch!=null&&!chn[x.ch])chn[x.ch]=x.chapter});
  var seen=new Set(DB.map(function(x){return x.id}));
  window.EXT_EXAM.forEach(function(e){if(!e||!e.q||seen.has(e.id))return;
   var ex=(Array.isArray(e.exams)&&e.exams.length)?e.exams.slice():(e.exam?[e.exam]:[]);
   DB.push({id:e.id,ch:e.ch,chapter:chn[e.ch]||e.chapter||'',q:e.q,a:e.a||'',d:0,tags:e.topic?[e.topic]:[],src:'py',sec:'ex',exam:ex})})}}catch(e){}
 try{jstDone()}catch(e){}
 init()}
function chapters(){const m=new Map();DB.forEach(x=>m.set(x.ch,x.chapter));return [...m]}
function init(){const o=chapters().map(([n,t])=>'<option value="'+n+'">'+n+'. '+esc(t)+'</option>').join('');
 $('ch').innerHTML='<option value="0">সব অধ্যায়</option>'+o;$('nch').innerHTML=o;$('uch').innerHTML='<option value="0">সব অধ্যায়</option>'+o;uInit();
 $('ch').onchange=()=>{limit=100;render()};['df','st'].forEach(i=>{$(i).oninput=()=>{limit=100;render()}});
  
 {const se=$('s');
  se.oninput=()=>{clearTimeout(window._sDeb);window._sDeb=setTimeout(()=>{window._sDeb=null;limit=100;render()},200)};
  if(!se._dbn){se._dbn=1;['search','change'].forEach(ev=>se.addEventListener(ev,()=>{if(window._sDeb){clearTimeout(window._sDeb);window._sDeb=null;limit=100;render()}}))}}
 $('more').onclick=()=>{limit+=100;render()};
 $('adminBtn').onclick=()=>{if(admin){admin=false;edit=null;mcqEdit=null;blurK();render();if(mcqMode)renderMcq()}else{const g=$('lg');g.hidden=!g.hidden;$('lgm').textContent='';if(g.hidden)blurK();else $('lgp').focus()}};
 if(!window._lgMO){window._lgMO=1;try{new MutationObserver(function(){if($('lg').hidden&&_lgSetup){lgReset();$('lgp').value='';$('lgm').textContent=''}}).observe($('lg'),{attributes:true,attributeFilter:['hidden']})}catch(e){}}
 $('lgb').onclick=doLogin;$('lgp').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();doLogin()}};
 $('addBtn').onclick=addQ;$('exp').onclick=expJ;$('imp').onclick=()=>$('file').click();$('file').onchange=impJ;
 $('pw').onclick=()=>{const b=$('pwb');b.hidden=!b.hidden;$('pwm').textContent='';if(b.hidden)blurK();else $('opw').focus()};
 $('pws').onclick=savePw;$('npw').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();savePw()}};
 $('rst').onclick=()=>appConfirm('এই ব্রাউজারের সব অ্যাডমিন পরিবর্তন ও সেভ করা JSON ক্যাশ মুছে ফেলবেন? (আপনার পড়ার অগ্রগতি মুছবে না)','মুছুন',async()=>{try{localStorage.removeItem('itqa_db');localStorage.removeItem('itqa_db_backup');localStorage.removeItem(ADM_KEY)}catch(e){}try{await idbDel('itqa_db');await idbDel('itqa_db_backup')}catch(e){}await jcClear();location.reload()});
 $('list').onclick=onAct;applyTheme();applyLang();applyFont();render()}
const uLab=x=>(x.a?'✓ ':'○ ')+x.ch+'.'+(String(x.id).split('-')[1]||'')+' '+(x.q.length>70?x.q.slice(0,70)+'…':x.q);
function uList(){const v=+$('uch').value,e=$('uemp').checked,prev=$('uq').value,items=DB.filter(x=>keyW(x)===($('usrc')?$('usrc').value:'py')&&(!v||x.ch===v)&&(!e||!x.a));
 $('uq').innerHTML=items.map(x=>'<option value="'+esc(x.id)+'">'+esc(uLab(x))+'</option>').join('');
 if(items.some(x=>x.id===prev))$('uq').value=prev;
 $('ucount').textContent=items.length+'টি প্রশ্ন (✓ = উত্তর আছে, ○ = নেই)';uLoad()}
function uLoad(){const x=DB.find(i=>i.id===$('uq').value);$('umsg').textContent='';
 $('uqt').textContent=x?x.q:'কোনো প্রশ্ন পাওয়া যায়নি';$('ua').value=x?(x.a||''):'';$('ua').disabled=!x}
function uSave(next){const sel=$('uq'),x=DB.find(i=>i.id===sel.value);if(!x)return;
 x.a=clean($('ua').value.trim());saveDB();render();
 const o=sel.options[sel.selectedIndex];if(o)o.textContent=uLab(x);
 if(next&&sel.selectedIndex<sel.options.length-1){sel.selectedIndex++;uLoad();$('umsg').textContent='আগের উত্তর সেভ হয়েছে ✓'}
 else $('umsg').textContent='সেভ হয়েছে ✓'}
function uInit(){$('uch').onchange=uList;$('uemp').onchange=uList;$('uq').onchange=uLoad;
 $('usave').onclick=()=>uSave(false);$('unext').onclick=()=>uSave(true);$('udet').ontoggle=()=>{if($('udet').open)uList()}}
function blurK(){const a=document.activeElement;if(a&&a!==document.body&&a.blur)a.blur()}
let _lgBusy=false,_lgSetup=false;
function lgReset(){_lgSetup=false;const i=$('lgp'),b=$('lgb');if(i&&i._ph!=null)i.placeholder=i._ph;if(b&&b._tx!=null)b.textContent=b._tx}
function lgGrant(){const i=$('lgp');admin=true;i.value='';blurK();$('lg').hidden=true;$('lgm').textContent='';lgReset();admOk();admIdleArm();render();if(mcqMode)renderMcq()}
async function doLogin(){
 if(_lgBusy)return;
 const i=$('lgp'),m=$('lgm'),b=$('lgb'),en=LANG==='en',pw=i.value;
 m.style.color='var(--bad)';
 if((_lgSetup||!hasPw())&&!(window.ITQA_ADMIN_OK&&ITQA_ADMIN_OK())){m.textContent=en?'Sign in with an admin account first.':'আগে অ্যাডমিন অ্যাকাউন্টে সাইন ইন করুন।';return}
 if(!_lgSetup&&!hasPw()){
  const i2=$('lgp');if(!HAS_SUBTLE){m.textContent=en?'Open this page over HTTPS to log in.':'লগইন করতে পেজটি HTTPS-এ খুলুন।';return}
  i2._ph=i2._ph!=null?i2._ph:i2.placeholder;b._tx=b._tx!=null?b._tx:b.textContent;
  _lgSetup=true;i2.value='';i2.placeholder=en?'New password (min '+PW_MIN+' chars)':'নতুন পাসকোড (কমপক্ষে '+PW_MIN+' অক্ষর)';
  b.textContent=en?'Set':'সেট করুন';m.style.color='var(--mut)';m.textContent=en?'Choose a new admin password.':'নতুন অ্যাডমিন পাসকোড দিন।';i2.focus();return;
 }
 if(_lgSetup){                                    
  const why=pwPolicy(pw,en);if(why){m.textContent=why;return}
  _lgBusy=true;b.disabled=true;
  try{const old=CFG.adminHash;CFG.adminHash=await mkHash(pw);if(!saveDB()){CFG.adminHash=old;throw 0}lgGrant();admNote(en?'New admin password set ✓':'নতুন অ্যাডমিন পাসকোড সেট হয়েছে ✓')}
  catch(e){m.textContent=en?'Could not set the password.':'পাসকোড সেট করা যায়নি।'}
  finally{_lgBusy=false;b.disabled=false}
  return;
 }
 const w=admLockLeft();if(w>0){m.textContent=admLockMsg(w,en);return}
 if(!pw){return}
 _lgBusy=true;b.disabled=true;m.textContent=en?'Checking…':'যাচাই হচ্ছে…';
 try{
  const r=await verifyAdmin(pw);
  if(r.nosubtle){m.textContent=en?'Open this page over HTTPS to log in.':'লগইন করতে পেজটি HTTPS-এ খুলুন।';return}
  if(!r.ok){
   const f=admFail();
   m.textContent=f.sec?admLockMsg(f.sec,en):((I18N[LANG]||I18N.bn).wrongPass+(en?' ('+(3-f.n)+' tries left)':' (আর '+(3-f.n)+' বার চেষ্টা করা যাবে)'));
   i.select();return;
  }
  lgGrant();
 }catch(e){m.textContent=en?'Login failed.':'লগইন ব্যর্থ হয়েছে।'}
 finally{_lgBusy=false;b.disabled=false}
}
async function savePw(){
 const o=$('opw'),i=$('npw'),m=$('pwm'),en=LANG==='en',p=i.value,b=$('pws');
 if(_lgBusy)return;
 const w=admLockLeft();if(w>0){m.textContent=admLockMsg(w,en);return}
 if(!o.value){m.textContent=en?'Enter the current password':'বর্তমান পাসকোড লিখুন';o.focus();return}
 if(!p){m.textContent=en?'Enter a new password':'নতুন পাসকোড লিখুন';return}
 const why=pwPolicy(p,en);if(why){m.textContent=why;return}
 _lgBusy=true;b.disabled=true;m.textContent=en?'Checking…':'যাচাই হচ্ছে…';
 try{
  const r=await verifyAdmin(o.value);
  if(!r.ok){const f=admFail();m.textContent=f.sec?admLockMsg(f.sec,en):(en?'Current password is wrong':'বর্তমান পাসকোড ভুল');o.select();return}
  admOk();const old=CFG.adminHash;CFG.adminHash=await mkHash(p);if(!saveDB()){CFG.adminHash=old;throw 0}
  o.value='';i.value='';blurK();$('pwb').hidden=true;m.textContent=en?'Password changed ✓':'পাসকোড বদলানো হয়েছে ✓';
 }catch(e){m.textContent=en?'Could not change the password.':'পাসকোড বদলানো যায়নি।'}
 finally{_lgBusy=false;b.disabled=false}
}
function tags(v){return v.split(',').map(t=>t.trim().toLowerCase()).filter(Boolean)}
function examList(x){var e=x&&x.exam;if(!e)return [];if(!Array.isArray(e))e=String(e).split(',');return e.map(function(s){return String(s).trim()}).filter(Boolean)}
function mcqExamChips(x){var e=x&&x.exam;if(!e)return '';if(!Array.isArray(e))e=[e];return e.map(function(t){t=String(t).trim();return t?'<span class="exm" title="'+esc(t)+'">'+esc(t)+'</span>':''}).join('')}
function examChips(x){return examList(x).map(function(e){return '<button type="button" class="exm" data-act="tag" data-id="'+esc(e)+'" title="'+esc(e)+'">'+esc(e)+'</button>'}).join('')}
function addQ(){const q=$('nq').value.trim();if(!q){alert('প্রশ্ন লিখুন');return}const ch=+$('nch').value;if($('nsrc')&&$('nsrc').value==='pyex'&&!examList({exam:$('nexam').value}).length){alert('পরীক্ষার নাম লিখুন (যেমন: BUET, Bank)');return}
 const nums=DB.filter(x=>x.ch===ch).map(x=>+String(x.id).split('-')[1]||0),id=ch+'-'+(Math.max(0,...nums)+1);
 const item={id,ch,chapter:(DB.find(x=>x.ch===ch)||{}).chapter||'',q,a:clean($('na').value.trim()),d:+$('nd').value,tags:tags($('nt').value),src:($('nsrc')&&$('nsrc').value==='cm'?'cm':'py')};
 if($('nsrc')&&$('nsrc').value==='pyex'){item.sec='ex';item.exam=examList({exam:$('nexam').value})}
 let at=DB.length;for(let i=DB.length-1;i>=0;i--){if(DB[i].ch===ch){at=i+1;break}}DB.splice(at,0,item);saveDB();
 $('nq').value=$('na').value=$('nt').value='';alert('যোগ হয়েছে: অধ্যায় '+ch+' · প্রশ্ন '+id.split('-')[1]);if(typeof setWKey==='function')setWKey(item);else render()}
function dlJson(o,n){const b=new Blob([JSON.stringify(o,null,1)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function expJ(){const W=DB.filter(function(x){return x&&x.src!=='cm'}),C=DB.filter(function(x){return x&&x.src==='cm'});
 dlJson({adminHash:CFG.adminHash,questions:W,syllabus:(window.SylAPI&&SylAPI.get())||undefined},'questions-py.json');
 setTimeout(function(){dlJson({questions:C},'questions-cm.json')},600);
 setTimeout(function(){dlJson({mcqs:MCQ_DB},'mcqs.json')},1200)}
function validImport(j){
 const bad=[],obj=x=>x&&typeof x==='object'&&!Array.isArray(x),str=v=>typeof v==='string'&&v.trim()!=='';
 if(!obj(j))return['ফাইলের মূল অংশ JSON object নয়'];
 const Q=j.questions,M=j.mcqs;
 if(Q===undefined&&M===undefined)return['questions বা mcqs তালিকা নেই'];
 const list=(L,n,ok)=>{if(L===undefined)return;if(!Array.isArray(L)||!L.length){bad.push(n+' খালি বা তালিকা নয়');return}
  const seen=new Set();L.forEach((x,i)=>{if(!obj(x)||!(str(x.id)||Number.isFinite(x.id))||!str(x.q)||!ok(x))bad.push(n+' #'+(i+1)+': তথ্য অসম্পূর্ণ বা ভুল');
   else if(seen.has(String(x.id)))bad.push(n+' #'+(i+1)+': একই id দুইবার ('+x.id+')');else seen.add(String(x.id))})};
 list(Q,'questions',x=>Number.isFinite(+x.ch)&&(x.a===undefined||typeof x.a==='string'));
 list(M,'mcqs',x=>Array.isArray(x.opts)&&x.opts.length>1&&Number.isInteger(x.ans)&&x.ans>=0&&x.ans<x.opts.length);
 return bad;
}
function autoBackup(){const d=new Date(),z=n=>String(n).padStart(2,'0');
 dlJson({questions:DB,mcqs:MCQ_DB,syllabus:(window.SylAPI&&SylAPI.get())||undefined},'itqa-backup-'+d.getFullYear()+z(d.getMonth()+1)+z(d.getDate())+'-'+z(d.getHours())+z(d.getMinutes())+z(d.getSeconds())+'.json')}
async function applyImport(j){    
 const iq=j.questions,sy=j.syllabus&&typeof j.syllabus==='object'&&window.SylAPI?j.syllabus:null,done=[];
 let db=DB,ml=null,oldIdb,iqDone=false;
 try{
  const w=[];
  if(iq){iq.forEach(x=>{x.ch=+x.ch;if(x.a)x.a=clean(x.a)});
   const ic=iq.some(x=>x.src==='cm'),ip=iq.some(x=>x.src!=='cm');
   if(ic&&!ip)db=DB.filter(x=>x.src!=='cm').concat(iq);else if(ip&&!ic&&DB.some(x=>x.src==='cm'))db=iq.concat(DB.filter(x=>x.src==='cm'));else db=iq;
   }    
  if(j.mcqs){ml=Object.assign({},MCQL);j.mcqs.forEach(x=>{if(x.id)ml[x.id]=x});w.push(['itqa_mcq_local',ml])}
  if(sy)w.push(['itqa_syl',sy]);
  if(iq){oldIdb=await idbGet('itqa_db').catch(function(){return undefined});await idbPut('itqa_db',{questions:db,base:REMOTE_FP});iqDone=true}
  w.forEach(([k,v])=>{const old=localStorage.getItem(k);localStorage.setItem(k,JSON.stringify(v));done.push([k,old])});
 }catch(e){
  let restored=true;
  if(iqDone){try{if(oldIdb)await idbPut('itqa_db',oldIdb);else await idbDel('itqa_db')}catch(x){restored=false}}
  done.forEach(([k])=>{try{localStorage.removeItem(k)}catch(x){}});    
  done.forEach(([k,old])=>{try{if(old!==null)localStorage.setItem(k,old)}catch(x){restored=false}});
  alert(restored?'ইমপোর্ট ব্যর্থ (স্টোরেজ ভরা বা বন্ধ)। কিছু বদলায়নি।':'ইমপোর্ট ব্যর্থ, আগের ডেটা পুরো ফেরানো যায়নি। ডাউনলোড হওয়া ব্যাকআপটি ইমপোর্ট করুন।');
  return;
 }
 if(iq){DB=db;local=true}
 if(ml){MCQL=ml;j.mcqs.forEach(x=>{if(x.id)putMcq(x)})}
 if(sy)SylAPI.set(sy);
 if(iq)init();
 alert('ইমপোর্ট সফল');
}
function impPreview(j){
 const norm=x=>JSON.stringify(x,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce((o,i)=>(o[i]=v[i],o),{}):v);
 const diff=(old,inc,fix)=>{const m=new Map(old.map(x=>[String(x.id),x]));let add=0,chg=0,same=0;inc.forEach(x=>{const o=m.get(String(x.id));if(!o)add++;else if(norm(o)!==norm(fix(x)))chg++;else same++});return{add,chg,same}};
 const line=(n,d,del)=>n+': নতুন '+d.add+', পরিবর্তন '+d.chg+', অপরিবর্তিত '+d.same+', বাদ '+del;
 const out=[],iq=j.questions;
 if(iq){const ic=iq.some(x=>x.src==='cm'),ip=iq.some(x=>x.src!=='cm');
  const scope=DB.filter(x=>ic&&!ip?x.src==='cm':ip&&!ic?x.src!=='cm':true),ids=new Set(iq.map(x=>String(x.id)));
  out.push(line('প্রশ্ন',diff(DB,iq,x=>{const y=Object.assign({},x,{ch:+x.ch});if(y.a)y.a=clean(y.a);return y}),scope.filter(x=>!ids.has(String(x.id))).length))}
 if(j.mcqs)out.push(line('MCQ',diff(MCQ_DB,j.mcqs,x=>x),0));
 if(j.syllabus)out.push('সিলেবাস: ফাইলেরটি দিয়ে বদলে যাবে');
 return out.join('\n')}
function impJ(e){const f=e.target.files[0];e.target.value='';if(!f)return;
 if(f.size>20*1048576){alert('ফাইলটি ২০ MB-এর বেশি');return}
 const r=new FileReader();r.onerror=()=>alert('ফাইল পড়া যায়নি');
 r.onload=()=>{let j;try{j=JSON.parse(r.result)}catch(x){alert('এটি বৈধ JSON নয়');return}
  const bad=validImport(j);if(bad.length){alert('ইমপোর্ট বাতিল, কিছু বদলায়নি:\n'+bad.slice(0,5).join('\n')+(bad.length>5?'\n… মোট '+bad.length+'টি সমস্যা':''));return}
  try{autoBackup()}catch(x){alert('ব্যাকআপ বানানো যায়নি, তাই ইমপোর্ট বাতিল।');return}
  appConfirm(impPreview(j)+'\n\nবর্তমান ডেটার ব্যাকআপ ডাউনলোড শুরু হয়েছে। Downloads-এ ফাইলটি দেখে নিয়ে ইমপোর্ট করুন।','ইমপোর্ট',()=>applyImport(j));const m=document.getElementById('amod');if(m)m.style.whiteSpace='pre-line'};
 r.readAsText(f)}
 
const _SIX=new WeakMap();
function sIdx(x){
 const tg=Array.isArray(x.tags)?x.tags:[],tj=tg.join('\u0001'),ex=examList(x),ej=ex.join('\u0001');
 let c=_SIX.get(x);
 if(c&&c.q===x.q&&c.a===x.a&&c.tj===tj&&c.ej===ej)return c;
 c={q:x.q,a:x.a,tj:tj,ej:ej,
  tl:tg.map(g=>String(g).toLowerCase()),el:ex.map(g=>g.toLowerCase()),
  hay:(x.q+' '+tg.join(' ')+' '+ex.join(' ')+' '+strip(x.a)).toLowerCase()};
 _SIX.set(x,c);return c;
}
let _SQ={s:null};
function sQuery(s){
 if(_SQ.s===s)return _SQ;
 const t=s.toLowerCase().trim();
 _SQ={s:s,tag:t[0]==='#',k:t.slice(1),w:t.split(/\s+/)};return _SQ;
}
function match(x,s){if(!s)return true;const Q=sQuery(s),c=sIdx(x);
 if(Q.tag)return c.tl.some(g=>g.includes(Q.k))||c.el.some(g=>g.includes(Q.k));
 return Q.w.every(w=>c.hay.includes(w))}
function qStarSvg(){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.55 5.4 5.9.75-4.35 4.05 1.12 5.85L12 16.35 6.78 19.25l1.12-5.85L3.55 9.35l5.9-.75L12 3.2z"/></svg>'}
function card(x){const v=isRev(x.id),r=!!S.read[x.id],f=Math.min(3,+S.star[x.id]||0),id=esc(x.id),k=id.split('-')[1];
 const tSpent=Math.round(+(S.time&&S.time[x.id]||0));
 const avg=avgReadTime();
 const isMax=tSpent>=MAX_READ_SEC;
 let tClass=''; if(isMax)tClass=' maxed'; else if(tSpent&&avg){ if(tSpent>avg*1.6)tClass=' slow'; else if(tSpent<avg*0.7)tClass=' fast'; }
 if(admin&&edit===x.id)return '<div class="q"><span class="n">অধ্যায় '+x.ch+' · প্রশ্ন '+k+' (সম্পাদনা)</span><textarea id="eq">'+esc(x.q)+'</textarea><textarea id="ea">'+esc(x.a)+'</textarea><div class="row"><select id="ed">'+LV().map((l,i)=>'<option value="'+i+'"'+(x.d===i?' selected':'')+'>'+l+'</option>').join('')+'</select><input id="et" value="'+esc(x.tags.join(', '))+'" placeholder="ট্যাগ"></div>'+(x.sec==='ex'?'<input id="eex" value="'+esc(examList(x).join(', '))+'" placeholder="পরীক্ষার নাম (কমা দিয়ে আলাদা করুন)">':'')+'<div class="bar"><button data-act="save" data-id="'+id+'">সেভ</button><button class="o" data-act="cancel" data-id="'+id+'">বাতিল</button></div></div>';
 let h='<div class="q'+(r?' rd':'')+(v?' rvq':'')+tClass+'"><button type="button" class="sqs'+(f?' on':'')+'" title="চাপলে ১→২→৩ স্টার, আবার চাপলে বন্ধ" data-act="star" data-id="'+id+'" aria-label="star">'+qStarSvg()+(f?'<i class="lvl">'+f+'</i>':'')+'</button><span class="n">QUESTION '+k+'</span><div class="qmeta"><span class="cm">'+(LANG==='en'?'Chapter ':'অধ্যায় ')+x.ch+'</span><span class="lv">'+LV()[x.d]+'</span>'+examChips(x);
 if(tSpent){ h+='<span class="tm'+(isMax?' max':'')+'" title="'+(isMax?'সর্বোচ্চ ১০ মিনিট — টাইমার বন্ধ':'আপনি এই প্রশ্নে মোট '+fmtTime(tSpent)+' সময় দিয়েছেন')+'">⏱ '+(isMax?'১০মি (ম্যাক্স)':fmtTime(tSpent))+'</span>';
 h+='<button class="tmreset" data-act="resettimer" data-id="'+id+'" title="এই প্রশ্নের সময় রিসেট করুন">↺</button>';
  const lr=lastReadOf(x.id); if(lr){ h+='<span class="lrs" title="'+(LANG==='en'?'Last read':'সর্বশেষ পড়া হয়েছে')+'"><span class="lrt">Last Read:</span> '+fmtStamp(lr)+'</span>'; } }
 h+='</div>';
 h+='<div class="qt">'+esc(x.q)+'</div>';
 h+='<div class="chips">'+x.tags.map(t=>'<button class="tag" data-act="tag" data-id="'+esc(t)+'">#'+esc(t)+'</button>').join('')+'</div>';
 h+=x.a?'<button data-act="show" data-id="'+id+'">'+(I18N[LANG]||I18N.bn).showA+'</button><div class="a"'+(openAnswers.has(x.id)?'':' hidden')+'>'+clean(x.a)+'</div>':'<div class="a pend">উত্তর এখনো লেখা হয়নি।</div>';
 if(v){const _rt=(S.rtag&&S.rtag[x.id])||[];h+='<div class="rtags"><span class="rl">'+(LANG==='en'?'Why revise? (tag your weakness)':'কেন রিভিশন? (দুর্বলতার ধরন বাছুন)')+'</span>'+RTAGS.map(g=>'<button type="button" class="rt'+(_rt.indexOf(g.k)>=0?' on':'')+'" data-act="rtag" data-t="'+g.k+'" data-id="'+id+'" title="'+g.tip+'">'+g.i+' '+g.n+'</button>').join('')+'</div>'}
 h+='<div class="bar"><button class="'+(r?'on':'o')+'" data-act="read" data-id="'+id+'">'+(r?(I18N[LANG]||I18N.bn).markedRead:(I18N[LANG]||I18N.bn).markRead)+'</button><button class="rv '+(v?'on':'o')+'" data-act="rev" data-id="'+id+'">'+(v?(I18N[LANG]||I18N.bn).markedRev:(I18N[LANG]||I18N.bn).markRev)+'</button>';
 if(x.a)h+='<button class="o" data-act="share" data-id="'+id+'">'+(LANG==='en'?'📤 Share':'📤 শেয়ার')+'</button>';
 if(admin)h+='<button class="o" data-act="edit" data-id="'+id+'">✎ সম্পাদনা</button><button class="o dg" data-act="del" data-id="'+id+'">মুছুন</button>';
 return h+'</div></div>'}

function updateProgress(){
  const PDB=DB.filter(inWPart);const total=PDB.length;
  const readAll=PDB.filter(x=>!!S.read[x.id]).length;
  const pctAll=total?Math.round(readAll*100/total):0;
  const allL=$('progAllLabel'), allT=$('progAllText'), allF=$('progAllFill');
  if(allL) allL.textContent=LANG==='en'?('Overall · '+pctAll+'%'):('মোট অগ্রগতি · '+pctAll+'%');
  if(allT) allT.textContent=readAll+'/'+total;
  if(allF) allF.style.width=pctAll+'%';

  const chVal=+(window.progChFill?window.progChFill('progCh','itqa_pgch_w',PDB):($('progCh')?$('progCh').value:0));
  const chL=$('progChLabel'), chT=$('progChText'), chF=$('progChFill');
  const chRow=chF&&chF.closest?chF.closest('.progress-row'):null;
  const multi=$('progChMulti');

   
  if(chVal){
    const chQs=PDB.filter(x=>x.ch===chVal);
    const readCh=chQs.filter(x=>!!S.read[x.id]).length;
    const pctCh=chQs.length?Math.round(readCh*100/chQs.length):0;
    const hit=DB.find(x=>x.ch===chVal);
    const chName=hit?(hit.ch+'. '+(hit.chapter||'')):((LANG==='en'?'Chapter ':'অধ্যায় ')+chVal);
    if(chRow) chRow.hidden=false;
    if(multi) multi.hidden=true;
    if(chL) chL.textContent=(LANG==='en'?'Chapter · ':'অধ্যায় · ')+chName+' · '+pctCh+'%';
    if(chT) chT.textContent=readCh+'/'+chQs.length;
    if(chF) chF.style.width=pctCh+'%';
    return;
  }

   
  if(chRow) chRow.hidden=true;
  if(multi){
    multi.hidden=false;
    const map=new Map();
    PDB.forEach(x=>{
      if(!map.has(x.ch)) map.set(x.ch,{ch:x.ch,name:x.chapter||'',total:0,read:0});
      const o=map.get(x.ch); o.total++; if(S.read[x.id]) o.read++;
    });
    const rows=[...map.values()].sort((a,b)=>a.ch-b.ch);
    multi.innerHTML=rows.map(o=>{
      const pct=o.total?Math.round(o.read*100/o.total):0;
      const title=o.ch+'. '+(o.name||'');
      return '<div class="progress-row mini"><div class="progress-label"><span>'+esc(title)+' · '+pct+'%</span><span>'+o.read+'/'+o.total+'</span></div><div class="progress-track"><div class="progress-fill ch" style="width:'+pct+'%"></div></div></div>';
    }).join('');
  }
}

function render(){const t=(typeof I18N!=='undefined'&&I18N[LANG])||{roleA:'অ্যাডমিন',roleU:'ইউজার',adminLogout:'লগআউট',adminLogin:'অ্যাডমিন লগইন'};$('role').textContent=admin?t.roleA:t.roleU;$('role').className='pill'+(admin?' ad':'');$('adminBtn').textContent=admin?t.adminLogout:t.adminLogin;$('admin').hidden=!admin;if(!admin){$('pwb').hidden=true;$('pwm').textContent=''}
 const v=+$('ch').value,s=$('s').value,df=+$('df').value,st=$('st').value,out=[];
 const _avg=avgReadTime();
 for(const x of DB){if(!inWPart(x))continue;if(v&&x.ch!==v)continue;if(df>=0&&x.d!==df)continue;const r=!!S.read[x.id],f=Math.min(3,+S.star[x.id]||0);const tSpent=+(S.time&&S.time[x.id]||0);if(st==='unread'&&r)continue;if(st==='read'&&!r)continue;if(st==='star'&&!f)continue;if(st==='rev'&&!isRev(x.id,_avg))continue;if(st==='slow'){const isSlow=tSpent>=MAX_READ_SEC||(_avg>0&&tSpent>_avg*1.6);if(!isSlow)continue;}if(/^s[123]$/.test(st)&&f!==+st[1])continue;if(st.indexOf('rt_')===0){if(!isRev(x.id,_avg))continue;const _tg=(S.rtag&&S.rtag[x.id])||[];if(_tg.indexOf(st.slice(3))<0)continue}if(!match(x,s))continue;out.push(x)}
 $('list').innerHTML=out.slice(0,limit).map(card).join('');$('more').hidden=out.length<=limit;
 const cnt={};DB.forEach(x=>x.tags.forEach(t=>cnt[t]=(cnt[t]||0)+1));
 if(WPART==='py'&&WSEC==='ex'){DB.forEach(x=>{if(inWPart(x))examList(x).forEach(e=>{cnt[e]=(cnt[e]||0)+100000})})}
 $('chips').innerHTML=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,14).map(([t])=>'<button class="tag" data-act="tag" data-id="'+esc(t)+'">#'+esc(t)+'</button>').join('');
 $('chips').onclick=onAct;
 try{const t2=(typeof I18N!=='undefined'&&I18N[LANG])?I18N[LANG]:null;
  const times=Object.values(S.time||{}).filter(v=>v>0);
  const totalT=times.reduce((a,b)=>a+b,0);
  const avgT=times.length?totalT/times.length:0;
  let timeStr='';
  if(times.length) timeStr=' · ⏱ মোট '+fmtTime(totalT)+' · গড় '+fmtTime(avgT);
  let easy=0,mid=0,hard=0;
  out.forEach(x=>{if(x.d===0)easy++;else if(x.d===2)hard++;else mid++;});
  const diffStr=t2
   ?(' · '+easy+' '+(t2.easy||'সহজ')+' · '+mid+' '+(t2.mid||'মাঝারি')+' · '+hard+' '+(t2.hard||'কঠিন'))
   :(' · '+easy+' easy · '+mid+' mid · '+hard+' hard');
  if(t2)$('info').textContent=t2.found(out.length)+diffStr+' · '+t2.readN(Object.keys(S.read).length)+' · '+t2.starN(Object.keys(S.star).length)+' · '+t2.revN(DB.filter(x=>isRev(x.id,_avg)).length)+timeStr+(local?t2.localOn:'');
  else $('info').textContent=out.length+' found'+diffStr+timeStr;
  updateProgress();
 }catch(e){$('info').textContent=out.length+' found'}
}
function onAct(e){const b=e.target.closest('button[data-act]');if(!b)return;const a=b.dataset.act,id=b.dataset.id,y=window.scrollY;
 if(a==='share'){shareOpen('w',id);return}
 if(a==='rtag'){const k=b.dataset.t;S.rtag=S.rtag||{};const cur=(S.rtag[id]||[]).slice(),i=cur.indexOf(k);if(i>=0)cur.splice(i,1);else cur.push(k);if(cur.length)S.rtag[id]=cur;else delete S.rtag[id];saveMarks();render();window.scrollTo(0,y);return}
 if(a==='show'){const d=b.nextElementSibling;const opening=d.hidden;d.hidden=!d.hidden;if(opening){openAnswers.add(id);startTimer(id);limitRunningTimers(id)}else{stopTimer(id);openAnswers.delete(id)}return}
 if(a==='filterslow'){stopAllTimers();openAnswers.clear();$('st').value='slow';$('s').value='';limit=100;document.body.classList.remove('menu');render();window.scrollTo(0,0);return}
 if(a==='resettimer'){
  delete openTimers[id];
  openAnswers.delete(id);
  S.time=S.time||{};
  try{window.BIN&&BIN.addTime1(id)}catch(e){}
  delete S.time[id];
  if(S.lastRead)delete S.lastRead[id];
  saveMarks();
  render();window.scrollTo(0,y);return
 }
 if(a==='tag'){stopAllTimers();openAnswers.clear();$('s').value='#'+id;limit=100;document.body.classList.remove('menu');render();window.scrollTo(0,0);return}
  
 if(a==='star'||a==='read'||a==='rev'){stopTimer(id);openAnswers.delete(id)}
 if(a==='star'){const n=((+S.star[id]||0)%4+1)%4;if(n)S.star[id]=n;else delete S.star[id];saveMarks()}
 else if(a==='read'){const t=S.read;if(t[id])delete t[id];else t[id]=1;saveMarks()}
 else if(a==='rev'){S.dis=S.dis||{};if(isRev(id)){delete S.rev[id];if(S.rtag)delete S.rtag[id];if(isAutoRev(id))S.dis[id]=1}else{S.rev[id]=1;delete S.dis[id]}saveMarks()}
 else if(!admin){ ;render();window.scrollTo(0,y);return}
 else if(a==='edit'){stopTimer(id);openAnswers.delete(id);edit=id}
 else if(a==='cancel')edit=null;
 else if(a==='save'){const x=DB.find(i=>i.id===id);if(x){x.q=$('eq').value.trim()||x.q;x.a=clean($('ea').value.trim());x.d=+$('ed').value;x.tags=tags($('et').value);if($('eex'))x.exam=examList({exam:$('eex').value});saveDB()}edit=null}
 else if(a==='del'){appConfirm('প্রশ্নটি মুছে ফেলবেন?','মুছুন',()=>{stopTimer(id);openAnswers.delete(id);DB=DB.filter(i=>i.id!==id);saveDB()})}
 render();window.scrollTo(0,y)}


 
const MCQ_DB=[
{id:'m1-1',src:'cm',ch:1,chapter:'Computer Fundamentals & Number Systems',d:0,q:'System software-এর উদাহরণ কোনটি?',opts:['Microsoft Word','Windows Operating System','Google Chrome','Adobe Photoshop'],ans:1,exp:'OS, driver, compiler ইত্যাদি system software — hardware ও application পরিচালনা করে।'},
{id:'m1-2',src:'cm',ch:1,chapter:'Computer Fundamentals & Number Systems',d:0,q:'1 byte-এ কত bit থাকে?',opts:['4','8','16','32'],ans:1,exp:'1 byte = 8 bits — এটি মৌলিক সংজ্ঞা।'},
{id:'m1-3',src:'cm',ch:1,chapter:'Computer Fundamentals & Number Systems',d:1,q:'OMR পূর্ণরূপ কী?',opts:['Optical Mark Recognition','Optical Media Reader','Online Mark Register','Ordered Mark Reader'],ans:0,exp:'OMR = Optical Mark Recognition — পরীক্ষার উত্তরপত্রে বাবল পড়ে।'},
{id:'m1-4',src:'cm',ch:1,chapter:'Computer Fundamentals & Number Systems',d:1,q:'MICR সাধারণত কোথায় ব্যবহৃত হয়?',opts:['স্কুল পরীক্ষা','ব্যাংক চেক','ওয়েব ফর্ম','প্রিন্টার ক্যালিব্রেশন'],ans:1,exp:'MICR (Magnetic Ink Character Recognition) ব্যাংক চেকের নিচের ম্যাগনেটিক অক্ষর পড়ে।'},
{id:'m1-5',src:'cm',ch:1,chapter:'Computer Fundamentals & Number Systems',d:1,q:'ASCII-তে একটি অক্ষর সাধারণত কত bit নেয়?',opts:['4','7 বা 8','16','32'],ans:1,exp:'ঐতিহ্যগত ASCII 7-bit; praktikal ব্যবহার প্রায়ই 8-bit (extended)।'},
{id:'m1-6',src:'cm',ch:1,chapter:'Computer Fundamentals & Number Systems',d:2,q:'Signed 8-bit two\'s complement-এর রেঞ্জ কী?',opts:['0 থেকে 255','−127 থেকে 127','−128 থেকে 127','−256 থেকে 255'],ans:2,exp:'8-bit two\'s complement: −128 … +127।'},
{id:'m1-7',src:'cm',ch:1,chapter:'Computer Fundamentals & Number Systems',d:1,q:'UTF-8 সম্পর্কে সঠিক কোনটি?',opts:['সব অক্ষরই 1 byte','Variable-length encoding','শুধু ইংরেজির জন্য','সবসময় UTF-16-এর চেয়ে বড়'],ans:1,exp:'UTF-8 variable-length (1–4 byte); ASCII অক্ষর 1 byte-এই থাকে।'},
{id:'m2-1',src:'cm',ch:2,chapter:'Computer Architecture, Organization & Microprocessors',d:0,q:'SRAM সাধারণত কোথায় ব্যবহার হয়?',opts:['মেইন মেমোরি','CPU ক্যাশ','হার্ড ডিস্ক','অপটিক্যাল ডিস্ক'],ans:1,exp:'SRAM দ্রুত ও ব্যয়বহুল — সাধারণত cache-এ। DRAM মেইন মেমোরিতে।'},
{id:'m2-2',src:'cm',ch:2,chapter:'Computer Architecture, Organization & Microprocessors',d:0,q:'DRAM-এর বৈশিষ্ট্য কোনটি?',opts:['Refresh লাগে না','Flip-flop সেল','Refresh প্রয়োজন','শুধু ROM-এ থাকে'],ans:2,exp:'DRAM capacitor-ভিত্তিক; charge ধরে রাখতে পর্যায়ক্রমে refresh করতে হয়।'},
{id:'m2-3',src:'cm',ch:2,chapter:'Computer Architecture, Organization & Microprocessors',d:1,q:'RAID 5-এ ৫টি ৪ TB ড্রাইভের usable capacity?',opts:['20 TB','16 TB','12 TB','4 TB'],ans:1,exp:'RAID 5-এ এক ড্রাইভ parity: (5−1)×4 = 16 TB।'},
{id:'m2-4',src:'cm',ch:2,chapter:'Computer Architecture, Organization & Microprocessors',d:1,q:'Pipelining-এর মূল সুবিধা কী?',opts:['প্রতিটি instruction ধীর হয়','Throughput বাড়ে','মেমোরি সরিয়ে দেয়','শুধু CISC-এ কাজ করে'],ans:1,exp:'একসাথে একাধিক instruction-এর ভিন্ন stage চলে — throughput বাড়ে।'},
{id:'m2-5',src:'cm',ch:2,chapter:'Computer Architecture, Organization & Microprocessors',d:0,q:'Microprocessor-এ সাধারণত কী থাকে?',opts:['CPU + RAM + ROM + I/O','শুধু CPU','শুধু GPU','শুধু BIOS'],ans:1,exp:'Microprocessor মূলত CPU; microcontroller-এ CPU+মেমোরি+I/O একসাথে থাকে।'},
{id:'m2-6',src:'cm',ch:2,chapter:'Computer Architecture, Organization & Microprocessors',d:1,q:'Cache hit ratio 90%, t_cache=5ns, t_mem=80ns হলে AMAT?',opts:['5 ns','13 ns','80 ns','85 ns'],ans:1,exp:'AMAT = 0.9×5 + 0.1×(5+80) = 4.5 + 8.5 = 13 ns।'},
{id:'m3-1',src:'cm',ch:3,chapter:'Programming Languages, C/C++/Java & Object-Oriented',d:0,q:'OOP-এর চার স্তম্ভের মধ্যে কোনটি নেই?',opts:['Encapsulation','Compilation','Inheritance','Polymorphism'],ans:1,exp:'চার স্তম্ভ: encapsulation, abstraction, inheritance, polymorphism — compilation নয়।'},
{id:'m3-2',src:'cm',ch:3,chapter:'Programming Languages, C/C++/Java & Object-Oriented',d:0,q:'Method overloading কখন resolve হয়?',opts:['Runtime','Compile-time','শুধু JVM start-এ','লিংক টাইমে'],ans:1,exp:'Overloading = compile-time (static) polymorphism।'},
{id:'m3-3',src:'cm',ch:3,chapter:'Programming Languages, C/C++/Java & Object-Oriented',d:1,q:'Java platform-independent কেন?',opts:['সরাসরি machine code','Bytecode + JVM','শুধু Windows-এ চলে','Interpreter নেই'],ans:1,exp:'Source → bytecode; যেকোনো প্ল্যাটফর্মের JVM সেই bytecode চালায়।'},
{id:'m3-4',src:'cm',ch:3,chapter:'Programming Languages, C/C++/Java & Object-Oriented',d:1,q:'C-তে pointer arithmetic-এ p+1 মানে কী?',opts:['ঠিক 1 byte এগোয়','sizeof(*p) byte এগোয়','সবসময় 4 byte','অবৈধ'],ans:1,exp:'p+1 = পরের element; অ্যাড্রেস sizeof(type) বাড়ে।'},
{id:'m3-5',src:'cm',ch:3,chapter:'Programming Languages, C/C++/Java & Object-Oriented',d:0,q:'== এবং = এর পার্থক্য?',opts:['একই','== তুলনা, = অ্যাসাইনমেন্ট','দুটোই অ্যাসাইনমেন্ট','== শুধু স্ট্রিং'],ans:1,exp:'= মান বসায়; == সমতা যাচাই করে।'},
{id:'m15-1',src:'cm',ch:15,chapter:'Cloud Computing, Virtualization, Data Centers & Storage',d:0,q:'IaaS-এর উদাহরণ কোন ধরনের সার্ভিস?',opts:['Gmail','Virtual machines / cloud servers','Google Docs শুধু','Photoshop online'],ans:1,exp:'IaaS = infrastructure (VM, storage, network)। SaaS = ready software।'},
{id:'m15-2',src:'cm',ch:15,chapter:'Cloud Computing, Virtualization, Data Centers & Storage',d:1,q:'Container vs VM — সঠিক কোনটি?',opts:['Container-এ পূর্ণ guest OS থাকে','Container হালকা, app+library','VM সেকেন্ডেই সবসময় স্টার্ট','Container-এ isolation নেই'],ans:1,exp:'Container app+deps নিয়ে হালকা; VM-এ পূর্ণ guest OS থাকে।'},
{id:'m15-3',src:'cm',ch:15,chapter:'Cloud Computing, Virtualization, Data Centers & Storage',d:0,q:'RAID backup-এর বিকল্প নয় কেন?',opts:['দ্রুত','ডিস্ক ফেইলর থেকে বাঁচায় কিন্তু ডিলিট/র‍্যানসমওয়্যার থেকে নয়','সব ডেটা ডুপ্লিকেট করে সবসময়','ক্লাউডে কাজ করে না'],ans:1,exp:'RAID redundancy; deletion, corruption, ransomware-এর জন্য আলাদা backup দরকার।'},
{id:'m16-1',src:'cm',ch:16,chapter:'Artificial Intelligence, Machine Learning, Big Data & IoT',d:0,q:'Supervised learning-এ ডেটা কেমন?',opts:['লেবেলবিহীন','লেবেলযুক্ত','শুধু রিওয়ার্ড','শুধু ইমেজ'],ans:1,exp:'Supervised = labeled input→output; unsupervised = unlabeled patterns।'},
{id:'m16-2',src:'cm',ch:16,chapter:'Artificial Intelligence, Machine Learning, Big Data & IoT',d:1,q:'Overfitting মানে কী?',opts:['ট্রেনে ও টেস্টে দুটোই খারাপ','ট্রেনে ভালো, টেস্টে খারাপ','মডেল খুব ছোট','ডেটা নেই'],ans:1,exp:'Overfit: training মুখস্থ, নতুন ডেটায় generalize করতে পারে না।'},
{id:'m16-3',src:'cm',ch:16,chapter:'Artificial Intelligence, Machine Learning, Big Data & IoT',d:0,q:'Turing Test কী মাপে?',opts:['CPU স্পিড','মানুষের সাথে কথায় machine আলাদা করা যায় কিনা','RAM সাইজ','নেটওয়ার্ক ল্যাটেন্সি'],ans:1,exp:'Turing Test: বিচারক মানুষ/মেশিন আলাদা করতে না পারলে machine পাস।'}
];
let mcqMode=false, mcqLimit=20, mcqRevealed={}, mcqPicked={};
let mcqStar={};
try{ mcqStar=JSON.parse(localStorage.getItem('itqa_mcqstar')||'{}')||{}; }catch(e){ mcqStar={}; }
let mcqDone={};
try{ mcqDone=JSON.parse(localStorage.getItem('itqa_mcqdone')||'{}')||{}; }catch(e){ mcqDone={}; }
function saveMcqDone(){ try{ localStorage.setItem('itqa_mcqdone',JSON.stringify(mcqDone)); }catch(e){} }
function saveMcqStar(){ try{ localStorage.setItem('itqa_mcqstar',JSON.stringify(mcqStar)); }catch(e){} }
const MCQ_STAR_SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.55 5.4 5.9.75-4.35 4.05 1.12 5.85L12 16.35 6.78 19.25l1.12-5.85L3.55 9.35l5.9-.75L12 3.2z"/></svg>';
function mcqIcon(ok){
  return '<span class="mcq-ico '+(ok?'ck':'xx')+'" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12"/>'+
    (ok?'<path class="mark" d="M7 12.6l3.3 3.3L17 8.9"/>':'<path class="mark" d="M8.5 8.5l7 7M15.5 8.5l-7 7"/>')+'</svg></span>';
}
function mcqConfetti(ico){
  const cols=['#22c55e','#3b82f6','#f59e0b','#ec4899','#8b5cf6','#14b8a6'];
  for(let k=0;k<10;k++){
    const a=(Math.PI*2*k)/10+Math.random()*.4, r=26+Math.random()*16;
    const d=document.createElement('i'); d.className='cf';
    d.style.setProperty('--dx',Math.cos(a)*r+'px');
    d.style.setProperty('--dy',Math.sin(a)*r+'px');
    d.style.setProperty('--c',cols[k%cols.length]);
    ico.appendChild(d);
  }
  setTimeout(()=>{ico.querySelectorAll('.cf').forEach(n=>n.remove())},1200);
}

function syncModeSw(){
  const sw=$('modeSw'); if(!sw)return;
  sw.classList.toggle('mcq',mcqMode);
  const a=$('swBook'), b=$('swMcq');
  if(a){a.classList.toggle('on',!mcqMode);a.setAttribute('aria-selected',String(!mcqMode));}
  if(b){b.classList.toggle('on',mcqMode);b.setAttribute('aria-selected',String(mcqMode));}
}
function setMode(mode){
  mcqMode=(mode==='mcq');
  syncModeSw();
  const bookEls=['info','list','more','progressWrap','helpPanel'];
  bookEls.forEach(id=>{const e=$(id); if(e && id!=='helpPanel') e.hidden=mcqMode;});
  const pw=$('progressWrap'); if(pw) pw.hidden=mcqMode;
  const bt=$('bookToolbar'); if(bt) bt.hidden=mcqMode;
  const hp=$('helpPanel'); if(hp) hp.hidden=true;
  const mp=$('mcqPanel'); if(mp) mp.hidden=!mcqMode;
  const mb=$('mcqBtn'), bb=$('bookBtn');
  if(mb){mb.style.display=mcqMode?'none':'block';}
  if(bb){bb.style.display=mcqMode?'block':'none';}
  document.body.classList.remove('menu');
  if(mcqMode){ fillMcqCh(); renderMcq(); }
  else render();
}

function fillMcqCh(){
  const sel=$('mcqCh'); if(!sel)return;
  const cur=sel.value;
  const m=new Map(), cnt={};
  MCQ_DB.forEach(x=>{ if(typeof MPART!=='undefined'&&!inMPart(x))return; m.set(x.ch,x.chapter); cnt[x.ch]=(cnt[x.ch]||0)+1; });
  sel.innerHTML='<option value="0">'+(LANG==='en'?'All chapters':'সব অধ্যায়')+'</option>'+
    [...m].sort((a,b)=>a[0]-b[0]).map(([n,t])=>'<option value="'+n+'">'+n+'. '+esc(t)+' ('+cnt[n]+')</option>').join('');
  if([...m].some(([n])=>String(n)===String(cur))) sel.value=cur;
}

function mcqFiltered(){
  const ch=+$('mcqCh').value, df=+$('mcqDiff').value;
  const kw=mcqKw();
  const a=MCQ_DB.filter(x=>inMPart(x)&&(!ch||x.ch===ch)&&(df<0||x.d===df)&&mcqStOk(x)&&mcqKwOk(x,kw));
  return a.map((x,i)=>[x,i]).sort((p,q)=>(p[0].ch-q[0].ch)||(p[1]-q[1])).map(p=>p[0]);
}
function mcqKw(){var e=$('s');return e?String(e.value||'').trim().replace(/^#/,'').toLowerCase():''}
function mcqKwOk(x,kw){if(!kw)return true;
  var h=[x.q,(x.opts||[]).join(' '),x.exp||'',x.chapter||'',Array.isArray(x.tags)?x.tags.join(' '):''].join(' ').toLowerCase();
  return h.indexOf(kw)>=0}
function mcqChHead(x,idx,slice,items){
  const kw=mcqKw();
  if(kw){ if(idx>0)return '';
    return '<div class="mcq-chhead"><span>🔍 '+esc(String($('s').value||'').trim().replace(/^#/,''))+'</span><b>'+items.length+'</b></div>'; }
  if(idx>0&&slice[idx-1].ch===x.ch)return '';
  const n=items.filter(y=>y.ch===x.ch).length;
  return '<div class="mcq-chhead"><span>'+(LANG==='en'?'Chapter ':'অধ্যায় ')+x.ch+' · '+esc(x.chapter||'')+'</span><b>'+n+'</b></div>';
}

let mcqEdit=null;
function mcqAdminBtn(id){return '<button type="button" class="o" data-act="mcqshare" data-id="'+esc(id)+'">'+(LANG==='en'?'📤 Share':'📤 শেয়ার')+'</button>'+(admin?'<button type="button" class="o" data-act="mcqedit" data-id="'+esc(id)+'">✎ সম্পাদনা / ব্যাখ্যা</button>':'')}
function renderMcq(){
  const items=mcqFiltered();
  const box=$('mcqList'), info=$('mcqInfo'), more=$('mcqMore');
  if(!box)return;
  const slice=items.slice(0,mcqLimit);
  const LV=['সহজ','মাঝারি','কঠিন'];
  if(LANG==='en'){LV[0]='Easy';LV[1]='Medium';LV[2]='Hard';}
  refreshMcqInfo();
  box.innerHTML=slice.map((x,idx)=>mcqChHead(x,idx,slice,items)+((x,idx)=>{
    if(admin&&mcqEdit===x.id){
      const lvOpts=LV.map((l,i)=>'<option value="'+i+'"'+(x.d===i?' selected':'')+'>'+l+'</option>').join('');
      const ansOpts=['A','B','C','D'].map((l,i)=>'<option value="'+i+'"'+(x.ans===i?' selected':'')+'>সঠিক: '+l+'</option>').join('');
      return '<div class="mcq-card mcq-edit" data-mid="'+esc(x.id)+'"><div class="mcq-qn">QUESTION '+(idx+1)+' (সম্পাদনা)</div>'+
        '<textarea id="meq">'+esc(x.q)+'</textarea>'+
        ['A','B','C','D'].map((l,i)=>'<input id="meo'+i+'" value="'+esc(x.opts[i]||'')+'" placeholder="অপশন '+l+'">').join('')+
        '<div class="row"><select id="mea">'+ansOpts+'</select><select id="med">'+lvOpts+'</select></div>'+
        '<textarea id="mee" style="min-height:110px" placeholder="ব্যাখ্যা">'+esc(x.exp||'')+'</textarea>'+
        '<div class="mcq-actions"><button type="button" data-act="mcqsave" data-id="'+esc(x.id)+'">সেভ</button><button type="button" class="o" data-act="mcqcancel" data-id="'+esc(x.id)+'">বাতিল</button></div></div>';
    }
    const revealed=!!mcqRevealed[x.id];
    const letters='ABCD';
    let opts=x.opts.map((t,i)=>{
      let cls='mcq-opt';
      if(revealed){
        cls+=' disabled';
        if(i===x.ans) cls+=' correct';
      }
      if(revealed && mcqPicked[x.id]!=null && +mcqPicked[x.id]===i && i!==x.ans) cls+=' wrong';
      return '<button type="button" class="'+cls+'" data-act="mcqpick" data-id="'+esc(x.id)+'" data-i="'+i+'"><span class="lt">'+letters[i]+'</span><span class="t">'+esc(t)+'</span>'+mcqIcon(i===x.ans)+'</button>';
    }).join('');
    const expCls=revealed?'mcq-exp':'mcq-exp hidden-exp';
    const ansLetter=letters[x.ans];
    return '<div class="mcq-card" data-mid="'+esc(x.id)+'">'+
      '<button type="button" class="mcq-star'+(mcqStar[x.id]?' on':'')+'" data-act="mcqstar" data-id="'+esc(x.id)+'" aria-label="star">'+MCQ_STAR_SVG+'</button>'+
      '<div class="mcq-qn">QUESTION '+(idx+1)+'</div>'+
      '<div class="mcq-meta qmeta">'+(LANG==='en'?'Chapter ':'অধ্যায় ')+x.ch+' · '+LV[x.d]+mcqExamChips(x)+'</div>'+
      '<div class="mcq-q">'+esc(x.q)+'</div>'+
      '<div class="mcq-opts">'+opts+'</div>'+
      '<div class="'+expCls+'" id="exp-'+esc(x.id)+'"><b>'+(LANG==='en'?'Answer: ':'উত্তর: ')+ansLetter+'</b><br>'+(x.exp?esc(x.exp):'<i>'+(LANG==='en'?'No explanation added yet.':'ব্যাখ্যা এখনো যোগ করা হয়নি।')+'</i>')+'</div>'+
      '<div class="mcq-actions">'+
        (revealed
          ?'<button type="button" class="o" data-act="mcqhide" data-id="'+esc(x.id)+'">'+(LANG==='en'?'Hide answer':'উত্তর লুকাও')+'</button>'
          :'<button type="button" data-act="mcqshow" data-id="'+esc(x.id)+'">'+(LANG==='en'?'Show answer & explanation':'উত্তর ও ব্যাখ্যা দেখুন')+'</button>')+
        mcqAdminBtn(x.id)+
      '</div></div>';
  })(x,idx)).join('');
  if(more) more.hidden=items.length<=mcqLimit;
  updateMcqProgress();
}

function refreshMcqInfo(){
  const items=mcqFiltered(), info=$('mcqInfo'); if(!info)return;
  const en=LANG==='en';
  let e0=0,m0=0,h0=0,dn=0;
  items.forEach(x=>{ if(x.d===0)e0++; else if(x.d===2)h0++; else m0++; if(mcqDone[x.id])dn++; });
  const starN=Object.keys(mcqStar).filter(k=>mcqStar[k]).length;
  info.textContent=en
    ? (items.length+' MCQs · '+e0+' easy · '+m0+' mid · '+h0+' hard · '+dn+' done · '+(items.length-dn)+' left · '+starN+' starred')
    : (items.length+'টি MCQ · '+e0+' সহজ · '+m0+' মাঝারি · '+h0+' কঠিন · '+dn+'টি করা হয়েছে · '+(items.length-dn)+'টি বাকি · '+starN+'টি স্টার');
}

function updateMcqProgress(){
  const en=LANG==='en';
  const total=MPD().length;
  const done=MPD().filter(x=>mcqDone[x.id]).length;
  const pct=total?Math.round(done*100/total):0;
  const set=(i,v)=>{const e=$(i); if(e) e.textContent=v;};
  set('mpAllLabel',(en?'Overall · ':'মোট অগ্রগতি · ')+pct+'%');
  set('mpAllText',done+'/'+total+(en?' · '+(total-done)+' left':' · বাকি '+(total-done)));
  const af=$('mpAllFill'); if(af) af.style.width=pct+'%';

  const chVal=+(window.progChFill?window.progChFill('mpCh','itqa_pgch_m',MPD()):($('mpCh')?$('mpCh').value:0));
  const chRow=$('mpChFill')&&$('mpChFill').closest('.progress-row');
  const multi=$('mpMulti');
  if(chVal){
    const qs=MPD().filter(x=>x.ch===chVal);
    const d=qs.filter(x=>mcqDone[x.id]).length;
    const p=qs.length?Math.round(d*100/qs.length):0;
    const hit=qs[0];
    const nm=hit?(hit.ch+'. '+(hit.chapter||'')):((en?'Chapter ':'অধ্যায় ')+chVal);
    if(chRow) chRow.hidden=false;
    if(multi) multi.hidden=true;
    set('mpChLabel',(en?'Chapter · ':'অধ্যায় · ')+nm+' · '+p+'%');
    set('mpChText',d+'/'+qs.length+(en?' · '+(qs.length-d)+' left':' · বাকি '+(qs.length-d)));
    const cf=$('mpChFill'); if(cf) cf.style.width=p+'%';
  }else{
    if(chRow) chRow.hidden=true;
    if(multi){
      multi.hidden=false;
      const map=new Map();
      MPD().forEach(x=>{
        if(!map.has(x.ch)) map.set(x.ch,{ch:x.ch,name:x.chapter||'',total:0,done:0});
        const o=map.get(x.ch); o.total++; if(mcqDone[x.id]) o.done++;
      });
      multi.innerHTML=[...map.values()].sort((a,b)=>a.ch-b.ch).map(o=>{
        const p=o.total?Math.round(o.done*100/o.total):0;
        return '<div class="progress-row mini"><div class="progress-label"><span>'+o.ch+'. '+esc(o.name)+' · '+p+'%</span><span>'+o.done+'/'+o.total+'</span></div><div class="progress-track"><div class="progress-fill ch" style="width:'+p+'%"></div></div></div>';
      }).join('');
    }
  }
  let ok=0,bad=0,seen=0;
  MPD().forEach(x=>{const s=mcqDone[x.id]; if(s===1)ok++; else if(s===2)bad++; else if(s)seen++;});
  const acc=(ok+bad)?Math.round(ok*100/(ok+bad)):0;
  const st=$('mpStat');
  if(st) st.innerHTML=en
    ? '<span class="g">✓ Correct <b>'+ok+'</b></span><span class="r">✗ Wrong <b>'+bad+'</b></span><span>👁 Viewed <b>'+seen+'</b></span><span>Accuracy <b>'+acc+'%</b></span>'
    : '<span class="g">✓ সঠিক <b>'+ok+'</b></span><span class="r">✗ ভুল <b>'+bad+'</b></span><span>👁 দেখা <b>'+seen+'</b></span><span>সঠিক হার <b>'+acc+'%</b></span>';
}

function mcqShow(id, pick){
  if(mcqRevealed[id]) return;            
  mcqRevealed[id]=1;
  if(pick!=null) mcqPicked[id]=+pick;
  const x=MCQ_DB.find(i=>i.id===id);
  if(x){
    if(pick!=null) mcqDone[id]=(+pick===x.ans)?1:2;
    else if(!mcqDone[id]) mcqDone[id]=3;
    saveMcqDone();
  }
  const card=document.querySelector('.mcq-card[data-mid="'+id+'"]');
  if(!card||!x){renderMcq();return;}
  const picked=(pick!=null)?+pick:null;
  const hit=(picked===x.ans);
  card.querySelectorAll('.mcq-opt').forEach((btn,i)=>{
    btn.classList.add('disabled');
    if(i===x.ans){
      btn.classList.add('correct','anim');
      if(picked!=null && !hit) btn.classList.add('late');
      if(hit){ const ico=btn.querySelector('.mcq-ico'); if(ico) mcqConfetti(ico); }
    } else if(picked===i){
      btn.classList.add('wrong','anim');
    }
  });
  if(navigator.vibrate && picked!=null){ try{ navigator.vibrate(hit?[18]:[30,40,30]); }catch(e){} }
  const exp=card.querySelector('.mcq-exp');
  if(exp){ exp.classList.remove('hidden-exp'); exp.classList.add('pop'); }
  const act=card.querySelector('.mcq-actions');
  if(act) act.innerHTML='<button type="button" class="o" data-act="mcqhide" data-id="'+esc(id)+'">'+(LANG==='en'?'Hide answer':'উত্তর লুকাও')+'</button>'+mcqAdminBtn(id);
  updateMcqProgress();
  refreshMcqInfo();
}

function mcqHide(id){
  delete mcqRevealed[id];
  delete mcqPicked[id];
  renderMcq();
}

 
const I18N={
 bn:{
  title:'Turing IT Job Solution', roleU:'ইউজার', roleA:'অ্যাডমিন',
  adminLogin:'অ্যাডমিন লগইন', adminLogout:'লগআউট',
  allCh:'সব অধ্যায়', allLv:'সব লেভেল', easy:'সহজ', mid:'মাঝারি', hard:'কঠিন',
  allSt:'সব স্ট্যাটাস', unread:'না পড়া', read:'পড়া হয়েছে', rev:'🔁 রিভিশন দিতে হবে',
  starAll:'স্টার দেওয়া (সব) ⭐', s3:'★★★ খুব গুরুত্বপূর্ণ', s2:'★★☆ মাঝারি গুরুত্বপূর্ণ', s1:'★☆☆ কম গুরুত্বপূর্ণ',
  search:'কিওয়ার্ড লিখে সার্চ করুন (শুধু ট্যাগ খুঁজতে #ট্যাগ লিখুন)',
  reset:'↺ সব ফিল্টার রিসেট করুন', more:'আরও দেখুন',
  showA:'উত্তর দেখান / লুকান', markRead:'পড়া হয়েছে মার্ক করুন', markedRead:'✓ পড়া হয়েছে',
  markRev:'🔁 রিভিশন মার্ক', markedRev:'🔁 রিভিশন দিতে হবে', starEmpty:'☆☆☆ স্টার',
  sugTitle:'🎯 আপনার দুর্বল টপিক',slow:'⏱ বেশি সময় (দুর্বল)',
  sugEmpty:'কিছু প্রশ্ন "পড়া হয়েছে" মার্ক করুন — তারপর এখানে দুর্বল টপিক সাজেস্ট হবে।',
  sugHint:'যে ট্যাগে আপনি কিছু পড়েছেন কিন্তু এখনো অনেক অপঠিত আছে — সেগুলো প্র্যাকটিস করুন।',
  found:n=>n+'টি পাওয়া গেছে', readN:n=>n+'টি পড়া', starN:n=>n+'টি স্টার', revN:n=>n+'টি রিভিশন',
  localOn:' · লোকাল সম্পাদনা চালু',
  passPh:'অ্যাডমিন পাসকোড', loginBtn:'লগইন', wrongPass:'ভুল পাসকোড',
  closeMenu:'মেনু বন্ধ করুন'
 },
 en:{
  title:'Turing IT Job Solution', roleU:'User', roleA:'Admin',
  adminLogin:'Admin Login', adminLogout:'Logout',
  allCh:'All chapters', allLv:'All levels', easy:'Easy', mid:'Medium', hard:'Hard',
  allSt:'All status', unread:'Unread', read:'Read', rev:'🔁 Needs revision',
  starAll:'Starred (all) ⭐', s3:'★★★ Very important', s2:'★★☆ Medium', s1:'★☆☆ Low',
  search:'Search keywords (use #tag for tags only)',
  reset:'↺ Reset all filters', more:'Load more',
  showA:'Show / hide answer', markRead:'Mark as read', markedRead:'✓ Read',
  markRev:'🔁 Mark revision', markedRev:'🔁 Needs revision', starEmpty:'☆☆☆ Star',
  sugTitle:'🎯 Your weak topics',slow:'⏱ Slow (weak)',
  sugEmpty:'Mark some questions as "Read" — weak topics will be suggested here.',
  sugHint:'Tags you started but still have many unread — practice these.',
  found:n=>n+' found', readN:n=>n+' read', starN:n=>n+' starred', revN:n=>n+' revision',
  localOn:' · local edits on',
  passPh:'Admin passcode', loginBtn:'Login', wrongPass:'Wrong passcode',
  closeMenu:'Close menu'
 }
};
let LANG=localStorage.getItem('itqa_lang')||'bn';
let THEME=localStorage.getItem('itqa_theme')||'auto';
let FONT=(localStorage.getItem('itqa_style2')?localStorage.getItem('itqa_font'):null)||'serif'; try{localStorage.setItem('itqa_style2','1')}catch(e){}
let FSIZE=localStorage.getItem('itqa_fsize')||'16';

function applyTheme(){
 const r=document.documentElement;
 const valid=['light','dark','ocean','forest','sunset','rose','lilac','mocha','amoled','mint'];
 if(valid.includes(THEME)) r.setAttribute('data-theme',THEME);
 else r.removeAttribute('data-theme');
 const ts=$('themeSel'); if(ts) ts.value=THEME||'auto';
 localStorage.setItem('itqa_theme',THEME);
}
function applyFont(){
 const r=document.documentElement;
 const fonts=['system','noto','serif','hind','mono','mukta','anek','baloo','tiro','mina'];
 r.setAttribute('data-font', fonts.includes(FONT)?FONT:'system');
 r.style.setProperty('--fs', (FSIZE||'16')+'px');
 const fs=$('fontSel'); if(fs) fs.value=FONT||'system';
 const ss=$('sizeSel'); if(ss) ss.value=String(FSIZE||'16');
 localStorage.setItem('itqa_font',FONT);
 localStorage.setItem('itqa_fsize',String(FSIZE||'16'));
}
function applyLang(){
 const t=(typeof I18N!=='undefined'&&I18N[LANG])||{easy:'সহজ',mid:'মাঝারি',hard:'কঠিন',roleA:'অ্যাডমিন',roleU:'ইউজার',adminLogout:'লগআউট',adminLogin:'অ্যাডমিন লগইন',found:n=>n+'টি',readN:n=>n+'টি পড়া',starN:n=>n+'টি স্টার',revN:n=>n+'টি রিভিশন',localOn:'',showA:'উত্তর দেখান / লুকান',markRead:'পড়া হয়েছে মার্ক করুন',markedRead:'✓ পড়া হয়েছে',markRev:'🔁 রিভিশন মার্ক',markedRev:'🔁 রিভিশন দিতে হবে',starEmpty:'☆☆☆ স্টার',allCh:'সব অধ্যায়',allLv:'সব লেভেল',allSt:'সব স্ট্যাটাস',unread:'না পড়া',read:'পড়া হয়েছে',rev:'🔁 রিভিশন দিতে হবে',starAll:'স্টার',s3:'★★★',s2:'★★☆',s1:'★☆☆',search:'সার্চ',reset:'↺ রিসেট',more:'আরও',passPh:'পাসকোড',loginBtn:'লগইন',wrongPass:'ভুল',closeMenu:'বন্ধ',sugTitle:'দুর্বল টপিক',sugEmpty:'',sugHint:''};
 document.documentElement.lang=LANG;
 const nm=document.getElementById('appName'); if(nm)nm.textContent=t.title;
 document.title=t.title;
 const ch=$('ch');
 if(ch){
  const cur=ch.value;
  const opts=['<option value="0">'+t.allCh+'</option>'];
  if(typeof chapters==='function'){
   chapters().forEach(([n,name])=>opts.push('<option value="'+n+'">'+n+'. '+esc(name)+'</option>'));
  }else{
   for(let i=1;i<ch.options.length;i++)opts.push(ch.options[i].outerHTML);
  }
  ch.innerHTML=opts.join('');
  ch.value=cur||'0';
 }
 const df=$('df'); if(df){df.options[0].textContent=t.allLv;df.options[1].textContent=t.easy;df.options[2].textContent=t.mid;df.options[3].textContent=t.hard}
 const st=$('st'); if(st){st.options[0].textContent=t.allSt;st.options[1].textContent=t.unread;st.options[2].textContent=t.read;st.options[3].textContent=t.rev;if(st.options[4]&&st.options[4].value==='slow'){st.options[4].textContent=t.slow||'⏱ বেশি সময় (দুর্বল)';st.options[5].textContent=t.starAll;st.options[6].textContent=t.s3;st.options[7].textContent=t.s2;st.options[8].textContent=t.s1}else{st.options[4].textContent=t.starAll;st.options[5].textContent=t.s3;st.options[6].textContent=t.s2;st.options[7].textContent=t.s1}}
 const s=$('s'); if(s)s.placeholder=t.search;
 const rf=$('rf'); if(rf){const _l=LANG==='en'?'Reset all filters':'সব ফিল্টার রিসেট করুন';rf.title=_l;rf.setAttribute('aria-label',_l);const _x=$('rfL');if(_x)_x.textContent=LANG==='en'?'Reset':'রিসেট'}
 const more=$('more'); if(more)more.textContent=t.more;
 const ct=$('cleartimes'); if(ct){const _l=LANG==='en'?'Clear all reading times':'সব পড়ার সময় মুছুন';ct.title=_l;ct.setAttribute('aria-label',_l);const _x=$('ctL');if(_x)_x.textContent=LANG==='en'?'Clear time':'সময় মুছুন'}
 const hb=$('helpBtn'); if(hb){const _l=LANG==='en'?'App guide / Help':'অ্যাপ গাইড / সাহায্য';hb.title=_l;hb.setAttribute('aria-label',_l);const _x=$('hbL');if(_x)_x.textContent=LANG==='en'?'Guide':'গাইড'}
 const mq=$('mcqBtn'); if(mq)mq.textContent=LANG==='en'?'📝 MCQ Practice':'📝 MCQ প্র্যাকটিস';
 const bq=$('bookBtn'); if(bq)bq.textContent=LANG==='en'?'✍️ Back to Written':'✍️ Written-এ ফিরুন';
 syncModeSw();
 if(mcqMode) renderMcq();

 const fsel=$('fontSel');
 if(fsel){
  const fl=LANG==='en'
   ?['Font · System','Font · Noto Sans','Font · Serif (reading)','Font · Hind Siliguri','Font · Mono']
   :['ফন্ট · সিস্টেম','ফন্ট · Noto Sans','ফন্ট · সেরিফ (পড়া)','ফন্ট · Hind Siliguri','ফন্ট · মোনো'];
  for(let i=0;i<fsel.options.length&&i<fl.length;i++) fsel.options[i].textContent=fl[i];
 }
 const ssel=$('sizeSel');
 if(ssel){
  const sl=LANG==='en'
   ?['Size · Small','Size · Medium','Size · Large','Size · XL']
   :['সাইজ · ছোট','সাইজ · মাঝারি','সাইজ · বড়','সাইজ · আরও বড়'];
  for(let i=0;i<ssel.options.length&&i<sl.length;i++) ssel.options[i].textContent=sl[i];
 }

 const lgp=$('lgp'); if(lgp)lgp.placeholder=t.passPh;
 const lgb=$('lgb'); if(lgb)lgb.textContent=t.loginBtn;
 const close=$('closeMenu'); if(close)close.setAttribute('aria-label',t.closeMenu);
 const sugT=$('sugTitle'); if(sugT)sugT.textContent=t.sugTitle;
 const ls=$('langSel'); if(ls) ls.value=LANG||'bn';
 const ts=$('themeSel');
 if(ts){
  const labels=LANG==='en'
   ?['Theme · Auto','Theme · Light','Theme · Dark','Theme · Ocean','Theme · Forest','Theme · Sunset']
   :['থিম · Auto','থিম · Light','থিম · Dark','থিম · Ocean','থিম · Forest','থিম · Sunset'];
  for(let i=0;i<ts.options.length&&i<labels.length;i++) ts.options[i].textContent=labels[i];
 }
 if(ls){
  ls.options[0].textContent=LANG==='en'?'Language · বাংলা':'ভাষা · বাংলা';
  ls.options[1].textContent=LANG==='en'?'Language · English':'ভাষা · English';
 }
 localStorage.setItem('itqa_lang',LANG);
 if(typeof render==='function')render();
}

function weakSuggestions(){
 const t=(typeof I18N!=='undefined'&&I18N[LANG])||{sugTitle:'দুর্বল টপিক',sugEmpty:'কিছু প্রশ্ন পড়ুন — দুর্বল টপিক এখানে আসবে।',sugHint:'বেশি সময় বা অপঠিত ট্যাগ',slow:'⏱ বেশি সময় (দুর্বল)'};
 const box=$('sugBox'), chips=$('sugChips'), empty=$('sugEmpty');
 if(!box||!chips)return;
 const avg=avgReadTime();
 const slowTags={};  
 const readTags={};
 DB.forEach(x=>{
  const tSpent=+(S.time&&S.time[x.id]||0);
  const isSlow=tSpent>=MAX_READ_SEC||(avg>0&&tSpent>avg*1.6);
  if(isSlow){
   (x.tags||[]).forEach(tag=>{slowTags[tag]=(slowTags[tag]||0)+1});
  }
  if(S.read[x.id]){
   (x.tags||[]).forEach(tag=>{readTags[tag]=(readTags[tag]||0)+1});
  }
 });
 const scored=[];
  
 Object.keys(slowTags).forEach(tag=>{
  scored.push({tag,slow:slowTags[tag],unread:0,total:0,score:1000+slowTags[tag],kind:'slow'});
 });
 Object.keys(readTags).forEach(tag=>{
  if(slowTags[tag])return;  
  let unread=0,total=0;
  DB.forEach(x=>{
   if(!(x.tags||[]).includes(tag))return;
   total++;
   if(!S.read[x.id])unread++;
  });
  if(unread>0)scored.push({tag,unread,total,read:readTags[tag],score:unread,kind:'unread'});
 });
 scored.sort((a,b)=>b.score-a.score||b.total-a.total);
 const top=scored.slice(0,12);
  
 let html='';
 const slowCount=Object.keys(S.time||{}).filter(id=>{const t=S.time[id];return t>=MAX_READ_SEC||(avg>0&&t>avg*1.6)}).length;
 if(slowCount){
  html+='<button class="tag slowtag" data-act="filterslow" title="গড়ের চেয়ে ৬০% বেশি সময় লাগা প্রশ্ন">⏱ দুর্বল প্রশ্ন · '+slowCount+'</button>';
 }
 if(!top.length&&!slowCount){
  box.hidden=false;
  chips.innerHTML='';
  empty.hidden=false;
  empty.textContent=t.sugEmpty||'কিছু প্রশ্ন পড়ুন — দুর্বল টপিক এখানে আসবে।';
  return;
 }
 empty.hidden=true;
 box.hidden=false;
 html+=top.map(x=>{
  if(x.kind==='slow')return '<button class="tag slowtag" data-act="tag" data-id="'+esc(x.tag)+'" title="এই ট্যাগে বেশি সময় লেগেছে">⏱ #'+esc(x.tag)+' · '+x.slow+'</button>';
  return '<button class="tag" data-act="tag" data-id="'+esc(x.tag)+'" title="'+(t.sugHint||'')+'">#'+esc(x.tag)+' · '+x.unread+' left</button>';
 }).join('');
 chips.innerHTML=html;
}

 
const _origRender=typeof render==='function'?render:null;
 

const _ts=document.getElementById('themeSel');
if(_ts){ _ts.value=THEME||'auto'; _ts.addEventListener('change',()=>{ THEME=_ts.value; applyTheme(); }); }
const _ls=document.getElementById('langSel');
if(_ls){ _ls.value=LANG||'bn'; _ls.addEventListener('change',()=>{ LANG=_ls.value; applyLang();renderRem(); }); }
const _fs=document.getElementById('fontSel');
if(_fs){ _fs.value=FONT||'system'; _fs.addEventListener('change',()=>{ FONT=_fs.value; applyFont(); }); }
const _ss=document.getElementById('sizeSel');
if(_ss){ _ss.value=String(FSIZE||'16'); _ss.addEventListener('change',()=>{ FSIZE=_ss.value; applyFont(); }); }



const _HELP_X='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';
let _HELP=null,_HELP_P=null;
function _loadHelp(){
 if(_HELP)return Promise.resolve(_HELP);
 if(_HELP_P)return _HELP_P;
 if(!window.__decText)return Promise.reject(new Error('locked'));
 _HELP_P=window.__decText(_HELP_X).then(function(t){_HELP=JSON.parse(t);try{window.HELP=_HELP}catch(e){}return _HELP}).catch(function(e){_HELP_P=null;throw e});
 return _HELP_P;
}
(function(){var n=0;function pre(){if(_HELP||n++>40)return;_loadHelp().catch(function(){setTimeout(pre,1500)})}window.addEventListener('itqa-auth',pre);setTimeout(pre,2500)})();
function showHelp(on){
 const pan=$('helpPanel'), body=$('helpBody'), title=$('helpTitle');
 if(!pan)return;
 if(!on){pan.hidden=true;return}
 pan.hidden=false;
 window.scrollTo(0,0);
 document.body.classList.remove('menu');
 if(body&&!_HELP)body.innerHTML='<p style="padding:16px">…</p>';
 _loadHelp().then(function(H){
  const h=H[LANG]||H.bn;
  if(title)title.textContent=h.title;
  if(body)body.innerHTML=h.html;
 }).catch(function(){
  if(body)body.innerHTML='<p style="padding:16px">'+(LANG==='en'?'Please sign in and try again.':'লগইন করে আবার চেষ্টা করুন।')+'</p>';
 });
}

window.addEventListener('beforeunload',stopAllTimers);window.addEventListener('visibilitychange',()=>{if(document.hidden)stopAllTimers()});
$('resetStudyTime')&&($('resetStudyTime').onclick=()=>{if(!confirm(LANG==='en'?'Reset all accumulated reading times?':'সব প্রশ্নের জমা পড়ার সময় রিসেট করবেন?'))return;Object.keys(openTimers).forEach(k=>delete openTimers[k]);openAnswers.clear();S.time={};S.lastRead={};saveMarks();render();renderRem();});
$('resetRemLogs')&&($('resetRemLogs').onclick=()=>{if(!confirm(LANG==='en'?'Clear today’s Reminisce logs?':'আজকের Reminisce লগ মুছে ফেলবেন?'))return;REM={date:localDayKey(),entries:[]};saveRem();renderRem();});
 
var WPART=(function(){try{return localStorage.getItem('itqa_wpart')==='cm'?'cm':'py'}catch(e){return 'py'}})();
var MPART=(function(){try{var p=localStorage.getItem('itqa_mpart');return p==='py'||p==='website'?p:'cm'}catch(e){return 'cm'}})();
function partW(x){return x&&x.src==='cm'?'cm':'py'}
function partM(x){return x&&x.src==='website'?'website':(x&&(x.src==='py'||x.prev===true)?'py':'cm')}
var WSEC=(function(){try{return localStorage.getItem('itqa_wsec')==='ex'?'ex':'ch'}catch(e){return 'ch'}})();
function secW(x){return x&&x.sec==='ex'?'ex':'ch'}
function keyW(x){return partW(x)==='cm'?'cm':(secW(x)==='ex'?'pyex':'py')}
function curKeyW(){return WPART==='cm'?'cm':(WSEC==='ex'?'pyex':'py')}
function inWPart(x){return partW(x)===WPART&&(WPART!=='py'||secW(x)===WSEC)}
function inMPart(x){return partM(x)===MPART}
function MPD(){return MCQ_DB.filter(inMPart)}
function mcqStOk(x){var e=$('mcqSt'),v=e?e.value:'all';if(v==='done')return !!mcqDone[x.id];if(v==='undone')return !mcqDone[x.id];if(v==='star')return !!mcqStar[x.id];return true}
 
var PFK={w:['ch','df','st'],m:['mcqCh','mcqDiff','mcqSt']},PFD=['0','-1','all'];
function pfAll(){try{return JSON.parse(localStorage.getItem('itqa_pf')||'{}')||{}}catch(e){return {}}}
function pfKey(k){return k==='w'?('w_'+WPART+(WPART==='py'&&WSEC==='ex'?'ex':'')):('m_'+MPART)}
function savePF(k){var a=pfAll();a[pfKey(k)]=PFK[k].map(function(i){return $(i)?$(i).value:''});try{localStorage.setItem('itqa_pf',JSON.stringify(a))}catch(e){}}
function loadPF(k){var v=pfAll()[pfKey(k)];PFK[k].forEach(function(i,n){var e=$(i);if(!e)return;var val=(v&&v[n]!=null)?v[n]:PFD[n];if(![].some.call(e.options,function(o){return o.value===val}))val=PFD[n];e.value=val})}
 
function curKind(){return mcqMode?'m':'w'}
function nexamVis(){var e=$('nexam'),s=$('nsrc');if(e&&s)e.style.display=s.value==='pyex'?'':'none'}
function syncSub(){var k=curKind(),cur=k==='w'?WPART:MPART,pf=k==='w'?partW:partM,src=k==='w'?DB:MCQ_DB;
 var a=$('subPy'),b=$('subCm'),w=$('subWebsite');if(!a||!b)return;var n={py:0,cm:0,website:0},ne=0,nc=0;src.forEach(function(x){n[pf(x)]++;if(k==='w'&&pf(x)==='py'){if(secW(x)==='ex')ne++;else nc++}});
 a.textContent='Previous Year · '+n.py;b.textContent='Custom Made · '+n.cm;
 a.className=cur==='py'?'on':'o';b.className=cur==='cm'?'on':'o';
 if(w){w.hidden=k!=='m';w.textContent='Website · '+n.website;w.className=cur==='website'?'on':'o'}
 var st=$('secTabs');if(st){st.hidden=!(k==='w'&&WPART==='py');var e1=$('secEx'),e2=$('secCh');if(e1){e1.textContent='Exam Wise · '+ne;e1.className=WSEC==='ex'?'on':'o'}if(e2){e2.textContent='Chapter Wise · '+nc;e2.className=WSEC==='ch'?'on':'o'}}
 if($('nsrc'))$('nsrc').value=curKeyW();nexamVis();if($('usrc')&&$('usrc').value!==curKeyW()&&!$('udet').open)$('usrc').value=curKeyW()}
function setPart(p){var k=curKind();savePF(k);if(k==='w')WPART=p;else MPART=p;try{localStorage.setItem(k==='w'?'itqa_wpart':'itqa_mpart',p)}catch(e){}
 if(k==='m')fillMcqCh();loadPF(k);if(k==='w'){limit=100;render()}else{mcqLimit=20;renderMcq()}syncSub()}
try{window.setPart=setPart;window.setSec=setSec}catch(e){}
function setSec(s){savePF('w');WSEC=s==='ex'?'ex':'ch';try{localStorage.setItem('itqa_wsec',WSEC)}catch(e){}loadPF('w');limit=100;if(!mcqMode)render();else syncSub()}
function setWKey(it){savePF('w');var p=it.src==='cm'?'cm':'py';WPART=p;if(p==='py')WSEC=it.sec==='ex'?'ex':'ch';try{localStorage.setItem('itqa_wpart',p);localStorage.setItem('itqa_wsec',WSEC)}catch(e){}loadPF('w');limit=100;if(!mcqMode)render();else syncSub()}
function setWPart(p){savePF('w');WPART=p;try{localStorage.setItem('itqa_wpart',p)}catch(e){}loadPF('w');limit=100;if(!mcqMode)render();else syncSub()}
var _sm=setMode;setMode=function(){_sm.apply(this,arguments);syncSub()};
var _rn=render;render=function(){_rn.apply(this,arguments);syncSub();
 if(!mcqMode&&DB.length&&!DB.some(inWPart)){$('list').innerHTML='<div class="meta" style="padding:22px 8px;text-align:center">'+(LANG==='en'?'No questions added to this part yet.':'এই অংশে এখনো কোনো প্রশ্ন যোগ করা হয়নি।')+'</div>';$('more').hidden=true}};
var _rm=renderMcq;renderMcq=function(){_rm.apply(this,arguments);syncSub();
 if(!MPD().length){$('mcqList').innerHTML='<div class="meta" style="padding:22px 8px;text-align:center">'+(LANG==='en'?'No MCQs added to this part yet.':'এই অংশে এখনো কোনো MCQ যোগ করা হয়নি।')+'</div>';$('mcqMore').hidden=true}};
 
function relabel(){var en=LANG==='en';
 function set(id,map){var e=$(id);if(!e)return;[].forEach.call(e.options,function(o,i){var t=map[o.value];if(t!=null)o.textContent=t})}
 set('themeSel',{auto:'Auto',light:'Light',dark:'Dark',ocean:'Ocean',forest:'Forest',sunset:'Sunset',rose:'Rose',lilac:'Lilac',mocha:'Mocha',amoled:'Amoled',mint:'Mint'});
 set('langSel',{bn:'বাংলা',en:'English'});
 set('fontSel',{system:'System',noto:'Noto',serif:'Serif',hind:'Hind',mono:'Mono',mukta:'Mukta',anek:'Anek',baloo:'Baloo',tiro:'Tiro',mina:'Mina'});
 set('sizeSel',{'15':'1','16':'2','18':'3','20':'4','22':'5'});
 set('mcqSt',en?{all:'All status',done:'Done',undone:'Pending',star:'Starred'}:{all:'সব স্ট্যাটাস',done:'সম্পন্ন',undone:'বাকি',star:'স্টার'})}
var _al=applyLang;applyLang=function(){_al.apply(this,arguments);relabel();try{renderRem()}catch(e){}};
 
function dtdLoad(){try{return JSON.parse(localStorage.getItem('itqa_dtd')||'{}')||{}}catch(e){return {}}}
function archiveRem(r){try{if(!r||!r.date||!Array.isArray(r.entries))return;var ids=[];r.entries.forEach(function(e){if(e&&e.id&&ids.indexOf(e.id)<0)ids.push(e.id)});if(!ids.length)return;
  try{var fl=JSON.parse(localStorage.getItem('itqa_dtd_full')||'{}')||{},oe=fl[r.date]||[],sn={};oe.forEach(function(q){sn[q.id+'|'+q.startAt]=1});r.entries.forEach(function(q){if(q&&q.id&&!sn[q.id+'|'+q.startAt])oe.push({id:q.id,startAt:q.startAt,endAt:q.endAt,seconds:q.seconds})});fl[r.date]=oe;var fk=Object.keys(fl).sort();while(fk.length>7)delete fl[fk.shift()];localStorage.setItem('itqa_dtd_full',JSON.stringify(fl))}catch(x){}
 var o=dtdLoad(),old=o[r.date]||[];ids.forEach(function(i){if(old.indexOf(i)<0)old.push(i)});o[r.date]=old;
 var ks=Object.keys(o).sort();while(ks.length>7)delete o[ks.shift()];localStorage.setItem('itqa_dtd',JSON.stringify(o))}catch(e){}}
function codeOf(id){var p=String(id).split('-');return 'Ch'+p[0]+'Q'+p[1]}
function cmpId(a,b){var x=String(a).split('-').map(Number),y=String(b).split('-').map(Number);return (x[0]-y[0])||(x[1]-y[1])||0}
var _lastDaily='',_lastDtd='';
function renderDaily(){var box=$('remDaily');if(!box)return;var en=LANG==='en',ids=[];(REM.entries||[]).forEach(function(e){if(ids.indexOf(e.id)<0)ids.push(e.id)});Object.keys(openTimers).forEach(function(i){if(ids.indexOf(i)<0)ids.push(i)});
 var m={};ids.forEach(function(id){var q=DB.find(function(x){return x.id===id}),ch=q?q.ch:+String(id).split('-')[0];if(!m[ch])m[ch]={ch:ch,name:q?q.chapter:'',n:0};m[ch].n++});
 var rows=Object.keys(m).map(function(k){return m[k]}).sort(function(a,b){return a.ch-b.ch}).map(function(o){var tot=DB.filter(function(x){return x.ch===o.ch}).length,p=tot?Math.min(100,Math.round(o.n*100/tot)):0;
  return '<div class="progress-row mini"><div class="progress-label"><span>Ch'+o.ch+' · '+esc(o.name||'')+'</span><span>'+o.n+'/'+tot+'</span></div><div class="progress-track"><div class="progress-fill ch" style="width:'+p+'%"></div></div></div>'}).join('');
 var h='<div class="meta" style="margin:2px 0 4px"><b>'+(en?'Daily progress (by chapter)':'ডেইলি প্রগ্রেস (অধ্যায় অনুযায়ী)')+'</b></div>'+(rows||'<div class="meta">'+(en?'Nothing read yet today.':'আজ এখনো কিছু পড়া হয়নি।')+'</div>');
 if(h!==_lastDaily){_lastDaily=h;box.innerHTML=h}}
function renderDtd(){var box=$('dtdBody');if(!box)return;var en=LANG==='en',o=dtdLoad(),days=[],mx=1,tot=0;
 for(var n=1;n<=7;n++){var d=new Date();d.setDate(d.getDate()-n);var k=localDayKey(d),ids=(o[k]||[]).slice().sort(cmpId);days.push({d:d,ids:ids});mx=Math.max(mx,ids.length);tot+=ids.length}
 var h=days.map(function(x){var p=Math.round(x.ids.length*100/mx),lab=x.d.toLocaleDateString(en?'en-US':'bn-BD',{weekday:'short',day:'numeric',month:'short'});
  return '<div style="padding:8px 0;border-bottom:1px solid var(--border)"><div class="progress-label"><span><b>'+esc(lab)+'</b></span><span>'+x.ids.length+(en?' read':'টি পড়া')+'</span></div><div class="progress-track"><div class="progress-fill" style="width:'+p+'%"></div></div><div>'+(x.ids.length?x.ids.map(function(i){return '<span class="dchip">'+esc(codeOf(i))+'</span>'}).join(''):'<span class="meta">'+(en?'No reading':'পড়া হয়নি')+'</span>')+'</div></div>'}).join('');
 var t=$('dtdTitle'),pl=$('dtdPill'),sm=$('dtdSummary');if(t)t.textContent='📅 Day to day progress';if(pl)pl.textContent=en?'7 days':'৭ দিন';if(sm)sm.textContent=(en?'Last 7 days: ':'গত ৭ দিনে: ')+tot+(en?' questions read':'টি প্রশ্ন পড়া হয়েছে');
 if(h!==_lastDtd){_lastDtd=h;box.innerHTML=h}}
var _rr=renderRem;renderRem=function(){_rr.apply(this,arguments);renderDaily();renderDtd()};
 
function appConfirm(msg,okText,fn){var old=document.getElementById('amod');if(old)old.remove();
 var w=document.createElement('div');w.className='amod';w.id='amod';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
 var b=document.createElement('div');b.className='box';var p=document.createElement('p');p.textContent=msg;var bar=document.createElement('div');bar.className='bar';
 var c=document.createElement('button');c.type='button';c.className='o';c.textContent=LANG==='en'?'Cancel':'বাতিল';
 var k=document.createElement('button');k.type='button';k.textContent=okText;k.style.cssText='background:var(--bad);color:#fff;border-color:transparent';
 function close(){w.remove();document.removeEventListener('keydown',kd)}function kd(e){if(e.key==='Escape')close()}
 c.onclick=close;k.onclick=function(){close();fn()};w.onclick=function(e){if(e.target===w)close()};document.addEventListener('keydown',kd);
 bar.appendChild(c);bar.appendChild(k);b.appendChild(p);b.appendChild(bar);w.appendChild(b);document.body.appendChild(w);k.focus()}
$('resetRemLogs')&&($('resetRemLogs').onclick=function(){appConfirm(LANG==='en'?'Remove today’s Reminisce logs?':'আজকের Reminisce লগ মুছে ফেলবেন?',LANG==='en'?'Remove':'মুছুন',function(){REM={date:localDayKey(),entries:[]};saveRem();renderRem()})});
$('resetStudyTime')&&($('resetStudyTime').onclick=function(){appConfirm(LANG==='en'?'Reset all accumulated reading times?':'সব প্রশ্নের জমা পড়ার সময় রিসেট করবেন?',LANG==='en'?'Reset':'রিসেট',function(){Object.keys(openTimers).forEach(function(k){delete openTimers[k]});openAnswers.clear();S.time={};S.lastRead={};saveMarks();render();renderRem()})});
 
var MCQL={};try{MCQL=JSON.parse(localStorage.getItem('itqa_mcq_local')||'{}')||{}}catch(e){MCQL={}}
function saveMcqLocal(){try{localStorage.setItem('itqa_mcq_local',JSON.stringify(MCQL));return true}catch(e){alert('সেভ করা যায়নি (ব্রাউজার স্টোরেজ বন্ধ)।')}}
function putMcq(x){var k=MCQ_DB.findIndex(function(y){return y.id===x.id});if(k>=0)MCQ_DB[k]=x;else MCQ_DB.push(x)}
function applyMcqLocal(){Object.keys(MCQL).forEach(function(k){putMcq(MCQL[k])})}
function mcqChaps(){var m=new Map();DB.forEach(function(x){m.set(x.ch,x.chapter)});MCQ_DB.forEach(function(x){if(!m.has(x.ch))m.set(x.ch,x.chapter)});return Array.from(m).sort(function(a,b){return a[0]-b[0]})}
function amChFill(){var s=$('amCh');if(!s)return;var c=s.value;s.innerHTML=mcqChaps().map(function(a){return '<option value="'+a[0]+'">'+a[0]+'. '+esc(a[1]||'')+'</option>'}).join('');if(c)s.value=c}
function amLoad(){var x=MCQ_DB.find(function(i){return i.id===$('amSel').value});$('amMsg').textContent='';$('amQ').value=x?x.q:'';['amA','amB','amC','amD'].forEach(function(id,n){$(id).value=x?(x.opts[n]||''):''});$('amAns').value=x?String(x.ans):'0';$('amLv').value=x?String(x.d):'1';$('amExp').value=x?(x.exp||''):'';if(x)$('amCh').value=String(x.ch)}
function amList(){var t=$('amType').value,prev=$('amSel').value,items=MCQ_DB.filter(function(x){return partM(x)===t});
 $('amSel').innerHTML='<option value="">➕ নতুন MCQ যোগ করুন</option>'+items.map(function(x){return '<option value="'+esc(x.id)+'">'+x.ch+'. '+esc(x.q.length>60?x.q.slice(0,60)+'…':x.q)+'</option>'}).join('');
 if(items.some(function(x){return x.id===prev}))$('amSel').value=prev;amLoad()}
function amSave(){var q=$('amQ').value.trim(),o=['amA','amB','amC','amD'].map(function(i){return $(i).value.trim()});
 if(!q||o.some(function(v){return !v})){$('amMsg').textContent='প্রশ্ন ও চারটি অপশনই লিখুন';return}
 var ch=+$('amCh').value,nm=(mcqChaps().find(function(c){return c[0]===ch})||[0,''])[1],cur=MCQ_DB.find(function(i){return i.id===$('amSel').value});
 var item={id:cur?cur.id:'mx'+Date.now().toString(36),ch:ch,chapter:nm,d:+$('amLv').value,q:q,opts:o,ans:+$('amAns').value,exp:$('amExp').value.trim(),src:cur?partM(cur):$('amType').value};
 putMcq(item);MCQL[item.id]=item;saveMcqLocal();fillMcqCh();amList();
 if(cur){$('amSel').value=item.id;amLoad()}else{$('amSel').value='';amLoad()}
 $('amMsg').textContent=cur?'আপডেট হয়েছে ✓':'যোগ হয়েছে ✓ ('+({py:'Previous Year',cm:'Custom Made',website:'Website'}[item.src]||item.src)+')';syncSub();if(mcqMode)renderMcq()}


 
var SH_CSS='.shcard{box-sizing:border-box;width:760px;background:#fff;color:#0f172a;font-family:system-ui,-apple-system,"Segoe UI","Nirmala UI","Kohinoor Bangla","Bangla Sangam MN",Roboto,"Noto Sans Bengali",sans-serif;border:1px solid #e2e8f0;padding-bottom:12px}'+
'.shcard .sh-h{background:#1d4ed8;color:#fff;padding:22px 28px;font-size:30px;font-weight:800;letter-spacing:.3px;line-height:1.3}'+
'.shcard .sh-b{padding:22px 28px 6px}'+
'.shcard .sh-ch{font-size:15px;font-weight:700;color:#1d4ed8;background:#eff6ff;display:inline-block;padding:5px 14px;border-radius:999px;margin:0 0 16px;line-height:1.5}'+
'.shcard .sh-l{font-size:15px;font-weight:800;letter-spacing:.06em;color:#475569;text-transform:uppercase;margin:8px 0 6px}'+
'.shcard .sh-q{font-size:22px;font-weight:700;line-height:1.55;margin:0 0 18px;overflow-wrap:anywhere}'+
'.shcard .sh-a{font-size:17px;line-height:1.8;border-left:4px solid #16a34a;padding:6px 0 6px 16px;background:#f0fdf4;overflow-wrap:anywhere}'+
'.shcard .sh-a.pl{white-space:pre-line}'+
'.shcard .sh-a table{border-collapse:collapse;max-width:100%;margin:8px 0}.shcard .sh-a th,.shcard .sh-a td{border:1px solid #cbd5e1;padding:6px 10px;text-align:left}'+
'.shcard .sh-a code,.shcard .sh-a pre{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:15px;background:#e2e8f0;padding:1px 6px;border-radius:5px}'+
'.shcard .sh-a pre{padding:10px 12px;white-space:pre-wrap}'+
'.shcard .sh-a img{max-width:100%}.shcard .sh-a ul,.shcard .sh-a ol{margin:6px 0;padding-left:24px}.shcard .sh-a p{margin:6px 0}'+
'.shcard .sh-o{border:1.5px solid #cbd5e1;border-radius:10px;padding:8px 14px;margin:7px 0;font-size:17px;line-height:1.5}'+
'.shcard .sh-o.ok{border-color:#16a34a;background:#f0fdf4;font-weight:700;color:#14532d}'+
'.shcard .sh-f{margin:16px 28px 0;padding-top:14px;border-top:1px dashed #cbd5e1;font-size:15px;color:#475569;line-height:1.5}';
function shTime(){var d=new Date(),M=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'],h=d.getHours(),ap=h>=12?'PM':'AM';h=h%12||12;
 return d.getDate()+' '+M[d.getMonth()]+' '+d.getFullYear()+', '+h+':'+String(d.getMinutes()).padStart(2,'0')+' '+ap}
function shPlain(html){var h=document.createElement('div');h.style.cssText='position:fixed;left:-10000px;top:0;width:700px';h.innerHTML=html;document.body.appendChild(h);var t=(h.innerText||h.textContent||'').replace(/\n{3,}/g,'\n\n').trim();h.remove();return t}
function shData(kind,id){var en=LANG==='en',L=en?{ch:'Chapter ',q:'Question',a:'Answer',ex:'Explanation',when:'Shared on'}:{ch:'অধ্যায় ',q:'প্রশ্ন',a:'উত্তর',ex:'ব্যাখ্যা',when:'শেয়ারের সময়'},x,body='',tm=shTime(),txt;
 if(kind==='w'){x=DB.find(function(i){return i.id===id});if(!x||!x.a)return null;
  body='<div class="sh-l">'+L.q+'</div><div class="sh-q">'+esc(x.q)+'</div><div class="sh-l">'+L.a+'</div><div class="sh-a">'+clean(x.a)+'</div>';
  txt=[L.q+': '+x.q,'',L.a+':',shPlain(clean(x.a))].join('\n')}
 else{x=MCQ_DB.find(function(i){return i.id===id});if(!x)return null;
  body='<div class="sh-l">'+L.q+'</div><div class="sh-q">'+esc(x.q)+'</div>'+x.opts.map(function(o,i){return '<div class="sh-o'+(i===x.ans?' ok':'')+'">'+'ABCD'[i]+'. '+esc(o)+(i===x.ans?' ✓':'')+'</div>'}).join('')+
   '<div class="sh-l" style="margin-top:14px">'+L.a+': '+'ABCD'[x.ans]+'</div>'+(x.exp?'<div class="sh-l">'+L.ex+'</div><div class="sh-a pl">'+esc(x.exp)+'</div>':'');
  txt=[L.q+': '+x.q,''].concat(x.opts.map(function(o,i){return 'ABCD'[i]+'. '+o+(i===x.ans?' ✓':'')}),['',L.a+': '+'ABCD'[x.ans]]).concat(x.exp?['',L.ex+': '+x.exp]:[]).join('\n')}
 var chLine=L.ch+x.ch+(x.chapter?': '+x.chapter:'');
 return {id:id,title:x.q,text:'Turing IT Job Solution\n\n'+chLine+'\n\n'+txt+'\n\n'+L.when+': '+tm,html:'<div class="shcard" xmlns="http://www.w3.org/1999/xhtml"><style>'+SH_CSS+'</style><div class="sh-h">Turing IT Job Solution</div><div class="sh-b"><div class="sh-ch">'+esc(chLine)+'</div>'+body+'</div><div class="sh-f">'+L.when+': '+tm+'</div></div>'}}
function shRender(html){return new Promise(function(res,rej){
 var host=document.createElement('div');host.style.cssText='position:fixed;left:-10000px;top:0;width:760px';host.innerHTML=html;document.body.appendChild(host);
 var card=host.querySelector('.shcard'),W=760,H=Math.ceil(card.getBoundingClientRect().height)+16;var CH=Math.ceil(card.getBoundingClientRect().height);card.style.position='relative';card.style.overflow='hidden';var wm=document.createElement('div');wm.style.cssText='position:absolute;left:0;top:0;width:760px;height:'+CH+'px;overflow:hidden;pointer-events:none';for(var wy=70;wy<CH+60;wy+=230){var ws=document.createElement('span');ws.textContent='Turing IT Job Solution';ws.style.cssText='position:absolute;left:-60px;width:880px;top:'+wy+'px;text-align:center;font-size:44px;font-weight:800;white-space:nowrap;color:rgba(29,78,216,.055);transform:rotate(-25deg);letter-spacing:1px';wm.appendChild(ws)}card.appendChild(wm);var xml=new XMLSerializer().serializeToString(card);host.remove();
 var svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'"><foreignObject x="0" y="0" width="'+W+'" height="'+H+'">'+xml+'</foreignObject></svg>',img=new Image();
 img.onload=function(){try{var sc=Math.min(2,Math.sqrt(12e6/(W*H))),cv=document.createElement('canvas');cv.width=Math.round(W*sc);cv.height=Math.round(H*sc);
  var cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);cx.scale(sc,sc);cx.drawImage(img,0,0,W,H);
  cv.toBlob(function(b){b?res({blob:b,url:URL.createObjectURL(b),cv:cv,W:W,H:H}):rej(new Error('blob'))},'image/png')}catch(e){rej(e)}};
 img.onerror=function(){rej(new Error('img'))};img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)})}
function shPdf(r){var j=atob(r.cv.toDataURL('image/jpeg',0.92).split(',')[1]),u=new Uint8Array(j.length);for(var i=0;i<j.length;i++)u[i]=j.charCodeAt(i);
 var w=r.W*0.75,h=r.H*0.75,k=Math.min(1,14400/Math.max(w,h));w*=k;h*=k;var enc=new TextEncoder(),parts=[],off=[],len=0;
 function add(x){var b=typeof x==='string'?enc.encode(x):x;parts.push(b);len+=b.length}
 add('%PDF-1.4\n');off[1]=len;add('1 0 obj\n<</Type/Catalog/Pages 2 0 R>>\nendobj\n');
 off[2]=len;add('2 0 obj\n<</Type/Pages/Kids[3 0 R]/Count 1>>\nendobj\n');
 off[3]=len;add('3 0 obj\n<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+w.toFixed(2)+' '+h.toFixed(2)+']/Resources<</XObject<</Im0 4 0 R>>>>/Contents 5 0 R>>\nendobj\n');
 off[4]=len;add('4 0 obj\n<</Type/XObject/Subtype/Image/Width '+r.cv.width+'/Height '+r.cv.height+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+u.length+'>>\nstream\n');add(u);add('\nendstream\nendobj\n');
 var c='q '+w.toFixed(2)+' 0 0 '+h.toFixed(2)+' 0 0 cm /Im0 Do Q';off[5]=len;add('5 0 obj\n<</Length '+c.length+'>>\nstream\n'+c+'\nendstream\nendobj\n');
 var xr=len,x='xref\n0 6\n0000000000 65535 f \n';for(var n=1;n<=5;n++)x+=String(off[n]).padStart(10,'0')+' 00000 n \n';
 add(x+'trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n'+xr+'\n%%EOF');return new Blob(parts,{type:'application/pdf'})}
function shFile(blob,name,type){return new File([blob],name,{type:type})}
function shNative(){return !!(window.AndroidShare&&typeof window.AndroidShare.shareFile==='function')}
function shCan(type,ext){if(shNative())return true;try{return !!(navigator.share&&navigator.canShare&&navigator.canShare({files:[new File([new Blob(['x'])],'a.'+ext,{type:type})]}))}catch(e){return false}}
function shWV(){var u=navigator.userAgent;return /\bwv\b/.test(u)||(/Android/.test(u)&&/Version\/\d/.test(u)&&/Chrome\//.test(u))}
function shCopy(text){return new Promise(function(res,rej){function fb(){try{var t=document.createElement('textarea');t.value=text;t.setAttribute('readonly','');t.style.cssText='position:fixed;left:-10000px;top:0;opacity:0';document.body.appendChild(t);t.focus();t.select();t.setSelectionRange(0,text.length);var ok=document.execCommand('copy');t.remove();ok?res():rej()}catch(e){rej(e)}}
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(res,fb)}else fb()})}
function shView(url){var en=LANG==='en',v=document.createElement('div');v.className='shview';
 v.innerHTML='<div class="vh"><span>'+(en?'Press and hold the image to save or share it.':'ছবিটি চেপে ধরে সেভ বা শেয়ার করুন।')+'</span><button type="button" class="o">✕</button></div><div class="vb"><img alt=""></div>';
 v.querySelector('img').src=url;v.querySelector('button').onclick=function(){v.remove()};document.body.appendChild(v)}
function shDeliver(blob,name,type,title,note){var f=shFile(blob,name,type),en=LANG==='en',wv=shWV();
 function dl(){try{var u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;if(wv){a.target='_blank';a.rel='noopener'}document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},8000)}catch(e){}
  note(wv?(en?'A save was attempted. If nothing was saved in this app, use “View image” below and press-and-hold the picture.':'সেভ করার চেষ্টা করা হয়েছে। এই অ্যাপে সেভ না হলে নিচের “ছবি দেখুন” চেপে ছবিটি চেপে ধরে সেভ করুন।'):(en?'Download started ✓':'ডাউনলোড শুরু হয়েছে ✓'))}
 if(shNative()){var fr=new FileReader();fr.onload=function(){try{window.AndroidShare.shareFile(String(fr.result).split(',')[1],name,type,'Turing IT Job Solution')}catch(e){dl()}};fr.onerror=dl;fr.readAsDataURL(blob);return}
 if(shCan(type,name.split('.').pop())){navigator.share({files:[f],title:'Turing IT Job Solution',text:title}).catch(function(e){if(!e||e.name!=='AbortError')dl()});return}
 dl()}
function shareOpen(kind,id){var d=shData(kind,id);if(!d)return;var old=document.getElementById('shmod');if(old)old.remove();
 var en=LANG==='en',w=document.createElement('div');w.className='shmod';w.id='shmod';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
 var imgOk=shCan('image/png','png'),pdfOk=shCan('application/pdf','pdf');
 w.innerHTML='<div class="box"><div class="hd"><span>'+(en?'Share answer':'উত্তর শেয়ার করুন')+'</span><button type="button" class="o" id="shx" aria-label="close">✕</button></div>'+
  '<div class="pv" id="shpv"><div class="pvm">'+(en?'Preparing the image…':'ছবি তৈরি হচ্ছে…')+'</div></div>'+
  '<div class="bar sh3"><button type="button" id="shimg" disabled>'+(imgOk?(en?'📤 Share image':'📤 ছবি শেয়ার'):(en?'⬇ Save image':'⬇ ছবি সেভ'))+'</button>'+
  '<button type="button" id="shpdf" disabled>'+(pdfOk?(en?'📤 Share PDF':'📤 PDF শেয়ার'):(en?'⬇ Save PDF':'⬇ PDF সেভ'))+'</button>'+
  '<button type="button" class="o" id="shvw" disabled>'+(en?'🖼 View image':'🖼 ছবি দেখুন')+'</button></div>'+
  '<div class="st" id="shst"></div></div>';
 var cur=null;function note(t){var e=$('shst');if(e)e.textContent=t}
 function close(){if(cur)URL.revokeObjectURL(cur.url);w.remove();document.removeEventListener('keydown',kd)}function kd(e){if(e.key==='Escape'&&!document.querySelector('.shview'))close()}
 w.onclick=function(e){if(e.target===w)close()};document.addEventListener('keydown',kd);document.body.appendChild(w);$('shx').onclick=close;
 if(!imgOk&&shWV())note(en?'If saving does not work in this app: tap “View image” and press-and-hold the picture.':'এই অ্যাপে সেভ না হলে: “ছবি দেখুন” চেপে ছবিটি চেপে ধরে সেভ করুন।');
 var nm='turing-it-'+String(id).replace(/[^\w-]+/g,'_');
 shRender(d.html).then(function(r){cur=r;var pv=$('shpv');if(!pv)return;pv.innerHTML='';var im=new Image();im.alt='';im.src=r.url;pv.appendChild(im);
  $('shimg').disabled=false;$('shpdf').disabled=false;$('shvw').disabled=false;
  $('shvw').onclick=function(){shView(r.url)};
  $('shimg').onclick=function(){shDeliver(r.blob,nm+'.png','image/png',d.title,note)};
  $('shpdf').onclick=function(){shDeliver(shPdf(r),nm+'.pdf','application/pdf',d.title,note)}
 }).catch(function(){var pv=$('shpv');if(pv)pv.innerHTML='<div class="pvm">'+(en?'Could not create the image on this browser.':'এই ব্রাউজারে ছবি তৈরি করা যায়নি।')+'</div>'})}
 
var RP_W=794,RP_H=1123,RP_HEAD=100,RP_FOOT=36,RP_AVAIL=1123-100-36-24-8;
var rpState={days:1};
var RP_CSS='.rppage{box-sizing:border-box;width:794px;height:1123px;position:relative;overflow:hidden;background:#fff;color:#0f172a;font-family:system-ui,-apple-system,"Segoe UI","Nirmala UI","Kohinoor Bangla","Bangla Sangam MN",Roboto,"Noto Sans Bengali",sans-serif;line-height:1.45}'+
'.rppage *{box-sizing:border-box}'+
'.rp-h{position:absolute;left:0;top:0;width:794px;height:100px;background:#1d4ed8;color:#fff;padding:10px 28px}'+
'.rp-h .t{font-size:28px;font-weight:800;line-height:1.3;letter-spacing:.3px}'+
'.rp-h .s{font-size:12.5px;line-height:1.45;margin-top:3px;color:#dbeafe}'+
'.rp-c{position:absolute;left:0;top:100px;width:794px;height:987px;padding:12px 28px;overflow:hidden}'+
'.rp-f{position:absolute;left:0;bottom:0;width:794px;height:36px;border-top:1px solid #cbd5e1;padding:9px 28px;font-size:12px;color:#475569;display:flex;justify-content:space-between;background:#fff}'+
'.rp-wm{position:absolute;left:0;top:0;width:794px;height:1123px;overflow:hidden}'+
'.rp-wm span{position:absolute;left:-80px;width:954px;text-align:center;font-size:58px;font-weight:800;white-space:nowrap;color:rgba(29,78,216,.10);transform:rotate(-30deg);letter-spacing:1px}'+
'.rp-m{display:flow-root}'+
'.rp-sum{padding:2px 0 4px}.rp-sum .hd{font-size:16px;font-weight:800;color:#1e3a8a;margin-bottom:8px}'+
'.rp-g{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:8px}.rp-b{border:1px solid #bfdbfe;background:#eff6ff;border-radius:10px;padding:7px 12px}'+
'.rp-b .k{font-size:12px;color:#475569}.rp-b .v{font-size:20px;font-weight:800;color:#1d4ed8;line-height:1.3}'+
'.rp-lg{font-size:12px;color:#475569;line-height:1.6;padding:2px 0 4px}'+
'.rp-chw{padding-top:10px}.rp-ch{display:flex;justify-content:space-between;background:#1e3a8a;color:#fff;border-radius:8px;padding:7px 12px;font-size:14.5px;font-weight:800;line-height:1.4}.rp-ch .s{font-size:12px;font-weight:600;padding-left:12px;white-space:nowrap}'+
'.rp-qw{padding-top:8px}'+
'.rp-qh{border:1px solid #cbd5e1;background:#f8fafc;border-radius:8px 8px 0 0;padding:8px 12px 6px}'+
'.rp-q1{display:flex;justify-content:space-between;font-size:12.5px}.rp-code{font-weight:800;color:#1d4ed8;background:#dbeafe;border-radius:999px;padding:1px 10px}.rp-lv{color:#64748b;margin-left:8px}.rp-tt{color:#334155;font-weight:700}'+
'.rp-qt{font-size:15px;font-weight:700;line-height:1.55;margin:5px 0 2px;overflow-wrap:anywhere}'+
'.rp-chip{display:inline-block;font-size:11.5px;font-weight:700;padding:1px 9px;border-radius:999px;margin:4px 6px 0 0;border:1px solid #cbd5e1;color:#64748b;background:#fff}'+
'.rp-chip.s{border-color:#f59e0b;background:#fffbeb;color:#b45309}.rp-chip.r{border-color:#8b5cf6;background:#f5f3ff;color:#6d28d9}.rp-chip.w{border-color:#ef4444;background:#fef2f2;color:#b91c1c}.rp-chip.d{border-color:#16a34a;background:#f0fdf4;color:#15803d}'+
'.rp-th,.rp-r{display:flex;border-left:1px solid #cbd5e1;border-right:1px solid #cbd5e1;padding:3px 12px;font-size:12.5px}'+
'.rp-th{background:#e2e8f0;font-weight:800;font-size:11.5px;color:#334155}.rp-r{border-bottom:1px solid #eef2f7}.rp-r.last{border-bottom:1px solid #cbd5e1;border-radius:0 0 8px 8px}'+
'.rp-r .c1,.rp-th .c1{width:40%}.rp-r .c2,.rp-th .c2,.rp-r .c3,.rp-th .c3,.rp-r .c4,.rp-th .c4{width:20%}.rp-r .c4{font-weight:700}.rp-r .nd{color:#64748b}'+
'.rp-qc{margin-top:8px;border:1px solid #cbd5e1;border-bottom:none;background:#f8fafc;border-radius:8px 8px 0 0;padding:4px 12px;font-size:12px;font-weight:700;color:#1d4ed8}'+
'.rp-note{padding:14px 0 0;font-size:12px;color:#475569;line-height:1.6}';

function rpT(){var en=LANG==='en';return en?{
 title:'Progress Report',writ:'Written questions',per:'Period',gen:'Generated',
 dayN:function(n){return n+(n===1?' day':' days')},dayOpt:function(n){return n===1?'1 day (today)':n+' days (today + previous '+(n-1)+')'},
 q:'Questions read',se:'Sessions',tm:'Total time',star:'Star',rev:'Revision',weak:'Weak',read:'Read',stars:'Starred',revs:'For revision',weaks:'Weak topics',yes:'Yes',no:'No',
 date:'Date',st:'Start',ed:'End',dur:'Time',ch:'Chapter',cont:'cont.',page:'Page',nod:'— (no detailed time recorded)',live:'in progress',total:'Total',nq:'questions',ns:'sessions',
 legend:'Star = stars given by the user (1–3) · Revision = selected for revision · Weak = took much longer than the average reading time.',
 note:'Star, Revision and Weak show the status at the time this report was created. Only Written questions are included.',
 modal:'Progress report',pick:'Report period',btnGen:'Create report',prog:'Creating page',none:'No Written question was read in this period.',
 info:function(q,s,t){return q+' questions · '+s+' sessions · '+t},pages:function(n){return n+(n===1?' page':' pages')},
 pdfS:'📤 Share PDF',pdfD:'⬇ Save PDF',imgS:'📤 Share image',imgD:'⬇ Save image',imgSm:'📤 Share images',imgDm:'⬇ Save images',view:'🖼 View images',
 btn:'📄 Download progress report (PDF / image)',err:'Could not create the report on this browser.',dlOk:'Download started ✓',
 wvHint:'If nothing was saved in this app, tap “View images” and press-and-hold a picture.'
}:{
 title:'প্রগ্রেস রিপোর্ট',writ:'লিখিত (Written) প্রশ্ন',per:'সময়কাল',gen:'তৈরির সময়',
 dayN:function(n){return n+' দিন'},dayOpt:function(n){return n===1?'১ দিন (আজ)':n+' দিন (আজ + আগের '+(n-1)+' দিন)'},
 q:'পড়া প্রশ্ন',se:'সেশন',tm:'মোট সময়',star:'স্টার',rev:'রিভিশন',weak:'দুর্বল',read:'পড়া',stars:'স্টার দেওয়া',revs:'রিভিশনের জন্য',weaks:'দুর্বল বিষয়',yes:'হ্যাঁ',no:'না',
 date:'তারিখ',st:'শুরু',ed:'শেষ',dur:'সময়',ch:'অধ্যায়',cont:'চলমান',page:'পেইজ',nod:'— (বিস্তারিত সময়ের তথ্য নেই)',live:'চলছে',total:'মোট',nq:'প্রশ্ন',ns:'সেশন',
 legend:'স্টার = ইউজারের দেওয়া স্টার (১–৩) · রিভিশন = রিভিশনের জন্য সিলেক্টেড · দুর্বল = গড় পড়ার সময়ের চেয়ে অনেক বেশি সময় লেগেছে।',
 note:'স্টার, রিভিশন ও দুর্বল চিহ্ন রিপোর্ট তৈরির সময়ের বর্তমান অবস্থা দেখায়। শুধু Written প্রশ্ন রিপোর্টে ধরা হয়েছে।',
 modal:'প্রগ্রেস রিপোর্ট',pick:'কত দিনের রিপোর্ট?',btnGen:'রিপোর্ট তৈরি করুন',prog:'পেইজ তৈরি হচ্ছে',none:'এই সময়ে কোনো Written প্রশ্ন পড়া হয়নি।',
 info:function(q,s,t){return q+'টি প্রশ্ন · '+s+'টি সেশন · '+t},pages:function(n){return n+' পেইজ'},
 pdfS:'📤 PDF শেয়ার',pdfD:'⬇ PDF সেভ',imgS:'📤 ছবি শেয়ার',imgD:'⬇ ছবি সেভ',imgSm:'📤 ছবিগুলো শেয়ার',imgDm:'⬇ ছবিগুলো সেভ',view:'🖼 ছবি বড় করে দেখুন',
 btn:'📄 প্রগ্রেস রিপোর্ট ডাউনলোড (PDF / ছবি)',err:'এই ব্রাউজারে রিপোর্ট তৈরি করা যায়নি।',dlOk:'ডাউনলোড শুরু হয়েছে ✓',
 wvHint:'এই অ্যাপে সেভ না হলে “ছবি বড় করে দেখুন” চেপে ছবি চেপে ধরে সেভ করুন।'}}
function rpLoc(){return LANG==='en'?'en-US':'bn-BD'}
function rpDur(sec){sec=Math.round(+sec||0);if(LANG!=='en')return fmtTime(sec);if(sec<60)return sec+'s';var m=Math.floor(sec/60),s=sec%60;return m+'m'+(s?' '+s+'s':'')}
function rpDate(k){return new Date(k+'T00:00:00').toLocaleDateString(rpLoc(),{weekday:'short',day:'numeric',month:'short'})}
function rpDateY(k){return new Date(k+'T00:00:00').toLocaleDateString(rpLoc(),{day:'numeric',month:'short',year:'numeric'})}

function rpData(days){
 var today=localDayKey(),keys=[],i,d,now=Date.now(),full={},dtd=dtdLoad(),map={},anyNo=false;
 for(i=0;i<days;i++){d=new Date();d.setDate(d.getDate()-i);keys.push(localDayKey(d))}
 try{full=JSON.parse(localStorage.getItem('itqa_dtd_full')||'{}')||{}}catch(e){}
 function add(id,s){var q=DB.find(function(x){return x.id===id});if(!q)return;(map[id]=map[id]||{q:q,ss:[]}).ss.push(s)}
 keys.forEach(function(k){var es=[],cov={};
  if(k===today){(REM.entries||[]).forEach(function(e){es.push({id:e.id,startAt:e.startAt,endAt:e.endAt,seconds:+e.seconds||0})});
   Object.keys(openTimers).forEach(function(id){es.push({id:id,startAt:openTimers[id],endAt:now,seconds:Math.max(0,(now-openTimers[id])/1000),active:true})})}
  else es=(full[k]||[]).slice();
  es.forEach(function(e){cov[e.id]=1;add(e.id,{date:k,startAt:+e.startAt||0,endAt:+e.endAt||0,seconds:+e.seconds||0,active:!!e.active})});
  if(k!==today)(dtd[k]||[]).forEach(function(id){if(!cov[id]){anyNo=true;add(id,{date:k,nodetail:true,seconds:0,startAt:new Date(k+'T00:00:00').getTime()})}})});
 var avg=avgReadTime(),chm={},stat={q:0,s:0,t:0,star:0,rev:0,weak:0};
 Object.keys(map).sort(cmpId).forEach(function(id){var r=map[id],q=r.q;
  r.ss.sort(function(a,b){return (a.startAt||0)-(b.startAt||0)});
  r.tot=r.ss.reduce(function(a,s){return a+s.seconds},0);r.n=r.ss.filter(function(s){return !s.nodetail}).length||r.ss.length;
  r.star=Math.min(3,+S.star[id]||0);r.rev=!!isRev(id,avg);r.weak=!!isAutoRev(id,avg);r.read=!!S.read[id];
  stat.q++;stat.s+=r.ss.length;stat.t+=r.tot;if(r.star)stat.star++;if(r.rev)stat.rev++;if(r.weak)stat.weak++;
  var c=chm[q.ch]=chm[q.ch]||{ch:q.ch,name:q.chapter||'',qs:[],tot:0};c.qs.push(r);c.tot+=r.tot});
 var chs=Object.keys(chm).map(function(k){return chm[k]}).sort(function(a,b){return a.ch-b.ch});
 return{days:days,keys:keys,chs:chs,stat:stat,anyNo:anyNo}}

function rpUnits(D){var T=rpT(),u=[],st=D.stat;
 function chip(on,cls,txt){return '<span class="rp-chip'+(on?' '+cls:'')+'">'+esc(txt)+'</span>'}
 var range=rpDateY(D.keys[D.keys.length-1])+(D.days>1?' – '+rpDateY(D.keys[0]):'');
 var sum='<div class="rp-sum"><div class="hd">'+esc(T.writ+' · '+range+' ('+T.dayN(D.days)+')')+'</div><div class="rp-g">'+
  [[T.q,st.q],[T.se,st.s],[T.tm,rpDur(st.t)],[T.stars,st.star],[T.revs,st.rev],[T.weaks,st.weak]].map(function(b){return '<div class="rp-b"><div class="k">'+esc(b[0])+'</div><div class="v">'+esc(b[1])+'</div></div>'}).join('')+
  '</div><div class="rp-lg">'+esc(T.legend)+'</div></div>';
 u.push({html:sum});
 D.chs.forEach(function(c){
  function hdr(cont){return '<div class="rp-chw"><div class="rp-ch"><span>'+esc(T.ch+' '+c.ch+(c.name?': '+c.name:'')+(cont?' ('+T.cont+')':''))+'</span><span class="s">'+esc(c.qs.length+' '+T.nq+' · '+rpDur(c.tot))+'</span></div></div>'}
  var chCont={html:hdr(true)};
  u.push({html:hdr(false),glue:true});
  c.qs.forEach(function(r){var q=r.q,code=codeOf(q.id),qCont={html:'<div class="rp-qc">'+esc(code+' ('+T.cont+')')+'</div>'};
   function row(s,last){var cls='rp-r'+(last?' last':'');
    if(s.nodetail)return '<div class="'+cls+'"><span class="c1">'+esc(rpDate(s.date))+'</span><span class="nd" style="width:60%">'+esc(T.nod)+'</span></div>';
    return '<div class="'+cls+'"><span class="c1">'+esc(rpDate(s.date))+'</span><span class="c2">'+esc(localClock(s.startAt))+'</span><span class="c3">'+esc(s.active?T.live:localClock(s.endAt))+'</span><span class="c4">'+esc(rpDur(s.seconds))+'</span></div>'}
   var n=r.ss.length,head='<div class="rp-qw"><div class="rp-qh"><div class="rp-q1"><span><span class="rp-code">'+esc(code)+'</span><span class="rp-lv">'+esc(LV()[q.d]||'')+'</span></span><span class="rp-tt">'+esc(T.total+': '+rpDur(r.tot)+' · '+r.n+' '+T.ns)+'</span></div>'+
    '<div class="rp-qt">'+esc(q.q)+'</div><div>'+chip(r.star>0,'s',T.star+': '+(r.star?'★'.repeat(r.star)+'☆'.repeat(3-r.star):T.no))+chip(r.rev,'r',T.rev+': '+(r.rev?T.yes:T.no))+chip(r.weak,'w',T.weak+': '+(r.weak?T.yes:T.no))+chip(r.read,'d',T.read+': '+(r.read?T.yes:T.no))+'</div></div>'+
    '<div class="rp-th"><span class="c1">'+esc(T.date)+'</span><span class="c2">'+esc(T.st)+'</span><span class="c3">'+esc(T.ed)+'</span><span class="c4">'+esc(T.dur)+'</span></div>'+row(r.ss[0],n===1)+'</div>';
   u.push({html:head,cont:[chCont]});
   for(var i=1;i<n;i++)u.push({html:row(r.ss[i],i===n-1),cont:[chCont,qCont]})})});
 u.push({html:'<div class="rp-note">'+esc(T.note)+'</div>'});
 return u}

function rpPaginate(units){var T=rpT(),host=document.createElement('div');host.className='rppage';
 host.style.cssText='position:fixed;left:-10000px;top:0;width:738px;height:auto;overflow:visible';
 var all=[];units.forEach(function(x){all.push(x);(x.cont||[]).forEach(function(c){if(all.indexOf(c)<0)all.push(c)})});
 host.innerHTML='<style>'+RP_CSS+'</style>'+all.map(function(x){return '<div class="rp-m">'+x.html+'</div>'}).join('');document.body.appendChild(host);
 var els=host.querySelectorAll('.rp-m');all.forEach(function(x,i){x.h=Math.ceil(els[i].getBoundingClientRect().height)});host.remove();
 var pages=[[]],used=0;
 units.forEach(function(x,i){var need=x.h+(x.glue&&units[i+1]?units[i+1].h:0),cur=pages[pages.length-1];
  if(used+need>RP_AVAIL&&used>0){cur=[];pages.push(cur);used=0;(x.cont||[]).forEach(function(c){cur.push(c);used+=c.h})}
  cur.push(x);used+=x.h});
 return pages}

function rpPageHtml(items,idx,total,D){var T=rpT(),sub=T.title+' · '+T.writ+' · '+T.per+': '+rpDateY(D.keys[D.keys.length-1])+(D.days>1?' – '+rpDateY(D.keys[0]):'')+' ('+T.dayN(D.days)+') · '+T.gen+': '+shTime();
 return '<div class="rppage" xmlns="http://www.w3.org/1999/xhtml"><style>'+RP_CSS+'</style><div class="rp-h"><div class="t">Turing IT Job Solution</div><div class="s">'+esc(sub)+'</div></div>'+
  '<div class="rp-c">'+items.map(function(x){return x.html}).join('')+'</div>'+
  '<div class="rp-wm"><span style="top:120px">Turing IT Job Solution</span><span style="top:480px">Turing IT Job Solution</span><span style="top:840px">Turing IT Job Solution</span></div>'+
  '<div class="rp-f"><span>Turing IT Job Solution · '+esc(T.title)+'</span><span>'+esc(T.page+' '+(idx+1)+' / '+total)+'</span></div></div>'}

function rpRenderPage(html){return new Promise(function(res,rej){
 var host=document.createElement('div');host.style.cssText='position:fixed;left:-10000px;top:0';host.innerHTML=html;document.body.appendChild(host);
 var xml=new XMLSerializer().serializeToString(host.firstChild);host.remove();
 var svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+RP_W+'" height="'+RP_H+'"><foreignObject x="0" y="0" width="'+RP_W+'" height="'+RP_H+'">'+xml+'</foreignObject></svg>',img=new Image();
 img.onload=function(){try{var sc=2,cv=document.createElement('canvas');cv.width=RP_W*sc;cv.height=RP_H*sc;var cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);cx.scale(sc,sc);cx.drawImage(img,0,0,RP_W,RP_H);
  var j=atob(cv.toDataURL('image/jpeg',0.9).split(',')[1]),u=new Uint8Array(j.length);for(var i=0;i<j.length;i++)u[i]=j.charCodeAt(i);
  cv.toBlob(function(b){b?res({png:b,jpg:u,w:cv.width,h:cv.height}):rej(new Error('blob'))},'image/png')}catch(e){rej(e)}};
 img.onerror=function(){rej(new Error('img'))};img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)})}

function rpPdf(pg){var enc=new TextEncoder(),parts=[],off=[],len=0,n=pg.length,PW=595.28,PH=841.89,kids=[],i;
 function add(x){var b=typeof x==='string'?enc.encode(x):x;parts.push(b);len+=b.length}
 for(i=0;i<n;i++)kids.push((3+i*3)+' 0 R');
 add('%PDF-1.4\n');off[1]=len;add('1 0 obj\n<</Type/Catalog/Pages 2 0 R>>\nendobj\n');
 off[2]=len;add('2 0 obj\n<</Type/Pages/Kids['+kids.join(' ')+']/Count '+n+'>>\nendobj\n');
 pg.forEach(function(p,i){var pi=3+i*3,ci=pi+1,ii=pi+2,c='q '+PW+' 0 0 '+PH+' 0 0 cm /Im0 Do Q';
  off[pi]=len;add(pi+' 0 obj\n<</Type/Page/Parent 2 0 R/MediaBox[0 0 '+PW+' '+PH+']/Resources<</XObject<</Im0 '+ii+' 0 R>>>>/Contents '+ci+' 0 R>>\nendobj\n');
  off[ci]=len;add(ci+' 0 obj\n<</Length '+c.length+'>>\nstream\n'+c+'\nendstream\nendobj\n');
  off[ii]=len;add(ii+' 0 obj\n<</Type/XObject/Subtype/Image/Width '+p.w+'/Height '+p.h+'/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length '+p.jpg.length+'>>\nstream\n');add(p.jpg);add('\nendstream\nendobj\n')});
 var total=3+n*3,xr=len,x='xref\n0 '+total+'\n0000000000 65535 f \n';for(var k=1;k<total;k++)x+=String(off[k]).padStart(10,'0')+' 00000 n \n';
 add(x+'trailer\n<</Size '+total+'/Root 1 0 R>>\nstartxref\n'+xr+'\n%%EOF');return new Blob(parts,{type:'application/pdf'})}

function rpBytes(blob){return new Promise(function(res,rej){var fr=new FileReader();fr.onload=function(){res(new Uint8Array(fr.result))};fr.onerror=rej;fr.readAsArrayBuffer(blob)})}
function rpZip(files){var T=[],c,n,k,enc=new TextEncoder(),loc=[],cen=[],off=0;
 for(n=0;n<256;n++){c=n;for(k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;T[n]=c>>>0}
 files.forEach(function(f){var nm=enc.encode(f.name),d=f.data,crc=0xFFFFFFFF,i;for(i=0;i<d.length;i++)crc=T[(crc^d[i])&255]^(crc>>>8);crc=(crc^0xFFFFFFFF)>>>0;
  var h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(12,0x21,true);h.setUint32(14,crc,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,nm.length,true);
  var z=new DataView(new ArrayBuffer(46));z.setUint32(0,0x02014b50,true);z.setUint16(4,20,true);z.setUint16(6,20,true);z.setUint16(8,0x0800,true);z.setUint16(14,0x21,true);z.setUint32(16,crc,true);z.setUint32(20,d.length,true);z.setUint32(24,d.length,true);z.setUint16(28,nm.length,true);z.setUint32(42,off,true);
  loc.push(new Uint8Array(h.buffer),nm,d);cen.push(new Uint8Array(z.buffer),nm);off+=30+nm.length+d.length});
 var cs=0;cen.forEach(function(b){cs+=b.length});var e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
 return new Blob(loc.concat(cen,[new Uint8Array(e.buffer)]),{type:'application/zip'})}
function rpSave(blob,name){var u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},8000)}
function rpDeliverImgs(pages,base,note){var T=rpT(),n=pages.length;
 if(n===1)return shDeliver(pages[0].png,base+'.png','image/png','Turing IT Job Solution',note);
 var files=pages.map(function(p,i){return new File([p.png],base+'-p'+(i+1)+'.png',{type:'image/png'})});
 function dlAll(){var i=0;(function nx(){if(i>=n){note(T.dlOk+(shWV()?' '+T.wvHint:''));return}rpSave(pages[i].png,base+'-p'+(i+1)+'.png');i++;setTimeout(nx,600)})()}
 if(shNative()){Promise.all(pages.map(function(p){return rpBytes(p.png)})).then(function(bs){shDeliver(rpZip(bs.map(function(b,i){return{name:base+'-p'+(i+1)+'.png',data:b}})),base+'.zip','application/zip','Turing IT Job Solution',note)},dlAll);return}
 try{if(navigator.share&&navigator.canShare&&navigator.canShare({files:files})){navigator.share({files:files,title:'Turing IT Job Solution'}).catch(function(e){if(!e||e.name!=='AbortError')dlAll()});return}}catch(e){}
 dlAll()}
function rpView(urls){var T=rpT(),v=document.createElement('div');v.className='shview';
 v.innerHTML='<div class="vh"><span>'+esc(LANG==='en'?'Press and hold an image to save or share it.':'ছবি চেপে ধরে সেভ বা শেয়ার করুন।')+'</span><button type="button" class="o">✕</button></div><div class="vb"></div>';
 var vb=v.querySelector('.vb');urls.forEach(function(u){var im=new Image();im.alt='';im.src=u;im.style.cssText='width:100%;display:block;border-bottom:6px solid #cbd5e1';vb.appendChild(im)});
 v.querySelector('button').onclick=function(){v.remove()};document.body.appendChild(v)}

function rpOpen(){var old=$('rpmod');if(old)old.remove();var T=rpT(),w=document.createElement('div'),urls=[],pages=null,busy=false,n,opts='';
 for(n=1;n<=7;n++)opts+='<option value="'+n+'"'+(n===rpState.days?' selected':'')+'>'+esc(T.dayOpt(n))+'</option>';
 w.className='shmod';w.id='rpmod';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
 var pdfOk=shCan('application/pdf','pdf'),imgOk=shCan('image/png','png');
 w.innerHTML='<div class="box"><div class="hd"><span>'+esc(T.modal)+'</span><button type="button" class="o" id="rpx" aria-label="close">✕</button></div>'+
  '<label for="rpdays" class="meta" style="margin:0 0 4px">'+esc(T.pick)+'</label><select id="rpdays">'+opts+'</select><div class="meta" id="rpinfo" style="margin:6px 0"></div>'+
  '<div class="pv" id="rppv" hidden></div>'+
  '<div class="bar"><button type="button" id="rpgen">'+esc(T.btnGen)+'</button></div>'+
  '<div id="rpact" hidden><div class="bar"><button type="button" id="rppdf">'+esc(pdfOk?T.pdfS:T.pdfD)+'</button><button type="button" id="rpimg"></button></div><div class="bar"><button type="button" class="o" id="rpvw">'+esc(T.view)+'</button></div></div>'+
  '<div class="st" id="rpst"></div></div>';
 document.body.appendChild(w);
 function note(t){var e=$('rpst');if(e)e.textContent=t}
 function reset(){urls.forEach(function(u){URL.revokeObjectURL(u)});urls=[];pages=null;$('rppv').hidden=true;$('rppv').innerHTML='';$('rpact').hidden=true;note('')}
 function close(){reset();w.remove();document.removeEventListener('keydown',kd)}
 function kd(e){if(e.key==='Escape'&&!document.querySelector('.shview'))close()}
 function info(){var D=rpData(+$('rpdays').value);$('rpinfo').textContent=D.stat.q?T.info(D.stat.q,D.stat.s,rpDur(D.stat.t)):T.none;$('rpgen').disabled=!D.stat.q||busy}
 w.onclick=function(e){if(e.target===w&&!busy)close()};document.addEventListener('keydown',kd);$('rpx').onclick=function(){if(!busy)close()};
 $('rpdays').onchange=function(){rpState.days=+this.value;reset();info()};info();
 $('rpgen').onclick=async function(){if(busy)return;busy=true;reset();$('rpgen').disabled=true;$('rpdays').disabled=true;
  try{var D=rpData(+$('rpdays').value),groups=rpPaginate(rpUnits(D)),total=groups.length,out=[];
   for(var i=0;i<total;i++){note(T.prog+' '+(i+1)+' / '+total+'…');await new Promise(function(r){setTimeout(r,30)});if(!document.body.contains(w))return;
    out.push(await rpRenderPage(rpPageHtml(groups[i],i,total,D)))}
   pages=out;urls=out.map(function(p){return URL.createObjectURL(p.png)});
   var pv=$('rppv');pv.hidden=false;pv.innerHTML='';var im=new Image();im.alt='';im.src=urls[0];pv.appendChild(im);
   var multi=total>1;$('rpimg').textContent=multi?(imgOk?T.imgSm:T.imgDm):(imgOk?T.imgS:T.imgD);
   var base='turing-it-progress-'+localDayKey()+'-'+D.days+'d';
   $('rppdf').onclick=function(){shDeliver(rpPdf(pages),base+'.pdf','application/pdf','Turing IT Job Solution',note)};
   $('rpimg').onclick=function(){rpDeliverImgs(pages,base,note)};
   $('rpvw').onclick=function(){try{FS.addPages(pages,base)}catch(e){}rpView(urls)};
   $('rpact').hidden=false;note(T.pages(total)+(shWV()&&!shNative()?' · '+T.wvHint:''))
  }catch(e){note(T.err)}
  busy=false;if($('rpgen')){$('rpgen').disabled=false;$('rpdays').disabled=false}}}
function rpLabel(){var b=$('rpOpenBtn');if(b)b.textContent=rpT().btn}
$('rpOpenBtn')&&($('rpOpenBtn').onclick=rpOpen);rpLabel();
var _alRp=applyLang;applyLang=function(){_alRp.apply(this,arguments);rpLabel()};

 
function mxLab(x){return (x.exp?'✓ ':'○ ')+x.ch+'. '+(x.q.length>70?x.q.slice(0,70)+'…':x.q)}
function mxChFill(){var s=$('mxch');if(!s)return;var c=s.value;s.innerHTML='<option value="0">সব অধ্যায়</option>'+mcqChaps().map(function(a){return '<option value="'+a[0]+'">'+a[0]+'. '+esc(a[1]||'')+'</option>'}).join('');if(c)s.value=c}
function mxList(){var v=+$('mxch').value,e=$('mxemp').checked,t=$('mxsrc').value,prev=$('mxq').value,
 items=MCQ_DB.filter(function(x){return partM(x)===t&&(!v||x.ch===v)&&(!e||!x.exp)});
 $('mxq').innerHTML=items.map(function(x){return '<option value="'+esc(x.id)+'">'+esc(mxLab(x))+'</option>'}).join('');
 if(items.some(function(x){return x.id===prev}))$('mxq').value=prev;
 $('mxcount').textContent=items.length+'টি MCQ (✓ = ব্যাখ্যা আছে, ○ = নেই)';mxLoad()}
function mxLoad(){var x=MCQ_DB.find(function(i){return i.id===$('mxq').value});$('mxmsg').textContent='';
 $('mxqt').innerHTML=x?'<div style="font-weight:600">'+esc(x.q)+'</div>'+x.opts.map(function(o,i){return '<div class="mxo'+(i===x.ans?' ok':'')+'">'+'ABCD'[i]+'. '+esc(o)+(i===x.ans?' ✓':'')+'</div>'}).join(''):'<div class="meta">কোনো MCQ পাওয়া যায়নি</div>';
 $('mxa').value=x?(x.exp||''):'';$('mxa').disabled=!x}
function mxSave(next){var sel=$('mxq'),x=MCQ_DB.find(function(i){return i.id===sel.value});if(!x)return;
 x.exp=$('mxa').value.trim();MCQL[x.id]=x;saveMcqLocal();if(mcqMode)renderMcq();
 var o=sel.options[sel.selectedIndex];if(o)o.textContent=mxLab(x);
 try{if($('amSel')&&$('amSel').value===x.id)amLoad()}catch(e){}
 if(next&&sel.selectedIndex<sel.options.length-1){sel.selectedIndex++;mxLoad();$('mxmsg').textContent='আগের ব্যাখ্যা সেভ হয়েছে ✓'}
 else $('mxmsg').textContent='সেভ হয়েছে ✓'}
$('mxch')&&($('mxch').onchange=mxList);$('mxemp')&&($('mxemp').onchange=mxList);$('mxsrc')&&($('mxsrc').onchange=mxList);$('mxq')&&($('mxq').onchange=mxLoad);
$('mxsave')&&($('mxsave').onclick=function(){mxSave(false)});$('mxnext')&&($('mxnext').onclick=function(){mxSave(true)});
$('mxdet')&&($('mxdet').ontoggle=function(){if($('mxdet').open){mxChFill();if(typeof MPART!=='undefined')$('mxsrc').value=MPART;mxList()}});
 
['ch','df','st'].forEach(function(i){var e=$(i);if(e){e.addEventListener('change',function(){savePF('w')});e.addEventListener('input',function(){savePF('w')})}});
['mcqCh','mcqDiff','mcqSt'].forEach(function(i){var e=$(i);if(e)e.addEventListener('change',function(){savePF('m')})});
$('mcqSt')&&($('mcqSt').onchange=function(){mcqLimit=20;renderMcq()});
$('secEx')&&($('secEx').onclick=function(){setSec('ex')});$('secCh')&&($('secCh').onclick=function(){setSec('ch')});$('nsrc')&&($('nsrc').onchange=nexamVis);
$('subPy')&&($('subPy').onclick=function(){setPart('py')});$('subCm')&&($('subCm').onclick=function(){setPart('cm')});$('subWebsite')&&($('subWebsite').onclick=function(){setPart('website')});
$('usrc')&&($('usrc').onchange=function(){uList()});
$('amType')&&($('amType').onchange=amList);$('amSel')&&($('amSel').onchange=amLoad);$('amSave')&&($('amSave').onclick=amSave);
$('amdet')&&($('amdet').ontoggle=function(){if($('amdet').open){amChFill();amList()}});
var _in=init;init=function(){_in.apply(this,arguments);applyMcqLocal();fillMcqCh();loadPF('w');loadPF('m');amChFill();relabel();
 if($('usrc'))$('usrc').onchange=function(){uList()};
 if(mcqMode)renderMcq();else render();try{renderRem()}catch(e){}};

loadRem();renderRem();$('remOrder')&&($('remOrder').onchange=e=>{REM_ORDER=e.target.value==='asc'?'asc':'desc';try{localStorage.setItem('itqa_rem_order',REM_ORDER)}catch(err){}renderRem()});
load();
(function(){const B=document.body,open=()=>B.classList.add('menu'),close=()=>B.classList.remove('menu');
$('rf').onclick=()=>appConfirm(LANG==='en'?'Reset search and all filters?':'সার্চ ও সব ফিল্টার রিসেট করবেন?',LANG==='en'?'Reset':'রিসেট',function(){window.resetAllFilters()});
(function(){const ct=$('cleartimes');if(!ct)return;ct.onclick=function(){appConfirm(LANG==='en'?'Delete all reading times from local storage?':'সব প্রশ্নের পড়ার সময় মুছে ফেলবেন? localStorage থেকে ডিলিট হবে।',LANG==='en'?'Clear':'মুছুন',function(){
  Object.keys(openTimers).forEach(function(k){delete openTimers[k]});
  openAnswers.clear();
  S.time={};S.lastRead={};
  saveMarks();
  render();
})};})();
$('helpBtn')&&($('helpBtn').onclick=()=>showHelp(true));
$('helpClose')&&($('helpClose').onclick=()=>showHelp(false));
$('mcqBtn')&&($('mcqBtn').onclick=()=>setMode('mcq'));
$('swBook')&&($('swBook').onclick=()=>{ if(mcqMode){ setMode('book'); window.scrollTo(0,0);} });
$('swMcq')&&($('swMcq').onclick=()=>{ if(!mcqMode){ setMode('mcq'); window.scrollTo(0,0);} });
$('modeSw')&&$('modeSw').addEventListener('keydown',e=>{ if(e.key==='ArrowRight')setMode('mcq'); else if(e.key==='ArrowLeft')setMode('book'); });
(function(){const sw=$('modeSw'); if(!sw)return; let sx=null;
  sw.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});
  sw.addEventListener('touchend',e=>{ if(sx===null)return; const dx=e.changedTouches[0].clientX-sx; sx=null;
    if(dx>24&&!mcqMode)setMode('mcq'); else if(dx<-24&&mcqMode)setMode('book'); },{passive:true});
})();
$('bookBtn')&&($('bookBtn').onclick=()=>setMode('book'));
 
function progChFill(id,key,items){
  var sel=$(id); if(!sel)return '0';
  var m=new Map(),c={};items.forEach(function(x){m.set(x.ch,x.chapter);c[x.ch]=(c[x.ch]||0)+1});
  var arr=[...m].sort(function(a,b){return a[0]-b[0]});
  var sig=arr.map(function(a){return a[0]+':'+c[a[0]]}).join(',')+'|'+LANG;
  if(sel.getAttribute('data-sig')!==sig){
    var cur=sel.value; if(!cur||cur==='0'){try{cur=localStorage.getItem(key)||'0'}catch(e){cur='0'}}
    sel.innerHTML='<option value="0">'+(LANG==='en'?'All chapters':'সব অধ্যায়')+'</option>'+arr.map(function(a){return '<option value="'+a[0]+'">'+a[0]+'. '+esc(a[1]||'')+' ('+c[a[0]]+')</option>'}).join('');
    sel.setAttribute('data-sig',sig);
    sel.value=cur; if(sel.value!==String(cur))sel.value='0';
  }
  return sel.value||'0';
}
[['progCh','itqa_pgch_w','updateProgress'],['mpCh','itqa_pgch_m','updateMcqProgress']].forEach(function(a){
  var e=$(a[0]);if(!e)return;
  ['change','input'].forEach(function(ev){e.addEventListener(ev,function(){try{localStorage.setItem(a[1],e.value)}catch(x){}try{window[a[2]]?window[a[2]]():eval(a[2]+'()')}catch(x){}})})});
 
function resetAllFilters(){
  var set=function(id,v){var e=$(id);if(e)e.value=v};
  set('s','');set('ch','0');set('df','-1');set('st','all');
  set('mcqCh','0');set('mcqDiff','-1');set('mcqSt','all');set('progCh','0');set('mpCh','0');
  try{localStorage.removeItem('itqa_pgch_w');localStorage.removeItem('itqa_pgch_m')}catch(e){}
  try{savePF('w');savePF('m')}catch(e){}
  limit=100;mcqLimit=20;
  try{render()}catch(e){}
  try{if(mcqMode)renderMcq()}catch(e){}
  try{updateProgress();updateMcqProgress()}catch(e){}
  window.scrollTo(0,0)}
window.progChFill=progChFill;window.resetAllFilters=resetAllFilters;
try{updateProgress();updateMcqProgress()}catch(e){}
 
(function(){var se=$('s'),tm=0;if(!se)return;
 se.addEventListener('input',function(){if(!mcqMode)return;clearTimeout(tm);tm=setTimeout(function(){mcqLimit=20;renderMcq()},200)});
 se.addEventListener('search',function(){if(mcqMode){mcqLimit=20;renderMcq()}})})();
 
(function(){var raf=0;
 function apply(){raf=0;mcqLimit=20;try{savePF('m')}catch(e){}renderMcq();
  try{var t=$('mcqInfo');if(t){var y=t.getBoundingClientRect().top+(window.pageYOffset||0)-70;if(y<(window.pageYOffset||0))window.scrollTo({top:Math.max(0,y),behavior:'instant'})}}catch(e){}}
 ['mcqCh','mcqDiff','mcqSt'].forEach(function(id){var e=$(id);if(!e)return;e.onchange=null;
  ['change','input'].forEach(function(ev){e.addEventListener(ev,function(){if(raf)cancelAnimationFrame(raf);raf=requestAnimationFrame(apply)})})})})();
$('mcqMore')&&($('mcqMore').onclick=()=>{mcqLimit+=20;renderMcq()});
$('mcqList')&&($('mcqList').onclick=function(e){
  const b=e.target.closest('button[data-act]'); if(!b)return;
  const a=b.dataset.act, id=b.dataset.id;
  if(a==='mcqshow') mcqShow(id, null);
  else if(a==='mcqhide') mcqHide(id);
  else if(a==='mcqpick') mcqShow(id, b.dataset.i);
  else if(a==='mcqshare') shareOpen('m',id);
  else if(a==='mcqedit'){ if(!admin)return; mcqEdit=id; renderMcq(); }
  else if(a==='mcqcancel'){ mcqEdit=null; renderMcq(); }
  else if(a==='mcqsave'){
    const x=MCQ_DB.find(i=>i.id===id); if(!x||!admin)return;
    const q=$('meq').value.trim(), o=[0,1,2,3].map(i=>$('meo'+i).value.trim());
    if(!q||o.some(v=>!v)){alert('প্রশ্ন ও চারটি অপশনই লিখুন');return}
    const item=Object.assign({},x,{q:q,opts:o,ans:+$('mea').value,d:+$('med').value,exp:$('mee').value.trim()});
    putMcq(item); MCQL[item.id]=item; saveMcqLocal(); mcqEdit=null; renderMcq();
    try{ if($('amSel')&&$('amSel').value===item.id)amLoad() }catch(err){}
  }
  else if(a==='mcqstar'){
    if(mcqStar[id]) delete mcqStar[id]; else mcqStar[id]=1;
    saveMcqStar();
    refreshMcqInfo();
    b.classList.toggle('on',!!mcqStar[id]);
    if(mcqStar[id]){ b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse'); }
  }
});
$('tab').onclick=open;$('scrim').onclick=close;$('closeMenu').onclick=close;
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
$('s').addEventListener('keydown',e=>{if(e.key==='Enter'){e.target.blur();close()}});
let x0=null,y0=null;
document.addEventListener('touchstart',e=>{const t=e.touches[0];x0=t.clientX;y0=t.clientY},{passive:true});
document.addEventListener('touchend',e=>{if(x0===null)return;const t=e.changedTouches[0],dx=t.clientX-x0,dy=Math.abs(t.clientY-y0);
if(dy<60){if(!B.classList.contains('menu')&&x0<24&&dx>60)open();else if(B.classList.contains('menu')&&dx<-60)close()}x0=null},{passive:true});

 
var NR_ON=false,NR={},NR_SORT='new';
function nrLoad(){try{NR_ON=localStorage.getItem('itqa_nr_on')==='1'}catch(e){NR_ON=false}
 try{var o=JSON.parse(localStorage.getItem('itqa_nr')||'{}');NR=(o&&typeof o==='object'&&!Array.isArray(o))?o:{}}catch(e){NR={}}
 try{var s=localStorage.getItem('itqa_nr_sort');NR_SORT=['new','old','ch','easy','hard'].indexOf(s)>=0?s:'new'}catch(e){NR_SORT='new'}}
function nrSave(){try{localStorage.setItem('itqa_nr',JSON.stringify(NR))}catch(e){}}
function nrOn(){return !!NR_ON}
function nrHas(id){return nrOn()&&!!NR[id]}
function nrAdd(id,w){if(NR[id]){if(w!=null)NR[id].w=w}else NR[id]={t:Date.now(),w:(w==null?-1:w)};nrSave()}
function nrDel(id){delete NR[id];nrSave()}
function NRT(){return LANG==='en'?{
 title:'🎯 Wrong-answer tracking → Next Read',hintOn:'ON: MCQs you answer wrongly are saved to Next Read automatically.',hintOff:'OFF: practice as usual. Next Read stays inactive.',
 view:function(n){return '📌 Next Read ('+n+')'},back:'↩ Back to all MCQs',pdf:'📄 PDF report',clear:'Unmark all',opt:'📌 Next Read',
 tag:'📌 Next Read',un:'✕ Unmark',empty:'No MCQ in Next Read yet. With tracking ON, MCQs you answer wrongly will appear here.',
 sort:{'new':'Newest first','old':'Oldest first',ch:'By chapter',easy:'Easy → Hard',hard:'Hard → Easy'},
 clearQ:'Remove every MCQ from Next Read?',clearOk:'Unmark all',
 backQ:function(n){return 'Also add the '+n+' MCQs you answered wrongly before to Next Read?'},backOk:'Add them',
 mTitle:'Next Read report',scope:'Which questions?',scAll:function(n){return 'All Next Read ('+n+')'},scView:function(n){return 'Current part & filters ('+n+')'},
 info:function(n){return n+' MCQs in this report'},none:'No MCQ to include in the report.',gen:'Generated',rTitle:'Next Read report (MCQ)',nq:function(n){return n+' MCQs'},
 sumHd:'Summary',sTotal:'Total MCQs',sCh:'Chapters',sOrd:'Order',right:'Correct',your:'Your answer',exp:'Explanation',added:'Added',ch:'Chapter ',
 note:'Correct answers are green and your wrong answer is red. Built from your Next Read list at the time of creating this report.'
}:{
 title:'🎯 Wrong ট্র্যাকিং → Next Read',hintOn:'চালু: ভুল উত্তর দাগানো MCQ নিজে থেকে Next Read-এ জমা হবে।',hintOff:'বন্ধ: আগের মতোই পড়ুন। Next Read সক্রিয় থাকবে না।',
 view:function(n){return '📌 Next Read ('+n+')'},back:'↩ সব MCQ-তে ফিরুন',pdf:'📄 PDF রিপোর্ট',clear:'সব আনমার্ক',opt:'📌 Next Read',
 tag:'📌 Next Read',un:'✕ আনমার্ক',empty:'Next Read-এ এখনো কোনো MCQ নেই। ট্র্যাকিং চালু রেখে ভুল উত্তর দাগালে এখানে জমা হবে।',
 sort:{'new':'সর্বশেষ আগে','old':'পুরাতন আগে',ch:'অধ্যায় অনুযায়ী',easy:'সহজ → কঠিন',hard:'কঠিন → সহজ'},
 clearQ:'Next Read থেকে সব MCQ সরিয়ে ফেলবেন?',clearOk:'সব আনমার্ক',
 backQ:function(n){return 'আগে যে '+n+'টি MCQ-তে ভুল উত্তর দিয়েছিলেন সেগুলোও Next Read-এ যোগ করবেন?'},backOk:'যোগ করুন',
 mTitle:'Next Read রিপোর্ট',scope:'কোন প্রশ্নগুলো?',scAll:function(n){return 'সব Next Read ('+n+'টি)'},scView:function(n){return 'বর্তমান পার্ট ও ফিল্টার অনুযায়ী ('+n+'টি)'},
 info:function(n){return 'রিপোর্টে '+n+'টি MCQ থাকবে'},none:'রিপোর্টের জন্য কোনো MCQ নেই।',gen:'তৈরির সময়',rTitle:'Next Read রিপোর্ট (MCQ)',nq:function(n){return n+'টি MCQ'},
 sumHd:'সারসংক্ষেপ',sTotal:'মোট MCQ',sCh:'অধ্যায়',sOrd:'ক্রম',right:'সঠিক',your:'আপনার উত্তর',exp:'ব্যাখ্যা',added:'যোগ',ch:'অধ্যায় ',
 note:'সঠিক উত্তর সবুজ ও আপনার ভুল উত্তর লাল রঙে দেখানো হয়েছে। রিপোর্ট তৈরির সময়ের Next Read তালিকা থেকে বানানো।'}}
function nrCount(){return MCQ_DB.filter(function(x){return inMPart(x)&&NR[x.id]}).length}
function nrTotal(){return MCQ_DB.filter(function(x){return NR[x.id]}).length}
function nrSortList(a){var ix=new Map();MCQ_DB.forEach(function(x,i){ix.set(x.id,i)});
 var m=NR_SORT,g=function(x){return (NR[x.id]&&NR[x.id].t)||0};
 return a.slice().sort(function(p,q){
  if(m==='new')return g(q)-g(p);
  if(m==='old')return g(p)-g(q);
  if(m==='easy')return (p.d-q.d)||(p.ch-q.ch)||(ix.get(p.id)-ix.get(q.id));
  if(m==='hard')return (q.d-p.d)||(p.ch-q.ch)||(ix.get(p.id)-ix.get(q.id));
  return (p.ch-q.ch)||(ix.get(p.id)-ix.get(q.id))})}
function nrList(scope){var a=MCQ_DB.filter(function(x){return NR[x.id]});
 if(scope==='view'){var ch=+$('mcqCh').value,df=+$('mcqDiff').value;a=a.filter(function(x){return inMPart(x)&&(!ch||x.ch===ch)&&(df<0||x.d===df)})}
 return nrSortList(a)}
function nrUnBtn(id){return nrHas(id)?'<button type="button" class="o nr-un" data-act="nrun" data-id="'+esc(id)+'">'+esc(NRT().un)+'</button>':''}
function nrDecorate(card){if(!card||card.classList.contains('mcq-edit'))return;var id=card.getAttribute('data-mid'),m=card.querySelector('.mcq-meta');if(!m)return;
 var s=card.querySelector('.nr-slot');
 if(nrHas(id)){if(!s){s=document.createElement('div');s.className='nr-slot';m.parentNode.insertBefore(s,m.nextSibling)}s.innerHTML='<span class="nr-tag">'+esc(NRT().tag)+'</span>'}
 else if(s)s.remove()}
function nrDecorateAll(){[].forEach.call(document.querySelectorAll('#mcqList .mcq-card'),nrDecorate)}
function nrInView(){var s=$('mcqSt');return nrOn()&&!!s&&s.value==='nr'}
function nrEmpty(){if(!nrInView())return;var box=$('mcqList');if(!box||!MPD().length)return;if(!mcqFiltered().length)box.innerHTML='<div class="nr-empty">'+esc(NRT().empty)+'</div>'}
function nrSyncOpt(){var s=$('mcqSt');if(!s)return;var o=[].filter.call(s.options,function(x){return x.value==='nr'})[0];
 if(nrOn()){if(!o){o=document.createElement('option');o.value='nr';s.appendChild(o)}o.textContent=NRT().opt}
 else if(o){var was=s.value==='nr';o.remove();if(was)s.value='all'}}
function nrLabels(){var T=NRT(),t=$('nrTitle');if(t)t.textContent=T.title;
 var p=$('nrPdf');if(p)p.textContent=T.pdf;var c=$('nrClear');if(c)c.textContent=T.clear;
 var so=$('nrSort');if(so){so.innerHTML=['new','old','ch','easy','hard'].map(function(k){return '<option value="'+k+'">'+esc(T.sort[k])+'</option>'}).join('');so.value=NR_SORT}
 nrSyncOpt()}
function nrUi(){var T=NRT(),on=nrOn(),inNr=nrInView();
 var t=$('nrTrack');if(t)t.checked=on;
 var h=$('nrHint');if(h)h.textContent=on?T.hintOn:T.hintOff;
 var ops=$('nrOps');if(ops)ops.hidden=!on;
 var v=$('nrView');if(v){v.textContent=inNr?T.back:T.view(nrCount());v.classList.toggle('act',inNr)}
 var so=$('nrSort');if(so)so.hidden=!inNr;
 var tot=nrTotal(),pd=$('nrPdf'),cl=$('nrClear');if(pd)pd.disabled=!tot;if(cl)cl.disabled=!tot}
 
var _nrSo=mcqStOk;mcqStOk=function(x){var e=$('mcqSt');if(e&&e.value==='nr')return nrHas(x.id);return _nrSo.apply(this,arguments)};
var _nrMf=mcqFiltered;mcqFiltered=function(){var a=_nrMf.apply(this,arguments);return nrInView()?nrSortList(a):a};
var _nrMab=mcqAdminBtn;mcqAdminBtn=function(id){return _nrMab.apply(this,arguments)+nrUnBtn(id)};
var _nrRm=renderMcq;renderMcq=function(){_nrRm.apply(this,arguments);nrDecorateAll();nrEmpty();nrUi()};
var _nrMs=mcqShow;mcqShow=function(id,pick){
 if(nrOn()&&pick!=null&&!mcqRevealed[id]){var x=MCQ_DB.find(function(i){return i.id===id});if(x&&+pick!==x.ans)nrAdd(id,+pick)}
 _nrMs.apply(this,arguments);
 nrDecorate(document.querySelector('.mcq-card[data-mid="'+id+'"]'));nrUi()};
$('mcqList')&&$('mcqList').addEventListener('click',function(e){var b=e.target.closest('button[data-act="nrun"]');if(!b)return;
 nrDel(b.dataset.id);
 if(nrInView())renderMcq();else{nrDecorate(b.closest('.mcq-card'));b.remove();nrUi()}});
 
function nrBackfill(){var T=NRT(),l=MCQ_DB.filter(function(x){return mcqDone[x.id]===2&&!NR[x.id]});if(!l.length)return;
 appConfirm(T.backQ(l.length),T.backOk,function(){var n=Date.now();l.forEach(function(x,i){NR[x.id]={t:n-(l.length-i),w:-1}});nrSave();if(mcqMode)renderMcq();else nrUi()})}
$('nrTrack')&&($('nrTrack').onchange=function(){var on=this.checked;NR_ON=on;try{localStorage.setItem('itqa_nr_on',on?'1':'0')}catch(e){}
 nrSyncOpt();var st=$('mcqSt');
 if(!on&&st&&st.value==='nr'){st.value='all';mcqLimit=20}
 try{savePF('m')}catch(e){}
 if(mcqMode)renderMcq();else nrUi();
 if(on)nrBackfill()});
$('nrView')&&($('nrView').onclick=function(){var s=$('mcqSt');if(!s||!nrOn())return;s.value=(s.value==='nr')?'all':'nr';try{savePF('m')}catch(e){}mcqLimit=20;renderMcq()});
$('nrSort')&&($('nrSort').onchange=function(){NR_SORT=this.value;try{localStorage.setItem('itqa_nr_sort',NR_SORT)}catch(e){}mcqLimit=20;renderMcq()});
$('nrClear')&&($('nrClear').onclick=function(){var T=NRT();appConfirm(T.clearQ,T.clearOk,function(){NR={};nrSave();if(mcqMode)renderMcq();else nrUi()})});
$('nrPdf')&&($('nrPdf').onclick=function(){nrReportOpen()});
 
RP_CSS+='.nr-qw{padding-top:8px}.nr-q{border:1px solid #cbd5e1;border-radius:10px;background:#fff;padding:9px 12px 8px}'+
'.nr-qh{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;font-size:12px;color:#475569;margin-bottom:2px}'+
'.nr-o{font-size:13px;line-height:1.45;border:1px solid #cbd5e1;border-radius:8px;padding:3px 10px;margin:4px 0 0;overflow-wrap:anywhere}'+
'.nr-o.ok{border-color:#16a34a;background:#f0fdf4;color:#14532d;font-weight:700}.nr-o.bad{border-color:#ef4444;background:#fef2f2;color:#991b1b;font-weight:700}'+
'.nr-o i{font-style:normal;font-size:11.5px;font-weight:800;margin-left:8px;white-space:nowrap}'+
'.nr-e{margin-top:7px;font-size:12.5px;line-height:1.55;color:#334155;white-space:pre-line;border-left:3px solid #16a34a;padding:2px 0 2px 9px;overflow-wrap:anywhere}';
function nrUnits(list){var T=NRT(),u=[],chs={},LVn=LANG==='en'?['Easy','Medium','Hard']:['সহজ','মাঝারি','কঠিন'];list.forEach(function(x){chs[x.ch]=1});
 u.push({html:'<div class="rp-sum"><div class="hd">'+esc(T.sumHd)+'</div><div class="rp-g"><div class="rp-b"><div class="k">'+esc(T.sTotal)+'</div><div class="v">'+list.length+'</div></div><div class="rp-b"><div class="k">'+esc(T.sCh)+'</div><div class="v">'+Object.keys(chs).length+'</div></div><div class="rp-b"><div class="k">'+esc(T.sOrd)+'</div><div class="v" style="font-size:14px;padding-top:4px">'+esc(T.sort[NR_SORT])+'</div></div></div></div>'});
 list.forEach(function(x,i){var nr=NR[x.id]||{},w=nr.w,ds='';
  try{if(nr.t)ds=new Date(nr.t).toLocaleDateString(rpLoc(),{day:'numeric',month:'short',year:'numeric'})}catch(e){}
  var ops=x.opts.map(function(o,k){var cls='nr-o',tg='';if(k===x.ans){cls+=' ok';tg='<i>✓ '+esc(T.right)+'</i>'}if(w===k&&k!==x.ans){cls+=' bad';tg='<i>✗ '+esc(T.your)+'</i>'}return '<div class="'+cls+'">'+'ABCD'[k]+'. '+esc(o)+tg+'</div>'}).join('');
  u.push({html:'<div class="nr-qw"><div class="nr-q"><div class="nr-qh"><span class="rp-code">#'+(i+1)+'</span><span>'+esc(T.ch+x.ch+(x.chapter?': '+x.chapter:''))+'</span><span class="rp-lv" style="margin:0">'+esc(LVn[x.d]||'')+'</span>'+(ds?'<span style="margin-left:auto">'+esc(T.added+': '+ds)+'</span>':'')+'</div><div class="rp-qt">'+esc(x.q)+'</div>'+ops+(x.exp?'<div class="nr-e"><b>'+esc(T.exp)+':</b> '+esc(x.exp)+'</div>':'')+'</div></div>'})});
 u.push({html:'<div class="rp-note">'+esc(T.note)+'</div>'});return u}
function nrPageHtml(items,idx,total,n){var T=NRT(),sub=T.rTitle+' · '+T.nq(n)+' · '+T.gen+': '+shTime();
 return '<div class="rppage" xmlns="http://www.w3.org/1999/xhtml"><style>'+RP_CSS+'</style><div class="rp-h"><div class="t">Turing IT Job Solution</div><div class="s">'+esc(sub)+'</div></div>'+
  '<div class="rp-c">'+items.map(function(x){return x.html}).join('')+'</div>'+
  '<div class="rp-wm"><span style="top:120px">Turing IT Job Solution</span><span style="top:480px">Turing IT Job Solution</span><span style="top:840px">Turing IT Job Solution</span></div>'+
  '<div class="rp-f"><span>Turing IT Job Solution · '+esc(T.rTitle)+'</span><span>'+esc(rpT().page+' '+(idx+1)+' / '+total)+'</span></div></div>'}
function nrReportOpen(){var old=$('nrmod');if(old)old.remove();
 var T=NRT(),RT=rpT(),w=document.createElement('div'),urls=[],pages=null,busy=false,nAll=nrList('all').length,nView=nrList('view').length;
 w.className='shmod';w.id='nrmod';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
 var pdfOk=shCan('application/pdf','pdf'),imgOk=shCan('image/png','png');
 w.innerHTML='<div class="box"><div class="hd"><span>'+esc(T.mTitle)+'</span><button type="button" class="o" id="nrx" aria-label="close">✕</button></div>'+
  '<label for="nrscope" class="meta" style="margin:0 0 4px">'+esc(T.scope)+'</label><select id="nrscope"><option value="all">'+esc(T.scAll(nAll))+'</option><option value="view">'+esc(T.scView(nView))+'</option></select><div class="meta" id="nrinfo" style="margin:6px 0"></div>'+
  '<div class="pv" id="nrpv" hidden></div>'+
  '<div class="bar"><button type="button" id="nrgen">'+esc(RT.btnGen)+'</button></div>'+
  '<div id="nract" hidden><div class="bar"><button type="button" id="nrpdfb">'+esc(pdfOk?RT.pdfS:RT.pdfD)+'</button><button type="button" id="nrimgb"></button></div><div class="bar"><button type="button" class="o" id="nrvw">'+esc(RT.view)+'</button></div></div>'+
  '<div class="st" id="nrst"></div></div>';
 document.body.appendChild(w);
 $('nrscope').value=nrInView()?'view':'all';
 function note(t){var e=$('nrst');if(e)e.textContent=t}
 function reset(){urls.forEach(function(u){URL.revokeObjectURL(u)});urls=[];pages=null;$('nrpv').hidden=true;$('nrpv').innerHTML='';$('nract').hidden=true;note('')}
 function close(){reset();w.remove();document.removeEventListener('keydown',kd)}
 function kd(e){if(e.key==='Escape'&&!document.querySelector('.shview'))close()}
 function info(){var n=nrList($('nrscope').value).length;$('nrinfo').textContent=n?T.info(n):T.none;$('nrgen').disabled=!n||busy}
 w.onclick=function(e){if(e.target===w&&!busy)close()};document.addEventListener('keydown',kd);$('nrx').onclick=function(){if(!busy)close()};
 $('nrscope').onchange=function(){reset();info()};info();
 $('nrgen').onclick=async function(){if(busy)return;busy=true;reset();$('nrgen').disabled=true;$('nrscope').disabled=true;
  try{var list=nrList($('nrscope').value),groups=rpPaginate(nrUnits(list)),total=groups.length,out=[];
   for(var i=0;i<total;i++){note(RT.prog+' '+(i+1)+' / '+total+'…');await new Promise(function(r){setTimeout(r,30)});if(!document.body.contains(w))return;
    out.push(await rpRenderPage(nrPageHtml(groups[i],i,total,list.length)))}
   pages=out;urls=out.map(function(p){return URL.createObjectURL(p.png)});
   var pv=$('nrpv');pv.hidden=false;pv.innerHTML='';var im=new Image();im.alt='';im.src=urls[0];pv.appendChild(im);
   var multi=total>1;$('nrimgb').textContent=multi?(imgOk?RT.imgSm:RT.imgDm):(imgOk?RT.imgS:RT.imgD);
   var base='turing-it-next-read-'+localDayKey();
   $('nrpdfb').onclick=function(){shDeliver(rpPdf(pages),base+'.pdf','application/pdf','Turing IT Job Solution',note)};
   $('nrimgb').onclick=function(){rpDeliverImgs(pages,base,note)};
   $('nrvw').onclick=function(){try{FS.addPages(pages,base)}catch(e){}rpView(urls)};
   $('nract').hidden=false;note(RT.pages(total)+(shWV()&&!shNative()?' · '+RT.wvHint:''))
  }catch(e){note(RT.err)}
  busy=false;if($('nrgen')){$('nrgen').disabled=false;$('nrscope').disabled=false}}}
 
nrLoad();nrLabels();nrUi();
var _nrIn=init;init=function(){nrLoad();nrSyncOpt();_nrIn.apply(this,arguments);nrLabels();nrUi()};
var _nrAl=applyLang;applyLang=function(){_nrAl.apply(this,arguments);nrLabels();nrUi()};
})();
