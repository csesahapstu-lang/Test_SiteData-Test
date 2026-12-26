// Automated smoke/unit tests — Turing IT Job Solution (test repo)
// Run: npm test   (node:test, no extra dependency, no network, no quota)
// Report-only in CI for now: a failure must not block deploy.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('version marker consistent: ver.txt = s.js VER = index guard', () => {
  const ver = read('js/ver.txt').trim();
  assert.match(ver, /^\d{4}\.\d{2}\.\d{2}z\d+$/);
  assert.ok(read('js/s.js').includes("var VER = '" + ver + "'"), 's.js VER mismatch');
  assert.ok(read('index.html').includes("var E='" + ver + "'"), 'index version guard mismatch');
});

test('index script references exist in repo', () => {
  const html = read('index.html');
  const srcs = [...html.matchAll(/<script[^>]*src="([^"?]+)/g)].map((m) => m[1]);
  assert.ok(srcs.length >= 5);
  for (const s of srcs) assert.ok(fs.existsSync(path.join(root, s)), 'missing ' + s);
});

test('eslint config loads and is report-only shaped', async () => {
  const cfg = (await import(path.join(root, 'eslint.config.mjs'))).default;
  assert.ok(Array.isArray(cfg) && cfg.length >= 2);
  assert.ok(cfg[0].ignores.some((x) => x.includes('.dat')));
});

function loadClient(file, extra) {
  const store = {};
  const sandbox = {
    console, Promise,
    setTimeout: () => 0, setInterval: () => 0, clearInterval: () => {},
    Date, JSON, Math, String, Number,
    location: { hash: '#viva', pathname: '/Test_SiteData-Test/' },
    localStorage: { getItem: (k) => store[k] || null, setItem: (k, v) => { store[k] = v; } },
    sessionStorage: { getItem: () => null, setItem: () => {} },
    document: { querySelector: () => null, createElement: () => ({ style: {}, querySelector: () => null }), body: { appendChild() {} } },
    fetch: () => Promise.resolve({ json: () => Promise.resolve({ ok: true }) }),
    ...(extra || {}),
  };
  sandbox.window = sandbox;
  sandbox.window.addEventListener = () => {};
  vm.createContext(sandbox);
  vm.runInContext(read(file), sandbox);
  return sandbox;
}

test('error tracking: throttle, caps, mail stripped', () => {
  const sb = loadClient('js/error-tracking.js', {
    __ITQA_VER: 'test',
    QuotaOptionsGuard: { dataOff: () => false },
    ITQA_CLOUD: { user: { getIdToken: () => Promise.resolve('tok') } },
  });
  const T = sb.window.__errorTrackingTest;
  assert.equal(T.clean('a b@c.com d', 50), 'a [mail] d');
  T.setSession(5);
  assert.equal(T.shouldSend('x', Date.now(), { count: 0 }), false, 'session cap');
  T.setSession(0);
  assert.equal(T.shouldSend('x', Date.now(), { count: 20 }), false, 'day cap');
  assert.equal(T.shouldSend('x', Date.now(), { count: 0 }), true);
});

test('login history: quota-safe shouldLog', () => {
  const sb = loadClient('src/login-history.js');
  const T = sb.window.__loginHistoryTest;
  const now = Date.now();
  assert.equal(T.shouldLog(now, { session: true, day: T.dayKey(now), count: 0 }), false);
  assert.equal(T.shouldLog(now, { session: false, day: T.dayKey(now), count: 3 }), false);
  assert.equal(T.shouldLog(now, { session: false, day: T.dayKey(now), count: 2 }), true);
  assert.equal(T.shouldLog(now, { session: false, day: '2000-1-1', count: 99 }), true);
});

test('error-log api helpers: fingerprint dedupe + clean', async () => {
  const api = await import(path.join(root, 'api/error-log.js'));
  assert.equal(api.__test.fingerprint('viva', 'Boom', 'z1'),
    api.__test.fingerprint('viva', 'Boom', 'z1'));
  assert.notEqual(api.__test.fingerprint('viva', 'Boom', 'z1'),
    api.__test.fingerprint('viva', 'Boom2', 'z1'));
  assert.equal(api.__test.clean('x@y.com boom', 50), '[mail] boom');
});

test('data JSON path rewrite: root -> data/, same-origin only', () => {
  const sb = loadClient('js/quota-options-guard.js', {
    document: { readyState: 'complete', body: null, getElementById: () => null, createElement: () => ({ style: {} }) },
    location: { href: 'https://csesahapstu-lang.github.io/Test_SiteData-Test/', origin: 'https://csesahapstu-lang.github.io', pathname: '/Test_SiteData-Test/' },
    URL,
  });
  const dp = sb.window.QuotaOptionsGuard.dataPath;
  assert.equal(dp('circulars.json?v=1'), 'data/circulars.json?v=1');
  assert.equal(dp('./tutorials.json'), './data/tutorials.json');
  assert.equal(dp('/Test_SiteData-Test/circulars.json'), '/Test_SiteData-Test/data/circulars.json');
  assert.equal(dp('data/circulars.json'), 'data/circulars.json');
  assert.equal(dp('https://csesahapstu-lang.github.io/Test_SiteData-Test/tutorials.json'),
    '/Test_SiteData-Test/data/tutorials.json');
  assert.equal(dp('https://turing-83b2b.web.app/circulars.json'),
    'https://turing-83b2b.web.app/circulars.json');
});

test('data JSON files live in data/ and parse', () => {
  for (const f of ['circulars.json', 'tutorials.json', 'recent-question-candidates.json']) {
    assert.ok(fs.existsSync(path.join(root, 'data', f)), 'missing data/' + f);
    JSON.parse(read('data/' + f));
  }
});
