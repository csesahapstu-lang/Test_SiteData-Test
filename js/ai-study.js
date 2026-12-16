/* 🤖 AI পড়ার পরামর্শ (SUBRATA, 2026-12-16)
   Next Read + ভুলের খাতা + MCQ progress-এর topic হিসাব Gemini-কে পাঠিয়ে
   দুর্বল concept, কেন ভুল হচ্ছে, আজকের সাজানো ২০ প্রশ্ন।
   - দিনে ১টা request/user, ফলাফল cache (itqa_ai_study), পরের দিন refresh।
   - ব্যক্তিগত data যায় না — শুধু topic-এর হিসাব আর ভুল প্রশ্নের লেখা (সর্বোচ্চ ১৫টা)।
   - Gemini না পেলে স্থানীয় হিসাবেই পরামর্শ (label সহ)। */
(function(){
'use strict';
var ENDPOINT='https://csesahapstu-lang-testsitedata-test.vercel.app/api/viva';
var KEY='itqa_ai_study';
function esc(x){return String(x==null?'':x).replace(/[&<>\"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function jget(k,d){try{var v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}}
function today(){var d=new Date(Date.now()+216e5);return d.toISOString().slice(0,10)} /* ঢাকার দিন */
function mcqs(){return typeof MCQ_DB!=='undefined'&&Array.isArray(MCQ_DB)?MCQ_DB:[]}
/* pure: topic হিসাব + আজকের ২০ প্রশ্নের ক্রম — simulation-এ যাচাই হয় */
function analyze(list,done,nr,book){
 var map={};
 list.forEach(function(x){
  var k=x.ch+'|'+(x.chapter||'');
  var o=map[k]||(map[k]={name:x.chapter||'',total:0,attempted:0,correct:0,wrong:0,nr:0,book:0,ids:[]});
  o.total++;o.ids.push(x.id);
  if(done[x.id]===1){o.attempted++;o.correct++}
  else if(done[x.id]===2){o.attempted++;o.wrong++}
  if(nr[x.id])o.nr++;
  if(book[x.id])o.book++;
 });
 var topics=Object.keys(map).map(function(k){var o=map[k];
  o.acc=o.attempted?Math.round(o.correct*100/o.attempted):0;
  o.weakScore=(o.attempted>=3?100-o.acc:30)+o.nr*4+o.book*5+o.wrong*2;
  return o}).sort(function(a,b){return b.weakScore-a.weakScore});
 var byId={};list.forEach(function(x){byId[x.id]=x});
 var picked=[],seen={};
 function take(ids){ids.forEach(function(id){if(picked.length<20&&!seen[id]&&byId[id]){seen[id]=1;picked.push(id)}})}
 topics.slice(0,6).forEach(function(o){
  take(o.ids.filter(function(id){return book[id]}));
  take(o.ids.filter(function(id){return nr[id]&&!book[id]}));
  take(o.ids.filter(function(id){return done[id]===2&&!nr[id]}));
 });
 topics.forEach(function(o){take(o.ids.filter(function(id){return !done[id]}))});
 take(list.map(function(x){return x.id}));
 var wrongSample=picked.slice(0,15).map(function(id){var x=byId[id];
  return{topic:x.chapter||'',q:String(x.q||x.question||'').slice(0,180)}})
  .filter(function(s){return s.q});
 return{topics:topics.slice(0,8).map(function(o){
   return{name:o.name,attempted:o.attempted,total:o.total,acc:o.acc,nr:o.nr,book:o.book}}),
  ids:picked,wrongSample:wrongSample,
  attempted:topics.reduce(function(s,o){return s+o.attempted},0)};
}
function localAdvice(a){
 var weak=a.topics.filter(function(t){return t.attempted>=3&&t.acc<70}).slice(0,3);
 return{weakConcepts:weak.map(function(t){return t.name+' ('+t.acc+'%)'}),
  whyWrong:['ভুলের খাতা/Next Read-এ জমা প্রশ্নগুলো আবার ভুল হচ্ছে — concept পরিষ্কার না করে মুখস্থ হচ্ছে সম্ভবত।'],
  advice:'আজকের ২০টা এই ক্রমেই করুন: আগে ভুলের খাতা, তারপর Next Read, শেষে নতুন প্রশ্ন।',
  local:true};
}
function cached(){var c=jget(KEY,null);return c&&c.date===today()?c:null}
var queue=null;
function openQueue(ids){
 if(!ids.length)return;
 queue={};ids.forEach(function(id){queue[id]=1});
 var root=document.getElementById('planRoot');if(root)root.remove();
 if(typeof setMode==='function'&&typeof mcqMode!=='undefined'&&!mcqMode)setMode('mcq');
 var st=document.getElementById('mcqSt');if(st)st.value='all';
 var ch=document.getElementById('mcqCh');if(ch)ch.value='0';
 if(typeof mcqLimit!=='undefined')mcqLimit=Math.max(20,ids.length);
 if(typeof renderMcq==='function')renderMcq();
 var list=document.getElementById('mcqList');
 if(list)list.scrollIntoView({behavior:'smooth',block:'start'});
}
if(typeof mcqFiltered==='function'){
 var _mf=mcqFiltered;
 mcqFiltered=function(){
  var a=_mf.apply(this,arguments);
  if(!queue)return a;
  var order=Object.keys(queue);
  return mcqs().filter(function(x){return queue[x.id]})
   .sort(function(p,q){return order.indexOf(String(p.id))-order.indexOf(String(q.id))});
 };
}
function cardHTML(){
 var c=cached();
 var h='<div class="card" id="aiStudyCard"><h3>🤖 AI পড়ার পরামর্শ</h3>'+
  '<p class="sub" style="margin:0 0 8px">Next Read ও ভুলের খাতার ভুল বিশ্লেষণ করে দুর্বল concept, কেন ভুল হচ্ছে আর আজকের সাজানো ২০ প্রশ্ন। দিনে ১ বার, ব্যক্তিগত data যায় না — শুধু topic-এর হিসাব।</p>';
 if(c&&c.result){
  var r=c.result;
  h+='<div style="font-size:13.5px;line-height:1.65">'+
   (r.local?'<p class="sub">Gemini পাওয়া যায়নি — স্থানীয় হিসাবের পরামর্শ।</p>':'')+
   '<b>দুর্বল concept:</b> '+esc((r.weakConcepts||[]).join(' · ')||'—')+'<br>'+
   '<b>কেন ভুল হচ্ছে:</b><ul style="margin:4px 0 4px 18px;padding:0">'+
   (r.whyWrong||[]).map(function(w){return '<li>'+esc(w)+'</li>'}).join('')+'</ul>'+
   '<b>আজকের পরামর্শ:</b> '+esc(r.advice||'')+'</div>'+
   '<div class="row"><button type="button" class="pri" id="aiStart">▶ আজকের ২০ প্রশ্ন শুরু করুন</button></div>'+
   '<p class="sub" style="margin:8px 0 0">কাল আবার নতুন পরামর্শ আসবে।</p>';
 }else{
  h+='<div class="row"><button type="button" class="pri" id="aiGen">🤖 আজকের পরামর্শ নিন</button></div>'+
   '<p class="sub" id="aiMsg" style="margin:8px 0 0"></p>';
 }
 return h+'</div>';
}
function bindCard(card){
 var gen=card.querySelector('#aiGen');
 if(gen)gen.onclick=function(){
  var msg=card.querySelector('#aiMsg');
  var a=analyze(mcqs(),jget('itqa_mcqdone',{}),jget('itqa_nr',{}),jget('itqa_mistakebook',{}));
  if(a.attempted<5){msg.textContent='আগে অন্তত ৫টা MCQ-র উত্তর দিন — তাহলে বিশ্লেষণ অর্থবহ হবে।';return}
  gen.disabled=true;msg.textContent='Gemini বিশ্লেষণ করছে…';
  fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({mode:'study',topics:a.topics,wrongSample:a.wrongSample})})
  .then(function(r){return r.json()})
  .then(function(r){
   var result=(r&&!r.error&&(r.weakConcepts||r.advice))?r:localAdvice(a);
   try{localStorage.setItem(KEY,JSON.stringify({date:today(),result:result,ids:a.ids}))}catch(e){}
   inject(true);
  })
  .catch(function(){
   try{localStorage.setItem(KEY,JSON.stringify({date:today(),result:localAdvice(a),ids:a.ids}))}catch(e){}
   inject(true);
  });
 };
 var start=card.querySelector('#aiStart');
 if(start)start.onclick=function(){var c=cached();if(c)openQueue(c.ids||[])};
}
function inject(force){
 var root=document.getElementById('planRoot');
 if(!root)return;
 var old=document.getElementById('aiStudyCard');
 if(old&&!force)return;
 var tmp=document.createElement('div');tmp.innerHTML=cardHTML();
 var card=tmp.firstChild;
 if(old)old.replaceWith(card);
 else{
  var anchor=root.querySelector('.sub');
  if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(card,anchor.nextSibling);
  else root.insertBefore(card,root.firstChild);
 }
 bindCard(card);
}
if(window.MutationObserver){
 new MutationObserver(function(){inject(false)})
  .observe(document.body,{childList:true,subtree:true});
}
window.AiStudy={analyze:analyze,localAdvice:localAdvice};
})();
