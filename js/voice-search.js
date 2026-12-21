/* Voice conceptual search (z144, test): mic চেপে concept বললেই
   matching topic/feature সাজেশন। আগে free alias/fuzzy, দুর্বল হলে
   Groq semantic fallback (omega /api/viva mode:'vsearch')।
   Login-এর পর s.js থেকে load হয় — signed-out-এ feature নাম নেই। */
(function(){
'use strict';
if(window.__ITQA_VSEARCH)return;window.__ITQA_VSEARCH=1;
var GKEY='itqa_vsearch_guide_seen_v1';
var OMEGA='https://csesahapstu-lang-testsitedata-test-omega.vercel.app/api/viva';
function esc(s){return String(s).replace(/[&<>\"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function bn(n){return String(n).replace(/\d/g,function(d){return'০১২৩৪৫৬৭৮৯'[+d]})}

/* catalog: roadmap-এর আসল নাম + concept alias (bn/en) */
var CAT=[
{id:'syllabus',t:'সিলেবাস',n:'কোন কোন টপিক কভার হবে',api:'SylExplorer',go:'syllabus',a:'syllabus topic list অধ্যায় টপিক কি কি পড়ব'},
{id:'tutorial',t:'Topic-wise YouTube Tutorial',n:'ছোট টপিকে ছোট ভিডিও',api:'YtTutorials',go:'syllabus',a:'video tutorial ভিডিও দেখে শেখা youtube'},
{id:'written',t:'Written পড়া',n:'মূল ধারণা ও লিখিত উত্তর',api:null,go:'written',a:'written লিখিত উত্তর previous year আগের প্রশ্ন'},
{id:'skim',t:'Skim through',n:'দ্রুত চোখ বুলিয়ে revision',api:'SkimThrough',go:'written',a:'skim revision দ্রুত পড়া চোখ বুলানো'},
{id:'doubt',t:'Doubt জিজ্ঞেস',n:'সন্দেহ হলে সাথে সাথে জিজ্ঞাসা',api:'AiDoubt',go:'written',a:'doubt সন্দেহ বুঝতে পারছি না প্রশ্ন জিজ্ঞাসা concept বোঝা'},
{id:'mcq',t:'MCQ অনুশীলন',n:'অধ্যায়ভিত্তিক ও টাইমড প্র্যাকটিস',api:null,go:'mcq',a:'mcq practice অনুশীলন objective প্রশ্ন উত্তর বাছাই'},
{id:'wrong',t:'Wrong Tracking / Next Read',n:'ভুল প্রশ্ন আবার সামনে আসে',api:null,go:'wrong',a:'wrong ভুল প্রশ্ন আবার next read mistake'},
{id:'vulkhata',t:'ভুলের খাতা',n:'১, ৩, ৭ দিনে ভুল revision',api:null,go:'wrong',a:'ভুলের খাতা revision ভুল মনে রাখা'},
{id:'speed',t:'স্পিড রান',n:'৬০ সেকেন্ডে দ্রুত শেষ করা',api:null,go:'mcq',a:'speed run দ্রুত speed timer গতি'},
{id:'flash',t:'ফ্ল্যাশকার্ড',n:'ঝটপট মনে রাখা',api:'Flashcards',go:'flashcards',a:'flashcard মনে রাখা মুখস্থ card'},
{id:'cloze',t:'শূন্যস্থান পূরণ',n:'ফাঁকা জায়গা পূরণ অনুশীলন',api:'ClozeMode',go:'cloze',a:'শূন্যস্থান fill blank ফাঁকা'},
{id:'compare',t:'কম্পেয়ার কার্ড',n:'পাশাপাশি তুলনা করে শেখা',api:'CompareCards',go:'compare',a:'compare তুলনা পার্থক্য difference পাশাপাশি'},
{id:'radar',t:'দুর্বলতা রাডার',n:'কোন জায়গা দুর্বল, এক নজরে',api:'WeaknessRadar',go:'wrong',a:'weak দুর্বল কোন জায়গা খারাপ radar'},
{id:'plan',t:'স্টাডি প্ল্যান',n:'১–৭ দিনের পড়ার ছক',api:'StudyPlan',go:'plan',a:'study plan পড়ার ছক routine কিভাবে পড়ব সাজানো'},
{id:'mission',t:'আজকের মিশন',n:'আজকের ছোট লক্ষ্য',api:null,go:'daily',a:'mission আজকের লক্ষ্য daily আজ কি পড়ব'},
{id:'self',t:'Self Assessment',n:'তিনটা section-এ নিজেকে যাচাই',api:'SelfAssessment',go:'self',a:'self assessment নিজেকে যাচাই পরীক্ষা mock'},
{id:'recent',t:'সাম্প্রতিক পরীক্ষার প্রশ্ন',n:'সদ্য হওয়া পরীক্ষার প্রশ্ন',api:'RecentExam',go:'recent',a:'recent সাম্প্রতিক সদ্য পরীক্ষার প্রশ্ন নতুন'},
{id:'circular',t:'সাম্প্রতিক সার্কুলার ও পরীক্ষা',n:'চাকরির খবর এক জায়গায়',api:'Circulars',go:'circulars',a:'circular সার্কুলার চাকরির খবর নিয়োগ বিজ্ঞপ্তি deadline'},
{id:'nonit',t:'Non-IT পরীক্ষা',n:'ব্যাংক/BCS ধরনের পরীক্ষা',api:'NonIT',go:'nonit',a:'non it ব্যাংক bcs psc বাংলা গণিত সাধারণ জ্ঞান'},
{id:'viva',t:'ভাইভা Practice',n:'একা একা মৌখিক অনুশীলন',api:'VivaPortal',go:'viva',a:'viva ভাইভা মৌখিক board interview মুখে উত্তর'},
{id:'lab',t:'অ্যালগরিদম ল্যাব',n:'ভিজুয়ালাইজেশন দেখে শেখা',api:'VisualizationLab',go:'visual',a:'algorithm lab অ্যালগরিদম এলগরিদম আলগরিদম sorting সাজানো data structure visualization দেখে শেখা'},
{id:'roadmap',t:'রোডম্যাপ',n:'কোথা থেকে শুরু করবেন',api:'PreparationRoadmap',go:'roadmap',a:'roadmap কোথা থেকে শুরু পথ কিভাবে এগোব'}
];
function norm(s){return String(s||'').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim()}
function toks(s){return norm(s).split(' ').filter(function(w){return w.length>1})}
function fuzzy(q){
 var qt=toks(q);if(!qt.length)return[];
 return CAT.map(function(c){
  var hay=norm(c.t+' '+c.n+' '+c.a),score=0;
  qt.forEach(function(w){
   if(hay.indexOf(w)>=0)score+=w.length>=4?3:2;
   else hay.split(' ').forEach(function(h){if(h.length>3&&w.length>3&&(h.indexOf(w.slice(0,4))===0||w.indexOf(h.slice(0,4))===0))score+=1});
  });
  return {c:c,score:score};
 }).filter(function(x){return x.score>0}).sort(function(a,b){return b.score-a.score}).slice(0,5);
}
/* AI fallback cache + per-device rate guard */
var cache={};try{cache=JSON.parse(localStorage.getItem('itqa_vsearch_cache_v1')||'{}')}catch(e){}
var lastAi=0;
function aiSuggest(q){
 var key=norm(q);
 if(cache[key])return Promise.resolve(cache[key]);
 if(Date.now()-lastAi<10000)return Promise.reject(new Error('একটু অপেক্ষা করুন'));
 lastAi=Date.now();
 return fetch(OMEGA,{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({mode:'vsearch',query:q.slice(0,300),
   catalog:CAT.map(function(c){return{id:c.id,t:c.t,n:c.n}})})})
 .then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'AI ব্যর্থ');return j})})
 .then(function(j){
  var out=(j.suggestions||[]).map(function(s){
   var c=CAT.filter(function(x){return x.id===s.id})[0];
   return c?{c:c,why:String(s.why||'')}:null;
  }).filter(Boolean).slice(0,5);
  cache[key]=out;try{localStorage.setItem('itqa_vsearch_cache_v1',JSON.stringify(cache))}catch(e){}
  return out;
 });
}
function goItem(c){
 close();
 setTimeout(function(){
  try{var o=c.api&&window[c.api];
   if(o&&typeof o.open==='function'){o.open();return}
   if(o&&typeof o.show==='function'){o.show();return}}catch(e){}
  var b=c.go&&document.querySelector('#glossyNav [data-go="'+c.go+'"],#appRail [data-go="'+c.go+'"]');
  if(b){b.click();return}
  toast('এই অংশটা এখন খোলা যাচ্ছে না — sidebar থেকে খুলুন।');
 },60);
}
function toast(m){var t=document.createElement('div');t.textContent=m;
 t.style.cssText='position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:rgba(20,20,25,.94);color:#fff;padding:10px 16px;border-radius:999px;font-size:14px;z-index:2147483000;max-width:88vw;text-align:center';
 document.body.appendChild(t);setTimeout(function(){t.remove()},2800);}

