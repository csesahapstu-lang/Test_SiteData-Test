/* Hidden list chapter-name fix (z190, test)।
   Bug: Written অধ্যায় ১,২,৩ hide করলে hidden list-এ তিনটাতেই
   "অধ্যায় ২" দেখাত — label resolution সব row-তে একই (মাঝের/শেষ
   lookup করা) chapter ব্যবহার করছিল।
   Fix: প্রতিটা hidden row-র নিজের identity (data attribute / checkbox
   value / button target) থেকে chapter number বের করে সেই chapter-এর
   আসল নাম বসানো হয়; unhide button-এর target-এ ভুল chapter number
   থাকলে সেটাও row-র নিজের chapter দিয়ে ঠিক করা হয়, যাতে unhide
   ঠিক chapter-টাই ফেরায়। Identity DOM-এ না থাকলে Firestore
   adminConfig-এর hidden তালিকা থেকে ক্রম মিলিয়ে নেওয়া হয়। */
(function(){
'use strict';
if(window.__ITQA_HIDDEN_FIX)return;window.__ITQA_HIDDEN_FIX=1;
var NAMES={1:'Computer Fundamentals & Number Systems',
2:'Computer Architecture, Organization & Microprocessors',
3:'Programming Languages, C/C++/Java & Object-Oriented',
4:'Data Structures',5:'Algorithms, Graph Theory & Discrete Mathematics',
6:'Database Management Systems & SQL',7:'Operating Systems & Linux',
8:'Data Communication & Signal Processing',
9:'Computer Networking & Internet Technologies',
10:'Digital Logic Design',
11:'Electrical, Electronics & Telecommunications',
12:'Cybersecurity & Cryptography',13:'Software Engineering & System Modeling',
14:'Web Technology',15:'Cloud Computing, Virtualization, Data Centers & Storage',
16:'Artificial Intelligence, Machine Learning, Big Data & IoT',
17:'E-Commerce, Digital Banking & ICT Applications',
18:'Compiler Design & Theory of Computation'};
function bn(n){return String(n).replace(/\d/g,function(d){return'০১২৩৪৫৬৭৮৯'[+d]})}
function parseChapter(v){
 if(v==null)return 0;
 var s=String(v).trim();
 var m=s.match(/(?:chapter|chap|ch|written|w)[^0-9০-৯]{0,3}([0-9০-৯]{1,2})\b/i)
   ||s.match(/^([0-9০-৯]{1,2})[-_:]/)
   ||s.match(/^([0-9০-৯]{1,2})$/);
 if(!m)return 0;
 var n=parseInt(m[1].replace(/[০-৯]/g,function(d){return'০১২৩৪৫৬৭৮৯'.indexOf(d)}),10);
 return (n>=1&&n<=18)?n:0;
}
function rowIdentity(row){
 var els=[row].concat(Array.prototype.slice.call(
  row.querySelectorAll('[data-id],[data-key],[data-chapter],[data-ch],input[value],button')));
 for(var i=0;i<els.length;i++){
  var el=els[i],attrs=['data-chapter','data-ch','data-key','data-id','value','id','title'];
  for(var j=0;j<attrs.length;j++){
   var v=el.getAttribute&&el.getAttribute(attrs[j]);
   var n=parseChapter(v);
   if(n)return n;
  }
 }
 return 0;
}
function isUnhideBtn(b){
 var t=(b.textContent||'')+' '+(b.getAttribute('data-action')||'')
  +' '+(b.className||'');
 return /unhide|আবার দেখ|ফিরিয়ে|দৃশ্যমান|show/i.test(t);
}
function findRows(){
 var rows=[],seen=[];
 var leaves=document.querySelectorAll('div,span,p,li,td,h3,h4,b,strong');
 leaves.forEach(function(el){
  if(el.children.length>2)return;
  var t=(el.textContent||'').trim();
  if(!/^অধ্যায়\s*[০-৯0-9]/.test(t)||t.length>90)return;
  var node=el,row=null;
  for(var d=0;d<7&&node;d++){
   node=node.parentElement;if(!node)break;
   var btns=node.querySelectorAll('button,[role="button"]');
   for(var i=0;i<btns.length;i++)if(isUnhideBtn(btns[i])){row=node;break}
   if(row)break;
  }
  if(!row||seen.indexOf(row)>=0)return;
  seen.push(row);rows.push({label:el,row:row});
 });
 return rows;
}
function fixRow(r,n){
 if(!n||!NAMES[n])return false;
 var want='অধ্যায় '+bn(n)+' — '+NAMES[n];
 if(r.label.textContent.trim()!==want)r.label.textContent=want;
 r.row.dataset.hlChapter=n;
 /* unhide target-এ ভুল chapter number থাকলে row-র নিজেরটা বসাও */
 r.row.querySelectorAll('button,[role="button"]').forEach(function(b){
  if(!isUnhideBtn(b))return;
  ['data-chapter','data-ch','data-key','data-id'].forEach(function(a){
   var v=b.getAttribute(a);if(!v)return;
   var cur=parseChapter(v);
   if(cur&&cur!==n)
    b.setAttribute(a,String(v).replace(
     new RegExp('(^|[^0-9])'+cur+'(?![0-9])'),'$1'+n));
  });
  b.dataset.hlChapter=n;
 });
 return true;
}
var cloudCache={at:0,nums:null};
function cloudChapterNums(cb){
 if(Date.now()-cloudCache.at<30000){cb(cloudCache.nums);return}
 var C=window.ITQA_CLOUD;
 if(!C||!C.ready||!C.M||!C.M.fs||!C.fdb){cb(null);return}
 var fs=C.M.fs;
 fs.getDocs(fs.collection(C.fdb,'adminConfig')).then(function(snap){
  var nums=[];
  snap.forEach(function(d){
   var data=d.data()||{};
   var walk=function(v){
    if(Array.isArray(v)){v.forEach(walk);return}
    if(v&&typeof v==='object'){
     var n=parseChapter(v.chapter!=null?v.chapter:(v.ch!=null?v.ch:
       (v.key!=null?v.key:v.id)));
     if(n&&(v.hidden===true||/hide/i.test(String(v.type||v.kind||''))||d.id.toLowerCase().indexOf('hid')>=0))
      nums.push(n);
     Object.keys(v).forEach(function(k){walk(v[k])});
    }else if(typeof v==='string'&&d.id.toLowerCase().indexOf('hid')>=0){
     var m=parseChapter(v);if(m)nums.push(m);
    }
   };
   walk(data);
  });
  /* dedupe পরপর একই নয়, ক্রম রেখে unique */
  var uniq=[];nums.forEach(function(n){if(uniq.indexOf(n)<0)uniq.push(n)});
  cloudCache={at:Date.now(),nums:uniq.length?uniq:null};
  cb(cloudCache.nums);
 }).catch(function(){cloudCache={at:Date.now(),nums:null};cb(null)});
}
function scan(){
 var rows=findRows();
 if(!rows.length)return;
 var unknown=[];
 rows.forEach(function(r){
  var n=rowIdentity(r.row);
  if(n)fixRow(r,n);else unknown.push(r);
 });
 if(unknown.length){
  cloudChapterNums(function(nums){
   if(!nums||nums.length!==rows.length)return;
   rows.forEach(function(r,i){fixRow(r,nums[i])});
  });
 }
}
setInterval(scan,900);
scan();
window.ITQA_HIDDEN_FIX={scan:scan,parseChapter:parseChapter};
})();
