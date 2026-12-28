/* z406 test-only: Supabase gate loader hook.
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
  var SRC = { previous_year: 'py', custom_made: 'cm', website: 'web', exam_wise: 'py' };
  var orig = { loader: null, meta: null };
  var countsP = null;

  function blocked() {
    try { return !!(window.QuotaOptionsGuard && window.QuotaOptionsGuard.blocking()); }
    catch (e) { return false; }
  }
  async function token() {
    var u = window.ITQA_CLOUD && window.ITQA_CLOUD.user;
    if (!u || !u.getIdToken) throw new Error('no user');
    return u.getIdToken();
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
  async function fetchChapter(cfg, type, ch, want) {
    var out = [], offset = 0;
    while (out.length < want) {
      var j = await gate({ kind: cfg.kind, chapter_no: ch || null, source_type: type, limit: 50, offset: offset });
      if (!j || j.ok !== true || !Array.isArray(j.questions)) throw new Error('gate not ok');
      out = out.concat(j.questions);
      if (j.questions.length < 50) break;
      offset += 50;
    }
    return out;
  }
  async function loader(name, opts) {
    var cfg = FILES[name];
    if (!cfg || blocked()) return orig.loader(name, opts);
    try {
      var rows = rowsFor(cfg, await counts());
      var types = cfg.types.slice();
      if (opts && opts.extra && name === 'questions-py.json') types.push('exam_wise');
      var wantCh = null;
      if (opts && opts.chapters && opts.chapters.length) {
        wantCh = opts.chapters.map(function (k) { return Number(String(k).split(':').pop()) || 0; });
      }
      var totals = {};
      rows.forEach(function (r) {
        if (types[0] !== null && types.indexOf(r.source_type) < 0) return;
        var ch = r.chapter_no == null ? 0 : r.chapter_no;
        totals[ch] = (totals[ch] || 0) + (Number(r.total) || 0);
      });
      var chList = wantCh || Object.keys(totals).map(Number).sort(function (a, b) { return a - b; });
      var items = [];
      for (var i = 0; i < chList.length; i++) {
        var ch = chList[i];
        for (var t = 0; t < types.length; t++) {
          var got = await fetchChapter(cfg, types[t], ch, totals[ch] || 50);
          items = items.concat(got.map(toItem));
        }
      }
      if (!items.length && chList.length) throw new Error('gate empty');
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
