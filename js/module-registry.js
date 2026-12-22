/* Central Module Registry (z183, test) — SUBRATA-এর standing rule:
   নতুন যত module open হয়েছে/হবে, সব Admin Panel-এর সকল জায়গায় থাকবে,
   বারবার add করা লাগবে না।
   ভবিষ্যৎ module-এর জন্য শুধু এক লাইন:
     ITQA_MODULES.register({id,title,icon,category,aliases:'bn en …',
       adminOnly:false, go:'sidebar-data-go' অথবা open:function(){}, guide:{bn,en}});
   তাহলেই সে পাবে: Admin Panel search (bn+en alias), category chip (countসহ),
   voice/module search catalog, আর guide থাকলে Guide entry (adminOnly হলে
   user Guide-এ নয় — শুধু Admin Panel-এ)।
   Register করতে ভুলে গেলেও sidebar-এ নতুন data-go এলে auto-discovery
   তাকে Module category-তে তুলে নেয়। */
(function(){
'use strict';
if(window.ITQA_MODULES)return;
var entries=[],byId={};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function isAdmin(){
 var C=window.ITQA_CLOUD,adm=(window.ITQA_ADMINS||[]).map(function(x){return String(x).toLowerCase()});
 return !!(C&&C.ready&&C.email&&adm.indexOf(String(C.email).toLowerCase())>=0);
}
function register(e){
 if(!e||!e.id||byId[e.id])return;
 e.category=e.category||'🧩 Module';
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
}
/* ---- সাম্প্রতিক module গুলো (audit করে বসানো) ---- */
register({id:'game-control',title:'Game Control',icon:'🎮',category:'🎮 Game',adminOnly:true,
 aliases:'game control energy life progress reset গেম কন্ট্রোল এনার্জি লাইফ প্রগ্রেস user game',
 desc:'প্রত্যেক user ধরে energy/life/progress, energy শুধু বাড়ানো, game চালু/বন্ধ, progress reset',
 open:function(){if(window.ITQA_ADMIN_GAME_CONTROL)window.ITQA_ADMIN_GAME_CONTROL.open()}});
register({id:'game-section',title:'Game Section',icon:'🎮',category:'🎮 Game',go:'game',api:'GameSection',
 aliases:'game গেম খেলা scenario journey startup cyber academy insider campaign energy life এনার্জি লাইফ',
 desc:'মোট ৫টা game — Scenario Journey, Startup, Cyber, Academy, Insider'});
register({id:'voice-alias-admin',title:'Voice search শেখা alias',icon:'🎤',category:'🎤 Voice',adminOnly:true,
 aliases:'voice alias approve train learned ভয়েস শেখা অ্যালিয়াস অনুমোদন ট্রেন fuzzy',
 desc:'শেখা alias approve/reject ও manual train (শুধু admin)',
 open:function(){if(window.VoiceSearch&&window.VoiceSearch.openAdminAlias)window.VoiceSearch.openAdminAlias()}});
register({id:'voice-search',title:'ভয়েস সার্চ',icon:'🎤',category:'🎤 Voice',go:'voicesearch',api:'VoiceSearch',
 aliases:'voice search ভয়েস সার্চ concept মুখে বলা খোঁজা',desc:'concept বললেই feature সাজেশন'});
register({id:'roadmap',title:'রোডম্যাপ',icon:'🗺️',category:'🧩 Module',go:'roadmap',api:'PreparationRoadmap',
 aliases:'roadmap রোডম্যাপ পথ কোথা থেকে শুরু preparation',desc:'সিলেবাস থেকে Viva পর্যন্ত ধাপে ধাপে পথ'});

/* ---- auto-discovery: sidebar-এ অচেনা নতুন data-go = নতুন module ---- */
var KNOWN_GO={home:1,syllabus:1,written:1,'written-py':1,'written-cm':1,mcq:1,wrong:1,flashcards:1,
 cloze:1,compare:1,plan:1,missions:1,daily:1,self:1,recent:1,circulars:1,nonit:1,viva:1,visual:1,
 help:1,account:1,blog:1,interactive:1,roadmap:1,game:1,voicesearch:1,admin:1,settings:1};
function discover(){
 document.querySelectorAll('#glossyNav [data-go],#appRail [data-go]').forEach(function(el){
  var go=el.getAttribute('data-go');
  if(!go||KNOWN_GO[go]||byId['auto-'+go])return;
  var label=(el.textContent||'').trim().replace(/\s+/g,' ').slice(0,50);
  if(!label)return;
  register({id:'auto-'+go,title:label,icon:'🧩',category:'🧩 Module',go:go,
   aliases:go+' '+label,desc:'sidebar module'});
 });
}

/* ---- Admin Panel search + category chips ---- */
var selectedCat='';
function match(e,q){
 q=String(q||'').trim().toLowerCase();if(q.length<2)return false;
 return e.aliases.indexOf(q)>=0||q.split(/\s+/).some(function(w){return w.length>1&&e.aliases.indexOf(w)>=0});
}
function visible(el){return el&&el.offsetParent!==null}
function findSearch(){
 var inputs=document.querySelectorAll('input[type="search"],input[type="text"],input:not([type])');
 for(var i=0;i<inputs.length;i++){
  var inp=inputs[i];if(!visible(inp)||inp.id==='agcQ')continue;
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
function renderAdmin(){
 if(!isAdmin())return;
 var found=findSearch();if(!found)return;
 var cr=findChipRow(found.host);if(!cr)return;
 /* category chips (count সহ) */
 var cats={};entries.forEach(function(e){cats[e.category]=(cats[e.category]||0)+1});
 Object.keys(cats).forEach(function(cat){
  var id='mrChip-'+cat.replace(/[^\w]+/g,'-');
  var chip=document.getElementById(id);
  if(!chip){
   chip=document.createElement('button');chip.id=id;chip.type='button';
   chip.className=cr.chip.className;
   chip.onclick=function(ev){ev.preventDefault();ev.stopPropagation();
    selectedCat=(selectedCat===cat?'':cat);renderAdmin();
    var r=document.getElementById('mrResults');
    if(r)r.scrollIntoView({block:'center',behavior:'smooth'});};
   cr.row.appendChild(chip);
  }
  chip.textContent=cat+' '+cats[cat];
  chip.style.outline=(selectedCat===cat)?'2px solid #e8c476':'';
 });
 /* results */
 var box=document.getElementById('mrResults');
 if(!box){
  box=document.createElement('div');box.id='mrResults';
  box.style.cssText='width:100%;max-width:100%;box-sizing:border-box;margin:10px 0';
 }
 if(box.parentElement!==cr.row.parentElement)
  cr.row.parentElement.insertBefore(box,cr.row.nextSibling);
 var q=found.inp.value;
 var hits=entries.filter(function(e){
  return (selectedCat&&e.category===selectedCat)||match(e,q);
 });
 box.innerHTML=hits.map(function(e){
  return '<button data-mr-open="'+esc(e.id)+'" style="display:block;width:100%;max-width:100%;'
  +'box-sizing:border-box;text-align:left;white-space:normal;padding:13px;margin:0 0 8px;'
  +'border-radius:14px;font:inherit;cursor:pointer;border:1px solid rgba(232,196,118,.55);'
  +'background:rgba(232,196,118,.08)"><b>'+esc(e.icon||'🧩')+' '+esc(e.title)+'</b>'
  +(e.adminOnly?' <span style="opacity:.7;font-size:12px">(admin)</span>':'')
  +'<br><span style="opacity:.85;font-size:13.5px">'+esc(e.desc||e.category)+'</span></button>';
 }).join('');
 box.style.display=hits.length?'block':'none';
 box.querySelectorAll('[data-mr-open]').forEach(function(b){
  b.onclick=function(){var e=byId[b.getAttribute('data-mr-open')];if(e)openEntry(e)};
 });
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
setInterval(function(){discover();renderAdmin()},1200);

window.ITQA_MODULES={register:register,
 list:function(){return entries.slice()},
 open:function(id){var e=byId[id];if(e)openEntry(e)}};
})();
