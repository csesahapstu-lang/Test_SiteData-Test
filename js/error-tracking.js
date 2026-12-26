/* Error tracking (test z268) — site-এ JS error হলে নীরবে Admin Panel-এ
   জমা হয় (Admin Panel search: "error")। User কিছু দেখে না, Gmail নয়।
   Quota: শুধু error হলেই write; একই error ১০ মিনিটে ১ বার (device),
   session-এ সর্বোচ্চ ৫টা, দিনে device প্রতি সর্বোচ্চ ২০টা; server-এও
   একই error dedupe + ৫ মিনিট throttle। Data OFF হলে পাঠানো হয় না।
   Retention সাধারণ error active ৭ দিন; মেয়াদ শেষে auto-delete
   সরাসরি স্থায়ীভাবে মুছে যায়, recycle bin-এ যায় না। শুধু admin
   নিজে মুছলে (একটা/নির্বাচিত/সব) recycle bin-এ যায়, সেখানে
   ৭ দিন থাকে (restore করা যায়)। Recycle bin
   থেকে একটা/নির্বাচিত/সব স্থায়ীভাবে মোছা যায়; bulk/all permanent
   delete আর সব active recycle-এ পাঠাতে login password লাগে।
   তালিকায় ১০০-এর limit নেই। Overflow (১০০-এর বেশি) একটাই CSV
   file-এ জমে এই device-এ, ১৫ দিনের log download, auto optional।
   Critical error (server ঠিক করে) মোছা যায় না, auto-delete-ও নয়।
   Critical কার্ডে আলাদা identification mark (🚨/🔐/💥/🌐/🔥/⚠️),
   P1/P2 priority আর সম্ভাব্য বিপদের note থাকে, যাতে admin এক
   নজরে বোঝে কোনটা সবার আগে solve করা দরকার। Critical তালিকার
   সবার উপরে, বিপদের মাত্রা অনুযায়ী সাজানো। Client-এই হিসাব,
   server/quota-তে কোনো বদল নেই। */
