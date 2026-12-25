import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';import crypto from 'node:crypto';import zlib from 'node:zlib';
const key=Buffer.from(JSON.parse(fs.readFileSync('/home/hatch/workspace/your_files/turing-it-job-solution/private-data-upload/code-key.json','utf8')).key,'base64');
function dec(s){const raw=Buffer.from(s.trim(),'base64');const d=crypto.createDecipheriv('aes-256-gcm',key,raw.subarray(0,12));d.setAuthTag(raw.subarray(raw.length-16));return Buffer.concat([d.update(raw.subarray(12,raw.length-16)),d.final()])}
const t=zlib.gunzipSync(dec(fs.readFileSync(new URL('../js/bundle.dat',import.meta.url),'utf8'))).toString('utf8');
test('6 new sets present, old 5 gone',()=>{
  for(const id of ['classic','duotone','gradient-tile','bold','sharp','neon'])
    assert.ok(t.includes("{id:'"+id+"'"),id);
  for(const gone of ['Material Rounded','Lucide Clean Line','Fluent Colour','Phosphor Duotone','Heroicons Solid'])
    assert.ok(!t.includes(gone),gone);
});
test('each set has 60 icons',()=>{
  const m=t.match(/var ICON=(\{.*?\});\n\/\* sidebar/);
  assert.ok(m,'ICON data found');
  const ICON=JSON.parse(m[1]);
  assert.deepEqual(Object.keys(ICON),['classic','duotone','gradient-tile','bold','sharp','neon']);
  for(const [set,icons] of Object.entries(ICON)){
    assert.equal(Object.keys(icons).length,60,set);
    for(const [k,v] of Object.entries(icons)) assert.ok(v.length>10,set+'/'+k);
  }
});
test('sidebar keys map to new icons, guide names match',()=>{
  assert.ok(t.includes("nonit:'non-it'"));
  assert.ok(t.includes("if(/Non-IT/.test(t))return 'non-it'"));
  assert.ok(t.includes('আইকন সেট — ৬টা সেট থেকে বেছে নিন'));
  assert.ok(t.includes('Icon Sets — choose from 6 sets'));
  assert.ok(t.includes('<b>টুরিং ক্লাসিক</b>')&&t.includes('<b>Turing Classic</b>'));
});
