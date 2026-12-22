/* Central Module Registry + Auto Admin Controls (z187, test) — Admin Panel preview design:
   বড় forgiving search, ⭐প্রিয়/🕘সম্প্রতি, "কোথায় কী আছে" map, breadcrumb card,
   ধাপে ধাপে steps। Real panel-এর সব option আগের মতোই; শুধু সাজানো/search ভালো।
   (z184) — SUBRATA-এর standing rule:
   নতুন যত module open হয়েছে/হবে, সব Admin Panel-এর সকল জায়গায় থাকবে,
   বারবার add করা লাগবে না।
   ভবিষ্যৎ module-এর জন্য শুধু এক লাইন:
     ITQA_MODULES.register({id,title,icon,category,aliases:'bn en …',
       adminOnly:false, go:'sidebar-data-go' অথবা open:function(){}, guide:{bn,en}});
   তাহলেই সে পাবে: Admin Panel search (bn+en alias), category chip (countসহ),
   voice/module search catalog, আর guide থাকলে Guide entry (adminOnly হলে
   user Guide-এ নয় — শুধু Admin Panel-এ)।
   নতুন feature তৈরি হওয়ার সাথে সাথেই তার সব user control Admin
   Panel-এ AUTOMATIC তৈরি হবে — controls:[...] declare করলেই generic
   renderer per-user panel বানায় (view/number increase-only/toggle/
   reset/locked, items+group table)। controls না দিলেও default আসে:
   চালু/বন্ধ, progress reset, state — users/{uid}/data/moduleControls।
   Generic category নেই; প্রত্যেক module নিজের নামের category-তে।
   Admin Guide entry: Admin Panel search-এ "auto control"। */
