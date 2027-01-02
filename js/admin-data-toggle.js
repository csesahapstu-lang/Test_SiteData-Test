/* Admin data-load toggle (test z239: cloud+device persist, logout/login-এও থাকে) — Admin চাইলে প্রশ্নের data load বন্ধ
   রেখে অন্য feature test করতে পারবেন (bandwidth/quota বাঁচে)।
   Device-local, admin-only, normal user-এর ওপর কোনো প্রভাব নেই।
   OFF থাকলে: chunk gate API + question loader বন্ধ; app code, login,
   Admin Panel, user data, circulars ইত্যাদি স্বাভাবিকভাবে চলবে।
   একই batch-এ Admin Panel System option-এর desktop layout ঠিক করা। */
(function(){
'use strict';
if(window.__adminDataToggle)return; window.__adminDataToggle=true;
var KEY='turingAdminDataLoadOff';
function off(){try{return localStorage.getItem(KEY)==='1'}catch(e){return false}}
function setOff(v){try{v?localStorage.setItem(KEY,'1'):localStorage.removeItem(KEY)}catch(e){}}
function isAdmin(){
  var C=window.ITQA_CLOUD,adm=(window.ITQA_ADMINS||[]).map(function(x){return String(x).toLowerCase()});
  return !!(C&&C.ready&&C.email&&adm.indexOf(String(C.email).toLowerCase())>=0);
}
/* login-এর আগেই admin কিনা জানা যায় না; শেষ admin login মনে রাখা হয়
   যাতে data load শুরুর আগেই block কাজ করে। Normal user login হলে
   flag থাকলেও block হবে না (isAdmin check প্রতিবার)। */
function knownAdmin(){
  if(isAdmin()){try{localStorage.setItem(KEY+'Admin','1')}catch(e){}return true}
  var C=window.ITQA_CLOUD;
  if(C&&C.ready&&C.email)return false; /* login করা non-admin */
  try{return localStorage.getItem(KEY+'Admin')==='1'}catch(e){return false}
}
function blocking(){return off()&&knownAdmin()}

/* ---- persist: cloud (admin account) + device-local ----
   Logout-এ localStorage মুছে গেলেও cloud থেকে restore হবে।
   Restore শেষ না হওয়া পর্যন্ত admin-এর প্রশ্নের fetch আটকে থাকবে,
   যাতে fresh login-এও OFF থাকলে data load শুরুই না হয়। */
var prefResolved=false,prefWaiters=[],restoreStarted=false;
function resolvePref(){if(prefResolved)return;prefResolved=true;
  prefWaiters.splice(0).forEach(function(f){f()});badge()}
function waitPref(){
  if(prefResolved)return Promise.resolve();
  return new Promise(function(res){
    prefWaiters.push(res);
    setTimeout(resolvePref,6000); /* সর্বোচ্চ ৬s আটকাবে, তারপর স্বাভাবিক */
  });
}
function pendingHold(){return !prefResolved&&knownAdmin()}
function cloudRef(){
  var C=window.ITQA_CLOUD;
  if(!(C&&C.ready&&C.uid&&C.fdb&&C.M&&C.M.fs))return null;
  try{return C.M.fs.doc(C.fdb,'users',C.uid,'data','adminPrefs')}catch(e){return null}
}
function saveCloud(v){
  var C=window.ITQA_CLOUD,ref=cloudRef();
  if(!ref)return Promise.resolve(false);
  try{
    return Promise.race([
      C.M.fs.setDoc(ref,{dataLoadOff:!!v,updatedAt:Date.now()},{merge:true}).then(function(){return true}),
      new Promise(function(res){setTimeout(function(){res(false)},3500)})
    ]).catch(function(){return false});
  }catch(e){return Promise.resolve(false)}
}
function applyAndReload(v){
  setOff(v);
  try{localStorage.setItem(KEY+'Admin','1')}catch(e){}
  saveCloud(v).then(function(){location.reload()});
}
function restorePref(){
  if(restoreStarted||prefResolved)return;
  if(!isAdmin())return;
  var C=window.ITQA_CLOUD,ref=cloudRef();
  if(!ref)return; /* cloud তৈরি হলে আবার চেষ্টা হবে */
  restoreStarted=true;
  try{
    C.M.fs.getDoc(ref).then(function(snap){
      var d=(snap&&snap.exists&&snap.exists())?(snap.data()||{}):null;
      if(d&&typeof d.dataLoadOff==='boolean'){
        if(d.dataLoadOff!==off()){
          setOff(d.dataLoadOff);
          try{localStorage.setItem(KEY+'Admin','1')}catch(e){}
          resolvePref();
          var g='adtRestored_'+String(C.uid)+'_'+(d.dataLoadOff?'off':'on');
          var done=false;try{done=sessionStorage.getItem(g)==='1';sessionStorage.setItem(g,'1')}catch(e){}
          if(!done){location.reload();return}
        }
      }else{
        saveCloud(off()); /* প্রথমবার: device-এর বর্তমান অবস্থা cloud-এ তোলা */
      }
      resolvePref();
    }).catch(function(){resolvePref()});
  }catch(e){resolvePref()}
}
var restoreTick=setInterval(function(){restorePref();if(prefResolved)clearInterval(restoreTick)},250);
setTimeout(function(){if(!knownAdmin())resolvePref()},8000);

/* ---- 1) chunk gate / question-data fetch বন্ধ ---- */
var origFetch=window.fetch;
if(origFetch){
  function emptyResp(){return new Response(
    JSON.stringify({ok:true,items:[],questions:[],data:[],empty:true,adminDataOff:true}),
    {status:200,headers:{'Content-Type':'application/json'}})}
  window.fetch=function(input,init){
    try{
      var url0=String((input&&input.url)||input||'');
      if(pendingHold()&&(/\/api\/chunk(\?|$)/.test(url0)||/contentV2/.test(url0)||/functions\/v1\/gate/.test(url0))){
        var self=this,args=arguments;
        return waitPref().then(function(){
          return blocking()?emptyResp():origFetch.apply(self,args);
        });
      }
      if(blocking()){
        var url=String((input&&input.url)||input||'');
        if(/\/api\/chunk(\?|$)/.test(url)||/contentV2/.test(url)||/functions\/v1\/gate/.test(url)){
          return Promise.resolve(new Response(
            JSON.stringify({ok:true,items:[],questions:[],data:[],empty:true,adminDataOff:true}),
            {status:200,headers:{'Content-Type':'application/json'}}));
        }
      }
    }catch(e){}
    return origFetch.apply(this,arguments);
  };
}
/* ---- 2) question data loader বন্ধ (payload পরে set করলেও wrap হবে) ---- */
['ITQA_DATA_LOADER'].forEach(function(name){
  var real=null;
  try{
    Object.defineProperty(window,name,{
      configurable:true,enumerable:true,
      get:function(){
        if(!real)return real;
        return function(){
          if(blocking())return Promise.resolve(null);
          if(pendingHold()){
            var self=this,args=arguments;
            return waitPref().then(function(){
              return blocking()?null:real.apply(self,args);
            });
          }
          return real.apply(this,arguments);
        };
      },
      set:function(v){real=v}
    });
  }catch(e){}
});


/* ---- পুরনো logo কখনো দেখা যাবে না (loading-সহ সব জায়গায়) ---- */
function killOldLogo(root){
  try{
    (root||document).querySelectorAll('canvas.turing-anim').forEach(function(c){
      if(!c.classList.contains('sb-adt-off'))c.classList.add('sb-adt-off');
      if(c.dataset.newlogo)return;c.dataset.newlogo=1;
      var i=document.createElement('img');
      i.src=(c.closest&&c.closest('#tsp')||c.id==='agLogo')?'connect-logo-animated.svg?v=2026.12.25z270':'logo.svg?v=2026.12.24z233';
      i.alt='Turing IT Job Solution';i.className=c.className;i.id=c.id;
      if(!(c.closest&&c.closest('#tsp'))&&c.id!=='agLogo'){if(!i.classList.contains('sb-logo44'))i.classList.add('sb-logo44')}
      if(c.parentNode)c.replaceWith(i);
    });
    (root||document).querySelectorAll('img').forEach(function(im){
      var src=im.getAttribute('src')||'';
      if(/logo-anim|golden|brain/i.test(src))im.src='logo.svg?v=2026.12.24z233';
    });
  }catch(e){}
}
killOldLogo(document);
try{new MutationObserver(function(){killOldLogo(document)}).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}

/* ---- UI: Admin Panel section + OFF থাকলে ছোট badge ---- */
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function draw(){
  var ov=document.getElementById('adminDataRoot');
  if(!ov){
    ov=document.createElement('div');ov.id='adminDataRoot';if(!ov.classList.contains('sb-adt-off'))ov.classList.add('sb-adt-off');
    
    document.body.appendChild(ov);
  }
  var isOff=off();
  if(ov.classList.contains('sb-adt-off'))ov.classList.remove('sb-adt-off');
  ov.innerHTML='<div class="sb-adt-1">'
    +'<h2 class="sb-adt-2">📦 প্রশ্নের Data load '+(isOff?'🔴 OFF':'🟢 ON')+'</h2>'
    +'<p class="sb-adt-3">OFF থাকলে এই device-এ প্রশ্নের data (Written/MCQ/Non-IT/Viva) '
    +'load হবে না — bandwidth আর quota বাঁচবে, অন্য সব feature test করা যাবে। '
    +'শুধু আপনার (admin) জন্য; normal user-দের কিছুই বদলাবে না। Logout/login করলেও এই অবস্থা সেভ থাকবে।</p>'
    +'<p class="sb-adt-3">বদলালে page reload হবে। Data দরকার হলে আবার ON করে দিন।</p>'
    +'<button type="button" id="adtToggle" class="'+(isOff?'sb-adt-tgl-off':'sb-adt-tgl-on')+'">'
    +(isOff?'🟢 Data load ON করুন':'🔴 Data load OFF করুন')+'</button>'
    +'<button type="button" id="adtClose" class="sb-adt-4">✕ বন্ধ করুন</button>'
    +'</div>';
  ov.querySelector('#adtToggle').onclick=function(){this.disabled=true;this.textContent='সেভ হচ্ছে…';applyAndReload(!off())};
  ov.querySelector('#adtClose').onclick=function(){if(!ov.classList.contains('sb-adt-off'))ov.classList.add('sb-adt-off')};
}
function badge(){
  var b=document.getElementById('adminDataBadge');
  var show=off()&&isAdmin();
  if(!show){if(b&&!b.classList.contains('sb-adt-off'))b.classList.add('sb-adt-off');return}
  if(!b){
    b=document.createElement('button');b.id='adminDataBadge';b.type='button';
    b.textContent='🔴 Data OFF — ON করুন';
    
    b.onclick=function(){b.disabled=true;b.textContent='সেভ হচ্ছে…';applyAndReload(false)};
    document.body.appendChild(b);
  }
  if(b.classList.contains('sb-adt-off'))b.classList.remove('sb-adt-off');
}

/* ---- Admin Panel System option: desktop layout (text ভাঙবে না) ---- */
function fixSystemLayout(){
  if(window.innerWidth<900||!isAdmin())return;
  var inputs=document.querySelectorAll('input[type="search"],input[type="text"],input:not([type])');
  for(var i=0;i<inputs.length;i++){
    var inp=inputs[i];
    if(!inp.getClientRects||!inp.getClientRects().length)continue;
    var node=inp,host=null;
    for(var d=0;d<8&&node;d++){node=node.parentElement;if(!node)break;
      var txt=node.textContent||'';
      if(txt.indexOf('Admin Panel')>=0&&txt.indexOf('System')>=0&&txt.indexOf('Content')>=0){host=node;break}}
    if(!host)continue;
    /* option button-গুলোর parent-কে responsive grid করা */
    var btns=host.querySelectorAll('button,[role="button"]');
    var parents={};
    btns.forEach(function(b){
      var t=(b.textContent||'').trim();
      if(!t||/^(System|Content|User|Access|আর্থিক|যোগাযোগ|🎮 Game|⭐|🕘)/.test(t)&&/\d+$/.test(t))return;
      if(b.closest&&b.closest('#mrResults'))return;
      var p=b.parentElement;if(!p||p===host)return;
      parents[p]=parents[p]||[];parents[p].push(b);
      if(!b.classList.contains('sb-adt-sysbtn'))b.classList.add('sb-adt-sysbtn');
    });
    Object.keys(parents).forEach(function(k){});
    for(var p in parents){
      if(parents[p].length>=4){
        var el=parents[p][0].parentElement;
        if(!el.classList.contains('sb-adt-sysgrid'))el.classList.add('sb-adt-sysgrid');
      }
    }
    break;
  }
}
setInterval(function(){badge();fixSystemLayout()},1500);

function register(){
  if(!window.ITQA_MODULES||!window.ITQA_MODULES.register)return false;
  window.ITQA_MODULES.register({
    id:'admin-data-load-toggle',title:'প্রশ্নের Data load ON/OFF 🆕',icon:'📦',category:'System',
    adminOnly:true,
    aliases:'data load off on toggle bandwidth quota প্রশ্ন ডেটা লোড বন্ধ চালু টেস্ট',
    desc:'OFF রাখলে প্রশ্নের data load হবে না; logout/login করলেও সেভ থাকে, অন্য feature test-এ bandwidth বাঁচবে',
    guide:{bn:'প্রশ্নের Data load ON/OFF: Admin Panel › System থেকে OFF করলে এই device-এ Written/MCQ/Non-IT/Viva প্রশ্নের data load বন্ধ থাকবে, অন্য সব feature চলবে। Data-র কাজের সময় আবার ON করুন। শুধু admin-এর এই device-এর জন্য, normal user-দের ওপর প্রভাব নেই।',
           en:'Question data load ON/OFF: turn OFF in Admin Panel > System to stop question data loading on this device while testing other features. Turn ON again when data work is needed. Admin device only.'},
    open:function(){draw()}
  });
  return true;
}
if(!register()){var t=setInterval(function(){if(register())clearInterval(t)},1000);
  setTimeout(function(){clearInterval(t)},30000);}
window.AdminDataToggle={off:off,open:draw,blocking:blocking,pendingHold:pendingHold,waitPref:waitPref}; /* z417 export for supabase loader DataOFF */
})();
