import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const b=readDat(D+'js/bundle.dat');
const p=readDat(D+'js/p.dat');
const idx=fs.readFileSync(D+'index.html','utf8');

test('unified entirely removed',()=>{
 assert.ok(!b.includes('us333'));
 assert.ok(!b.includes("id:'unified-search'"));
 assert.ok(!b.includes('unified-search-guide'));
 assert.ok(!b.includes('একটাই Search'));
});
test('old general search exactly as before (core overlay)',()=>{
 assert.ok(p.includes("overlay.id='modSearchOverlay'"));
 assert.ok(p.includes('🔍 মডিউল / সেটিংস খুঁজুন'));
 assert.ok(p.includes('↑↓ বেছে নিন · Enter খুলুন · Esc বন্ধ করুন'));
 assert.ok(p.includes('turing_modsearch_recent'),'recent suggestions');
 assert.ok(p.includes('function buildIndex()'));
});
test('old keyword search + tag suggestions below',()=>{
 assert.ok(p.includes('কিওয়ার্ড লিখে সার্চ করুন (শুধু ট্যাগ খুঁজতে #ট্যাগ লিখুন)'));
 assert.ok(p.includes('data-act=')&&p.includes('#'+''),'tag suggestion chips');
 assert.ok(p.includes('function match(x,s)'),'written keyword engine');
 assert.ok(p.includes('function mcqKwOk(x,kw)'),'mcq keyword engine');
 assert.ok(p.includes('qNeedsFullWritten')&&p.includes('ensureFull(WPART)'),'keyword on-demand full, no preload');
});
test('voice search separate as before',()=>{
 const reg=fs.readFileSync(D+'js/module-registry.js','utf8');
 assert.ok(reg.includes("id:'voice-search'")&&reg.includes("go:'voicesearch'"));
 assert.ok(!b.includes('VoiceSearch.open'),'unified mic nav gone');
});
test('speed fixes unrelated kept',()=>{
 assert.ok(idx.includes('window.__verP=new Promise'),'z366 ver fetch deferred, still single');
 const s=fs.readFileSync(D+'js/s.js','utf8');
 assert.ok(s.includes('setTimeout(res, 0)'),'fast yield');
 assert.ok(b.includes('z339 lazy question load'),'lazy guide/wiring kept');
 assert.ok(b.includes('__z341'),'subset wiring kept');
});
