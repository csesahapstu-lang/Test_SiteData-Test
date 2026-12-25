/* Login history (test z266) — আগের অ্যাক্টিভিটি লগেই ফেরত:
   Admin Panel → User → user detail → "অ্যাক্টিভিটি লগ"-এ লগইন সময়।
   Quota-safe: প্রতি load নয় — এক session-এ সর্বোচ্চ ১ write,
   দিনে user প্রতি সর্বোচ্চ ৩টা, ৩০ দিনের পুরনো log মুছে যায়।
   Data OFF থাকলে write হয় না। Gmail লেখা/দেখানো হয় না। */
(function(){
'use strict';
if(window.__loginHistory)return; window.__loginHistory=true;
var DAY=86400000,MAXDAY=3,KEEP=30*DAY;
function cloud(){var C=window.ITQA_CLOUD;return(C&&C.ready&&C.M&&C.M.fs&&C.fdb&&C.uid)?C:null}
function dataOff(){try{return window.QuotaOptionsGuard&&window.QuotaOptionsGuard.dataOff&&window.QuotaOptionsGuard.dataOff()}catch(e){return false}}
function dayKey(t){var d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function shouldLog(now,store){
  if(store.session)return false;
  if(store.day!==dayKey(now))return true;
  return (store.count||0)<MAXDAY;
}
function prune(C,now){
  var fs=C.M.fs;
  try{
    fs.getDocs(fs.query(fs.collection(C.fdb,'users',C.uid,'logs'),
      fs.where('t','<',now-KEEP),fs.limit(20))).then(function(snap){
      snap.forEach(function(d){try{fs.deleteDoc(d.ref)}catch(e){}});
    }).catch(function(){});
  }catch(e){}
}
var done=false;
function tryLog(){
  if(done)return;
  var C=cloud(); if(!C)return;
  if(dataOff())return;
  var now=Date.now(),store={};
  try{store=JSON.parse(localStorage.getItem('turingLoginLog')||'{}')}catch(e){}
  store.session=sessionStorage.getItem('turingLoginLogged')==='1';
  if(!shouldLog(now,store)){done=true;return}
  done=true;
  var fs=C.M.fs;
  fs.addDoc(fs.collection(C.fdb,'users',C.uid,'logs'),
    {t:now,ev:'login',d:'',dev:''}).then(function(){
    try{
      sessionStorage.setItem('turingLoginLogged','1');
      var dk=dayKey(now);
      localStorage.setItem('turingLoginLog',JSON.stringify(
        {day:dk,count:(store.day===dk?(store.count||0):0)+1}));
    }catch(e){}
    prune(C,now);
  }).catch(function(){done=false});
}
var t=setInterval(function(){tryLog();if(done)clearInterval(t)},3000);
setTimeout(function(){clearInterval(t)},120000);
window.__loginHistoryTest={shouldLog:shouldLog,dayKey:dayKey};
})();