var CSS='#vsRoot{position:fixed;inset:0;z-index:2147482100;background:rgba(4,8,24,.72);display:flex;align-items:flex-end;justify-content:center;font-family:"Hind Siliguri","Noto Sans Bengali",system-ui,sans-serif}'
+'#vsRoot .vs-sheet{width:100%;max-width:640px;max-height:88vh;overflow:auto;background:radial-gradient(120% 90% at 50% 0%,#12204a,#0a1230 60%);color:#f3ead2;border:1px solid rgba(232,196,118,.4);border-bottom:0;border-radius:22px 22px 0 0;padding:18px 16px calc(22px + env(safe-area-inset-bottom,0px))}'
+'#vsRoot h3{margin:0;color:#fff;font-size:20px}#vsRoot h3 b{color:#e8c476}'
+'#vsRoot .vs-sub{color:#b9c4e8;font-size:13.5px;margin:6px 0 12px}'
+'#vsRoot .vs-row{display:flex;gap:8px}'
+'#vsRoot input{flex:1;min-width:0;border:1px solid rgba(232,196,118,.45);background:rgba(255,255,255,.06);color:#fff;border-radius:999px;padding:11px 15px;font:inherit;font-size:15px}'
+'#vsRoot button.vs-mic{flex:none;border:0;border-radius:999px;padding:11px 16px;font:inherit;font-weight:800;font-size:14px;background:linear-gradient(145deg,#e8c476,#b98f3e);color:#231a05;cursor:pointer;white-space:nowrap}'
+'#vsRoot button.vs-mic.rec{background:linear-gradient(145deg,#ff8a7a,#d94f3d);color:#fff}'
+'#vsRoot .vs-heard{min-height:22px;color:#e8c476;font-size:14.5px;margin:10px 2px 0}'
+'#vsRoot .vs-list{display:grid;gap:8px;margin-top:10px}'
+'#vsRoot button.vs-item{text-align:left;border:1px solid rgba(185,196,232,.3);background:rgba(10,18,48,.65);color:#f3ead2;border-radius:14px;padding:11px 13px;font:inherit;cursor:pointer}'
+'#vsRoot .vs-item b{display:block;color:#fff;font-size:15.5px}'
+'#vsRoot .vs-item span{display:block;color:#b9c4e8;font-size:13px;margin-top:2px}'
+'#vsRoot .vs-x{float:right;width:36px;height:36px;border-radius:50%;border:1px solid rgba(232,196,118,.5);background:rgba(255,255,255,.05);color:#f3ead2;font-size:16px;cursor:pointer}'
+'.vs-inject{flex:none;width:38px;height:38px;border-radius:50%;border:1px solid rgba(232,196,118,.55);background:rgba(232,196,118,.14);font-size:17px;cursor:pointer;margin-left:6px;vertical-align:middle}'
+'.vs-newbadge{display:inline-block;background:#e8c476;color:#231a05;border-radius:999px;font-size:10px;font-weight:800;padding:1px 7px;margin-left:6px;vertical-align:middle}';

