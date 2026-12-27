import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../js/module-registry.js', import.meta.url), 'utf8');
test('z281: chosen category only once, other accordions hidden', () => {
  assert.match(src, /querySelector\('\.apmain'\)/);
  assert.match(src, /seg\.style\.display=mine\?'':'none'/);
  assert.match(src, /quickEl\.style\.display=isQuick\?'':'none'/);
  assert.match(src, /todayEl\.style\.display=isToday\?'':'none'/);
  assert.match(src, /head\.style\.display='none'/);
});
test('z281: Game and search hits hide duplicate lower section', () => {
  assert.match(src, /chip\.classList\.toggle\('on',selectedCat==='🎮 Game'\)/);
});
test('z281: chip match ignores emoji (norm vs chipName)', () => {
  assert.match(src, /norm\(c\)===chipName\(b\)/);
});
test('version z281', () => {
  assert.match(fs.readFileSync(new URL('../js/ver.txt', import.meta.url), 'utf8'), /^2026\.12\.26z\d+/);
});
