/* আইকন সেট — ৬টা সত্যিকারের ভিন্ন design (শুধু রঙ বদল নয়):
   emoji / line SVG / duotone filled / geometric shapes / glossy 3D gradient / Phosphor Duotone (official SVG, MIT).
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
 {id:'glossy', bn:'গ্লসি 3D', en:'Glossy 3D'},
 {id:'phosphor', bn:'Phosphor Duotone', en:'Phosphor Duotone'}
];
function valid(id){return SETS.some(function(s){return s.id===id})}
var cur='phosphor';
try{var saved=localStorage.getItem(KEY);if(saved==='neon')saved='glossy';if(valid(saved))cur=saved;
 if(!localStorage.getItem('itqa_iconset_phos_v1')){cur='phosphor';localStorage.setItem(KEY,'phosphor');localStorage.setItem('itqa_iconset_phos_v1','1')}}catch(e){}

var COLOR={home:'#3b82f6',search:'#06b6d4',written:'#f97316',mcq:'#10b981',wrong:'#f43f5e',self:'#ec4899',syllabus:'#6366f1',explorer:'#0d9488',flashcards:'#0ea5e9',logic:'#a855f7',skim:'#f59e0b',cloze:'#8b5cf6',compare:'#0ea5e9',visual:'#22c55e',reminisce:'#8b5cf6',daily:'#eab308',circulars:'#0891b2',blog:'#db2777',plan:'#16a34a',settings:'#14b8a6',help:'#3b82f6',account:'#0ea5e9'};
var EMOJI={home:'🏠',search:'🔎',written:'✍️',mcq:'✅',wrong:'🎯',self:'⏱️',syllabus:'📚',explorer:'🧭',flashcards:'🃏',logic:'🧩',skim:'⚡',cloze:'✏️',compare:'⚖️',visual:'📊',reminisce:'↩️',daily:'📅',circulars:'📣',blog:'📝',plan:'🗓️',settings:'🎨',help:'❓',account:'👤'};
var GEO={home:'⬟',search:'◎',written:'▲',mcq:'⬢',wrong:'◉',self:'◐',syllabus:'■',explorer:'◆',flashcards:'▦',logic:'✚',skim:'⚡',cloze:'△',compare:'◧',visual:'▥',reminisce:'◑',daily:'▤',circulars:'▶',blog:'✦',plan:'☰',settings:'✿',help:'?',account:'●'};
/* glossy: gradient-ভরা আকৃতি + উপরে highlight + নরম shadow — 3D-ভাব, border/box নেই */
var GLOSS={
home:'<path d="M12 2.5 21.5 11h-2.8v10h-5.2v-6.5h-3v6.5H5.3V11H2.5z"/>',
search:'<circle cx="10.5" cy="10.5" r="7"/><circle cx="10.5" cy="10.5" r="3.6" fill="#fff" opacity=".85"/><path d="m15.5 15.5 6 6-2.6 2.6-6-6z"/>',
written:'<path d="M20.7 3.3a2.4 2.4 0 0 0-3.4 0L6 14.6 4 21l6.4-2L21.7 7.7a2.4 2.4 0 0 0-1-4.4z"/><path d="M14.5 6.5l3 3" stroke="#fff" stroke-width="1.8" opacity=".7"/>',
mcq:'<circle cx="12" cy="12" r="10"/><path d="m7.5 12.5 3.2 3.2L17 9.3l2 1.9-8.3 7.4-5.2-5.2z" fill="#fff"/>',
wrong:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6" fill="#fff" opacity=".9"/><circle cx="12" cy="12" r="2.8"/>',
self:'<path d="M9 2h6v3H9z"/><circle cx="12" cy="14" r="8"/><path d="M12 9.5v4.8l3.6 2.2-1.2 1.9-4.4-2.7V9.5z" fill="#fff"/>',
syllabus:'<path d="M12 5.5C10 4 6.5 3.5 3.5 3.5v16c3 0 6.5.5 8.5 2 2-1.5 5.5-2 8.5-2v-16c-3 0-6.5.5-8.5 2z"/><path d="M12 5.5v16" stroke="#fff" stroke-width="1.6" opacity=".65"/>',
explorer:'<circle cx="12" cy="12" r="10"/><path d="m16.5 7.5-2.7 6.3-6.3 2.7 2.7-6.3z" fill="#fff"/><circle cx="12" cy="12" r="1.5"/>',
flashcards:'<rect x="8" y="2.5" width="13" height="16" rx="2.5" opacity=".55"/><rect x="3" y="6" width="13" height="16" rx="2.5"/><path d="M6.5 11h6M6.5 15h6" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".85"/>',
logic:'<path d="M9 3h6v3.8a2.7 2.7 0 1 0 5.4 0H21V21H3V8.2h6z"/><circle cx="12" cy="14.5" r="3" fill="#fff" opacity=".9"/>',
skim:'<path d="M13.5 1.5 4.5 14h6L9 22.5 19 10h-6.2z"/>',
cloze:'<rect x="3" y="4" width="18" height="4.5" rx="2.2"/><path d="m6.5 20 8.8-8.8 3.2 3.2L9.7 23H6.5z" transform="translate(0 -2)"/>',
compare:'<path d="M11 3h2v18h-2z"/><path d="M4 6l4-3 4 3a4.5 4.5 0 0 1-8 0z"/><path d="M12 18l4-3 4 3a4.5 4.5 0 0 1-8 0z" transform="translate(0 -1)"/>',
visual:'<rect x="3" y="13" width="4.5" height="8" rx="1.2"/><rect x="9.8" y="5" width="4.5" height="16" rx="1.2"/><rect x="16.5" y="9" width="4.5" height="12" rx="1.2"/>',
reminisce:'<path d="M12 3a9 9 0 1 1-8.6 6.2H.8L5 4l4.2 5.2H6.5A7 7 0 1 0 12 5z"/><path d="M11 8h2v5l4 2.4-1.1 1.8L11 14.4z" fill="#fff"/>',
daily:'<rect x="3" y="5" width="18" height="17" rx="3.5"/><path d="M3 9.5h18v-1A3.5 3.5 0 0 0 17.5 5h-11A3.5 3.5 0 0 0 3 8.5z" fill="#fff" opacity=".55"/><circle cx="8" cy="15" r="1.7" fill="#fff"/><circle cx="12" cy="15" r="1.7" fill="#fff"/><circle cx="16" cy="15" r="1.7" fill="#fff"/>',
circulars:'<path d="M3 9.5v5l13.5 6v-17z"/><path d="M7.5 15.5V20a2.2 2.2 0 0 0 4.4 0v-3.2z"/><path d="M19.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
blog:'<path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L3 21l1.9-5.7A8.5 8.5 0 1 1 21 11.5z"/><path d="M8 10h8M8 13.5h5" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
plan:'<rect x="4.5" y="3" width="15" height="18" rx="3.5"/><path d="m8.2 13.2 2.8 2.8 5-5.6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
settings:'<circle cx="12" cy="12" r="10"/><circle cx="8.2" cy="10" r="2.1" fill="#fff"/><circle cx="13" cy="7.2" r="2.1" fill="#fff" opacity=".85"/><circle cx="16" cy="12.2" r="2.1" fill="#fff" opacity=".7"/><circle cx="11" cy="16.2" r="2.1" fill="#fff" opacity=".9"/>',
help:'<circle cx="12" cy="12" r="10"/><path d="M9.6 9.2A2.9 2.9 0 1 1 12 13v2.2h-2.1v-3a2.9 2.9 0 0 0-.3-3z" fill="#fff" transform="translate(1.05 0)"/><circle cx="12" cy="18.2" r="1.5" fill="#fff"/>',
account:'<circle cx="12" cy="8" r="4.8"/><path d="M2.8 22a9.2 9.2 0 0 1 18.4 0z"/>'};
var GLOSS_GRAD={home:['#7dd3fc','#2563eb'],search:['#67e8f9','#0891b2'],written:['#fdba74','#ea580c'],mcq:['#6ee7b7','#059669'],wrong:['#fda4af','#e11d48'],self:['#f9a8d4','#db2777'],syllabus:['#a5b4fc','#4f46e5'],explorer:['#5eead4','#0f766e'],flashcards:['#7dd3fc','#0284c7'],logic:['#d8b4fe','#9333ea'],skim:['#fcd34d','#d97706'],cloze:['#c4b5fd','#7c3aed'],compare:['#7dd3fc','#0369a1'],visual:['#86efac','#16a34a'],reminisce:['#c4b5fd','#6d28d9'],daily:['#fde68a','#ca8a04'],circulars:['#67e8f9','#0e7490'],blog:['#f9a8d4','#be185d'],plan:['#86efac','#15803d'],settings:['#5eead4','#0d9488'],help:['#93c5fd','#1d4ed8'],account:['#7dd3fc','#0369a1']};
function glossySVG(key){
 var g=GLOSS_GRAD[key]||['#93c5fd','#2563eb'];
 return '<svg viewBox="0 0 24 24"><defs><linearGradient id="gloss-'+key+'" x1="0" y1="0" x2="0" y2="1">'+
  '<stop offset="0" stop-color="'+g[0]+'"/><stop offset="1" stop-color="'+g[1]+'"/></linearGradient>'+
  '<clipPath id="glossclip-'+key+'">'+(GLOSS[key]||'')+'</clipPath></defs>'+
  '<g fill="url(#gloss-'+key+')" color="'+g[1]+'">'+(GLOSS[key]||'')+'</g>'+
  '<ellipse cx="9" cy="5" rx="6" ry="2.8" fill="#fff" opacity=".35" clip-path="url(#glossclip-'+key+')"/></svg>';
}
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

