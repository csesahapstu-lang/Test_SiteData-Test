import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../js/module-registry.js', import.meta.url), 'utf8');
test('Game selected hides panel lower section (.apmain)', () => {
  assert.match(src, /querySelector\('\.apmain'\)/);
  assert.match(src, /selectedCat==='🎮 Game'\)\?'none':''/);
});
test('other categories keep accordion (only Game hides)', () => {
  const hides = src.match(/apMain\.style\.display/g) || [];
  assert.equal(hides.length, 1);
});
test('version z280', () => {
  assert.match(fs.readFileSync(new URL('../js/ver.txt', import.meta.url), 'utf8'), /z280/);
});
