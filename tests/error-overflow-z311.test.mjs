import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert';

const client = fs.readFileSync(new URL('../js/error-tracking.js', import.meta.url), 'utf8');
const api = fs.readFileSync(new URL('../api/error-log.js', import.meta.url), 'utf8');

test('তালিকায় 100 limit নেই', () => {
  assert.ok(!api.includes('limit:100'));
  assert.ok(api.includes('limit:2000'));
  assert.ok(!client.includes('তালিকা সর্বোচ্চ ১০০টা'));
  assert.ok(!client.includes('list capped at 100'));
});

test('overflow CSV auto-save device-এ, ১৫ দিন', () => {
  assert.ok(client.includes('OVERFLOW_AT=100'));
  assert.ok(client.includes('ARCHIVE_DAYS=15'));
  assert.ok(client.includes('turingErrOverflowCsv'));
  assert.ok(client.includes('items.slice(OVERFLOW_AT)'));
  assert.ok(client.includes('localStorage.removeItem'));
});

test('download optional: manual button + auto toggle', () => {
  assert.ok(client.includes('errOverflowDl'));
  assert.ok(client.includes('errOverflowAuto'));
  assert.ok(client.includes('turingErrOverflowAutoDl'));
  assert.ok(client.includes('error-overflow.csv'));
});

test('CSV escape + BOM', () => {
  assert.ok(client.includes('replace(/"/g'));
  assert.ok(client.includes('text/csv;charset=utf-8'));
});

test('আগের নিয়ম অক্ষত: ৭ দিন, critical, password delete-all', () => {
  assert.ok(api.includes('7 * 86400000'));
  assert.ok(api.includes('Critical error মোছা যাবে না'));
  assert.ok(client.includes('reauthenticateWithCredential'));
});

test('version z311', () => {
  assert.equal(fs.readFileSync(new URL('../js/ver.txt', import.meta.url), 'utf8').trim(), '2026.12.26z311');
});
