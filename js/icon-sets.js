/* আইকন সেট — থিম সেটিংসে ৫টা সেট, চাপলেই rail+drawer-এর সব আইকন বদলে যায়।
   সব সেটই borderless: কোনো tile/border/box নেই, শুধু আইকন। (SUBRATA, 2026-12-16) */
(function(){
'use strict';
var KEY='itqa_iconset';
var SETS=[
 {id:'jewel',   bn:'জুয়েল রঙিন',        en:'Jewel Colourful'},
 {id:'editorial',bn:'নেভি-সোনালি',      en:'Navy + Gold Editorial'},
 {id:'pastel',  bn:'নরম প্যাস্টেল',       en:'Soft Pastel'},
 {id:'neon',    bn:'নিয়ন জ্বলজ্বলে',      en:'Neon Glow'},
 {id:'mono',    bn:'মিনিমাল সাদা-কালো',   en:'Minimal Mono'}
];
function valid(id){return SETS.some(function(s){return s.id===id})}
var cur='jewel';
try{var saved=localStorage.getItem(KEY);if(valid(saved))cur=saved}catch(e){}

/* ---- CSS: প্রতিটা সেট শুধু আইকনের রঙ/ধরন বদলায়, border কখনোই নয় ---- */
var css=[
'#appRail button.ri,.gn-ico.gi{background:transparent!important;border:0!important;box-shadow:none!important}',
/* ১. জুয়েল রঙিন — প্রতিটা module-এর নিজের jewel রঙ (default) */
'body[data-iconset="jewel"] #appRail button.ri:not(.rail-brand){color:color-mix(in srgb,var(--ic) 82%,var(--fg))!important}',
'body[data-iconset="jewel"] .gn-ico.gi{color:color-mix(in srgb,var(--ic) 84%,var(--fg))!important}',
/* ২. নেভি-সোনালি editorial — সব আইকন সোনালি, খোলা থাকলে গাঢ় সোনা */
'body[data-iconset="editorial"] #appRail button.ri:not(.rail-brand),body[data-iconset="editorial"] .gn-ico.gi{color:color-mix(in srgb,#c9a227 78%,var(--fg))!important}',
'body[data-iconset="editorial"] #appRail button.ri.active,body[data-iconset="editorial"] .gn-item.active .gn-ico.gi{color:#e3b93c!important}',
'body[data-iconset="editorial"] #appRail button.ri.active::after{background:#e3b93c!important}',
'body[data-iconset="editorial"] .gn-item.active .gn-label{color:#c9a227!important}',
/* ৩. নরম প্যাস্টেল — হালকা, শান্ত রঙ */
'body[data-iconset="pastel"] #appRail button.ri:not(.rail-brand),body[data-iconset="pastel"] .gn-ico.gi{color:color-mix(in srgb,var(--ic) 52%,#fff)!important}',
'body[data-iconset="pastel"] #appRail button.ri svg,body[data-iconset="pastel"] .gn-ico.gi svg{filter:saturate(.6) brightness(1.12)}',
'body[data-iconset="pastel"] #appRail button.ri.active,body[data-iconset="pastel"] .gn-item.active .gn-ico.gi{color:color-mix(in srgb,var(--ic) 72%,#fff)!important}',
/* ৪. নিয়ন — উজ্জ্বল রঙ + জ্বলজ্বলে glow */
'body[data-iconset="neon"] #appRail button.ri:not(.rail-brand),body[data-iconset="neon"] .gn-ico.gi{color:var(--ic)!important}',
'body[data-iconset="neon"] #appRail button.ri svg,body[data-iconset="neon"] .gn-ico.gi svg{filter:saturate(1.9) drop-shadow(0 0 5px var(--ic))}',
'body[data-iconset="neon"] #appRail button.ri.active svg,body[data-iconset="neon"] .gn-item.active .gn-ico.gi svg{filter:saturate(2.1) drop-shadow(0 0 9px var(--ic))}',
/* ৫. মিনিমাল mono — একরঙা, শান্ত */
'body[data-iconset="mono"] #appRail button.ri:not(.rail-brand),body[data-iconset="mono"] .gn-ico.gi{color:var(--mut)!important}',
'body[data-iconset="mono"] #appRail button.ri svg,body[data-iconset="mono"] .gn-ico.gi svg{filter:grayscale(1)}',
'body[data-iconset="mono"] #appRail button.ri.active,body[data-iconset="mono"] .gn-item.active .gn-ico.gi{color:var(--fg)!important}',
'body[data-iconset="mono"] #appRail button.ri.active::after{background:var(--fg)!important}',
'body[data-iconset="mono"] .gn-item.active .gn-label{color:var(--fg)!important}',
/* picker */
'.iconset-box{margin-top:16px}',
'.iconset-title{font-weight:700;font-size:14.5px;margin-bottom:4px}',
'.iconset-hint{opacity:.75;font-size:12.5px;margin-bottom:10px}',
'.iconset-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:8px}',
'.iconset-btn{border:0!important;outline:none!important;box-shadow:none!important;background:rgba(127,127,127,.10)!important;border-radius:14px;padding:12px 10px;cursor:pointer;text-align:left;color:var(--fg);font:inherit}',
'.iconset-btn:hover{background:rgba(127,127,127,.18)!important}',
'.iconset-btn.sel{background:color-mix(in srgb,var(--accent,#3b82f6) 20%,transparent)!important}',
'.iconset-btn .prev{display:flex;gap:10px;margin-bottom:8px}',
'.iconset-btn .prev svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}',
'.iconset-btn .nm{font-weight:700;font-size:13.5px;display:block}',
'.iconset-btn .en{opacity:.7;font-size:11.5px;display:block}',
'.iconset-btn .tick{float:right;font-weight:800}'
].join('\n');
var st=document.createElement('style');st.id='iconSetsCss';st.textContent=css;
(document.head||document.documentElement).appendChild(st);

function apply(id,save){
 if(!valid(id))id='jewel';
 cur=id;
 document.body.setAttribute('data-iconset',id);
 if(save){try{localStorage.setItem(KEY,id)}catch(e){}}
 document.querySelectorAll('.iconset-btn').forEach(function(b){
  var on=b.getAttribute('data-iconset-pick')===id;
  b.classList.toggle('sel',on);
  b.setAttribute('aria-pressed',on?'true':'false');
  var t=b.querySelector('.tick');if(t)t.textContent=on?'✓':'';
 });
}

/* mini preview-এর নমুনা আইকন (home, book, chart, chat) */
var SAMPLE=[
 {c:'#3b82f6',p:'<path d="m3 10.5 9-7.5 9 7.5"/><path d="M5 9.5V21h14V9.5"/>'},
 {c:'#f97316',p:'<path d="M2.5 4.5H8a4 4 0 0 1 4 4V21a3 3 0 0 0-3-3H2.5z"/><path d="M21.5 4.5H16a4 4 0 0 0-4 4V21a3 3 0 0 1 3-3h6.5z"/>'},
 {c:'#22c55e',p:'<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>'},
 {c:'#db2777',p:'<path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.6A8.5 8.5 0 1 1 21 11.5Z"/>'}
];
function previewStyle(setId,color){
 if(setId==='editorial')return 'color:#c9a227';
 if(setId==='pastel')return 'color:'+color+';opacity:.55;filter:saturate(.6) brightness(1.15)';
 if(setId==='neon')return 'color:'+color+';filter:saturate(1.9) drop-shadow(0 0 5px '+color+')';
 if(setId==='mono')return 'color:var(--mut);filter:grayscale(1)';
 return 'color:'+color;
}
function buildPicker(){
 var host=document.getElementById('sp-settings');
 if(!host||document.getElementById('iconSetBox'))return;
 var box=document.createElement('div');
 box.className='iconset-box';box.id='iconSetBox';
 var html='<div class="iconset-title">🎨 আইকন সেট / Icon Set</div>'+
  '<div class="iconset-hint">একটা সেটে চাপ দিলেই সাইডবারের সব আইকন সেই সেটে বদলে যাবে। পছন্দটা মনে থাকবে। / Tap a set and every sidebar icon changes instantly. Your choice is remembered.</div>'+
  '<div class="iconset-grid">';
 SETS.forEach(function(s){
  html+='<button type="button" class="iconset-btn" data-iconset-pick="'+s.id+'" aria-pressed="false">'+
   '<span class="tick"></span><span class="prev">'+
   SAMPLE.map(function(x){return '<svg viewBox="0 0 24 24" aria-hidden="true" style="'+previewStyle(s.id,x.c)+'">'+x.p+'</svg>'}).join('')+
   '</span><span class="nm">'+s.bn+'</span><span class="en">'+s.en+'</span></button>';
 });
 html+='</div>';
 box.innerHTML=html;
 host.appendChild(box);
 box.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('[data-iconset-pick]');
  if(b)apply(b.getAttribute('data-iconset-pick'),true);
 });
}
function init(){buildPicker();apply(cur,false)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
apply(cur,false);
window.IconSets={apply:function(id){apply(id,true)},current:function(){return cur},sets:SETS.map(function(s){return s.id})};
})();
