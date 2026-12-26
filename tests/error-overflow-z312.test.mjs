import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert';

const client = fs.readFileSync(new URL('../js/error-tracking.js', import.meta.url), 'utf8');
const api = fs.readFileSync(new URL('../api/error-log.js', import.meta.url), 'utf8');

test('তালিকায় 100 limit নেই', () => {
  assert.ok(!api.includes('limit:100'));
  assert.ok(api.includes('limit:2000'));
});

test('একটাই CSV file-এ overflow জমে, dedupe by id', () => {
  assert.ok(client.includes('archiveRows'));
  assert.ok(client.includes('byId[d.id]'));
  assert.ok(client.includes('added++'));
  assert.ok(client.includes("downloadCsv(toCsv(archiveRows()),'error-overflow.csv')"));
});

test('১৫ দিনের log: পুরনো সারি বাদ', () => {
  assert.ok(client.includes('ARCHIVE_DAYS=15'));
  assert.ok(client.includes('r.archivedAt>=cut'));
  assert.ok(client.includes('১৫ দিনের log'));
});

test('download optional: manual + auto toggle শুধু নতুন এলে', () => {
  assert.ok(client.includes('errOverflowDl'));
  assert.ok(client.includes('errOverflowAuto'));
  assert.ok(client.includes('if(autoDl&&added)'));
});

test('আগের নিয়ম অক্ষত: ৭ দিন, critical, password delete-all', () => {
  assert.ok(api.includes('7 * 86400000'));
  assert.ok(api.includes('Critical error মোছা যাবে না'));
  assert.ok(client.includes('reauthenticateWithCredential'));
});

test('version z315', () => {
  assert.equal(fs.readFileSync(new URL('../js/ver.txt', import.meta.url), 'utf8').trim(), '2026.12.26z315');
});
