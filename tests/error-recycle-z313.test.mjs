import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert';
import { __test } from '../api/error-log.js';

const client = fs.readFileSync(new URL('../js/error-tracking.js', import.meta.url), 'utf8');
const api = fs.readFileSync(new URL('../api/error-log.js', import.meta.url), 'utf8');
const DAY = 86400000;
const id = (n) => String(n).padStart(32, '0');
const name = (n) => 'projects/turing-83b2b/databases/(default)/documents/errorLogs/' + id(n);

function fields(o) {
  const f = {};
  for (const k in o) f[k] = typeof o[k] === 'number'
    ? { integerValue: String(o[k]) } : { stringValue: String(o[k]) };
  return f;
}
let docs = {}, commits = [];
globalThis.fetch = async (url, opts = {}) => {
  const body = opts.body ? JSON.parse(opts.body) : {};
  const reply = (j, status = 200) => ({ ok: status < 300, status, json: async () => j });
  if (String(url).endsWith(':runQuery')) {
    return reply(Object.values(docs).map((d) => ({
      document: { name: name(d.n), fields: fields(d.data) },
    })));
  }
  if (String(url).endsWith(':batchGet')) {
    return reply(body.documents.map((nm) => {
      const d = Object.values(docs).find((x) => name(x.n) === nm);
      return d ? { found: { name: nm, fields: fields(d.data) } } : { missing: nm };
    }));
  }
  if (String(url).endsWith(':commit')) {
    commits.push(body.writes);
    return reply({});
  }
  const m = String(url).match(/errorLogs\/([a-f0-9]{32})$/);
  if (m) {
    const d = Object.values(docs).find((x) => id(x.n) === m[1]);
    return d ? reply({ name: name(d.n), fields: fields(d.data) }) : reply({}, 404);
  }
  throw new Error('unexpected fetch ' + url);
};
function setup(list) {
  docs = {}; commits = [];
  for (const d of list) docs[d.n] = d;
}
const base = (n, extra = {}) => ({
  n,
  data: {
    module: 'm', message: 'ছোট ভুল ' + n, kind: 'error', count: 1,
    version: 'z315', page: '/', firstSeen: Date.now(), lastSeen: Date.now(),
    expireAt: Date.now() + 7 * DAY, critical: 0, ...extra,
  },
});

test('recycle মেয়াদ ৭ দিন, validIds dedupe + invalid বাদ', () => {
  assert.equal(__test.RECYCLE_MS, 7 * DAY);
  assert.deepEqual(__test.validIds({ ids: [id(1), id(1), 'x', id(2)] }), [id(1), id(2)]);
});

test('list: active/recycle আলাদা, মেয়াদোত্তীর্ণ active auto-delete সরাসরি (recycle নয়), পুরনো recycle purge, critical থাকে', async () => {
  const now = Date.now();
  setup([
    base(1),
    base(2, { deletedAt: now - DAY, recycleExpireAt: now + 6 * DAY, expireAt: 0 }),
    base(3, { expireAt: now - 1000, lastSeen: now - 8 * DAY }),
    base(4, { deletedAt: now - 8 * DAY, recycleExpireAt: now - 1000, expireAt: 0 }),
    base(5, { message: 'ReferenceError: x is not defined', expireAt: 0, lastSeen: now - 30 * DAY }),
  ]);
  const r = await __test.list('at');
  assert.deepEqual(r.items.map((d) => d.id).sort(), [id(1), id(5)].sort());
  assert.deepEqual(r.recycleItems.map((d) => d.id), [id(2)]);
  assert.equal(r.movedToRecycle, 0);
  assert.equal(r.purged, 2);
  const writes = commits.flat();
  assert.equal(writes.length, 2);
  assert.ok(!writes.some((w) => w.update));
  assert.ok(writes.some((w) => w.delete === name(3)));
  assert.ok(writes.some((w) => w.delete === name(4)));
});

test('একটা delete = recycle bin, critical delete নয়', async () => {
  setup([base(1), base(2, { message: 'Failed to fetch' })]);
  const r = await __test.clear('at', { id: id(1) });
  assert.equal(r.movedToRecycle, 1);
  assert.ok(r.recycleExpireAt > Date.now() + 6 * DAY);
  const c = await __test.clear('at', { id: id(2) });
  assert.equal(c.ok, false);
  assert.match(c.error, /Critical/);
});

