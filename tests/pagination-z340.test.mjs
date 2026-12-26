import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {readDat} from '/tmp/dec.mjs';
const D=new URL('../',import.meta.url).pathname;
const admin=readDat(D+'js/admin.dat'),bundle=readDat(D+'js/bundle.dat');
const p=JSON.parse(readDat(D+'js/p.dat'));
test('z340 admin home counts+page25, no whole users in loadAll',()=>{
 assert(admin.includes('AP_PAGE=25'));assert(admin.includes('apUserPage'));
 assert(admin.includes('getCountFromServer'));assert(admin.includes('apPrevPage'));
 const loadAll=admin.slice(admin.indexOf('function loadAll'),admin.indexOf('function statCard'));
 assert(!loadAll.includes("getDocs(fs.collection(c.fdb,'users'))"));
 assert(!loadAll.includes("getDocs(fs.collection(c.fdb,'publicProfiles'))"));assert(!loadAll.includes("getDocs(fs.collection(c.fdb,'accessControl'))"));assert(!loadAll.includes("getDocs(fs.collection(c.fdb,'userFlags'))"));
 assert(admin.includes("fs.where(fs.documentId(),'in',ch)"));
 assert(admin.includes('apEnsureAllUsers'));});
test('z340 user limits + subset',()=>{
 assert(bundle.includes("field==='day'?100:90"));assert(bundle.includes('F.limit(150))'));
 assert(bundle.includes("name==='recentExamPublished'?50:100"));
 assert(bundle.includes('pagination-read-z340'));assert(bundle.includes('__ensureChapters'));
 assert(p.scripts[8].includes('window.__ensureChapters'));});
test('z340 version',()=>{assert.match(fs.readFileSync(D+'js/ver.txt','utf8').trim(),/^2026\.12\.26z\d+$/,'version format')});