/* Phosphor Duotone — official SVG (phosphor-icons/core, MIT; notice: THIRD-PARTY-NOTICES.md).
   256 grid, হালকা ভরাট স্তর (opacity .2) + গাঢ় রেখা, রঙ COLOR থেকে, border/tile নেই। */
var PHOS={
home:'<path d="M216,120v96H152V152H104v64H40V120a8,8,0,0,1,2.34-5.66l80-80a8,8,0,0,1,11.32,0l80,80A8,8,0,0,1,216,120Z" opacity="0.2"/><path d="M219.31,108.68l-80-80a16,16,0,0,0-22.62,0l-80,80A15.87,15.87,0,0,0,32,120v96a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V160h32v56a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V120A15.87,15.87,0,0,0,219.31,108.68ZM208,208H160V152a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8v56H48V120l80-80,80,80Z"/>' /* house-duotone */,
search:'<path d="M192,112a80,80,0,1,1-80-80A80,80,0,0,1,192,112Z" opacity="0.2"/><path d="M229.66,218.34,179.6,168.28a88.21,88.21,0,1,0-11.32,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z"/>' /* magnifying-glass-duotone */,
written:'<path d="M200,88l-72,72H96V128l72-72Z" opacity="0.2"/><path d="M229.66,58.34l-32-32a8,8,0,0,0-11.32,0l-96,96A8,8,0,0,0,88,128v32a8,8,0,0,0,8,8h32a8,8,0,0,0,5.66-2.34l96-96A8,8,0,0,0,229.66,58.34ZM124.69,152H104V131.31l64-64L188.69,88ZM200,76.69,179.31,56,192,43.31,212.69,64ZM224,128v80a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V48A16,16,0,0,1,48,32h80a8,8,0,0,1,0,16H48V208H208V128a8,8,0,0,1,16,0Z"/>' /* note-pencil-duotone */,
mcq:'<path d="M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z" opacity="0.2"/><path d="M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z"/>' /* check-circle-duotone */,
wrong:'<path d="M176,128a48,48,0,1,1-48-48A48,48,0,0,1,176,128Z" opacity="0.2"/><path d="M221.87,83.16A104.1,104.1,0,1,1,195.67,49l22.67-22.68a8,8,0,0,1,11.32,11.32l-96,96a8,8,0,0,1-11.32-11.32l27.72-27.72a40,40,0,1,0,17.87,31.09,8,8,0,1,1,16-.9,56,56,0,1,1-22.38-41.65L184.3,60.39a87.88,87.88,0,1,0,23.13,29.67,8,8,0,0,1,14.44-6.9Z"/>' /* target-duotone */,
self:'<path d="M216,136a88,88,0,1,1-88-88A88,88,0,0,1,216,136Z" opacity="0.2"/><path d="M128,40a96,96,0,1,0,96,96A96.11,96.11,0,0,0,128,40Zm0,176a80,80,0,1,1,80-80A80.09,80.09,0,0,1,128,216ZM173.66,90.34a8,8,0,0,1,0,11.32l-40,40a8,8,0,0,1-11.32-11.32l40-40A8,8,0,0,1,173.66,90.34ZM96,16a8,8,0,0,1,8-8h48a8,8,0,0,1,0,16H104A8,8,0,0,1,96,16Z"/>' /* timer-duotone */,
syllabus:'<path d="M232,56V200H160a32,32,0,0,0-32,32,32,32,0,0,0-32-32H24V56H96a32,32,0,0,1,32,32,32,32,0,0,1,32-32Z" opacity="0.2"/><path d="M232,48H160a40,40,0,0,0-32,16A40,40,0,0,0,96,48H24a8,8,0,0,0-8,8V200a8,8,0,0,0,8,8H96a24,24,0,0,1,24,24,8,8,0,0,0,16,0,24,24,0,0,1,24-24h72a8,8,0,0,0,8-8V56A8,8,0,0,0,232,48ZM96,192H32V64H96a24,24,0,0,1,24,24V200A39.81,39.81,0,0,0,96,192Zm128,0H160a39.81,39.81,0,0,0-24,8V88a24,24,0,0,1,24-24h64Z"/>' /* book-open-duotone */,
explorer:'<path d="M128,32a96,96,0,1,0,96,96A96,96,0,0,0,128,32Zm16,112L80,176l32-64,64-32Z" opacity="0.2"/><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216ZM172.42,72.84l-64,32a8.05,8.05,0,0,0-3.58,3.58l-32,64A8,8,0,0,0,80,184a8.1,8.1,0,0,0,3.58-.84l64-32a8.05,8.05,0,0,0,3.58-3.58l32-64a8,8,0,0,0-10.74-10.74ZM138,138,97.89,158.11,118,118l40.15-20.07Z"/>' /* compass-duotone */,
flashcards:'<path d="M192,88V200a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V88a8,8,0,0,1,8-8H184A8,8,0,0,1,192,88Z" opacity="0.2"/><path d="M184,72H40A16,16,0,0,0,24,88V200a16,16,0,0,0,16,16H184a16,16,0,0,0,16-16V88A16,16,0,0,0,184,72Zm0,128H40V88H184V200ZM232,56V176a8,8,0,0,1-16,0V56H64a8,8,0,0,1,0-16H216A16,16,0,0,1,232,56Z"/>' /* cards-duotone */,
logic:'<path d="M204,168a28,28,0,0,0,12-2.69V208a8,8,0,0,1-8,8H64a8,8,0,0,1-8-8V165.31a28,28,0,1,1,0-50.62V72a8,8,0,0,1,8-8h46.69a28,28,0,1,1,50.61,0H208a8,8,0,0,1,8,8v42.69A28,28,0,1,0,204,168Z" opacity="0.2"/><path d="M220.27,158.54a8,8,0,0,0-7.7-.46,20,20,0,1,1,0-36.16A8,8,0,0,0,224,114.69V72a16,16,0,0,0-16-16H171.78a35.36,35.36,0,0,0,.22-4,36.15,36.15,0,0,0-11.36-26.25,36,36,0,0,0-60.55,23.63,36.56,36.56,0,0,0,.14,6.62H64A16,16,0,0,0,48,72v32.22a35.36,35.36,0,0,0-4-.22,36.12,36.12,0,0,0-26.24,11.36,35.7,35.7,0,0,0-9.69,27,36.08,36.08,0,0,0,33.31,33.6,36.56,36.56,0,0,0,6.62-.14V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V165.31A8,8,0,0,0,220.27,158.54ZM208,208H64V165.31a8,8,0,0,0-11.43-7.23,20,20,0,1,1,0-36.16A8,8,0,0,0,64,114.69V72h46.69a8,8,0,0,0,7.23-11.43,20,20,0,1,1,36.16,0A8,8,0,0,0,161.31,72H208v32.23a35.68,35.68,0,0,0-6.62-.14A36,36,0,0,0,204,176a35.36,35.36,0,0,0,4-.22Z"/>' /* puzzle-piece-duotone */,
skim:'<path d="M96,240l16-80L48,136,160,16,144,96l64,24Z" opacity="0.2"/><path d="M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z"/>' /* lightning-duotone */,
cloze:'<path d="M232,164c0,15.46-14.33,28-32,28s-32-12.54-32-28,14.33-28,32-28S232,148.54,232,164ZM34.82,152h90.36L80,56Z" opacity="0.2"/><path d="M87.24,52.59a8,8,0,0,0-14.48,0l-64,136a8,8,0,1,0,14.48,6.81L39.9,160h80.2l16.66,35.4a8,8,0,1,0,14.48-6.81ZM47.43,144,80,74.79,112.57,144ZM200,96c-12.76,0-22.73,3.47-29.63,10.32a8,8,0,0,0,11.26,11.36c3.8-3.77,10-5.68,18.37-5.68,13.23,0,24,9,24,20v3.22A42.76,42.76,0,0,0,200,128c-22.06,0-40,16.15-40,36s17.94,36,40,36a42.73,42.73,0,0,0,24-7.25,8,8,0,0,0,16-.75V132C240,112.15,222.06,96,200,96Zm0,88c-13.23,0-24-9-24-20s10.77-20,24-20,24,9,24,20S213.23,184,200,184Z"/>' /* text-aa-duotone */,
compare:'<path d="M56,88l32,80c0,17.67-20,24-32,24s-32-6.33-32-24ZM200,56l-32,80c0,17.67,20,24,32,24s32-6.33,32-24Z" opacity="0.2"/><path d="M239.43,133l-32-80h0a8,8,0,0,0-9.16-4.84L136,62V40a8,8,0,0,0-16,0V65.58L54.26,80.19A8,8,0,0,0,48.57,85h0v.06L16.57,165a7.92,7.92,0,0,0-.57,3c0,23.31,24.54,32,40,32s40-8.69,40-32a7.92,7.92,0,0,0-.57-3L66.92,93.77,120,82V208H104a8,8,0,0,0,0,16h48a8,8,0,0,0,0-16H136V78.42L187,67.1,160.57,133a7.92,7.92,0,0,0-.57,3c0,23.31,24.54,32,40,32s40-8.69,40-32A7.92,7.92,0,0,0,239.43,133ZM56,184c-7.53,0-22.76-3.61-23.93-14.64L56,109.54l23.93,59.82C78.76,180.39,63.53,184,56,184Zm144-32c-7.53,0-22.76-3.61-23.93-14.64L200,77.54l23.93,59.82C222.76,148.39,207.53,152,200,152Z"/>' /* scales-duotone */,
visual:'<path d="M208,40V208H152V40Z" opacity="0.2"/><path d="M224,200h-8V40a8,8,0,0,0-8-8H152a8,8,0,0,0-8,8V80H96a8,8,0,0,0-8,8v40H48a8,8,0,0,0-8,8v64H32a8,8,0,0,0,0,16H224a8,8,0,0,0,0-16ZM160,48h40V200H160ZM104,96h40V200H104ZM56,144H88v56H56Z"/>' /* chart-bar-duotone */,
reminisce:'<path d="M216,128a88,88,0,1,1-88-88A88,88,0,0,1,216,128Z" opacity="0.2"/><path d="M136,80v43.47l36.12,21.67a8,8,0,0,1-8.24,13.72l-40-24A8,8,0,0,1,120,128V80a8,8,0,0,1,16,0Zm-8-48A95.44,95.44,0,0,0,60.08,60.15C52.81,67.51,46.35,74.59,40,82V64a8,8,0,0,0-16,0v40a8,8,0,0,0,8,8H72a8,8,0,0,0,0-16H49c7.15-8.42,14.27-16.35,22.39-24.57a80,80,0,1,1,1.66,114.75,8,8,0,1,0-11,11.64A96,96,0,1,0,128,32Z"/>' /* clock-counter-clockwise-duotone */,
daily:'<path d="M216,48V88H40V48a8,8,0,0,1,8-8H208A8,8,0,0,1,216,48Z" opacity="0.2"/><path d="M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Zm-68-76a12,12,0,1,1-12-12A12,12,0,0,1,140,132Zm44,0a12,12,0,1,1-12-12A12,12,0,0,1,184,132ZM96,172a12,12,0,1,1-12-12A12,12,0,0,1,96,172Zm44,0a12,12,0,1,1-12-12A12,12,0,0,1,140,172Zm44,0a12,12,0,1,1-12-12A12,12,0,0,1,184,172Z"/>' /* calendar-dots-duotone */,
circulars:'<path d="M240,120a40,40,0,0,1-40,40H160V80h40A40,40,0,0,1,240,120Z" opacity="0.2"/><path d="M248,120a48.05,48.05,0,0,0-48-48H160.2c-2.91-.17-53.62-3.74-101.91-44.24A16,16,0,0,0,32,40V200a16,16,0,0,0,26.29,12.25c37.77-31.68,77-40.76,93.71-43.3v31.72A16,16,0,0,0,159.12,214l11,7.33A16,16,0,0,0,194.5,212l11.77-44.36A48.07,48.07,0,0,0,248,120ZM48,199.93V40h0c42.81,35.91,86.63,45,104,47.24v65.48C134.65,155,90.84,164.07,48,199.93Zm131,8,0,.11-11-7.33V168h21.6ZM200,152H168V88h32a32,32,0,1,1,0,64Z"/>' /* megaphone-duotone */,
blog:'<path d="M224,128A96,96,0,0,1,79.93,211.11h0L42.54,223.58a8,8,0,0,1-10.12-10.12l12.47-37.39h0A96,96,0,1,1,224,128Z" opacity="0.2"/><path d="M128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,104,0,1,0,128,24Zm0,192a87.87,87.87,0,0,1-44.06-11.81,8,8,0,0,0-4-1.08,7.85,7.85,0,0,0-2.53.42L40,216,52.47,178.6a8,8,0,0,0-.66-6.54A88,88,0,1,1,128,216Zm40-104a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,112Zm0,32a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,144Z"/>' /* chat-circle-text-duotone */,
plan:'<path d="M216,48V88H40V48a8,8,0,0,1,8-8H208A8,8,0,0,1,216,48Z" opacity="0.2"/><path d="M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Zm-38.34-85.66a8,8,0,0,1,0,11.32l-48,48a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L116,164.69l42.34-42.35A8,8,0,0,1,169.66,122.34Z"/>' /* calendar-check-duotone */,
settings:'<path d="M224,127.17a96.48,96.48,0,0,1-2.39,22.18A24,24,0,0,1,198.21,168H152a24,24,0,0,0-24,24,24,24,0,0,1-32,22.61C58.73,201.44,32,169.81,32,128a96,96,0,0,1,95-96C179.84,31.47,223.55,74.35,224,127.17Z" opacity="0.2"/><path d="M200.77,53.89A103.27,103.27,0,0,0,128,24h-1.07A104,104,0,0,0,24,128c0,43,26.58,79.06,69.36,94.17A32,32,0,0,0,136,192a16,16,0,0,1,16-16h46.21a31.81,31.81,0,0,0,31.2-24.88,104.43,104.43,0,0,0,2.59-24A103.28,103.28,0,0,0,200.77,53.89Zm13,93.71A15.89,15.89,0,0,1,198.21,160H152a32,32,0,0,0-32,32,16,16,0,0,1-21.31,15.07C62.49,194.3,40,164,40,128a88,88,0,0,1,87.09-88h.9a88.35,88.35,0,0,1,88,87.25A88.86,88.86,0,0,1,213.81,147.6ZM140,76a12,12,0,1,1-12-12A12,12,0,0,1,140,76ZM96,100A12,12,0,1,1,84,88,12,12,0,0,1,96,100Zm0,56a12,12,0,1,1-12-12A12,12,0,0,1,96,156Zm88-56a12,12,0,1,1-12-12A12,12,0,0,1,184,100Z"/>' /* palette-duotone */,
help:'<path d="M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z" opacity="0.2"/><path d="M140,180a12,12,0,1,1-12-12A12,12,0,0,1,140,180ZM128,72c-22.06,0-40,16.15-40,36v4a8,8,0,0,0,16,0v-4c0-11,10.77-20,24-20s24,9,24,20-10.77,20-24,20a8,8,0,0,0-8,8v8a8,8,0,0,0,16,0v-.72c18.24-3.35,32-17.9,32-35.28C168,88.15,150.06,72,128,72Zm104,56A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z"/>' /* question-duotone */,
account:'<path d="M224,128a95.76,95.76,0,0,1-31.8,71.37A72,72,0,0,0,128,160a40,40,0,1,0-40-40,40,40,0,0,0,40,40,72,72,0,0,0-64.2,39.37h0A96,96,0,1,1,224,128Z" opacity="0.2"/><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24ZM74.08,197.5a64,64,0,0,1,107.84,0,87.83,87.83,0,0,1-107.84,0ZM96,120a32,32,0,1,1,32,32A32,32,0,0,1,96,120Zm97.76,66.41a79.66,79.66,0,0,0-36.06-28.75,48,48,0,1,0-59.4,0,79.66,79.66,0,0,0-36.06,28.75,88,88,0,1,1,131.52,0Z"/>' /* user-circle-duotone */};

