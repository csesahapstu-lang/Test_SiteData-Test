// z325 Contact retention 15 days: config single source, prune on open.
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
const DAY=86400000, NOW=Date.UTC(2026,11,26,12);

test('version z325, config 15 single source, no hard-coded 90 contact retention',()=>{
 assert.match(fs.readFileSync(DIR+'js/ver.txt','utf8').trim(),/^2026\.12\.26z\d+$/,'version format');
 assert.equal(bundle.split('contactKeepDays=15').length-1,1,'one definition');
 assert(!bundle.includes('contactKeepDays=90'),'no 90 config');
 assert(!bundle.includes('contactKeepDays || 90'),'no 90 fallback');
 assert(!/90 \* 86400000/.test(bundle),'no 90d cleanup literal');
 assert(!bundle.includes('যোগাযোগের বার্তা ও উত্তর সর্বোচ্চ ৯০'),'terms bn no 90');
 assert(!bundle.includes('Contact messages and replies up to 90'),'terms en no 90');
 assert(!bundle.includes('থাকে ৯০ দিন'),'guide bn no 90');
 assert(!bundle.includes('kept 90 days'),'guide en no 90');
 assert(!admin.includes('বার্তা ৯০ দিন থাকে'),'admin guide no 90');
});

test('Guide/FAQ/Terms/Admin Guide placeholders from same config',()=>{
 assert(bundle.includes('যোগাযোগের বার্তা ও উত্তর সর্বোচ্চ {contactKeepDays} দিন'),'terms bn placeholder');
 assert(bundle.includes('Contact messages and replies up to {contactKeepDays} days'),'terms en placeholder');
 assert(bundle.includes('থাকে {contactKeepDays} দিন'),'guide bn placeholder');
 assert(bundle.includes('kept {contactKeepDays} days'),'guide en placeholder');
 assert(bundle.includes('বার্তা ও উত্তর সর্বোচ্চ {contactKeepDays} দিন থাকে'),'faq/guide registry placeholder');
 assert(admin.includes('সর্বোচ্চ {contactKeepDays} দিন থাকে'),'admin guide placeholder');
 assert(bundle.includes('function fillLim(t)'),'terms render fill');
 assert(admin.includes('function apFillLim(t)'),'admin guide render fill');
 assert(bundle.includes('body=fill(strip(p.slice(k+5)))'),'guide sections fill');
});

