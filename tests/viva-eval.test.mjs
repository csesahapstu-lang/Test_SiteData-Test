/* z272: Viva evaluation server retry/timeout mock proof.
   No network, no Gemini quota: global fetch stubbed. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

process.env.GEMINI_API_KEY = 'test-fake-key';
const { default: handler } = await import('../api/viva.js');

function mockRes() {
  const r = { statusCode: 0, body: null, headers: {},
    setHeader(k, v) { r.headers[k] = v; },
    status(c) { r.statusCode = c; return r; },
    json(b) { r.body = b; return r; },
    end() { return r; } };
  return r;
}
const req = () => ({ method: 'POST', headers: {},
  body: { question: 'Q', modelAnswer: 'A', typedText: 'A' } });
const geminiOk = () => ({ ok: true, status: 200,
  json: async () => ({ candidates: [{ content: { parts: [
    { text: JSON.stringify({ results: [{ score: 9, correct: ['A'], missing: [], feedback: 'ভালো' }] }) }] } }] }) });

test('Gemini 503 then success: retry works, score returned', async () => {
  let calls = 0;
  global.fetch = async () => { calls++;
    return calls === 1 ? { ok: false, status: 503, json: async () => ({}) } : geminiOk(); };
  const res = mockRes();
  await handler(req(), res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.score, 9);
  assert.equal(calls, 2);
});

test('Gemini 403: no retry loop, exact error surfaces', async () => {
  let calls = 0;
  global.fetch = async () => { calls++; return { ok: false, status: 403, json: async () => ({}) }; };
  const res = mockRes();
  await handler(req(), res);
  assert.equal(res.statusCode, 502);
  assert.match(String(res.body.error), /Gemini 403/);
  assert.equal(calls, 1);
});

test('server budget fits client 60s: maxDuration 60, attempt 18s x3', () => {
  const src = fs.readFileSync(new URL('../api/viva.js', import.meta.url), 'utf8');
  assert.match(src, /export const maxDuration = 60/);
  assert.match(src, /AbortSignal\.timeout\(18000\)/);
  assert.ok(18 * 3 + 1 < 60, 'retry budget inside client timeout');
});
