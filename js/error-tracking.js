/* Error tracking (test z268) — site-এ JS error হলে নীরবে Admin Panel-এ
   জমা হয় (Admin Panel search: "error")। User কিছু দেখে না, Gmail নয়।
   Quota: শুধু error হলেই write; একই error ১০ মিনিটে ১ বার (device),
   session-এ সর্বোচ্চ ৫টা, দিনে device প্রতি সর্বোচ্চ ২০টা; server-এও
   একই error dedupe + ৫ মিনিট throttle। Data OFF হলে পাঠানো হয় না।
   Retention সাধারণ error ৭ দিন, তালিকায় ১০০-এর limit নেই।
   Overflow (১০০-এর বেশি) একটাই CSV file-এ জমে এই device-এ,
   ১৫ দিনের log download, auto-download optional।
   Critical error (server ঠিক করে) মোছা যায় না, auto-delete-ও নয়।
   সব মোছা (critical ছাড়া) login password reauth লাগে। */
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
var OVERFLOW_AT=100,ARCHIVE_DAYS=15;
function csvCell(v){return '"'+String(v==null?'':v).replace(/"/g,'""')+'"'}
function toCsv(items){
 var head=['module','kind','critical','count','version','message','firstSeen','lastSeen','page'];
 var lines=[head.join(',')];
 items.forEach(function(d){
  lines.push([d.module,d.kind,d.critical?1:0,d.count,d.version,d.message,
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
  +(rows.length?' · একটাই CSV file-এ overflow জমছে: ১৫ দিনের log '+rows.length+'টা'+(added?' (নতুন '+added+'টা যোগ হলো)':''):'')
  +'</p>';
 if(rows.length)html+='<p><button id="errOverflowDl" style="padding:9px 16px;border-radius:10px;font:inherit;cursor:pointer">⬇ Overflow CSV download — ১৫ দিনের log ('+rows.length+'টা)</button> '
  +'<label style="font-size:13.5px"><input type="checkbox" id="errOverflowAuto"'+(autoDl?' checked':'')+'> নতুন overflow এলে auto download</label></p>';
 host.innerHTML=html;
 var dl=host.querySelector('#errOverflowDl');
 if(dl)dl.onclick=function(){downloadCsv(toCsv(archiveRows()),'error-overflow.csv')};
 var cb=host.querySelector('#errOverflowAuto');
 if(cb)cb.onchange=function(){
  try{localStorage.setItem('turingErrOverflowAutoDl',cb.checked?'1':'0')}catch(e){}
 };
}
function drawDelAll(items){
 var host=document.getElementById('errTrackDelAll'); if(!host)return;
 var normal=items.filter(function(d){return !d.critical}).length;
 var crit=items.length-normal;
 if(!normal){host.innerHTML=crit?'<p style="opacity:.85;font-size:13.5px">🔴 '+crit+'টা critical error আছে — এগুলো মোছা যাবে না।</p>':'';return}
 host.innerHTML='<p><button id="errDelAllBtn" style="padding:9px 16px;border-radius:10px;font:inherit;cursor:pointer">🗑 সব error মুছুন ('+normal+'টা'+(crit?', critical '+crit+'টা থাকবে':'')+')</button></p>'
  +'<div id="errDelAllConfirm" style="display:none;border:1px solid rgba(255,90,90,.6);border-radius:12px;padding:11px 13px;margin:9px 0">'
  +'<p style="margin:0 0 8px">সব সাধারণ error ('+normal+'টা) স্থায়ীভাবে মুছে যাবে'+(crit?'; 🔴 critical '+crit+'টা থাকবে':'')+'। নিশ্চিত করতে login password দিন:</p>'
  +'<input id="errDelAllPw" type="password" autocomplete="current-password" placeholder="Login password" style="padding:9px 12px;border-radius:10px;font:inherit;width:min(280px,80%)"> '
  +'<button id="errDelAllGo" style="padding:9px 16px;border-radius:10px;font:inherit;cursor:pointer">মুছুন</button> '
  +'<button id="errDelAllCancel" style="padding:9px 16px;border-radius:10px;font:inherit;cursor:pointer">বাতিল</button>'
  +'<p id="errDelAllMsg" style="margin:8px 0 0"></p></div>';
 var btn=host.querySelector('#errDelAllBtn'),cf=host.querySelector('#errDelAllConfirm');
 btn.onclick=function(){cf.style.display='block';btn.style.display='none';
  var pw=host.querySelector('#errDelAllPw'); if(pw)pw.focus()};
 host.querySelector('#errDelAllCancel').onclick=function(){cf.style.display='none';btn.style.display=''};
 host.querySelector('#errDelAllGo').onclick=function(){
  var go=this,msg=host.querySelector('#errDelAllMsg');
  var pw=host.querySelector('#errDelAllPw').value;
  if(!pw){msg.textContent='Password দিন।';return}
  go.disabled=true;msg.textContent='⏳ Password যাচাই হচ্ছে…';
  var C=window.ITQA_CLOUD;
  if(!C||!C.user||!C.M||!C.M.auth||!C.M.auth.EmailAuthProvider){
   go.disabled=false;msg.textContent='Login অবস্থা তৈরি নয় — আবার login করে চেষ্টা করুন। কিছুই মোছা হয়নি।';return}
  var cred=C.M.auth.EmailAuthProvider.credential(C.email,String(pw));
  C.M.auth.reauthenticateWithCredential(C.user,cred).then(function(){
   msg.textContent='⏳ মোছা হচ্ছে…';
   return post({action:'clearAll'});
  }).then(function(r){
   if(r&&r.ok){draw()}
   else{go.disabled=false;msg.textContent='মোছা যায়নি: '+((r&&r.error)||'network')}
  }).catch(function(e){
   go.disabled=false;
   var code=String((e&&e.code)||'');
   msg.textContent=(code==='auth/wrong-password'||code==='auth/invalid-credential'||code==='auth/invalid-login-credentials')
    ?'Password ভুল — কিছুই মোছা হয়নি।':'যাচাই হয়নি — কিছুই মোছা হয়নি।';
  });
 };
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
  +'<p style="opacity:.85;font-size:13.5px;line-height:1.6">User-দের device-এ JS error হলে এখানে জমা হয়: কোন module, message, সময় (ঢাকা), version, কতবার। User কিছু দেখে না, Gmail জমা হয় না। একই error এক লাইনে count বাড়ে, সাধারণ error ৭ দিন পর নিজে মুছে যায়। 🔴 Critical error মোছা যায় না, ৭ দিনেও মুছে না। Data OFF থাকলে report আসে না।<br>Site JS errors from user devices collect here: module, message, Dhaka time, version, count. Users see nothing, no email stored, ordinary errors auto-delete after 7 days, critical errors are never deleted, nothing reported while Data OFF.</p>'
  +'<div id="errTrackOverflow"></div>'
  +'<div id="errTrackDelAll"></div>'
  +'<div id="errTrackList"><p>লোড হচ্ছে…</p></div>'
  +'<p><button id="errTrackClose" style="padding:9px 16px;border-radius:10px;font:inherit">✕ বন্ধ করুন</button></p>';
 ov.querySelector('#errTrackClose').onclick=function(){ov.style.display='none'};
 var box=ov.querySelector('#errTrackList');
 post({action:'list'}).then(function(j){
  if(!j||!j.ok){box.innerHTML='<p>তালিকা আনা যায়নি: '+esc((j&&j.error)||'network')+'</p>';return}
  drawOverflow(j.items);
  drawDelAll(j.items);
  if(!j.items.length){box.innerHTML='<p>✅ কোনো error জমা নেই।</p>';return}
  box.innerHTML=j.items.map(function(d){
   return '<div style="border:1px solid '+(d.critical?'rgba(255,90,90,.7)':'rgba(232,196,118,.45)')+';border-radius:12px;padding:11px 13px;margin:9px 0">'
    +(d.critical?'<b style="color:#ff7b7b">🔴 Critical — মোছা যাবে না</b><br>':'')
    +'<b>'+esc(d.module||'অজানা')+'</b> · '+esc(d.kind||'error')
    +' · <b>'+esc(d.count||1)+' বার</b> · version '+esc(d.version||'—')
    +'<div style="margin:5px 0;word-break:break-word">'+esc(d.message||'')+'</div>'
    +'<div style="opacity:.75;font-size:12.5px">শেষ: '+esc(fmt(d.lastSeen))
    +(d.firstSeen&&d.firstSeen!==d.lastSeen?' · প্রথম: '+esc(fmt(d.firstSeen)):'')
    +(d.page?' · '+esc(d.page):'')+'</div>'
    +(d.critical?'':'<button data-errdel="'+esc(d.id)+'" style="margin-top:7px;padding:6px 12px;border-radius:8px;font:inherit;cursor:pointer">🗑 মুছুন</button>')+'</div>';
  }).join('');
  box.querySelectorAll('[data-errdel]').forEach(function(b){
   b.onclick=function(){
    b.disabled=true;
    post({action:'clear',id:b.getAttribute('data-errdel')})
     .then(function(r){if(r&&r.ok)draw();else{b.disabled=false;alert((r&&r.error)||'মোছা যায়নি')}})
     .catch(function(){b.disabled=false});
   };
  });
 }).catch(function(){box.innerHTML='<p>তালিকা আনা যায়নি (network)।</p>'});
}
function register(){
 if(!window.ITQA_MODULES||!window.ITQA_MODULES.register)return false;
 window.ITQA_MODULES.register({
  id:'error-tracking',title:'Error tracking — site error তালিকা 🆕',icon:'🐞',category:'পর্যবেক্ষণ',
  adminOnly:true,
  aliases:'error errors bug crash tracking log এরর ভুল ক্র্যাশ বাগ সমস্যা তালিকা',
  desc:'User device-এ JS error হলে module/message/সময়/version/count এখানে জমা হয়; user দেখে না, Gmail নয়, সাধারণ error ৭ দিন থাকে, critical মোছা যায় না',
  adminGuide:'Error tracking: Admin Panel search-এ "error" লিখলেই পাবেন। কোন module-এ, কী message, কখন (ঢাকা সময়), কোন version-এ, কতবার — একই error এক লাইনে count বাড়ে। User কিছু দেখে না, Gmail/পরিচয় জমা হয় না। Quota: শুধু error হলেই write, একই error device থেকে ১০ মিনিটে ১ বার, session-এ সর্বোচ্চ ৫, দিনে device প্রতি সর্বোচ্চ ২০; Data OFF থাকলে report যায় না। সাধারণ error ৭ দিন পর auto-delete, critical কখনো মোছা যায় না, তালিকায় ১০০-এর limit নেই; ১০০-এর বেশি (overflow) একটাই CSV file-এ জমতে থাকে এই device-এ, download-এ ১৫ দিনের log পাওয়া যায়, auto-download optional toggle আছে। / Error tracking: search "error" in Admin Panel. Module, message, Dhaka time, version and count per error; users see nothing and no email/identity is stored. Writes happen only on error, throttled per device, nothing while Data OFF. Ordinary entries auto-delete after 7 days, critical entries are never deleted, no 100 cap on the list; overflow beyond 100 accumulates in one CSV file on this device, download gives the last 15-day log, auto-download optional.',
  guide:{bn:'Error tracking (শুধু admin): Admin Panel search-এ "error" লিখে খুলুন। Site-এ error হলে module, message, সময়, version ও count জমা হয়; user দেখে না, Gmail জমা হয় না, সাধারণ error ৭ দিন থাকে, critical মোছা যায় না।',
         en:'Error tracking (admin only): search "error" in Admin Panel. Site errors are stored with module, message, time, version and count; users see nothing, no email is stored, ordinary errors kept 7 days, critical never deleted.'},
  open:function(){draw()}
 });
 return true;
}
if(!register()){var t=setInterval(function(){if(register())clearInterval(t)},1000);
 setTimeout(function(){clearInterval(t)},30000);}
window.ErrorTracking={open:draw,report:report};
window.__errorTrackingTest={shouldSend:shouldSend,clean:clean,dayStore:dayStore,
 setSession:function(n){sentSession=n},seen:seen};
})();
