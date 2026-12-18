// সাম্প্রতিক সার্কুলার ও পরীক্ষা — auto fetch
// Primary source: Teletalk Alljobs-এর নিজস্ব public API থেকে সরাসরি
//   (alljobs.teletalk.com.bd/api/v1/govt-jobs/list) — অন্য কারো feed-এর ওপর
//   নির্ভর নয়। দিনে মাত্র ২ বার চলে, একটাই request।
// Bangladesh Bank e-Recruitment automated access-এ bot-protection challenge
//   দেয়, তাই BB notice এখনো board.akibh.dev-এর public feed থেকে আসে
//   (credit সহ, hammer করা হয় না)।
// তৃতীয় উৎস: BPSC (bpsc.gov.bd/pages/notices) সরাসরি — BCS/non-cadre
//   পরীক্ষা ও ফলাফলের notice, যেগুলো Alljobs-এ আসে না। একই circular
//   Alljobs-এ থাকলে duplicate বাদ। BPSC আনা ব্যর্থ হলে বাকি flow অপরিবর্তিত।
// Teletalk সরাসরি আনা ব্যর্থ/অবিশ্বাস্য হলে
//   পুরো feed-টাই fallback; দুটোই ব্যর্থ হলে আগের circulars.json অক্ষত থাকে
//   (ভালো data কখনো খালি/ভাঙা data দিয়ে overwrite হয় না)।
// Output: repo root-এ circulars.json (শুধু headline/তারিখ/link — পুরো লেখা নয়)
// Firestore read/write: শূন্য।
import { writeFileSync, readFileSync, existsSync } from 'node:fs';

const TELETALK_API = process.env.CIRCULARS_TELETALK_URL
  || 'https://alljobs.teletalk.com.bd/api/v1/govt-jobs/list?skipLimit=YES';
const FEED = process.env.CIRCULARS_FEED_URL || 'https://board.akibh.dev/notices.json';
const BPSC_NOTICES = process.env.CIRCULARS_BPSC_URL || 'https://bpsc.gov.bd/pages/notices';
const OUT = process.env.CIRCULARS_OUT
  ? new URL('file://' + process.env.CIRCULARS_OUT)
  : new URL('../circulars.json', import.meta.url);
const MAX = 80;
const KEEP_PAST_DAYS = 14; // মেয়াদ শেষের ১৪ দিন পর্যন্ত greyed দেখাবে
const UA = 'TuringITJobSolution circulars fetch (2x/day; contact via app)';

const IT_RE = /\b(computer|programmer|programming|ict|software|system analyst|network|data entry|database|it officer|information technology|maintenance engineer|assistant director \(ict\)|senior officer \(it\))/i;

function typeOf(n) {
  const t = String(n.title || '').toLowerCase();
  if (/admit|প্রবেশপত্র/.test(t)) return 'admit';
  if (n.category === 'result' || /result|ফলাফল/.test(t)) return 'result';
  if (n.category === 'viva' || /viva/.test(t)) return 'viva';
  if (n.category === 'exam' || /exam|mcq test|written test|পরীক্ষা/.test(t)) return 'exam';
  if (n.category === 'job') return 'circular';
  return 'exam';
}
function cleanOrg(s) {
  return String(s || '').replace(/\s+/g, ' ').replace(/\s*\([A-Z0-9][A-Z0-9 ]{1,}\)\s*$/, '').trim().slice(0, 90);
}
function validDate(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')); }
// একটা circular-এর সব পদের published_date থেকে প্রকাশের তারিখ বাছাই।
// Teletalk API-তে মাঝে মাঝে একটা row-তে বহু পুরনো ভুল তারিখ থাকে
// (যেমন PMGCC-র এক পদে 2001-01-30) — শুধু সবচেয়ে আগেরটা নিলে সেটাই
// publishedAt হয়ে যায়। তাই অবাস্তব পুরনো (2020-এর আগে, deadline-এর
// ২ বছরেরও বেশি আগে, বা deadline-এর পরে) তারিখ বাদ, তারপর দলের
// median তারিখ থেকে ১৮০ দিনের বেশি দূরের outlier-ও বাদ; বাকিগুলোর
// মধ্যে সবচেয়ে আগেরটাই প্রকাশের তারিখ।
function pickPublishedAt(dates, deadline) {
  const dl = Date.parse(deadline + 'T00:00:00Z');
  const plausible = dates.filter(d => {
    if (!validDate(d)) return false;
    const t = Date.parse(d + 'T00:00:00Z');
    return d >= '2020-01-01' && t <= dl && t >= dl - 730 * 86400000;
  }).sort();
  if (!plausible.length) return '';
  const median = Date.parse(plausible[Math.floor(plausible.length / 2)] + 'T00:00:00Z');
  const near = plausible.filter(d => Math.abs(Date.parse(d + 'T00:00:00Z') - median) <= 180 * 86400000);
  return near.length ? near[0] : plausible[0];
}
function hash12(s) {
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < s.length; i++) {
    h1 = Math.imul(h1 ^ s.charCodeAt(i), 0x01000193) >>> 0;
    h2 = Math.imul(h2 + s.charCodeAt(i), 0x85ebca6b) >>> 0;
  }
  return (h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0')).slice(0, 12);
}

const today = new Date(); today.setHours(0, 0, 0, 0);
const todayStr = today.toISOString().slice(0, 10);
const cutoff = new Date(today.getTime() - KEEP_PAST_DAYS * 86400000).toISOString().slice(0, 10);
const far = new Date(today.getTime() + 270 * 86400000).toISOString().slice(0, 10);

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { 'user-agent': UA, accept: 'application/json' },
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(url + ' HTTP ' + res.status);
  return res.json();
}

