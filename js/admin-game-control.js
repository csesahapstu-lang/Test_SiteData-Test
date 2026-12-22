/* Admin Panel → 🎮 Game Control (z182, test): মোট ৫টা game। user-based সব game control।
   নিয়ম: admin energy শুধু বাড়াতে পারে, কমাতে পারে না 🔒।
   Life বাড়ানো/কমানো admin-এর পক্ষেও বন্ধ 🔒 (refill / daily exam pass)।
   এই তথ্য user Guide-এ নেই — শুধু Admin Panel-এ। */
(function(){
'use strict';
if(window.__ITQA_ADMIN_GAME)return;window.__ITQA_ADMIN_GAME=1;
var E=null;
function eng(){return window.ITQA_GAME_ENERGY||null}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function bn(n){return String(n).replace(/\d/g,function(d){return'০১২৩৪৫৬৭৮৯'[+d]})}
function isAdmin(){var e=eng();return e&&e.isAdmin()}
var selUid='',selName='',selState=null,users=[];

function cloud(){var e=eng();return e?e.cloud():null}
function gameNames(){var e=eng();return e?e.names:{}}
function gameIds(){var e=eng();return e?e.games:[]}

function open(){
 if(!isAdmin())return;
 var ov=document.getElementById('agcRoot');
 if(ov){ov.style.display='block';draw();return}
 ov=document.createElement('div');ov.id='agcRoot';
 ov.style.cssText='position:fixed;inset:0;z-index:2147482700;background:var(--bg,#0a1230);color:var(--fg,#f3ead2);overflow:auto;padding:16px;font-family:"Hind Siliguri","Noto Sans Bengali",system-ui,sans-serif';
 document.body.appendChild(ov);draw();
}
function btn(label,attr,disabled){
 return '<button '+attr+(disabled?' disabled':'')+' style="padding:8px 13px;border-radius:9px;font:inherit;font-weight:700;'
 +(disabled?'opacity:.45;cursor:not-allowed':'cursor:pointer')+'">'+label+'</button>';
}
function progressText(g){
 if(g==='journey'){
  var e=eng(),parts=(e&&e.journeyParts)||[],names=gameNames(),out=[];
  parts.forEach(function(part){var sv=selState&&selState.saves&&selState.saves[part];
   if(sv)out.push((names[part]||part)+': '+(sv.phase==='end'?'শেষ':'ধাপ '+((sv.step||0)+1)+' save'))});
  return out.length?out.join(' · '):'শুরু হয়নি';
 }
 if(!selState||!selState.saves||!selState.saves[g])return 'শুরু হয়নি';
 var s=selState.saves[g];
 if(s.phase==='end')return 'শেষ হয়েছে (পয়েন্ট '+(s.score||0)+')';
 return 'ধাপ '+((s.step||0)+1)+' পর্যন্ত save আছে';
}
function draw(msg){
 var ov=document.getElementById('agcRoot');if(!ov)return;
 var names=gameNames();
 var html='<h3 style="margin:0 0 6px">🎮 Game Control — Admin Panel</h3>'
 +'<p style="opacity:.85;font-size:13.5px;line-height:1.6">প্রত্যেক user ধরে game-এর সব control এখানে। '
 +'<b>Energy শুধু বাড়ানো যাবে, কমানো যাবে না 🔒। Life বাড়ানো/কমানো admin-এর পক্ষেও বন্ধ 🔒</b> — '
 +'life ফেরে সময়ে refill হয়ে অথবা daily exam pass করে। Exam pass-এর free life admin দিতে পারবেন না 🔒।</p>'
 +(msg?'<p><b>'+esc(msg)+'</b></p>':'')
 +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">'
 +'<input id="agcQ" placeholder="Username বা UID লিখে খুঁজুন" style="flex:1;min-width:180px;padding:10px;border-radius:10px;font:inherit">'
 +btn('🔎 User খুঁজুন','id="agcSearch"')+btn('👥 User তালিকা','id="agcList"')
 +'</div><div id="agcUsers"></div>';
 if(selUid){
  var st=selState||{};
  html+='<div style="border:1px solid rgba(232,196,118,.55);border-radius:14px;padding:13px;margin:12px 0">'
  +'<h4 style="margin:0 0 4px">👤 '+esc(selName||'User')+'</h4>'
  +'<div style="opacity:.75;font-size:12.5px;word-break:break-all">UID: '+esc(selUid)+'</div>'
  +'<p style="margin:10px 0 6px"><b>⚡ Energy: '+bn(st.energy||0)+' / ৫০</b> '
  +btn('⚡ +৫','data-agc-energy="5"')+' '+btn('⚡ +১০','data-agc-energy="10"')+' '
  +btn('⚡ +২৫','data-agc-energy="25"')+' '+btn('⚡ পুরো ৫০','data-agc-energy="50"')+' '
  +btn('⚡ কমানো 🔒','disabled',true)+'</p>'
  +'<div style="overflow:auto"><table style="border-collapse:collapse;width:100%;font-size:13.5px">'
  +'<tr><th style="text-align:left;padding:6px">Game</th><th style="padding:6px">❤️ Life</th>'
  +'<th style="text-align:left;padding:6px">Progress</th><th style="padding:6px">চালু/বন্ধ</th><th style="padding:6px">Reset</th></tr>'
  +gameIds().map(function(g){
    var life=st.lives&&st.lives[g]?st.lives[g].n:5;
    var dis=st.disabled&&st.disabled[g];
    return '<tr style="border-top:1px solid rgba(150,150,180,.3)">'
    +'<td style="padding:6px"><b>'+esc(names[g]||g)+'</b>'+(dis?' <span style="color:#ff8fa3">🔒 বন্ধ</span>':'')+'</td>'
    +'<td style="padding:6px;text-align:center">'+'❤️'.repeat(life)+' '+bn(life)+' '+btn('Life 🔒','disabled',true)+'</td>'
    +'<td style="padding:6px">'+esc(progressText(g))+'</td>'
    +'<td style="padding:6px;text-align:center">'+btn(dis?'▶ চালু করুন':'⏸ বন্ধ করুন','data-agc-toggle="'+g+'"')+'</td>'
    +'<td style="padding:6px;text-align:center">'+btn('↻ Progress reset','data-agc-reset="'+g+'"')+'</td></tr>';
   }).join('')
  +'</table></div>'
  +'<p style="margin-top:12px">'+btn('↻ সব game progress reset','id="agcResetAll"')+' '
  +btn('🎓 Exam free life 🔒','disabled',true)+'</p>'
  +'<p style="opacity:.8;font-size:13px">Reset করলে শুধু ওই game-এর save মুছবে; energy/life বদলাবে না। '
  +'Game বন্ধ করলে ওই user ওই game খুলতে পারবে না, চালু করলে আবার পারবে।</p></div>';
 }
 html+='<p><button id="agcClose" style="padding:9px 16px;border-radius:10px;font:inherit">✕ বন্ধ করুন</button></p>';
 ov.innerHTML=html;
 ov.querySelector('#agcClose').onclick=function(){ov.style.display='none'};
 ov.querySelector('#agcList').onclick=function(){loadUsers('')};
 ov.querySelector('#agcSearch').onclick=function(){loadUsers(ov.querySelector('#agcQ').value.trim())};
 ov.querySelectorAll('[data-agc-energy]').forEach(function(b){b.onclick=function(){grantEnergy(+b.getAttribute('data-agc-energy'))}});
 ov.querySelectorAll('[data-agc-toggle]').forEach(function(b){b.onclick=function(){toggleGame(b.getAttribute('data-agc-toggle'))}});
 ov.querySelectorAll('[data-agc-reset]').forEach(function(b){b.onclick=function(){resetGame(b.getAttribute('data-agc-reset'))}});
 var ra=ov.querySelector('#agcResetAll');if(ra)ra.onclick=function(){resetGame(null)};
}
function loadUsers(q){
 var C=cloud(),box=document.getElementById('agcUsers');
 if(!C){if(box)box.innerHTML='<p>Cloud সংযোগ নেই।</p>';return}
 if(box)box.innerHTML='<p>আনা হচ্ছে…</p>';
 var fs=C.M.fs;
 /* সরাসরি UID হলে সেই user-ই খুলবে */
 if(q&&q.length>=20&&q.indexOf(' ')<0){selectUser(q,'');return}
 fs.getDocs(fs.collection(C.fdb,'users')).then(function(snap){
  users=[];
  snap.forEach(function(d){
   var x=d.data()||{};
   var name=x.username||x.displayName||x.name||'';
   if(q&&name.toLowerCase().indexOf(q.toLowerCase())<0&&d.id.indexOf(q)<0)return;
   users.push({uid:d.id,name:name});
  });
  users=users.slice(0,60);
  if(!box)return;
  box.innerHTML=users.length?users.map(function(u,i){
   return '<div style="padding:8px 0;border-bottom:1px solid rgba(150,150,180,.25)">'
   +'<b>'+esc(u.name||'(নাম নেই)')+'</b> <span style="opacity:.65;font-size:12px">'+esc(u.uid.slice(0,10))+'…</span> '
   +btn('🎮 Control খুলুন','data-agc-user="'+i+'"')+'</div>';
  }).join(''):'<p>কোনো user পাওয়া গেল না। UID সরাসরি বসিয়েও খুঁজতে পারেন।</p>';
  box.querySelectorAll('[data-agc-user]').forEach(function(b){b.onclick=function(){
   var u=users[+b.getAttribute('data-agc-user')];selectUser(u.uid,u.name)}});
 }).catch(function(e){
  if(box)box.innerHTML='<p>User তালিকা আনা যায়নি: '+esc((e&&e.code)||'error')
  +'<br>UID সরাসরি বসিয়ে খুঁজুন — সেটা কাজ করবে।</p>';
 });
}
function selectUser(uid,name){
 selUid=uid;selName=name||'';selState=null;draw('আনা হচ্ছে…');
 var C=cloud();if(!C){draw('Cloud সংযোগ নেই।');return}
 var fs=C.M.fs;
 fs.getDoc(fs.doc(C.fdb,'users',uid,'data','gameState')).then(function(snap){
  selState=snap&&snap.exists&&snap.exists()?(snap.data()||{}):{energy:0,lives:{},saves:{},disabled:{}};
  draw('');
 }).catch(function(e){draw('আনা যায়নি: '+((e&&e.code)||'error'))});
}
function writeState(patch,msg){
 var C=cloud();if(!C||!selUid)return;
 patch.updatedAt=Date.now();
 var fs=C.M.fs;
 fs.setDoc(fs.doc(C.fdb,'users',selUid,'data','gameState'),patch,{merge:true})
 .then(function(){if(window.ITQA_ADMIN_LOG)window.ITQA_ADMIN_LOG('game-control',selUid+' '+msg);selectUser(selUid,selName)})
 .catch(function(e){draw('হয়নি: '+((e&&e.code)||'error'))});
}
function grantEnergy(amount){
 var cur=selState?(+selState.energy||0):0;
 var next=Math.min(50,cur+amount);
 if(next<=cur){draw('Energy ইতিমধ্যে সর্বোচ্চ ৫০ — বাড়ানো হয়নি, কমানোও হয়নি 🔒।');return}
 writeState({energy:next},'energy '+cur+'->'+next);
}
function toggleGame(g){
 var dis=Object.assign({},(selState&&selState.disabled)||{});
 if(dis[g])delete dis[g];else dis[g]=1;
 writeState({disabled:dis},(dis[g]?'disable ':'enable ')+g);
}
function resetGame(g){
 var names=gameNames();
 var label=g?(names[g]||g):'সব game';
 if(!window.confirm(label+'-এর progress reset করবেন? Energy/life বদলাবে না।'))return;
 var saves=Object.assign({},(selState&&selState.saves)||{});
 if(g==='journey'){var e=eng();((e&&e.journeyParts)||[]).forEach(function(part){delete saves[part]});delete saves.journey}
 else if(g)delete saves[g];else saves={};
 writeState({saves:saves},'reset '+(g||'all'));
}
window.ITQA_ADMIN_GAME_CONTROL={open:open};

/* Admin Panel-এর ভেতরে আলাদা section বসানো: admin panel খুললেই
   তার ভেতরে 🎮 Game Control card আসবে (Game Section-এ আর নয়)। */
function inject(){
 if(!isAdmin())return;
 var heads=document.querySelectorAll('h1,h2,h3,[class*="admin"],[id*="admin"],[id*="Admin"]');
 for(var i=0;i<heads.length;i++){
  var el=heads[i],t=(el.textContent||'');
  if(t.indexOf('Admin Panel')<0&&t.indexOf('অ্যাডমিন প্যানেল')<0&&t.indexOf('Admin')!==0)continue;
  if(document.querySelector('#agcCard'))return;
  /* z181 fix: header flex row-র ভেতরে বসালে card সরু column হয়ে যায়।
     তাই header row পেরিয়ে panel-এর পুরো প্রস্থের flow-তে, row-র ঠিক পরে বসানো হয়। */
  var row=el,vw=document.documentElement.clientWidth||window.innerWidth||360,guard=0;
  while(row.parentElement&&row!==document.body&&(row.offsetWidth||0)<vw*0.9&&guard<10){
   row=row.parentElement;guard++;
  }
  var host=row.parentElement;
  if(!host||row===document.body)continue;
  var card=document.createElement('div');card.id='agcCard';
  card.style.cssText='display:block;clear:both;flex:none;grid-column:1/-1;width:100%;max-width:100%;box-sizing:border-box;'
  +'border:1px solid rgba(232,196,118,.55);border-radius:14px;padding:13px;margin:12px 0;text-align:left';
  card.innerHTML='<h3 style="margin:0 0 6px;font-size:18px;line-height:1.35">🎮 Game Control</h3>'
  +'<p style="opacity:.85;font-size:13.5px;line-height:1.6;margin:0 0 10px">প্রত্যেক user ধরে সব game-এর control: '
  +'energy/life/progress দেখা, energy শুধু বাড়ানো (কমানো 🔒), life 🔒, game চালু/বন্ধ, progress reset।</p>'
  +'<button id="agcOpen" style="display:inline-block;width:auto;max-width:100%;box-sizing:border-box;white-space:normal;'
  +'padding:10px 16px;border-radius:10px;font:inherit;font-size:15px;font-weight:700;cursor:pointer">🎮 Game Control খুলুন</button>';
  host.insertBefore(card,row.nextSibling);
  card.querySelector('#agcOpen').onclick=open;
  return;
 }
}

/* z182: Admin Panel search/category registration — Game Control যেন
   Admin Panel-এর নিজের option হিসেবে খোঁজা যায় (Game/energy/life/গেম…)।
   Payload-এর admin search DOM-এ result + 🎮 Game chip বসানো হয়। */
var AGC_ALIASES=['game','game control','energy','life','control','progress','reset','গেম','এনার্জি','লাইফ','কন্ট্রোল','প্রগ্রেস'];
var agcForce=false;
function agcMatch(q){
 q=String(q||'').trim().toLowerCase();if(q.length<2)return false;
 return AGC_ALIASES.some(function(a){return a.indexOf(q)>=0||q.indexOf(a)>=0});
}
function agcVisible(el){return el&&el.offsetParent!==null}
function agcFindSearch(){
 var inputs=document.querySelectorAll('input[type="search"],input[type="text"],input:not([type])');
 for(var i=0;i<inputs.length;i++){
  var inp=inputs[i];if(!agcVisible(inp)||inp.id==='agcQ')continue;
  var node=inp,txt='';
  for(var d=0;d<7&&node;d++){node=node.parentElement;if(node)txt=node.textContent||'';
   if(txt.indexOf('Admin Panel')>=0&&(txt.indexOf('System')>=0||txt.indexOf('Content')>=0))return inp;}
 }
 return null;
}
function agcFindChipRow(inp){
 var node=inp;
 for(var d=0;d<7&&node;d++){
  node=node.parentElement;if(!node)break;
  var btns=node.querySelectorAll('button,[role="button"]');
  for(var i=0;i<btns.length;i++){
   var t=(btns[i].textContent||'').trim();
   if(/^(⚙️?\s*)?System\s*\d+$/.test(t)||/^(📝\s*)?Content\s*\d+$/.test(t))
    return {row:btns[i].parentElement,chip:btns[i],host:node};
  }
 }
 return null;
}
function agcEnsureResult(anchor){
 var r=document.getElementById('agcSearchResult');
 if(!r){
  r=document.createElement('div');r.id='agcSearchResult';
  r.style.cssText='display:none;width:100%;max-width:100%;box-sizing:border-box;margin:10px 0';
  r.innerHTML='<button id="agcSearchOpen" style="display:block;width:100%;max-width:100%;box-sizing:border-box;'
  +'text-align:left;white-space:normal;padding:13px;border-radius:14px;font:inherit;cursor:pointer;'
  +'border:1px solid rgba(232,196,118,.55);background:rgba(232,196,118,.08)">'
  +'<b>🎮 Game Control</b><br><span style="opacity:.85;font-size:13.5px">প্রত্যেক user ধরে energy/life/progress, '
  +'energy শুধু বাড়ানো, game চালু/বন্ধ, progress reset</span></button>';
  r.querySelector('#agcSearchOpen').onclick=open;
 }
 if(anchor&&r.parentElement!==anchor.parentElement)
  anchor.parentElement.insertBefore(r,anchor.nextSibling);
 return r;
}
function agcRegister(){
 if(!isAdmin())return;
 var inp=agcFindSearch();if(!inp)return;
 var found=agcFindChipRow(inp);if(!found)return;
 if(!document.getElementById('agcChip')){
  var chip=document.createElement('button');
  chip.id='agcChip';chip.type='button';chip.className=found.chip.className;
  chip.textContent='🎮 Game 1';
  chip.onclick=function(ev){ev.preventDefault();ev.stopPropagation();agcForce=true;agcRegister();
   var r=document.getElementById('agcSearchResult');
   if(r)r.scrollIntoView({block:'center',behavior:'smooth'});};
  found.row.appendChild(chip);
 }
 var result=agcEnsureResult(found.row);
 var show=agcForce||agcMatch(inp.value);
 result.style.display=show?'block':'none';
 /* "কোনো option পাওয়া যায়নি" বার্তা Game মিললে লুকানো, নাহলে ফেরত */
 var all=found.host.querySelectorAll('div,p,span');
 for(var i=0;i<all.length;i++){
  var t=(all[i].textContent||'').trim();
  if(t.indexOf('কোনো option পাওয়া যায়নি')===0&&t.length<160){
   if(show){all[i].dataset.agcHidden='1';all[i].style.display='none';}
   else if(all[i].dataset.agcHidden){all[i].style.display='';delete all[i].dataset.agcHidden;}
  }
 }
}
document.addEventListener('input',function(ev){
 var inp=agcFindSearch();
 if(inp&&ev.target===inp){agcForce=false;setTimeout(agcRegister,30);}
},true);
setInterval(agcRegister,900);

setInterval(inject,2500);
})();
