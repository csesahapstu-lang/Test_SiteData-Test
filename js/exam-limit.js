/* z129: max 3 exam starts / rolling 10 min (client guard; gate counter
   in api/recent-chunk.js mode=exam-start is the server record).
   3 exams x max 50 questions = 150 < 180 delivered/10min block rule. */
(function(){
'use strict';
var KEY='turing-exam-starts', WIN=600000, MAX=3;
function starts(){try{var a=JSON.parse(localStorage.getItem(KEY)||'[]');
  return a.filter(function(t){return Date.now()-t<WIN})}catch(e){return[]}}
function isAdmin(){/* Admin view only; User view stays restricted */
  return /Admin Panel/.test(document.body.innerText||'')}
function note(){
  var els=document.querySelectorAll('h1,h2,h3,[class*=title]');
  for(var i=0;i<els.length;i++){var t=(els[i].textContent||'').trim();
    if(/পরীক্ষা/.test(t)&&t.length<60&&!els[i].dataset.examLimitNote){
      els[i].dataset.examLimitNote='1';
      var p=document.createElement('p');
      p.textContent='১০ মিনিটে সর্বোচ্চ ৩টা পরীক্ষা দেওয়া যাবে।';
      p.style.cssText='font-size:13px;opacity:.75;margin:4px 0 8px;overflow-wrap:anywhere';
      els[i].insertAdjacentElement('afterend',p);return}}
}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('button,a,[role=button]');
  if(!b)return;
  var t=(b.textContent||'').trim();
  if(!/(পরীক্ষা.*(শুরু|দিন)|শুরু করুন|start exam)/i.test(t))return;
  if(isAdmin())return;
  var a=starts();
  if(a.length>=MAX){
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    var wait=Math.ceil((WIN-(Date.now()-a[0]))/60000);
    alert('১০ মিনিটে সর্বোচ্চ ৩টা পরীক্ষা দেওয়া যাবে। আরো প্রায় '+wait+' মিনিট পরে আবার চেষ্টা করো।');
    return}
  a.push(Date.now());
  try{localStorage.setItem(KEY,JSON.stringify(a))}catch(err){}
  examT0=Date.now();
},true);
/* z131: report exam finish (total/score/duration) to server gate for
   robot-pattern detection. Best-effort DOM parse; silent on failure,
   never blocks the result screen. Admin view exempt. */
var examT0=0;
function gateToken(){try{for(var i=0;i<localStorage.length;i++){
  var v=localStorage.getItem(localStorage.key(i))||'';
  var m=v.match(/"accessToken"\s*:\s*"([^"]+)"/);if(m)return m[1]}}catch(e){}return ''}
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('button,a,[role=button]');
  if(!b||!examT0||isAdmin())return;
  var t=(b.textContent||'').trim();
  if(!/(submit|জমা|শেষ করুন|finish)/i.test(t))return;
  var dur=Date.now()-examT0;examT0=0;
  setTimeout(function(){
    var txt=document.body.innerText||'';
    var m=txt.match(/(?:score|মার্ক|নম্বর)[^\d]{0,12}(\d+)\s*\/\s*(\d+)/i)
        ||txt.match(/(\d+)\s*\/\s*(\d+)\s*(?:সঠিক|correct)/i);
    if(!m)return;
    var tok=gateToken();if(!tok)return;
    try{fetch(window.__GATE_URL||'/api/recent-chunk',{method:'POST',
      headers:{'Content-Type':'application/json','Authorization':'Bearer '+tok},
      body:JSON.stringify({mode:'exam-finish',score:+m[1],total:+m[2],durationMs:dur})
    }).catch(function(){})}catch(err){}
  },1500);
},true);
new MutationObserver(note).observe(document.documentElement,{childList:true,subtree:true});
note();
})();
