/* LOCKED read-reduction architecture guard (owner order 2026-12-26).
   If this fails, the change broke a locked rule — fix the change,
   do not weaken this test. Rules: README.md "LOCKED" section. */
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const p=JSON.parse(readDat(D+'js/p.dat'));
const loader=p.scripts[7],core=p.scripts[8];
const admin=readDat(D+'js/admin.dat'),bundle=readDat(D+'js/bundle.dat');

test('LOCK: no full Written+MCQ preload on login/home',()=>{
 assert(core.includes('loadLazyInit()'),'lazy init missing');
 assert(core.includes('ensureChapter'),'chapter subset loader missing');
 assert(!/\nload\(\);\n/.test(core),'bare full load() preload returned');
 assert(loader.includes('ITQA_DATA_META'),'meta API missing');
 assert(loader.includes('filterIds'),'partial chapter filter missing');});

test('LOCK: Weak/Study Plan/Game subset only, never full pull',()=>{
 assert(core.includes('__ensureWeakChapters'));
 assert(core.includes('__ensureStudyChapters'));
 assert(core.includes('__ensureGameChapters'));
 assert(core.includes("st!=='slow'"),'Weak slow must not need full file');
 assert(bundle.includes('__ensureChapters'));
 assert(core.includes('window.__ensureChapters'));});

test('LOCK: Admin home no whole-collection read, page 25 + search',()=>{
 assert(admin.includes('AP_PAGE=25'));
 assert(admin.includes('apUserPage'));
 assert(admin.includes('getCountFromServer'));
 const loadAll=admin.slice(admin.indexOf('function loadAll'),admin.indexOf('function statCard'));
 for(const c of ['users','publicProfiles','accessControl','userFlags'])
  assert(!loadAll.includes("getDocs(fs.collection(c.fdb,'"+c+"'))"),
   'whole-collection '+c+' read back in Admin loadAll');
 assert(admin.includes("fs.where(fs.documentId(),'in',ch)"),
  'page-scoped profile/lock/flag fetch missing');});

test('LOCK: explicit Admin list views capped at 100 recent users',()=>{
 assert(admin.includes('apUsersUpTo'));
 assert.equal(admin.split('apUsersUpTo(d,100)').length-1,5,
  'bulk/insights/view-as/packages/notice must stay capped');});

test('LOCK: no direct-Firestore fallback, contentV2 via gate',()=>{
 assert(loader.includes("path.indexOf('contentV2/')"),'contentV2 gate path missing');
 assert(!loader.includes('chunk gate fallback'),'direct fallback returned');});

test('LOCK: loader single-flight, cap 8, retry 2, checked 6h, Data OFF cache-only',()=>{
 assert(loader.includes('singleFlight'));
 assert(loader.includes('semActive<8'));
 assert(loader.includes('n >= 2'));
 assert(loader.includes('21600000'),'checked cache must stay 6h');
 assert(loader.includes('if(dataBlocking())return fromCache(name,opts)'));});

test('LOCK: no question loading percent/bar',()=>{
 assert(!core.includes('class="jbar"'),'loading bar returned');
 assert(!core.includes('প্রশ্ন লোড হচ্ছে'),'loading percent label returned');
 assert(core.includes('লোড হচ্ছে…'));});

test('LOCK: user-panel list limits stay',()=>{
 assert(bundle.includes("field==='day'?100:90"),'daily dashboard limit gone');
 assert(bundle.includes('F.limit(150))'),'league limit gone');
 assert(bundle.includes("name==='recentExamPublished'?50:100"),'recent-exam limit gone');});
