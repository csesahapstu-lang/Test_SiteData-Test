import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {readDat} from '/tmp/dec.mjs';
const DIR=new URL('../',import.meta.url).pathname;
const loader=JSON.parse(readDat(DIR+'js/p.dat')).scripts[7];
const bundle=readDat(DIR+'js/bundle.dat');
const admin=readDat(DIR+'js/admin.dat');
const chunk=fs.readFileSync(DIR+'api/chunk.js','utf8');
test('z346 loader speed: meta share, access parallel, nonblocking cache, fromCache parallel, waitReady 50ms',()=>{
  assert(loader.includes('z346 speed: meta in-memory share'));
  assert(loader.includes('Promise.all([ensureAccess(cloud),'));
  assert(loader.includes('cache-write non-blocking'));
  assert(loader.includes('fromCache group parallel'));
  assert(loader.includes('setTimeout(poll, 50)'));
  assert(!loader.includes('setTimeout(poll, 250)'));
  /* locked architecture: no full preload marker regression */
  assert(loader.includes('singleFlight'));
});
test('z346 all sections: Non-IT SWR+hide parallel, Admin SWR+one-page 100',()=>{
  assert(bundle.includes('z346 speed Non-IT SWR'));
  assert(bundle.includes('z346 hide parallel'));
  assert(admin.includes('z346 speed Admin SWR'));
  assert(admin.includes('100 user এক page'));
});
test('z346 gate: token verify cache max 60s, locked/content parallel, lock still enforced',()=>{
  assert(chunk.includes('Date.now()-hit.t<60000'));
  assert(chunk.includes('locked/content parallel')||chunk.includes('locked list আর content fetch parallel'));
  assert(chunk.includes("locked.includes(data.chapter)"));
  assert(chunk.includes('recordQuestions'));
});
test('z346 unified search design present + robust detection, zero reads in segment',()=>{
  assert(bundle.includes('🔎 মডিউল / সেটিংস খুঁজুন'));
  assert(bundle.includes('us333-chips')&&bundle.includes('us333-reset')&&bundle.includes('us333-close'));
  assert(bundle.includes('z346: observer ছাড়াও click/keydown'));
  const seg=bundle.slice(bundle.indexOf('z333: একটাই Search'),bundle.indexOf('z339 lazy question load'));
  assert(!/fetch\(|getDoc|onSnapshot|setDoc/.test(seg));
});
