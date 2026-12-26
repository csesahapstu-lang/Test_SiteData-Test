import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../js/module-registry.js', import.meta.url), 'utf8');
test('z297: registry cards are small grid cards, no khulun/User control button row', () => {
  assert.doesNotMatch(src, /data-mr-open/);
  assert.doesNotMatch(src, />খুলুন<\/button>/);
  assert.doesNotMatch(src, /🎛️ User control<\/button>/);
  assert.match(src, /display:grid;gap:8px;/);
  assert.match(src, /grid-template-columns:repeat\(auto-fill,minmax\(120px,1fr\)\)/);
});
test('z297: card tap opens; User control is small corner mark only', () => {
  assert.match(src, /data-mr-card/);
  assert.match(src, /data-mr-ctl/);
  assert.match(src, /position:absolute;top:5px;right:5px;/);
  assert.match(src, /background:var\(--card,#fff\)/);
});
test('z297: real search cards same small design, no button', () => {
  assert.doesNotMatch(src, /data-mr-real="/);
  assert.match(src, /data-mr-real-card/);
});
test('version z297 everywhere', () => {
  for (const f of ['../js/ver.txt','../js/s.js','../index.html'])
    assert.match(fs.readFileSync(new URL(f, import.meta.url), 'utf8'), /2026\.12\.26z297/);
});
