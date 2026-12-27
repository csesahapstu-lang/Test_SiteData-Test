import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const guardSrc = fs.readFileSync(new URL('../js/quota-options-guard.js', import.meta.url), 'utf8');
const sSrc = fs.readFileSync(new URL('../js/s.js', import.meta.url), 'utf8');

function loadGuard({ deadUntil = 0, fixMarker = null } = {}) {
  const session = new Map(deadUntil ? [['turingQuotaDeadUntil', String(deadUntil)]] : []);
  const local = new Map(fixMarker ? [['turingQuotaGuardFix', fixMarker]] : []);
  const store = (m) => ({
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
  });
  const sandbox = {
    console, setTimeout, setInterval: () => 0, clearInterval: () => {},
    localStorage: store(local), sessionStorage: store(session),
    location: { href: 'https://example.test/', origin: 'https://example.test' },
    document: { readyState: 'complete', body: null, getElementById: () => null, addEventListener: () => {} },
    fetch: () => Promise.resolve({ ok: true }),
    XMLHttpRequest: function () {},
    Response, Request, URL, Event: class {},
  };
  sandbox.window = sandbox;
  sandbox.XMLHttpRequest.prototype = { open() {}, send() {} };
  vm.createContext(sandbox);
  vm.runInContext(guardSrc, sandbox);
  return { guard: sandbox.QuotaOptionsGuard, session, local };
}

test('z383: stale false-positive quotaDead flag cleared once on load', () => {
  const { guard, session } = loadGuard({ deadUntil: Date.now() + 1800000 });
  assert.equal(session.has('turingQuotaDeadUntil'), false);
  assert.equal(guard.quotaDead(), false);
  assert.equal(guard.blocking(), false);
});

test('z383: real quota mark still blocks after fix marker set', () => {
  const { guard } = loadGuard({ fixMarker: 'z383' });
  guard.markQuotaDead(Date.now() + 60000);
  assert.equal(guard.quotaDead(), true);
  assert.equal(guard.blocking(), true);
});

test('z383: s.js marks quota dead only on resource-exhausted/quota/429, not permission', () => {
  const m = sSrc.match(/if \(guard && \/(.+?)\/i\.test\(msg\)\) guard\.markQuotaDead/);
  assert.ok(m, 'markQuotaDead guard regex found');
  const re = new RegExp(m[1], 'i');
  assert.equal(re.test('permission-denied'), false);
  assert.equal(re.test('unavailable'), false);
  assert.equal(re.test('timeout'), false);
  assert.equal(re.test('resource-exhausted'), true);
  assert.equal(re.test('429'), true);
});
