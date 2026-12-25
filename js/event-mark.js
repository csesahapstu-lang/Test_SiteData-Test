/* 📅 Event mark (z283, test) — star/revision-এর মতোই marker।
   Data একই 'itqa' key-র ভেতরে ev:{list,live,marks} — তাই sync একই
   debounce-এ (শেষ বদলের ১০s পর / সর্বোচ্চ ৪৫s-এ একবার, ১০০ mark-এ
   মাত্র ২ write)। আলাদা collection/watch/poll নেই, quota বাড়তি শূন্য।
   Live event যেটা select, প্রশ্নের card-এ 📅 চাপলে সেই event-এ mark;
   filter/sorting-এ event বাছলেই পড়ার জায়গায় শুধু ওই প্রশ্নগুলো। */
(function () {
  'use strict';
  if (window.TuringEvent) return;
  var cacheRaw = null, cacheEv = null;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function readAll() { try { return JSON.parse(localStorage.getItem('itqa') || '{}') || {}; } catch (e) { return {}; } }
  function norm(ev) {
    ev = (ev && typeof ev === 'object') ? ev : {};
    ev.list = Array.isArray(ev.list) ? ev.list.filter(function (e) { return e && e.id && e.name; }) : [];
    ev.marks = (ev.marks && typeof ev.marks === 'object') ? ev.marks : {};
    if (!ev.list.some(function (e) { return e.id === ev.live; })) ev.live = ev.list.length ? ev.list[0].id : '';
    return ev;
  }
  function get() {
    var raw = null; try { raw = localStorage.getItem('itqa'); } catch (e) {}
    if (raw === cacheRaw && cacheEv) return cacheEv;
    cacheRaw = raw; cacheEv = norm(readAll().ev); return cacheEv;
  }
  function save(ev) {
    var all = readAll(); all.ev = norm(ev);
    try { localStorage.setItem('itqa', JSON.stringify(all)); } catch (e) {}
    cacheRaw = null; refreshFilters(); paintButtons();
  }
  function live() { var ev = get(); return ev.list.filter(function (e) { return e.id === ev.live; })[0] || null; }
  function has(qid, evId) { var m = get().marks[qid]; return !!(m && m.indexOf(evId) >= 0); }
  function count(evId) { var mk = get().marks, n = 0; Object.keys(mk).forEach(function (q) { if (mk[q].indexOf(evId) >= 0) n++; }); return n; }
  function toggle(qid) {
    var ev = get(), L = live();
    if (!L) { open(); return false; }
    var m = (ev.marks[qid] || []).slice(), i = m.indexOf(L.id);
    if (i >= 0) m.splice(i, 1); else m.push(L.id);
    if (m.length) ev.marks[qid] = m; else delete ev.marks[qid];
    save(ev); return i < 0;
  }
  function create(name, date) {
    name = String(name || '').trim().slice(0, 60); if (!name) return null;
    var ev = get(), id = 'ev' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    ev.list.push({ id: id, name: name, date: String(date || '').slice(0, 10) });
    ev.live = id; save(ev); return id;
  }
  function rename(id, name, date) {
    var ev = get(); ev.list.forEach(function (e) { if (e.id === id) { e.name = String(name || e.name).trim().slice(0, 60) || e.name; if (date != null) e.date = String(date).slice(0, 10); } });
    save(ev);
  }
  function remove(id) {
    var ev = get(); ev.list = ev.list.filter(function (e) { return e.id !== id; });
    Object.keys(ev.marks).forEach(function (q) { ev.marks[q] = ev.marks[q].filter(function (x) { return x !== id; }); if (!ev.marks[q].length) delete ev.marks[q]; });
    save(ev);
  }
  function setLive(id) { var ev = get(); ev.live = id; save(ev); }

  /* ---- card button label (payload card() বোতাম বসায়, এখানে রঙ/নাম) ---- */
  function paintButtons() {
    var L = live();
    document.querySelectorAll('[data-act="evmark"]').forEach(function (b) {
      var on = L && has(b.getAttribute('data-id'), L.id);
      b.classList.toggle('on', !!on); b.classList.toggle('o', !on);
      var nt = L ? ((on ? '✓ 📅 ' : '📅 ') + L.name) : '📅 Event'; if (b.textContent !== nt) b.textContent = nt;
      b.title = L ? ('Live event: ' + L.name + ' — চাপলে mark/খুলবে') : 'আগে Event বানান';
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-act="evmark"]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    toggle(b.getAttribute('data-id'));
  }, true);

  /* ---- filter/sorting: #st (Written) ও #mcqSt (MCQ)-তে event option ---- */
  function refreshFilters() {
    [['st'], ['mcqSt']].forEach(function (x) {
      var sel = document.getElementById(x[0]); if (!sel) return;
      var sig = get().list.map(function (e) { return e.id + ':' + count(e.id); }).join('|');
      if (sel.getAttribute('data-ev-sig') === sig) return;
      sel.setAttribute('data-ev-sig', sig);
      var cur = sel.value;
      sel.querySelectorAll('option[data-ev]').forEach(function (o) { o.remove(); });
      get().list.forEach(function (ev) {
        var o = document.createElement('option');
        o.value = 'ev:' + ev.id; o.setAttribute('data-ev', '1');
        o.textContent = '📅 ' + ev.name + ' (' + count(ev.id) + ')';
        sel.appendChild(o);
      });
      if (cur && sel.querySelector('option[value="' + cur + '"]')) sel.value = cur;
    });
  }
  var obsBusy = false;
  var obs = new MutationObserver(function () { if (obsBusy) return; obsBusy = true; obs.disconnect(); try { refreshFilters(); paintButtons(); } catch (e) {} startObs(); obsBusy = false; });
  function startObs() { if (document.body) obs.observe(document.body, { childList: true, subtree: true }); }
  if (document.body) startObs(); else document.addEventListener('DOMContentLoaded', startObs);

  /* ---- Event module page ---- */
  function open() {
    close();
    var ev = get(), L = live();
    var d = document.createElement('div'); d.id = 'evPage';
    d.style.cssText = 'position:fixed;inset:0;z-index:2147483000;overflow:auto;background:var(--bg,#0b1220);color:var(--fg,#e8eef7);padding:18px;font:inherit';
    var rows = ev.list.map(function (e) {
      var isLive = L && e.id === L.id;
      return '<div style="border:1px solid var(--border,#334);border-radius:14px;padding:14px;margin:10px 0">' +
        '<b>📅 ' + esc(e.name) + '</b>' + (isLive ? ' <span style="color:#34d399">● Live</span>' : '') +
        '<div style="opacity:.8;margin:4px 0">' + (e.date ? 'পরীক্ষা: ' + esc(e.date) + ' · ' : '') + count(e.id) + 'টি প্রশ্ন mark করা</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">' +
        (isLive ? '' : '<button data-evact="live" data-id="' + e.id + '">Live করুন</button>') +
        '<button data-evact="read" data-id="' + e.id + '">▶ পড়ুন</button>' +
        '<button data-evact="rename" data-id="' + e.id + '">✏️ নাম/তারিখ</button>' +
        '<button data-evact="del" data-id="' + e.id + '">🗑 মুছুন</button></div></div>';
    }).join('');
    d.innerHTML = '<button id="evClose" style="float:right">✕ বন্ধ</button><h2>📅 Event</h2>' +
      '<p style="opacity:.85">নির্দিষ্ট পরীক্ষার জন্য প্রশ্ন গুছিয়ে রাখুন। Live event select থাকলে প্রশ্নের card-এ 📅 চাপলেই সেই event-এ mark হবে। পরে filter-এ event বাছলেই শুধু ওই প্রশ্নগুলো আসবে।</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:14px 0"><input id="evName" maxlength="60" placeholder="Event-এর নাম (যেমন: ব্যাংক AD পরীক্ষা)" style="flex:1;min-width:180px;padding:10px;border-radius:10px">' +
      '<input id="evDate" type="date" style="padding:10px;border-radius:10px"><button id="evCreate">＋ Event বানান</button></div>' +
      (rows || '<p>এখনো কোনো event নেই। উপরে নাম দিয়ে প্রথমটা বানান।</p>');
    document.body.appendChild(d);
    d.querySelector('#evClose').onclick = close;
    d.querySelector('#evCreate').onclick = function () {
      var n = d.querySelector('#evName').value.trim();
      if (!n) { d.querySelector('#evName').focus(); return; }
      create(n, d.querySelector('#evDate').value); open();
    };
    d.querySelectorAll('[data-evact]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-id'), act = b.getAttribute('data-evact'), e2 = get().list.filter(function (x) { return x.id === id; })[0];
        if (act === 'live') { setLive(id); open(); }
        else if (act === 'del') { if (window.confirm('Event মুছবেন? Mark-গুলোও যাবে।')) { remove(id); open(); } }
        else if (act === 'rename') {
          var n = window.prompt('Event-এর নাম', e2.name); if (n == null) return;
          var dt = window.prompt('পরীক্ষার তারিখ (YYYY-MM-DD, খালি রাখা যাবে)', e2.date || ''); if (dt == null) return;
          rename(id, n, dt); open();
        } else if (act === 'read') {
          setLive(id); close(); refreshFilters();
          var sel = document.getElementById('st') || document.getElementById('mcqSt');
          if (sel) { sel.value = 'ev:' + id; sel.dispatchEvent(new Event('change', { bubbles: true })); }
          window.scrollTo(0, 0);
        }
      };
    });
  }
  function close() { var d = document.getElementById('evPage'); if (d) d.remove(); }

  window.TuringEvent = { get: get, live: live, has: has, count: count, toggle: toggle, create: create, rename: rename, remove: remove, setLive: setLive, open: open, close: close, refreshFilters: refreshFilters };

  /* ---- registry: search alias + Guide (NEW) + Admin per-user control ---- */
  function reg() {
    if (!window.ITQA_MODULES || !window.ITQA_MODULES.register) return false;
    window.ITQA_MODULES.register({
      id: 'event-mark', title: '📅 Event', icon: '📅', category: 'System', api: 'TuringEvent',
      aliases: 'event ইভেন্ট পরীক্ষা প্রস্তুতি mark মার্ক live exam preparation specific',
      desc: 'নির্দিষ্ট পরীক্ষার জন্য প্রশ্ন mark করে গুছিয়ে রাখা',
      open: open,
      controls: [
        { type: 'view', label: 'State', path: 'values.event-mark' },
        { type: 'toggle', label: 'চালু/বন্ধ', path: 'disabled.event-mark' },
        { type: 'reset', label: 'Progress reset', path: 'progress.event-mark' }
      ],
      guide: {
        bn: '<h3>📅 Event (নতুন)</h3><ul><li><b>কোথায়:</b> search-এ “event” লিখুন, অথবা প্রশ্নের card-এর 📅 বাটন।</li><li><b>ধাপ:</b> Event বানান (নাম + পরীক্ষার তারিখ) → Live করুন → প্রশ্নের card-এ 📅 চেপে mark করুন → পড়ার filter-এ 📅 event বাছুন, শুধু ওই প্রশ্নগুলো আসবে।</li><li><b>সীমা:</b> mark star/revision-এর মতোই sync হয়, আলাদা খরচ নেই। Event মুছলে তার mark-ও যাবে।</li></ul>',
        en: '<h3>📅 Event (new)</h3><ul><li><b>Where:</b> search “event”, or the 📅 button on a question card.</li><li><b>Steps:</b> create an event (name + exam date) → set it Live → tap 📅 on question cards to mark → pick the 📅 event in the reading filter to see only those questions.</li><li><b>Limits:</b> marks sync like star/revision at no extra cost. Deleting an event removes its marks.</li></ul>'
      }
    });
    return true;
  }
  if (!reg()) { var t = setInterval(function () { if (reg()) clearInterval(t); }, 500); setTimeout(function () { clearInterval(t); }, 15000); }

  /* ---- sidebar/rail বাটন (z290): আগে Event শুধু Admin search-এ ছিল,
     user sidebar/search-এ ছিল না বলেই পাওয়া যাচ্ছিল না ---- */
  function setIcon(el) {
    var old = el.querySelector('svg,img,[class*="icon"],[class*="ico"]');
    var holder = document.createElement('span'); holder.textContent = '📅';
    holder.style.cssText = 'display:inline-flex;flex:none;font-size:19px;line-height:1';
    if (old && old.parentNode) old.parentNode.replaceChild(holder, old);
    else el.insertBefore(holder, el.firstChild);
  }
  function injectNav() {
    var nav = document.getElementById('glossyNav');
    if (nav && !nav.querySelector('[data-go="event-mark"]')) {
      var sample = nav.querySelector('.gn-item[data-go]');
      if (sample) {
        var item = sample.cloneNode(true);
        item.setAttribute('data-go', 'event-mark');
        item.removeAttribute('data-sb-hidden'); item.style.display = '';
        item.classList.remove('active');
        var walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT), nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        nodes.forEach(function (n, i) { n.textContent = i === nodes.length - 1 ? 'Event' : ''; });
        if (!nodes.length) item.textContent = '📅 Event';
        item.title = 'Event — নির্দিষ্ট পরীক্ষার প্রশ্ন mark'; setIcon(item);
        var anchor = nav.querySelector('.gn-item[data-go="roadmap"]') || nav.querySelector('.gn-item[data-go="voicesearch"]');
        if (anchor && anchor.parentNode === nav) nav.insertBefore(item, anchor.nextSibling);
        else nav.appendChild(item);
      }
    }
    var rail = document.getElementById('appRail');
    if (rail && !rail.querySelector('[data-go="event-mark"]')) {
      var rs = rail.querySelector('[data-go="roadmap"],[data-go="home"],[data-go]');
      if (rs) {
        var rb = rs.cloneNode(true);
        rb.setAttribute('data-go', 'event-mark');
        rb.removeAttribute('data-sb-hidden'); rb.style.display = '';
        rb.classList.remove('active');
        rb.title = 'Event'; rb.setAttribute('aria-label', 'Event');
        var rw = document.createTreeWalker(rb, NodeFilter.SHOW_TEXT), rn = [];
        while (rw.nextNode()) rn.push(rw.currentNode);
        rn.forEach(function (n) { n.textContent = ''; });
        setIcon(rb);
        var spacer = rail.querySelector('.rail-spacer');
        if (spacer) rail.insertBefore(rb, spacer); else rail.appendChild(rb);
      }
    }
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-go="event-mark"]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    open();
  }, true);
  injectNav();
  var nt = setInterval(function () {
    injectNav();
    if (document.querySelector('#glossyNav [data-go="event-mark"]')) clearInterval(nt);
  }, 800);
  setTimeout(function () { clearInterval(nt); }, 30000);
})();
