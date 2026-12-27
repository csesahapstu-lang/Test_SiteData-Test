import test from 'node:test'; import assert from 'node:assert';
import fs from 'node:fs'; import crypto from 'node:crypto'; import zlib from 'node:zlib';
const z133=fs.readFileSync('/home/hatch/workspace/github-push/z133-build.mjs','utf8');
const kp=z133.match(/readFileSync\('([^']+)','utf8'\)\)\.key/)[1];
const key=Buffer.from(JSON.parse(fs.readFileSync(kp,'utf8')).key,'base64');
const dec=s=>{const r=Buffer.from(s.trim(),'base64');const d=crypto.createDecipheriv('aes-256-gcm',key,r.subarray(0,12));d.setAuthTag(r.subarray(r.length-16));return Buffer.concat([d.update(r.subarray(12,r.length-16)),d.final()])};
const load=n=>zlib.gunzipSync(dec(fs.readFileSync(new URL(`../js/${n}.dat`,import.meta.url),'utf8'))).toString('utf8');
test('bundle live-watch-এ বড় collection নেই',()=>{
  const s=load('bundle');
  for(const m of s.matchAll(/ITQA_LIVE_COLS\(\[([^\]]*)\]\)/g))
    assert.ok(!/'users'|'publicProfiles'|'recentExamPending'|'dailyScores'/.test(m[1]),m[1]);
});
test('dashboard feedback/reports count query',()=>{
  const s=load('admin');
  assert.ok(s.includes("getCountFromServer(fs.query(fs.collection(c.fdb,'feedback')"));
  assert.ok(s.includes("getCountFromServer(fs.query(fs.collection(c.fdb,'questionReports')"));
  assert.ok(!s.includes("safeE('feedback', fs.getDocs(fs.collection(c.fdb, 'feedback')))"));
});
test('tagreq filtered query',()=>{
  assert.ok(load('admin').includes("fs.where('kind','==','prepTag')"));
});
test('module-registry user list cache',()=>{
  const s=fs.readFileSync(new URL('../js/module-registry.js',import.meta.url),'utf8');
  assert.ok(s.includes('ctl._uCache'));
});