test('prune: 14d kept, 15d+ expired, reply own age, orphan fresh reply kept',()=>{
 new vm.Script(bundle);new vm.Script(admin);
 const seg=bundle.slice(bundle.indexOf('/* z323 Guide tabs'));
 const store={};
 const sandbox={console,localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},
  document:{createElement:()=>({set innerHTML(v){this._v=v},get textContent(){return String(this._v||'').replace(/<[^>]+>/g,' ')}}),
   getElementById:()=>null,addEventListener:()=>{},readyState:'complete'},
  window:{},HELP:{bn:{html:''},en:{html:''}},MutationObserver:class{observe(){}},setTimeout,clearTimeout};
 sandbox.window=sandbox;vm.createContext(sandbox);
 vm.runInContext(seg.replace(/if\(document\.readyState[\s\S]*?else watch\(\);/g,''),sandbox);
 assert.equal(sandbox.ITQA_LIMITS.contactKeepDays,15);
 // behaviour: extract real contactPrune from bundle, stub limits from config
 const a=bundle.indexOf('  function contactPrune(doc, now) {');
 const b2=bundle.indexOf('  function loadContact(force) {');
 assert(a>0&&b2>a,'prune fn found');
 const prune=new Function('contactLimits',
   bundle.slice(a,b2)+';return contactPrune;')(()=>({keepDays:sandbox.ITQA_LIMITS.contactKeepDays}));
 // 14d sent + reply kept
 let doc={sent:[{id:'a',cat:'অন্যান্য',text:'hello',at:NOW-14*DAY}],
   replies:{a:{text:'reply',at:NOW-14*DAY}},states:{a:'replied'}};
 assert.equal(prune(doc,NOW),false,'14d unchanged');
 assert.equal(doc.sent[0].text,'hello');assert.equal(doc.replies.a.text,'reply');
 // exactly 15d: both expired, removed
 doc={sent:[{id:'a',cat:'অন্যান্য',text:'hello',at:NOW-15*DAY}],
   replies:{a:{text:'reply',at:NOW-15*DAY}},states:{a:'replied'}};
 assert.equal(prune(doc,NOW),true,'15d changed');
 assert.equal(doc.sent.length,0);assert.deepEqual(doc.replies,{});assert.deepEqual(doc.states,{});
 // 16d sent, 1d reply: sent text stripped, reply kept
 doc={sent:[{id:'a',cat:'প্রশ্নে ভুল',text:'secret',at:NOW-16*DAY}],
   replies:{a:{text:'fresh reply',at:NOW-1*DAY}},states:{a:'replied'}};
 prune(doc,NOW);
 assert.equal(doc.sent.length,1);assert.equal(doc.sent[0].text,'');
 assert.equal(doc.sent[0].expired,1);assert.equal(doc.replies.a.text,'fresh reply');
 // orphan fresh reply (sent already pruned earlier): placeholder kept
 doc={sent:[],replies:{z:{text:'solved',at:NOW-1*DAY}},states:{}};
 prune(doc,NOW);
 assert.equal(doc.sent.length,1);assert.equal(doc.sent[0].text,'');
 assert.equal(doc.replies.z.text,'solved');
 assert(bundle.includes('এই বার্তার মেয়াদ শেষ'),'expired placeholder text');
});

test('admin cleanup bounded, task guard, Data OFF no delete',()=>{
 assert(bundle.includes('function contactRetentionClean(rows)'),'cleanup fn');
 assert(bundle.includes('if (writes >= 20)'),'bounded 20 writes');
 assert(bundle.includes("x.taskStatus === 'open' || x.taskStatus === 'in-progress'"),'open task guard');
 assert(bundle.includes("fields.text = ''; fields.expired = 1;"),'strip expired text');
 assert(bundle.includes('fields.taskCat')&&bundle.includes('fields.taskUid')&&bundle.includes('fields.taskName'),'fingerprint kept');
 assert(bundle.includes('contactAdminDataOff()'),'data off guard');
 assert(bundle.includes('msgOld || !p.body'),'card hides expired body');
 assert(bundle.includes('x.reply && !repOld'),'card hides expired reply');
 assert(bundle.includes('contactRetentionClean(snapList(snap))'),'cleanup on inbox/task open');
 const cseg=bundle.slice(bundle.indexOf('function contactRetentionClean')-4000,bundle.indexOf('function contactRetentionClean')+6000);
 assert(!cseg.includes('onSnapshot'),'no watch in contact cleanup');
});

test('Account/Sync Contact card sits right below Terms card, search aliases present',()=>{
 assert.match(bundle,/id = 'contactAccountCard'/);
 assert.match(bundle,/host\.querySelector\('#termsCard'\)/);
 assert.match(bundle,/insertBefore\(wrap, anchor\.nextSibling\)/);
 assert.ok(!/host\.appendChild\(wrap\)/.test(bundle.slice(bundle.indexOf('function injectFeedback'),bundle.indexOf('function injectFeedback')+2000)));
 assert.match(bundle,/aria-label="যোগাযোগ contact সমস্যা জানান feedback"/);
 assert.match(bundle,/\{ id: 'contact', label: '✉️ যোগাযোগ \/ সমস্যা জানান', api: \[\['ITQA_CONTACT', 'open'\]\], kw: 'যোগাযোগ contact সমস্যা জানান feedback মতামত' \}/);
 assert.match(bundle,/setTimeout\(injectGuideCard,900\);setTimeout\(injectGuideCard,2500\);/);
 assert.match(bundle,/Account \/ Sync-এ 📜 শর্তাবলী card-এর ঠিক নিচে/);
});
