import test from 'node:test';import assert from 'node:assert';
import fs from 'node:fs';import crypto from 'node:crypto';import zlib from 'node:zlib';
const D='/home/hatch/workspace/badge-icons-z357/';
const key=Buffer.from(JSON.parse(fs.readFileSync('/home/hatch/workspace/your_files/turing-it-job-solution/private-data-upload/code-key.json','utf8')).key,'base64');
function readDat(path){const raw=Buffer.from(fs.readFileSync(path,'utf8').trim(),'base64');const d=crypto.createDecipheriv('aes-256-gcm',key,raw.subarray(0,12));d.setAuthTag(raw.subarray(raw.length-16));return zlib.gunzipSync(Buffer.concat([d.update(raw.subarray(12,raw.length-16)),d.final()])).toString('utf8');}
const p=JSON.parse(readDat(D+'js/p.dat'));const s7=p.scripts[7],s8=p.scripts[8];
test('z369 filterIds chapter suffix match',()=>{
  const meta={groups:[{id:'g1',chapter:'mcq-py:1'},{id:'g2',chapter:'mcq-cm:2'},{id:'g3',chapter:'mcq:3'}],extraGroups:{}};
  const allGroupIds=m=>(m.groups||[]).map(g=>g.id);
  const groupChapter=(m,gid)=>{const a=(m.groups||[]).concat(m.extraGroupMeta||[]);for(const g of a)if(g.id===gid)return g.chapter||null;return null;};
  const src=s7.slice(s7.indexOf('function filterIds'),s7.indexOf('/* Cache থেকে'));
  const filterIds=eval('('+src.replace('function filterIds','function')+')');
  assert.deepEqual(filterIds(meta,{chapters:['mcq:1']}),['g1']);
  assert.deepEqual(filterIds(meta,{chapters:['mcq:2']}),['g2']);
  assert.deepEqual(filterIds(meta,{chapters:['mcq:9']}),[]);
});
test('z369 mcq count/error/cooldown guards',()=>{
  assert.ok(s8.includes("if(k==='w'&&_py)"),'written total not in mcq mode');
  assert.ok(s8.includes('itqa_counts_v2'),'polluted counts cleared');
  assert.ok(s8.includes("qFailCool('mcq:'+ch)"),'mcq cooldown');
  assert.ok(s8.includes('MCQ লোড হয়নি'),'mcq error ui');
  assert.ok(s8.includes("ensureChapter('mcq',ch||1)"),'no full load on meta fail');
  assert.ok(s7.includes('z369 empty cache'),'empty cache goes remote');
});
