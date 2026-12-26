import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';import vm from 'node:vm';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const b=readDat(D+'js/bundle.dat');
test('behaviour: terms injectCard removes old card, creates none',()=>{
 const i=b.indexOf('function injectCard(){');assert.ok(i>=0);
 const fn=b.slice(i,b.indexOf('\nvar checked=false;',i));
 let removed=false;
 const document={getElementById:id=>id==='termsCard'?{remove(){removed=true}}:null,createElement(){throw new Error('must not create card')}};
 vm.runInNewContext(fn+';injectCard();',{document});
 assert.equal(removed,true);
});
test('Settings card not created in Account/Sync',()=>{
 assert.ok(!b.includes("card.id='settingsAccountCard'"));
 assert.ok(b.includes("strayCard.remove()"));
});
test('sidebar Settings + Guide Terms + consent remain',()=>{
 const reg=fs.readFileSync(D+'js/module-registry.js','utf8');
 assert.ok(reg.includes("id:'settings'")||b.includes('sp-settings'));
 assert.ok(b.includes("openGuideTab('terms')"));
 assert.ok(b.includes('checkConsent'));
 assert.ok(b.includes('termsAgreeBtn'),'consent modal remains');
});
test('Contact card remains in Account/Sync',()=>{
 assert.ok(b.includes('contactAccountCard'));
});