var css=[
/* শুধু আইকন glyph: চারপাশে border/tile/box/background নেই (container অপরিবর্তিত) */
'#appRail button.ri:not(.rail-brand),.gn-ico,.gn-ico.gi{background:transparent!important;border:0!important;box-shadow:none!important;outline:none!important}',
'#appRail button.ri.active{background:transparent!important;border:0!important;box-shadow:none!important}',
'.gn-item.active .gn-ico.gi{background:transparent!important;box-shadow:none!important}',
'.guide-glow{box-shadow:none!important;filter:drop-shadow(0 0 6px rgba(250,204,21,.9))}',
'.is-glyph{display:inline-grid;place-items:center;width:24px;height:24px;font-size:21px;line-height:1}',
'.is-glyph svg{width:23px;height:23px;fill:currentColor}',
'.is-glossy svg{filter:drop-shadow(0 2px 2.5px rgba(0,0,0,.35))}',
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
 if(setId==='phosphor')return '<span class="is-glyph" aria-hidden="true" style="color:'+(COLOR[key]||'#888')+'"><svg viewBox="0 0 256 256" fill="currentColor">'+(PHOS[key]||'')+'</svg></span>';
 if(setId==='geo')return '<span class="is-glyph" aria-hidden="true" style="color:'+(COLOR[key]||'#888')+'">'+(GEO[key]||'●')+'</span>';
 if(setId==='glossy')return '<span class="is-glyph is-glossy" aria-hidden="true">'+glossySVG(key)+'</span>';
 return null; /* line = original */
}
function setGlyph(host,setId,key){
 if(!originals.has(host))originals.set(host,host.innerHTML);
 var dot=host.querySelector('.guide-new-dot');
 var html=glyphHTML(setId,key);
 host.innerHTML=(html===null?originals.get(host):html);
 if(dot&&!host.querySelector('.guide-new-dot'))host.appendChild(dot);
 if(setId==='line')host.style.color=COLOR[key]||'';
 else if(setId==='emoji'||setId==='glossy')host.style.color='';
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
  '<div class="iconset-hint">৬টা সম্পূর্ণ ভিন্ন design-এর সেট। একটায় চাপ দিলেই সাইডবারের সব আইকন সেই design-এ বদলে যাবে। পছন্দটা মনে থাকবে। / Six genuinely different designs. Tap one and every sidebar icon changes. Your choice is remembered.</div>'+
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
