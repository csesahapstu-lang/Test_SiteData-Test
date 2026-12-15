/* গাইডে নতুন ফিচারের বিবরণ — নতুন ফিচার যোগ হলেই এখানে সুন্দর করে লিখতে হবে,
   যাতে নতুন ইউজার পড়ে বুঝতে পারে। (SUBRATA-র স্থায়ী নিয়ম, 2026-12-15) */
(function(){
'use strict';
var GUIDES=window.GUIDE_FEATURES=window.GUIDE_FEATURES||[];
if(typeof window.addGuideFeature!=='function'){
 window.addGuideFeature=function(f){if(f&&f.id&&!GUIDES.some(function(g){return g.id===f.id}))GUIDES.push(f)}}

/* ---------- ১. খোলার সময় লোগো ও লোডিং ---------- */
window.addGuideFeature({id:'splash-loading',
bn:'<h3>✨ অ্যাপ খোলার সময়: লোগো ও লোডিং (নতুন)</h3>'+
'<p>ওয়েবসাইট বা অ্যাপ খুললেই প্রথমে <b>TURING</b> লোগোর অ্যানিমেশন দেখা যাবে, তারপর <b>১% থেকে ১০০%</b> পর্যন্ত লোডিং বার।</p><ul>'+
'<li>শতাংশ আসল লোড অনুযায়ী বাড়ে — লগইন যাচাই আর প্রশ্ন লোড শেষ হলেই ১০০% হয়ে নিজে থেকে ভেতরে ঢুকে যাবে।</li>'+
'<li>কোনো ফাইলের নাম দেখানো হয় না, শুধু “প্রশ্ন লোড হচ্ছে… ৪৫%” ধরনের লেখা ও বার থাকে।</li>'+
'<li>আগে থেকে ডেটা ডিভাইসে থাকলে পুরোটা প্রায় দেড় সেকেন্ডেই শেষ হয়। ইন্টারনেট ধীর হলে একটু বেশি সময় লাগতে পারে — আটকে গেলে নিজে থেকে ছেড়ে দেবে, ভয় নেই।</li>'+
'<li>লোড ব্যর্থ হলে বাংলায় কারণ ও <b>আবার চেষ্টা</b> বাটন আসবে।</li></ul>',
en:'<h3>✨ Opening: logo &amp; loading (new)</h3>'+
'<p>When the website or app opens, first the <b>TURING</b> logo animation plays, then a loading bar from <b>1% to 100%</b>.</p><ul>'+
'<li>The percentage follows real loading — it reaches 100% only when login check and question loading finish, then opens by itself.</li>'+
'<li>No file names are shown, only text like “Loading questions… 45%” with the bar.</li>'+
'<li>With data already on the device the whole thing takes about a second and a half. Slow internet may take a little longer — it releases by itself if stuck.</li>'+
'<li>If loading fails, a Bengali message with a <b>retry</b> button appears.</li></ul>'});

/* ---------- ২. T বাটন ও লজিক পাজল ---------- */
window.addGuideFeature({id:'sidebar-t-logic',
bn:'<h3>🧩 সাইডবারের T বাটন ও লজিক পাজল (নতুন)</h3><ul>'+
'<li>সাইডবারের একদম উপরের <b>T</b> আইকনে চাপ দিলে পুরো সাইডবার <b>বন্ধ</b> হবে, আবার চাপ দিলে <b>খুলবে</b>। বড় স্ক্রিন আর মোবাইল দুটোতেই কাজ করে। সাইডবার খোলা থাকলে T-এর জায়গায় <b>✕</b> দেখায়।</li>'+
'<li>পড়ার জায়গা বড় করে দেখতে চাইলে সাইডবার বন্ধ করে নিন, দরকার হলে T চেপে আবার খুলুন।</li>'+
'<li>সাইডবারের <b>লজিক পাজল</b> চাপলে পাজল মডিউল খুলবে, আবার চাপলে বন্ধ হবে। উত্তর বেছে নিন, তারপর <b>পরের পাজল</b> চেপে নতুন পাজলে যান।</li></ul>',
en:'<h3>🧩 Sidebar T button &amp; logic puzzle (new)</h3><ul>'+
'<li>Tap the <b>T</b> icon at the very top of the sidebar to <b>close</b> the whole sidebar, tap again to <b>open</b> it. Works on big screens and mobile. While open it shows <b>✕</b> instead of T.</li>'+
'<li>Close the sidebar for a bigger reading area; tap T again when you need it.</li>'+
'<li>Tap <b>Logic Puzzle</b> in the sidebar to open the puzzle module, tap again to close. Pick an answer, then tap <b>next puzzle</b> for a new one.</li></ul>'});

/* ---------- ৩. সাম্প্রতিক সার্কুলার ও পরীক্ষা ---------- */
window.addGuideFeature({id:'circulars-guide',
bn:'<h3>📢 সাম্প্রতিক সার্কুলার ও পরীক্ষা (নতুন)</h3>'+
'<p>সরকারি চাকরির সার্কুলার আর ব্যাংকের পরীক্ষার খবর এখন অ্যাপের ভেতরেই পাবেন — নিজে থেকে প্রতিদিন দুইবার হালনাগাদ হয়।</p><ol>'+
'<li>সাইডবারের <b>সাম্প্রতিক সার্কুলার ও পরীক্ষা</b> খুলুন।</li>'+
'<li>উপরে <b>সব / সার্কুলার / পরীক্ষা</b> চিপ দিয়ে ভাগ করে দেখুন। প্রতিটা কার্ডে ধরন লেখা থাকে: সার্কুলার, পরীক্ষা, অ্যাডমিট কার্ড, ফলাফল বা ভাইভা। IT-সংশ্লিষ্ট হলে আলাদা ব্যাজও দেখায়।</li>'+
'<li>আবেদনের শেষ তারিখ থাকলে “আর ৫ দিন বাকি” এভাবে দিন গুনে দেখায়।</li>'+
'<li>কার্ডে চাপ দিলে <b>অফিসিয়াল নোটিশ</b> খুলবে। আবেদনের আগে অবশ্যই অফিসিয়াল নোটিশ নিজে যাচাই করে নিন — এই তালিকা Teletalk Alljobs ও Bangladesh Bank-এর তথ্য থেকে নিজে থেকে তৈরি হয়, মাঝে মাঝে দেরি হতে পারে।</li>'+
'<li>উপরে “শেষ update”-এর সময় দেখা যায়, কতটা তাজা তথ্য বুঝতে ওটা দেখুন।</li></ol>',
en:'<h3>📢 Recent circulars &amp; exams (new)</h3>'+
'<p>Government job circulars and bank exam news are now inside the app — updated automatically twice a day.</p><ol>'+
'<li>Open <b>সাম্প্রতিক সার্কুলার ও পরীক্ষা</b> (Recent circulars &amp; exams) in the sidebar.</li>'+
'<li>Use the <b>All / Circulars / Exams</b> chips to filter. Each card shows its type: circular, exam, admit card, result or viva, with a badge for IT-related posts.</li>'+
'<li>Where there is an application deadline, it counts down in Bengali, e.g. “5 days left”.</li>'+
'<li>Tapping a card opens the <b>official notice</b>. Always verify the official notice yourself before applying — this list is built automatically from Teletalk Alljobs and Bangladesh Bank information and can occasionally lag.</li>'+
'<li>The “last update” time at the top shows how fresh the list is.</li></ol>'});

/* ---------- ৪. ইউজার প্যানেল, প্রাইভেসি ও সবুজ ডট ---------- */
window.addGuideFeature({id:'user-panel-privacy',
bn:'<h3>👤 ইউজার প্যানেল, নাম-ছবি ও সবুজ ডট (নতুন)</h3><ol>'+
'<li>সাইডবারের <b>Account / Sync</b> খুলুন — উপরে আপনার <b>ইউজার প্যানেল</b>: ছবি (না থাকলে নামের প্রথম অক্ষর), নাম ও ইমেইল।</li>'+
'<li>নাম লিখে <b>নাম সেভ</b> করুন (২–৩০ অক্ষর)। <b>ছবি যোগ / বদলান</b> চেপে নিজের ছবি দিন, চাইলে মুছেও ফেলতে পারবেন।</li>'+
'<li><b>দৈনিক পরীক্ষায়</b> আর আলাদা করে নাম চাওয়া হয় না — প্যানেলের নামটাই “পরীক্ষার্থী: …” হিসেবে দেখায় ও ড্যাশবোর্ডে ওঠে।</li>'+
'<li><b>প্রাইভেসি:</b> অন্য ইউজাররা শুধু আপনার <b>ইউজারনেম ও ছবি</b> দেখতে পাবেন — আপনার <b>Gmail অন্য কারো কাছে দেখা যাবে না</b>। নিজের ইমেইল শুধু নিজের প্যানেলেই দেখায়।</li>'+
'<li>নামের পাশে <b>সবুজ ডট</b> জ্বললে বুঝবেন ওই ইউজার এখনই অ্যাক্টিভ আছেন। ডট না থাকলে “কতক্ষণ আগে অ্যাক্টিভ ছিল” লেখা থাকে।</li></ol>',
en:'<h3>👤 User panel, name &amp; photo, green dot (new)</h3><ol>'+
'<li>Open <b>Account / Sync</b> in the sidebar — your <b>user panel</b> is at the top: photo (or initials), name and email.</li>'+
'<li>Type your name and tap <b>Save name</b> (2–30 characters). Tap <b>Add / change photo</b> to set your picture; you can also remove it.</li>'+
'<li>The <b>daily exam</b> no longer asks for a name separately — your panel name shows as the examinee and appears on the dashboard.</li>'+
'<li><b>Privacy:</b> other users see only your <b>username and photo</b> — your <b>Gmail is never shown to anyone else</b>. Your email appears only in your own panel.</li>'+
'<li>A <b>green dot</b> beside a name means that user is active right now. Without the dot, it shows how long ago they were active.</li></ol>'});

/* ---------- ৫. অ্যালগরিদম ল্যাব ভিডিও সেভ ---------- */
window.addGuideFeature({id:'lab-video-save',
bn:'<h3>🎬 অ্যালগরিদম ল্যাব: অ্যানিমেশন ভিডিও সেভ (নতুন)</h3>'+
'<p>অ্যালগরিদম ল্যাবের পুরো অ্যানিমেশন ভিডিও বানিয়ে ডিভাইসে সেভ রাখতে পারবেন, পরে বারবার স্লো মোশনে দেখার জন্য।</p><ol>'+
'<li>সাইডবার থেকে <b>অ্যালগরিদম ল্যাব</b> খুলে একটা টপিক বাছুন। Graph-এর নিচে <b>🎬 ভিডিও সেভ করো</b> অংশ পাবেন।</li>'+
'<li><b>ডিউরেশন</b> স্লাইডারে <b>১০ থেকে ৩০ সেকেন্ড</b> বেছে নিন। পুরো অ্যানিমেশন শুরু থেকে শেষ ওই সময়ের মধ্যে সাজিয়ে ভিডিও হবে — ছোট হলে ধীরে, বড় হলে দ্রুত।</li>'+
'<li><b>ভিডিও সেভ করো</b> চাপুন, progress দেখাবে, চাইলে বাতিলও করা যায়। ফরম্যাট প্রথমে <b>MP4</b>; ডিভাইসে MP4 বানানো না গেলে যেই ফরম্যাট সাপোর্ট করে (MKV/WebM) সেটাই হবে, আসল ফরম্যাট জানিয়ে দেবে।</li>'+
'<li>ভিডিওর নাম হবে <b>টপিকের নাম + তারিখ-সময়</b>, যেমন <b>Bubble_2026-12-15_22-48-55.mp4</b>।</li>'+
'<li>সেভ করা ভিডিও তালিকা থেকে চালান, <b>স্লো মোশন ০.২৫x / ০.৫x / ০.৭৫x / ১x</b> বেছে নিন, loop-ও চালু করা যায়।</li>'+
'<li><b>মেয়াদ:</b> অ্যাপের ভেতরের কপি <b>মাত্র ৩ দিন</b> থাকে (“আর ২ দিন থাকবে” দেখায়), তারপর নিজে মুছে যায়। আগেই মুছতে চাইলে <b>🗑 ডিলিট</b> বাটন আছে।</li>'+
'<li>চিরদিন রাখতে <b>📁 ফাইল ম্যানেজারে সেভ করো</b> চাপুন — ওই কপির কোনো মেয়াদ নেই।</li>'+
'<li><b>ভিডিওর কিছুই ক্লাউডে যায় না</b> — সব আপনার ডিভাইসেই থাকে, ইন্টারনেট ছাড়াই চলবে।</li>'+
'<li>কখনো ভিডিও বানানো না গেলে error-এর পাশে ছোট কোড দেখাবে (যেমন <b>R-EMPTY-WebM</b>) — ওটা জানালে ঠিক কোন ধাপে সমস্যা বোঝা যাবে।</li></ol>',
en:'<h3>🎬 Algorithm Lab: save animation as video (new)</h3>'+
'<p>Save the whole Algorithm Lab animation as a video on your device, to watch again and again in slow motion.</p><ol>'+
'<li>Open <b>Algorithm Lab</b> from the sidebar and pick a topic. The <b>🎬 Save video</b> card sits under the graph.</li>'+
'<li>Choose a <b>duration of 10 to 30 seconds</b> on the slider. The whole animation, start to finish, is fitted into that time — slowed down if short, sped up if long.</li>'+
'<li>Tap <b>Save video</b>; progress is shown and you can cancel. Format is <b>MP4</b> first; if your device cannot make MP4, it uses a supported format (MKV/WebM) and tells you which.</li>'+
'<li>The file name is <b>topic + date-time</b>, e.g. <b>Bubble_2026-12-15_22-48-55.mp4</b>.</li>'+
'<li>Play saved videos from the list with <b>slow motion 0.25x / 0.5x / 0.75x / 1x</b>, and loop if you like.</li>'+
'<li><b>Expiry:</b> the in-app copy lasts <b>only 3 days</b> (it shows how many days remain), then deletes itself. Use the <b>🗑 delete</b> button to remove it sooner.</li>'+
'<li>To keep it forever, tap <b>📁 Save to file manager</b> — that copy never expires.</li>'+
'<li><b>Nothing about the video goes to the cloud</b> — it stays on your device and plays offline.</li>'+
'<li>If a video ever fails, a small code appears beside the error (e.g. <b>R-EMPTY-WebM</b>) — sharing that code shows exactly which step failed.</li></ol>'});
})();
