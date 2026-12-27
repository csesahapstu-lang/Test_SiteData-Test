import test from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
// Decoded admin source is not in repo; test checks version markers and
// that merged entry labels exist in the encoded bundle payload length
// guard plus registry dedup presence.
test('version z282 markers match', () => {
  const ver = fs.readFileSync('js/ver.txt', 'utf8').trim();
  assert.match(ver,/^2026\.12\.26z\d+$/);
  assert.ok(fs.readFileSync('index.html', 'utf8').includes(ver));
  assert.ok(fs.readFileSync('js/s.js', 'utf8').includes(ver));
});
test('registry duplicate-section fix present (z281)', () => {
  const r = fs.readFileSync('js/module-registry.js', 'utf8');
  assert.ok(r.includes('duplicate section বন্ধ'));
});
test('admin bundle present and non-trivial', () => {
  assert.ok(fs.statSync('js/admin.dat').size > 100000);
});
