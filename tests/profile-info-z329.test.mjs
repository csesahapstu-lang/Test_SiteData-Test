// z330 Profile (gender fully private) ও account + Additional Info / User Info.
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

test('version z330, pre-login clean, admin untouched',()=>{
 assert.match(fs.readFileSync(DIR+'js/ver.txt','utf8').trim(),/^2026\.12\.26z\d+$/,'version format');
 for(const f of ['index.html','js/s.js']){
  const t=fs.readFileSync(DIR+f,'utf8');
  assert(/2026\.12\.26z\d+/.test(t),f);
  assert(!/Additional Info|Profile ও account|শিক্ষাগত যোগ্যতা/.test(t),f+' pre-login clean');
 }
 assert(!admin.includes('stgAdditionalPage'),'no Admin leak');
 new vm.Script(bundle);new vm.Script(admin);
});

test('Profile ও account order, no Security heading/device card',()=>{
 assert(seg.includes("['account','👤 Profile ও account'"),'category renamed');
 assert(!seg.includes("'👤 Account ও security'"),'old category gone');
 for(const id of ['stgProfile','stgAdditionalInfo'])
  assert(seg.includes(id),id);
 assert(seg.includes("['profile','tag','package','additional-info','password']"),'order');
 assert(!seg.includes('Security (আলাদা অংশ)'),'no security heading');
 assert(!seg.includes("d.id='stgDeviceInfo'"),'no device card');
 
});

test('Additional Info fields, gender Male/Female only, no exam date',()=>{
 for(const id of ['aiDegree','aiSubject','aiInstitution','aiYear','aiResult','aiDistrict','aiDuration','aiStatus','aiLanguage','aiSave','aiBack'])
  assert(seg.includes(id),id);
 assert(seg.includes('data-ai-gender="Male"')&&seg.includes('data-ai-gender="Female"'),'male female');
 assert(!seg.includes('বলতে চাই না'),'no prefer-not option');
 assert.equal((seg.match(/data-ai-gender=/g)||[]).length,2,'exactly two gender buttons');
 assert(!seg.includes('showGender')&&!seg.includes('data-ai-show')&&!seg.includes('অন্যদের দেখাবেন'),'no show-to-others toggle');
 assert(!/aiExam|পরীক্ষার তারিখ.*input/.test(seg),'no exam date field');
 const districts=seg.match(/AI_DISTRICTS=\[([^\]]+)\]/)[1].match(/'[^']+'/g);
 assert.equal(districts.length,64,'64 districts');
});

test('private save quota, gender private like everything else',()=>{
 assert(seg.includes("'users',C.uid,'data','additionalInfo'"),'private doc');
 assert.equal((seg.match(/getDoc\(/g)||[]).length,1,'max 1 read path');
 assert(seg.includes('aiCache.uid===C.uid'),'cache 0 read');
 assert(seg.includes('aiDataOff()'),'data off guard');
 const aiSeg=seg.slice(seg.indexOf('/* z330 Additional Info'),seg.indexOf('function organize(){'));
 assert(!aiSeg.includes('publicProfiles'),'Additional Info never touches publicProfiles');
 assert(seg.includes('gender:aiGender,updatedAt'),'gender saved in private doc only');
 assert(!/onSnapshot|setInterval|MutationObserver/.test(seg),'no watch poll observer');
 for(const f of ['degree','district','studyDuration'])
  assert(!new RegExp("publicProfiles[^;]*"+f).test(seg),f+' never public');
});

test('guide faq terms search aliases',()=>{
 assert(bundle.includes("id:'additional-info'"),'registry meta');
 assert(bundle.includes("ids:['unified-search-guide','additional-info-guide'"),'guide NEW');
 assert(/GUIDE_LATEST=\{version:'2026\.12\.26z\d+'/.test(bundle),'guide latest');
 for(const kw of ['যোগ্যতা','জেলা','gender','User Info','Additional Info'])
  assert(seg.includes(kw),kw);
 assert(bundle.includes('Additional Info সম্পূর্ণ private'),'terms privacy');
 assert(!bundle.includes('অন্যদের দেখাবেন')&&!bundle.includes('Show to others'),'no show wording anywhere');
 assert(!/users\/\{uid\}\/data\/additionalInfo/.test(seg.slice(seg.indexOf("id:'additional-info'"))),'no internal path in guide meta');
});

/* z329 data classification: module controls stay home, universal in Data */
test('Reminisce Recycle Bin not pulled into Settings Data', () => {
  assert.ok(!bundle.includes("wrap($('binOpenBtn'),'data'"));
  assert.ok(bundle.includes("document.querySelector('#sp-reminisce .rembtns')"));
  assert.ok(bundle.includes('Reminisce রিসাইকেল বিন'));
  assert.ok(bundle.includes('Reminisce Recycle Bin'));
});
test('Data ও Sync only universal: downloads, backup, restore, cache, sync', () => {
  assert.ok(bundle.includes("wrap($('dlOpenBtn'),'data'"));
  assert.ok(bundle.includes('itqaUserBackup'));
  assert.ok(bundle.includes('itqaUserRestore'));
  assert.ok(bundle.includes('itqaClearCache'));
  assert.ok(!bundle.includes("findBtn(acct,/csv/i)"));
});
test('Additional Info delete with confirm, private doc only', () => {
  assert.ok(bundle.includes('id="aiDelete"'));
  assert.ok(bundle.includes('আমার Additional Info মুছে ফেলুন'));
  assert.ok(bundle.includes('fs.deleteDoc(aiRef(C))'));
});
