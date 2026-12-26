import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const admin=readDat(D+'js/admin.dat'),bundle=readDat(D+'js/bundle.dat');
const p=JSON.parse(readDat(D+'js/p.dat'));const s=p.scripts[8];
test('z341 weak/study/game subset, no full pull',()=>{
 assert(s.includes('__ensureWeakChapters'));assert(s.includes('__ensureStudyChapters'));
 assert(s.includes('__ensureGameChapters'));assert(s.includes('itqa_idch_v1'));
 assert(s.includes("st!=='slow'"));assert(bundle.includes('__ensureStudyChapters'));
 assert(bundle.includes('idCh'));assert(admin.includes('idCh'));});
test('z341 admin explicit views capped, CSV only whole',()=>{
 assert(admin.includes('apUsersUpTo'));
 assert.equal(admin.split('apUsersUpTo(d,100)').length-1,5);
 assert(admin.includes('apEnsureAllUsers(d).then(function(){exportCsv(d)})'));});
test('z341 no question loading percent/bar',()=>{
 assert(!s.includes('class="jbar"'));assert(!s.includes("প্রশ্ন লোড হচ্ছে… ')+bn(p)"));
 assert(s.includes('লোড হচ্ছে…'));});
test('z341 version',()=>{assert.match(fs.readFileSync(D+'js/ver.txt','utf8').trim(),/^2026\.12\.26z\d+$/,'version format')});