var root=null,rec=null,recTimer=null,recStart=0,finalText='';
function stopRec(){
 if(recTimer){clearInterval(recTimer);recTimer=null}
 if(rec){try{rec.stop()}catch(e){}rec=null}
 var b=root&&root.querySelector('.vs-mic');
 if(b){b.classList.remove('rec');b.textContent='🎤 বলুন'}
}
function renderResults(list,note){
 var el=root.querySelector('.vs-list');
 el.innerHTML=(note?'<div style="color:#b9c4e8;font-size:13px">'+esc(note)+'</div>':'')
  +list.map(function(x,i){
   return '<button class="vs-item" data-vs-i="'+i+'"><b>'+esc(x.c.t)+'</b><span>'
    +esc(x.why||x.c.n)+'</span></button>'}).join('');
 el.querySelectorAll('[data-vs-i]').forEach(function(b){
  b.onclick=function(){goItem(list[+b.getAttribute('data-vs-i')].c)};});
}
function search(q){
 q=String(q||'').trim();if(!q)return;
 root.querySelector('.vs-heard').textContent='“'+q+'”';
 var f=fuzzy(q);
 var strong=f.length&&f[0].score>=3;
 if(strong){renderResults(f.map(function(x){return{c:x.c}}),'এগুলোতে গিয়ে দেখুন:');return}
 renderResults(f.map(function(x){return{c:x.c}}),'ভাবছি কোনটা আপনার কাজের…');
 aiSuggest(q).then(function(out){
  if(out.length)renderResults(out,'AI সাজেশন — এগুলোতে গিয়ে দেখুন:');
  else if(!f.length)renderResults([],'মিল পেলাম না — অন্যভাবে বলে দেখুন, বা Doubt জিজ্ঞেস করুন।');
 }).catch(function(e){
  if(!f.length)renderResults([],'মিল পেলাম না। '+(e.message||''));
 });
}
function startRec(){
 var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 var heard=root.querySelector('.vs-heard');
 if(!SR){heard.textContent='এই browser-এ voice শোনা যাচ্ছে না — লিখে খুঁজুন।';return}
 if(rec){stopRec();return}
 finalText='';
 rec=new SR();rec.lang='bn-BD';rec.interimResults=true;rec.continuous=true;
 var b=root.querySelector('.vs-mic');
 rec.onresult=function(e){
  var interim='';
  for(var i=e.resultIndex;i<e.results.length;i++){
   if(e.results[i].isFinal)finalText+=e.results[i][0].transcript+' ';
   else interim+=e.results[i][0].transcript;
  }
  heard.textContent='শুনছি: '+(finalText+interim);
 };
 rec.onerror=function(e){
  heard.textContent=(e.error==='not-allowed')?'Mic permission লাগবে — browser-এ allow করুন।':'শোনা যায়নি, আবার বলুন।';
  stopRec();
 };
 rec.onend=function(){
  var q=finalText.trim();stopRec();
  if(q){root.querySelector('input').value=q;search(q)}
 };
 try{rec.start()}catch(e){heard.textContent='Mic চালু হয়নি, আবার চেষ্টা করুন।';return}
 b.classList.add('rec');recStart=Date.now();
 var tick=function(){
  var s=Math.floor((Date.now()-recStart)/1000);
  b.textContent='⏹ '+bn(Math.floor(s/60))+':'+bn(('0'+(s%60)).slice(-2))+'/১:০০';
  if(s>=60)stopRec();
 };
 tick();recTimer=setInterval(tick,500);
}
function open(prefill){
 if(!root){
  var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  root=document.createElement('div');root.id='vsRoot';root.setAttribute('role','dialog');
  root.setAttribute('aria-label','Voice Search');
  root.innerHTML='<div class="vs-sheet"><button class="vs-x" aria-label="বন্ধ করুন">✕</button>'
   +'<h3>🎤 <b>Voice</b> Search</h3>'
   +'<p class="vs-sub">Topic-এর নাম না জানলেও চলবে — concept-টা বলুন, যেমন “data সাজানোর নিয়মটা” বা “ভুল প্রশ্ন আবার দেখতে চাই”। কোথায় যাবেন সাজিয়ে দিচ্ছি।</p>'
   +'<div class="vs-row"><input type="text" placeholder="বলুন বা লিখুন…" aria-label="খুঁজুন">'
   +'<button class="vs-mic">🎤 বলুন</button></div>'
   +'<div class="vs-heard"></div><div class="vs-list"></div></div>';
  document.body.appendChild(root);
  root.querySelector('.vs-x').onclick=close;
  root.addEventListener('click',function(e){if(e.target===root)close()});
  root.querySelector('.vs-mic').onclick=startRec;
  var inp=root.querySelector('input');
  inp.addEventListener('keydown',function(e){if(e.key==='Enter')search(inp.value)});
  var deb=null;
  inp.addEventListener('input',function(){clearTimeout(deb);deb=setTimeout(function(){search(inp.value)},450)});
 }
 root.style.display='flex';
 if(prefill){root.querySelector('input').value=prefill;search(prefill)}
}
function close(){stopRec();if(root)root.style.display='none'}
window.VoiceSearch={open:open,close:close,search:function(q){open(q)}};

