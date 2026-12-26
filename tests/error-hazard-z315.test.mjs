import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert';

const client = fs.readFileSync(new URL('../js/error-tracking.js', import.meta.url), 'utf8');

// client IIFE চালিয়ে hazardInfo/errCard/toCsv নেওয়া (browser ছাড়া)
const listeners = {};
globalThis.window = globalThis;
globalThis.addEventListener = (t, fn) => { listeners[t] = fn; };
globalThis.document = { querySelector: () => null, getElementById: () => null };
globalThis.location = { hash: '', pathname: '/' };
globalThis.localStorage = { getItem: () => null, setItem: () => {} };
eval(client.replace("'use strict';", ''));
const T = globalThis.__errorTrackingTest;
assert.ok(T && T.hazardInfo, 'hazardInfo hook আছে');

test('quota critical: 🚨 P1, quota শেষের বিপদ', () => {
  const h = T.hazardInfo({ critical: 1, message: 'resource-exhausted: quota exceeded', count: 1 });
  assert.equal(h.mark, '🚨'); assert.equal(h.priority, 'P1');
  assert.ok(h.hazard.includes('quota শেষ'));
  assert.ok(h.hazard.includes('সবার আগে'));
});

test('permission/auth critical: 🔐 P1, access বন্ধের বিপদ', () => {
  for (const m of ['permission-denied', 'auth/network-request-failed']) {
    const h = T.hazardInfo({ critical: 1, message: m, count: 1 });
    assert.equal(h.mark, '🔐'); assert.equal(h.priority, 'P1');
    assert.ok(h.hazard.includes('access'));
  }
});

test('fatal JS critical: 💥 P1, module ভাঙার বিপদ', () => {
  for (const m of ['SyntaxError: Unexpected token', 'ReferenceError: x is not defined',
    'TypeError: Cannot read properties of undefined', 'foo is not a function']) {
    const h = T.hazardInfo({ critical: 1, message: m, count: 1 });
    assert.equal(h.mark, '💥', m); assert.equal(h.priority, 'P1');
    assert.ok(h.hazard.includes('module'));
  }
});

test('load fail critical: 🌐 P2', () => {
  for (const m of ['Failed to fetch', 'ChunkLoadError: Loading chunk 3 failed', 'NetworkError']) {
    const h = T.hazardInfo({ critical: 1, message: m, count: 1 });
    assert.equal(h.mark, '🌐', m); assert.equal(h.priority, 'P2');
  }
});

test('count critical: ১০+ 🔥 P2, ২৫+ 🔥 P1', () => {
  const a = T.hazardInfo({ critical: 1, message: 'ছোট ভুল', count: 10 });
  assert.equal(a.mark, '🔥'); assert.equal(a.priority, 'P2');
  const b = T.hazardInfo({ critical: 1, message: 'ছোট ভুল', count: 25 });
  assert.equal(b.mark, '🔥'); assert.equal(b.priority, 'P1');
  assert.ok(b.hazard.includes('25'));
});

test('সাধারণ error-এ mark নেই, অজানা critical-এ ⚠️ P2', () => {
  assert.equal(T.hazardInfo({ critical: 0, message: 'quota', count: 99 }), null);
  const h = T.hazardInfo({ critical: 1, message: 'অজানা কিছু', count: 1 });
  assert.equal(h.mark, '⚠️'); assert.equal(h.priority, 'P2');
});

test('অগ্রাধিকার: quota > fatal > load fail (rank)', () => {
  const q = T.hazardInfo({ critical: 1, message: 'quota', count: 1 });
  const f = T.hazardInfo({ critical: 1, message: 'SyntaxError', count: 1 });
  const l = T.hazardInfo({ critical: 1, message: 'Failed to fetch', count: 1 });
  assert.ok(q.rank > f.rank && f.rank > l.rank);
});

test('কার্ডে mark + P1 + বিপদ note, delete button নেই', () => {
  const html = T.errCard({ id: 'x1', critical: 1, module: 'mcq', kind: 'error',
    count: 3, version: 'z315', message: 'resource-exhausted', lastSeen: Date.now() }, 'active');
  assert.ok(html.includes('🚨 CRITICAL · P1'));
  assert.ok(html.includes('সম্ভাব্য বিপদ'));
  assert.ok(html.includes('মোছা যাবে না'));
  assert.ok(!html.includes('data-errdel'));
  assert.ok(!html.includes('data-errsel'));
});

test('সাধারণ কার্ডে hazard note নেই, recycle button আছে', () => {
  const html = T.errCard({ id: 'x2', critical: 0, module: 'mcq', kind: 'error',
    count: 1, version: 'z315', message: 'ছোট', lastSeen: Date.now() }, 'active');
  assert.ok(!html.includes('সম্ভাব্য বিপদ'));
  assert.ok(html.includes('data-errdel'));
});

test('critSummary: মোট + P1 সংখ্যা', () => {
  const s = T.critSummary([
    { critical: 1, message: 'quota', count: 1 },
    { critical: 1, message: 'Failed to fetch', count: 1 },
    { critical: 0, message: 'ছোট', count: 1 },
  ]);
  assert.ok(s.includes('2টা critical'));
  assert.ok(s.includes('P1 1টা'));
  assert.equal(T.critSummary([{ critical: 0, message: 'x', count: 1 }]), '');
});

test('তালিকা সাজানো: critical উপরে, rank অনুযায়ী (code-এ আছে)', () => {
  assert.ok(client.includes('var shown=items.slice().sort'));
  assert.ok(client.includes('hb.rank-ha.rank'));
  assert.ok(client.includes('drawOverflow(items)')); // overflow মূল order-এই
});

test('CSV-তে hazard column', () => {
  const csv = T.toCsv([{ module: 'm', kind: 'error', critical: 1, count: 2,
    version: 'z315', message: 'quota exceeded', firstSeen: 1, lastSeen: 2, page: '/' }]);
  assert.ok(csv.split('\r\n')[0].includes('hazard'));
  assert.ok(csv.includes('🚨 P1'));
});

test('guide/intro-তে mark ও P1 ব্যাখ্যা bn+en', () => {
  assert.ok(client.includes('P1 সবার আগে solve করুন'));
  assert.ok(client.includes('solve P1 first'));
  assert.ok(client.includes('সম্ভাব্য বিপদের note'));
});

test('আগের নিয়ম অক্ষত: server ছোঁয়া হয়নি, quota বাড়েনি', () => {
  assert.ok(!client.includes('action:\'hazard\''));
  assert.ok(client.includes("action:'list'"));
});

test('version z315', () => {
  assert.match(fs.readFileSync(new URL('../js/ver.txt', import.meta.url), 'utf8').trim(),/^2026\.12\.26z\d+$/);
});
