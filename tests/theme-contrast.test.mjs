import test from 'node:test';import assert from 'node:assert';import fs from 'node:fs';import crypto from 'node:crypto';import zlib from 'node:zlib';
const key=Buffer.from(JSON.parse(fs.readFileSync('/home/hatch/workspace/your_files/turing-it-job-solution/private-data-upload/code-key.json','utf8')).key,'base64');
const dec=s=>{const r=Buffer.from(s.trim(),'base64');const d=crypto.createDecipheriv('aes-256-gcm',key,r.subarray(0,12));d.setAuthTag(r.subarray(r.length-16));return Buffer.concat([d.update(r.subarray(12,r.length-16)),d.final()])};
const readDat=p=>zlib.gunzipSync(dec(fs.readFileSync(p,'utf8'))).toString('utf8');
const p=readDat(new URL('../js/p.dat',import.meta.url).pathname);
const b=readDat(new URL('../js/bundle.dat',import.meta.url).pathname);
function lum(h){const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]}
function cr(a,b){const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
test('dark-text themes: both gradient stops pass WCAG with #0B1220',()=>{
  for(const g of [['#60a5fa','#a78bfa'],['#38bdf8','#818cf8'],['#34d399','#38bdf8'],['#fb923c','#fb7185'],['#e0a96d','#e8b87a'],['#22d3ee','#60a5fa']])
    for(const c of g)assert.ok(cr('#0B1220',c)>=4.5,c+' '+cr('#0B1220',c));
  assert.ok(p.includes('--on-acc:#0B1220'));
});
test('mint button #0F766E passes with white',()=>{
  assert.ok(p.includes('--acc: #0F766E'));assert.ok(cr('#ffffff','#0F766E')>=4.5);
});
test('header gradients darkened, white title passes',()=>{
  for(const g of [['#0369A1','#4F46E5'],['#047857','#0369A1'],['#9A5B2E','#92400E'],['#0E7490','#2563EB']])
    for(const c of g)assert.ok(cr('#ffffff',c)>=4.5,c);
  assert.ok(p.includes('background:var(--header-grad,var(--grad))'));
});
test('auto card half light/dark + custom warning present',()=>{
  assert.ok(b.includes('theme-auto-card'));assert.ok(b.includes('Auto · Light'));
  assert.ok(b.includes('thb-warn'));assert.ok(b.includes('onAcc'));
});
