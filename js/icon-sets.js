/* আইকন সেট — ৫টা সত্যিকারের ভিন্ন design (শুধু রঙ বদল নয়):
   emoji / line SVG / duotone filled / geometric shapes / neon glow outline.
   শুধু আইকন glyph বদলায়; theme bar/drawer/rail container-এর design অপরিবর্তিত।
   আইকনের চারপাশে কোনো border/tile/box/background নয়। (SUBRATA, 2026-12-16) */
(function(){
'use strict';
var KEY='itqa_iconset';
var SETS=[
 {id:'emoji', bn:'রঙিন ইমোজি', en:'Colourful Emoji'},
 {id:'line', bn:'লাইন আইকন', en:'Line Icons'},
 {id:'duotone', bn:'ডুয়োটোন ভরা', en:'Duotone Filled'},
 {id:'geo', bn:'জ্যামিতিক আকৃতি', en:'Geometric Shapes'},
 {id:'neon', bn:'নিয়ন জ্বলজ্বলে', en:'Neon Glow'}
];
function valid(id){return SETS.some(function(s){return s.id===id})}
var cur='emoji';
try{var saved=localStorage.getItem(KEY);if(valid(saved))cur=saved}catch(e){}

var COLOR={home:'#3b82f6',search:'#06b6d4',written:'#f97316',mcq:'#10b981',wrong:'#f43f5e',self:'#ec4899',syllabus:'#6366f1',explorer:'#0d9488',flashcards:'#0ea5e9',logic:'#a855f7',skim:'#f59e0b',cloze:'#8b5cf6',compare:'#0ea5e9',visual:'#22c55e',reminisce:'#8b5cf6',daily:'#eab308',circulars:'#0891b2',blog:'#db2777',plan:'#16a34a',settings:'#14b8a6',help:'#3b82f6',account:'#0ea5e9'};
var EMOJI={home:'🏠',search:'🔎',written:'✍️',mcq:'✅',wrong:'🎯',self:'⏱️',syllabus:'📚',explorer:'🧭',flashcards:'🃏',logic:'🧩',skim:'⚡',cloze:'✏️',compare:'⚖️',visual:'📊',reminisce:'↩️',daily:'📅',circulars:'📣',blog:'📝',plan:'🗓️',settings:'🎨',help:'❓',account:'👤'};
var GEO={home:'⬟',search:'◎',written:'▲',mcq:'⬢',wrong:'◉',self:'◐',syllabus:'■',explorer:'◆',flashcards:'▦',logic:'✚',skim:'⚡',cloze:'△',compare:'◧',visual:'▥',reminisce:'◑',daily:'▤',circulars:'▶',blog:'✦',plan:'☰',settings:'✿',help:'?',account:'●'};
/* neon: উজ্জ্বল রঙের outline + glow — line set থেকে আলাদা আকৃতি */
var NEON={
home:'<path d="M4 20V10l8-6 8 6v10"/><path d="M9.5 20v-5h5v5"/>',
search:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/>',
written:'<path d="M5 19c4-1 11-8 13-13l2 2c-5 2-12 9-13 13z"/><path d="M4 21h16"/>',
mcq:'<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9"/>',
wrong:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>',
self:'<path d="M9 3h6M12 3v3"/><circle cx="12" cy="14" r="7.5"/><path d="M12 10v4l3 2"/>',
syllabus:'<path d="M12 6c-2-1.6-5.5-2-8-2v15c2.5 0 6 .4 8 2 2-1.6 5.5-2 8-2V4c-2.5 0-6 .4-8 2z"/><path d="M12 6v15"/>',
explorer:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
flashcards:'<rect x="8" y="3" width="12" height="15" rx="2"/><path d="M4 8v11a2 2 0 0 0 2 2h10"/>',
logic:'<path d="M9 4h6v3.5a2.5 2.5 0 1 0 5 0H21v12.5H3V8h6z"/><circle cx="12" cy="14" r="2.6"/>',
skim:'<path d="M13 2 5 13.5h5L9 22l8-11.5h-5z"/>',
cloze:'<path d="M4 6h7M15 6h5M4 12h4M12 12h8M4 18h10"/>',
compare:'<path d="M8 4v16M16 4v16"/><path d="m5 7 3-3 3 3M13 17l3 3 3-3"/>',
visual:'<path d="M4 20h16"/><path d="M7 20v-6M12 20V6M17 20v-9"/>',
reminisce:'<path d="M4 10a8 8 0 1 1-1 6"/><path d="M3 4v6h6"/><path d="M12 8v4l3 2"/>',
daily:'<rect x="4" y="5" width="16" height="16" rx="2.5"/><path d="M4 10h16M8 3v4M16 3v4"/>',
circulars:'<path d="M4 10v4l12 5V5z"/><path d="M8 14.5V19a2 2 0 0 0 4 0v-2.6"/><path d="M19.5 9.5a4 4 0 0 1 0 5"/>',
blog:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.5-5A8 8 0 1 1 21 12z"/><path d="M8.5 10h7M8.5 13.5h4.5"/>',
plan:'<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="m9 13.5 2.2 2.2L15.5 11"/>',
settings:'<circle cx="12" cy="12" r="8.5"/><circle cx="8.5" cy="10" r="1.4"/><circle cx="13" cy="7.5" r="1.4"/><circle cx="15.5" cy="12.5" r="1.4"/><circle cx="10.5" cy="15.5" r="1.4"/>',
help:'<circle cx="12" cy="12" r="9"/><path d="M9.8 9.3A2.6 2.6 0 1 1 12 12.6V14"/><circle cx="12" cy="17" r=".8" fill="currentColor"/>',
account:'<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a8 8 0 0 1 15 0"/>'};
var NEON_COLOR={home:'#22d3ee',search:'#38bdf8',written:'#fb923c',mcq:'#4ade80',wrong:'#fb7185',self:'#f472b6',syllabus:'#818cf8',explorer:'#2dd4bf',flashcards:'#38bdf8',logic:'#c084fc',skim:'#facc15',cloze:'#a78bfa',compare:'#22d3ee',visual:'#4ade80',reminisce:'#a78bfa',daily:'#fde047',circulars:'#22d3ee',blog:'#f472b6',plan:'#4ade80',settings:'#2dd4bf',help:'#38bdf8',account:'#38bdf8'};
/* duotone: ভরা আকৃতি, দুই স্তরের opacity — line set থেকে সম্পূর্ণ আলাদা আকৃতি */
var DUO={
home:'<path d="M12 2 22 11h-3v11h-5v-7h-4v7H5V11H2z"/>',
search:'<circle cx="10" cy="10" r="7" opacity=".45"/><path d="m15 15 7 7-2.5 2.5-7-7z"/>',
written:'<path d="M3 21l1-5L16.5 3.5a2.1 2.1 0 0 1 3 3L7 19z"/><path d="M3 21h18v2H3z" opacity=".45"/>',
mcq:'<rect x="3" y="3" width="18" height="18" rx="4" opacity=".35"/><path d="m8 12.5 3 3 6-7 2 1.8-8 9-5-5z"/>',
wrong:'<circle cx="12" cy="12" r="10" opacity=".35"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.6" fill="#fff"/>',
self:'<circle cx="12" cy="13" r="9" opacity=".4"/><path d="M12 8v5l4 3-1.5 2L10 14.5V8z"/><path d="M9 2h6v3H9z"/>',
syllabus:'<path d="M12 5C10 3.5 6 3 3 3v16c3 0 7 .5 9 2 2-1.5 6-2 9-2V3c-3 0-7 .5-9 2z" opacity=".5"/><path d="M12 5v16"/>',
explorer:'<circle cx="12" cy="12" r="10" opacity=".35"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5z"/>',
flashcards:'<rect x="7" y="2" width="14" height="17" rx="2" opacity=".4"/><rect x="3" y="6" width="14" height="17" rx="2"/>',
logic:'<path d="M9 3h6v4a2.5 2.5 0 1 0 5 0h2v14H3V8h6z" opacity=".55"/><circle cx="12" cy="14" r="3"/>',
skim:'<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>',
cloze:'<path d="M4 4h16v4H4z" opacity=".4"/><path d="m6 18 9-9 3 3-9 9H6z"/>',
compare:'<rect x="3" y="4" width="8" height="16" rx="2"/><rect x="13" y="4" width="8" height="16" rx="2" opacity=".45"/>',
visual:'<rect x="3" y="12" width="4" height="9"/><rect x="10" y="5" width="4" height="16" opacity=".55"/><rect x="17" y="9" width="4" height="12"/>',
reminisce:'<path d="M12 3a9 9 0 1 1-8.5 6H1l4-5 4 5H6.6A7 7 0 1 0 12 5z"/><path d="M11 8h2v5l4 2-1 1.8-5-2.8z"/>',
daily:'<rect x="3" y="5" width="18" height="17" rx="3" opacity=".4"/><rect x="3" y="5" width="18" height="5"/><circle cx="8" cy="15" r="1.6"/><circle cx="12" cy="15" r="1.6"/><circle cx="16" cy="15" r="1.6"/>',
circulars:'<path d="M3 10v4l14 6V4z"/><path d="M7 15v5a2 2 0 0 0 4 0v-3.5z" opacity=".55"/><path d="M20 9a4 4 0 0 1 0 6" fill="none" stroke="currentColor" stroke-width="2"/>',
blog:'<rect x="4" y="3" width="16" height="18" rx="3" opacity=".4"/><path d="M8 8h8M8 12h8M8 16h5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>',
plan:'<rect x="4" y="3" width="16" height="18" rx="3" opacity=".4"/><path d="m8 13 3 3 5-6" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
settings:'<circle cx="12" cy="12" r="10" opacity=".4"/><circle cx="8" cy="10" r="2"/><circle cx="13" cy="7" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="11" cy="16" r="2"/>',
help:'<circle cx="12" cy="12" r="10" opacity=".4"/><path d="M9.5 9.5A2.8 2.8 0 1 1 12 13v2h-2v-3a2.8 2.8 0 0 0-.5-2.5z" transform="translate(1 0)"/><circle cx="12" cy="18" r="1.4"/>',
account:'<circle cx="12" cy="8" r="4.5"/><path d="M3 22a9 9 0 0 1 18 0z" opacity=".55"/>'};

var css=[
/* শুধু আইকন glyph: চারপাশে border/tile/box/background নেই (container অপরিবর্তিত) */
'#appRail button.ri:not(.rail-brand),.gn-ico,.gn-ico.gi{background:transparent!important;border:0!important;box-shadow:none!important;outline:none!important}',
'#appRail button.ri.active{background:transparent!important;border:0!important;box-shadow:none!important}',
'.gn-item.active .gn-ico.gi{background:transparent!important;box-shadow:none!important}',
'.guide-glow{box-shadow:none!important;filter:drop-shadow(0 0 6px rgba(250,204,21,.9))}',
'.is-glyph{display:inline-grid;place-items:center;width:24px;height:24px;font-size:21px;line-height:1}',
'.is-glyph svg{width:23px;height:23px;fill:currentColor}',
'.is-neon svg{fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 3px currentColor) drop-shadow(0 0 7px currentColor)}',
'.iconset-box{margin-top:16px}',
'.iconset-title{font-weight:700;font-size:14.5px;margin-bottom:4px}',
'.iconset-hint{opacity:.75;font-size:12.5px;margin-bottom:10px}',
'.iconset-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(128px,1fr));gap:8px}',
'.iconset-btn{border:0!important;outline:none!important;box-shadow:none!important;background:rgba(127,127,127,.10)!important;border-radius:14px;padding:12px 10px;cursor:pointer;text-align:left;color:var(--fg);font:inherit}',
'.iconset-btn:hover{background:rgba(127,127,127,.18)!important}',
'.iconset-btn.sel{background:color-mix(in srgb,var(--accent,#3b82f6) 20%,transparent)!important}',
'.iconset-btn .prev{display:flex;gap:10px;margin-bottom:8px;align-items:center}',
'.iconset-btn .nm{font-weight:700;font-size:13.5px;display:block}',
'.iconset-btn .en{opacity:.7;font-size:11.5px;display:block}',
'.iconset-btn .tick{float:right;font-weight:800}'
].join('\n');
var st=document.createElement('style');st.id='iconSetsCss';st.textContent=css;
(document.head||document.documentElement).appendChild(st);

/* original line SVG সংরক্ষণ (line set) */
var originals=new WeakMap();
function keyOf(el){
 var go=el.getAttribute&&el.getAttribute('data-go');
 if(go)return go;
 var item=el.closest&&el.closest('[data-go]');
 if(item)return item.getAttribute('data-go');
 var sum=el.closest&&el.closest('summary');
 if(sum){var t=sum.textContent||'';if(/Written/.test(t))return 'written';if(/MCQ/.test(t))return 'mcq'}
 return null;
}
function glyphHTML(setId,key){
 if(setId==='emoji')return '<span class="is-glyph" aria-hidden="true">'+(EMOJI[key]||'•')+'</span>';
 if(setId==='duotone')return '<span class="is-glyph" aria-hidden="true" style="color:'+(COLOR[key]||'#888')+'"><svg viewBox="0 0 24 24">'+(DUO[key]||'')+'</svg></span>';
 if(setId==='geo')return '<span class="is-glyph" aria-hidden="true" style="color:'+(COLOR[key]||'#888')+'">'+(GEO[key]||'●')+'</span>';
 if(setId==='neon')return '<span class="is-glyph is-neon" aria-hidden="true" style="color:'+(NEON_COLOR[key]||'#22d3ee')+'"><svg viewBox="0 0 24 24">'+(NEON[key]||'')+'</svg></span>';
 return null; /* line = original */
}
function setGlyph(host,setId,key){
 if(!originals.has(host))originals.set(host,host.innerHTML);
 var dot=host.querySelector('.guide-new-dot');
 var html=glyphHTML(setId,key);
 host.innerHTML=(html===null?originals.get(host):html);
 if(dot&&!host.querySelector('.guide-new-dot'))host.appendChild(dot);
 if(setId==='line')host.style.color=COLOR[key]||'';
 else if(setId==='emoji'||setId==='neon')host.style.color='';
}
function applyGlyphs(setId){
 document.querySelectorAll('#appRail button.ri[data-go]').forEach(function(b){
  var k=b.getAttribute('data-go');if(COLOR[k])setGlyph(b,setId,k);
 });
 document.querySelectorAll('.gn-ico').forEach(function(ic){
  var k=keyOf(ic);if(k&&COLOR[k])setGlyph(ic,setId,k);
 });
}
function apply(id,save){
 if(!valid(id))id='emoji';
 cur=id;
 document.body.setAttribute('data-iconset',id);
 applyGlyphs(id);
 if(save){try{localStorage.setItem(KEY,id)}catch(e){}}
 document.querySelectorAll('.iconset-btn').forEach(function(b){
  var on=b.getAttribute('data-iconset-pick')===id;
  b.classList.toggle('sel',on);
  b.setAttribute('aria-pressed',on?'true':'false');
  var t=b.querySelector('.tick');if(t)t.textContent=on?'✓':'';
 });
}
var SAMPLE=['home','written','visual','blog'];
var LINE_SAMPLE={home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v11h4v-6h6v6h4V9" fill="none" stroke="currentColor" stroke-width="2"/>',
written:'<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" fill="none" stroke="currentColor" stroke-width="2"/>',
visual:'<path d="M4 20V10M10 20V4M16 20v-7" fill="none" stroke="currentColor" stroke-width="2"/>',
blog:'<path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.6A8.5 8.5 0 1 1 21 11.5z" fill="none" stroke="currentColor" stroke-width="2"/>'};
function previewHTML(setId){
 return SAMPLE.map(function(k){
  if(setId==='line')return '<span class="is-glyph" style="color:'+COLOR[k]+'"><svg viewBox="0 0 24 24">'+LINE_SAMPLE[k]+'</svg></span>';
  return glyphHTML(setId,k);
 }).join('');
}
function buildPicker(){
 var host=document.getElementById('sp-settings');
 if(!host||document.getElementById('iconSetBox'))return;
 var box=document.createElement('div');
 box.className='iconset-box';box.id='iconSetBox';
 var html='<div class="iconset-title">🎨 আইকন সেট / Icon Set</div>'+
  '<div class="iconset-hint">৫টা সম্পূর্ণ ভিন্ন design-এর সেট। একটায় চাপ দিলেই সাইডবারের সব আইকন সেই design-এ বদলে যাবে। পছন্দটা মনে থাকবে। / Five genuinely different designs. Tap one and every sidebar icon changes. Your choice is remembered.</div>'+
  '<div class="iconset-grid">';
 SETS.forEach(function(s){
  html+='<button type="button" class="iconset-btn" data-iconset-pick="'+s.id+'" aria-pressed="false">'+
   '<span class="tick"></span><span class="prev">'+previewHTML(s.id)+'</span>'+
   '<span class="nm">'+s.bn+'</span><span class="en">'+s.en+'</span></button>';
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
window.IconSets={apply:function(id){apply(id,true)},current:function(){return cur},sets:SETS.map(function(s){return s.id})};
})();
