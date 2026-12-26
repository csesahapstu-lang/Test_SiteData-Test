import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../js/module-registry.js', import.meta.url), 'utf8');
test('z295: mrResults outside .aplayout grid (apmain not squeezed into 215px col)', () => {
  assert.match(src, /closest\('\.aplayout'\)/);
  assert.match(src, /layoutEl\.parentElement\.insertBefore\(box,layoutEl\)/);
  assert.doesNotMatch(src, /padding-bottom:150px/);
});
test('z295: Game chip does not inherit .on; only one chip selected', () => {
  assert.match(src, /replace\(\/\\bon\\b\/g,''\)/);
  assert.match(src, /chip\.classList\.toggle\('on',selectedCat==='🎮 Game'\)/);
  assert.match(src, /selectedCat==='🎮 Game'\)b\.classList\.remove\('on'\)/);
});
test('z295: dedup behaviour kept (chosen category only)', () => {
  assert.match(src, /seg\.style\.display=mine\?'':'none'/);
  assert.match(src, /selectedCat==='🎮 Game'\|\|searching\)\?'none':''/);
});
test('version z295 everywhere', () => {
  for (const f of ['../js/ver.txt','../js/s.js','../index.html'])
    assert.match(fs.readFileSync(new URL(f, import.meta.url), 'utf8'), /2026\.12\.26z295/);
});