test('bulk delete: নির্বাচিত recycle-এ, critical/already-recycled skip', async () => {
  const now = Date.now();
  setup([
    base(1), base(2),
    base(3, { message: 'Failed to fetch' }),
    base(4, { deletedAt: now, recycleExpireAt: now + 7 * DAY, expireAt: 0 }),
  ]);
  const r = await __test.clearMany('at', { ids: [id(1), id(2), id(3), id(4)] });
  assert.equal(r.movedToRecycle, 2);
  assert.equal(r.skippedCritical, 1);
});

test('সব delete: active সাধারণ সব recycle-এ, critical + আগের recycle থাকে', async () => {
  const now = Date.now();
  setup([
    base(1), base(2, { message: 'Failed to fetch' }),
    base(3, { deletedAt: now, recycleExpireAt: now + 7 * DAY, expireAt: 0 }),
  ]);
  const r = await __test.clearAll('at');
  assert.equal(r.movedToRecycle, 1);
  assert.equal(r.keptCritical, 1);
});

test('restore একটা + bulk: deletedAt মুছে active মেয়াদ নতুন ৭ দিন', async () => {
  const now = Date.now();
  setup([
    base(1, { deletedAt: now - DAY, recycleExpireAt: now + 6 * DAY, expireAt: 0 }),
    base(2, { deletedAt: now - DAY, recycleExpireAt: now + 6 * DAY, expireAt: 0 }),
    base(3),
  ]);
  assert.equal((await __test.restore('at', { id: id(1) })).restored, 1);
  let upd = commits.flat().find((w) => w.update);
  assert.equal(upd.update.fields.deletedAt.integerValue, '0');
  assert.ok(Number(upd.update.fields.expireAt.integerValue) > now + 6 * DAY);
  commits = [];
  const r = await __test.restoreMany('at', { ids: [id(2), id(3)] });
  assert.equal(r.restored, 1);
});

test('recycle থেকে স্থায়ী delete একটা; active সরাসরি purge নয়; critical নয়', async () => {
  const now = Date.now();
  setup([
    base(1, { deletedAt: now, recycleExpireAt: now + 7 * DAY, expireAt: 0 }),
    base(2),
    base(3, { message: 'Failed to fetch', deletedAt: now, recycleExpireAt: now + 7 * DAY }),
  ]);
  assert.equal((await __test.purge('at', { id: id(1) })).purged, 1);
  assert.equal((await __test.purge('at', { id: id(2) })).ok, false);
  assert.equal((await __test.purge('at', { id: id(3) })).ok, false);
});

test('recycle bulk + সব স্থায়ী delete: শুধু recycle-এর সাধারণ', async () => {
  const now = Date.now();
  const rec = { deletedAt: now, recycleExpireAt: now + 7 * DAY, expireAt: 0 };
  setup([base(1, rec), base(2, rec), base(3), base(4, { ...rec, message: 'Failed to fetch' })]);
  const r = await __test.purgeMany('at', { ids: [id(1), id(3), id(4)] });
  assert.equal(r.purged, 1);
  assert.equal(r.skippedActive, 1);
  assert.equal(r.skippedCritical, 1);
  commits = [];
  const all = await __test.purgeAll('at');
  assert.equal(all.purged, 2);
  assert.equal(all.skippedCritical, 1);
});

test('client: individual + bulk restore/delete, select-all, password bulk/all, দুই-ধাপ individual purge', () => {
  for (const x of [
    'data-errsel', 'data-recsel', 'errSelAll', 'errRecSelAll',
    "action:'clearMany'", "action:'clearAll'",
    "action:'restore'", "action:'restoreMany'",
    "action:'purge'", "action:'purgeMany'", "action:'purgeAll'",
    '♻️ Recycle bin', 'নির্বাচিত restore', 'Delete — নির্বাচিত স্থায়ীভাবে',
    'Delete — recycle bin-এর সব স্থায়ীভাবে', 'data-confirm',
    'আর restore করা যাবে না', 'reauthenticateWithCredential',
  ]) assert.ok(client.includes(x), x);
  assert.ok(api.includes("'restoreMany'"));
  assert.ok(api.includes("'purgeAll'"));
});

test('guide bn+en recycle bin, version z315', () => {
  assert.ok(client.includes('auto-delete সরাসরি স্থায়ীভাবে'));
  assert.ok(client.includes('শুধু admin নিজে মুছলে recycle bin-এ যায়'));
  assert.ok(client.includes('auto-delete permanently without entering the recycle bin'));
  assert.match(fs.readFileSync(new URL('../js/ver.txt', import.meta.url), 'utf8').trim(),/^2026\.12\.26z\d+$/);
});
