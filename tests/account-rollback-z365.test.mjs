import test from 'node:test';import assert from 'node:assert';import vm from 'node:vm';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const b=readDat(D+'js/bundle.dat');const p=readDat(D+'js/p.dat');
test('z365: Design 4/8 gone, z354 Account/Sync back',()=>{
 assert.ok(!b.includes('__d8Design')&&!b.includes('d8Panel'),'design8 gone');
 assert.ok(!b.includes('__acctZ358'),'z358 gone');
 assert.ok(b.includes('contactAccountCard'),'contact remains');
 assert.ok(!b.includes("card.id='settingsAccountCard'"),'settings card absent (z354)');
 assert.ok(b.includes('strayCard.remove()'),'stray settings card removed');
});
test('z365 behaviour: terms card inject removes old, creates none (z354)',()=>{
 const i=b.indexOf('function injectCard(){');assert.ok(i>=0);
 const fn=b.slice(i,b.indexOf('\nvar checked=false;',i));
 let removed=false;
 const document={getElementById:id=>id==='termsCard'?{remove(){removed=true}}:null,createElement(){throw new Error('must not create')}};
 vm.runInNewContext(fn+';injectCard();',{document});
 assert.equal(removed,true);
});
test('z365: core Account controls back in place, Written previous kept',()=>{
 assert.ok(p.includes('sp-account')&&p.includes('নাম সেভ')&&p.includes('লগআউট'),'core account controls');
 assert.ok(b.includes('z364 Written'),'written click guard kept');
 assert.ok(!b.includes('wc360css')&&!b.includes('wc362css'),'written redesign gone');
});
