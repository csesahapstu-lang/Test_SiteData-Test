import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert';
import { __test } from '../api/error-log.js';

const client = fs.readFileSync(new URL('../js/error-tracking.js', import.meta.url), 'utf8');
const api = fs.readFileSync(new URL('../api/error-log.js', import.meta.url), 'utf8');

test('retention ৭ দিন', () => {
  assert.equal(__test.KEEP_MS, 7 * 86400000);
  assert.ok(!api.includes('30 * 86400000'));
  assert.ok(!client.includes('৩০ দিন'));
});

test('critical: fatal pattern', () => {
  assert.ok(__test.isCritical({ message: 'TypeError: Cannot read properties of undefined', count: 1 }));
  assert.ok(__test.isCritical({ message: 'ReferenceError: x is not defined', count: 1 }));
  assert.ok(__test.isCritical({ message: 'Failed to fetch', count: 1 }));
  assert.ok(__test.isCritical({ message: 'permission-denied', count: 1 }));
});

test('critical: count >= ১০', () => {
  assert.ok(__test.isCritical({ message: 'ছোট ভুল', count: 10 }));
  assert.ok(!__test.isCritical({ message: 'ছোট ভুল', count: 9 }));
  assert.ok(__test.isCritical({ message: 'ছোট ভুল', count: 1, critical: 1 }));
});

test('critical মোছা যায় না: clear guard + clearAll skip + prune skip', () => {
  assert.ok(api.includes('Critical error মোছা যাবে না'));
  assert.ok(api.includes('if(isCritical(d)){ keptCritical++; continue; }'));
  assert.ok(api.includes('if(!d.critical &&'));
  assert.ok(api.includes('expireAt:crit?0:now+KEEP_MS'));
});

test('সব মোছা: password reauth + clearAll action', () => {
  assert.ok(client.includes('id="errDelAllPw"') || client.includes("id=\"errDelAllPw\"") || client.includes('errDelAllPw'));
  assert.ok(client.includes('type="password"') || client.includes('type=\\"password\\"'));
  assert.ok(client.includes('reauthenticateWithCredential'));
  assert.ok(client.includes("action:'clearAll'"));
  assert.ok(client.includes('Password ভুল — কিছুই হয়নি'));
  assert.ok(client.includes('recycle bin-এ যাবে'));
  assert.ok(api.includes("body.action==='clearAll'"));
});

test('critical কার্ডে delete button নেই, badge আছে', () => {
  assert.ok(client.includes('CRITICAL · '));
  assert.ok(client.includes('মোছা যাবে না'));
  assert.ok(client.includes('}else if(!d.critical){'));
  assert.ok(client.includes('data-errdel'));
  assert.ok(client.includes('Recycle bin-এ পাঠান'));
});

test('version z315', () => {
  assert.match(fs.readFileSync(new URL('../js/ver.txt', import.meta.url), 'utf8').trim(),/^2026\.12\.26z\d+$/);
});
