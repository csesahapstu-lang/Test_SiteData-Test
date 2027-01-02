/* Two-factor authentication (test z234) — admin + user সবার জন্য।
   Settings থেকে চালু করলে login-এর পর মেইল OTP ছাড়া সাইট খুলবে না।
   Server-verified (omega /api/two-factor, text/plain body-token)।
   User Guide bn+en; admin control শুধু admin-এর panel-এ, user Guide-এ নয়। */
(function(){
'use strict';
if(window.__twoFactor)return; window.__twoFactor=true;
var URL_='https://csesahapstu-lang-testsitedata-test-omega.vercel.app/api/two-factor';
var checkedFor='',gateShown=false,gateFails=0,gateNextTry=0;
function esc(s){return String(s==null?'':s).replace(/[&<>\"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function cloud(){return window.ITQA_CLOUD}
function loggedIn(){var C=cloud();return !!(C&&C.ready&&C.email&&C.user&&C.user.getIdToken)}
function isAdmin(){
  var C=cloud(),adm=(window.ITQA_ADMINS||[]).map(function(x){return String(x).toLowerCase()});
  return !!(C&&C.email&&adm.indexOf(String(C.email).toLowerCase())>=0);
}

/* z236: Brave-এ fetch TypeError (response আসার আগেই reject) — CORS
   header delete-PIN-এর সঙ্গে identical প্রমাণিত, তাই transport fallback:
   fetch -> XMLHttpRequest -> hidden form POST (iframe, CORS-read লাগে না)।
   Form-এ payload field-এ JSON যায় (simple request, preflight নেই)। */
function parseResp(status,t){
  var j=null;try{j=JSON.parse(t)}catch(e){}
  if(status<200||status>=300)throw new Error(((j&&j.error)||('server HTTP '+status))
    +((j&&j.stage)?' [ধাপ: '+j.stage+']':'')+((j&&j.api)?' ['+j.api+']':''));
  return j||{};
}
function netErr(err){var e=new Error('server-এ পৌঁছানো যায়নি ('+((err&&err.name)||'network')
  +((err&&err.message)?': '+err.message:'')+')');e.network=true;return e}
function fetchOnce(body){
  var ctl=('AbortController' in window)?new AbortController():null;
  var timer=ctl?setTimeout(function(){try{ctl.abort()}catch(e){}},45000):null;
  var opts={method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(body)};
  if(ctl)opts.signal=ctl.signal;
  return fetch(URL_,opts).then(function(r){
    if(timer)clearTimeout(timer);
    return r.text().then(function(t){return parseResp(r.status,t)});
  },function(err){if(timer)clearTimeout(timer);throw netErr(err)});
}
function xhrOnce(body){
  return new Promise(function(res,rej){
    var x=new XMLHttpRequest();
    x.open('POST',URL_,true);
    x.setRequestHeader('Content-Type','text/plain');
    x.timeout=45000;
    x.onload=function(){try{res(parseResp(x.status,x.responseText||''))}catch(e){rej(e)}};
    x.onerror=function(){rej(netErr(new Error('XHR network error')))};
    x.ontimeout=function(){var e=netErr(new Error('XHR timeout'));e.name='AbortError';rej(e)};
    x.send(JSON.stringify(body));
  });
}
function formOnce(body){
  return new Promise(function(res){
    var name='adForm'+Date.now();
    var ifr=document.createElement('iframe');ifr.name=name;ifr.style.display='none';
    var form=document.createElement('form');
    form.method='POST';form.action=URL_;form.target=name;
    form.enctype='application/x-www-form-urlencoded';form.style.display='none';
    var inp=document.createElement('input');inp.type='hidden';inp.name='payload';
    inp.value=JSON.stringify(body);form.appendChild(inp);
    var done=false;
    function finish(){if(done)return;done=true;
      setTimeout(function(){try{form.remove();ifr.remove()}catch(e){}},500);
      res({ok:true,sent:true,viaForm:true});}
    ifr.onload=function(){if(form.dataset.sent)finish()};
    document.body.appendChild(ifr);document.body.appendChild(form);
    form.dataset.sent='1';form.submit();
    setTimeout(finish,25000);
  });
}
function transport(body,allowForm){
  return fetchOnce(body).catch(function(e){
    if(!e.network)throw e;
    return xhrOnce(body).catch(function(e2){
      if(!e2.network||!allowForm)throw e2;
      return formOnce(body);
    });
  });
}

function call(action,extra){
  var C=cloud();
  if(!C||!C.user||!C.user.getIdToken)return Promise.reject(new Error('login পাওয়া যায়নি — আবার login করুন।'));
  var tokP=Promise.race([C.user.getIdToken(),new Promise(function(_,rej){
    setTimeout(function(){rej(new Error('login token আনতে দেরি হচ্ছে (10s timeout) — internet দেখে আবার চাপুন।'))},10000);})]);
  return tokP.then(function(tok){
    var body={action:action,idToken:tok};
    if(extra)for(var k in extra)body[k]=extra[k];
    return transport(body,action==='send'||action==='verify');
  });
}
function sessKey(){var C=cloud();return 'turing2fa_'+String((C&&C.email)||'').toLowerCase()}
function sessOk(){try{return sessionStorage.getItem(sessKey())==='1'}catch(e){return false}}
function sessSet(){try{sessionStorage.setItem(sessKey(),'1')}catch(e){}}
function overlay(){
  var ov=document.getElementById('twoFactorRoot');
  if(!ov){
    ov=document.createElement('div');ov.id='twoFactorRoot';
    ov.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#050814;'
      +'color:#f3ead2;overflow:auto;padding:20px 16px;box-sizing:border-box;'
      +'font-family:"Hind Siliguri","Noto Sans Bengali",system-ui,sans-serif';
    document.body.appendChild(ov);
  }
  return ov;
}
function hide(){var ov=document.getElementById('twoFactorRoot');if(ov)ov.style.display='none';gateShown=false;}
function btn(label,id,primary){
  return '<button type="button" id="'+id+'" style="display:block;width:100%;margin:10px 0;padding:13px;'
    +'border-radius:12px;border:1px solid '+(primary?'#d4af37':'#556')+';cursor:pointer;font-size:16px;'
    +'background:'+(primary?'#d4af37':'transparent')+';color:'+(primary?'#14100a':'#f3ead2')+'">'+esc(label)+'</button>';
}
function otpBox(){
  return '<div id="tfOtpBox" style="display:none">'
    +'<label style="display:block;margin:12px 0 6px">মেইলে পাঠানো ৬ সংখ্যার OTP</label>'
    +'<input id="tfOtp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" '
    +'style="width:100%;box-sizing:border-box;padding:13px;border-radius:12px;border:1px solid #556;'
    +'background:#0b1020;color:#f3ead2;font-size:20px;letter-spacing:4px;text-align:center">'
    +btn('✅ OTP যাচাই করুন','tfVerify',true)+'</div>';
}
function showOtp(){var b=document.getElementById('tfOtpBox');
  if(b){b.style.display='block';var i=document.getElementById('tfOtp');if(i)i.focus();}}
function sendFlow(purpose,status,onVerified){
  var t0=Date.now(),done=false;
  status('⏳ OTP পাঠানো হচ্ছে… 0s',false);
  var tick=setInterval(function(){
    if(done){clearInterval(tick);return}
    var sec=Math.round((Date.now()-t0)/1000);
    var el=document.querySelector('#twoFactorRoot [data-tf-status]');
    if(el)el.textContent='⏳ OTP পাঠানো হচ্ছে… '+sec+'s';
    if(sec>=15){done=true;clearInterval(tick);
      status('OTP পাঠাতে 15s-এর বেশি লাগছে — server সাড়া দিচ্ছে না। Internet দেখে আবার চাপুন।',true);}
  },1000);
  call('send',{purpose:purpose}).then(function(j){
    if(done)return;done=true;clearInterval(tick);
    if(j.notRequired){onVerified(j);return}
    status('✅ OTP মেইলে পাঠানো হয়েছে ('+Math.round((Date.now()-t0)/1000)+'s) — ১০ মিনিটের মধ্যে বসান।',false);
    showOtp();
    var v=document.getElementById('tfVerify');
    if(v)v.onclick=function(){
      var otp=((document.getElementById('tfOtp')||{}).value||'').trim();
      if(!/^\d{6}$/.test(otp)){status('৬ সংখ্যার OTP বসান।',true);showOtp();return}
      v.disabled=true;v.textContent='যাচাই হচ্ছে…';
      call('verify',{otp:otp}).then(onVerified,function(e){status(e.message,true);showOtp();});
    };
  },function(e){if(done)return;done=true;clearInterval(tick);
    status(e.message+' ('+Math.round((Date.now()-t0)/1000)+'s)',true);});
}
function drawGate(msg,isErr){
  gateShown=true;
  var ov=overlay();ov.style.display='block';
  ov.innerHTML='<div style="max-width:520px;margin:24px auto">'
    +'<h2 style="margin:0 0 8px">🔐 দুই ধাপ যাচাই (2FA)</h2>'
    +'<p>আপনার অ্যাকাউন্টে 2FA চালু আছে। Login সম্পূর্ণ করতে মেইলে পাঠানো OTP বসান।</p>'
    +btn('📧 মেইলে OTP পাঠান','tfSend',true)+otpBox()
    +(msg?'<p data-tf-status="1" style="color:'+(isErr?'#f87171':'#4ade80')+'">'+esc(msg)+'</p>':'')
    +btn('লগআউট','tfOut',false)
    +'<p><small>OTP আপনার নিজের মেইলে যাবে, ১০ মিনিটের মধ্যে একবারই ব্যবহার করা যাবে।</small></p></div>';
  function status(m,e){drawGate(m,e)}
  document.getElementById('tfSend').onclick=function(){
    sendFlow('login',status,function(){sessSet();hide();});
  };
  document.getElementById('tfOut').onclick=function(){
    var els=document.querySelectorAll('button,a,[role="button"]');
    for(var i=0;i<els.length;i++){var t=(els[i].textContent||'').trim();
      if(t==='লগআউট'||t==='Logout'||t==='Log out'){hide();els[i].click();return}}
    try{Object.keys(localStorage).forEach(function(k){
      if(k.indexOf('firebase')>=0)localStorage.removeItem(k)});}catch(e){}
    try{indexedDB.deleteDatabase('firebaseLocalStorageDb');}catch(e){}
    setTimeout(function(){location.reload()},600);
  };
}
function checkGate(){
  if(!loggedIn()||gateShown)return;
  /* z260 audit: Data OFF থাকলে 2FA status call-ও নয় (server read বাঁচে);
     Data ON হলে পরের tick-এই check হবে। */
  if(window.QuotaOptionsGuard&&window.QuotaOptionsGuard.off())return;
  /* z252: status call ব্যর্থ হলে প্রতি 2s-এ অনন্ত retry নয় —
     backoff 2s -> 4s -> 8s -> 16s -> সর্বোচ্চ 30s, সফল হলে reset।
     (আগে server/quota সমস্যায় প্রতি user ঘণ্টায় ~1800 status call
     যেত, প্রতিটায় server-side Firestore read।) */
  if(Date.now()<gateNextTry)return;
  var email=String(cloud().email).toLowerCase();
  if(checkedFor===email||sessOk())return;
  checkedFor=email;
  call('status').then(function(j){
    gateFails=0;gateNextTry=0;
    if(j.enabled&&!sessOk())drawGate('',false);
  },function(){
    checkedFor='';
    gateFails++;
    gateNextTry=Date.now()+Math.min(30000,2000*Math.pow(2,gateFails-1));
  });
}
setInterval(checkGate,2000);
function drawPanel(msg,isErr,st){
  var ov=overlay();ov.style.display='block';
  var on=st&&st.enabled, own=st&&st.ownEnabled;
  ov.innerHTML='<div style="max-width:520px;margin:24px auto">'
    +'<h2 style="margin:0 0 8px">🔐 দুই ধাপ যাচাই (2FA) 🆕</h2>'
    +'<p>'+(st?('এখন 2FA <b>'+(on?'চালু':'বন্ধ')+'</b> আছে।'
      +(st.adminOverride&&st.adminOverride!=='none'?' (Admin setting অনুযায়ী)':''))
      :'আনা হচ্ছে…')+'</p>'
    +'<p>চালু থাকলে প্রতিবার login-এর পর আপনার মেইলে OTP যাবে — OTP ছাড়া সাইট খুলবে না। '
    +'চালু/বন্ধ দুটোতেই OTP দিয়ে নিশ্চিত করতে হবে।</p>'
    +(st&&!own?btn('✅ 2FA চালু করুন (OTP লাগবে)','tfEnable',true):'')
    +(st&&own?btn('⛔ 2FA বন্ধ করুন (OTP লাগবে)','tfDisable',false):'')
    +otpBox()
    +(msg?'<p data-tf-status="1" style="color:'+(isErr?'#f87171':'#4ade80')+'">'+esc(msg)+'</p>':'')
    +(isAdmin()
      ?'<hr style="border-color:#445;margin:20px 0"><h3>Admin: per-user 2FA control</h3>'
       +'<input id="tfAdminEmail" type="email" placeholder="user email" '
       +'style="width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid #556;'
       +'background:#0b1020;color:#f3ead2;font-size:16px">'
       +btn('Force ON','tfForceOn',false)+btn('Force OFF','tfForceOff',false)
       +btn('Admin setting সরান (user-এর নিজের setting)','tfForceNone',false)
       +btn('Reset (2FA বন্ধ + OTP বাতিল)','tfReset',false)
      :'')
    +btn('✕ বন্ধ করুন','tfClose',false)+'</div>';
  function status(m,e){drawPanel(m,e,st)}
  function refresh(m){call('status').then(function(j){drawPanel(m||'',false,j)},
    function(e){drawPanel(e.message,true,st)});}
  var en=document.getElementById('tfEnable');
  if(en)en.onclick=function(){sendFlow('enable',status,function(){sessSet();refresh('✅ 2FA চালু হয়েছে।');});};
  var dis=document.getElementById('tfDisable');
  if(dis)dis.onclick=function(){sendFlow('disable',status,function(){refresh('2FA বন্ধ করা হয়েছে।');});};
  if(isAdmin()){
    [['tfForceOn','force-on'],['tfForceOff','force-off'],['tfForceNone','none'],['tfReset','reset']]
    .forEach(function(pair){
      var b=document.getElementById(pair[0]);
      if(b)b.onclick=function(){
        var email=((document.getElementById('tfAdminEmail')||{}).value||'').trim();
        if(!email){status('User email বসান।',true);return}
        b.disabled=true;b.textContent='হচ্ছে…';
        call('admin-set',{email:email,mode:pair[1]}).then(function(j){
          status('✅ '+j.email+' — 2FA এখন '+(j.enabled?'চালু':'বন্ধ')+
            ' (admin: '+j.adminOverride+')',false);
        },function(e){status(e.message,true);});
      };
    });
  }
  document.getElementById('tfClose').onclick=hide;
}
function openPanel(){
  drawPanel('',false,null);
  call('status').then(function(j){drawPanel('',false,j)},
    function(e){drawPanel(e.message,true,null);});
}
function register(){
  if(!window.ITQA_MODULES||!window.ITQA_MODULES.register)return false;
  window.ITQA_MODULES.register({
    id:'two-factor',title:'দুই ধাপ যাচাই (2FA) 🆕',icon:'🔐',category:'Access',
    adminOnly:false,
    aliases:'2fa two factor authentication otp login security settings সেটিংস দুই ধাপ যাচাই ওটিপি নিরাপত্তা',
    desc:'Settings থেকে 2FA চালু করলে login-এর পর মেইল OTP লাগবে',
    guide:{bn:'দুই ধাপ যাচাই (2FA): Module search-এ "2FA" বা "সেটিংস" লিখে এই option খুলুন। "2FA চালু করুন" চাপলে আপনার মেইলে OTP যাবে, OTP বসালে 2FA চালু হবে। এরপর প্রতিবার login-এর পর মেইল OTP বসাতে হবে, OTP ছাড়া সাইট খুলবে না। বন্ধ করতেও একইভাবে OTP লাগবে। OTP ১০ মিনিটের মধ্যে একবারই ব্যবহার করা যাবে।',
           en:'Two-factor authentication (2FA): search "2FA" or "settings" in module search and open this option. Tap enable, enter the OTP sent to your mail, and 2FA turns on. After that, every login needs a mail OTP before the site opens. Turning it off also needs an OTP. Each OTP works once within 10 minutes.'},
    open:openPanel
  });
  window.ITQA_MODULES.register({
    id:'two-factor-admin',title:'2FA per-user control (Admin) 🆕',icon:'🛡️',category:'Access',
    adminOnly:true,
    aliases:'2fa admin control force user otp two factor',
    desc:'Admin per-user 2FA force on/off/reset',
    guide:{bn:'Admin 2FA control: 2FA panel-এর নিচে user email বসিয়ে Force ON (user বন্ধ করলেও চালু থাকবে), Force OFF, admin setting সরানো, বা Reset (2FA বন্ধ + চলতি OTP বাতিল) করা যায়।',
           en:'Admin 2FA control: in the 2FA panel, enter a user email to force 2FA on/off, clear the admin setting, or reset it.'},
    open:openPanel
  });
  return true;
}
if(!register()){var t=setInterval(function(){if(register())clearInterval(t)},1000);
  setTimeout(function(){clearInterval(t)},30000);}
window.TwoFactor={open:openPanel,check:checkGate};
})();
