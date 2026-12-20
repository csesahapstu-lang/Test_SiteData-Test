/* z129: max 3 exam starts / rolling 10 min (client guard; gate counter
   in api/recent-chunk.js mode=exam-start is the server record).
   3 exams x max 50 questions = 150 < 180 delivered/10min block rule. */
(function(){
'use strict';
var KEY='turing-exam-starts', WIN=600000, MAX=3;
function starts(){try{var a=JSON.parse(localStorage.getItem(KEY)||'[]');
  return a.filter(function(t){return Date.now()-t<WIN})}catch(e){return[]}}
function isAdmin(){return /Admin Panel|👑/.test(document.body.innerText||'')&&
  !!document.querySelector('[data-admin],[class*=admin]')}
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
},true);
new MutationObserver(note).observe(document.documentElement,{childList:true,subtree:true});
note();
})();
