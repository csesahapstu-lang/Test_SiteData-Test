// z321 Terms & Conditions: সহজ ভাষা, সম্মতি gate, Account card, Guide।
// Mock test — Firestore quota খরচ হয় না, logged-in প্রমাণ নয়।
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
import zlib from 'node:zlib';

const root = new URL('../', import.meta.url);
const s = readFileSync(new URL('js/s.js', root), 'utf8');
const idx = readFileSync(new URL('index.html', root), 'utf8');
assert.match(readFileSync(new URL('js/ver.txt', root), 'utf8').trim(), /^2026\.12\.26z\d+$/);
assert(/2026\.12\.26z\d+/.test(idx), 'index version');
assert(/var VER = '2026\.12\.26z\d+'/.test(s), 's.js version');

/* placement: sign-in/pre-login file-এ Terms/FAQ লেখা নেই */
for (const [name, txt] of [['index', idx], ['s.js', s]])
  for (const bad of ['terms', 'শর্তাবলী', 'faq', 'সম্মতি দিয়ে'])
    assert(!txt.toLowerCase().includes(bad), name + ' pre-login leak: ' + bad);

/* bundle: Account card + Guide + NEW */
const z133 = readFileSync('/home/hatch/workspace/github-push/z133-build.mjs', 'utf8');
const kp = z133.match(/readFileSync\('([^']+)','utf8'\)\)\.key/)[1];
const key = Buffer.from(JSON.parse(readFileSync(kp, 'utf8')).key, 'base64');
const raw = Buffer.from(readFileSync(new URL('js/bundle.dat', root), 'utf8').trim(), 'base64');
const dec = crypto.createDecipheriv('aes-256-gcm', key, raw.subarray(0, 12));
dec.setAuthTag(raw.subarray(raw.length - 16));
const b = zlib.gunzipSync(Buffer.concat([dec.update(raw.subarray(12, raw.length - 16)), dec.final()])).toString('utf8');
assert(!b.includes("card.id='termsCard'")||b.includes('old.remove()'), 'z354: terms card removed from account');
assert(b.includes('📜 শর্তাবলী ও গোপনীয়তা'), 'card label');
assert(b.includes("id:'terms-privacy-guide'"), 'guide entry');
for (const a of ['শর্ত', 'terms', 'privacy', 'গোপনীয়তা', 'condition'])
  assert(b.includes(a), 'alias ' + a);
assert(/GUIDE_LATEST=\{version:'2026\.12\.26z\d+'/.test(b), 'guide NEW version');
assert(b.includes("'terms-privacy-guide','sidebar-minus-guide'"), 'guide NEW id');
assert(!b.includes('faqItems'), 'no FAQ user section yet');
/* consent inside app, সহজ ভাষা, secret guard */
for (const h of ['সম্মতি দিয়ে এগিয়ে যান','পুরো শর্ত পড়ুন / Read full terms','সম্মতি দেব না / লগআউট','font-size:15.5px;line-height:1.75','"bnTitle":"সম্মতি"','প্রশ্ন ও অন্য content','Package আর টাকা (চালু হলে)','অ্যাকাউন্ট মোছা আর নিজের তথ্য','আপনার লেখা বা ছবি নিয়ে অভিযোগ','বয়স কম হলে','আপনার তথ্য — সহজ ভাষায়','যোগাযোগ / সমস্যা জানান থেকে বার্তা পাঠান','"enTitle":"Agreeing"','Packages and payment (when launched)','Your data — in simple words'])
  assert(b.includes(h), 'bundle terms: ' + h);
assert(b.includes("{terms:{v:T.v,at:at}}"), 'consent record shape');
assert(b.includes("fs.doc(C.fdb,'users',C.uid)"), 'own profile doc');
const seg = b.slice(b.indexOf('z322 Terms'),b.indexOf('/* z326 User Settings module'));
assert(!seg.includes('publicProfiles'), 'never publicProfiles');
assert(!/onSnapshot/.test(seg), 'no watch');
const userText = seg.slice(seg.indexOf('var SEED='), seg.indexOf('var DOC'));
for (const bad of ['180','2,000','bot pattern','chunk','server gate','collection','endpoint','recentExam','contentV2','device binding','proofreading','প্রুফরিডিং','locked feature','raw key','source link','Firestore','quota'])
  assert(!userText.toLowerCase().includes(bad.toLowerCase()), 'secret leak: ' + bad);

/* mock consent decision: cache/Data OFF/fail-open/missing/version */
async function run({ cache = null, dataOff = false, docData = null, readError = false }) {
  const calls = { view: 0, reads: 0 };
  const store = {};
  if (cache) store.turingTermsConsent = JSON.stringify(cache);
  if (dataOff) store.turingAdminDataLoadOff = '1';
  const el = () => ({ style: {}, innerHTML: '', appendChild() {}, querySelector: () => el(), remove() {} });
  const sandbox = {
    console, setTimeout: () => 0,
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
    document: { getElementById: () => null, createElement: el, body: { appendChild() {} } },
    addGuideFeature: () => {},
  };
  sandbox.window = sandbox;
  sandbox.ITQA_CLOUD = { ready: true, uid: 'u1', fdb: {}, auth: {}, M: {
    fs: { doc: (db, col, id) => ({ col, id }),
      getDoc: async () => { calls.reads++; if (readError) throw new Error('quota'); return { exists: () => !!docData, data: () => docData }; },
      setDoc: async () => {} },
    auth: { signOut: () => {} } } };
  const origCreate = sandbox.document.createElement;
  sandbox.document.createElement = () => { calls.view++; return el(); };
  vm.createContext(sandbox);
  vm.runInContext(seg.slice(seg.indexOf('(function(){')), sandbox);
  await new Promise(r => setImmediate(r));
  return calls;
}
let r = await run({ cache: { uid: 'u1', v: 1, at: 1 } });
assert.deepEqual([r.reads], [1], 'warm cache: 1 read (published terms check)');
r = await run({ dataOff: true });
assert.deepEqual([r.reads], [0], 'Data OFF: defer, no fetch');
r = await run({ readError: true });
assert.equal(r.reads, 2, 'read error: fail-open (no modal)');
r = await run({ docData: { terms: { v: 1, at: 5 } } });
assert.equal(r.reads, 2, 'consented: terms doc + profile');
r = await run({ docData: {} });
assert.equal(r.reads, 2, 'no consent: terms doc + profile, modal path');

new vm.Script(b, { filename: 'bundle.js' });
new vm.Script(s, { filename: 's.js' });
console.log('terms-z321 ok');
