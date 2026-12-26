// সাম্প্রতিক পরীক্ষার প্রশ্ন — non-Facebook source discovery pipeline (test only)
// Facebook page/group Muse নিজে manual check করে; এই tool শুধু website +
// public Telegram channel থেকে candidate খুঁজে আনে। কখনো auto-publish নয়:
// output data/recent-question-candidates.json, admin/Muse review করে pending-এ
// জমা দেবে (Firestore pending write admin-only, তাই সরাসরি submit করে না)।
// Scope: IT-related exam + Bangladesh Bank/bank exam শুধু।
// নিয়ম: robots.txt মেনে, ordinary rate (source প্রতি ১ request, মাঝে বিরতি),
// proper user-agent, login/captcha/bot-protection bypass নয়। Source বন্ধ
// থাকলে বাকিগুলো চলবে, আগের candidates মুছবে না।
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'data', 'recent-question-candidates.json');
const STATE = join(ROOT, 'tools', 'recent-questions-state.json');
const UA = 'TuringITJobSolution-RecentQuestionsFetcher/1.0 (+https://turing-83b2b.web.app)';
const BREAK = process.env.RQ_BREAK || ''; // failure test-এর জন্য
const WINDOW_DAYS = 21;
const sleep = ms => new Promise(r => setTimeout(r, ms));

