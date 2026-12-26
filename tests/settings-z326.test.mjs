// z326 User Settings module: inventory, Appearance, voice outside, quota.
// Quota-zero: local file only, no network.
import fs from 'node:fs';import crypto from 'node:crypto';import zlib from 'node:zlib';import vm from 'node:vm';
import assert from 'node:assert';import test from 'node:test';
const DIR=new URL('../',import.meta.url).pathname;
const z133=fs.readFileSync('/home/hatch/workspace/github-push/z133-build.mjs','utf8');
const kp=z133.match(/readFileSync\('([^']+)','utf8'\)\)\.key/)[1];
const key=Buffer.from(JSON.parse(fs.readFileSync(kp,'utf8')).key,'base64');
const dec=s=>{const r=Buffer.from(s.trim(),'base64');const d=crypto.createDecipheriv('aes-256-gcm',key,r.subarray(0,12));d.setAuthTag(r.subarray(r.length-16));return Buffer.concat([d.update(r.subarray(12,r.length-16)),d.final()])};
const readDat=p=>zlib.gunzipSync(dec(fs.readFileSync(p,'utf8'))).toString('utf8');
const bundle=readDat(DIR+'js/bundle.dat'),admin=readDat(DIR+'js/admin.dat');
const seg=bundle.slice(bundle.indexOf('/* z326 User Settings module'),bundle.indexOf('/*__TURING_MODULE_BREAK__*/',bundle.indexOf('/* z326 User Settings module')));

test('version z326, pre-login clean, admin untouched marker',()=>{
 assert.match(fs.readFileSync(DIR+'js/ver.txt','utf8').trim(),/^2026\.12\.26z\d+$/,'version format');
 for(const f of ['index.html','js/s.js']){
  const t=fs.readFileSync(DIR+f,'utf8');
  assert(/2026\.12\.26z\d+/.test(t),f+' version');
  assert(!/Appearance|সব setting এক জায়গায়/.test(t),f+' pre-login settings text');
 }
 assert(!admin.includes('stgRoot'),'no user Settings leak into Admin');
 assert(!seg.includes('AdminPanel'),'settings module does not touch Admin Panel');
});