(function(){
'use strict';
if(window.ITQA_MODULES)return;
var entries=[],byId={};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function cloud(){var c=window.ITQA_CLOUD;return(c&&c.ready&&c.M&&c.M.fs&&c.fdb)?c:null}
function bn(n){return String(n).replace(/\d/g,function(d){return'০১২৩৪৫৬৭৮৯'[+d]})}
function isAdmin(){
 var C=window.ITQA_CLOUD,adm=(window.ITQA_ADMINS||[]).map(function(x){return String(x).toLowerCase()});
 return !!(C&&C.ready&&C.email&&adm.indexOf(String(C.email).toLowerCase())>=0);
}
var ALLOWED_CATS=['প্রিয়','সম্প্রতি','User','Access','আর্থিক','Content','যোগাযোগ','System','🎮 Game','🎤 Voice','🗺️ Roadmap','🛠️ Admin'];
function register(e){
 if(!e||!e.id||byId[e.id])return;
 e.icon=e.icon||'🛠️';
 /* শুধু আসল admin category — user module-এর নামে category হবে না (z187) */
 if(ALLOWED_CATS.indexOf(e.category)<0)e.category='System';
 e.aliases=(e.title+' '+(e.aliases||'')).toLowerCase();
 entries.push(e);byId[e.id]=e;
 if(e.guide&&!e.adminOnly&&typeof window.addGuideFeature==='function'){
  try{window.addGuideFeature({id:e.id+'-guide',bn:e.guide.bn,en:e.guide.en})}catch(x){}
 }
 renderAdmin();
}
function openEntry(e){
 if(typeof e.open==='function'){e.open();return}
 if(e.api&&window[e.api]&&window[e.api].open){window[e.api].open();return}
 if(e.go){
  var b=document.querySelector('#glossyNav [data-go="'+e.go+'"],#appRail [data-go="'+e.go+'"]');
  if(b){b.click();return}
 }
 /* dead tap নয়: কিছু না খুললে user control panel খুলবে */
 openControls(e.id);
}
/* ---- সাম্প্রতিক module গুলো (audit করে বসানো) ---- */
register({id:'game-section',title:'Game Section',icon:'🎮',category:'🎮 Game',go:'game',api:'GameSection',
 aliases:'game গেম খেলা scenario journey startup cyber academy insider campaign energy life এনার্জি লাইফ',
 desc:'মোট ৫টা game — Scenario Journey, Startup, Cyber, Academy, Insider'});
register({id:'voice-alias-admin',title:'Voice search শেখা alias',icon:'🎤',category:'🎤 Voice',adminOnly:true,
 aliases:'voice alias approve train learned ভয়েস শেখা অ্যালিয়াস অনুমোদন ট্রেন fuzzy',
 desc:'শেখা alias approve/reject ও manual train (শুধু admin)',
 open:function(){if(window.VoiceSearch&&window.VoiceSearch.openAdminAlias)window.VoiceSearch.openAdminAlias()}});
register({id:'voice-search',title:'ভয়েস সার্চ',icon:'🎤',category:'🎤 Voice',go:'voicesearch',api:'VoiceSearch',
 aliases:'voice search ভয়েস সার্চ concept মুখে বলা খোঁজা',desc:'concept বললেই feature সাজেশন'});
register({id:'roadmap',title:'রোডম্যাপ',icon:'🗺️',category:'🗺️ Roadmap',go:'roadmap',api:'PreparationRoadmap',
 aliases:'roadmap রোডম্যাপ পথ কোথা থেকে শুরু preparation',desc:'সিলেবাস থেকে Viva পর্যন্ত ধাপে ধাপে পথ'});
register({id:'admin-auto-controls-guide',title:'নতুন feature-এর auto Admin control',icon:'🛠️',
 category:'🛠️ Admin',adminOnly:true,
 aliases:'admin guide auto control new feature module registry নতুন ফিচার কন্ট্রোল অটো গাইড',
 desc:'নতুন feature যোগ হলেই user control Admin Panel-এ automatic — কীভাবে declare করতে হয়',
 open:function(){openAdminGuide()}});

/* auto-discovery বাদ (z187): sidebar user module Admin Panel category হবে না।
   নতুন feature শুধু declare করলেই admin control পাবে। */

/* ================= Generic per-user Admin controls =================
   controls declare করলেই এই renderer user picker + সব control বানায়।
   Storage: users/{uid}/data/<storageDoc|moduleControls>, path dotted,
   items হলে path-এ {item}; একই group = এক table-এ column। */
var ctl={entry:null,uid:'',name:'',state:null,users:[]};
function controlsOf(e){
 var c=(typeof e.controls==='function')?e.controls():(e.controls||null);
 if(c&&c.length)return c;
 return [
  {type:'view',label:'State',path:'values.'+e.id},
  {type:'toggle',label:'চালু/বন্ধ',path:'disabled.'+e.id},
  {type:'reset',label:'Progress reset',path:'progress.'+e.id}];
}
function storageDoc(e){return e.storageDoc||'moduleControls'}
function getPath(obj,path){
 var parts=String(path||'').split('.'),cur=obj;
 for(var i=0;i<parts.length;i++){if(cur==null)return undefined;cur=cur[parts[i]]}
 return cur;
}
function cloneTop(state,path){
 var top=String(path).split('.')[0],v=state?state[top]:undefined;
 return {top:top,value:(v&&typeof v==='object')?JSON.parse(JSON.stringify(v)):v};
}
function setIn(obj,path,val){
 var parts=String(path).split('.'),cur=obj;
 for(var i=0;i<parts.length-1;i++){
  if(!cur[parts[i]]||typeof cur[parts[i]]!=='object')cur[parts[i]]={};
  cur=cur[parts[i]];}
 if(val===undefined)delete cur[parts[parts.length-1]];
 else cur[parts[parts.length-1]]=val;
}
function btn(label,attr,disabled){
 return '<button '+attr+(disabled?' disabled':'')
 +' style="padding:8px 13px;border-radius:9px;font:inherit;font-weight:700;'
 +(disabled?'opacity:.45;cursor:not-allowed':'cursor:pointer')+'">'+label+'</button>';
}
function itemPath(c,item){return String(c.path||'').replace('{item}',item?item.key:'')}
function cellHtml(c,item){
 var st=ctl.state||{},path=itemPath(c,item),v=getPath(st,path);
 if(c.type==='view'||c.type==='locked-view'){
  var txt=(typeof c.format==='function')?c.format(v,st,item)
   :(v==null?'—':(typeof v==='object'?JSON.stringify(v):String(v)));
  return esc(txt)+(c.type==='locked-view'?' '+btn('🔒','disabled',true):'');
 }
 if(c.type==='locked')return btn(esc(c.label||'🔒'),'disabled',true);
 if(c.type==='toggle'){
  var off=c.invert?!!v:!v;
  return (off?'<span style="color:#ff8fa3">🔒 বন্ধ</span> ':'')
   +btn(off?'▶ চালু করুন':'⏸ বন্ধ করুন','data-mrc="toggle" data-path="'+esc(path)
   +'" data-invert="'+(c.invert?1:0)+'"');
 }
 if(c.type==='reset'){
  var extra=(c.clearExtra&&item&&c.clearExtra[item.key])?c.clearExtra[item.key].join(','):'';
  return btn('↻ '+(item?'Reset':esc(c.label||'Reset')),
   'data-mrc="reset" data-path="'+esc(path)+'" data-extra="'+esc(extra)
   +'" data-label="'+esc(item?item.label:(c.label||'Progress'))+'"');
 }
 if(c.type==='number'){
  var cur=+v||0,max=(c.max==null?null:+c.max);
  var h='<b>'+bn(cur)+(max!=null?' / '+bn(max):'')+'</b> ';
  (c.steps||[5,10]).forEach(function(s){
   h+=btn('+'+bn(s),'data-mrc="num" data-path="'+esc(path)+'" data-amt="'+s
    +'" data-max="'+(max==null?'':max)+'" data-inc="'+(c.increaseOnly?1:0)+'"')+' ';});
  if(c.full&&max!=null)h+=btn('পুরো '+bn(max),'data-mrc="numfull" data-path="'
   +esc(path)+'" data-max="'+max+'" data-inc="'+(c.increaseOnly?1:0)+'"')+' ';
  if(c.increaseOnly)h+=btn('কমানো 🔒','disabled',true);
  return h;
 }
 return '';
}
function controlsHtml(e){
 var list=controlsOf(e),html='',done={};
 list.forEach(function(c,idx){
  if(done[idx])return;
  if(c.group&&c.items){
   var cols=list.filter(function(x){return x.group===c.group&&x.items});
   cols.forEach(function(x){done[list.indexOf(x)]=1});
   html+='<div style="overflow:auto;margin:10px 0"><table style="border-collapse:collapse;'
    +'width:100%;font-size:13.5px"><tr><th style="text-align:left;padding:6px">'
    +esc(c.groupLabel||'Item')+'</th>'
    +cols.map(function(x){return '<th style="padding:6px;text-align:left">'
      +esc(x.label||x.type)+'</th>'}).join('')+'</tr>'
    +c.items.map(function(item){
      return '<tr style="border-top:1px solid rgba(150,150,180,.3)">'
       +'<td style="padding:6px"><b>'+esc(item.label)+'</b></td>'
       +cols.map(function(x){return '<td style="padding:6px">'+cellHtml(x,item)+'</td>'}).join('')
       +'</tr>';}).join('')+'</table></div>';
   return;
  }
  done[idx]=1;
  if(c.items){
   html+='<p style="margin:10px 0 4px"><b>'+esc(c.label||c.type)+'</b></p>'
    +c.items.map(function(item){
      return '<div style="padding:5px 0">'+esc(item.label)+': '+cellHtml(c,item)+'</div>'}).join('');
  }else{
   html+='<p style="margin:10px 0">'+((c.type==='number'||c.type==='view')
     ?'<b>'+esc(c.label||'')+':</b> ':'')+cellHtml(c,null)
     +(c.note?' <span style="opacity:.8;font-size:13px">'+esc(c.note)+'</span>':'')+'</p>';
  }
 });
 return html;
}
function overlay(id){
 var ov=document.getElementById(id);
 if(!ov){
  ov=document.createElement('div');ov.id=id;
  ov.style.cssText='position:fixed;inset:0;z-index:2147482700;background:var(--bg,#0a1230);'
  +'color:var(--fg,#f3ead2);overflow:auto;padding:16px;box-sizing:border-box;'
  +'font-family:"Hind Siliguri","Noto Sans Bengali",system-ui,sans-serif';
  document.body.appendChild(ov);
 }
 ov.style.display='block';return ov;
}
function drawControls(msg){
 var e=ctl.entry;if(!e)return;
 var ov=overlay('mrcRoot');
 var html='<h3 style="margin:0 0 6px">'+esc(e.icon)+' '+esc(e.title)
 +' — User Control (Admin Panel)</h3>'
 +(e.adminGuide?'<p style="opacity:.85;font-size:13.5px;line-height:1.6">'
   +esc(e.adminGuide)+'</p>':'')
 +(msg?'<p><b>'+esc(msg)+'</b></p>':'')
 +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">'
 +'<input id="mrcQ" placeholder="Username বা UID লিখে খুঁজুন" '
 +'style="flex:1;min-width:180px;padding:10px;border-radius:10px;font:inherit">'
 +btn('🔎 User খুঁজুন','id="mrcSearch"')+btn('👥 User তালিকা','id="mrcList"')
 +'</div><div id="mrcUsers"></div>';
 if(ctl.uid){
  html+='<div style="border:1px solid rgba(232,196,118,.55);border-radius:14px;'
  +'padding:13px;margin:12px 0"><h4 style="margin:0 0 4px">👤 '
  +esc(ctl.name||'User')+'</h4><div style="opacity:.75;font-size:12.5px;'
  +'word-break:break-all">UID: '+esc(ctl.uid)+'</div>'+controlsHtml(e)+'</div>';
 }
 html+='<p><button id="mrcClose" style="padding:9px 16px;border-radius:10px;'
 +'font:inherit">✕ বন্ধ করুন</button></p>';
 ov.innerHTML=html;
 ov.querySelector('#mrcClose').onclick=function(){ov.style.display='none'};
 ov.querySelector('#mrcList').onclick=function(){loadUsers('')};
 ov.querySelector('#mrcSearch').onclick=function(){
  loadUsers(ov.querySelector('#mrcQ').value.trim())};
 ov.querySelectorAll('[data-mrc]').forEach(function(b){
  b.onclick=function(){applyControl(b)}});
}
function loadUsers(q){
 var C=cloud(),box=document.getElementById('mrcUsers');
 if(!C){if(box)box.innerHTML='<p>Cloud সংযোগ নেই।</p>';return}
 if(box)box.innerHTML='<p>আনা হচ্ছে…</p>';
 if(q&&q.length>=20&&q.indexOf(' ')<0){selectUser(q,'');return}
 var fs=C.M.fs;
 fs.getDocs(fs.collection(C.fdb,'users')).then(function(snap){
  ctl.users=[];
  snap.forEach(function(d){
   var x=d.data()||{},name=x.username||x.displayName||x.name||'';
   if(q&&name.toLowerCase().indexOf(q.toLowerCase())<0&&d.id.indexOf(q)<0)return;
   ctl.users.push({uid:d.id,name:name});
  });
  ctl.users=ctl.users.slice(0,60);
  if(!box)return;
  box.innerHTML=ctl.users.length?ctl.users.map(function(u,i){
   return '<div style="padding:8px 0;border-bottom:1px solid rgba(150,150,180,.25)">'
   +'<b>'+esc(u.name||'(নাম নেই)')+'</b> <span style="opacity:.65;font-size:12px">'
   +esc(u.uid.slice(0,10))+'…</span> '+btn('🎛️ Control খুলুন','data-mrc-user="'+i+'"')
   +'</div>';}).join('')
   :'<p>কোনো user পাওয়া গেল না। UID সরাসরি বসিয়েও খুঁজতে পারেন।</p>';
  box.querySelectorAll('[data-mrc-user]').forEach(function(b){
   b.onclick=function(){
    var u=ctl.users[+b.getAttribute('data-mrc-user')];selectUser(u.uid,u.name)}});
 }).catch(function(err){
  if(box)box.innerHTML='<p>User তালিকা আনা যায়নি: '+esc((err&&err.code)||'error')
  +'<br>UID সরাসরি বসিয়ে খুঁজুন — সেটা কাজ করবে।</p>';
 });
}
function selectUser(uid,name){
 ctl.uid=uid;ctl.name=name||'';ctl.state=null;drawControls('আনা হচ্ছে…');
 var C=cloud();if(!C){drawControls('Cloud সংযোগ নেই।');return}
 var fs=C.M.fs;
 fs.getDoc(fs.doc(C.fdb,'users',uid,'data',storageDoc(ctl.entry))).then(function(snap){
  ctl.state=(snap&&snap.exists&&snap.exists())?(snap.data()||{}):{};
  drawControls('');
 }).catch(function(err){drawControls('আনা যায়নি: '+((err&&err.code)||'error'))});
}
function writePatch(patch,msg){
 var C=cloud();if(!C||!ctl.uid)return;
 patch.updatedAt=Date.now();
 var fs=C.M.fs;
 fs.setDoc(fs.doc(C.fdb,'users',ctl.uid,'data',storageDoc(ctl.entry)),
  patch,{merge:true}).then(function(){
  if(window.ITQA_ADMIN_LOG)
   window.ITQA_ADMIN_LOG('module-control:'+ctl.entry.id,ctl.uid+' '+msg);
  selectUser(ctl.uid,ctl.name);
 }).catch(function(err){drawControls('হয়নি: '+((err&&err.code)||'error'))});
}
function applyControl(b){
 var kind=b.getAttribute('data-mrc'),path=b.getAttribute('data-path'),st=ctl.state||{};
 var top=cloneTop(st,path),holder={};holder[top.top]=top.value;
 var dotted=String(path).indexOf('.')>=0;
 if(kind==='toggle'){
  var cur=getPath(st,path),invert=b.getAttribute('data-invert')==='1';
  var next=invert?!cur:(cur===false?true:false);
  if(dotted)setIn(holder,path,next);else holder[top.top]=next;
  writePatch(holder,'toggle '+path+'='+next);
 }else if(kind==='reset'){
  if(!window.confirm(b.getAttribute('data-label')+' reset করবেন?'))return;
  var extra=(b.getAttribute('data-extra')||'').split(',').filter(Boolean);
  if(dotted){setIn(holder,path,undefined);
   extra.forEach(function(p){setIn(holder,p,undefined)})}
  else holder[top.top]={};
  writePatch(holder,'reset '+path);
 }else if(kind==='num'||kind==='numfull'){
  var curN=+getPath(st,path)||0,max=b.getAttribute('data-max');
  var nextN=(kind==='numfull')?+max:curN+(+b.getAttribute('data-amt')||0);
  if(max!=='')nextN=Math.min(+max,nextN);
  if(b.getAttribute('data-inc')==='1'&&nextN<=curN){
   drawControls('ইতিমধ্যে সর্বোচ্চ — বাড়ানো হয়নি, কমানোও হয়নি 🔒।');return}
  if(dotted)setIn(holder,path,nextN);else holder[top.top]=nextN;
  writePatch(holder,path+' '+curN+'->'+nextN);
 }
}
function openControls(id){
 var e=byId[id];if(!e||!isAdmin())return;
 ctl.entry=e;ctl.uid='';ctl.name='';ctl.state=null;drawControls('');
}
function openAdminGuide(){
 if(!isAdmin())return;
 var ov=overlay('mrcGuide');
 ov.innerHTML='<h3 style="margin:0 0 8px">🛠️ Admin Guide — নতুন feature-এর '
 +'auto user control</h3>'
 +'<p style="line-height:1.7;font-size:14px">নতুন feature/module তৈরি হওয়ার '
 +'<b>সাথে সাথেই</b> তার সব user control Admin Panel-এ automatic তৈরি হয়ে যাবে। '
 +'পরে আলাদা করে control panel বানাতে হবে না, ধর্ণা দিতে হবে না।</p>'
 +'<p style="line-height:1.7;font-size:14px">Feature-এর code-এ শুধু এক জায়গায় '
 +'declare করতে হয়: নাম, নিজের category (যেমন 🎮 Game — generic category নেই), '
 +'bn+en alias, Guide, আর <b>controls</b> তালিকা (state/progress দেখা, সংখ্যা '
 +'বাড়ানো, চালু/বন্ধ, reset, 🔒 locked)। তাহলেই Admin Panel search, category '
 +'chip, voice search, Guide আর per-user control panel — সব তৈরি।</p>'
 +'<p style="line-height:1.7;font-size:14px">controls declare না করলেও default '
 +'control আসে: user ধরে চালু/বন্ধ, progress reset, state দেখা। Game Control এই '
 +'generic system দিয়েই চলে — energy শুধু বাড়ানো, life 🔒।</p>'
 +'<p><button id="mrcGuideClose" style="padding:9px 16px;border-radius:10px;'
 +'font:inherit">✕ বন্ধ করুন</button></p>';
 ov.querySelector('#mrcGuideClose').onclick=function(){ov.style.display='none'};
}

/* ---- Admin Panel search + category chips ---- */
var selectedCat='';
function norm(t){return String(t||'').toLowerCase().replace(/[০-৯]/g,function(d){return '০১২৩৪৫৬৭৮৯'.indexOf(d)}).replace(/[^\u0980-\u09FFa-z0-9\s]/g,' ').replace(/\s+/g,' ').trim()}
function lev(a,b){if(Math.abs(a.length-b.length)>2)return 9;var dp=[],i,j;for(i=0;i<=b.length;i++)dp[i]=i;
 for(i=1;i<=a.length;i++){var prev=dp[0];dp[0]=i;for(j=1;j<=b.length;j++){var t=dp[j];
 dp[j]=Math.min(dp[j]+1,dp[j-1]+1,prev+(a[i-1]===b[j-1]?0:1));prev=t}}return dp[b.length]}
function match(e,q){
 q=norm(q);if(q.length<2)return false;
 var hay=norm(e.title+' '+e.category+' '+(e.desc||'')+' '+e.aliases);
 if(hay.indexOf(q)>=0)return true;
 var words=hay.split(' ');
 return q.split(' ').every(function(w){
  if(w.length<2)return true;
  return words.some(function(x){return x.indexOf(w)>=0||w.indexOf(x)>=0&&x.length>2||lev(w,x)<=(w.length>5?2:1)});
 });
}
var CAT_DESC={'User':'user তালিকা, profile ও account control','Access':'কে কী দেখতে/খুলতে পারবে, lock ও অনুমতি',
 'আর্থিক':'payment, package ও টাকা-পয়সার হিসাব','Content':'প্রশ্ন, pending, proofreading, delete/hide',
 'যোগাযোগ':'notice ও user-কে বার্তা পাঠানো','System':'site-এর system setting ও ভেতরের ব্যবস্থা',
 '🎮 Game':'৫টা game-এর user control — energy, life, progress','🎤 Voice':'ভয়েস সার্চ ও শেখা alias',
 '🗺️ Roadmap':'সিলেবাস থেকে Viva পর্যন্ত পড়ার পথ','🛠️ Admin':'Admin Panel-এর নিজের guide ও auto control',
 'প্রিয়':'আপনার ⭐ চিহ্নিত control','সম্প্রতি':'সদ্য খোলা control'};
function lsGet(k){try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(x){return[]}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v.slice(0,12)))}catch(x){}}
function favs(){return lsGet('mrFav')} function recents(){return lsGet('mrRecent')}
function pushRecent(id){var r=recents().filter(function(x){return x!==id});r.unshift(id);lsSet('mrRecent',r)}
function stepsOf(e){
 if(e.steps&&e.steps.length)return e.steps;
 return ['উপরে search-এ "'+e.title+'" লিখুন, অথবা '+e.category+' category-তে tap করুন।',
  '"'+e.title+'" card-এ tap করলে control খুলবে।',
  'User ধরে control করতে "🎛️ User control" চাপুন — user বেছে নিলেই সব option আসবে।'];
}
function cardHtml(e){
 var fav=favs().indexOf(e.id)>=0;
 return '<div style="width:100%;max-width:100%;box-sizing:border-box;padding:13px;margin:0 0 8px;'
 +'border-radius:14px;border:1px solid rgba(232,196,118,.55);background:rgba(232,196,118,.08)">'
 +'<div style="font-size:12px;opacity:.7;margin-bottom:4px">Admin Panel › '+esc(e.category)+' › '+esc(e.title)+'</div>'
 +'<b style="font-size:16px">'+esc(e.icon)+' '+esc(e.title)+'</b>'
 +(e.adminOnly?' <span style="opacity:.7;font-size:12px">(admin)</span>':'')
 +'<br><span style="opacity:.88;font-size:13.5px;line-height:1.55">এখানে কী করা যায়: '
 +esc(e.desc||e.category)+'</span>'
 +'<details style="margin-top:7px"><summary style="cursor:pointer;font-size:13.5px;font-weight:700">ধাপে ধাপে কীভাবে করবেন</summary>'
 +'<ol style="margin:7px 0 2px;padding-left:20px;font-size:13.5px;line-height:1.65">'
 +stepsOf(e).map(function(st){return '<li>'+esc(st)+'</li>'}).join('')+'</ol></details>'
 +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:9px">'
 +'<button data-mr-open="'+esc(e.id)+'" style="padding:8px 14px;border-radius:9px;font:inherit;font-weight:700;cursor:pointer">খুলুন</button>'
 +'<button data-mr-ctl="'+esc(e.id)+'" style="padding:8px 12px;border-radius:9px;font:inherit;font-weight:700;cursor:pointer">🎛️ User control</button>'
 +'<button data-mr-fav="'+esc(e.id)+'" style="padding:8px 12px;border-radius:9px;font:inherit;cursor:pointer">'
 +(fav?'⭐ প্রিয়তে আছে':'☆ প্রিয়তে রাখুন')+'</button></div></div>';
}
function visible(el){return el&&el.offsetParent!==null}
function findSearch(){
 var inputs=document.querySelectorAll('input[type="search"],input[type="text"],input:not([type])');
 for(var i=0;i<inputs.length;i++){
  var inp=inputs[i];if(!visible(inp)||inp.id==='mrcQ')continue;
  var node=inp;
  for(var d=0;d<7&&node;d++){node=node.parentElement;if(!node)break;
   var txt=node.textContent||'';
   if(txt.indexOf('Admin Panel')>=0&&(txt.indexOf('System')>=0||txt.indexOf('Content')>=0))
    return {inp:inp,host:node};}
 }
 return null;
}
function findChipRow(host){
 var btns=host.querySelectorAll('button,[role="button"]');
 for(var i=0;i<btns.length;i++){
  var t=(btns[i].textContent||'').trim();
  if(/System\s*\d+$/.test(t)||/Content\s*\d+$/.test(t))
   return {row:btns[i].parentElement,chip:btns[i]};
 }
 return null;
}
var lastSig='';
function renderAdmin(){
 if(!isAdmin())return;
 var found=findSearch();if(!found)return;
 var cr=findChipRow(found.host);if(!cr)return;
 /* বড় forgiving search (preview) — শুধু presentation */
 if(!found.inp.dataset.mrBig){found.inp.dataset.mrBig='1';
  found.inp.style.fontSize='16px';found.inp.style.padding='13px 14px';
  if(!found.inp.placeholder)found.inp.placeholder='কোন control খুঁজছেন? বাংলা/English যেকোনো নামে লিখুন';}
 /* category chips (count সহ) */
 var cats={};entries.forEach(function(e){cats[e.category]=(cats[e.category]||0)+1});
 /* পুরনো junk chip থাকলে সরিয়ে দাও */
 cr.row.querySelectorAll('button[id^="mrChip-"]').forEach(function(b){
  var keep=false;Object.keys(cats).forEach(function(c){
   if(b.id==='mrChip-'+c.replace(/[^\w]+/g,'-'))keep=true;});
  if(!keep)b.remove();
 });
 Object.keys(cats).forEach(function(cat){
  var id='mrChip-'+cat.replace(/[^\w]+/g,'-');
  var chip=document.getElementById(id);
  if(!chip){
   chip=document.createElement('button');chip.id=id;chip.type='button';
   chip.className=cr.chip.className;
   chip.onclick=function(ev){ev.preventDefault();ev.stopPropagation();
    selectedCat=(selectedCat===cat?'':cat);lastSig='';renderAdmin();
    var r=document.getElementById('mrMap');
    if(r)r.scrollIntoView({block:'start',behavior:'smooth'});};
   cr.row.appendChild(chip);
  }
  chip.textContent=cat+' '+cats[cat];
  chip.style.outline=(selectedCat===cat)?'2px solid #e8c476':'';
 });
 var q=found.inp.value;
 var hits=entries.filter(function(e){
  return (selectedCat&&e.category===selectedCat)||match(e,q);
 });
 /* real panel-এর নিজের category chip গুলো (map-এর জন্য) */
 var realCats=[];
 cr.row.querySelectorAll('button').forEach(function(b){
  if(b.id&&b.id.indexOf('mrChip-')===0)return;
  var t=(b.textContent||'').trim().replace(/\s+/g,' ');
  var ok=false;ALLOWED_CATS.forEach(function(c){if(t.indexOf(c)>=0)ok=true});
  if(t&&ok)realCats.push(t);
 });
 var sig=JSON.stringify([q,selectedCat,entries.map(function(e){return e.id}),
  favs(),recents(),realCats]);
 var box=document.getElementById('mrResults');
 if(!box){box=document.createElement('div');box.id='mrResults';
  box.style.cssText='width:100%;max-width:100%;box-sizing:border-box;margin:10px 0';}
 if(box.parentElement!==cr.row.parentElement)
  cr.row.parentElement.insertBefore(box,cr.row.nextSibling);
 if(sig!==lastSig){
  lastSig=sig;
  var favList=favs().map(function(id){return byId[id]}).filter(Boolean);
  var recList=recents().map(function(id){return byId[id]}).filter(Boolean);
  function mini(e){return '<button data-mr-open="'+esc(e.id)+'" style="padding:7px 12px;'
   +'border-radius:999px;font:inherit;font-size:13.5px;cursor:pointer">'
   +esc(e.icon)+' '+esc(e.title)+'</button>'}
  var mapHtml='<div id="mrMap" style="width:100%;max-width:100%;box-sizing:border-box;'
   +'padding:13px;margin:0 0 10px;border-radius:14px;'
   +'border:1px solid rgba(150,160,200,.4)">'
   +'<b style="font-size:16px">🗺️ কোথায় কী আছে</b>'
   +'<div style="opacity:.8;font-size:13px;margin:3px 0 10px">'
   +'কোন control কোথায় পাবেন — category-তে tap করলেই সেই অংশ খুলবে। '
   +'উপরে search-এ যেকোনো নামে লিখলেও পাবেন।</div>';
  if(favList.length)mapHtml+='<div style="margin-bottom:8px"><b>⭐ প্রিয়</b> '
   +'<span style="display:inline-flex;gap:6px;flex-wrap:wrap;vertical-align:middle">'
   +favList.map(mini).join('')+'</span></div>';
  if(recList.length)mapHtml+='<div style="margin-bottom:8px"><b>🕘 সম্প্রতি</b> '
   +'<span style="display:inline-flex;gap:6px;flex-wrap:wrap;vertical-align:middle">'
   +recList.map(mini).join('')+'</span></div>';
  mapHtml+='<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">';
  realCats.forEach(function(t,i){
   var name=t.replace(/\s*\d+$/,'');
   mapHtml+='<button data-mr-realcat="'+i+'" style="text-align:left;padding:11px;'
    +'border-radius:12px;font:inherit;cursor:pointer">'
    +'<b>'+esc(t)+'</b><br><span style="opacity:.8;font-size:12.5px;line-height:1.5">'
    +esc((CAT_DESC||{})[name]||(CAT_DESC||{})[t]||'এই অংশের সব control')+'</span>'
    +'<br><span style="opacity:.6;font-size:11.5px">Admin Panel › '+esc(name)+'</span></button>';
  });
  Object.keys(cats).forEach(function(cat){
   mapHtml+='<button data-mr-cat="'+esc(cat)+'" style="text-align:left;padding:11px;'
    +'border-radius:12px;font:inherit;cursor:pointer;'
    +(selectedCat===cat?'outline:2px solid #e8c476;':'')+'">'
    +'<b>'+esc(cat)+' '+cats[cat]+'</b><br><span style="opacity:.8;font-size:12.5px;line-height:1.5">'
    +esc((CAT_DESC||{})[cat]||'এই অংশের সব control')+'</span>'
    +'<br><span style="opacity:.6;font-size:11.5px">Admin Panel › '+esc(cat)+'</span></button>';
  });
  mapHtml+='</div></div>';
  var showList=(q.trim()||selectedCat)?hits:entries;
  box.innerHTML=mapHtml
   +(showList.length?('<div style="font-weight:700;margin:2px 0 8px">'
     +((q.trim()||selectedCat)?'খুঁজে পাওয়া control':'সব নতুন module-এর control')
     +' ('+bn(showList.length)+'টা)</div>'+showList.map(cardHtml).join(''))
    :'<div style="opacity:.85;font-size:13.5px">এই নামে নতুন module-এর control নেই — '
     +'উপরের category থেকে খুঁজুন, অথবা অন্য নামে লিখুন।</div>');
  box.querySelectorAll('[data-mr-open]').forEach(function(b){
   b.onclick=function(){var e=byId[b.getAttribute('data-mr-open')];
    if(e){pushRecent(e.id);lastSig='';openEntry(e)}};
  });
  box.querySelectorAll('[data-mr-ctl]').forEach(function(b){
   b.onclick=function(){pushRecent(b.getAttribute('data-mr-ctl'));
    openControls(b.getAttribute('data-mr-ctl'))};
  });
  box.querySelectorAll('[data-mr-fav]').forEach(function(b){
   b.onclick=function(){var id=b.getAttribute('data-mr-fav'),f=favs();
    f=(f.indexOf(id)>=0)?f.filter(function(x){return x!==id}):[id].concat(f);
    lsSet('mrFav',f);lastSig='';renderAdmin()};
  });
  box.querySelectorAll('[data-mr-cat]').forEach(function(b){
   b.onclick=function(){var cat=b.getAttribute('data-mr-cat');
    selectedCat=(selectedCat===cat?'':cat);lastSig='';renderAdmin()};
  });
  box.querySelectorAll('[data-mr-realcat]').forEach(function(b){
   b.onclick=function(){
    var btns=[];cr.row.querySelectorAll('button').forEach(function(x){
     if(x.id&&x.id.indexOf('mrChip-')===0)return;
     var tt=(x.textContent||'').trim(),ok2=false;
     ALLOWED_CATS.forEach(function(c){if(tt.indexOf(c)>=0)ok2=true});
     if(ok2)btns.push(x)});
    var t=btns[+b.getAttribute('data-mr-realcat')];if(t)t.click();
   };
  });
 }
 box.style.display='block';
 /* "কোনো option পাওয়া যায়নি" — registry hit থাকলে লুকানো */
 found.host.querySelectorAll('div,p,span').forEach(function(el){
  var t=(el.textContent||'').trim();
  if(t.indexOf('কোনো option পাওয়া যায়নি')===0&&t.length<160){
   if(hits.length){el.dataset.mrHidden='1';el.style.display='none';}
   else if(el.dataset.mrHidden){el.style.display='';delete el.dataset.mrHidden;}
  }
 });
}
document.addEventListener('input',function(ev){
 var f=findSearch();
 if(f&&ev.target===f.inp)setTimeout(renderAdmin,30);
},true);
setInterval(renderAdmin,1200);

window.ITQA_MODULES={register:register,
 list:function(){return entries.slice()},
 open:function(id){var e=byId[id];if(e)openEntry(e)},
 openControls:openControls,
 userEnabled:function(id,uid){
  var C=cloud();if(!C||!uid)return Promise.resolve(true);
  var fs=C.M.fs;
  return fs.getDoc(fs.doc(C.fdb,'users',uid,'data','moduleControls'))
   .then(function(snap){
    var d=(snap&&snap.exists&&snap.exists())?(snap.data()||{}):{};
    return !(d.disabled&&d.disabled[id]);
   }).catch(function(){return true});
 }};
})();
