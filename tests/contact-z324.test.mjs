// z324 Contact + Task: existing feedback inbox merge, no new Rules.
// Quota-zero: শুধু local file, network নয়।
import fs from 'node:fs';import crypto from 'node:crypto';import zlib from 'node:zlib';import vm from 'node:vm';
import assert from 'node:assert';import test from 'node:test';
const DIR=new URL('../',import.meta.url).pathname;
const z133=fs.readFileSync('/home/hatch/workspace/github-push/z133-build.mjs','utf8');
const kp=z133.match(/readFileSync\('([^']+)','utf8'\)\)\.key/)[1];
const key=Buffer.from(JSON.parse(fs.readFileSync(kp,'utf8')).key,'base64');
const dec=s=>{const r=Buffer.from(s.trim(),'base64');const d=crypto.createDecipheriv('aes-256-gcm',key,r.subarray(0,12));d.setAuthTag(r.subarray(r.length-16));return Buffer.concat([d.update(r.subarray(12,r.length-16)),d.final()])};
const readDat=p=>zlib.gunzipSync(dec(fs.readFileSync(p,'utf8'))).toString('utf8');
const bundle=readDat(DIR+'js/bundle.dat'),admin=readDat(DIR+'js/admin.dat');
const userSeg=bundle.slice(bundle.indexOf('/* ---------- ✉️ যোগাযোগ'),bundle.indexOf('/* ---------- 🚩 প্রশ্ন report'));
const adminSeg=bundle.slice(bundle.indexOf('/* ---------- ২) ✉️ যোগাযোগ inbox'),bundle.indexOf('/* ---------- ৩) 🚩 প্রশ্ন report'));
const guideSeg=bundle.slice(bundle.indexOf('/* z324 Contact:'),bundle.indexOf('/* z326 User Settings module'));

