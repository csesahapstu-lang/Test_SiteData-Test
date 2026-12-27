import test from 'node:test';import assert from 'node:assert';
import fs from 'node:fs';import crypto from 'node:crypto';import zlib from 'node:zlib';
const D='/home/hatch/workspace/badge-icons-z357/';
const key=Buffer.from(JSON.parse(fs.readFileSync('/home/hatch/workspace/your_files/turing-it-job-solution/private-data-upload/code-key.json','utf8')).key,'base64');
function readDat(path){const raw=Buffer.from(fs.readFileSync(path,'utf8').trim(),'base64');const d=crypto.createDecipheriv('aes-256-gcm',key,raw.subarray(0,12));d.setAuthTag(raw.subarray(raw.length-16));return zlib.gunzipSync(Buffer.concat([d.update(raw.subarray(12,raw.length-16)),d.final()])).toString('utf8');}
const s7=JSON.parse(readDat(D+'js/p.dat')).scripts[7];
test('z370 gate waits for auth user, refreshes token on 401',()=>{
  assert.ok(s7.includes('z370 wait auth user'));
  assert.ok(s7.includes('getIdToken(true)'),'force refresh');
  assert.ok(!s7.includes('gateFetch(false)'),'no CORS preflight fallback');
  assert.ok(s7.includes('tokCache=null'),'stale token cleared');
});