test('categories: Appearance renamed, no চেহারা/voice-search inside',()=>{
 for(const c of ['🎨 Appearance','🔔 Notification','👤 Profile ও account','☁️ Data ও Sync','❓ সাহায্য'])
  assert(seg.includes(c),c);
 assert(!seg.includes("'চেহারা'"),'no old category name');
 assert(seg.includes('Voice search Settings-এ নেই'),'voice outside stated');
 assert(!/entry\('stgVoice|ITQA_VOICE|voice-search\.js/.test(seg),'no voice entry/duplicate');
});

test('inventory: every setting moved once, no duplicate controls',()=>{
 const inv=seg.match(/inventory:\[([\s\S]*?)\]/)[1];
 const items=[...inv.matchAll(/'([a-z-]+)'/g)].map(m=>m[1]);
 assert.equal(new Set(items).size,items.length,'inventory unique');
 for(const k of ['theme','language','font','icon','custom-theme','sidebar','tag','downloads',
  'notification','password','backup','restore','cache','sync','guide','terms','faq','contact'])
  assert(items.includes(k),k);
 for(const sel of ["$('themeSel')","$('langSel')","$('fontSel')","$('iconSetBox')","$('thb')",
  "$('tnCard')","$('selfTagCard')","$('dlOpenBtn')","$('binOpenBtn')","$('pkgEntry')"])
  assert(seg.includes(sel),sel+' moved');
 assert(seg.includes("closest('.stg-item')"),'wrap guard prevents duplicates');
 assert(!bundle.includes('stgStudyBody'),'no study category body');
 assert(bundle.includes("getElementById('stgAccountBody')"),'package injector re-homed');
});

test('account clean + search aliases + exact targets',()=>{
 assert(seg.includes("card.id='settingsAccountCard'"),'account Settings card');
 assert(seg.includes('acct.insertBefore(card,terms)'),'Settings before Terms, Contact stays below Terms');
 assert(bundle.includes("anchor = terms || title"),'z325 contact position preserved');
 for(const kw of ['Settings সেটিংস','থিম ভাষা ফন্ট','password পাসওয়ার্ড','যোগাযোগ contact'])
  assert(seg.includes(kw),kw);
 assert(seg.includes('window.ITQA_SETTINGS={open:openSettings'),'deep-link api');
 assert(seg.includes('data-stg'),'target highlight');
 assert(bundle.includes("ensureTitle('sp-settings','⚙️ Settings')"),'panel title');
});

test('quota: no watch/poll; Additional Info 1 read/1 write only',()=>{
 assert(!/fetch\(|onSnapshot|setInterval|MutationObserver/.test(seg),'no watch/poll/fetch');
 assert.equal((seg.match(/getDoc\(/g)||[]).length,1,'one Additional Info read path');
 assert.equal((seg.match(/setDoc\(/g)||[]).length,1,'private Additional Info save only, no public gender write');
 assert.equal((seg.match(/deleteDoc\(/g)||[]).length,1,'Additional Info delete only');
 assert(seg.includes("addEventListener('itqa-auth'"),'organize on auth only');
});

test('guide/faq registry + syntax',()=>{
 new vm.Script(bundle);new vm.Script(admin);
 assert(seg.includes("id:'settings'"),'registry meta');
 assert(bundle.includes("ids:['unified-search-guide','additional-info-guide','settings-guide'"),'guide entry NEW');
 assert(/GUIDE_LATEST=\{version:'2026\.12\.26z\d+'/.test(bundle),'guide latest');
 assert(bundle.includes("ids:['unified-search-guide','additional-info-guide','settings-guide'"),'NEW glow');
 assert(!/adminconfig|firestore|endpoint|bot pattern|device binding|proofreading/i.test(seg),'secret scan');
});

test('z327 no duplicate Settings inside Settings (screenshot regression)',()=>{
 // cause: card sub-text contains "password", findBtn matched the card itself
 assert(seg.includes("bs[i].id==='settingsAccountCard'"),'findBtn excludes Settings card');
 assert(seg.includes("classList.contains('stg-entry')"),'findBtn excludes all stg entries');
 assert(seg.includes('stray.parentNode!==acct'),'stray card rescued back to Account');
 // exactly one creation site for the Account Settings card, none as Settings entry
 assert.equal((seg.match(/settingsAccountCard/g)||[]).length>=3,true,'card refs');
 assert(!/entry\('stgSettings'/.test(seg),'no Settings entry inside Settings');
 assert.equal((seg.match(/card\.id='settingsAccountCard'/g)||[]).length,1,'one card creation');
 // every entry id unique across all categories
 const ids=[...seg.matchAll(/entry\('([A-Za-z]+)'/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length,'entry ids unique: '+ids.join(','));
 // inventory has no self/settings item
 const inv=seg.match(/inventory:\[([\s\S]*?)\]/)[1];
 assert(!inv.includes("'settings'"),'inventory no self item');
});

test('z328 no পড়াশোনা category, atomic outward navigation',()=>{
 assert(!seg.includes("'study'"),'no study category');
 assert(!seg.includes('stgUsage'),'no usage duplicate entry');
 assert(seg.includes("wrap($('selfTagCard'),'account'"),'tag in Profile/account');
 assert(seg.includes("wrap($('dlOpenBtn'),'data'"),'downloads in Data/Sync');
 assert(!seg.includes("wrap($('intStreakCard')"),'streak not moved');
 assert(!seg.includes("wrap($('bdgGallery')"),'badge not moved');
 assert(bundle.includes("getElementById('stgAccountBody')"),'tag/package injectors account cat');
 assert(seg.includes('function hideSidebarNow()'),'hide helper');
 assert(seg.includes("classList.remove('menu')"),'expanded sidebar closes');
 assert(seg.includes("goOut('help')")&&seg.includes("goOut('account')"),'guide/profile atomic');
 assert((seg.match(/hideSidebarNow\(\)/g)||[]).length>=4,'terms/contact/guide/profile hide first');
 const cats=[...seg.matchAll(/\['([a-z]+)','/g)].map(m=>m[1]);
 assert.deepEqual(cats.slice(0,5),['appearance','notify','account','data','help'],'final categories');
});
