// z271 gate-mandatory mock proof: payload key gate দিয়ে আসে,
// শুধু extra.key ফেরত যায়, অন্য path আগের মতোই আটকায়।
// Network/Firestore quota: শূন্য (সব fetch mock)।
import test from 'node:test';
import assert from 'node:assert/strict';

process.env.FIREBASE_API_KEY = 'mock';
process.env.FIREBASE_SERVICE_ACCOUNT = JSON.stringify({
  client_email: 'mock@example.com',
  private_key: '-----BEGIN PRIVATE KEY-----\nMOCK\n-----END PRIVATE KEY-----\n',
});

let firestoreReads = 0;
globalThis.fetch = async (url, opts = {}) => {
  const u = String(url);
  if (u.includes('identitytoolkit')) {
    return { ok: true, status: 200, json: async () => ({ users: [{ localId: 'u1', email: 'user@example.com', emailVerified: true }] }) };
  }
  if (u.includes('oauth2.googleapis.com')) {
    return { ok: true, status: 200, json: async () => ({ access_token: 'at', expires_in: 3600 }) };
  }
  if (u.includes('firestore.googleapis.com')) {
    firestoreReads++;
    if (u.includes('code-key_json')) {
      return { ok: true, status: 200, json: async () => ({ fields: { extra: { mapValue: { fields: { key: { stringValue: 'SECRETKEY' }, other: { stringValue: 'NOPE' } } } }, secretField: { stringValue: 'NOPE' } } }) };
    }
    return { ok: false, status: 404, json: async () => ({}) };
  }
  throw new Error('unexpected fetch ' + u);
};

// serviceToken() আসল RSA sign চাইবে — mock key দিয়ে fail করবে,
// তাই handler-এর serviceToken পথ এড়াতে crypto sign stub করা হয়।
import crypto from 'node:crypto';
const origCreateSign = crypto.createSign;
crypto.createSign = () => ({ update() { return this; }, sign() { return 'sig'; } });

const handler = (await import('../api/chunk.js')).default;

function mockRes() {
  return {
    statusCode: 0, body: null, headers: {},
    setHeader(k, v) { this.headers[k] = v; },
    status(c) { this.statusCode = c; return this; },
    json(b) { this.body = b; return this; },
    end() { return this; },
  };
}

test('payload key gate দিয়ে আসে, শুধু extra.key', async () => {
  const res = mockRes();
  await handler({ method: 'POST', headers: {}, body: { path: 'content/code-key_json', idToken: 'tok' } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.data.extra.key, 'SECRETKEY');
  assert.equal(res.body.data.extra.other, undefined);
  assert.equal(res.body.data.secretField, undefined);
});

test('key cache: দ্বিতীয়বার Firestore read বাড়ে না', async () => {
  const before = firestoreReads;
  const res = mockRes();
  await handler({ method: 'POST', headers: {}, body: { path: 'content/code-key_json', idToken: 'tok' } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(firestoreReads, before);
});

test('অন্য content doc gate দিয়ে খোলে না', async () => {
  const res = mockRes();
  await handler({ method: 'POST', headers: {}, body: { path: 'content/secret_json', idToken: 'tok' } }, res);
  assert.equal(res.statusCode, 400);
});

test('login token ছাড়া key মেলে না', async () => {
  const res = mockRes();
  await handler({ method: 'POST', headers: {}, body: { path: 'content/code-key_json' } }, res);
  assert.equal(res.statusCode, 401);
});

test('GET-এ gate version marker', async () => {
  const res = mockRes();
  await handler({ method: 'GET', headers: {}, body: {} }, res);
  assert.equal(res.statusCode, 405);
  assert.equal(res.body.gate, 'z271');
});
