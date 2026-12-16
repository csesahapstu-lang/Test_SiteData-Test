/* Greeting quote card: device-time period, once per period per day, 5s.
   Quotes: fetched ONCE per day (4 quotes) from free DummyJSON API (no key),
   cached in localStorage for that day only. Offline same day -> cache.
   No cache / API fail / next day offline -> bundled Bengali fallback.
   No Firebase reads/writes. */
(function(){
'use strict';
var PERIODS=[
 {id:'morning',from:5,to:12,icon:'🌅',bn:'শুভ সকাল',en:'Good morning',theme:'আজ সারাদিনের জন্য অনুপ্রেরণা',quotes:[
  'আজকের ছোট্ট শুরুই আগামীকালের বড় সাফল্য।',
  'প্রতিদিন একটু এগিয়ে যাও, থেমে যেও না।',
  'সকালের মন সবচেয়ে পরিষ্কার — কঠিনটা এখনই ধরো।',
  'স্বপ্ন দেখা সহজ, আজ এক ধাপ এগিয়ে যাওয়াই আসল।']},
 {id:'noon',from:12,to:16,icon:'☀️',bn:'শুভ দুপুর',en:'Good noon',theme:'দিনের মাঝখানে এগিয়ে যাওয়ার শক্তি',quotes:[
  'অর্ধেক দিন গেছে, বাকি অর্ধেক তোমার হাতে।',
  'ক্লান্ত লাগলে বিরতি নাও, কিন্তু হাল ছেড়ো না।',
  'একটা একটা করে শেষ করো, পাহাড়ও ছোট লাগবে।',
  'আজকের পরিশ্রমই পরীক্ষার হলে আত্মবিশ্বাস।']},
 {id:'afternoon',from:16,to:19,icon:'🌇',bn:'শুভ বিকেল',en:'Good afternoon',theme:'দিন শেষের আগে ধরে রাখার ধৈর্য',quotes:[
  'দিন শেষ হওয়ার আগেই আজকের লক্ষ্যটা শেষ করো।',
  'ভুলগুলোই শেখার সবচেয়ে ভালো শিক্ষক।',
  'আরেকটু ধৈর্য, সাফল্য কাছেই আছে।',
  'Revision দিলে পড়া মনে গেঁথে যায়।']},
 {id:'night',from:19,to:29,icon:'🌙',bn:'শুভ রাত্রি',en:'Good night',theme:'সারাদিনের কাজের উপর শান্ত অনুপ্রেরণা',quotes:[
  'আজ যা শিখলে, ঘুমের মধ্যে তা গেঁথে যাবে।',
  'শান্ত মনেই সবচেয়ে ভালো পড়া হয়।',
  'কাল আবার নতুন সুযোগ, আজ বিশ্রামও জরুরি।',
  'সাফল্য তাদেরই, যারা প্রতিদিন ফিরে আসে।']}
];
var CACHE_KEY='turingGreetQuotes_v1';
function periodFor(h){for(var i=0;i<PERIODS.length;i++){var p=PERIODS[i];var hh=h<5?h+24:h;if(hh>=p.from&&hh<p.to)return p}return PERIODS[3]}
function dayKey(d){return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function esc(s){return String(s||'').replace(/[<>&"]/g,'')}
function name(){try{var p=JSON.parse(localStorage.getItem('turingProfile_v1')||'{}');return p.name||''}catch(e){return ''}}
function readCache(today){
 try{var c=JSON.parse(localStorage.getItem(CACHE_KEY)||'null');
  if(c&&c.date===today&&c.quotes&&c.quotes.length===4)return c;
  if(c&&c.date!==today)localStorage.removeItem(CACHE_KEY); /* only one day kept */
 }catch(e){}
 return null;
}
function fetchDaily(today,now){
 var doy=Math.floor((now-new Date(now.getFullYear(),0,0))/864e5);
 var skip=(doy*4)%1400;
 var ctrl=('AbortController' in window)?new AbortController():null;
 var timer=ctrl?setTimeout(function(){ctrl.abort()},3500):null;
 return fetch('https://dummyjson.com/quotes?limit=4&skip='+skip+'&select=quote,author',
   ctrl?{signal:ctrl.signal}:undefined)
  .then(function(r){if(timer)clearTimeout(timer);if(!r.ok)throw 0;return r.json()})
  .then(function(d){
   var qs=(d&&d.quotes||[]).filter(function(x){return x&&x.quote})
     .map(function(x){return {q:String(x.quote).slice(0,220),a:String(x.author||'').slice(0,60)}});
   if(qs.length<4)throw 0;
   var c={date:today,source:'dummyjson',quotes:qs.slice(0,4)};
   try{localStorage.setItem(CACHE_KEY,JSON.stringify(c))}catch(e){}
   return c;
  });
}
function render(p,quote,author){
 var n=name();
 var el=document.createElement('div');
 el.setAttribute('role','status');
 el.style.cssText='position:fixed;left:50%;top:18px;transform:translateX(-50%) translateY(-16px);z-index:9998;max-width:min(92vw,420px);background:var(--card,#1c2333);color:var(--fg,#f2f4f8);border:1px solid rgba(212,175,55,.55);border-radius:18px;padding:16px 20px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.45);opacity:0;transition:opacity .45s,transform .45s;cursor:pointer;font-family:inherit';
 el.innerHTML='<div style="font-size:26px">'+p.icon+'</div>'
  +'<div style="font-size:19px;font-weight:700;margin:4px 0">'+p.bn+(n?', '+esc(n):'')+'!</div>'
  +'<div style="font-size:12px;opacity:.7;margin-bottom:6px">'+p.theme+'</div>'
  +'<div style="font-size:14px;opacity:.92;line-height:1.55">“'+esc(quote)+'”</div>'
  +(author?'<div style="font-size:12px;opacity:.65;margin-top:4px">— '+esc(author)+'</div>':'');
 document.body.appendChild(el);
 requestAnimationFrame(function(){el.style.opacity='1';el.style.transform='translateX(-50%) translateY(0)'});
 var gone=false;
 function hide(){if(gone)return;gone=true;el.style.opacity='0';el.style.transform='translateX(-50%) translateY(-16px)';setTimeout(function(){el.remove()},500)}
 el.addEventListener('click',hide);
 setTimeout(hide,5000);
}
function show(){
 var now=new Date(),p=periodFor(now.getHours()),today=dayKey(now);
 var key='turingGreet_'+today+'_'+p.id;
 try{if(localStorage.getItem(key))return;localStorage.setItem(key,'1')}catch(e){}
 var idx=PERIODS.indexOf(p);
 var cache=readCache(today);
 if(cache){render(p,cache.quotes[idx].q,cache.quotes[idx].a);return}
 var doy=Math.floor((now-new Date(now.getFullYear(),0,0))/864e5);
 var fallback=function(){render(p,p.quotes[(doy+idx)%p.quotes.length],'')};
 if(!window.fetch||(navigator&&navigator.onLine===false)){fallback();return}
 fetchDaily(today,now).then(function(c){render(p,c.quotes[idx].q,c.quotes[idx].a)},fallback);
}
function init(){setTimeout(show,1400)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
window.GreetingQuote={periodFor:periodFor,show:show,PERIODS:PERIODS,readCache:readCache,CACHE_KEY:CACHE_KEY};
})();
