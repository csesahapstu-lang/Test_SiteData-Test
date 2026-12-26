import test from 'node:test';import assert from 'node:assert';
import fs from 'node:fs';
import {readDat} from '/tmp/dec.mjs';
const DIR=new URL('../',import.meta.url).pathname;
test('npm test gate exists',()=>{
 const pkg=JSON.parse(fs.readFileSync(DIR+'package.json','utf8'));
 assert.ok(pkg.scripts.test.includes('node --test'));
});
test('README locked unit testing rule',()=>{
 const r=fs.readFileSync(DIR+'README.md','utf8');
 assert.ok(r.includes('LOCKED: unit testing rule'));
 assert.ok(r.includes('behaviour/DOM unit test'));
 assert.ok(r.includes('`npm test` is the gate before every push'));
});
test('no test pins current version or snapshot path',()=>{
 for(const f of fs.readdirSync(DIR+'tests').filter(x=>x.endsWith('.test.mjs'))){
  const s=fs.readFileSync(DIR+'tests/'+f,'utf8');
  assert.ok(!/workspace\/(speed|us-design|unit-rule)-z\d+\//.test(s),f+' snapshot path');
  assert.ok(!/ver\.txt[^;]*'2026\.12\.26z\d+'/.test(s),f+' version pin');
 }
});
test('unified search registration deferred until registry ready',()=>{
 const b=readDat(DIR+'js/bundle.dat');
 assert.ok(b.includes('function regUS(tries)'));
 assert.ok(b.split('/*__TURING_MODULE_BREAK__*/')[0].includes('z333: একটাই Search'));
});
