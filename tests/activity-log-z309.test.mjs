import test from 'node:test'; import assert from 'node:assert'; import fs from 'node:fs';
import crypto from 'node:crypto'; import zlib from 'node:zlib';
const z133=fs.readFileSync('/home/hatch/workspace/github-push/z133-build.mjs','utf8');
const kp=z133.match(/readFileSync\('([^']+)','utf8'\)\)\.key/)[1];
const key=Buffer.from(JSON.parse(fs.readFileSync(kp,'utf8')).key,'base64');
const dec=s=>{const r=Buffer.from(s.trim(),'base64');const d=crypto.createDecipheriv('aes-256-gcm',key,r.subarray(0,12));d.setAuthTag(r.subarray(r.length-16));return Buffer.concat([d.update(r.subarray(12,r.length-16)),d.final()])};
const admin=zlib.gunzipSync(dec(fs.readFileSync(new URL('../js/admin.dat',import.meta.url),'utf8'))).toString('utf8');
const index=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const ver=fs.readFileSync(new URL('../js/ver.txt',import.meta.url),'utf8');

test('version z311',()=>{
 assert.match(ver,/2026\.12\.26z311/);
 assert.match(index,/src\/login-history\.js\?v=2026\.12\.26z311/);
});
test('activity button on user card, same design row',()=>{
 assert.match(admin,/data-u="activity" data-uid="' \+ esc\(u\.uid\) \+ '">🧾 অ্যাক্টিভিটি লগ<\/button>/);
 /* neighbouring buttons untouched */
 for(const k of ['preview','device','disable','mute','expiry','tag'])
  assert.match(admin,new RegExp('data-u="'+k+'"'));
});
test('activity view reads users/{uid}/logs tap-only, limit 30, no watch',()=>{
 const m=admin.match(/if \(kind === 'activity'\) \{[\s\S]*?\n    \}\n    if \(kind === 'expiry'\)/);
 assert.ok(m,'activity branch exists');
 assert.match(m[0],/fs\.collection\(c\.fdb, 'users', uid, 'logs'\)/);
 assert.match(m[0],/fs\.orderBy\('t', 'desc'\), fs\.limit\(30\)/);
 assert.match(m[0],/🔐 লগইন/);
 assert.match(m[0],/wireHead\(function \(\) \{ usersView\(''\); \}\)/);
 assert.doesNotMatch(m[0],/onSnapshot|setInterval|setDoc|addDoc|deleteDoc/);
 assert.doesNotMatch(m[0],/c\.email|l\.email|l\.gmail/);
});
test('guide entry + search alias',()=>{
 assert.match(admin,/🧾 অ্যাক্টিভিটি লগ \(login history\)', '👤 User → User control → user card → 🧾 অ্যাক্টিভিটি লগ'/);
 assert.match(admin,/activity log অ্যাক্টিভিটি লগ login history লগইন'/);
});
test('syntax',()=>{new Function(admin);});
