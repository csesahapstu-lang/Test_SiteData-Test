/* Admin device binding (test z229) — Admin Panel সর্বোচ্চ ২টা bound device-এ
   খুলবে। Device add/remove দুটোতেই মেইল OTP। Server-verified
   (omega /api/admin-device, text/plain body-token — delete-PIN pattern)।
   Admin-only: user Guide-এ নেই, Admin Panel search-এ "device binding"। */
(function(){
'use strict';
if(window.__adminDevice)return; window.__adminDevice=true;
var URL_='https://csesahapstu-lang-testsitedata-test-omega.vercel.app/api/admin-device';
var state={checked:false,trusted:false,count:0,max:2,devices:[],error:''};
var checking=false,suppressed=false,panelWasVisible=false,mode='add',removeSlot=0;
function esc(s){return String(s==null?'':s).replace(/[&<>\"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function isAdmin(){
  var C=window.ITQA_CLOUD,adm=(window.ITQA_ADMINS||[]).map(function(x){return String(x).toLowerCase()});
  return !!(C&&C.ready&&C.email&&adm.indexOf(String(C.email).toLowerCase())>=0);
}
function deviceId(){
  var k='turingAdminDeviceId',v='';
  try{v=localStorage.getItem(k)||''}catch(e){}
  if(!v||v.length<16){
    v='dev-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);
    try{localStorage.setItem(k,v)}catch(e){}
  }
  return v;
}
function deviceLabel(){
  var ua=navigator.userAgent||'';
  var m=ua.match(/\(([^;]+);([^)]*)\)/);
  return ((navigator.platform||'')+' '+(m?m[2].trim():'')).trim().slice(0,80)||'Device';
}
function call(action,extra){
  var C=window.ITQA_CLOUD;
  if(!C||!C.user||!C.user.getIdToken)return Promise.reject(new Error('login পাওয়া যায়নি — আবার login করুন।'));
  var tokP=Promise.race([C.user.getIdToken(),new Promise(function(_,rej){
    setTimeout(function(){rej(new Error('login token আনতে দেরি হচ্ছে (5s timeout) — internet দেখে আবার চাপুন।'))},5000);})]);
  return tokP.then(function(tok){
    var body={action:action,idToken:tok,deviceId:deviceId(),deviceLabel:deviceLabel()};
    if(extra)for(var k in extra)body[k]=extra[k];
    var ctl=('AbortController' in window)?new AbortController():null;
    var timer=ctl?setTimeout(function(){try{ctl.abort()}catch(e){}},7000):null;
    var opts={method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(body)};
    if(ctl)opts.signal=ctl.signal;
    return fetch(URL_,opts).catch(function(err){
      /* phone network-এ vercel request মাঝে মাঝে আটকে যায় (45s abort
         screenshot) — একবার fresh retry; OTP double যাবে না, server-এ
         ৬০s resend gap আছে। */
      return new Promise(function(res){setTimeout(res,800)}).then(function(){
        var ctl2=('AbortController' in window)?new AbortController():null;
        var t2=ctl2?setTimeout(function(){try{ctl2.abort()}catch(e){}},7000):null;
        var o2={method:'POST',headers:{'Content-Type':'text/plain'},body:opts.body};
        if(ctl2)o2.signal=ctl2.signal;
        return fetch(URL_,o2).then(function(r){if(t2)clearTimeout(t2);return r},
          function(e2){if(t2)clearTimeout(t2);throw e2});
      });
    }).then(function(r){
      if(timer)clearTimeout(timer);
      return r.text().then(function(t){
        var j=null;try{j=JSON.parse(t)}catch(e){}
        if(!r.ok)throw new Error((j&&j.error)||('server HTTP '+r.status));
        return j||{};
      });
    },function(err){
      if(timer)clearTimeout(timer);
      throw new Error('server-এ পৌঁছানো যায়নি ('+((err&&err.name)||'network')+') — আবার চেষ্টা করুন।');
    });
  });
}
function applyStatus(j){
  state.checked=true;state.error='';
  state.trusted=!!j.trusted;state.count=j.count||0;state.max=j.max||2;
  state.devices=j.devices||[];
}
var loggingOut=false;
function forceLogout(){
  if(loggingOut)return;loggingOut=true;
  draw('⛔ ২টা device ইতিমধ্যে bound। এই device bound নয় — শুধু ID/password দিয়ে Admin Panel খুলবে না। এই session logout হচ্ছে…',true,false);
  setTimeout(function(){
    var els=document.querySelectorAll('button,a,[role="button"]');
    for(var i=0;i<els.length;i++){
      var t=(els[i].textContent||'').trim();
      if(t==='লগআউট'||t==='Logout'||t==='Log out'){els[i].click();return}
    }
    try{Object.keys(localStorage).forEach(function(k){
      if(k.indexOf('firebase')>=0)localStorage.removeItem(k)});}catch(e){}
    try{indexedDB.deleteDatabase('firebaseLocalStorageDb');}catch(e){}
    setTimeout(function(){location.reload()},600);
  },2500);
}
function check(){
  if(checking||!isAdmin())return Promise.resolve();
  checking=true;
  return call('check').then(function(j){applyStatus(j);checking=false;
    if(!state.trusted&&state.count>=state.max){forceLogout();return}
    render();},
    function(e){checking=false;state.checked=true;state.error=e.message||String(e);render();});
}
/* Admin Panel খোলা আছে কিনা: module-registry-র findSearch-এর মতোই
   search input + ancestor-এ System/Content category লেখা */
function adminPanelVisible(){
  var inputs=document.querySelectorAll('input[type="search"],input[type="text"],input:not([type])');
  for(var i=0;i<inputs.length;i++){
    var inp=inputs[i];
    if(!inp.getClientRects||!inp.getClientRects().length)continue;
    var node=inp;
    for(var d=0;d<8&&node;d++){
      node=node.parentElement;if(!node)break;
      var txt=node.textContent||'';
      if(txt.length<4000&&txt.indexOf('System')>=0&&txt.indexOf('Content')>=0)return true;
    }
  }
  return false;
}
function overlay(){
  var ov=document.getElementById('adminDeviceRoot');
  if(!ov){
    ov=document.createElement('div');ov.id='adminDeviceRoot';
    ov.style.cssText='position:fixed;inset:0;z-index:2147483646;background:#050814;'
      +'color:#f3ead2;overflow:auto;padding:20px 16px;box-sizing:border-box;'
      +'font-family:"Hind Siliguri","Noto Sans Bengali",system-ui,sans-serif';
    document.body.appendChild(ov);
  }
  return ov;
}
function btn(label,id,primary){
  return '<button type="button" id="'+id+'" style="display:block;width:100%;margin:10px 0;padding:13px;'
    +'border-radius:12px;border:1px solid '+(primary?'#d4af37':'#556')+';cursor:pointer;font-size:16px;'
    +'background:'+(primary?'#d4af37':'transparent')+';color:'+(primary?'#14100a':'#f3ead2')+'">'+esc(label)+'</button>';
}
function devicesHtml(){
  var canRemove=state.trusted||state.count<state.max;
  if(!state.devices.length)return '<p>এখনো কোনো device bound নেই।</p>';
  return state.devices.map(function(d){
    var when=d.at?new Date(d.at).toLocaleString('bn-BD'):'';
    return '<div style="border:1px solid #445;border-radius:12px;padding:12px;margin:10px 0">'
      +'<b>Device '+d.slot+'</b>'+(d.current?' (এই device)':'')+'<br>'+esc(d.label)
      +(when?'<br><small>Bound: '+esc(when)+'</small>':'')
      +(canRemove?btn('🗑 এই binding remove করুন (OTP লাগবে)','adRemove'+d.slot,false):'')+'</div>';
  }).join('');
}
function draw(msg,isErr,showPanel){
  var ov=overlay();ov.style.display='block';
  var full=state.count>=state.max&&!state.trusted;
  ov.innerHTML='<div style="max-width:520px;margin:24px auto">'
    +'<h2 style="margin:0 0 8px">🔐 Admin device binding</h2>'
    +'<p>'+(state.trusted
      ?'এই device bound আছে ('+state.count+'/'+state.max+')।'
      :'এই device bound নেই। Admin Panel খুলতে মেইল OTP দিয়ে এই device যোগ করুন (সর্বোচ্চ '+state.max+'টা device)।')
    +'</p>'
    +(full?'<p style="color:#fbbf24">ইতিমধ্যে '+state.max+'টা device bound আছে — আগে নিচ থেকে একটা remove করুন (OTP লাগবে), তারপর এই device যোগ করুন।</p>':'')
    +devicesHtml()
    +(!state.trusted&&!full?btn('📧 মেইলে OTP পাঠান (device যোগ)','adSendAdd',true):'')
    +'<div id="adOtpBox" style="display:none">'
    +'<label style="display:block;margin:12px 0 6px">মেইলে পাঠানো ৬ সংখ্যার OTP</label>'
    +'<input id="adOtp" inputmode="numeric" autocomplete="one-time-code" maxlength="6" '
    +'style="width:100%;box-sizing:border-box;padding:13px;border-radius:12px;border:1px solid #556;'
    +'background:#0b1020;color:#f3ead2;font-size:20px;letter-spacing:4px;text-align:center">'
    +btn('✅ OTP যাচাই করুন','adVerify',true)+'</div>'
    +(msg?'<p data-ad-status="1" style="color:'+(isErr?'#f87171':'#4ade80')+'">'+esc(msg)+'</p>':'')
    +(state.error?'<p style="color:#f87171">'+esc(state.error)+'</p>'+btn('↻ আবার চেষ্টা','adRetry',false):'')
    +(showPanel||state.trusted?btn('✕ বন্ধ করুন','adClose',false)
      :btn('Admin Panel ছাড়া সাইট ব্যবহার করুন','adLater',false))
    +'<p><small>OTP প্রাইমারি মেইলে যাবে, ১০ মিনিটের মধ্যে একবারই ব্যবহার করা যাবে। '
    +'Device হারালে অন্য device থেকে OTP দিয়ে binding remove করে নতুন device যোগ করা যাবে।</small></p>'
    +'</div>';
  function status(m,e){draw(m,e,showPanel)}
  var sendAdd=document.getElementById('adSendAdd');
  if(sendAdd)sendAdd.onclick=function(){sendOtp('add',0,status)};
  state.devices.forEach(function(d){
    var b=document.getElementById('adRemove'+d.slot);
    if(b)b.onclick=function(){sendOtp('remove',d.slot,status)};
  });
  var verify=document.getElementById('adVerify');
  if(verify)verify.onclick=function(){
    var otp=(document.getElementById('adOtp')||{}).value||'';
    if(!/^\d{6}$/.test(otp.trim())){status('৬ সংখ্যার OTP বসান।',true);showOtp();return}
    verify.disabled=true;verify.textContent='যাচাই হচ্ছে…';
    call('verify',{otp:otp.trim()}).then(function(j){
      applyStatus(j);
      if(state.trusted){hide();render();}
      else status('✅ হয়ে গেছে। এখন '+(state.count)+'/'+state.max+'টা device bound।',false);
    },function(e){status(e.message,true);showOtp();});
  };
  var retry=document.getElementById('adRetry');
  if(retry)retry.onclick=function(){state.error='';check();};
  var close=document.getElementById('adClose');
  if(close)close.onclick=hide;
  var later=document.getElementById('adLater');
  if(later)later.onclick=function(){
    suppressed=true;hide();
    var home=document.querySelector('#glossyNav [data-go="home"],#appRail [data-go="home"]');
    if(home)home.click();
  };
}
function showOtp(){
  var box=document.getElementById('adOtpBox');
  if(box){box.style.display='block';var i=document.getElementById('adOtp');if(i)i.focus();}
}
function sendOtp(m,slot,status){
  mode=m;removeSlot=slot;
  var t0=Date.now(),done=false;
  status('⏳ OTP পাঠানো হচ্ছে… 0s',false);
  var tick=setInterval(function(){
    if(done){clearInterval(tick);return}
    var sec=Math.round((Date.now()-t0)/1000);
    var el=document.querySelector('#adminDeviceRoot [data-ad-status]');
    if(el)el.textContent='⏳ OTP পাঠানো হচ্ছে… '+sec+'s';
    if(sec>=15){done=true;clearInterval(tick);
      status('OTP পাঠাতে 15s-এর বেশি লাগছে — server সাড়া দিচ্ছে না। Internet দেখে আবার চাপুন।',true);}
  },1000);
  call('send',{mode:m,slot:slot}).then(function(j){
    if(done)return;done=true;clearInterval(tick);
    if(j.already){applyStatus(j);hide();render();return}
    status('✅ OTP মেইলে পাঠানো হয়েছে ('+Math.round((Date.now()-t0)/1000)+'s) — ১০ মিনিটের মধ্যে বসান।',false);showOtp();
  },function(e){if(done)return;done=true;clearInterval(tick);
    status(e.message+' ('+Math.round((Date.now()-t0)/1000)+'s)',true);});
}
function hide(){var ov=document.getElementById('adminDeviceRoot');if(ov)ov.style.display='none';}
function render(){
  if(!isAdmin()){hide();return}
  var vis=adminPanelVisible();
  if(vis&&!panelWasVisible)suppressed=false;
  panelWasVisible=vis;
  if(!state.checked){if(vis)check();return}
  if(vis&&!state.trusted&&!suppressed){
    var ov=document.getElementById('adminDeviceRoot');
    if(!ov||ov.style.display==='none'||!ov.innerHTML)draw('',false,false);
  }
  else if(state.trusted)hide();
}
try{new MutationObserver(function(){render()}).observe(document.documentElement,{childList:true,subtree:true});}catch(e){}
setInterval(render,1500);
setInterval(function(){if(isAdmin()&&!loggingOut)check()},20000);
/* Admin Panel-এ section: search/category/Guide (admin-only, user Guide-এ নয়) */
function register(){
  if(!window.ITQA_MODULES||!window.ITQA_MODULES.register)return false;
  window.ITQA_MODULES.register({
    id:'admin-device-binding',title:'Admin device binding 🆕',icon:'🔐',category:'Access',
    adminOnly:true,
    aliases:'device binding otp admin security ডিভাইস বাইন্ডিং ওটিপি নিরাপত্তা লক',
    desc:'Admin Panel সর্বোচ্চ ২টা bound device-এ খুলবে; device যোগ/remove-এ মেইল OTP',
    guide:{bn:'Admin device binding: Admin Panel সর্বোচ্চ ২টা bound device-এ খুলবে। নতুন device যোগ করতে ও binding remove করতে — দুটোতেই প্রাইমারি মেইলে OTP যাবে, ১০ মিনিটের মধ্যে বসাতে হবে। Device হারালে অন্য device থেকে OTP দিয়ে পুরনো binding remove করে নতুনটা যোগ করুন।',
           en:'Admin device binding: the Admin Panel opens only on up to 2 bound devices. Adding a device and removing a binding both need a mail OTP within 10 minutes.'},
    open:function(){
      suppressed=false;
      check().then(function(){draw('',false,true)});
      draw('আনা হচ্ছে…',false,true);
    }
  });
  return true;
}
if(!register()){var t=setInterval(function(){if(register())clearInterval(t)},1000);
  setTimeout(function(){clearInterval(t)},30000);}
window.AdminDevice={check:check,open:function(){draw('',false,true)}};
})();
