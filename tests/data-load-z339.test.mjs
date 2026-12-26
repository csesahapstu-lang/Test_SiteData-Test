import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const DIR='/home/hatch/workspace/data-load-z339/';
import {readDat} from '/tmp/dec.mjs';
const payload=JSON.parse(readDat(DIR+'js/p.dat'));
const loader=payload.scripts[7], auth=payload.scripts[3], core=payload.scripts[8];
const admin=readDat(DIR+'js/admin.dat');
const bundle=readDat(DIR+'js/bundle.dat');
const binding=fs.readFileSync(DIR+'js/admin-device.js','utf8');
const guard=fs.readFileSync(DIR+'js/quota-options-guard.js','utf8');

test('z339 loader: single-flight, cap 8, retry 2, checked 6h',()=>{
  assert(loader.includes('singleFlight'));
  assert(loader.includes('semActive<8'));
  assert(loader.includes('n >= 2'));
  assert(loader.includes('21600000'));
  assert(!loader.includes('3600000) {\n          return fromCache'));
});
test('z339 loader: contentV2 via gate, no direct fallback',()=>{
  assert(loader.includes("path.indexOf('contentV2/')"));
  assert(!loader.includes('chunk gate fallback'));
  assert(loader.includes('permission-denied'));
});
test('z339 loader: Data OFF cache-only, partial chapters, meta API',()=>{
  assert(loader.includes('if(dataBlocking())return fromCache(name,opts)'));
  assert(loader.includes('ITQA_DATA_META'));
  assert(loader.includes('filterIds'));
  assert(loader.includes('partial checked'));
});
test('z339 core: lazy chapter, MCQ/CM on open, full on search/all',()=>{
  assert(core.includes('loadLazyInit()'));
  assert(core.includes('ensureChapter'));
  assert(core.includes('qNeedsFullWritten'));
  assert(core.includes('__ensureQuestions'));
  assert(!core.includes('\nload();\n(function(){const B=document.body'));
});
test('z339 auth pull timeout, admin live current-only no whole listener',()=>{
  assert(auth.includes('pull timeout'));
  assert(admin.includes('apLiveDetach();\n    var key'));
  assert(!admin.includes("return names.map(function (n) { return fs.collection(c.fdb, n); });"));
  assert(admin.includes('__apSnapCache.locks'));
  assert(admin.includes('__apSnapCache.flags'));
});
test('z339 binding observer scoped, idle 5min; guard chunk reject',()=>{
  assert(binding.includes('_adRenderT'));
  assert(binding.includes('300000'));
  assert(guard.includes('/api\\/(chunk|recent-chunk)'));
});
test('z339 guide lazy entry',()=>{
  assert(bundle.includes('lazy-question-load-z339'));
  assert(bundle.includes('2026.12.26z339'));
});
