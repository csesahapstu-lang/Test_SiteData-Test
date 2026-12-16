/* 📺 Topic-wise YouTube Tutorial (SUBRATA, 2026-12-16)
   সিলেবাসের ভিতরে তৃতীয় tab। ভাষা priority নয় — public comment-এর মতামতে সেরা tutorial আগে।
   সপ্তাহে একবারই search (client cache ৭ দিন), video app-এর ভিতরেই embed।
   API key বসানো না থাকলে ভুয়া video নয় — YouTube search link দেখাবে। */
(function(){
'use strict';
var ENDPOINT='https://csesahapstu-lang-testsitedata-test.vercel.app/api/youtube';
var WEEK=7*24*3600*1000;
var TOPICS=['Database','Operating System','Computer Network','Programming in C','Data Structure','Algorithm','Computer Architecture','Digital Logic','Software Engineering','Cyber Security','Web Development','Artificial Intelligence'];
var root=null,cur=TOPICS[0],curated=null,curatedP=null;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function bn(n){return String(n).replace(/\d/g,function(d){return '০১২৩৪৫৬৭৮৯'[+d]})}
function cacheGet(t){try{var j=JSON.parse(localStorage.getItem('turingYt_'+t)||'null');
 if(j&&Date.now()-j.at<WEEK&&j.videos&&j.videos.length)return j}catch(e){}return null}
function cacheSet(t,videos){try{localStorage.setItem('turingYt_'+t,JSON.stringify({at:Date.now(),videos:videos}))}catch(e){}}
function tabBar(active){
 var items=[['syl','📚 সিলেবাস'],['exp','🧭 এক্সপ্লোরার'],['yt','📺 টিউটোরিয়াল']];
 return '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px">'+items.map(function(it){
  var on=it[0]===active;
  return '<button type="button" data-yt-tab="'+it[0]+'" aria-pressed="'+on+'" style="border:1.5px solid var(--border,#ccc);border-radius:999px;padding:7px 16px;font-weight:800;cursor:pointer;background:'+(on?'var(--accent,#2563eb)':'var(--card,transparent)')+';color:'+(on?'#fff':'var(--fg,inherit)')+'">'+it[1]+'</button>'}).join('')+'</div>';
}
function build(){
 if(root)return root;
 root=document.createElement('div');root.id='ytRoot';root.hidden=true;
 root.style.cssText='position:fixed;inset:0;z-index:1200;overflow:auto;background:var(--bg,#0b1220);color:var(--fg,#e5e7eb);padding:16px';
 document.body.appendChild(root);
 root.addEventListener('click',function(e){
  var tab=e.target.closest&&e.target.closest('[data-yt-tab]');
  if(tab){var k=tab.getAttribute('data-yt-tab');close();
   if(k==='syl'&&window.SylAPI)window.SylAPI.open();
   if(k==='exp'&&window.SylExplorer)window.SylExplorer.open();
   return}
  var chip=e.target.closest&&e.target.closest('[data-yt-topic]');
  if(chip){cur=chip.getAttribute('data-yt-topic');render();load();return}
  var play=e.target.closest&&e.target.closest('[data-yt-play]');
  if(play){var id=play.getAttribute('data-yt-play'),kind=play.getAttribute('data-yt-kind');
   var src=kind==='playlist'?'https://www.youtube-nocookie.com/embed/videoseries?list='+encodeURIComponent(id)+'&autoplay=1&rel=0':'https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id)+'?autoplay=1&rel=0';
   play.outerHTML='<div style="position:relative;padding-top:56.25%;border-radius:12px;overflow:hidden;background:#000"><iframe src="'+src+'" title="YouTube tutorial" allow="accelerometer;autoplay;encrypted-media;picture-in-picture" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe></div>';
   return}
  if(e.target.closest&&e.target.closest('[data-yt-close]'))close();
 });
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&root&&!root.hidden)close()});
 return root;
}
function render(body){
 build();
 root.innerHTML='<div style="max-width:980px;margin:0 auto">'+tabBar('yt')+
 '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2 style="margin:4px 0">📺 Topic-wise Tutorial</h2>'+
 '<button type="button" data-yt-close aria-label="বন্ধ করুন" style="border:1.5px solid var(--border,#ccc);background:var(--card,transparent);color:var(--fg,inherit);border-radius:999px;padding:6px 14px;font-weight:800;cursor:pointer">✕ বন্ধ</button></div>'+
 '<p style="opacity:.85;margin:4px 0 12px">প্রতি topic-এর সেরা tutorial public comment-এর মতামত, তারপর like/view দেখে বাছাই — ভাষা English, Hindi বা বাংলা যেকোনো হতে পারে। Video এখানেই চলবে।</p>'+
 '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">'+TOPICS.map(function(t){
   var on=t===cur;
   return '<button type="button" data-yt-topic="'+esc(t)+'" aria-pressed="'+on+'" style="border:1.5px solid var(--border,#ccc);border-radius:999px;padding:7px 14px;font-weight:700;cursor:pointer;background:'+(on?'var(--accent,#2563eb)':'var(--card,transparent)')+';color:'+(on?'#fff':'var(--fg,inherit)')+'">'+esc(t)+'</button>'}).join('')+'</div>'+
 '<div id="ytBody">'+(body||'<p>⏳ '+esc(cur)+' tutorial খোঁজা হচ্ছে…</p>')+'</div></div>';
}
function fallback(note){
 var q1=encodeURIComponent(cur+' tutorial বাংলা'),q2=encodeURIComponent(cur+' tutorial explained');
 return '<div style="border:1.5px dashed var(--border,#ccc);border-radius:14px;padding:16px">'+
 '<p style="margin:0 0 10px">'+esc(note)+'</p>'+
 '<p style="display:flex;gap:10px;flex-wrap:wrap;margin:0">'+
 '<a href="https://www.youtube.com/results?search_query='+q1+'" target="_blank" rel="noopener" style="font-weight:800">▶ YouTube-এ বাংলা tutorial খুঁজুন</a>'+
 '<a href="https://www.youtube.com/results?search_query='+q2+'" target="_blank" rel="noopener" style="font-weight:800">▶ English tutorial খুঁজুন</a></p></div>';
}
function showVideos(videos){
 if(!videos||!videos.length)return fallback('এই topic-এ এখনো tutorial পাওয়া যায়নি। YouTube-এ সরাসরি খুঁজে দেখুন:');
 return '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px">'+videos.map(function(v){
  return '<article style="border:1.5px solid var(--border,#ccc);border-radius:14px;padding:10px;background:var(--card,transparent)">'+
  '<button type="button" data-yt-play="'+esc(v.id)+'" data-yt-kind="'+esc(v.kind||'video')+'" aria-label="চালান: '+esc(v.title)+'" style="display:block;width:100%;padding:0;border:0;background:none;cursor:pointer;position:relative">'+
  (v.thumb?'<img src="'+esc(v.thumb)+'" alt="" loading="lazy" style="width:100%;border-radius:10px;display:block">':'<span style="display:block;height:150px;border-radius:10px;background:linear-gradient(135deg,#14532d,#2563eb)"></span>')+
  '<span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:44px;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.7)">▶</span></button>'+
  '<h3 style="font-size:15px;margin:10px 0 4px;line-height:1.4">'+esc(v.title)+'</h3>'+
  '<p style="margin:0;opacity:.8;font-size:13px">'+esc(v.channel)+' · '+(v.lang==='bn'?'বাংলা':v.lang==='hi'?'Hindi':'English')+(v.comments?' · 💬 '+bn(v.comments)+' comment':'')+(v.likes?' · 👍 '+bn(v.likes):'')+(v.views?' · 👁 '+bn(v.views):'')+'</p>'+(v.why?'<p style="margin:4px 0 0;opacity:.85;font-size:13px">⭐ কেন সেরা: '+esc(v.why)+'</p><p style="display:none">':'')+'</p></article>'}).join('')+'</div>'+
 '<p style="opacity:.7;font-size:13px;margin-top:12px">মোট '+bn(videos.length)+'টা বাছাই করা tutorial · link save করা আছে, API ছাড়াই চলবে</p>';
}
function loadCurated(){
 if(curated)return Promise.resolve(curated);
 if(!curatedP)curatedP=fetch('tutorials.json?v=2026.12.16bk').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){curated=j;return j}).catch(function(){curatedP=null;return null});
 return curatedP;
}
function load(){
 var body=document.getElementById('ytBody');if(!body)return;
 var topic=cur;
 loadCurated().then(function(j){
  if(topic!==cur)return;
  var b=document.getElementById('ytBody');if(!b)return;
  var vids=j&&j.topics&&j.topics[topic];
  if(vids&&vids.length){b.innerHTML=showVideos(vids);return}
  /* save করা তালিকায় না থাকলে তবেই API / search link */
  var hit=cacheGet(topic);
  if(hit){b.innerHTML=showVideos(hit.videos);return}
  fetch(ENDPOINT+'?topic='+encodeURIComponent(topic)).then(function(r){return r.json()}).then(function(k){
   if(topic!==cur)return;var b2=document.getElementById('ytBody');if(!b2)return;
   if(!k||k.configured===false||k.error){b2.innerHTML=fallback('এই topic-এর save করা tutorial এখনো নেই। YouTube-এ সরাসরি খুঁজে দেখুন:');return}
   cacheSet(topic,k.videos||[]);b2.innerHTML=showVideos(k.videos||[]);
  }).catch(function(){var b2=document.getElementById('ytBody');if(b2&&topic===cur)b2.innerHTML=fallback('Tutorial আনা যায়নি। YouTube-এ সরাসরি খুঁজে দেখুন:')});
 });
}
function open(){build();root.hidden=false;render();load()}
function close(){if(root){root.hidden=true;root.innerHTML=''}}
window.YtTutorials={open:open,close:close,topics:TOPICS};
})();
