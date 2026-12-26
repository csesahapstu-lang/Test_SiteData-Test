import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';
import {readDat} from '/tmp/dec.mjs';
const DIR='/home/hatch/workspace/admin-user-pagination-z340/';
const b=readDat(DIR+'js/bundle.dat');
test('version z332',()=>{assert.equal(fs.readFileSync(DIR+'js/ver.txt','utf8').trim(),'2026.12.26z340');
 assert(b.includes("GUIDE_LATEST={version:'2026.12.26z340'"));});
test('badge gallery in Day to day, not Account',()=>{
 assert(b.includes("document.getElementById('dtd')"));
 assert(b.includes('Reminisce → 📅 Day to day progress'));
 assert(!b.includes('Account / Sync</b> প্যানেলে <b>🏅'));
 assert(b.includes("openRemTab('daily')"));});
test('streak/mission Account duplicates removed, Study Plan remains',()=>{
 assert(!b.includes('acctS.appendChild(sc)'));
 assert(!b.includes("acct.appendChild(c4)"));
 assert(b.includes("data-mis-host"));
 assert(b.includes("scOld.remove()"));});
test('Terms/Contact/Settings stay Account',()=>{
 assert(b.includes('শর্তাবলী'));assert(b.includes('যোগাযোগ'));});