test('version z324, pre-login clean',()=>{
 assert.match(fs.readFileSync(DIR+'js/ver.txt','utf8').trim(),/^2026\.12\.26z\d+$/,'version format');
 for(const f of ['index.html','js/s.js']){
  const t=fs.readFileSync(DIR+f,'utf8');
  assert(/2026\.12\.26z\d+/.test(t),f);
  assert(!/যোগাযোগ \/ সমস্যা|contactModal|ITQA_CONTACT/.test(t),f+' pre-login contact text');
 }
});
test('both entries, same single form',()=>{
 assert(userSeg.includes("host.querySelector('#r2FeedbackBtn')"),'account card');
 assert(userSeg.includes('openContact();'),'account opens form');
 assert(guideSeg.includes("card.id='gdContactCard'"),'guide card');
 assert(guideSeg.includes('window.ITQA_CONTACT.open()'),'guide same form');
 assert.equal(bundle.split("m.id = 'contactModal'").length-1,1,'one form only');
 assert(!bundle.includes('💬 মতামত / Feedback পাঠান</button>'),'old feedback button gone');
});
test('form categories, caps, honest screenshot, Data OFF',()=>{
 for(const c of ['লগইন সমস্যা','প্রশ্নে ভুল','পেমেন্ট / প্যাকেজ','অন্যান্য'])assert(userSeg.includes(c),c);
 assert(userSeg.includes('contactPerDay=5')||guideSeg.includes('contactPerDay=5'),'per day limit');
 assert(guideSeg.includes('contactMsgMax=950')&&guideSeg.includes('contactKeepDays=15'),'limits config');
 assert(userSeg.includes('sentToday >= lim.perDay'),'spam cap enforced');
 assert(userSeg.includes('text.length < 5'),'min length');
 assert(userSeg.includes('Screenshot যোগের ব্যবস্থা এখনো নেই'),'honest screenshot note');
 assert(!userSeg.includes('type="file"'),'no dead attach');
 assert(userSeg.includes('contactDataOff()'),'data off guard');
 assert(userSeg.includes('Data OFF আছে'),'data off message');
});
test('existing feedback collection + own contact doc, no Gmail',()=>{
 assert(userSeg.includes("fs.collection(c.fdb, 'feedback')"),'feedback collection');
 assert(userSeg.includes("status: 'new', createdAt: at"),'rules-exact create fields');
 assert(userSeg.includes("'users', uid, 'data', 'contact'"),'own contact doc');
 assert(!/gmail|@gmail|email/.test(userSeg.replace('ব্যক্তিগত Gmail বা ফোন নম্বর এখানে দেখানো হয় না','')),'no gmail in user seg');
 assert(!/@gmail|\.email/.test(adminSeg),'no gmail in admin seg');
 assert(userSeg.includes('উত্তর দেওয়া হয়েছে')&&userSeg.includes('দেখা হয়েছে')&&userSeg.includes('সমাধান হয়েছে'),'status labels');
});
test('admin inbox: rename, aliases, paginated, reply/seen/resolved/delete',()=>{
 assert(admin.includes("['feedback', '✉️ যোগাযোগ inbox']"),'admin card rename');
 assert(admin.includes("['contacttask', '📌 যোগাযোগ Task']"),'task card');
 assert(admin.includes('যোগাযোগ contact সমস্যা মতামত feedback inbox'),'search aliases');
 assert(admin.includes('task কাজ যোগাযোগ contact todo'),'task aliases');
 assert(adminSeg.includes('fs.limit(50)'),'inbox paginated 50');
 assert(!adminSeg.includes('onSnapshot'),'no watch');
 assert(adminSeg.includes('data-fbreply')&&adminSeg.includes('data-fbseen')
  &&adminSeg.includes('data-fbresolved')&&adminSeg.includes('data-fbdel'),'actions');
 assert(adminSeg.includes("log('contact-reply'"),'admin log');
 assert(admin.includes('taskStatus')&&admin.includes('getCountFromServer'),'unread/task count query');
});
test('task link/fingerprint, complete auto-reply, no duplicate, reopen',()=>{
 assert(adminSeg.includes('📌 Task-এ যোগ করুন'),'add task button');
 assert(adminSeg.includes("taskStatus: 'open'"),'task open');
 assert(adminSeg.includes('taskDue')&&adminSeg.includes('taskPriority')&&adminSeg.includes('taskNote'),'due/priority/note');
 assert(adminSeg.includes("fs.where('taskStatus', 'in', ['open', 'in-progress'])"),'task list query');
 assert(adminSeg.includes('আপনার জানানো সমস্যাটার সমাধান হয়েছে'),'solved bn');
 assert(adminSeg.includes('Your reported problem has been solved'),'solved en');
 assert(adminSeg.includes('var already = !!x.taskSolvedMsgAt'),'dedupe guard');
 assert(adminSeg.includes('if (!already) { fields.reply = solved'),'no duplicate solved message');
 assert(adminSeg.includes("if (x.taskStatus === 'done') fields.taskStatus = 'open'"),'reopen task');
 assert(adminSeg.includes('data-taskcancel')&&adminSeg.includes('data-taskedit')
  &&adminSeg.includes('data-taskstatus'),'edit/cancel/status');
 // fingerprint = feedback doc uid+name, never email
 assert(adminSeg.includes('x.name')&&adminSeg.includes('x.uid'),'fingerprint uid+username');
});
test('guide entry + auto-FAQ registry + secret scan',()=>{
 assert(guideSeg.includes("id:'contact'"),'registry meta');
 assert(bundle.includes("ids:['unified-search-guide','additional-info-guide','settings-guide','contact-guide'"),'NEW glow');
 assert(guideSeg.includes('{contactPerDay}')&&guideSeg.includes('{contactMsgMax}'),'limit placeholders');
 const banned=['adminconfig','firestore','endpoint','api key','bot pattern','device binding','2fa','otp','github','vercel','proofreading','chunk','gate','collection','quota','gmail.com','@gmail'];
 const text=guideSeg.toLowerCase();
 for(const w of banned)assert(!text.includes(w),'banned: '+w);
});
test('syntax + registry mock: contact adds 9 FAQ',()=>{
 new vm.Script(bundle);new vm.Script(admin);
 const seg=bundle.slice(bundle.indexOf('/* z323 Guide tabs'));
 const store={};
 const sandbox={console,localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},
  document:{createElement:()=>({set innerHTML(v){this._v=v},get textContent(){return String(this._v||'').replace(/<[^>]+>/g,' ')}}),
   getElementById:()=>null,addEventListener:()=>{},readyState:'complete'},
  window:{},HELP:{bn:{html:''},en:{html:''}},MutationObserver:class{observe(){}},setTimeout,clearTimeout};
 sandbox.window=sandbox;vm.createContext(sandbox);
 vm.runInContext(seg.replace(/if\(document\.readyState[\s\S]*?else watch\(\);/g,''),sandbox);
 assert.equal(sandbox.ITQA_FAQ.count(),945); // unified-search chunk আলাদা, runtime defer register
 assert.equal(sandbox.ITQA_LIMITS.contactPerDay,5);
 const units=sandbox.ITQA_FAQ.units;
 const contact=units.find(u=>u[1].includes('যোগাযোগ'));
 assert(contact,'contact unit');
 assert(units.some(u=>u[1].includes('Settings')),'settings unit');
 assert(units.some(u=>u[1].includes('Additional Info')),'additional info unit');
 assert(bundle.includes("id:'unified-search'"),'unified search registered (আলাদা chunk)');
 assert.equal(contact[2].length,9);
});

test('Guide/Terms/FAQ copy-restricted, inputs/contact/admin exempt', () => {
  assert.ok(bundle.includes('#guideRoot,#termsModal'));
  assert.ok(bundle.includes("var QSEL='body,#list,"));
  assert.ok(bundle.includes('body input,body textarea,body select'));
  assert.ok(!bundle.includes('#sp-blog,.blog-post'));
  assert.ok(!bundle.includes('#contactModal,#contactModal *'));
  assert.ok(!bundle.includes('#sp-blog,.blog-post,#guideRoot,.gd-sec,.prfov'));
  assert.ok(bundle.includes('[contenteditable="true"],.prfov,.apov'));
  assert.ok(bundle.includes('isAdmCopy'));
});