// --- Primary: Teletalk Alljobs সরাসরি ---
// API প্রতিটা পদের আলাদা row দেয়; একই প্রতিষ্ঠান + একই deadline-এর পদগুলো
// একটা circular-এ জড়ো করা হয় (আগের feed-এর আকারের সঙ্গে হুবহু মিলিয়ে)।
async function fetchTeletalk() {
  const data = await fetchJson(TELETALK_API);
  const rows = data && Array.isArray(data.govtJobs) ? data.govtJobs : null;
  if (!rows || rows.length < 50) throw new Error('teletalk implausible: ' + (rows ? rows.length : 'no') + ' posts');
  const groups = new Map();
  for (const j of rows) {
    const orgName = String((j.job_utilities_govtorganization || {}).name || '').replace(/\s+/g, ' ').trim();
    const deadline = String(j.deadline_date || '').slice(0, 10);
    const post = String(j.job_title || '').replace(/\s+/g, ' ').trim();
    if (!orgName || !post || !validDate(deadline)) continue;
    const key = orgName.toLowerCase() + '|' + deadline;
    if (!groups.has(key)) groups.set(key, { orgName, deadline, posts: [], vacancies: 0, sites: new Map(), publishedDates: [] });
    const g = groups.get(key);
    if (!g.posts.includes(post)) g.posts.push(post);
    const vac = parseInt(j.vacancy, 10);
    if (Number.isFinite(vac) && vac > 0) g.vacancies += vac;
    const site = String(j.application_site || '').trim().replace(/^http:\/\//, 'https://');
    if (/^https:\/\/[^\s]+\.teletalk\.com\.bd(\/[^\s]*)?$/.test(site)) {
      g.sites.set(site, (g.sites.get(site) || 0) + 1);
    }
    const pub = String(j.published_date || '').slice(0, 10);
    if (validDate(pub)) g.publishedDates.push(pub);
  }
  const items = [];
  for (const g of groups.values()) {
    if (g.deadline < cutoff || g.deadline > far) continue;
    const link = [...g.sites.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
    if (!link) continue; // official apply link ছাড়া item নয়
    const title = g.orgName.slice(0, 180);
    items.push({
      id: 'teletalk-alljobs:' + hash12(link + '|' + g.deadline),
      type: 'circular',
      title,
      org: cleanOrg(g.orgName),
      date: g.deadline,
      publishedAt: pickPublishedAt(g.publishedDates, g.deadline),
      link,
      vacancies: g.vacancies > 0 ? g.vacancies : null,
      jobs: g.posts.slice(0, 6),
      it: IT_RE.test(title + ' ' + g.posts.join(' ')),
      source: 'Teletalk Alljobs',
    });
  }
  if (items.length < 15) throw new Error('teletalk implausible: ' + items.length + ' circulars');
  return items;
}

// --- Fallback / BB: board.akibh.dev public feed (আগের logic অপরিবর্তিত) ---
async function fetchFeed() {
  const data = await fetchJson(FEED);
  if (!data || !Array.isArray(data.notices) || !data.notices.length) throw new Error('feed empty/invalid');
  const seen = new Set();
  const items = [];
  for (const n of data.notices) {
    const title = String(n.title || '').replace(/\s+/g, ' ').trim().slice(0, 180);
    const url = String(n.url || '').trim();
    if (title.length < 3 || !/^https?:\/\/[^\s]+$/.test(url)) continue;
    let date = validDate(n.deadline) ? n.deadline : (validDate(n.publishedAt) ? n.publishedAt : '');
    // feed-এ মাঝে মাঝে অবাস্তব দূরের তারিখ থাকে — তখন প্রকাশের তারিখই ধরা হয়
    if (date > far) date = validDate(n.publishedAt) ? n.publishedAt : '';
    if (!date || date < cutoff) continue;
    const key = (n.id || url + '|' + title).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const jobs = Array.isArray(n.jobTitles) ? n.jobTitles.slice(0, 6) : [];
    const hay = title + ' ' + jobs.join(' ') + ' ' + (n.organization || '');
    items.push({
      id: String(n.id || key).slice(0, 60),
      type: typeOf(n),
      title,
      org: cleanOrg(n.organization) || (n.sourceId === 'bb-erecruitment' ? 'Bangladesh Bank' : ''),
      date,
      publishedAt: validDate(n.publishedAt) ? n.publishedAt : '',
      link: url.replace(/^http:\/\//, 'https://'),
      vacancies: Number.isFinite(+n.vacancies) && +n.vacancies > 0 ? +n.vacancies : null,
      jobs,
      it: IT_RE.test(hay),
      source: n.sourceId === 'bb-erecruitment' ? 'Bangladesh Bank e-Recruitment' : 'Teletalk Alljobs',
    });
  }
  if (items.length < 15) throw new Error('feed implausible: ' + items.length + ' items');
  return { items, generatedAt: data.generatedAt || null };
}

// --- তৃতীয় উৎস: BPSC notice সরাসরি (bpsc.gov.bd) ---
// Table-এর প্রতিটা row: title, publish_date (বাংলা অঙ্কে DD-MM-YYYY), দেখুন link।
// শুধু সাম্প্রতিক (KEEP_PAST_DAYS-এর মধ্যে প্রকাশিত) notice নেওয়া হয় —
// পুরনো result/যোগদান notice দিয়ে list ভরানো হয় না।
const BN_DIGITS = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };
function bnDateToIso(s) {
  const m = String(s || '').replace(/[০-৯]/g, c => BN_DIGITS[c]).match(/(\d{1,2})-(\d{1,2})-(\d{4})/);
  if (!m) return '';
  const iso = m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
  return validDate(iso) ? iso : '';
}
function stripTags(s) {
  return String(s || '').replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ').trim();
}
async function fetchBpsc() {
  const res = await fetch(BPSC_NOTICES, {
    headers: { 'user-agent': UA, accept: 'text/html' },
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error('bpsc HTTP ' + res.status);
  const html = await res.text();
  const rows = html.match(/<tr class="table-tr">[\s\S]*?<\/tr>/g) || [];
  if (rows.length < 3) throw new Error('bpsc implausible: ' + rows.length + ' rows');
  const soon = new Date(today.getTime() + 2 * 86400000).toISOString().slice(0, 10);
  const items = [];
  for (const row of rows) {
    const titleM = row.match(/data-column="title">([\s\S]*?)<\/td>/);
    const dateM = row.match(/data-column="publish_date">[\s\S]*?<span>([\s\S]*?)<\/span>/);
    const linkM = row.match(/href="(\/pages\/notices\/[^"]+)"/);
    if (!titleM || !dateM || !linkM) continue;
    const title = stripTags(titleM[1]).slice(0, 180);
    const publishedAt = bnDateToIso(stripTags(dateM[1]));
    if (title.length < 3 || !publishedAt || publishedAt < cutoff || publishedAt > soon) continue;
    const link = 'https://bpsc.gov.bd' + linkM[1];
    items.push({
      id: 'bpsc:' + hash12(link),
      type: typeOf({ title }),
      title,
      org: 'Bangladesh Public Service Commission',
      date: publishedAt,
      publishedAt,
      link,
      vacancies: null,
      jobs: [],
      it: IT_RE.test(title),
      source: 'BPSC',
    });
  }
  return items;
}
// BPSC notice Alljobs/feed-এ একই circular হিসেবে থাকলে duplicate বাদ:
// normalized title হুবহু/অন্তর্ভুক্ত, অথবা শব্দ মিল (Jaccard) >= 0.65 হলে একই ধরা হয়।
function normTitle(s) {
  return String(s || '').toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();
}
function isDuplicateOf(title, others) {
  const nt = normTitle(title);
  const words = new Set(nt.split(' ').filter(w => w.length > 2));
  if (!words.size) return false;
  for (const o of others) {
    const no = normTitle(o.title + ' ' + (o.jobs || []).join(' '));
    if (!no) continue;
    if (nt === no || (nt.length > 20 && no.includes(nt)) || (no.length > 20 && nt.includes(no))) return true;
    const ow = new Set(no.split(' ').filter(w => w.length > 2));
    let inter = 0;
    for (const w of words) if (ow.has(w)) inter++;
    const union = words.size + ow.size - inter;
    if (union > 0 && inter / union >= 0.65) return true;
  }
  return false;
}

function previousItems() {
  try {
    if (!existsSync(OUT)) return [];
    const old = JSON.parse(readFileSync(OUT, 'utf8'));
    return Array.isArray(old.items) ? old.items : [];
  } catch { return []; }
}

let items = null;
let feedGeneratedAt = null;
let mode = '';
let teletalkErr = null;
try {
  const teletalk = await fetchTeletalk();
  let bb = [];
  try {
    const feed = await fetchFeed();
    feedGeneratedAt = feed.generatedAt;
    bb = feed.items.filter(i => i.source === 'Bangladesh Bank e-Recruitment');
    mode = 'teletalk-direct + bb-feed';
  } catch (e) {
    // feed বন্ধ থাকলেও Teletalk সরাসরি চলবে; BB-র আগের item মেয়াদ থাকলে রাখা হয়
    bb = previousItems().filter(i => i.source === 'Bangladesh Bank e-Recruitment' && i.date >= cutoff);
    mode = 'teletalk-direct + bb-previous (feed failed: ' + e.message + ')';
  }
  items = [...teletalk, ...bb];
} catch (e) {
  teletalkErr = e;
}
if (!items) {
  try {
    const feed = await fetchFeed();
    feedGeneratedAt = feed.generatedAt;
    items = feed.items;
    mode = 'feed-fallback (teletalk failed: ' + teletalkErr.message + ')';
  } catch (e) {
    // দুটোই ব্যর্থ — আগের ভালো file অক্ষত, workflow লাল হবে যাতে চোখে পড়ে
    throw new Error('both sources failed; previous circulars.json kept. teletalk: '
      + teletalkErr.message + ' | feed: ' + e.message);
  }
}

// BPSC তৃতীয় উৎস: ব্যর্থ হলে আগের BPSC item (মেয়াদের মধ্যে থাকলে) রাখা হয়,
// বাকি flow কোনোভাবেই আটকায় না।
try {
  const bpsc = await fetchBpsc();
  const fresh = bpsc.filter(b => !isDuplicateOf(b.title, items));
  items = [...items, ...fresh];
  mode += ' + bpsc(' + fresh.length + '/' + bpsc.length + ')';
} catch (e) {
  const prev = previousItems().filter(i => i.source === 'BPSC' && i.date >= cutoff
    && !isDuplicateOf(i.title, items));
  items = [...items, ...prev];
  mode += ' + bpsc-previous(' + prev.length + ', fetch failed: ' + e.message + ')';
}

// dedupe + sanity
const seenKeys = new Set();
items = items.filter(i => {
  const k = (i.link + '|' + i.title + '|' + i.date).toLowerCase();
  if (seenKeys.has(k)) return false;
  seenKeys.add(k);
  return validDate(i.date) && /^https:\/\/[^\s]+$/.test(i.link) && i.title.length >= 3;
});
if (items.length < 20) throw new Error('merged implausible: ' + items.length + ' items; previous kept');

// আসন্ন deadline আগে, তারপর নতুন
items.sort((a, b) => {
  const ua = a.date >= todayStr, ub = b.date >= todayStr;
  if (ua !== ub) return ua ? -1 : 1;
  if (ua && a.date !== b.date) return a.date < b.date ? -1 : 1;
  if (!ua && a.date !== b.date) return a.date > b.date ? -1 : 1;
  return (b.publishedAt || '') < (a.publishedAt || '') ? -1 : 1;
});

const out = {
  updatedAt: new Date().toISOString(),
  feedGeneratedAt,
  credit: mode.startsWith('feed-fallback')
    ? 'তথ্যসূত্র: Teletalk Alljobs ও Bangladesh Bank e-Recruitment (board.akibh.dev-এর public feed থেকে সংগৃহীত), BPSC (bpsc.gov.bd থেকে সরাসরি)। আবেদনের আগে official notice-এ যাচাই করুন।'
    : 'তথ্যসূত্র: Teletalk Alljobs ও BPSC (bpsc.gov.bd) থেকে সরাসরি সংগৃহীত; Bangladesh Bank e-Recruitment-এর notice board.akibh.dev-এর public feed থেকে। আবেদনের আগে official notice-এ যাচাই করুন।',
  items: items.slice(0, MAX),
};
const text = JSON.stringify(out, null, 1) + '\n';
// updatedAt ছাড়া বদল না থাকলে file ছোঁয়া নয় (অকারণ commit এড়াতে)
if (existsSync(OUT)) {
  try {
    const old = JSON.parse(readFileSync(OUT, 'utf8'));
    if (JSON.stringify(old.items) === JSON.stringify(out.items)) {
      console.log('no change:', out.items.length, 'items, mode:', mode);
      process.exit(0);
    }
  } catch {}
}
writeFileSync(OUT, text);
console.log('wrote circulars.json:', out.items.length, 'items,',
  out.items.filter(i => i.type === 'circular').length, 'circulars,',
  out.items.filter(i => i.type !== 'circular').length, 'exam/result,',
  out.items.filter(i => i.it).length, 'IT-related, mode:', mode);