(function(){
'use strict';
if(window.__errorTracking)return; window.__errorTracking=true;
var OMEGA='https://csesahapstu-lang-testsitedata-test-omega.vercel.app/api/error-log';
var SAME_MS=10*60000,MAX_SESSION=5,MAX_DAY=20;
var sentSession=0,seen={};
function dataOff(){try{return window.QuotaOptionsGuard&&window.QuotaOptionsGuard.dataOff&&window.QuotaOptionsGuard.dataOff()}catch(e){return false}}
function clean(s,max){return String(s||'').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,'[mail]').replace(/\s+/g,' ').trim().slice(0,max)}
function currentModule(){
 try{
  var a=document.querySelector('#glossyNav [data-go].active,#appRail [data-go].active,#glossyNav [data-go][aria-current],#appRail [data-go][aria-current]');
  if(a)return a.getAttribute('data-go')||'';
  var h=String(location.hash||'').replace(/^#\/?/,'').split(/[/?]/)[0];
  if(h)return h;
 }catch(e){}
 return 'home';
}
function dayStore(now){
 var d=new Date(now),key=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(),s={};
 try{s=JSON.parse(localStorage.getItem('turingErrDay')||'{}')}catch(e){}
 if(s.day!==key)s={day:key,count:0};
 return s;
}
function shouldSend(fp,now,store){
 if(sentSession>=MAX_SESSION)return false;
 if(seen[fp]&&now-seen[fp]<SAME_MS)return false;
 if((store.count||0)>=MAX_DAY)return false;
 return true;
}
function post(body){
 var C=window.ITQA_CLOUD;
 if(!C||!C.user||!C.user.getIdToken)return Promise.reject(new Error('no login'));
 var tokP=Promise.race([C.user.getIdToken(),new Promise(function(_,rej){
  setTimeout(function(){rej(new Error('token timeout'))},10000)})]);
 return tokP.then(function(tok){
  body.idToken=tok;
  return fetch(OMEGA,{method:'POST',headers:{'Content-Type':'text/plain'},
   body:JSON.stringify(body),keepalive:true});
 }).then(function(r){return r.json()});
}
function report(kind,message){
 try{
  if(dataOff())return;
  var msg=clean(message,300); if(!msg)return;
  /* নিজের endpoint-এর error আবার report করে loop নয় */
  if(/error-log/.test(msg))return;
  var mod=currentModule(),ver=String(window.__ITQA_VER||'');
  var fp=mod+'|'+msg+'|'+ver,now=Date.now(),store=dayStore(now);
  if(!shouldSend(fp,now,store))return;
  seen[fp]=now;sentSession++;
  store.count=(store.count||0)+1;
  try{localStorage.setItem('turingErrDay',JSON.stringify(store))}catch(e){}
  post({action:'report',kind:kind,module:mod,message:msg,version:ver,
   page:clean(location.pathname,120)}).catch(function(){});
 }catch(e){}
}
window.addEventListener('error',function(ev){
 var m=(ev&&ev.message)||(ev&&ev.error&&ev.error.message)||'';
 if(m)report('error',m);
},true);
window.addEventListener('unhandledrejection',function(ev){
 var r=ev&&ev.reason,m=(r&&r.message)||String(r||'');
 if(m)report('promise',m);
});

/* ---- Admin Panel: তালিকা ---- */
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fmt(t){
 if(!t)return 'সময় জানা নেই';
 try{return new Date(t).toLocaleString('bn-BD',{timeZone:'Asia/Dhaka',
  day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}catch(e){return new Date(t).toLocaleString()}
}
/* Critical identification mark + সম্ভাব্য বিপদ (hazard possibility)।
   শুধু critical কার্ডে; message/count দেখে client-এই ঠিক হয়। */
function hazardInfo(d){
 if(!d||!d.critical)return null;
 var m=String(d.message||''),n=Number(d.count||1);
 if(/resource-exhausted|quota/i.test(m))return{rank:5,priority:'P1',mark:'🚨',
  title:'Quota শেষের ঝুঁকি',
  hazard:'সম্ভাব্য বিপদ: Firestore/API quota শেষ হলে user-দের data load ও site-এর কাজ বন্ধ হয়ে যেতে পারে — সবার আগে solve করুন।'};
 if(/permission-denied|auth\//i.test(m))return{rank:5,priority:'P1',mark:'🔐',
  title:'Access বন্ধের ঝুঁকি',
  hazard:'সম্ভাব্য বিপদ: login বা data access আটকে যেতে পারে; rules/permission ভুল হলে user ঢুকতে বা প্রশ্ন পেতে পারবে না — দ্রুত solve করুন।'};
 if(/SyntaxError|ReferenceError|Unexpected token|is not defined|is not a function|Cannot read propert/i.test(m))
  return{rank:4,priority:'P1',mark:'💥',title:'Module ভেঙে পড়ার ঝুঁকি',
  hazard:'সম্ভাব্য বিপদ: এই module-এর page/button কাজ বন্ধ হয়ে যেতে পারে, user মাঝপথে আটকে যেতে পারে — দ্রুত solve করুন।'};
 if(n>=25)return{rank:4,priority:'P1',mark:'🔥',title:'অনেক user আক্রান্ত',
  hazard:'সম্ভাব্য বিপদ: একই error '+n+' বার হয়েছে — অনেক user-এর কাছে এই সমস্যা পৌঁছেছে, module-টা কার্যত ভাঙা থাকতে পারে — দ্রুত solve করুন।'};
 if(/ChunkLoadError|Loading chunk|Failed to fetch|NetworkError/i.test(m))
  return{rank:3,priority:'P2',mark:'🌐',title:'Load fail-এর ঝুঁকি',
  hazard:'সম্ভাব্য বিপদ: file/data load না হলে page খালি বা আটকে থাকতে পারে, user প্রশ্ন দেখতে পারবে না।'};
 if(n>=10)return{rank:3,priority:'P2',mark:'🔥',title:'বারবার হচ্ছে',
  hazard:'সম্ভাব্য বিপদ: একই error '+n+' বার হয়েছে — বাড়তে থাকলে এই module-এর কাজ অনেক user-এর জন্য বন্ধ হতে পারে।'};
 return{rank:2,priority:'P2',mark:'⚠️',title:'Critical — নজর রাখুন',
  hazard:'সম্ভাব্য বিপদ: system-এর গুরুতর error; বারবার হলে সংশ্লিষ্ট module-এর কাজ বন্ধ হয়ে যেতে পারে।'};
}
function critSummary(items){
 var crit=items.filter(function(d){return d.critical});
 if(!crit.length)return '';
 var p1=crit.filter(function(d){var h=hazardInfo(d);return h&&h.priority==='P1'}).length;
 return '🔴 '+crit.length+'টা critical'+(p1?' (তার মধ্যে 🚨 P1 '+p1+'টা — সবার আগে solve করুন)':'')
  +' — তালিকার সবার উপরে, বিপদের মাত্রা অনুযায়ী সাজানো।';
}
var OVERFLOW_AT=100,ARCHIVE_DAYS=15;
function csvCell(v){return '"'+String(v==null?'':v).replace(/"/g,'""')+'"'}
function toCsv(items){
 var head=['module','kind','critical','hazard','count','version','message','firstSeen','lastSeen','page'];
 var lines=[head.join(',')];
 items.forEach(function(d){
  var hz=hazardInfo(d);
  lines.push([d.module,d.kind,d.critical?1:0,hz?hz.mark+' '+hz.priority+' '+hz.title:'',d.count,d.version,d.message,
   d.firstSeen?new Date(d.firstSeen).toISOString():'',
   d.lastSeen?new Date(d.lastSeen).toISOString():'',d.page].map(csvCell).join(','));
 });
 return '\ufeff'+lines.join('\r\n');
}
function downloadCsv(csv,name){
 var a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
 a.download=name;document.body.appendChild(a);a.click();
 setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500);
}
function archiveRows(){
 try{
  var s=JSON.parse(localStorage.getItem('turingErrOverflowCsv')||'null');
  if(!s||!Array.isArray(s.rows))return [];
  var cut=Date.now()-ARCHIVE_DAYS*86400000;
  return s.rows.filter(function(r){return r&&r.archivedAt&&r.archivedAt>=cut});
 }catch(e){return []}
}
function archiveSave(rows){
 try{localStorage.setItem('turingErrOverflowCsv',JSON.stringify({rows:rows}))}catch(e){}
}
function drawOverflow(items){
 var host=document.getElementById('errTrackOverflow'); if(!host)return;
 var over=items.slice(OVERFLOW_AT);
 var rows=archiveRows(), byId={}, added=0;
 rows.forEach(function(r){byId[r.id]=r});
 over.forEach(function(d){
  var old=byId[d.id];
  if(old){
   if((d.lastSeen||0)>(old.lastSeen||0)){
    var at=old.archivedAt;
    Object.keys(d).forEach(function(k){old[k]=d[k]});
    old.archivedAt=at;
   }
  }else{
   var row={archivedAt:Date.now()};
   Object.keys(d).forEach(function(k){row[k]=d[k]});
   rows.push(row);byId[d.id]=row;added++;
  }
 });
 rows.sort(function(a,b){return (b.lastSeen||0)-(a.lastSeen||0)});
 archiveSave(rows);
 var autoDl=false;
 try{autoDl=localStorage.getItem('turingErrOverflowAutoDl')==='1'}catch(e){}
 if(autoDl&&added)downloadCsv(toCsv(rows),'error-overflow.csv');
 var html='<p style="opacity:.85;font-size:13.5px">মোট '+items.length+'টা error'
  +(rows.length?' · একটাই CSV file-এ overflow জমছে: ১৫ দিনের log '+rows.length+'টা'+(added?' (নতুন '+added+'টা যোগ হলো)':''):' · ১০০-এর বেশি হলে overflow একটাই CSV file-এ জমবে (১৫ দিন)')
  +'</p>';
 var csvLabel=rows.length?'⬇ CSV download — overflow ১৫ দিনের log ('+rows.length+'টা)'
  :(items.length?'⬇ CSV download — এখনকার error তালিকা ('+items.length+'টা)':'⬇ CSV download (error নেই)');
 html+='<p><button id="errOverflowDl"'+(rows.length||items.length?'':' disabled')+' style="padding:9px 16px;border-radius:10px;font:inherit;cursor:pointer">'+csvLabel+'</button> '
  +'<label style="font-size:13.5px"><input type="checkbox" id="errOverflowAuto"'+(autoDl?' checked':'')+'> নতুন overflow এলে auto download</label></p>';
 host.innerHTML=html;
 var dl=host.querySelector('#errOverflowDl');
 if(dl)dl.onclick=function(){var r=archiveRows();
  if(r.length)downloadCsv(toCsv(r),'error-overflow.csv');
  else downloadCsv(toCsv(items),'error-log.csv')};
 var cb=host.querySelector('#errOverflowAuto');
 if(cb)cb.onchange=function(){
  try{localStorage.setItem('turingErrOverflowAutoDl',cb.checked?'1':'0')}catch(e){}
 };
}
function reauth(pw){
 var C=window.ITQA_CLOUD;
 if(!C||!C.user||!C.M||!C.M.auth||!C.M.auth.EmailAuthProvider)
  return Promise.reject(new Error('no-login-state'));
 var cred=C.M.auth.EmailAuthProvider.credential(C.email,String(pw));
 return C.M.auth.reauthenticateWithCredential(C.user,cred);
}
function reauthMsg(e){
 var code=String((e&&e.code)||'');
 if(code==='auth/wrong-password'||code==='auth/invalid-credential'
  ||code==='auth/invalid-login-credentials')return 'Password ভুল — কিছুই হয়নি।';
 if(String((e&&e.message)||'')==='no-login-state')
  return 'Login অবস্থা তৈরি নয় — আবার login করে চেষ্টা করুন। কিছুই হয়নি।';
 return 'Password যাচাই হয়নি — কিছুই হয়নি।';
}
function selectedIds(attr){
 var out=[];
 document.querySelectorAll('['+attr+']:checked').forEach(function(c){
  out.push(c.getAttribute(attr))});
 return out;
}
function bindBulk(host,allId,attr,onChange){
 var all=host.querySelector('#'+allId);
 function sync(){
  var boxes=document.querySelectorAll('['+attr+']');
  var checked=document.querySelectorAll('['+attr+']:checked');
  if(all){all.checked=boxes.length>0&&checked.length===boxes.length;
   all.indeterminate=checked.length>0&&checked.length<boxes.length}
  onChange(checked.length);
 }
 if(all)all.onchange=function(){
  document.querySelectorAll('['+attr+']').forEach(function(c){c.checked=all.checked});
  sync();
 };
 document.querySelectorAll('['+attr+']').forEach(function(c){c.onchange=sync});
 sync();
}
var BTN='padding:9px 16px;border-radius:10px;font:inherit;cursor:pointer';
function drawActiveBulk(items){
 var host=document.getElementById('errTrackDelAll'); if(!host)return;
 var normal=items.filter(function(d){return !d.critical}).length;
 var crit=items.length-normal;
 if(!normal){host.innerHTML=(crit?'<p style="opacity:.85;font-size:13.5px;margin:0 0 6px">'+esc(critSummary(items))+' এগুলো মোছা যাবে না।</p>':'')
  +'<p style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">'
  +'<button disabled style="'+BTN+'">🗑 Delete — নির্বাচিত recycle bin-এ (০টা)</button>'
  +'<button disabled style="'+BTN+'">🗑 সব Delete — recycle bin-এ (০টা)</button>'
  +'<span style="opacity:.75;font-size:13px">মোছার মতো সাধারণ error নেই'+(crit?' — শুধু critical আছে':'')+'</span></p>';return}
 host.innerHTML=(crit?'<p style="opacity:.9;font-size:13.5px;margin:0 0 6px">'+esc(critSummary(items))+'</p>':'')
  +'<p style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">'
  +'<label style="font-size:13.5px"><input type="checkbox" id="errSelAll"> সব বাছাই</label>'
  +'<button id="errSelRecycle" disabled style="'+BTN+'">🗑 Delete — নির্বাচিত recycle bin-এ (০টা)</button>'
  +'<button id="errDelAllBtn" style="'+BTN+'">🗑 সব Delete — recycle bin-এ ('+normal+'টা'+(crit?', critical '+crit+'টা থাকবে':'')+')</button></p>'
  +'<div id="errDelAllConfirm" style="display:none;border:1px solid rgba(255,90,90,.6);border-radius:12px;padding:11px 13px;margin:9px 0">'
  +'<p style="margin:0 0 8px">সব সাধারণ error ('+normal+'টা) recycle bin-এ যাবে, সেখানে ৭ দিন থাকবে — restore করা যাবে'+(crit?'; 🔴 critical '+crit+'টা থাকবে':'')+'। নিশ্চিত করতে login password দিন:</p>'
  +'<input id="errDelAllPw" type="password" autocomplete="current-password" placeholder="Login password" style="padding:9px 12px;border-radius:10px;font:inherit;width:min(280px,80%)"> '
  +'<button id="errDelAllGo" style="'+BTN+'">Delete করে recycle bin-এ পাঠুন</button> '
  +'<button id="errDelAllCancel" style="'+BTN+'">বাতিল</button>'
  +'<p id="errDelAllMsg" style="margin:8px 0 0"></p></div>';
 var selBtn=host.querySelector('#errSelRecycle');
 bindBulk(host,'errSelAll','data-errsel',function(n){
  selBtn.disabled=!n;
  selBtn.textContent='🗑 Delete — নির্বাচিত recycle bin-এ ('+n+'টা)';
 });
 selBtn.onclick=function(){
  var ids=selectedIds('data-errsel'); if(!ids.length)return;
  selBtn.disabled=true;
  post({action:'clearMany',ids:ids})
   .then(function(r){if(r&&r.ok)draw();else{selBtn.disabled=false;alert((r&&r.error)||'Recycle bin-এ পাঠানো যায়নি')}})
   .catch(function(){selBtn.disabled=false;alert('Recycle bin-এ পাঠানো যায়নি (network)')});
 };
 var btn=host.querySelector('#errDelAllBtn'),cf=host.querySelector('#errDelAllConfirm');
 btn.onclick=function(){cf.style.display='block';btn.style.display='none';
  var pw=host.querySelector('#errDelAllPw'); if(pw)pw.focus()};
 host.querySelector('#errDelAllCancel').onclick=function(){cf.style.display='none';btn.style.display=''};
 host.querySelector('#errDelAllGo').onclick=function(){
  var go=this,msg=host.querySelector('#errDelAllMsg');
  var pw=host.querySelector('#errDelAllPw').value;
  if(!pw){msg.textContent='Password দিন।';return}
  go.disabled=true;msg.textContent='⏳ Password যাচাই হচ্ছে…';
  reauth(pw).then(function(){
   msg.textContent='⏳ Recycle bin-এ পাঠানো হচ্ছে…';
   return post({action:'clearAll'});
  }).then(function(r){
   if(r&&r.ok){draw()}
   else{go.disabled=false;msg.textContent='পাঠানো যায়নি: '+((r&&r.error)||'network')}
  }).catch(function(e){go.disabled=false;msg.textContent=reauthMsg(e)});
 };
}
function errCard(d,mode){
 var recycle=mode==='recycle';
 var hz=hazardInfo(d);
 var html='<div style="border:'+(hz&&hz.priority==='P1'?'2px':'1px')+' solid '+(d.critical?'rgba(255,90,90,.7)':'rgba(232,196,118,.45)')+';border-radius:12px;padding:11px 13px;margin:9px 0">'
  +(hz?'<b style="color:#ff7b7b">'+hz.mark+' CRITICAL · '+hz.priority+' — '+esc(hz.title)+' · মোছা যাবে না</b>'
    +'<div style="margin:5px 0;padding:7px 10px;border-left:3px solid #ff5a5a;background:rgba(255,90,90,.12);border-radius:0 8px 8px 0;font-size:13px;line-height:1.55">'+esc(hz.hazard)+'</div>':'')
  +((recycle||!d.critical)?'<label style="font-size:13.5px"><input type="checkbox" '+(recycle?'data-recsel':'data-errsel')+'="'+esc(d.id)+'"'+(d.critical?' data-critical="1"':'')+'> বাছাই</label> ':'')
  +'<b>'+esc(d.module||'অজানা')+'</b> · '+esc(d.kind||'error')
  +' · <b>'+esc(d.count||1)+' বার</b> · version '+esc(d.version||'—')
  +'<div style="margin:5px 0;word-break:break-word">'+esc(d.message||'')+'</div>'
  +'<div style="opacity:.75;font-size:12.5px">শেষ: '+esc(fmt(d.lastSeen))
  +(d.firstSeen&&d.firstSeen!==d.lastSeen?' · প্রথম: '+esc(fmt(d.firstSeen)):'')
  +(d.page?' · '+esc(d.page):'')+'</div>';
 if(recycle){
  html+='<div style="opacity:.85;font-size:12.5px;margin-top:3px">♻️ Recycle bin-এ গেছে: '+esc(fmt(d.deletedAt))
   +' · স্থায়ীভাবে মুছবে: '+esc(fmt(d.recycleExpireAt))+'</div>'
   +'<p style="margin:7px 0 0;display:flex;gap:8px;flex-wrap:wrap">'
   +'<button data-errrestore="'+esc(d.id)+'" style="padding:6px 12px;border-radius:8px;font:inherit;cursor:pointer">↩️ Restore</button>'
   +(!d.critical?'<button data-errpurge="'+esc(d.id)+'" style="padding:6px 12px;border-radius:8px;font:inherit;cursor:pointer">🗑 Delete — স্থায়ীভাবে মুছুন</button>':'')
   +'</p>';
 }else if(!d.critical){
  html+='<button data-errdel="'+esc(d.id)+'" style="margin-top:7px;padding:6px 12px;border-radius:8px;font:inherit;cursor:pointer">🗑 Delete (recycle bin-এ যাবে)</button>';
 }
 return html+'</div>';
}
function drawRecycle(items){
 var host=document.getElementById('errTrackRecycle'); if(!host)return;
 var jump=document.getElementById('errRecycleJump');
 if(jump)jump.textContent='♻️ Recycle bin খুলুন ('+items.length+'টা)';
 var normal=items.filter(function(d){return !d.critical}).length;
 var html='<h4 style="margin:22px 0 6px">♻️ Recycle bin ('+items.length+'টা)</h4>'
  +'<p style="opacity:.85;font-size:13.5px;line-height:1.6">মুছে ফেলা error এখানে ৭ দিন থাকে। Restore করলে active তালিকায় ফিরবে। এখান থেকে স্থায়ীভাবে মুছলে আর restore করা যাবে না; ৭ দিন পর নিজে স্থায়ীভাবে মুছে যায়।</p>';
 if(!items.length){host.innerHTML=html+'<p>✅ Recycle bin খালি।</p>';return}
 html+='<p style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">'
  +'<label style="font-size:13.5px"><input type="checkbox" id="errRecSelAll"> সব বাছাই</label>'
  +'<button id="errRecRestoreSel" disabled style="'+BTN+'">↩️ নির্বাচিত restore (০টা)</button>'
  +'<button id="errRecPurgeSel" disabled style="'+BTN+'">🗑 Delete — নির্বাচিত স্থায়ীভাবে (০টা)</button>'
  +'<button id="errRecPurgeAll" '+(normal?'':'disabled ')+'style="'+BTN+'">🗑 Delete — recycle bin-এর সব স্থায়ীভাবে ('+normal+'টা)</button></p>'
  +'<div id="errRecConfirm" style="display:none;border:1px solid rgba(255,90,90,.6);border-radius:12px;padding:11px 13px;margin:9px 0">'
  +'<p id="errRecConfirmText" style="margin:0 0 8px"></p>'
  +'<input id="errRecPw" type="password" autocomplete="current-password" placeholder="Login password" style="padding:9px 12px;border-radius:10px;font:inherit;width:min(280px,80%)"> '
  +'<button id="errRecGo" style="'+BTN+'">স্থায়ীভাবে মুছুন</button> '
  +'<button id="errRecCancel" style="'+BTN+'">বাতিল</button>'
  +'<p id="errRecMsg" style="margin:8px 0 0"></p></div>'
  +items.map(function(d){return errCard(d,'recycle')}).join('');
 host.innerHTML=html;
 var restoreBtn=host.querySelector('#errRecRestoreSel');
 var purgeSelBtn=host.querySelector('#errRecPurgeSel');
 bindBulk(host,'errRecSelAll','data-recsel',function(n){
  restoreBtn.disabled=!n;purgeSelBtn.disabled=!n;
  restoreBtn.textContent='↩️ নির্বাচিত restore ('+n+'টা)';
  purgeSelBtn.textContent='🗑 Delete — নির্বাচিত স্থায়ীভাবে ('+n+'টা)';
 });
 restoreBtn.onclick=function(){
  var ids=selectedIds('data-recsel'); if(!ids.length)return;
  restoreBtn.disabled=true;
  post({action:'restoreMany',ids:ids})
   .then(function(r){if(r&&r.ok)draw();else{restoreBtn.disabled=false;alert((r&&r.error)||'Restore হয়নি')}})
   .catch(function(){restoreBtn.disabled=false;alert('Restore হয়নি (network)')});
 };
 var purgeMode='',purgeIds=[];
 var cf=host.querySelector('#errRecConfirm');
 function askPurge(mode,ids,label){
  purgeMode=mode;purgeIds=ids;
  host.querySelector('#errRecConfirmText').textContent=label
   +' স্থায়ীভাবে মুছে যাবে — আর restore করা যাবে না। নিশ্চিত করতে login password দিন:';
  host.querySelector('#errRecMsg').textContent='';
  cf.style.display='block';
  var pw=host.querySelector('#errRecPw');pw.value='';pw.focus();
 }
 purgeSelBtn.onclick=function(){
  var ids=[];
  document.querySelectorAll('[data-recsel]:checked').forEach(function(c){
   if(c.getAttribute('data-critical')!=='1')ids.push(c.getAttribute('data-recsel'))});
  if(ids.length)askPurge('selected',ids,'নির্বাচিত '+ids.length+'টা error');
  else alert('🔴 Critical error স্থায়ীভাবে মোছা যাবে না।');
 };
 host.querySelector('#errRecPurgeAll').onclick=function(){
  askPurge('all',[],'Recycle bin-এর সব সাধারণ error ('+normal+'টা)');
 };
 host.querySelector('#errRecCancel').onclick=function(){cf.style.display='none';purgeMode='';purgeIds=[]};
 host.querySelector('#errRecGo').onclick=function(){
  var go=this,msg=host.querySelector('#errRecMsg');
  var pw=host.querySelector('#errRecPw').value;
  if(!pw){msg.textContent='Password দিন।';return}
  go.disabled=true;msg.textContent='⏳ Password যাচাই হচ্ছে…';
  reauth(pw).then(function(){
   msg.textContent='⏳ স্থায়ীভাবে মোছা হচ্ছে…';
   return purgeMode==='all'?post({action:'purgeAll'})
    :post({action:'purgeMany',ids:purgeIds});
  }).then(function(r){
   if(r&&r.ok){draw()}
   else{go.disabled=false;msg.textContent='মোছা যায়নি: '+((r&&r.error)||'network')}
  }).catch(function(e){go.disabled=false;msg.textContent=reauthMsg(e)});
 };
 host.querySelectorAll('[data-errrestore]').forEach(function(b){
  b.onclick=function(){
   b.disabled=true;
   post({action:'restore',id:b.getAttribute('data-errrestore')})
    .then(function(r){if(r&&r.ok)draw();else{b.disabled=false;alert((r&&r.error)||'Restore হয়নি')}})
    .catch(function(){b.disabled=false;alert('Restore হয়নি (network)')});
  };
 });
 host.querySelectorAll('[data-errpurge]').forEach(function(b){
  b.onclick=function(){
   if(b.getAttribute('data-confirm')!=='1'){
    b.setAttribute('data-confirm','1');
    b.textContent='⚠️ নিশ্চিত? স্থায়ীভাবে মুছুন — restore হবে না';
    return;
   }
   b.disabled=true;
   post({action:'purge',id:b.getAttribute('data-errpurge')})
    .then(function(r){if(r&&r.ok)draw();else{b.disabled=false;alert((r&&r.error)||'মোছা যায়নি')}})
    .catch(function(){b.disabled=false;alert('মোছা যায়নি (network)')});
  };
 });
}
function draw(){
 var ov=document.getElementById('errTrackRoot');
 if(!ov){
  ov=document.createElement('div');ov.id='errTrackRoot';
  ov.style.cssText='position:fixed;inset:0;z-index:2147482700;background:var(--bg,#0a1230);'
   +'color:var(--fg,#f3ead2);overflow:auto;padding:16px;box-sizing:border-box;'
   +'font-family:"Hind Siliguri","Noto Sans Bengali",system-ui,sans-serif';
  document.body.appendChild(ov);
 }
 ov.style.display='block';
 ov.innerHTML='<h3 style="margin:0 0 6px">🐞 Error tracking — site-এর error তালিকা 🆕</h3>'
  +'<p style="margin:6px 0"><button id="errRecycleJump" style="padding:9px 16px;border-radius:10px;font:inherit;cursor:pointer">♻️ Recycle bin খুলুন</button></p>'
  +'<div id="errTrackOverflow"></div>'
  +'<div id="errTrackDelAll"></div>'
  +'<p style="opacity:.85;font-size:13.5px;line-height:1.6">User-দের device-এ JS error হলে এখানে জমা হয়: কোন module, message, সময় (ঢাকা), version, কতবার। User কিছু দেখে না, Gmail জমা হয় না। একই error এক লাইনে count বাড়ে। সাধারণ error active তালিকায় ৭ দিন; মেয়াদ শেষে auto-delete সরাসরি স্থায়ীভাবে মুছে যায়, recycle bin-এ যায় না। শুধু admin নিজে মুছলে recycle bin-এ যায়, সেখানে ৭ দিন থাকে — restore করা যায়। 🔴 Critical error মোছা যায় না, recycle bin-এও যায় না; critical কার্ডে আলাদা mark (🚨 quota / 🔐 access / 💥 module ভাঙা / 🌐 load fail / 🔥 বারবার), P1/P2 priority আর সম্ভাব্য বিপদের note থাকে — P1 সবার আগে solve করুন, critical তালিকার সবার উপরে সাজানো। Data OFF থাকলে report আসে না।<br>Site JS errors from user devices collect here: module, message, Dhaka time, version, count. Users see nothing, no email stored. Ordinary errors stay 7 days active, then auto-delete permanently without entering the recycle bin. Only errors the admin deletes go to the recycle bin for 7 days, where they can be restored. Critical errors are never deleted; each critical card carries an identification mark (🚨 quota / 🔐 access / 💥 broken module / 🌐 load fail / 🔥 repeating), a P1/P2 priority and a possible-hazard note — solve P1 first, critical entries sort to the top. Nothing reported while Data OFF.</p>'
  +'<div id="errTrackList"><p>লোড হচ্ছে…</p></div>'
  +'<div id="errTrackRecycle"></div>'
  +'<p><button id="errTrackClose" style="padding:9px 16px;border-radius:10px;font:inherit">✕ বন্ধ করুন</button></p>';
 ov.querySelector('#errTrackClose').onclick=function(){ov.style.display='none'};
 ov.querySelector('#errRecycleJump').onclick=function(){
  var r=document.getElementById('errTrackRecycle');
  if(r)r.scrollIntoView({behavior:'smooth',block:'start'});};
 drawOverflow([]);drawActiveBulk([]);drawRecycle([]);
 var box=ov.querySelector('#errTrackList');
 post({action:'list'}).then(function(j){
  if(!j||!j.ok){box.innerHTML='<p>তালিকা আনা যায়নি: '+esc((j&&j.error)||'network')+'</p>';return}
  var items=j.items||[],recycle=j.recycleItems||[];
  drawOverflow(items);
  var shown=items.slice().sort(function(a,b){
   var ha=hazardInfo(a),hb=hazardInfo(b);
   if(!!ha!==!!hb)return ha?-1:1;
   if(ha&&hb&&ha.rank!==hb.rank)return hb.rank-ha.rank;
   if((b.count||1)!==(a.count||1))return (b.count||1)-(a.count||1);
   return (b.lastSeen||0)-(a.lastSeen||0);
  });
  box.innerHTML=items.length?shown.map(function(d){return errCard(d,'active')}).join('')
   :'<p>✅ Active তালিকায় কোনো error জমা নেই।</p>';
  drawActiveBulk(items);
  box.querySelectorAll('[data-errdel]').forEach(function(b){
   b.onclick=function(){
    b.disabled=true;
    post({action:'clear',id:b.getAttribute('data-errdel')})
     .then(function(r){if(r&&r.ok)draw();else{b.disabled=false;alert((r&&r.error)||'Recycle bin-এ পাঠানো যায়নি')}})
     .catch(function(){b.disabled=false;alert('Recycle bin-এ পাঠানো যায়নি (network)')});
   };
  });
  drawRecycle(recycle);
 }).catch(function(){box.innerHTML='<p>তালিকা আনা যায়নি (network)।</p>'});
}
function register(){
 if(!window.ITQA_MODULES||!window.ITQA_MODULES.register)return false;
 window.ITQA_MODULES.register({
  id:'error-tracking',title:'Error tracking — site error তালিকা 🆕',icon:'🐞',category:'পর্যবেক্ষণ',
  adminOnly:true,
  aliases:'error errors bug crash tracking log recycle bin restore এরর ভুল ক্র্যাশ বাগ সমস্যা তালিকা রিসাইকেল বিন ফেরত',
  desc:'User device-এ JS error হলে module/message/সময়/version/count এখানে জমা হয়; user দেখে না, Gmail নয়, সাধারণ error ৭ দিন পর auto-delete, admin মুছলে ৭ দিন recycle bin, critical মোছা যায় না, critical কার্ডে mark+P1/P2+সম্ভাব্য বিপদের note',
  adminGuide:'Error tracking: Admin Panel search-এ "error" লিখলেই পাবেন। কোন module-এ, কী message, কখন (ঢাকা সময়), কোন version-এ, কতবার — একই error এক লাইনে count বাড়ে। User কিছু দেখে না, Gmail/পরিচয় জমা হয় না। Quota: শুধু error হলেই write, একই error device থেকে ১০ মিনিটে ১ বার, session-এ সর্বোচ্চ ৫, দিনে device প্রতি সর্বোচ্চ ২০; Data OFF থাকলে report যায় না। সাধারণ error ৭ দিন active, মেয়াদ শেষে auto-delete সরাসরি স্থায়ীভাবে মুছে যায় (recycle bin-এ নয়); শুধু admin মুছলে (একটা/নির্বাচিত/সব) recycle bin-এ ৭ দিন থাকে (restore করা যায়), recycle bin থেকে একটা/নির্বাচিত/সব স্থায়ীভাবে মোছা যায় (bulk/all-এ password), critical কখনো মোছা যায় না, critical কার্ডে আলাদা identification mark (🚨 quota শেষ / 🔐 access বন্ধ / 💥 module ভাঙা / 🌐 load fail / 🔥 বারবার হচ্ছে), P1/P2 priority ও সম্ভাব্য বিপদের note থাকে এবং critical তালিকার সবার উপরে বিপদের মাত্রা অনুযায়ী সাজানো থাকে (P1 সবার আগে solve করুন), তালিকায় ১০০-এর limit নেই; ১০০-এর বেশি (overflow) একটাই CSV file-এ জমতে থাকে এই device-এ, download-এ ১৫ দিনের log পাওয়া যায়, auto-download optional toggle আছে। / Error tracking: search "error" in Admin Panel. Module, message, Dhaka time, version and count per error; users see nothing and no email/identity is stored. Writes happen only on error, throttled per device, nothing while Data OFF. Ordinary entries stay 7 days active, then auto-delete permanently (not via the recycle bin); only admin deletion (single/selected/all) sends them to the recycle bin for 7 days (restorable), and single/selected/all permanent deletion is available there (password for bulk/all); critical entries are never deleted and carry an identification mark (🚨 quota / 🔐 access / 💥 broken module / 🌐 load fail / 🔥 repeating) with a P1/P2 priority and a possible-hazard note, sorted to the top by hazard (solve P1 first), no 100 cap on the list; overflow beyond 100 accumulates in one CSV file on this device, download gives the last 15-day log, auto-download optional.',
  guide:{bn:'Error tracking (শুধু admin): Admin Panel search-এ "error" লিখে খুলুন। Site-এ error হলে module, message, সময়, version ও count জমা হয়; user দেখে না, Gmail জমা হয় না, সাধারণ error ৭ দিন পর auto-delete হয়; admin মুছলে ৭ দিন recycle bin-এ থাকে (restore করা যায়), critical মোছা যায় না — critical কার্ডে mark, P1/P2 priority ও সম্ভাব্য বিপদের note থাকে।',
         en:'Error tracking (admin only): search "error" in Admin Panel. Site errors are stored with module, message, time, version and count; users see nothing, no email is stored, ordinary errors auto-delete after 7 days; admin-deleted errors stay 7 days in the recycle bin (restorable), critical never deleted — critical cards show a mark, P1/P2 priority and a possible-hazard note.'},
  open:function(){draw()}
 });
 return true;
}
if(!register()){var t=setInterval(function(){if(register())clearInterval(t)},1000);
 setTimeout(function(){clearInterval(t)},30000);}
window.ErrorTracking={open:draw,report:report};
window.__errorTrackingRegister=register;
window.__errorTrackingTest={shouldSend:shouldSend,clean:clean,dayStore:dayStore,hazardInfo:hazardInfo,critSummary:critSummary,errCard:errCard,toCsv:toCsv,
 setSession:function(n){sentSession=n},seen:seen};
})();
