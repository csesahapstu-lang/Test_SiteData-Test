// z323 Guide tabs + FAQ 918 + limits sync + secret scan + admin Guide tab.
// Quota-zero: শুধু local file পড়ে, কোনো network নয়।
import fs from 'node:fs';import crypto from 'node:crypto';import zlib from 'node:zlib';import vm from 'node:vm';
import assert from 'node:assert';import test from 'node:test';
const DIR=new URL('../',import.meta.url).pathname;
const z133=fs.readFileSync('/home/hatch/workspace/github-push/z133-build.mjs','utf8');
const kp=z133.match(/readFileSync\('([^']+)','utf8'\)\)\.key/)[1];
const key=Buffer.from(JSON.parse(fs.readFileSync(kp,'utf8')).key,'base64');
const dec=s=>{const r=Buffer.from(s.trim(),'base64');const d=crypto.createDecipheriv('aes-256-gcm',key,r.subarray(0,12));d.setAuthTag(r.subarray(r.length-16));return Buffer.concat([d.update(r.subarray(12,r.length-16)),d.final()])};
const readDat=p=>zlib.gunzipSync(dec(fs.readFileSync(p,'utf8'))).toString('utf8');
const bundle=readDat(DIR+'js/bundle.dat'),admin=readDat(DIR+'js/admin.dat');
const seg=bundle.slice(bundle.indexOf('/* z323 Guide tabs'));
const units=JSON.parse(seg.match(/var UNITS=(\[[\s\S]*?\]);\nfunction en/)[1]);