const SOURCES = [
  // WordPress public REST API (recent posts)
  { id: 'bdgovjobcircular', name: 'BD Govt Job Circular', type: 'wp', base: 'https://bdgovjobcircular.com' },
  { id: 'jobstestbd', name: 'Jobs Test BD', type: 'wp', base: 'https://jobstestbd.com' },
  { id: 'bdjobscareer', name: 'BD Jobs Career', type: 'wp', base: 'https://bdjobscareer.com' },
  { id: 'itjobqns', name: 'IT Job QnS', type: 'wp', base: 'https://it.jobqns.com' },
  // Sitemap discovery
  { id: 'arbs', name: 'ARBS Academy IT Jobs', type: 'sitemap', base: 'https://itjobs.arbsacademy.com', urlMust: /\/papers\// },
  { id: 'itjobbd', name: 'IT Job BD', type: 'sitemap', base: 'https://itjobbd.com' },
  { id: 'bdgovernmentjobs', name: 'BD Government Jobs', type: 'sitemap', base: 'https://bdgovernmentjobs.com' },
  { id: 'tusheracademy', name: 'Tusher Academy', type: 'sitemap', base: 'https://tusheracademy.com' },
  { id: 'chakribangla', name: 'Chakri Bangla', type: 'sitemap', base: 'https://www.chakribangla.com' },
  { id: 'bdquestionbank', name: 'BD Question Bank', type: 'sitemap', base: 'https://bdquestionbank.com' },
  { id: 'biddabari', name: 'Biddabari', type: 'sitemap', base: 'https://www.biddabari.com' },
  { id: 'chakrichay', name: 'Chakrichay', type: 'sitemap', base: 'https://chakrichay.com' },
  // Sitemap নেই — homepage-এর public link থেকে
  { id: 'sattacademy', name: 'Satt Academy', type: 'homepage', base: 'https://sattacademy.com' },
  { id: 'duranta', name: 'Duranta Career & Skills Academy', type: 'homepage', base: 'https://www.duranta.app' },
  // Public Telegram channel preview (login ছাড়া)
  { id: 'tg-itjobsprephub', name: 'Telegram: IT Jobs Preparation Hub', type: 'telegram', channel: 'itjobsprephub' },
  { id: 'tg-jobguidelinesbd', name: 'Telegram: Job Guidelines', type: 'telegram', channel: 'jobguidelinesbd' },
  { id: 'tg-jobwithrashed', name: 'Telegram: Job Study with Rashed', type: 'telegram', channel: 'jobwithrashed' },
  { id: 'tg-career_suggestion', name: 'Telegram: Career Suggestion', type: 'telegram', channel: 'career_suggestion' },
  // Official signal (exam schedule/result notice)
  { id: 'teletalk', name: 'Teletalk Alljobs (official)', type: 'teletalk' },
  { id: 'bpsc', name: 'BPSC (official)', type: 'homepage', base: 'https://bpsc.gov.bd', official: true },
];

const QKW = /question|solution|প্রশ্ন|সমাধান|mcq|written|লিখিত|preliminary|প্রিলি|exam|পরীক্ষা/i;
const RKW = /bank|ব্যাংক|bangladesh bank|বাংলাদেশ ব্যাংক|\bit\b|ict|computer|কম্পিউটার|programmer|প্রোগ্রামার|cse|assistant director|সহকারী পরিচালক|officer \(it\)|senior officer|bpsc|psc|teletalk|btcl|petrobangla|power|বিদ্যুৎ/i;
const strip = h => (h || '').replace(/<[^>]+>/g, ' ').replace(/&[#\w]+;/g, ' ').replace(/\s+/g, ' ').trim();
const hash = s => createHash('sha256').update(s).digest('hex').slice(0, 16);

async function get(url, timeout = 15000) {
  const r = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(timeout), redirect: 'follow' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.text();
}
function relevant(text) {
  const q = QKW.test(text), r = RKW.test(text);
  return q && r ? `question/exam + ${/bank|ব্যাংক/i.test(text) ? 'bank' : 'IT'} keyword` : null;
}
function examGuess(title) {
  const t = title.replace(/\s+/g, ' ').trim();
  const m = t.match(/^(.{8,90}?)(?:\s*[-–|:]\s*(?:question|solution|প্রশ্ন|সমাধান|mcq).*)?$/i);
  return (m ? m[1] : t).slice(0, 90);
}

async function fromWp(src) {
  const after = new Date(Date.now() - WINDOW_DAYS * 864e5).toISOString();
  const url = `${src.base}/wp-json/wp/v2/posts?per_page=50&after=${after}&_fields=link,date,modified,title,excerpt`;
  const posts = JSON.parse(await get(url));
  return posts.map(p => ({ title: strip(p.title?.rendered), link: p.link, publishedAt: p.date, excerpt: strip(p.excerpt?.rendered).slice(0, 300) }));
}
function parseSitemap(xml) {
  return [...xml.matchAll(/<url>\s*<loc>\s*([^<]+?)\s*<\/loc>(?:\s*<lastmod>([^<]+)<\/lastmod>)?/g)]
    .map(m => ({ link: m[1].trim(), lastmod: m[2] || null }));
}
async function sitemapUrls(src) {
  const first = parseSitemap(await get(src.base + '/sitemap.xml'));
  let urls = first.filter(u => !/sitemap.*\.xml/i.test(u.link));
  for (const sub of first.filter(u => /sitemap.*\.xml/i.test(u.link)).slice(0, 6)) {
    try { urls.push(...parseSitemap(await get(sub.link))); } catch {}
    await sleep(500);
  }
  return urls;
}
async function fromSitemap(src) {
  const urls = await sitemapUrls(src);
  const cutoff = Date.now() - 45 * 864e5;
  return urls
    .filter(({ link, lastmod }) => {
      const u = decodeURIComponent(link);
      if (src.urlMust && !src.urlMust.test(u)) return false;
      if (!/question|solution|paper|exam|mcq|প্রশ্ন/i.test(u)) return false;
      if (/\/(category|tag|ques-bank|question-bank)\/?$/i.test(u)) return false;
      // সাম্প্রতিকত্ব: lastmod থাকলে 45 দিনের মধ্যে, না থাকলে slug-এ চলতি/গত বছর
      if (lastmod) return Date.parse(lastmod) >= cutoff;
      return /202[56]/.test(u);
    })
    .slice(0, 400)
    .map(({ link, lastmod }) => ({ title: decodeURIComponent(link.split('/').filter(Boolean).pop() || link).replace(/[-_]/g, ' '), link, publishedAt: lastmod, excerpt: '' }));
}
async function fromHomepage(src) {
  const html = await get(src.base + '/');
  const seen = new Set(), out = [];
  for (const m of html.matchAll(/<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
    let link; try { link = new URL(m[1], src.base).href; } catch { continue; }
    const title = strip(m[2]);
    if (seen.has(link) || title.length < 8) continue;
    if (/\/(ques-bank|question-bank|pages)\//i.test(link)) continue;
    seen.add(link);
    out.push({ title, link, publishedAt: null, excerpt: '' });
  }
  return out;
}
async function fromTelegram(src) {
  const html = await get(`https://t.me/s/${src.channel}`);
  const out = [];
  for (const m of html.matchAll(/data-post="([^"]+)"[\s\S]*?tgme_widget_message_text[^>]*>([\s\S]*?)<\/div>/g)) {
    const text = strip(m[2]);
    if (text.length < 15) continue;
    out.push({ title: text.slice(0, 110), link: `https://t.me/${m[1]}`, publishedAt: null, excerpt: text.slice(0, 300) });
  }
  return out;
}
async function fromTeletalk() {
  const data = JSON.parse(await get('https://alljobs.teletalk.com.bd/api/v1/govt-jobs/list?skipLimit=YES'));
  const rows = Array.isArray(data) ? data : (data.govtJobs || data.data || data.jobs || []);
  return rows.slice(0, 500).map(r => ({
    title: [r.organization_name || r.organization, r.job_title || r.post_name].filter(Boolean).join(' — ') || 'Teletalk notice',
    link: r.application_site || r.apply_link || 'https://alljobs.teletalk.com.bd',
    publishedAt: r.published_date || r.publish_date || null, excerpt: '',
  }));
}
const FETCHERS = { wp: fromWp, sitemap: fromSitemap, homepage: fromHomepage, telegram: fromTelegram, teletalk: fromTeletalk };

async function enrich(c) {
  try {
    const html = await get(c.link, 12000);
    const text = strip(html);
    const qMarks = (text.match(/question\s*\d+|প্রশ্ন\s*[০-৯\d]+|উত্তর\s*[:ঃ]|answer\s*[:ঃ]/gi) || []).length;
    const imgs = (html.match(/<img/gi) || []).length;
    c.contentType = qMarks >= 3 ? 'text-questions' : (imgs >= 3 && text.length < 4000 ? 'image-only-needs-ocr' : 'link-only');
    c.questionMarkers = qMarks;
  } catch { c.contentType = 'unfetched'; }
}

const prev = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : { candidates: [] };
const state = existsSync(STATE) ? JSON.parse(readFileSync(STATE, 'utf8')) : { seen: {} };
const foundAt = new Date().toISOString();
const report = [], fresh = [];

for (const src of SOURCES) {
  try {
    if (BREAK === src.id) throw new Error('forced failure (RQ_BREAK)');
    const items = await FETCHERS[src.type](src);
    let kept = 0;
    for (const it of items) {
      const reason = relevant(it.title + ' ' + it.excerpt + ' ' + it.link);
      if (!reason || !it.link) continue;
      const id = hash(it.link);
      const titleId = hash(src.id + '|' + it.title.toLowerCase());
      if (state.seen[titleId]) continue;
      state.seen[titleId] = foundAt;
      if (state.seen[id]) continue;
      state.seen[id] = foundAt;
      fresh.push({
        id, source: src.name, sourceId: src.id, title: it.title, link: it.link,
        examNameGuess: examGuess(it.title), publishedAt: it.publishedAt, foundAt,
        relevanceReason: reason, excerpt: it.excerpt, status: 'candidate-pending-review',
      });
      if (++kept >= 15) break;
    }
    report.push({ source: src.name, ok: true, scanned: items.length, newCandidates: kept });
  } catch (e) {
    report.push({ source: src.name, ok: false, error: e.message });
  }
  await sleep(700);
}

for (const c of fresh.slice(0, 12)) { await enrich(c); await sleep(500); }

// একই exam-এর candidate group: examNameGuess-এর মূল শব্দ + তারিখ
const groups = {};
for (const c of [...fresh, ...(prev.candidates || [])]) {
  const key = c.examNameGuess.toLowerCase().replace(/[^a-z0-9\u0980-\u09FF ]/g, '').split(' ').slice(0, 4).join(' ');
  (groups[key] ||= new Set()).add(c.sourceId);
  c.sourceCount = groups[key].size;
  c.multiSource = groups[key].size > 1;
}

const candidates = [...fresh, ...(prev.candidates || [])].slice(0, 200);
writeFileSync(OUT, JSON.stringify({
  updatedAt: foundAt, note: 'Candidates only — admin approve ছাড়া publish নয়। Facebook এখানে নেই (manual)।',
  sourceReport: report, candidates,
}, null, 2));
writeFileSync(STATE, JSON.stringify(state, null, 2));
console.log(JSON.stringify({ foundAt, newCandidates: fresh.length, total: candidates.length, report }, null, 2));
