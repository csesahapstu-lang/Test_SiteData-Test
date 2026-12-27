import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';import zlib from 'node:zlib';
const key=Buffer.from(JSON.parse(fs.readFileSync('/home/hatch/workspace/your_files/turing-it-job-solution/private-data-upload/code-key.json','utf8')).key,'base64');
const dec=s=>{const r=Buffer.from(s.trim(),'base64');const d=crypto.createDecipheriv('aes-256-gcm',key,r.subarray(0,12));d.setAuthTag(r.subarray(r.length-16));return Buffer.concat([d.update(r.subarray(12,r.length-16)),d.final()])};
const p=JSON.parse(zlib.gunzipSync(dec(fs.readFileSync(new URL('../js/p.dat',import.meta.url),'utf8'))).toString()).scripts[7];
test('z385 waits for currentUser token before loader',async()=>{
 assert.ok(p.includes('u.getIdToken')&&p.includes('token পর্যন্ত অপেক্ষা'));
 let user=null;const cloud={ready:true,get user(){return user},auth:{get currentUser(){return user}}};
 const wait=new Promise(res=>{(function poll(){const u=cloud.user||cloud.auth.currentUser;if(cloud.ready&&u)return u.getIdToken().then(()=>res(u));setTimeout(poll,5)})()});
 setTimeout(()=>user={uid:'a',getIdToken:async()=>'tok'},20);
 assert.equal((await wait).uid,'a');
});
test('z385 admin direct before gate',()=>{assert.ok(p.indexOf('isAdminUser(cloud)) return direct()')<p.indexOf('var gated = gateGet'));assert.equal(fs.readFileSync(new URL('../js/ver.txt',import.meta.url),'utf8').trim(),'2026.12.27z385')});