test('version z323, pre-login clean',()=>{
 assert.match(fs.readFileSync(DIR+'js/ver.txt','utf8').trim(),/^2026\.12\.26z\d+$/,'version format');
 for(const f of ['index.html','js/s.js']){
  const t=fs.readFileSync(DIR+f,'utf8');
  assert(/2026\.12\.26z\d+/.test(t),f+' version');
  assert(!/FAQ|শর্তাবলী|সাধারণ প্রশ্ন/.test(t),f+' pre-login FAQ/Terms text');
 }
});
test('FAQ registry exact 108 units / 918 questions, bn+en',()=>{
 assert.equal(units.length,108);
 assert.equal(units.reduce((a,u)=>a+u[2].length,0),918);
 for(const u of units)for(const q of u[2]){assert(q[0].length>3,u[1]);assert(q[1].length>3,u[1]+' en')}
 const cats={};units.forEach(u=>cats[u[0]]=(cats[u[0]]||0)+u[2].length);
 assert.equal(cats['Module ও feature'],495);
 assert.equal(cats['ভিতরের option/mode'],144);
 assert.equal(cats['শর্ত, গোপনীয়তা ও package'],72);
});
test('tabs + Terms same source + lazy FAQ render',()=>{
 assert(seg.includes("['guide','terms','faq']"),'three tabs');
 assert(seg.includes('ITQA_TERMS_UI.html'),'terms same source');
 assert(seg.includes('shown=40')&&seg.includes('faqMore'),'chunked render');
 assert(seg.includes('faq-cat'),'category chips');
 assert(seg.includes("id:'faq-guide'"),'guide entry');
 assert(bundle.includes("ids:['unified-search-guide','additional-info-guide','settings-guide','contact-guide','faq-guide'"),'NEW glow id');
});
test('limits config placeholders, no hard-coded limit in FAQ templates',()=>{
 const lim=seg.match(/ITQA_LIMITS=window\.ITQA_LIMITS\|\|\{([^}]+)\}/)[1];
 for(const k of ['energyCap','doubtMicMin','blogH','badgeDays','labVideoDays','vivaHistoryDays','examQMax','deviceMax'])
  assert(lim.includes(k+':'),k);
 const notes=seg.slice(seg.indexOf('var NOTES='),seg.indexOf('function facetOf'));
 for(const ph of ['{energyCap}','{lifeRefillH}'])assert(notes.includes(ph),ph);
 assert(!/সর্বোচ্চ ৫০|সর্বোচ্চ 50/.test(notes),'hard-coded energy cap');
});
test('secret scan on FAQ registry + templates',()=>{
 const banned=['adminconfig','firestore','endpoint','api key','bot pattern','device binding','2fa','otp','github','vercel','proofreading','প্রুফরিডিং','chunk','gate','collection','locked','quota','gmail.com','@gmail'];
 const text=(JSON.stringify(units)+seg.slice(seg.indexOf('var NOTES='),seg.indexOf('function adminDoc'))).toLowerCase();
 for(const w of banned)assert(!text.includes(w),'banned: '+w);
});
test('admin merge: FAQ/Guide override, delete-by-empty, Guide tab',()=>{
 assert(seg.includes('turingFaqGuideDoc'),'cache');
 assert(seg.includes('items.splice(ix,1)'),'faq delete merge');
 assert(seg.includes('applyGuideOverrides'),'guide merge');
 assert(admin.includes('tfTabGuide'),'admin guide tab');
 assert(admin.includes('Terms, FAQ ও Guide edit'),'admin card rename');
 assert(admin.includes('collectGuide'),'admin collect guide');
 assert(!admin.includes('Terms ও FAQ edit\']'),'no duplicate old card');
});
test('syntax + mock answer generation',()=>{
 new vm.Script(bundle);new vm.Script(admin);
 // answer() mock: guide section matching + facet templates
 const store={};
 const sandbox={console,localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},
  document:{createElement:()=>({set innerHTML(v){this._v=v},get textContent(){return String(this._v||'').replace(/<[^>]+>/g,' ')}}),
   getElementById:()=>null,addEventListener:()=>{},readyState:'complete'},
  window:{},HELP:{bn:{html:'<h3>🎮 Game Section</h3><p>সাইডবার থেকে খুলুন। পাঁচটি game আছে।</p>'},en:{html:'<h3>🎮 Game Section</h3><p>Open from sidebar. Five games.</p>'}},
  MutationObserver:class{observe(){}},setTimeout,clearTimeout};
 sandbox.window=sandbox;vm.createContext(sandbox);
 vm.runInContext(seg.replace(/if\(document\.readyState[\s\S]*?else watch\(\);/,'')+
  ';window.__t={count:window.ITQA_FAQ.count(),ans:window.ITQA_FAQ.answer(window.ITQA_FAQ.units[0],0),priv:window.ITQA_FAQ.answer(window.ITQA_FAQ.units[0],7)};',sandbox);
 assert.equal(sandbox.__t.count,945); // 918+contact9+settings9+additional9 (unified আলাদা chunk)
 assert(sandbox.__t.ans.length>10,'answer generated');
 assert(sandbox.__t.priv.includes('username'),'privacy answer');
});
test('new feature registry auto-FAQ, incomplete blocked',()=>{
 assert(seg.includes('ITQA_REGISTER_FEATURE'),'registry api');
 assert(seg.includes('draft:true'),'incomplete draft block');
 const store={};
 const sandbox={console,localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v},
  document:{createElement:()=>({set innerHTML(v){this._v=v},get textContent(){return String(this._v||'').replace(/<[^>]+>/g,' ')}}),
   getElementById:()=>null,addEventListener:()=>{},readyState:'complete'},
  window:{},HELP:{bn:{html:''},en:{html:''}},MutationObserver:class{observe(){}},setTimeout,clearTimeout};
 sandbox.window=sandbox;vm.createContext(sandbox);
 vm.runInContext(seg.replace(/if\(document\.readyState[\s\S]*?else watch\(\);/,''),sandbox);
 const bad=sandbox.ITQA_REGISTER_FEATURE({id:'x',labelBn:'পরীক্ষা'});
 assert.equal(bad.ok,false);assert(bad.missing.length>5);
 const meta={id:'demo',labelBn:'ডেমো',labelEn:'Demo',category:'Module ও feature',
  whereBn:'সাইডবারে',whereEn:'In sidebar',howBn:'চাপ দিন',howEn:'Tap it',
  optionsBn:'একটা option',optionsEn:'One option',dataBn:'account-এ থাকে',dataEn:'Kept in account',
  syncBn:'sync হয়',syncEn:'It syncs',privacyBn:'অন্যরা দেখে না',privacyEn:'Others cannot see',
  problemBn:'reload করুন',problemEn:'Reload',limitKeys:['energyCap']};
 const good=sandbox.ITQA_REGISTER_FEATURE(meta);
 assert.equal(good.ok,true);assert.equal(good.questions,9);
 assert.equal(sandbox.ITQA_FAQ.count(),954); // 945 + demo 9
});