/* existing search input-এর পাশে mic বসানো (homepage-এ নতুন clutter নয়) */
function inject(){
 document.querySelectorAll('input[type="search"],input[placeholder*="খুঁজ"],input[placeholder*="Search"],input[placeholder*="search"]').forEach(function(inp){
  if(inp.dataset.vsMic||inp.closest('#vsRoot'))return;
  inp.dataset.vsMic='1';
  var b=document.createElement('button');b.type='button';b.className='vs-inject';
  b.textContent='🎤';b.title='Voice Search — concept বলুন';b.setAttribute('aria-label','Voice Search');
  b.onclick=function(e){e.preventDefault();e.stopPropagation();open(inp.value||'')};
  if(inp.parentNode)inp.parentNode.insertBefore(b,inp.nextSibling);
 });
}
var st0=document.createElement('style');st0.textContent=CSS;document.head.appendChild(st0);
inject();
if(window.MutationObserver){
 var mo=new MutationObserver(function(){inject()});
 mo.observe(document.body,{childList:true,subtree:true});
 setTimeout(function(){mo.disconnect()},30000);
}

/* Guide bn+en + NEW badge */
try{
 if(typeof window.addGuideFeature==='function'){
  window.addGuideFeature({id:'voice-search-guide',
  bn:'<h3>🎤 Voice Search (নতুন)</h3>'
  +'<p>Topic-এর নাম ঠিকমতো না জানলেও concept বললেই হবে — কোথায় যাবেন সাজিয়ে দেবে।</p><ol>'
  +'<li>Search বাক্সের পাশের <b>🎤</b> চাপুন।</li>'
  +'<li>বলুন, যেমন “data সাজানোর নিয়মটা” বা “ভুল প্রশ্ন আবার দেখতে চাই”। সর্বোচ্চ ১ মিনিট, button-এ time দেখাবে।</li>'
  +'<li>সাজেশনে চাপলেই সরাসরি ওই topic/feature-এ যাবেন। লিখেও খোঁজা যায়।</li>'
  +'<li>Mic permission শুধু 🎤 চাপলেই চাইবে।</li></ol>',
  en:'<h3>🎤 Voice Search (new)</h3>'
  +'<p>Just say the concept, even if you do not know the topic name — it suggests where to go.</p><ol>'
  +'<li>Tap <b>🎤</b> beside the search box.</li>'
  +'<li>Speak, e.g. “the data sorting rules” or “show my wrong questions again”. Up to 1 minute, timer inside the button.</li>'
  +'<li>Tap a suggestion to go straight to that topic/feature. Typing works too.</li>'
  +'<li>Microphone permission is asked only when you tap 🎤.</li></ol>'});
 }
 var seen=false;try{seen=localStorage.getItem(GKEY)==='1'}catch(e){}
 if(!seen){
  document.querySelectorAll('[data-go="help"],#helpBtn').forEach(function(b){
   if(!b.querySelector('.vs-newbadge')){
    var s=document.createElement('span');s.className='vs-newbadge';s.textContent='NEW';b.appendChild(s);}
   b.addEventListener('click',function(){
    try{localStorage.setItem(GKEY,'1')}catch(e){}
    document.querySelectorAll('.vs-newbadge').forEach(function(x){x.remove()});
   },{once:true});
  });
 }
}catch(e){}
})();
