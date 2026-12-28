/* z408 test-only: Supabase gate loader hook. z407 still stuck on MCQ:
   194 pages of 50 measured 23.6s server-side (parallel 10, direct RPC),
   worse via edge+phone. Admin is exempt from caps, so gate now allows
   admin limit up to 10000 (RPC-enforced; normal still capped at 50 and
   180/10min). Loader asks one big page; a short page means normal user:
   small subsets page at 50, big full loads fail fast to Firestore
   fallback instead of burning minutes + cap. Src fix from z407 kept.
   p.dat payload (s7) defines window.ITQA_DATA_LOADER / ITQA_DATA_META
   after login; this file traps that assignment and serves the three
   question files from the Supabase gate instead, falling back to the
   original Firestore loader on ANY failure (never worse than z405).
   Gate: POST {action:'counts'} | {kind,chapter_no,source_type,limit<=50,offset}
   Authorization: Bearer <Firebase ID token, test project turing-a2660>. */
(function () {
  'use strict';
  var GATE = window.ITQA_SUPABASE_GATE_URL;
  if (!GATE) return;
  var FILES = {
    'questions-py.json': { kind: 'written', types: ['previous_year'], sec: 'written-py' },
    'questions-cm.json': { kind: 'written', types: ['custom_made'], sec: 'written-cm' },
    'mcqs.json': { kind: 'mcq', types: [null], sec: 'mcq', array: true }
  };
  var SRC = { previous_year: 'py', custom_made: 'cm', website: 'website', exam_wise: 'py' };
  var orig = { loader: null, meta: null };
  var countsP = null;

  function blocked() {
    try { return !!(window.QuotaOptionsGuard && window.QuotaOptionsGuard.blocking()); }
    catch (e) { return false; }
  }
  var tokP = null, tokAt = 0;
  function token() {
    var u = window.ITQA_CLOUD && window.ITQA_CLOUD.user;
    if (!u || !u.getIdToken) return Promise.reject(new Error('no user'));
    if (!tokP || Date.now() - tokAt > 300000) { tokAt = Date.now(); tokP = u.getIdToken(); }
    return tokP;
  }
  async function gate(body) {
    var r = await fetch(GATE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (await token()) },
      body: JSON.stringify(body)
    });
    if (!r.ok) throw new Error('gate http ' + r.status);
    return r.json();
  }
  function counts() {
    if (!countsP) countsP = gate({ action: 'counts' }).then(function (rows) {
      if (!Array.isArray(rows)) throw new Error('counts shape');
      return rows;
    }).catch(function (e) { countsP = null; throw e; });
    return countsP;
  }
  function rowsFor(cfg, rows) {
    return rows.filter(function (r) {
      return r.kind === cfg.kind && (cfg.types[0] === null || cfg.types.indexOf(r.source_type) >= 0);
    });
  }
  async function meta(name) {
    var cfg = FILES[name];
    if (!cfg || blocked()) return orig.meta ? orig.meta(name) : null;
    try {
      var rows = rowsFor(cfg, await counts());
      var byCh = {};
      rows.forEach(function (r) {
        var ch = r.chapter_no == null ? 0 : r.chapter_no;
        if (!byCh[ch]) byCh[ch] = { ch: ch, title: r.chapter_name || '', count: 0 };
        byCh[ch].count += Number(r.total) || 0;
        if (!byCh[ch].title && r.chapter_name) byCh[ch].title = r.chapter_name;
      });
      var chs = Object.keys(byCh).map(function (k) { return byCh[k]; })
        .sort(function (a, b) { return a.ch - b.ch; });
      return {
        name: name, version: 1, extra: cfg.array ? { shape: 'array' } : {},
        chapters: chs.map(function (c) {
          return { key: cfg.sec + ':' + c.ch, title: c.title, count: c.count };
        }),
        groups: chs.map(function (c) {
          return { id: 'sb-' + cfg.sec + '-' + c.ch, hash: 'sb', count: c.count, chapter: cfg.sec + ':' + c.ch };
        })
      };
    } catch (e) { return orig.meta ? orig.meta(name) : null; }
  }
  function toItem(r) {
    var it = {
      id: String(r.id || '').split(':').slice(1).join(':') || String(r.id || ''),
      ch: r.chapter_no, chapter: r.chapter_name || '', topic: r.topic || undefined,
      q: r.question, a: r.answer || undefined, d: r.difficulty,
      tags: r.tags || [], src: SRC[r.source_type] || r.source_type
    };
    if (r.options) it.opts = r.options;
    if (r.correct_index != null) it.ans = r.correct_index;
    if (r.explanation) it.exp = r.explanation;
    if (r.key_points) it.key = r.key_points;
    return it;
  }
  async function gatePage(cfg, type, ch, offset, limit) {
    var lastErr = null;
    for (var attempt = 0; attempt < 2; attempt++) {
      try {
        var j = await gate({ kind: cfg.kind, chapter_no: ch || null, source_type: type, limit: limit || 50, offset: offset });
        if (!j || j.ok !== true || !Array.isArray(j.questions)) throw new Error('gate not ok');
        return j.questions;
      } catch (e) { lastErr = e; }
    }
    throw lastErr;
  }
  /* one big ask; admin gets it all, normal gets 50 (RPC cap). Short page
     + big total = normal full load: fail fast. Short + small = page rest. */
  async function gateAll(cfg, type, ch, total) {
    var first = await gatePage(cfg, type, ch, 0, 10000);
    if (first.length >= total) return first;
    if (total > 180) throw new Error('gate capped: fallback');
    var out = first.slice(), off = first.length;
    while (off < total) {
      var got = await gatePage(cfg, type, ch, off, 50);
      if (!got.length) break;
      out = out.concat(got); off += got.length;
    }
    return out;
  }
  /* z407: pages in parallel (bounded). z406 fetched 194 MCQ pages one by
     one (~0.66s each on device) so the list stayed empty for minutes.
     Gate RPC serializes per user (advisory lock), so the 180/10min and
     2000/day caps stay exact under parallel pages. Order preserved. */
  async function runPool(tasks, width) {
    var out = new Array(tasks.length), next = 0;
    async function worker() {
      while (next < tasks.length) { var i = next++; out[i] = await tasks[i](); }
    }
    var ws = [];
    for (var w = 0; w < Math.min(width, tasks.length); w++) ws.push(worker());
    await Promise.all(ws);
    return out;
  }
  async function loader(name, opts) {
    var cfg = FILES[name];
    if (!cfg || blocked()) return orig.loader(name, opts);
    try {
      var rows = rowsFor(cfg, await counts());
      var types = cfg.types.slice();
      var extraExam = !!(opts && opts.extra && name === 'questions-py.json');
      var wantCh = null;
      if (opts && opts.chapters && opts.chapters.length) {
        wantCh = opts.chapters.map(function (k) { return Number(String(k).split(':').pop()) || 0; });
      }
      /* per chapter+type totals from counts -> exact page list */
      var totals = {};
      rows.forEach(function (r) {
        if (types[0] !== null && types.indexOf(r.source_type) < 0) return;
        var ch = r.chapter_no == null ? 0 : r.chapter_no;
        var key = ch + '|' + (types[0] === null ? '' : r.source_type);
        totals[key] = (totals[key] || 0) + (Number(r.total) || 0);
      });
      var totalWant = 0;
      Object.keys(totals).forEach(function (key) {
        var ch = Number(key.split('|')[0]);
        if (wantCh && wantCh.indexOf(ch) < 0) return;
        totalWant += totals[key];
      });
      if (!totalWant) throw new Error('gate empty');
      var items = [];
      if (!wantCh && !extraExam) {
        /* split by source_type (MCQ py/cm/website) so admin big pages run
           parallel; probe first type alone so a capped normal user fails
           fast after one 50-page, not three. */
        var byType = {};
        rows.forEach(function (r) {
          if (types[0] !== null && types.indexOf(r.source_type) < 0) return;
          var t = types[0] === null ? r.source_type : types[0];
          byType[t] = (byType[t] || 0) + (Number(r.total) || 0);
        });
        var typeList = Object.keys(byType);
        var firstPg = await gateAll(cfg, typeList[0], null, byType[typeList[0]]);
        var restJobs = typeList.slice(1).map(function (t) {
          return function () { return gateAll(cfg, t, null, byType[t]); };
        });
        var restPgs = restJobs.length ? await runPool(restJobs, 10) : [];
        items = firstPg.map(toItem);
        restPgs.forEach(function (pg) { items = items.concat(pg.map(toItem)); });
      } else {
        var jobs = [];
        Object.keys(totals).forEach(function (key) {
          var ch = Number(key.split('|')[0]);
          if (wantCh && wantCh.indexOf(ch) < 0) return;
          var type = types[0] === null ? null : key.split('|')[1];
          (function (t, c, tot) { jobs.push(function () { return gateAll(cfg, t, c, tot); }); })(type, ch, totals[key]);
        });
        if (extraExam) {
          var chs = wantCh || Object.keys(totals).map(function (k) { return Number(k.split('|')[0]); });
          chs.forEach(function (ch) {
            jobs.push(async function () {
              var out = [], offset = 0;
              for (;;) {
                var got = await gatePage(cfg, 'exam_wise', ch, offset, 10000);
                out = out.concat(got);
                if (got.length < 50) return out;
                offset += got.length;
                if (offset > 10000) return out;
              }
            });
          });
        }
        var pages = await runPool(jobs, 10);
        pages.forEach(function (pg) { items = items.concat(pg.map(toItem)); });
      }
      if (!items.length) throw new Error('gate empty');
      return JSON.stringify(cfg.array ? items : { questions: items });
    } catch (e) { return orig.loader(name, opts); }
  }
  function trap(prop, key, wrapped) {
    var cur = window[prop];
    if (typeof cur === 'function') { orig[key] = cur; window[prop] = wrapped; return; }
    try {
      Object.defineProperty(window, prop, {
        configurable: true,
        get: function () { return orig[key] ? wrapped : undefined; },
        set: function (fn) { if (typeof fn === 'function' && fn !== wrapped) orig[key] = fn; }
      });
    } catch (e) { /* trap failed: original loader stays, z405 behaviour */ }
  }
  trap('ITQA_DATA_LOADER', 'loader', loader);
  trap('ITQA_DATA_META', 'meta', meta);
  window.__ITQA_SUPABASE_LOADER = { loader: loader, meta: meta, orig: orig };
})();
