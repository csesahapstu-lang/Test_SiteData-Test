/* z559 test-only design consolidation: supabase-loader static design already in css/design.css (z518/z519 classes; no style=/cssText/setProperty left). Remaining inline: answer display state mirror core reads + canvas share-image drawing (not CSS). This batch contains-guards unguarded class add/remove/toggle in paint/tick paths so repeated paint emits no class mutation (logo-guard class-observer retrigger, z551 freeze pattern). Observers childList-only. Rollback z558 f32a080. */
/* z519 test-only design-one-file step 2: lab/tag card hide + rtags -> design.css classes (sb-card-off, sb-rtags-hidden), logo 44px -> sb-logo44. Answer/voice/authGate inline kept (state, core reads it). Visual unchanged. Rollback z518 d53903c. */
/* z507 test-only MCQ Design 3 fix (long-option threshold, footer fit, no duplicate menu Close); z506 (SUBRATA option A small wiring): loader tags chapter name+difficulty badge, \u2713 Read+Actions footer/menu below card, long-option one-column tag; all design css/design.css; Star/Share icons as Written; Show/Hide stays footer centre; share blocked until answered/Read. Answer fetch/grading/caps/tables/data untouched. Rollback z505 bb62e08. */
/* z505 test-only MCQ Previous lab Visualize blink: lab fetch merged each 40-chunk with a full list render + sbLabApply render (141 ids = 14 rebuilds, button recreated 5x in real-DOM test; idle 0) -- blink while loading, stops after. Fix: merge chunks render-free, apply once after fetch (caller already does); lab tick re-apply only when shown/inDb signature changes. Rollback z504 commit 49032e9. */
/* z518 test-only: Star/Read tap blinked every timer-reset (phone 18:22). Core re-renders raw cards; raw tmreset/meta had no painted style until loader paint. Fix: design.css styles raw tmreset/lrs/cm/lv/n exactly like painted; paint signature-skip unchanged cards (only clicked card updates); tm diff in place. Design-one-file step: loader static inline styles -> design.css classes (rtags/actions/busy/noscroll/exams-hidden). Rollback z517 51827a5. */
/* z517 test-only: Written answer button exactly 2 labels (phone screenshot 18:09: উত্তর লুকান / উত্তর দেখান / লুকান / উত্তর দেখান). Core initial label is combined উত্তর দেখান / লুকান; paint never normalized it, settle show-branch kept it (contains লুকান), intent read it as hide. Fix: normalize every button[data-act=show] by answer-body visibility on each paint sweep (all sections), exact-label intent, settle sets exact label. Rollback z516 4c6d4aa. */
/* z516 test-only: show/hide intent+seq guard (tap label decides show vs hide; latest tap wins, settle enforces body+label match, cached answer click passes straight to core = instant, no refetch); MCQ Read explicit off state overrides answered-default so Read toggles off too, share follows Read state. Rollback z515 4815ada. */
/* z515 test-only: settle-verify after replay (label লুকান but body hidden/empty -> unhide+fill; never toggles label, core already settled; cap/gate/design unchanged). Rollback z514 966f7f6. */
/* z514 test-only: z513 force/retry reveal REMOVED (phone screenshot: label উত্তর লুকান, answer body not visible). ansClick restored byte-identical to z504-z512 phone-confirmed path; visual card design (z511/z512) kept. Design-only order: code must not change. Rollback z513 2a499e0. */
/* z504 test-only Written উত্তর দেখুন hang fix: ansClick/ansTapDown are
   registered on BOTH window capture and document capture. The replay
   click hit the ansReady branch in the window handler, which deleted
   ansReady and returned WITHOUT marking the event seen, so the document
   handler treated the same replay event as a fresh tap, fetched again
   and replayed again — infinite click/fetch/innerHTML loop, page hung
   on one Written tap (reproduced in real DOM; stub tests had no
   window+document capture phases). Fix: mark the event seen on every
   early-return branch after a hit, so one event is processed once.
   Answer fetch/caps/tables/design unchanged. Rollback rollback-z503. */
/* z503 test-only split tables: Written/MCQ questions+answers in respective Supabase tables; gate list reads question tables only, answer fetch by exact globally-unique __sbId (dataset:source_id) one at a time. Includes z502 hang fix. Rollback rollback-z501 + old questions table kept. */
/* z502 test-only MCQ hang performance audit: tap phases reused one cached hit (no pool scan per pointerdown/mousedown/touchstart/click), card->item WeakMap, copy index for ansSync/findItem, body paint observer only for list mutations and Written paint skipped while Written list hidden, renumber walks only visible lists, repair observer patches only mutated cards (no full rescan), chips/filter observers record-filtered, banner tick 700->3000ms, lab tick early-exit when no lab select/state. No auto correct, answer after tap unchanged. Rollback rollback-z501. */
/* z496 test-only load banner: core warns সব প্রশ্ন লোড হয়নি/built-in every login because MCQ subset is intentionally empty at startup (streams on demand) / a file returns empty, while Supabase counts prove data loaded. Guard hides false banner once gate counts present; retry re-streams without reload loop. */
/* z496 test-only keyword blank list: MCQ pick fetched 40 (count shown) but core renderMcq still chapter-filtered by mcqCh (default chapter), so pick cards never rendered; core mcqMore unhide also lacked tag-pick guard (duplicate আরও দেখুন/আরও MCQ). Fix: pick render clears chapter select (restored on clear), tick+unhide guard hide mcqMore. Rollback rollback-z495. */
/* z501 test-only MCQ auto-correct+hang fix: repair scan fetched/highlighted correct on UNANSWERED cards (hidden undefined render) and rescanned/synced whole pools on every mutation, hanging other-option tap. Fix: repair only already-answered/shown cards, strip auto correct/on when show-button still দেখুন, complete answer returns without re-sync, scan cooldown, registry dedupe. Rollback rollback-z500. */
/* z500 test-only MCQ UDP-on-all-cards fix: repair scan treated #mcqList container as one card and replaced every উত্তর: undefined with first card's answer (UDP); real core opts are button.mcq-opt[data-act=mcqpick] (not .opt) and ansTarget returned null for data-act, so tap never intercepted and correct never highlighted. Fix: scan single .mcq-card/[data-mid]/.q only (never container, skip nested), .mcq-opt+.opt DOM opts via .t span, mcqpick/mcqshow intercepted, repair patches own card exp+highlight. Rollback rollback-z499. */
/* z499 test-only wrong-answer identity fix: bare id collides across Written/MCQ sections (OSPF card showed another question's answer text). Unique key kind|source_type|gate-id on every item; sync/find/cache use it, fallback copies must match src+opts-ness; card item matched by DOM opts first; fetched answer id verified; persisted wrong উত্তর text (not among card opts) repaired. Rollback rollback-z498. */
/* z498 test-only MCQ tap interception redesign: window-capture pointerdown/mousedown/touchstart/click stopped before core can grade (core may grade on tap-down, click-only interception missed), answer fetched, then click replayed; broader option/card detection + constructed fetch item fallback; persisted undefined repair scans mcqList too. Rollback rollback-z497. */
/* z497 test-only MCQ undefined whole answer-area audit: findItem prefers opts+__sbId copy (same-id Written copy shadowed MCQ), complete answer syncs to every copy (fetch skipped = rendered copy stayed undefined), repair scans .q AND [data-mid], tries all id attrs, repairing key always released for retry. Rollback rollback-z496. */
/* z495 test-only persisted-state repair: already-answered MCQ card rendered উত্তর: undefined from pre-fix state; scan+fetch+patch DOM, version guard/queries aligned z495. Rollback rollback-z494. */
/* z494 test-only MCQ উত্তর undefined fix: tap interception missed when first same-id copy lacked __sbId (cache/orig copy in MCQ_DB, rendered/pick copy elsewhere) or opt carried own data-id, so core graded with ans undefined. findItem now searches DB/MCQ_DB/registry preferring __sbId+opts copy, matches __sbId suffix; ansSync syncs same id too; MCQ ansApply sets answer text; incomplete __sbAns refetches. Rollback rollback-z493. */
/* z493 test-only separate-answer keyword fix: fetched answer syncs to EVERY object with same id (DB/MCQ_DB/tag-pick/lab copies are distinct objects; card rendered from pick copy kept ANS_MARK placeholder forever). Answer cache by gate id applied in toItem. Fetch timeout 12s + visible retry note, no infinite placeholder. Cap/share/read unchanged. Rollback rollback-z492. */
/* z485 test-only unfold font/color exact pre-unfold values + MCQ chip long-name wrap (design only, rollback rollback-z484): section buttons explicit font inherit 15px/600 lh1.25 padding11/8 radius14, selected var(--acc) teal like Written pill (not bright --ok green), unselected var(--card)/var(--fg); chips max-width100% wrap anywhere 13.5px. */
/* z484 test-only unfold font/color restore: removed unfold font-size/weight/line-height/padding/min-height/radius and selected-color overrides so Written/MCQ/Previous/Custom/Exam/Chapter/MCQ options use exact previous core font and theme-variable selected/unselected colors; side-by-side layout/toggle preserved. Rollback rollback-z483. */
/* z483 test-only unfold layout fix: force previous side-by-side rows against core CSS (flex nowrap + button width 0, both !important; wrapper-cell fallback if buttons are not siblings). Toggle/speed from z482 preserved. Rollback rollback-z482. */
/* z482 test-only unfold fix (user: design only, other code untouched): unfolded options back to previous side-by-side row layout; no tree MutationObserver/interval (was slow); one tap opens, next tap closes Written/MCQ/Previous. Existing buttons/handlers/counts/data/fetch/separate-answer/share unchanged. Rollback rollback-z481. */
/* z480 test-only separate answer delivery (user approved preview): gate list/search/filter/keyword/lab payloads carry NO answer/correct_index/explanation/key_points for normal user (admin exempt). ONLY hook vs z479: Written item gets a pending marker in a (core renders show+share buttons only when a truthy) and উত্তর দেখান/MCQ reveal tap fetches that ONE answer. Card/share button/Read-mark share rule/modal exactly z479. Server: answer only for already-delivered question, new-answer limit 90/10min + 1000/day, repeat free, question cap 180/2000 unchanged. Cache v7 discards answer-bearing cache; opened answers memory only. Rollback rollback-z479. */
/* z479 test-only: z477 restored exact (z478 separate-answer reverted, gate answers back in payload) + user share rule Read mark না হলে share নয়. No UI/card change. Rollback rollback-z477. */
/* z477 test-only: keyword/tag line inside Written+MCQ question cards hidden (display only; search chips/data unchanged). Rollback rollback-z476. */
/* z476 test-only MCQ keyword chips: each MCQ section own list (Previous exam sets, Custom tags, Website tags), click fetches exact set 40/page. Rollback rollback-z475. */
/* z474 test-only keyword 0/112 + duplicate more: startup probe reuse, #tag search-hook skip, cap-shrink 40/20/10/5, tag cache, core #more hidden while tag pick. Cap unchanged. Rollback rollback-z473. */
/* z471 test-only keyword chip click fetch (gate tag: exact, direct render fetched set). Rollback rollback-z470. */
/* z470 test-only layout restore: search+Filter same row as z468 (input flex-basis 0 so long placeholder cannot wrap Filter below), chips full page width below, expanded keywords + z469 blink freeze kept. Rollback rollback-z469. */
/* z469 test-only chapter-selection blink: filter sheet open, tapping chapter select opened native picker while two 700ms intervals + body/select MutationObservers kept repainting/refilling options and cards behind it -> repeated screen blink on phone. Fix: while sheet is open, background repaint/fill/lab-tick/search-move freeze (options painted once before open); close resumes. No behaviour/data/cap change. Rollback rollback-z468. */
/* z449 test-only Written Actions menu (user: code change ONLY for Actions menu) + theme-var card colours in index CSS. Footer = \u2713 Read + Actions; Revision/Event/Visualize/Doubt existing nodes moved into floating menu, handlers untouched; \u0995\u09ae \u09b8\u09ae\u09df strip tagged into blue header. No data/count/cap/cache change. Rollback rollback-z448. */
/* z444 test-only Written card chapter name: user ordered the real chapter name in the card header, dynamic per question. Name from the loaded item's chapter (gate chapter_name, same live source as dropdown titles), fallback counts-store title by chapter no, else header unchanged (অধ্যায় নম্বর line). Paint only; no data/count/cap/cache/handler change. Rollback rollback-z443. */
/* z441 test-only filter reset held chapter: app filter reset clears other filters but not the chapter select, so Exam Wise stayed on the last chapter (user: chapter 3) and loaded it. Loader now hears a filter-reset click (filter+reset in label/id, password reset excluded) and after the app handler clears ch/mcqCh to default/all and fires change so the default view streams. No data/count/cap/cache change. Rollback rollback-z440. */
/* z440 test-only filter-tab blink: section/part tab click on loaded Written view fetched again and mergeInto re-rendered whole list even with 0 new; dropdown refill removed/rebuilt all options. Fix: viewLoaded guard (Written, like MCQ z433), render only when items added, option text corrected in place. No data/count/cap/cache change. Rollback rollback-z439. */
/* z439 test-only Non-IT duplicate 8-group merge: 616 sets / 33,777 questions in Supabase (11 duplicates removed); cache keys bumped so old 624/33,788 counts/pages are discarded. Cap 200 unchanged. Rollback rollback-z438. */
/* z437 test-only Non-IT UI switch (see bottom). */
/* z436 test-only Non-IT Supabase: separate nonit tables/gate, cap 200/10min + 2000/day separate from IT 180, secret source fields admin-only (never in gate response), duplicates/pre-2015 flagged pending_decision not deleted. window.ITQA_NONIT_SUPABASE counts/sets/questions 40/page; existing Non-IT Firestore path untouched as fallback until UI switch proven. Rollback rollback-z435. */
/* z435 test-only cap-shrunk page completion: live proof Previous MCQ Data Structures ch4 (total 267) showed 20 because 160 new questions already delivered in prior 10min, exactly 20 fit under 180 cap, then cap full. Filter/count correct, pagination cut by cap. Fix: selected chapter below 40 auto-completes with only the remainder (20) once sliding window frees, retry 15s (failed attempts record no deliveries), MCQ+Written, more-button same remainder rule. Cap 180/2000 and 40/page unchanged. Rollback rollback-z434. */
/* z434 test-only MCQ reach fix: z433 live on Pages but not on user screen. Root flaw in fillChapters: __sbSig early-return skipped refill when app re-render rebuilt dropdown with summed counts (373) at same option length, so correct 204 never re-applied. Fix: curSig (actual DOM counts) is the only guard. Cap-shrunk chapter (10 loaded) had no recovery without reselect (same value fires no change): poll retries selected MCQ chapter after 65s throttle until 40/total, cap unchanged. Cache prefix v5 discards z433-era subsets. Rollback rollback-z433. */
/* z433 test-only MCQ chapterwise batch: meta() MCQ chapters were byKind summed across py/cm/website (Custom ch7 showed 373=204+137+32, list custom 204) -> per-part meta; focused dropdown never refilled wrong summed counts -> refill on mismatch/focus (sig guard stops blink); mPart trusts visible UI button over stale localStorage; mode/part clicks streamed a fresh all-chapters 40 every click burning 180 cap so chapter select shrank to 10 -> stream only when chapter/part not already loaded, chapter select skips re-fetch when 40 contiguous already loaded, cap shrink 40/20/10/5, done from gate total. Cap unchanged 180/2000, 40/page. Rollback branch rollback-z432. */
/* z432 test-only architecture item4: Admin direct Supabase write ready. window.ITQA_SUPABASE_ADMIN upsert/publish/remove/setHidden via gate Edge Function; server verifies Firebase token + admin email, normal user gets 403, RPCs service_role-only, chunked 100, counts store invalidated after write so counts refetch from gate. Proofreading publish = publish(item), upload = upsert(items). Cap unchanged. Rollback branch rollback-z431. */
/* z431 test-only architecture item3: ONE uniform cache policy for every module. Single CACHE rules object: last-good question cache uid-scoped, versioned v4 keys, 7d TTL, 900KB/entry + 2.5MB total with oldest evicted, empty never cached, expired/other-user entries purged on read, old-version keys purged at install, user switch purges all, DataOFF never reads or writes any cache. Counts: in-memory only, 30min TTL then refetch (never persisted). Token: 5min in-memory. No other cache paths. Cap unchanged. Rollback branch rollback-z430. */
/* z430 test-only architecture item2: gate counts are the SOLE count/chapter source. One derived in-memory store from gate rows feeds meta, dropdowns, part/section buttons and admin paging totals; competing sources removed: no itqa_counts_v2 seed/read (stale key deleted, app writes to it blocked), no localStorage counts cache (gate-down = no counts, 15s backoff, never stale/app subset numbers), no syncSub recount after merge, no 700ms repaint fight (paint on store/mode change + MutationObserver instantly correcting app overwrites). Cap unchanged 180/2000, 40/page. Rollback branch rollback-z429. */
/* z429 test-only numbering reach: z428 renumber unproven on real DOM, gated on counts() success, counted hidden lists, installed only after data load. Now early install + MutationObserver, renumber before counts, visible-only per-list per-chapter counters, single-card chapter badge. Version guard retry 8s/60 so cached index cannot trap old loader. Cap unchanged. Rollback branch rollback-z428. */
/* z428 test-only numbering+blink: item.n=pos_in_chapter (Exam ch2 starts 1 not global 55; all views), paint/fill guards stop 700ms poll repaint/refill blink (setText only on change, dropdown sig=value+count only, no refill while focused). Cap unchanged. Rollback branch rollback-z427. */
/* z427 test-only full audit batch: live gate audit all 138 kind/type/chapter groups count+order exact, data intact (11129, exam n=chapter order). Loader fixes: scroll auto-stream removed (burned 180 cap while reading, next chapter select empty; more button stays), probe uses active view type (startup page reuses probe deliveries), Written part/section counts painted from gate (no recount drift after merges), dropdown refill sig includes titles, Exam click guarded in Custom part, written search excludes custom_made from DB, cache key v3 discards stale subsets. Cap unchanged. Rollback branch rollback-z426. */
/* z426 test-only per-view chapter counts: dropdown summed py+cm (written)
   / all mcq types regardless of view, so Exam Wise filter showed ch1 (22)
   while its stream has 54. Dropdown now follows current view type
   (previous/exam/custom; mcq py/cm/website), titles borrowed across types.
   Cap unchanged. Rollback branch rollback-z425. */
/* z425 test-only: gate RPC broken since z422 (outer order by q.pos_in_chapter, inner select omitted it -> every gate_questions 400, screen served stale last-good cache: only chapter1, 27 items). SQL fix adds qq.pos_in_chapter to inner select; synthetic normal proof ch1=22, ch2=40, exam all offset40 crosses ch1/2/3. Loader cache key v2 discards stale z424 cache. Cap unchanged. Rollback branch rollback-z424. */
/* z424 test-only all-views chapter1-only: every view stream was pinned to first chapter (40) and app 'more' hides when loaded<=limit (Written 40<100), so other chapters never arrived in Exam/Chapter/MCQ. Fix: default view = ALL-chapters stream (gate chapter_no=null, ordered chapter+pos, 40/page crossing chapters), 'more'/'mcqMore' click streams next 40 of current view, loader unhides more while stream not done, chapter select 0=all streams next all-page, scroll-near-bottom streams next page. Cap unchanged. Rollback branch rollback-z423. */
/* z423 test-only chapter select fix: streamChapter fetched up to 8 rounds (320) per click/select, burning the 180 cap so the NEXT chapter select got nothing (screenshot: other chapter empty); MCQ part click handler also fired in Written mode (shared subPy/subCm ids) wasting cap; Written chapter select ignored Exam Wise section (fetched sec=ch items, filter wants sec=ex); startup fetched py+cm+mcq 40 each (130 new) leaving no headroom. Fix: ONE 40 page per select/click, startup only active Written part/section, MCQ/cm deferred to mode/part click, mode-guarded part buttons, section-aware chapter fetch. Rollback branch rollback-z422. */
/* z422 test-only numbering/order: gate orders chapter + natural id (1,2,3 not 1,10,11); normal startup fetches ONE chapter (first) 40 in order per file, single source, no py+exam / mcq 3-type mixing. Exam/part views stream their own chapter on click. Cap unchanged. Rollback branch rollback-z421. */
/* z421 test-only architecture item1: ONE cap/cache/error rule set in this
   file for every module, but each module loads separately: per-module
   inflight dedupe + state, one module/type failure never empties the
   others, gate-down serves that module's last good cache (uid-scoped,
   7 days, size-capped; empty never cached, user switch clears).
   Non-gate files (Non-IT/recent/circulars/tutorials) keep their orig
   source but pass through the same cache/error wrapper. Cap unchanged
   180/10min+2000/day, 40-at-a-time. Rollback branch rollback-z420. */
/* z420 test-only: chapter pagination beyond first 40 (stream pages, shrink on cap, offset kept for next select), Exam Wise exam names from gate (exams array) so app can group by exam, secEx click streams more exam_wise pages. Cap unchanged 180/10min+2000/day. Rollback branch rollback-z419. */
/* z419 test-only: MCQ part counts still '—' on device (screenshot) though seedCounts ran: app syncSub/render overwrites subPy/subCm/subWebsite after seed, and gvar('syncSub') may not reach payload scope. Loader now paints gate totals directly into those buttons whenever MCQ mode is visible (subWebsite not hidden), refilled by same 700ms poll as chapters; Written mode untouched. Chapter dropdowns z418 kept.  z417 test-only full audit batch: user-switch token/probe/subset reset; DataOFF admin-scoped (normal on admin device unaffected), blocked returns null like toggle trap, gate() central block, pendingHold wait, chapter/search fetch blocked; gate timeout+401 refresh+no cap retry; normal cap/gate-down empty subset not permission-denied fallback; exact count seed; toItem hardening; nav both selects, union chapters, dedupe id+src+sec; generic search hook to gate p_search (10/kind). */
/* z413 test-only: z412 badge still undefined on device: gate sends difficulty:null and null>=0 is true in JS, so d=null, LV()[null]=undefined (mock omitted field, passed). Fix Number.isInteger. MCQ counts race: seedCounts not awaited, app syncSub ran before seed landed; await seed before subset returns. Index version refs were still z411 (loader ?v= + guard E) so cached old loader could serve; bumped to z413. */
/* z412 test-only: ExamWise items have no d -> LV()[undefined] badge; default d=1, clamp 0..2. Normal MCQ part buttons stayed '—' (syncSub counts loaded/saved only, subset never seeded true totals); seed itqa_counts_v2 from gate counts + syncSub after subset. */
/* z411 test-only: index loads this AFTER admin-data-toggle.js; before, toggle defineProperty overwrote this trap, loader bypassed, normal user hit Firestore permission-denied (admin direct read masked it). Gate log: only probe 50 deliveries, none after. */
/* z410 test-only: normal Written+MCQ empty on device (counts meta, list 0, MCQ 0/24/0). Causes: meta() referenced undefined opts -> Firestore meta fallback; normal chapter/extra loader calls fetched 40/chapter in parallel, burned 180 cap, rejected -> Firestore fallback. Fix: meta from gate counts; every normal loader call returns one cached subset per file; MCQ parts independent (one cap-blocked part cannot empty others); smaller startup budget. Admin full unchanged. */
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
  var countsP = null, countsStore = null, countsStoreAt = 0, countsRetryAt = 0, countsModeSig = '';
  var sbSheetOpen = false; /* z469 blink freeze while filter sheet open */
  function sbFrozen() { return sbSheetOpen; }

  /* z421 one rule set, separate modules: every load (gate files and
     orig-source files alike) goes through moduleLoad: per-module
     inflight dedupe, shared timeout, last-good cache fallback.
     State is per module name, so py failing cannot touch cm/mcq/Non-IT. */
  var moduleState = {};
  function mstate(name) {
    return moduleState[name] || (moduleState[name] =
      { inflight: {}, lastError: null, loadedAt: 0, fromCache: false });
  }
  /* z431 uniform cache policy: every cache in this file follows these
     rules and only these. */
  var CACHE = {
    prefix: 'itqa_sb_cache_v7:', ttl: 7 * 24 * 3600 * 1000,
    maxEntry: 900000, maxTotal: 2500000,
    countsTtl: 30 * 60 * 1000, tokenTtl: 300000
  };
  function cacheKey(name) { return CACHE.prefix + name; }
  function cacheKeys() {
    var out = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('itqa_sb_cache_') === 0) out.push(k);
      }
    } catch (e) {}
    return out;
  }
  function cachePurge(onlyOld) {
    cacheKeys().forEach(function (k) {
      if (onlyOld && k.indexOf(CACHE.prefix) === 0) return;
      try { localStorage.removeItem(k); } catch (e) {}
    });
  }
  cachePurge(true); /* old-version entries never serve again */
  function cacheRead(name) {
    if (blocked()) return null; /* DataOFF: no cache, ever */
    try {
      var raw = localStorage.getItem(cacheKey(name));
      if (!raw) return null;
      var c = JSON.parse(raw);
      if (!c || c.uid !== uid() || !c.data || Date.now() - c.at > CACHE.ttl) {
        try { localStorage.removeItem(cacheKey(name)); } catch (e) {}
        return null;
      }
      return c.data;
    } catch (e) { return null; }
  }
  function cacheWrite(name, data) {
    if (blocked()) return;
    /* z480: opened answers memory only; pending marker is not an answer */
    try {
      var parsed = typeof data === 'string' ? JSON.parse(data) : data;
      var arr = Array.isArray(parsed) ? parsed : (parsed && parsed.questions);
      if (arr && arr.length) {
        var dirty = false;
        /* z494: strip on a COPY only — mutating live items deleted a
           fetched MCQ ans/exp from the rendered card's object. */
        var stripped = arr.map(function (it) {
          if (!it || !it.__sbAns) return it;
          dirty = true; var c = {}; for (var k in it) c[k] = it[k];
          delete c.ans; delete c.exp; delete c.key; c.__sbAns = 0;
          if (c.__sbHas) c.a = ANS_MARK; else delete c.a; return c;
        });
        if (dirty) { if (Array.isArray(parsed)) parsed = stripped; else parsed.questions = stripped;
          data = JSON.stringify(parsed); }
      }
    } catch (e) {}
    try {
      if (typeof data !== 'string' || !data || data.length > CACHE.maxEntry) return;
      if (isEmptyData(data)) return; /* empty never cached */
      localStorage.setItem(cacheKey(name),
        JSON.stringify({ uid: uid(), at: Date.now(), data: data }));
      /* total cap: evict oldest entries until under budget */
      var entries = cacheKeys().filter(function (k) {
        return k.indexOf(CACHE.prefix) === 0;
      }).map(function (k) {
        var at = 0, len = 0;
        try { var v = localStorage.getItem(k) || ''; len = v.length;
          at = (JSON.parse(v) || {}).at || 0; } catch (e) {}
        return { k: k, at: at, len: len };
      }).sort(function (x, y) { return x.at - y.at; });
      var total = entries.reduce(function (t, e) { return t + e.len; }, 0);
      for (var i = 0; i < entries.length && total > CACHE.maxTotal; i++) {
        if (entries[i].k === cacheKey(name)) continue;
        try { localStorage.removeItem(entries[i].k); } catch (e) {}
        total -= entries[i].len;
      }
    } catch (e) {}
  }
  function isEmptyData(data) {
    try {
      var p = typeof data === 'string' ? JSON.parse(data) : data;
      var arr = Array.isArray(p) ? p : (p && p.questions);
      return !arr || !arr.length;
    } catch (e) { return !data; }
  }
  function moduleLoad(name, opts, producer, emptyValue) {
    var st = mstate(name);
    var key = name + '|' + JSON.stringify(opts || {});
    if (st.inflight[key]) return st.inflight[key];
    var p = (async function () {
      try {
        var data = await Promise.race([producer(),
          new Promise(function (_, rej) {
            setTimeout(function () { rej(new Error('module timeout')); }, 25000);
          })]);
        if (!isEmptyData(data)) {
          cacheWrite(name, typeof data === 'string' ? data : JSON.stringify(data));
          st.loadedAt = Date.now(); st.fromCache = false; st.lastError = null;
          return data;
        }
        var cached = cacheRead(name); /* gate down/cap empty: last good wins */
        if (cached) { st.fromCache = true; return cached; }
        return data;
      } catch (e) {
        st.lastError = String((e && e.message) || e);
        var c2 = cacheRead(name);
        if (c2) { st.fromCache = true; return c2; }
        if (emptyValue !== undefined) return emptyValue;
        throw e;
      } finally { delete st.inflight[key]; }
    })();
    st.inflight[key] = p;
    return p;
  }

  function blocked() {
    /* z417: guard.blocking is admin-scoped DataOFF + quotaDead. The old
       AdminDataToggle.off() check was unconditional, so a normal user on
       the admin device lost all data. */
    try { return !!(window.QuotaOptionsGuard && window.QuotaOptionsGuard.blocking()); }
    catch (e) { return false; }
  }
  var curUid = null;
  function uid() {
    var u = window.ITQA_CLOUD && window.ITQA_CLOUD.user;
    return (u && (u.uid || u.email)) || (window.ITQA_CLOUD && window.ITQA_CLOUD.uid) || null;
  }
  function userCheck() {
    var id = uid();
    if (id && curUid && id !== curUid) { tokP = null; probeP = null; subsetP = {}; chapterState = {}; moduleState = {}; countsP = null; countsStore = null; countsRetryAt = 0; countsModeSig=''; cachePurge(false); }
    if (id) curUid = id;
  }
  var tokP = null, tokAt = 0, tokUid = null;
  function token(force) {
    userCheck();
    var u = window.ITQA_CLOUD && window.ITQA_CLOUD.user;
    if (!u || !u.getIdToken) return Promise.reject(new Error('no user'));
    if (force || !tokP || tokUid !== uid() || Date.now() - tokAt > CACHE.tokenTtl) {
      tokAt = Date.now(); tokUid = uid(); tokP = u.getIdToken(!!force);
    }
    return tokP;
  }
  async function gate(body, retried) {
    if (blocked()) { var be = new Error('data off'); be.blocked = true; throw be; }
    var ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { try { ctl.abort(); } catch (e) {} }, 15000) : null;
    try {
      var r = await fetch(GATE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (await token(retried)) },
        body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined
      });
      if (r.status === 401 && !retried) { tokP = null; return gate(body, true); }
      if (!r.ok) { var he = new Error('gate http ' + r.status); he.status = r.status; throw he; }
      return await r.json();
    } finally { if (timer) clearTimeout(timer); }
  }
  /* z430 single source: derive once from gate rows, every consumer
     reads this store. Nothing else (app subset, localStorage, syncSub)
     may supply a count or chapter list. */
  function deriveCounts(rows) {
    var store = { totals: { written: {}, mcq: {} }, byKind: {}, byKindType: {}, cells: {} };
    var titles = {};
    rows.forEach(function (r) {
      if (!r || (r.kind !== 'written' && r.kind !== 'mcq')) return;
      var total = Number(r.total);
      if (!Number.isFinite(total) || total < 0) return;
      var ch = r.chapter_no == null ? 0 : Number(r.chapter_no);
      if (!Number.isInteger(ch) || ch < 0) return;
      var type = String(r.source_type || '');
      store.totals[r.kind][type] = (store.totals[r.kind][type] || 0) + total;
      if (r.chapter_name && !titles[r.kind + '|' + ch]) titles[r.kind + '|' + ch] = r.chapter_name;
      [['byKind', r.kind], ['byKindType', r.kind + '|' + type]].forEach(function (pair) {
        var map = store[pair[0]][pair[1]] || (store[pair[0]][pair[1]] = {});
        var cell = map[ch] || (map[ch] = { ch: ch, title: '', count: 0 });
        cell.count += total;
        if (!cell.title && r.chapter_name) cell.title = r.chapter_name;
      });
      var ck = r.kind + '|' + type + '|' + ch;
      store.cells[ck] = (store.cells[ck] || 0) + total;
    });
    ['byKind', 'byKindType'].forEach(function (k) {
      Object.keys(store[k]).forEach(function (key) {
        var kind = key.split('|')[0];
        store[k][key] = Object.keys(store[k][key]).map(function (c) {
          var cell = store[k][key][c];
          if (!cell.title) cell.title = titles[kind + '|' + cell.ch] || '';
          return Object.freeze(cell);
        }).sort(function (a, b) { return a.ch - b.ch; });
        Object.freeze(store[k][key]);
      });
      Object.freeze(store[k]);
    });
    Object.freeze(store.totals.written); Object.freeze(store.totals.mcq);
    Object.freeze(store.totals); Object.freeze(store.cells);
    return Object.freeze(store);
  }
  function purgeCompetingCounts() {
    try { localStorage.removeItem('itqa_counts_v2'); } catch (e) {}
    try { localStorage.removeItem('itqa_sb_cache_v3:__counts__'); } catch (e) {}
  }
  /* app syncSub persists its subset recount to itqa_counts_v2 and reads
     it back as truth; block that one key so it can never compete. */
  try {
    if (localStorage && !localStorage.__sbCountsGuard) {
      var origSet = localStorage.setItem.bind(localStorage);
      localStorage.setItem = function (k, v) {
        if (k === 'itqa_counts_v2') return;
        return origSet(k, v);
      };
      localStorage.__sbCountsGuard = 1;
    }
  } catch (e) {}
  purgeCompetingCounts();
  function counts() {
    if (countsStore && Date.now() - countsStoreAt < CACHE.countsTtl) return Promise.resolve(countsStore);
    if (!countsP) {
      if (Date.now() < countsRetryAt) return Promise.reject(new Error('counts backoff'));
      countsP = gate({ action: 'counts' }).then(function (rows) {
        if (!Array.isArray(rows) || !rows.length) throw new Error('counts shape');
        countsStore = deriveCounts(rows); countsStoreAt = Date.now();
        purgeCompetingCounts();
        countsModeSig = '';
        try { applyCounts(); } catch (e) {}
        return countsStore;
      }).catch(function (e) {
        countsP = null; countsRetryAt = Date.now() + 15000;
        throw e; /* gate down: no stale/local/app counts, retry later */
      });
    }
    return countsP;
  }
  async function meta(name) {
    var cfg = FILES[name];
    if (!cfg) return orig.meta ? orig.meta(name) : null;
    if (blocked()) return null;
    try {
      var store = await counts();
      var chs = cfg.array ? (store.byKindType['mcq|' + mPart()] || [])
        : (store.byKindType['written|' + cfg.types[0]] || []);
      return {
        name: name, version: 1, extra: cfg.array ? { shape: 'array' } : {},
        chapters: chs.map(function (c) {
          return { key: cfg.sec + ':' + c.ch, title: c.title, count: c.count };
        }),
        groups: chs.map(function (c) {
          return { id: 'sb-' + cfg.sec + '-' + c.ch, hash: 'sb', count: c.count, chapter: cfg.sec + ':' + c.ch };
        })
      };
    } catch (e) { return null; } /* z430 no competing orig counts */
  }
  var ANS_MARK = '<span class="sb-ans-pending">\u0989\u09a4\u09cd\u09a4\u09b0 \u0986\u09a8\u09be \u09b9\u099a\u09cd\u099b\u09c7\u2026</span>';
  function toItem(r) {
    var dv = (r.difficulty == null || r.difficulty === '') ? NaN : Number(r.difficulty);
    var it = {
      id: String(r.id || '').split(':').slice(1).join(':') || String(r.id || ''),
      ch: (r.chapter_no == null ? 0 : Number(r.chapter_no) || 0), chapter: r.chapter_name || '', topic: r.topic || undefined,
      q: r.question || '', a: (r.answer == null ? '' : r.answer),
      d: (Number.isInteger(dv) && dv >= 0 && dv <= 2) ? dv : 1,
      tags: Array.isArray(r.tags) ? r.tags : [], src: SRC[r.source_type] || r.source_type || 'py'
    };
    var pos = Number(r.pos_in_chapter); if (Number.isInteger(pos) && pos > 0) { it.n = pos; it.pos = pos; }
    if (r.source_type === 'exam_wise') it.sec = 'ex';
    if (Array.isArray(r.exams) && r.exams.length) { it.exam = r.exams[0]; it.exams = r.exams; }
    else if (r.source_type === 'exam_wise' && r.source_name) it.exam = r.source_name;
    if (Array.isArray(r.options) && r.options.length) it.opts = r.options;
    if (r.correct_index != null && Number.isFinite(Number(r.correct_index))) it.ans = Number(r.correct_index);
    if (r.explanation) it.exp = r.explanation;
    if (r.key_points) it.key = r.key_points;
    it.__sbId = String(r.id || '');
    it.__sbKey = (r.kind || '') + '|' + (r.source_type || '') + '|' + it.__sbId;
    it.__sbAns = (r.answer != null || r.correct_index != null || r.explanation || r.key_points) ? 1 : 0;
    it.__sbHas = r.has_answer ? 1 : 0;
    if (!it.__sbAns && it.__sbHas && r.kind === 'written') it.a = ANS_MARK;
    try { var ca = window.__sbAnsCached && window.__sbAnsCached(it.__sbKey);
      if (ca) { it.a = ca.answer == null ? '' : ca.answer;
        if (ca.correct_index != null) it.ans = Number(ca.correct_index);
        if (ca.explanation) it.exp = ca.explanation;
        if (ca.key_points) it.key = ca.key_points; it.__sbAns = 1; } } catch (e) {}
    return it;
  }
  async function gatePage(cfg, type, ch, offset, limit, search) {
    var lastErr = null;
    for (var attempt = 0; attempt < 2; attempt++) {
      try {
        var j = await gate({ kind: cfg.kind, chapter_no: ch || null, source_type: type, limit: limit || 50, offset: offset, search: search || null });
        if (!j || j.ok !== true || !Array.isArray(j.questions)) {
          var ce = new Error('gate ' + ((j && j.error) || 'not ok'));
          ce.cap = !!(j && j.error === 'temporarily_unavailable');
          throw ce;
        }
        return j.questions;
      } catch (e) {
        lastErr = e;
        if (e && (e.cap || e.blocked || e.status === 401 || e.status === 403)) break;
      }
    }
    throw lastErr;
  }
  /* one big ask; admin gets it all, normal gets 50 (RPC cap). Short page
     + big total = normal full load: fail fast. Short + small = page rest. */
  async function gateAll(cfg, type, ch, total) {
    var first = await gatePage(cfg, type, ch, 0, 10000);
    if (first.length >= total) return first;
    if (total > 180) return first; /* z409: capped page is the chapter subset, never Firestore fallback */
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
      while (next < tasks.length) {
        var i = next++;
        try { out[i] = await tasks[i](); } catch (e) { out[i] = null; } /* z421 one part fails, others keep loading */
      }
    }
    var ws = [];
    for (var w = 0; w < Math.min(width, tasks.length); w++) ws.push(worker());
    await Promise.all(ws);
    return out;
  }

  /* z409: admin probe once. limit 51: admin returns 51, normal RPC caps 50.
     Probe items are reused as the Written Previous Year subset. */
  var probeP = null;
  function probe() {
    var ptype = wPart() === 'cm' ? 'custom_made' : (wSec() === 'ex' ? 'exam_wise' : 'previous_year');
    var pfile = ptype === 'custom_made' ? 'questions-cm.json' : 'questions-py.json';
    if (!probeP) probeP = gatePage(FILES[pfile], ptype, null, 0, 51)
      .then(function (qs) { return { admin: qs.length > 50, items: qs }; })
      .catch(function (e) { probeP = null; throw e; });
    return probeP;
  }
  /* Normal startup subset, new-question budget: py40+exam10+cm30+mcq50=130
     counted (probe page counts 50) = 140 <= 180 cap, leaving 40 for the
     first chapter change. No full preload, no Firestore fallback. */
  var subsetP = {};
  function normalSubset(name, cfg) {
    if (!subsetP[name]) subsetP[name] = normalSubsetOnce(name, cfg)
      .catch(function (e) { subsetP[name] = null; throw e; });
    return subsetP[name];
  }
  async function waitCounts() {
    try { await counts(); applyCounts(); } catch (e) {}
  }
  async function firstChapter(kind, type) {
    try {
      var list = (await counts()).byKindType[kind + '|' + type] || [];
      return list.length ? list[0].ch : null;
    } catch (e) { return null; }
  }
  /* z422 chapter-wise in order: one chapter, one source, 40 at a time.
     No mixing py+exam or mcq types into the startup list, so question
     numbers run 1,2,3... in default and chapter views. Other views
     (Exam Wise, MCQ parts) stream their own chapter on click. */
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function wPart() { return lsGet('itqa_wpart') === 'cm' ? 'cm' : 'py'; }
  function wSec() { return lsGet('itqa_wsec') === 'ex' ? 'ex' : 'ch'; }
  function mPart() {
    /* z433 visible UI wins over stale localStorage (shared subPy/subCm
       ids: only trust buttons in MCQ mode, subWebsite visible) */
    try {
      var web = document.getElementById('subWebsite');
      if (web && !web.hidden) {
        if (isOn(web)) return 'website';
        if (isOn(document.getElementById('subCm'))) return 'custom_made';
        if (isOn(document.getElementById('subPy'))) return 'previous_year';
      }
    } catch (e) {}
    var p = lsGet('itqa_mpart'); return p === 'py' ? 'previous_year' : p === 'website' ? 'website' : 'custom_made';
  }
  function streamKey(kind, type, ch) {
    if (kind === 'mcq') return 'mcq|' + type + '|' + ch;
    return 'written|' + (type === 'custom_made' ? 'cm' : type === 'exam_wise' ? 'ex' : 'py') + '|' + ch;
  }
  async function normalSubsetOnce(name, cfg) {
    var pr = await probe().catch(function () { return { admin: false, items: null }; });
    installChapterNav(); installSearch(); await waitCounts();
    /* z423 startup budget: only the ACTIVE Written part/section gets a
       40 page; other files defer to mode/part click (stream merges).
       Probe already counted 50; active page reuses those deliveries
       when py/chapter1, so headroom stays for chapter selects. */
    var active = (name === 'questions-py.json' && wPart() === 'py') ||
                 (name === 'questions-cm.json' && wPart() === 'cm');
    if (!active) return JSON.stringify(cfg.array ? [] : { questions: [] });
    var type = name === 'questions-cm.json' ? 'custom_made'
      : (wSec() === 'ex' ? 'exam_wise' : 'previous_year');
    var items = [];
    try {
      /* z474: probe already delivered this exact first page (50 new);
         reuse its first 40 instead of a duplicate gate request. */
      var ptype2 = wPart() === 'cm' ? 'custom_made' : (wSec() === 'ex' ? 'exam_wise' : 'previous_year');
      if (pr && pr.items && pr.items.length && ptype2 === type) items = pr.items.slice(0, 40).map(toItem);
      else items = (await gatePage(cfg, type, null, 0, 40)).map(toItem);
    } catch (e) { items = []; }
    if (items.length) {
      chapterState[streamKey(cfg.kind, type, 'all')] =
        { off: items.length, done: items.length < 40, busy: false };
    }
    return JSON.stringify(cfg.array ? items : { questions: items });
  }
  function gvar(n) {
    if (window[n] !== undefined) return window[n];
    try { return eval('typeof ' + n + '!=="undefined"?' + n + ':undefined'); } catch (e) { return undefined; }
  }
  function mergeInto(arrName, items, renderName) {
    var arr = gvar(arrName);
    if (!Array.isArray(arr)) return false;
    var seen = {}; arr.forEach(function (x) { if (x) seen[x.id + '|' + (x.src || '') + '|' + (x.sec || '')] = 1; });
    var added = 0;
    items.forEach(function (x) { var k = x && (x.id + '|' + (x.src || '') + '|' + (x.sec || '')); if (x && !seen[k]) { arr.push(x); seen[k] = 1; added++; } });
    /* z440 filter-tab blink: merging zero new questions must not
       re-render the whole list (app render rebuilds every card). */
    var r = gvar(renderName); if (added && typeof r === 'function') r();
    try { applyCounts(); } catch (e) {} /* z430 gate store, no syncSub recount */
    return true;
  }
  /* z419: app rebuilds chapter dropdowns from loaded subset on every
     render (normal MCQ subset is all chapter 1, screenshot: only
     "1. Computer Fundamentals (12)"), wiping the gate chapter list
     z417 filled once. Fill from gate counts (all chapters + true
     counts) and keep refilling whenever app rebuild shrinks it:
     MutationObserver per select + slow poll for recreated elements.
     Poll/observer do no network (counts promise cached). */
  function setText(el, t) { if (el && el.textContent !== t) el.textContent = t; }
  /* z429 numbering reach fix: z428 renumber never proved on real DOM
     (test document had no createTreeWalker) and only ran after a
     successful counts() inside the poll, counting hidden lists too.
     Now: runs independent of counts, visible headings only, chapter
     taken from the single-card ancestor (an ancestor holding >1
     heading is the list container, its first badge is chapter 1 for
     every card), counters reset per list container. */
  function headingChapter(node) {
    var el = node.parentElement, hops = 0;
    while (el && hops < 8) {
      var txt = String(el.textContent || '');
      var heads = txt.match(/QUESTION\s+\d+/g) || [];
      if (heads.length > 1) return null; /* list container: stop */
      var m = /অধ্যায়\s*(\d+)/.exec(txt);
      if (m) return m[1];
      el = el.parentElement; hops++;
    }
    return '';
  }
  function listContainer(node) {
    var el = node.parentElement, hops = 0, last = el;
    while (el && hops < 8) {
      var heads = String(el.textContent || '').match(/QUESTION\s+\d+/g) || [];
      if (heads.length > 1) return el;
      last = el; el = el.parentElement; hops++;
    }
    return last;
  }
  function renumberHeadings() {
    if (typeof document === 'undefined' || !document.body ||
        !document.createTreeWalker) return;
    var counters = new Map(), node;
    var roots = ['list','mcqList'].map(function(id){return document.getElementById(id);})
      .filter(function(el){return el && (!el.getClientRects || el.getClientRects().length);});
    if (!roots.length) roots = [document.body];
    for (var ri=0; ri<roots.length; ri++) {
    var walker;
    try { walker = document.createTreeWalker(roots[ri], 4); } catch (e) { continue; }
    while ((node = walker.nextNode())) {
      var t = String(node.nodeValue || '').trim();
      if (!/^QUESTION\s+\d+$/.test(t)) continue;
      var host = node.parentElement;
      /* visible only: hidden Written/MCQ/other lists must not offset */
      if (host && host.getClientRects && !host.getClientRects().length) continue;
      var ch = headingChapter(node);
      if (ch === null) continue;
      var box = listContainer(node);
      var key = box, per = counters.get(key);
      if (!per) { per = {}; counters.set(key, per); }
      per[ch] = (per[ch] || 0) + 1;
      var want = 'QUESTION ' + per[ch];
      if (t !== want) node.nodeValue = String(node.nodeValue).replace(/QUESTION\s+\d+/, want);
    }
    }
  }

  /* z444 chapter name in Written card header (see top note). */
  function paintChapterNames() {
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    var _wl=document.getElementById('list'); if(_wl && ((_wl.hidden)||(_wl.getClientRects&&!_wl.getClientRects().length))) return;
    var cards;
    try { cards = document.querySelectorAll('#list .q'); } catch (e) { return; }
    if (!cards || !cards.length) return;
    var arr = gvar('DB') || [], byId = {};
    for (var i = 0; i < arr.length; i++) if (arr[i]) byId[String(arr[i].id)] = arr[i];
    var titles = {};
    if (countsStore && countsStore.byKind && countsStore.byKind.written)
      countsStore.byKind.written.forEach(function (c) { if (c.title) titles[c.ch] = c.title; });
    cards.forEach(function (card) {
      if (!card.querySelector) return;
      var btn = card.querySelector('button[data-id]');
      var id = btn && btn.getAttribute ? btn.getAttribute('data-id') : null;
      var it = id != null ? byId[String(id)] : null;
      var name = (it && it.chapter) || '';
      if (!name && it && titles[it.ch]) name = titles[it.ch];
      if (!name) {
        var m = /\u0985\u09a7\u09cd\u09af\u09be\u09df\s*(\d+)/.exec(String(card.textContent || ''));
        if (m && titles[Number(m[1])]) name = titles[Number(m[1])];
      }
      if (!name) return; /* fallback: header stays as z443 */
      /* z509 Written = MCQ z508 system: line1 "C2. <chapter>", line2
         small "Q5 \u00b7 \u09ae\u09be\u099d\u09be\u09b0\u09bf" (Event suffix added in
         paintActionsMenu). Q number = existing QUESTION number. */
      var chNo = (it && it.ch) || 0;
      if (!chNo) { var cm2 = /\u0985\u09a7\u09cd\u09af\u09be\u09df\s*(\d+)/.exec(String(card.textContent || '')); if (cm2) chNo = Number(cm2[1]); }
      var headTx = (chNo ? 'C' + chNo + '. ' : '') + name;
      var el = card.querySelector('.sb-chname');
      if (!el) {
        el = document.createElement('div');
        el.className = 'sb-chname';
        card.insertBefore(el, card.firstChild);
      }
      if (el.textContent !== headTx) el.textContent = headTx;
      var metaTx = card.querySelector('.qmeta') ? String(card.querySelector('.qmeta').textContent || '') : '';
      var nEl = card.querySelector('.n');
      var qm = /(\d+|[\u09e6-\u09ef]+)/.exec(nEl ? String(nEl.textContent || '') : '');
      var qNo = qm ? qm[1].replace(/[\u09e6-\u09ef]/g, function (d) { return '\u09e6\u09e7\u09e8\u09e9\u09ea\u09eb\u09ec\u09ed\u09ee\u09ef'.indexOf(d); }) : '';
      var diffNamesW = ['\u09b8\u09b9\u099c', '\u09ae\u09be\u099d\u09be\u09b0\u09bf', '\u0995\u09a0\u09bf\u09a8'];
      var dvW = it && Number.isInteger(it.d) ? it.d : -1;
      if (dvW < 0) { if (metaTx.indexOf(diffNamesW[0]) >= 0) dvW = 0; else if (metaTx.indexOf(diffNamesW[2]) >= 0) dvW = 2; else dvW = 1; }
      /* z511: header chapter only; Q left of question same size,
         difficulty small after question, Event + exam bracket after
         (paintActionsMenu fills event/exams, order kept there) */
      var staleSub = card.querySelector('.sb-wsub');
      if (staleSub && staleSub.parentElement) staleSub.parentElement.removeChild(staleSub);
      card.__sbDiffW = dvW;
      var qtW = card.querySelector('.qt');
      if (qtW) {
        var qnoEl = qtW.querySelector('.sb-qno');
        if (!qnoEl) { qnoEl = document.createElement('span'); qnoEl.className = 'sb-qno'; qtW.insertBefore(qnoEl, qtW.firstChild); }
        var qnoTx = qNo ? 'Q' + qNo + '. ' : '';
        if (qnoEl.textContent !== qnoTx) qnoEl.textContent = qnoTx;
        var diffEl = qtW.querySelector('.sb-diff');
        if (!diffEl) { diffEl = document.createElement('span'); qtW.appendChild(diffEl); }
        if (diffEl.className !== 'sb-diff d' + dvW) diffEl.className = 'sb-diff d' + dvW;
        var diffTx = ' ' + diffNamesW[dvW];
        if (diffEl.textContent !== diffTx) diffEl.textContent = diffTx;
        var evTag = qtW.querySelector('.sb-evtag');
        if (!evTag) { evTag = document.createElement('span'); evTag.className = 'sb-evtag'; qtW.appendChild(evTag); }
      }
      if (card.classList && !card.classList.contains('has-chname')) card.classList.add('has-chname');
      var n = card.querySelector('.n'), meta = card.querySelector('.qmeta');
      if (n && meta && n.parentElement !== meta) meta.insertBefore(n, meta.firstChild);
    });
  }

  /* z449 Actions menu: move existing Written buttons, handlers stay. */
  function sbBtnKind(b) {
    var act = String((b.getAttribute && b.getAttribute('data-act')) || '').toLowerCase();
    var t = String(b.textContent || '').toLowerCase();
    if (act === 'share' || act === 'show') return act;
    if (/visuali/.test(act) || /visuali/.test(t)) return 'visualize';
    if (/doubt/.test(act) || /doubt/.test(t)) return 'doubt';
    if (act === 'evmark' || /event/.test(act) || /event/.test(t)) return 'event';
    if (/rev/.test(act) || /revision/.test(t) || t.indexOf('\u09b0\u09bf\u09ad\u09bf\u09b6\u09a8') >= 0) return 'revision';
    if (/read/.test(act) || t.indexOf('\u09aa\u09a1\u09bc\u09be') >= 0 || /\bread\b/.test(t)) return 'read';
    return '';
  }
  function sbCloseMenus(except) {
    try {
      document.querySelectorAll('#list .q .sb-menu.open').forEach(function (m) {
        if (m === except) return;
        m.classList.remove('open');
        var card = m.parentElement, a = card && card.querySelector('.sb-actions');
        if (a) a.textContent = 'Actions';
      });
    } catch (e) {}
  }
  /* z517: exactly two Written answer labels, matching body state.
     Core renders combined উত্তর দেখান / লুকান initially; untouched
     cards kept it (third label on phone). Sweep every show button in
     the document (Written/keyword/lab/Self Assessment/Weak/repaint/
     cache all render the same button), set label only when different
     so idle paint makes zero mutations. */
  function sbNormalizeShowLabels() {
    try {
      document.querySelectorAll('button[data-act="show"]').forEach(function (b) {
        /* in-flight tap: label/body settle owns it for 2s; sweep
           flipping label mid-fetch would invert the next tap intent */
        if (b.__sbAnsTapAt && Date.now() - b.__sbAnsTapAt < 2000) return;
        var card = b.closest ? b.closest('.q') : null;
        var ae = card && card.querySelector ? card.querySelector('.a') : null;
        var open = !!(ae && !(ae.hasAttribute && ae.hasAttribute('hidden'))
          && !(ae.style && ae.style.display === 'none')
          && String(ae.textContent || '').trim());
        var want = open ? '\u0989\u09a4\u09cd\u09a4\u09b0 \u09b2\u09c1\u0995\u09be\u09a8'
                        : '\u0989\u09a4\u09cd\u09a4\u09b0 \u09a6\u09c7\u0996\u09be\u09a8';
        if (String(b.textContent || '').trim() !== want) b.textContent = want;
      });
    } catch (e) {}
  }
  /* z518: paint only cards whose inputs changed; Star/Read tap on one
     card must not repaint/touch every other card */
  function sbCardSig(card, extra) {
    try {
      var parts = [extra || '', card.className || ''];
      card.querySelectorAll('button').forEach(function (b) {
        parts.push((b.getAttribute('data-act') || b.className || '') + (b.classList && (b.classList.contains('correct') ? ':correct' : b.classList.contains('wrong') ? ':wrong' : '') ) +
          (b.classList && b.classList.contains('on') ? ':on' : '') +
          ':' + String(b.textContent || '').trim().length);
      });
      ['.a', '.tm', '.lrs', '.qt', '.rtags'].forEach(function (sel) {
        var el = card.querySelector(sel);
        parts.push(sel + '=' + (el ? String(el.textContent || '').length +
          '/' + (el.style && el.style.display || '') : '-'));
      });
      var menu = card.querySelector('.sb-menu,.sb-mmenu');
      parts.push('menu=' + (menu && menu.classList.contains('open') ? 'open' : ''));
      return parts.join('|');
    } catch (e) { return null; }
  }
  function paintActionsMenu() {
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    sbNormalizeShowLabels(); /* z517: even when #list hidden (other sections) */
    var _wl2=document.getElementById('list'); if(_wl2 && ((_wl2.hidden)||(_wl2.getClientRects&&!_wl2.getClientRects().length))) return;
    var cards;
    try { cards = document.querySelectorAll('#list .q'); } catch (e) { return; }
    if (!cards || !cards.length) return;
    if (!document.__sb449doc && document.addEventListener) {
      document.__sb449doc = 1;
      document.addEventListener('click', function (ev) {
        var t = ev && ev.target;
        if (t && t.closest && (t.closest('.sb-menu') || t.closest('.sb-actions'))) return;
        sbCloseMenus(null);
      });
    }
    /* z509 meta option 2: average = core avgReadTime() exactly --
       mean of every S.time value > 0 (all read questions). */
    var sbTimes = null, sbAvg = 0;
    try {
      var sbS = gvar('S');
      if (sbS && sbS.time) {
        sbTimes = sbS.time;
        var sbVals = Object.values(sbTimes).filter(function (v) { return +v > 0; });
        if (sbVals.length) sbAvg = sbVals.reduce(function (a, b) { return a + (+b); }, 0) / sbVals.length;
      }
    } catch (e) {}
    var sbBn = function (n) {
      return String(n).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[+d]; });
    };
    cards.forEach(function (card) {
      if (!card.querySelector || !card.appendChild) return;
      var sig518 = sbCardSig(card, 'avg' + Math.round(sbAvg * 10));
      if (sig518 && card.__sbPaintSig === sig518) return; /* z518 unchanged */
      var bar = card.querySelector('.bar');
      if (!bar) return;
      var metaEl = card.querySelector('.qmeta');
      /* z509: qmeta becomes one small meta line under answer (time +
         Last Read only); QUESTION/chapter/level duplicates hidden --
         they now live in header line1/line2. */
      if (metaEl && metaEl.children) for (var mci = 0; mci < metaEl.children.length; mci++) {
        var mc = metaEl.children[mci];
        var keep = mc.classList && (mc.classList.contains('tm') || mc.classList.contains('sb-lastread')
          || mc.classList.contains('lrs') || mc.classList.contains('tmreset')
          || mc.classList.contains('sb-lowtime-inline') || mc.classList.contains('exm')
          || mc.classList.contains('sb-exams') || mc.classList.contains('sb-exams-hidden'));
        if (!keep && String(mc.textContent || '').indexOf('Last Read') >= 0) keep = true;
        if (mc.classList) {
          if (keep && mc.classList.contains('sb-meta-hide')) mc.classList.remove('sb-meta-hide');
          if (!keep && !mc.classList.contains('sb-meta-hide')) mc.classList.add('sb-meta-hide');
        }
      }
      /* z509: core per-card time-reset is button.tmreset (already
         the reset glyph, data-act=resettimer) -> small icon,
         handler untouched */
      if (metaEl) metaEl.querySelectorAll('button').forEach(function (rb) {
        var rt = String(rb.textContent || '');
        var isReset = (rb.classList && rb.classList.contains('tmreset'))
          || rb.getAttribute('data-act') === 'resettimer'
          || /reset/i.test(rt);
        if (!isReset) return;
        if (!rb.getAttribute('aria-label'))
          rb.setAttribute('aria-label', rb.getAttribute('title') || rt.trim());
        if (rb.textContent !== '↺') rb.textContent = '↺';
        if (!rb.classList.contains('sb-timereset')) rb.classList.add('sb-timereset'); if (rb.classList.contains('sb-meta-hide')) rb.classList.remove('sb-meta-hide');
      });
      /* z509 meta option 2: Last Read extreme left, actual timestamp
         short. Core: span.lrs > span.lrt label + fmtStamp text
         "31 DEC 9.40 PM" (real S.lastRead ms) -> clock icon +
         "31 Dec, 9:40pm". Unparseable: keep core text, icon only. */
      if (metaEl) {
        var lrEl = metaEl.querySelector('.lrs');
        if (lrEl && !lrEl.__sbLrDone) {
          var lrTx = String(lrEl.textContent || '').replace(/\s+/g, ' ').trim();
          var lm = /(\d{1,2})\s+(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\s+(\d{1,2})\.(\d{2})\s*(AM|PM)/i.exec(lrTx);
          if (lm) {
            lrEl.textContent = '\u{1F550} ' + lm[1] + ' '
              + lm[2].charAt(0).toUpperCase() + lm[2].slice(1).toLowerCase()
              + ', ' + lm[3] + ':' + lm[4] + lm[5].toLowerCase();
          } else {
            lrEl.textContent = lrTx.replace(/^Last Read\s*[:\-]?\s*/i, '\u{1F550} ');
          }
          lrEl.__sbLrDone = 1;
        }
        if (lrEl) { if (!lrEl.classList.contains('sb-lastread')) lrEl.classList.add('sb-lastread'); if (lrEl.classList.contains('sb-meta-hide')) lrEl.classList.remove('sb-meta-hide'); }
      }
      /* z509 meta option 2: seconds + signed diff vs average,
         red above, green below, neutral equal. S.time data only. */
      if (metaEl && sbTimes && sbAvg > 0) {
        var tmEl = metaEl.querySelector('.tm');
        var idBtn = card.querySelector('button[data-id]');
        var cid = idBtn && idBtn.getAttribute ? idBtn.getAttribute('data-id') : null;
        var tSpent = cid != null ? Math.round(+(sbTimes[cid] || 0)) : 0;
        if (tmEl && tSpent > 0) {
          var diff = Math.round(tSpent - sbAvg);
          var key = tSpent + '|' + diff;
          if (card.__sbTmKey !== key) {
            card.__sbTmKey = key;
            var dTx = '(' + (diff > 0 ? '+' : diff < 0 ? '\u2212' : '\u00B1')
              + sbBn(Math.abs(diff)) + 's)';
            var dSpan = tmEl.querySelector('.sb-tdiff');
            if (dSpan) { /* z518 update in place: no meta rebuild/shift */
              var dCls = 'sb-tdiff ' + (diff > 0 ? 'up' : diff < 0 ? 'down' : 'eq');
              if (dSpan.className !== dCls) dSpan.className = dCls;
              if (dSpan.textContent !== dTx) dSpan.textContent = dTx;
              var headTx2 = '\u23F1 ' + sbBn(tSpent) + 's ';
              if (tmEl.firstChild && tmEl.firstChild.nodeValue !== headTx2)
                tmEl.firstChild.nodeValue = headTx2;
            } else {
              tmEl.textContent = '\u23F1 ' + sbBn(tSpent) + 's ';
              dSpan = document.createElement('span');
              dSpan.className = 'sb-tdiff ' + (diff > 0 ? 'up' : diff < 0 ? 'down' : 'eq');
              dSpan.textContent = dTx;
              tmEl.appendChild(dSpan);
            }
          }
        }
      }
      /* z451: \u0995\u09ae/\u09ac\u09c7\u09b6\u09bf \u09b8\u09ae\u09df label inline on seconds meta line, no strip */
      if (metaEl && !(card.__sbLowDone > 2)) {
        var lowEl = null;
        card.querySelectorAll('*').forEach(function (el) {
          if (!el || el === metaEl) return;
          var tx = String(el.textContent || '').trim();
          if (tx.length > 40) return;
          if (!((tx.indexOf('\u0995\u09ae') >= 0 || tx.indexOf('\u09ac\u09c7\u09b6\u09bf') >= 0) && tx.indexOf('\u09b8\u09ae') >= 0)) return; /* য় may be decomposed */
          if (el.closest && (el.closest('.qt') || el.closest('.a') || el.closest('.bar') || el.closest('.sb-menu'))) return;
          if (!lowEl || (lowEl.contains && lowEl.contains(el))) lowEl = el;
        });
        if (lowEl && lowEl.parentElement !== metaEl) {
          var host = lowEl;
          while (host && host.parentElement && host.parentElement !== card && host.parentElement !== metaEl) host = host.parentElement;
          var moveEl = (host && host !== card && String(host.textContent || '').trim().length <= 40) ? host : lowEl;
          if(!moveEl.classList.contains('sb-lowtime-inline'))moveEl.classList.add('sb-lowtime-inline');
          metaEl.appendChild(moveEl);
        } else if (lowEl && !lowEl.classList.contains('sb-lowtime-inline')) lowEl.classList.add('sb-lowtime-inline');
        card.__sbLowDone = lowEl ? 99 : (card.__sbLowDone || 0) + 1; /* z512: scan max 3 paints, not every 700ms */
      }
      var menu = card.querySelector('.sb-menu');
      if (!menu) { menu = document.createElement('nav'); menu.className = 'sb-menu'; card.appendChild(menu); }
      var order = { revision: 1, event: 2, visualize: 3, doubt: 4 }, menuBtns = [], readBtn = null;
      card.querySelectorAll('button').forEach(function (b) {
        if (b.className && String(b.className).indexOf('sb-actions') >= 0) return;
        if (b.className && String(b.className).indexOf('sqs') >= 0) return;
        var k = sbBtnKind(b);
        if (k === 'read') readBtn = b;
        else if (order[k]) {
          menuBtns.push([order[k], b]);
          if (!b.__sb449close && b.addEventListener) {
            b.__sb449close = 1;
            b.addEventListener('click', function () { sbCloseMenus(null); });
          }
        }
      });
      menuBtns.sort(function (a, b) { return a[0] - b[0]; });
      /* z455: idempotent paint -- re-appending buttons on every repaint
         (e.g. after star tap) blinked whole screen. Move only if wrong. */
      var curMenu = [];
      if (menu.children) for (var mi = 0; mi < menu.children.length; mi++) curMenu.push(menu.children[mi]);
      var menuOk = curMenu.length === menuBtns.length && menuBtns.every(function (pair, i) { return curMenu[i] === pair[1]; });
      if (!menuOk) menuBtns.forEach(function (pair) { menu.appendChild(pair[1]); });
      if (readBtn) {
        if (readBtn.parentElement !== bar) bar.appendChild(readBtn);
        if (!readBtn.getAttribute('aria-label')) readBtn.setAttribute('aria-label', String(readBtn.textContent || '').trim());
        if (readBtn.textContent !== '\u2713 Read') readBtn.textContent = '\u2713 Read';
        if (readBtn.classList && !readBtn.classList.contains('sb-read')) readBtn.classList.add('sb-read');
        var _rp = readBtn.classList && readBtn.classList.contains('on') ? 'true' : 'false';
        if (readBtn.getAttribute('aria-pressed') !== _rp) readBtn.setAttribute('aria-pressed', _rp);
      }
      var actions = bar.querySelector('.sb-actions');
      if (!actions) {
        actions = document.createElement('button');
        actions.type = 'button'; actions.className = 'sb-actions'; actions.textContent = 'Actions';
        actions.addEventListener('click', function (ev) {
          if (ev && ev.stopPropagation) ev.stopPropagation();
          var open = menu.classList.contains('open');
          sbCloseMenus(null);
          if (!open) { menu.classList.add('open'); actions.textContent = 'Close'; }
          else {
            /* z459: Close closes EVERYTHING from Actions -- menu plus
               expanded revision reason chips (কেন রিভিশন? Deep
               Concept/Confusing...) opened via Actions. Nothing from
               Actions stays visible; label back to Actions. */
            actions.textContent = 'Actions';
            try {
              card.querySelectorAll('.rtags').forEach(function (el) {
                if(!el.classList.contains('sb-rtags-hidden'))el.classList.add('sb-rtags-hidden'); /* z519 design in css */
              });
              card.querySelectorAll('*').forEach(function (el) {
                if (!el || el === card) return;
                if (el.closest && (el.closest('.qt') || el.closest('.a') || el.closest('.bar')
                    || el.closest('.sb-menu') || el.closest('.qmeta') || el.closest('.sb-chname'))) return;
                var tx = String(el.textContent || '');
                if (tx.indexOf('\u0995\u09c7\u09a8 \u09b0\u09bf\u09ad\u09bf\u09b6\u09a8') < 0
                    && tx.indexOf('Deep Concept') < 0 && tx.indexOf('Confusing') < 0) return;
                var host = el;
                while (host && host.parentElement && host.parentElement !== card) host = host.parentElement;
                if (host && host !== card && !host.classList.contains('sb-rtags-hidden')) { host.classList.add('sb-rtags-hidden'); } /* z519 */
              });
            } catch (e) {}
          }
        });
      }
      if (actions.parentElement !== bar) bar.appendChild(actions);
      if (actions.classList && actions.classList.contains('sb-actions-off')===!!menuBtns.length) actions.classList.toggle('sb-actions-off', !menuBtns.length); /* z518 design in css */
      /* z511 footer: show/hide leftmost | Read middle | Actions right */
      var showBtn = card.querySelector('button[data-act="show"]');
      if (showBtn && bar.firstChild !== showBtn) bar.insertBefore(showBtn, bar.firstChild);
      if (readBtn && showBtn && readBtn.previousSibling !== showBtn)
        bar.insertBefore(readBtn, showBtn.nextSibling);
      if (actions && readBtn && actions.previousSibling !== readBtn) bar.insertBefore(actions, readBtn.nextSibling);
      /* z456: exam names may be MULTIPLE .exm elements (one per exam);
         z455 took only first, rest rendered as full-width teal bars.
         Collect all, one small italic line, hide the rest. */
      var qtEl = card.querySelector('.qt');
      var exmEls = card.querySelectorAll('.exm');
      var sbEx = card.querySelector('.sb-exams');
      if (qtEl && (exmEls.length || sbEx)) {
        var names = [];
        if (sbEx && sbEx.textContent) String(sbEx.textContent).replace(/[\[\]]/g, '').split('\u0964').forEach(function (x) { x = x.trim(); if (x && names.indexOf(x) < 0) names.push(x); });
        exmEls.forEach(function (el) {
          var parts = [];
          if (el.children && el.children.length) { for (var ei = 0; ei < el.children.length; ei++) { var et = String(el.children[ei].textContent || '').trim(); if (et) parts.push(et); } }
          if (!parts.length) parts = String(el.textContent || '').split(/[\n\u0964|;]+/).map(function (x) { return x.trim(); }).filter(Boolean);
          parts.forEach(function (x) { if (names.indexOf(x) < 0) names.push(x); });
        });
        if (names.length) {
          var host = sbEx || exmEls[0];
          exmEls.forEach(function (el) { if (el !== host) { if (el.className !== 'sb-exams-hidden') el.className = 'sb-exams-hidden'; } });
          if (host.className !== 'sb-exams') host.className = 'sb-exams';
          /* z509: exam names inline right after question, very small
             italic, wraps naturally (MCQ z508 same) */
          var joined = ' [' + names.join(' \u0964 ') + ']';
          if (host.textContent !== joined) host.textContent = joined;
          /* order after question: difficulty, Event, exam bracket */
          if (qtEl.lastElementChild !== host) {
            var dEl2 = qtEl.querySelector('.sb-diff'), eEl2 = qtEl.querySelector('.sb-evtag');
            if (dEl2) qtEl.appendChild(dEl2);
            if (eEl2) qtEl.appendChild(eEl2);
            qtEl.appendChild(host);
          }
        }
      }
      /* z455: standard share icon (three connected dots) via CSS */
      var shBtn = bar.querySelector('button[data-act="share"]');
      if (shBtn && shBtn.classList && !shBtn.classList.contains('sb-shareicon')) shBtn.classList.add('sb-shareicon');
      /* z450: event name on card body when marked (button now in menu) */
      var evBtn = null;
      menuBtns.forEach(function (p) { if (p[0] === 2) evBtn = p[1]; });
      var evName = '', evMarked = false;
      if (evBtn) {
        var raw = String((evBtn.getAttribute && evBtn.getAttribute('data-event')) || evBtn.textContent || '').trim(); /* z451: never title (title always has Live event line) */
        evName = raw.replace(/[\u{1F4C5}\u{1F4C6}\u2713]/gu, '').replace(/^event\b[:\s-]*/i, '').trim();
        if (/^(event|\u0987\u09ad\u09c7\u09a8\u09cd\u099f)$/i.test(evName)) evName = '';
        evMarked = !!(evBtn.classList && evBtn.classList.contains('on')) || (evBtn.getAttribute && evBtn.getAttribute('aria-pressed') === 'true'); /* z451: selected/marked only */
      }
      /* z509: Event marked -> header line2 beside difficulty,
         no event line elsewhere (space saved, MCQ z508 same) */
      var evEl = card.querySelector('.sb-evname');
      if (evEl && evEl.parentElement) evEl.parentElement.removeChild(evEl);
      var evTagEl = card.querySelector('.qt .sb-evtag');
      if (evTagEl) {
        var evTx = evMarked ? ' \u{1F4C5} ' + (evName || 'Event') : '';
        if (evTagEl.textContent !== evTx) evTagEl.textContent = evTx;
      }
      card.__sbPaintSig = sbCardSig(card, 'avg' + Math.round(sbAvg * 10));
    });
  }
  /* z506 MCQ Design 3 (SUBRATA option A small wiring, 2027-01-01):
     loader ONLY tags 3 hooks design.css cannot: (1) chapter name +
     difficulty badge into card header, (2) ✓ Read + Actions footer/menu
     (existing Event/Visualize nodes moved in, handlers untouched;
     Show/Hide stays in footer centre), (3) long-option card tag.
     All design in css/design.css. Idempotent paint: no node moves when
     already in place, so no blink/repaint loop. */
  var sbMcqRead = null;
  function sbMcqReadSet() {
    if (sbMcqRead) return sbMcqRead;
    sbMcqRead = {};
    try {
      var raw = window.localStorage && window.localStorage.getItem('sbMcqReadV1');
      if (raw) sbMcqRead = JSON.parse(raw) || {};
    } catch (e) {}
    return sbMcqRead;
  }
  function sbMcqReadSave() {
    try {
      if (window.localStorage)
        window.localStorage.setItem('sbMcqReadV1', JSON.stringify(sbMcqReadSet()));
    } catch (e) {}
  }
  function sbCloseMcqMenus(except) {
    try {
      document.querySelectorAll('#mcqList .mcq-card .sb-mmenu.open').forEach(function (m) {
        if (m === except) return;
        m.classList.remove('open');
        var card = m.parentElement, a = card && card.querySelector('.sb-mactions');
        if (a) a.textContent = 'Actions';
      });
    } catch (e) {}
  }
  function paintMcqCards() {
    if (typeof document === 'undefined' || !document.querySelectorAll) return;
    var list = document.getElementById('mcqList');
    if (!list || list.hidden) return;
    var cards;
    try { cards = list.querySelectorAll('.mcq-card'); } catch (e) { return; }
    if (!cards || !cards.length) return;
    if (!document.__sb506doc && document.addEventListener) {
      document.__sb506doc = 1;
      document.addEventListener('click', function (ev) {
        var t = ev && ev.target;
        if (t && t.closest && (t.closest('.sb-mmenu') || t.closest('.sb-mactions'))) return;
        sbCloseMcqMenus(null);
      });
    }
    var arr = gvar('MCQ_DB') || [], byId = {};
    for (var i = 0; i < arr.length; i++) if (arr[i]) byId[String(arr[i].id)] = arr[i];
    var titles = {};
    if (countsStore && countsStore.byKind && countsStore.byKind.mcq)
      countsStore.byKind.mcq.forEach(function (c) { if (c.title) titles[c.ch] = c.title; });
    var diffNames = ['সহজ', 'মাঝারি', 'কঠিন'];
    cards.forEach(function (card) {
      if (!card.querySelector || !card.appendChild) return;
      var sig518m = sbCardSig(card, 'mcq');
      if (sig518m && card.__sbPaintSig === sig518m) return; /* z518 unchanged */
      var mid = card.getAttribute ? card.getAttribute('data-mid') : null;
      var it = mid != null ? byId[String(mid)] : null;
      var meta = card.querySelector('.mcq-meta');
      var metaTx = meta ? String(meta.textContent || '') : '';
      var chNo = it && it.ch ? it.ch : 0;
      if (!chNo) {
        var cm = /অধ্যায়\s*(\d+)/.exec(metaTx);
        if (cm) chNo = Number(cm[1]);
      }
      /* (1) header two lines (final, preview widget-07835ae5cb07):
         line1 "C2. <chapter name>" bigger bold, truncates if long;
         line2 small "Q5 · মাঝারি" (+ " · 📅 <Event>" when marked,
         filled below once Event state known). Q number = existing
         card QUESTION number, accurate under filter/paging. */
      var name = (it && it.chapter) || (chNo && titles[chNo]) || '';
      var qnEl = card.querySelector('.mcq-qn');
      var qnTx = qnEl ? String(qnEl.textContent || '') : '';
      var qm = /(\d+|[০-৯]+)/.exec(qnTx);
      var qNo = qm ? qm[1].replace(/[০-৯]/g, function (d) { return '০১২৩৪৫৬৭৮৯'.indexOf(d); }) : '';
      var headTx = (chNo ? 'C' + chNo + '. ' : '') + name;
      var dv = it && Number.isInteger(it.d) ? it.d : -1;
      if (dv < 0) {
        if (metaTx.indexOf('সহজ') >= 0) dv = 0;
        else if (metaTx.indexOf('কঠিন') >= 0) dv = 2;
        else dv = 1;
      }
      /* z511: header chapter only; Q left of question same size,
         difficulty small after question, Event + exam bracket after */
      var head = card.querySelector('.sb-mhead');
      if (!head || head.querySelector('.sb-msub')) {
        if (head && head.parentElement) head.parentElement.removeChild(head);
        head = document.createElement('div');
        head.className = 'sb-mhead';
        var hn = document.createElement('span'); hn.className = 'sb-mchname';
        head.appendChild(hn);
        card.insertBefore(head, card.firstChild);
      }
      var hnEl = head.querySelector('.sb-mchname');
      if (hnEl && hnEl.textContent !== headTx) hnEl.textContent = headTx;
      var qEl0 = card.querySelector('.mcq-q');
      if (qEl0) {
        var mqno = qEl0.querySelector('.sb-qno');
        if (!mqno) { mqno = document.createElement('span'); mqno.className = 'sb-qno'; qEl0.insertBefore(mqno, qEl0.firstChild); }
        var mqnoTx = qNo ? 'Q' + qNo + '. ' : '';
        if (mqno.textContent !== mqnoTx) mqno.textContent = mqnoTx;
        var mdiff = qEl0.querySelector('.sb-diff');
        if (!mdiff) { mdiff = document.createElement('span'); qEl0.appendChild(mdiff); }
        if (mdiff.className !== 'sb-diff d' + dv) mdiff.className = 'sb-diff d' + dv;
        var mdiffTx = ' ' + diffNames[dv];
        if (mdiff.textContent !== mdiffTx) mdiff.textContent = mdiffTx;
        var mev = qEl0.querySelector('.sb-evtag');
        if (!mev) { mev = document.createElement('span'); mev.className = 'sb-evtag'; qEl0.appendChild(mev); }
      }
      /* exam names: small italic line under header, '।' separated */
      var exmEls = card.querySelectorAll('.exm');
      var names = [];
      exmEls.forEach(function (el) {
        if (el.classList && el.classList.contains('sb-mexams')) return;
        String(el.textContent || '').split(/[\n।|;]+/).forEach(function (x) {
          x = x.trim(); if (x && names.indexOf(x) < 0) names.push(x);
        });
      });
      if (!names.length && it && Array.isArray(it.exams))
        it.exams.forEach(function (x) { x = String(x || '').trim(); if (x && names.indexOf(x) < 0) names.push(x); });
      /* z508: exam names inline at end of question text, small italic,
         '।' separated, wraps if no room; saves its own line */
      var exEl = card.querySelector('.sb-mexams');
      var qEl = card.querySelector('.mcq-q');
      if (names.length && qEl) {
        if (!exEl) {
          exEl = document.createElement('span');
          exEl.className = 'sb-mexams';
        }
        var joined = ' [' + names.join(' । ') + ']';
        if (exEl.textContent !== joined) exEl.textContent = joined;
        if (qEl.lastElementChild !== exEl) {
          var md2 = qEl.querySelector('.sb-diff'), me2 = qEl.querySelector('.sb-evtag');
          if (md2) qEl.appendChild(md2);
          if (me2) qEl.appendChild(me2);
          qEl.appendChild(exEl);
        }
        exmEls.forEach(function (el) {
          if (el !== exEl && !(el.classList && el.classList.contains('sb-exams-hidden'))) {
            el.classList.add('sb-exams-hidden');
          }
        });
      } else if (exEl && exEl.parentElement) {
        exEl.parentElement.removeChild(exEl);
      }
      /* (3) long-option tag: option that would wrap awkwardly or break
         a word in a half-width cell -> one column (z507: threshold was
         30, UTF-8 options 16-24 chars stayed 2x2 and broke mid-word) */
      var longOpt = false;
      card.querySelectorAll('.mcq-opt').forEach(function (o) {
        var tEl = o.querySelector ? o.querySelector('.t') : null;
        var tx = String((tEl || o).textContent || '').trim();
        var words = tx.split(/\s+/).filter(Boolean);
        var longest = words.reduce(function (m, w) { return Math.max(m, w.length); }, 0);
        if (tx.length > 14 || longest > 9 || words.length >= 3) longOpt = true;
      });
      if (card.classList) {
        if (longOpt && !card.classList.contains('sb-mlong')) card.classList.add('sb-mlong');
        if (!longOpt && card.classList.contains('sb-mlong')) card.classList.remove('sb-mlong');
      }
      /* (2) footer ✓ Read + Show/Hide + Actions, menu below in card */
      var bar = card.querySelector('.mcq-actions');
      if (!bar) return;
      var menu = card.querySelector('.sb-mmenu');
      if (!menu) {
        menu = document.createElement('nav');
        menu.className = 'sb-mmenu';
        card.appendChild(menu);
      } else if (menu.parentElement !== card) card.appendChild(menu);
      var readBtn = bar.querySelector('.sb-mread');
      if (!readBtn) {
        readBtn = document.createElement('button');
        readBtn.type = 'button'; readBtn.className = 'sb-mread';
        readBtn.textContent = '✓ Read';
        if (mid != null) readBtn.setAttribute('data-id', mid);
        readBtn.addEventListener('click', function () {
          var set = sbMcqReadSet(), k = String(mid);
          /* z516: toggle from EFFECTIVE state; explicit 0 = unmarked
             even when answered (answered only defaults Read on) */
          var on = !readBtn.classList.contains('on');
          set[k] = on ? 1 : 0;
          sbMcqReadSave();
          readBtn.classList.toggle('on', on);
          readBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        bar.insertBefore(readBtn, bar.firstChild);
      }
      var answered = !!card.querySelector('.mcq-opt.correct,.mcq-opt.wrong');
      var _rs = mid != null ? sbMcqReadSet() : {}, _rk = String(mid);
      var readOn = Object.prototype.hasOwnProperty.call(_rs, _rk) ? _rs[_rk] === 1 : answered;
      if (readBtn.classList.contains('on') !== readOn) readBtn.classList.toggle('on', readOn);
      var wantPressed = readOn ? 'true' : 'false';
      if (readBtn.getAttribute('aria-pressed') !== wantPressed)
        readBtn.setAttribute('aria-pressed', wantPressed);
      /* menu items in preview order; existing nodes moved, not cloned */
      function menuBtn(act, label) {
        var b = menu.querySelector('button[data-act="' + act + '"]');
        if (b) return b;
        b = document.createElement('button');
        b.type = 'button'; b.setAttribute('data-act', act);
        if (mid != null) b.setAttribute('data-id', mid);
        b.textContent = label;
        return b;
      }
      var revBtn = menuBtn('revision', '🔁 Revision');
      var evBtn = card.querySelector('button[data-act="evmark"]') ||
        menuBtn('evmark', '📅 Event');
      var vizBtn = null;
      card.querySelectorAll('button').forEach(function (b) {
        if (vizBtn || b === revBtn || b === evBtn) return;
        if (sbBtnKind(b) === 'visualize') vizBtn = b;
      });
      var doubtBtn = menuBtn('doubt', '❓ Doubt');
      /* z507: no duplicate Close row in menu; footer Actions->Close closes */
      var wantMenu = [revBtn, evBtn];
      if (vizBtn) wantMenu.push(vizBtn);
      wantMenu.push(doubtBtn);
      wantMenu.forEach(function (b) {
        if (!b.__sb506close && b.addEventListener) {
          b.__sb506close = 1;
          b.addEventListener('click', function () { sbCloseMcqMenus(null); });
        }
      });
      var curMenu = [];
      if (menu.children) for (var mi = 0; mi < menu.children.length; mi++) curMenu.push(menu.children[mi]);
      var menuOk = curMenu.length === wantMenu.length &&
        wantMenu.every(function (b, ix) { return curMenu[ix] === b; });
      if (!menuOk) {
        curMenu.forEach(function (b) {
          if (wantMenu.indexOf(b) < 0 && b.parentElement === menu) menu.removeChild(b);
        });
        wantMenu.forEach(function (b) { menu.appendChild(b); });
      }
      var actions = bar.querySelector('.sb-mactions');
      if (!actions) {
        actions = document.createElement('button');
        actions.type = 'button'; actions.className = 'sb-mactions';
        actions.textContent = 'Actions';
        actions.addEventListener('click', function (ev) {
          if (ev && ev.stopPropagation) ev.stopPropagation();
          var open = menu.classList.contains('open');
          sbCloseMcqMenus(null);
          if (!open) { menu.classList.add('open'); actions.textContent = 'Close'; }
        });
        bar.appendChild(actions);
      } else if (actions.parentElement !== bar) bar.appendChild(actions);
      var wantLabel = menu.classList.contains('open') ? 'Close' : 'Actions';
      if (actions.textContent !== wantLabel) actions.textContent = wantLabel;
      /* final: Event marked -> beside difficulty in header line2
         "Q5 · মাঝারি · 📅 <name>"; NO line under footer (space saved).
         Nothing extra when unmarked. */
      var evRaw = String((evBtn.getAttribute && evBtn.getAttribute('data-event')) ||
        evBtn.textContent || '').trim();
      var evName = evRaw.replace(/[📅📆✓]/gu, '').replace(/^event\b[:\s-]*/i, '').trim();
      if (/^(event|ইভেন্ট)$/i.test(evName)) evName = '';
      var evMarked = !!(evBtn.classList && evBtn.classList.contains('on')) ||
        (evBtn.getAttribute && evBtn.getAttribute('aria-pressed') === 'true');
      var staleEv = card.querySelector('.sb-mevname');
      if (staleEv && staleEv.parentElement) staleEv.parentElement.removeChild(staleEv);
      var mevEl = card.querySelector('.mcq-q .sb-evtag');
      if (mevEl) {
        var mevTx = evMarked ? ' 📅 ' + (evName || 'Event') : '';
        if (mevEl.textContent !== mevTx) mevEl.textContent = mevTx;
      }
      card.__sbPaintSig = sbCardSig(card, 'mcq');
    });
  }
  /* z430 paint only from store, only on store/mode change; a
     MutationObserver on each count button instantly restores the gate
     value if app render/syncSub overwrites it. No 700ms repaint fight. */
  function countWants() {
    if (!countsStore || typeof document === 'undefined') return null;
    var web = document.getElementById('subWebsite');
    var w = countsStore.totals.written, m = countsStore.totals.mcq, wants = {};
    if (web && !web.hidden) { /* MCQ mode */
      if (m.previous_year) wants.subPy = 'Previous Year \u00b7 ' + m.previous_year;
      if (m.custom_made) wants.subCm = 'Custom Made \u00b7 ' + m.custom_made;
      if (m.website) wants.subWebsite = 'Website \u00b7 ' + m.website;
    } else if (web) { /* Written mode */
      /* z474 Previous Year part = Chapter Wise + Exam Wise fetchable */
      if (w.previous_year) wants.subPy = 'Previous Year \u00b7 ' + (w.previous_year + (w.exam_wise || 0));
      if (w.custom_made) wants.subCm = 'Custom Made \u00b7 ' + w.custom_made;
      var st = document.getElementById('secTabs');
      if (!st || !st.hidden) {
        if (w.exam_wise) wants.secEx = 'Exam Wise \u00b7 ' + w.exam_wise;
        if (wPart() === 'py' && w.previous_year)
          wants.secCh = 'Chapter Wise \u00b7 ' + w.previous_year;
      }
    }
    return wants;
  }
  function applyCounts() {
    var wants = countWants();
    if (!wants) return;
    Object.keys(wants).forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      setText(el, wants[id]);
      if (typeof MutationObserver !== 'undefined' && !el.__sbCountObs) {
        el.__sbCountObs = 1;
        try {
          new MutationObserver(function () {
            if (sbFrozen()) return; /* z469 */
            var w2 = countWants();
            if (w2 && w2[id]) setText(el, w2[id]);
          }).observe(el, { childList: true, characterData: true, subtree: true });
        } catch (e) {}
      }
    });
    var web = document.getElementById('subWebsite');
    countsModeSig = (web && !web.hidden ? 'mcq' : 'written') + '|' + wPart();
  }
  /* z420 pagination: chapter select streams pages beyond first 40,
     merging each page as it arrives; on cap error page size shrinks
     (40->10->5) to fit the 180 window, then stops silently keeping
     offset so next select resumes. No cap change, no fallback. */
  var chapterState = {};
  async function chapterPage(cfg, type, ch, st, base) {
    var sizes = [base, 20, 10, 5].filter(function (v, i, a) { return v <= base && a.indexOf(v) === i; });
    var lastErr = null;
    for (var i = 0; i < sizes.length; i++) {
      try {
        var qs = await gatePage(cfg, type, ch, st.off, sizes[i]);
        return { qs: qs, size: sizes[i] };
      } catch (e) { lastErr = e; if (!e || !e.cap) throw e; }
    }
    throw lastErr;
  }
  function loadedPrefix(cfg, type, ch, arrName) {
    /* contiguous pos 1..n already in the app array for this view;
       search-merged stray items do not count as a loaded page */
    var arr = gvar(arrName); if (!Array.isArray(arr) || ch == null) return 0;
    var src = SRC[type] || type, seen = {};
    arr.forEach(function (x) {
      if (!x || Number(x.ch) !== Number(ch)) return;
      if (cfg.kind === 'mcq' && x.src !== src) return;
      if (cfg.kind === 'written' && type === 'exam_wise' && x.sec !== 'ex') return;
      if (cfg.kind === 'written' && type !== 'exam_wise' && x.sec === 'ex') return;
      if (cfg.kind === 'written' && x.src !== src) return;
      var pos = Number(x.pos || x.n); if (pos > 0) seen[pos] = 1;
    });
    var n = 0; while (seen[n + 1]) n++;
    return n;
  }
  function viewTotal(cfg, type, ch) {
    if (!countsStore || ch == null) return 0;
    return countsStore.cells[cfg.kind + '|' + type + '|' + ch] || 0;
  }
  async function streamChapter(cfg, type, ch, key, base, arrName, renderName, forceNext) {
    var st = chapterState[key] || (chapterState[key] = { off: 0, done: false, busy: false });
    if (st.done || st.busy || blocked()) return 0;
    /* z433 chapter select with a full page already loaded (e.g. from
       the all-chapters stream) must not re-fetch/burn cap; offset
       jumps to the loaded prefix so 'more' continues correctly.
       A short prefix (cap-shrunk 10) still fetches the next page. */
    if (ch != null && st.off === 0) {
      var pre = loadedPrefix(cfg, type, ch, arrName);
      var tot0 = viewTotal(cfg, type, ch);
      if (tot0 && pre >= tot0) { st.off = pre; st.done = true; return 0; }
      if (pre >= base) { st.off = pre; if (!forceNext) return 0; }
      else if (pre > 0) st.off = pre;
    }
    st.busy = true; st.lastTry = Date.now(); var got = 0;
    try {
      /* z423 ONE 40 page per select/click (user 40 system). Reselect
         continues at offset. 8-round streaming burned the cap and
         left the next chapter empty. */
      var pg = await chapterPage(cfg, type, ch, st, base);
      if (!pg.qs.length) { st.done = true; return 0; }
      st.off += pg.qs.length; got = pg.qs.length;
      mergeInto(arrName, pg.qs.map(toItem), renderName);
      var tot = viewTotal(cfg, type, ch);
      if (pg.qs.length < pg.size || (tot && st.off >= tot)) st.done = true;
    } catch (e) { /* cap window full: keep offset, resume next select */ }
    finally { st.busy = false; }
    return got;
  }
  function isOn(el) { return !!(el && ((el.className && /(^|\s)on(\s|$)/.test(el.className)) || el.getAttribute && el.getAttribute('aria-pressed') === 'true')); }
  function curWrittenType() {
    var ex = document.getElementById('secEx'), chb = document.getElementById('secCh');
    var sec = isOn(ex) ? 'ex' : isOn(chb) ? 'ch' : wSec();
    return wPart() === 'cm' ? 'custom_made' : (sec === 'ex' ? 'exam_wise' : 'previous_year');
  }
  function streamView(kind, type, selVal, forceNext) {
    var ch = Number(selVal) ? Number(selVal) : 'all';
    var cfg = kind === 'mcq' ? FILES['mcqs.json']
      : FILES[type === 'custom_made' ? 'questions-cm.json' : 'questions-py.json'];
    return streamChapter(cfg, type, ch === 'all' ? null : ch,
      streamKey(kind, type, ch), 40, kind === 'mcq' ? 'MCQ_DB' : 'DB',
      kind === 'mcq' ? 'renderMcq' : 'render', forceNext);
  }
  /* z435 cap-shrunk page completion: a chapter page cut to 20/10/5 by
     the 180 window (proven live: Previous Data Structures ch4 total
     267, 160 already delivered in prior 10min, exactly 20 fit) must
     complete to 40 with only the remainder, not fetch another 40 and
     burn the window again. Failed cap attempts record no deliveries
     (gate RPC checks before insert), so retrying is cap-free. */
  function recoverPage(kind, type, selVal) {
    var ch = Number(selVal) ? Number(selVal) : null;
    if (!ch) return Promise.resolve(0);
    var cfg = kind === 'mcq' ? FILES['mcqs.json']
      : FILES[type === 'custom_made' ? 'questions-cm.json' : 'questions-py.json'];
    var arrName = kind === 'mcq' ? 'MCQ_DB' : 'DB';
    var have = loadedPrefix(cfg, type, ch, arrName);
    var tot = viewTotal(cfg, type, ch);
    var want = Math.min(40, tot || 40);
    if (have >= want) return Promise.resolve(0);
    return streamChapter(cfg, type, ch, streamKey(kind, type, ch),
      want - have, arrName, kind === 'mcq' ? 'renderMcq' : 'render', true);
  }
  function pageIncomplete(kind, type, selVal) {
    var ch = Number(selVal) ? Number(selVal) : null;
    if (!ch) return false;
    var cfg = kind === 'mcq' ? FILES['mcqs.json']
      : FILES[type === 'custom_made' ? 'questions-cm.json' : 'questions-py.json'];
    var have = loadedPrefix(cfg, type, ch, kind === 'mcq' ? 'MCQ_DB' : 'DB');
    var tot = viewTotal(cfg, type, ch);
    return have > 0 && have < Math.min(40, tot || 40);
  }
  function viewStreamDone(kind, type, selVal) {
    var ch = Number(selVal) ? Number(selVal) : 'all';
    var st = chapterState[streamKey(kind, type, ch)];
    return !!(st && st.done);
  }
  /* z440: filter/section tab click on an already-loaded view must
     not fetch or re-render (screen blink + cap burn). Same rule the
     MCQ part buttons already had (z433), now Written section/part. */
  function viewLoaded(kind, type, selVal) {
    var cfg = kind === 'mcq' ? FILES['mcqs.json']
      : FILES[type === 'custom_made' ? 'questions-cm.json' : 'questions-py.json'];
    var ch = Number(selVal) ? Number(selVal) : null;
    if (ch) {
      var have = loadedPrefix(cfg, type, ch, kind === 'mcq' ? 'MCQ_DB' : 'DB');
      var tot = viewTotal(cfg, type, ch);
      return have >= Math.min(40, tot || 40);
    }
    var st = chapterState[streamKey(kind, type, 'all')];
    if (st && (st.off > 0 || st.done)) return true;
    var arr = gvar(kind === 'mcq' ? 'MCQ_DB' : 'DB') || [];
    return arr.some(function (x) {
      if (!x) return false;
      if (kind === 'written' && type === 'exam_wise') return x.sec === 'ex';
      if (kind === 'written' && x.sec === 'ex') return false;
      return x.src === (SRC[type] || type);
    });
  }
  function streamCurrent() {
    if (blocked()) return Promise.resolve(0);
    var web = document.getElementById('subWebsite');
    if (web && !web.hidden) {
      var mSel2 = document.getElementById('mcqCh');
      if (pageIncomplete('mcq', mPart(), mSel2 && mSel2.value))
        return recoverPage('mcq', mPart(), mSel2 && mSel2.value);
      return streamView('mcq', mPart(), mSel2 && mSel2.value, true);
    }
    var chSel2 = document.getElementById('ch');
    if (pageIncomplete('written', curWrittenType(), chSel2 && chSel2.value))
      return recoverPage('written', curWrittenType(), chSel2 && chSel2.value);
    return streamView('written', curWrittenType(), chSel2 && chSel2.value, true);
  }
  var navDone = false;
  function chapterList(kind, type) {
    if (!countsStore) return [];
    return type ? (countsStore.byKindType[kind + '|' + type] || [])
                : (countsStore.byKind[kind] || []);
  }
  function viewType(kind) {
    return kind === 'mcq' ? mPart() : curWrittenType();
  }
  /* z467: chapter select blank in reset state. All-chapters option
     value is '' but core reset/lab clear wrote '0', matching no option,
     so select showed blank while level/status showed their all-label.
     Normalize: option0 label + value must exist else back to ''. */
  function sbChapterNorm(sel) {
    if (!sel || !sel.options || !sel.options.length) return;
    if (!String(sel.options[0].textContent || '').trim())
      sel.options[0].textContent = '\u09b8\u09ac \u0985\u09a7\u09cd\u09af\u09be\u09af\u09bc';
    var v = String(sel.value == null ? '' : sel.value), found = false;
    for (var i = 0; i < sel.options.length; i++)
      if (String(sel.options[i].value) === v) { found = true; break; }
    if (!found) sel.value = String(sel.options[0].value);
  }
  function fillChapters(sel, kind, explicitType) {
    sbChapterNorm(sel);
    var chs = chapterList(kind, explicitType || viewType(kind));
    if (!chs.length || sel.__sbFilling) return;
    /* z428 blink: compare value+count only (title format fight with app
       rebuild refilled every poll), never refill while user has the
       select focused/open, and remember last sig. */
    var sig = chs.map(function (c) { return c.ch + ':' + c.count; }).join(',');
    /* z434: no __sbSig early-return. App re-render rebuilds this select
       with summed/stale counts at the same length after our fill; the
       remembered sig matched the desired sig and refill was skipped
       forever (373 stayed on screen). Actual DOM counts decide. */
    var curSig = '';
    for (var i = 1; i < sel.options.length; i++)
      curSig += (i > 1 ? ',' : '') + sel.options[i].value + ':' +
        ((/\((\d+)\)\s*$/.exec(sel.options[i].textContent || '') || [])[1] || '');
    if (curSig === sig) { sel.__sbSig = sig; return; }
    /* z433 no focus skip: wrong (summed) counts stayed while the user
       had the dropdown open; sig guard above already stops blink */
    sel.__sbFilling = 1;
    try {
      var cur = sel.value;
      /* z440 blink: same chapter values -> correct option text in
         place; removing/rebuilding every option on filter open is
         the visible flicker. Rebuild only when values differ. */
      var sameVals = sel.options.length === chs.length + 1 &&
        chs.every(function (c, i) { return String(sel.options[i + 1].value) === String(c.ch); });
      if (sameVals) {
        chs.forEach(function (c, i) {
          var t = c.ch + '. ' +
            String(c.title).replace(/^অধ্যায়\s*\d+\s*—\s*/, '') + ' (' + c.count + ')';
          if (sel.options[i + 1].textContent !== t) sel.options[i + 1].textContent = t;
        });
        sel.__sbSig = sig;
        sbChapterNorm(sel);
        return;
      }
      while (sel.options.length > 1) sel.remove(1);
      chs.forEach(function (c) {
        var o = document.createElement('option'); o.value = String(c.ch);
        o.textContent = c.ch + '. ' +
          String(c.title).replace(/^অধ্যায়\s*\d+\s*—\s*/, '') + ' (' + c.count + ')';
        sel.appendChild(o);
      });
      sel.value = chs.some(function (c) { return String(c.ch) === String(cur); }) ? cur : '';
      sel.__sbSig = sig;
    } finally { sel.__sbFilling = 0; }
  }
  function watchSelect(sel, kind, onChange) {
    if (!sel || sel.__sbNav) return;
    sel.__sbNav = 1;
    sel.addEventListener('change', onChange);
    sel.addEventListener('focus', function () {
      if (sbFrozen()) return; /* z469: no refill while picker/sheet open */
      counts().then(function () { if (!sbFrozen()) fillChapters(sel, kind); }).catch(function () {});
    });
    if (typeof MutationObserver !== 'undefined') {
      try {
        new MutationObserver(function () {
          if (sel.__sbFilling || sbFrozen()) return;
          counts().then(function () { if (!sbFrozen()) fillChapters(sel, kind); }).catch(function () {});
        }).observe(sel, { childList: true });
      } catch (e) {}
    }
  }
  function installChapterNav() {
    if (navDone || typeof document === 'undefined') return;
    navDone = true;
    /* z441 filter reset: clear chapter selection to default/all.
       Capture click, act after app handler; only a control whose
       label/id says filter+reset (bn/en), never password reset. */
    document.addEventListener('click', function (ev) {
      var el = ev && ev.target, hops = 0;
      while (el && hops++ < 4) {
        var hint = String(el.id || '') + ' ' + String(el.className || '') +
          ' ' + String(el.textContent || '').slice(0, 60);
        if (/পাসওয়ার্ড|password/i.test(hint)) return;
        if (el.id === 'rf' || (/(filter|ফিল্টার)/i.test(hint) && /(reset|রিসেট|clear|মুছ)/i.test(hint))) {
          setTimeout(function () {
            ['ch', 'mcqCh'].forEach(function (id) {
              var sel = document.getElementById(id);
              if (sel) {
                sbChapterNorm(sel);
                if (sel.value) sel.value = '';
                try { sel.dispatchEvent(new Event('change')); } catch (e) {}
              }
            });
          }, 50);
          return;
        }
        el = el.parentElement;
      }
    }, true);
    /* z429: app re-render rewrites headings global; renumber on DOM
       change too (childList only, own text writes do not retrigger) */
    /* z458 star/revision blink: core tap handler re-renders the list
       (raw cards), browser painted them, THEN the old 60ms timer
       repainted chapter name/menu/exams -- that gap was the blink.
       MutationObserver callbacks run as microtasks BEFORE the next
       paint, so paint synchronously there: raw state never reaches
       screen. Scroll position captured on star/revision tap and
       restored after paint, so no scroll jump either. */
    var sbScrollGuard = null;
    document.addEventListener('click', function (ev) {
      var t = ev && ev.target;
      var btn = t && t.closest ? t.closest('button') : null;
      if (!btn) return;
      var isStar = btn.classList && btn.classList.contains('sqs');
      if (isStar || sbBtnKind(btn) === 'revision')
        sbScrollGuard = { y: (typeof window !== 'undefined' && window.scrollY) || 0, at: Date.now() };
    }, true);
    function sbPaintNow() {
      renumberHeadings(); paintChapterNames(); paintActionsMenu(); paintMcqCards();
      if (sbScrollGuard && Date.now() - sbScrollGuard.at < 1500
          && typeof window !== 'undefined' && window.scrollTo
          && Math.abs((window.scrollY || 0) - sbScrollGuard.y) > 2)
        window.scrollTo(0, sbScrollGuard.y);
    }
    if (typeof MutationObserver !== 'undefined' && document.body) {
      var sbPainting = false;
      try {
        new MutationObserver(function (recs) {
          if (sbPainting || sbFrozen()) return; /* z469 */
          var need=false;
          for (var i=0;i<(recs||[]).length;i++){ var t=recs[i].target;
            if(t && t.closest && (t.closest('#list')||t.closest('#mcqList'))){need=true;break;}
            var an=recs[i].addedNodes||[]; for(var j=0;j<an.length;j++){var a=an[j];
              if(a && (a.id==='list'||a.id==='mcqList'||(a.querySelector&&a.querySelector('.q,.mcq-card')))){need=true;break;}}
            if(need)break; }
          if(!need && recs && recs.length) return;
          sbPainting = true;
          try { sbPaintNow(); } finally { sbPainting = false; }
        }).observe(document.body, { childList: true, subtree: true });
      } catch (e) {}
    }
    /* z427: no scroll auto-stream. It fetched 40 every 900ms near the
       bottom while merely reading, burning the 180 cap so the next
       chapter select came back empty. Explicit more button only. */
    setInterval(async function () {
      var chSel = document.getElementById('ch'), mSel = document.getElementById('mcqCh');
      watchSelect(chSel, 'written', async function () {
        if (blocked()) return;
        await streamView('written', curWrittenType(), chSel.value);
      });
      watchSelect(mSel, 'mcq', async function () {
        if (blocked()) return;
        await streamView('mcq', mPart(), mSel.value);
      });
      if (sbFrozen()) return; /* z469: no background repaint behind open sheet/picker */
      renumberHeadings(); paintChapterNames(); paintActionsMenu(); paintMcqCards(); /* z429: never gate numbering on counts */
      try { await counts(); } catch (e) { return; }
      var web0 = document.getElementById('subWebsite');
      var sig0 = (web0 && !web0.hidden ? 'mcq' : 'written') + '|' + wPart();
      if (sig0 !== countsModeSig) applyCounts(); /* mode switch only */
      renumberHeadings();
      var exBtn = document.getElementById('secEx'), chBtn = document.getElementById('secCh');
      if (exBtn && !exBtn.__sbExam && exBtn.addEventListener) {
        exBtn.__sbExam = 1;
        exBtn.addEventListener('click', async function () {
          if (wPart() === 'cm') return;
          if (!viewLoaded('written', 'exam_wise', chSel && chSel.value))
            streamView('written', 'exam_wise', chSel && chSel.value);
        });
      }
      if (chBtn && !chBtn.__sbSecCh && chBtn.addEventListener) {
        chBtn.__sbSecCh = 1;
        chBtn.addEventListener('click', async function () {
          var t0 = wPart() === 'cm' ? 'custom_made' : 'previous_year';
          if (!viewLoaded('written', t0, chSel && chSel.value))
            streamView('written', t0, chSel && chSel.value);
        });
      }
      /* z423 deferred MCQ: mode switch streams active MCQ part page */
      var swM = document.getElementById('swMcq');
      if (swM && !swM.__sbMode && swM.addEventListener) {
        swM.__sbMode = 1;
        swM.addEventListener('click', async function () {
          /* z433 mode switch alone must not burn a fresh 40 page;
             stream only an empty part / unloaded selected chapter */
          if (mSel) fillChapters(mSel, 'mcq');
          var selCh = mSel && Number(mSel.value) ? Number(mSel.value) : null;
          var have = selCh ? loadedPrefix(FILES['mcqs.json'], mPart(), selCh, 'MCQ_DB')
            : (gvar('MCQ_DB') || []).filter(function (x) {
                return x && x.src === (SRC[mPart()] || mPart()); }).length;
          if (!have) streamView('mcq', mPart(), mSel && mSel.value);
        });
      }
      /* subPy/subCm ids shared Written+MCQ; subWebsite hidden = Written */
      [['subPy','previous_year'],['subCm','custom_made'],['subWebsite','website']].forEach(function (pair) {
        var btn = document.getElementById(pair[0]);
        if (btn && !btn.__sbPart && btn.addEventListener) {
          btn.__sbPart = 1;
          btn.addEventListener('click', async function () {
            var web = document.getElementById('subWebsite');
            if (web && web.hidden) { /* Written mode */
              if (pair[1] === 'website') return;
              var type3 = pair[1] === 'custom_made' ? 'custom_made'
                : (curWrittenType() === 'exam_wise' ? 'exam_wise' : 'previous_year');
              if (!viewLoaded('written', type3, chSel && chSel.value))
                streamView('written', type3, chSel && chSel.value);
              return;
            }
            if (mSel) fillChapters(mSel, 'mcq', pair[1]);
            var selCh2 = mSel && Number(mSel.value) ? Number(mSel.value) : null;
            var have2 = selCh2 ? loadedPrefix(FILES['mcqs.json'], pair[1], selCh2, 'MCQ_DB')
              : (gvar('MCQ_DB') || []).filter(function (x) {
                  return x && x.src === (SRC[pair[1]] || pair[1]); }).length;
            if (!have2) streamView('mcq', pair[1], mSel && mSel.value);
          });
        }
      });
      [['more','written'],['mcqMore','mcq']].forEach(function (pair) {
        var mb = document.getElementById(pair[0]);
        if (mb && !mb.__sbMore && mb.addEventListener) {
          mb.__sbMore = 1;
          mb.addEventListener('click', function () { streamCurrent(); });
        }
      });
      /* app hides more when loaded<=limit; unhide while gate stream
         still has pages so next chapters are reachable (40/click) */
      var web2 = document.getElementById('subWebsite');
      var moreB = document.getElementById('more'), mcqMoreB = document.getElementById('mcqMore');
      if (web2 && web2.hidden && moreB && !window.__sbTagPickActive &&
          !viewStreamDone('written', curWrittenType(), chSel && chSel.value) && moreB.hidden) moreB.hidden = false;
      if (web2 && !web2.hidden && mcqMoreB && !window.__sbTagPickActive &&
          !viewStreamDone('mcq', mPart(), mSel && mSel.value) && mcqMoreB.hidden) mcqMoreB.hidden = false;
      if (chSel) fillChapters(chSel, 'written');
      if (mSel) fillChapters(mSel, 'mcq');
      /* z435 cap-shrink recovery, MCQ + Written: selected chapter
         stuck below a full 40 page (cap window was full, got 20/10/5)
         completes itself with only the remainder as soon as the
         sliding window frees space. Retry once per 15s per chapter
         (z434 waited 65s and fetched another 40); failed attempts
         record no deliveries, cap unchanged, done/total stops it. */
      var web3 = document.getElementById('subWebsite');
      var rKind = web3 && !web3.hidden ? 'mcq' : 'written';
      var rSel = rKind === 'mcq' ? mSel : chSel;
      if (rSel && Number(rSel.value)) {
        var rCh = Number(rSel.value);
        var rType = rKind === 'mcq' ? mPart() : curWrittenType();
        var rKey = streamKey(rKind, rType, rCh);
        var rSt = chapterState[rKey];
        var rCfg = rKind === 'mcq' ? FILES['mcqs.json']
          : FILES[rType === 'custom_made' ? 'questions-cm.json' : 'questions-py.json'];
        var rHave = loadedPrefix(rCfg, rType, rCh, rKind === 'mcq' ? 'MCQ_DB' : 'DB');
        /* have=0 only retries after a real attempt (cap-full select),
           never auto-burns cap for a merely persisted selection */
        if ((pageIncomplete(rKind, rType, rSel.value) ||
             (rHave === 0 && rSt && rSt.lastTry && viewTotal(rCfg, rType, rCh) > 0)) &&
            !(rSt && (rSt.busy || rSt.done)) &&
            Date.now() - ((rSt && rSt.lastTry) || 0) > 15000) {
          var st2 = chapterState[rKey] || (chapterState[rKey] = { off: 0, done: false, busy: false });
          st2.lastTry = Date.now();
          recoverPage(rKind, rType, rSel.value);
        }
      }
    }, 700);
  }
  /* z417 generic search: payload search input ids are inside encrypted
     p.dat, so hook by placeholder/type, never by guessed id. Debounced,
     min 3 chars, 10/kind counted inside cap, merge + re-render; the app
     filter then finds them. No match input = no-op. */
  var searchDone = false;
  function installSearch() {
    if (searchDone || typeof document === 'undefined') return;
    searchDone = true;
    var timer = null, lastQ = '';
    document.addEventListener('input', function (ev) {
      var el = ev.target;
      if (!el || el.tagName !== 'INPUT' || blocked()) return;
      var hint = String(el.placeholder || '') + ' ' + String(el.id || '') + ' ' + String(el.type || '');
      if (!/search|খুঁজ|কীওয়ার্ড|keyword/i.test(hint)) return;
      var q = String(el.value || '').trim();
      if (q.length < 3 || q === lastQ || q.charAt(0) === '#') return; /* z474: #tag is chip/tag-fetch, generic hook burned 10+10 new */
      clearTimeout(timer);
      timer = setTimeout(async function () {
        if (blocked() || q === lastQ) return;
        lastQ = q;
        try {
          var w = await gatePage(FILES['questions-py.json'], null, null, 0, 10, q).catch(function () { return []; });
          w = w.filter(function (r) { return r.source_type !== 'custom_made'; });
          if (w.length) mergeInto('DB', w.map(toItem), 'render');
          var m = await gatePage(FILES['mcqs.json'], null, null, 0, 10, q).catch(function () { return []; });
          if (m.length) mergeInto('MCQ_DB', m.map(toItem), 'renderMcq');
        } catch (e) {}
      }, 800);
    }, true);
  }
  async function loaderOnce(name, opts) {
    var cfg = FILES[name];
    if (!cfg) return orig.loader(name, opts);
    userCheck();
    try {
      var tg = window.AdminDataToggle;
      if (tg && tg.pendingHold && tg.pendingHold() && tg.waitPref) await tg.waitPref();
    } catch (e) {}
    if (blocked()) return null; /* z417 DataOFF/quota: toggle semantics, zero question fetch */
    var pr = null;
    try {
      counts().catch(function () {}); /* z420 warm counts parallel with probe */
      pr = await probe().catch(function () { return { admin: false, items: null }; }); /* z421 probe fail != all modules down */
      if (!pr.admin) return await normalSubset(name, cfg);
      var store = await counts();
      var types = cfg.types.slice();
      var extraExam = !!(opts && opts.extra && name === 'questions-py.json');
      var wantCh = null;
      if (opts && opts.chapters && opts.chapters.length) {
        wantCh = opts.chapters.map(function (k) { return Number(String(k).split(':').pop()) || 0; });
      }
      /* per chapter+type totals from the single gate store */
      var totals = {};
      Object.keys(store.cells).forEach(function (ck) {
        var parts = ck.split('|');
        if (parts[0] !== cfg.kind) return;
        if (types[0] !== null && types.indexOf(parts[1]) < 0) return;
        var key = parts[2] + '|' + (types[0] === null ? '' : parts[1]);
        totals[key] = (totals[key] || 0) + store.cells[ck];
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
        Object.keys(store.totals[cfg.kind]).forEach(function (t) {
          if (types[0] !== null && types.indexOf(t) < 0) return;
          byType[t] = store.totals[cfg.kind][t];
        });
        var typeList = Object.keys(byType);
        /* z421 each type separate: one type failing keeps the others */
        var typeJobs = typeList.map(function (t) {
          return function () { return gateAll(cfg, t, null, byType[t]); };
        });
        var typePgs = await runPool(typeJobs, 10);
        typePgs.forEach(function (pg) { items = items.concat((pg||[]).map(toItem)); });
      } else {
        var jobs = [];
        Object.keys(totals).forEach(function (key) {
          var ch = Number(key.split('|')[0]);
          if (wantCh && wantCh.indexOf(ch) < 0) return;
          var type = types[0] === null ? null : key.split('|')[1];
          (function (t, c, tot) { jobs.push(function () {
            return pr.admin ? gateAll(cfg, t, c, tot) : gatePage(cfg, t, c, 0, 40);
          }); })(type, ch, totals[key]);
        });
        if (extraExam) {
          var chs = wantCh || Object.keys(totals).map(function (k) { return Number(k.split('|')[0]); });
          chs.forEach(function (ch) {
            jobs.push(async function () {
              var out = [], offset = 0;
              for (;;) {
                var got = await gatePage(cfg, 'exam_wise', ch, offset, pr.admin ? 10000 : 30);
                if (!pr.admin) return got;
                out = out.concat(got);
                if (got.length < 50) return out;
                offset += got.length;
                if (offset > 10000) return out;
              }
            });
          });
        }
        var pages = await runPool(jobs, 10);
        pages.forEach(function (pg) { items = items.concat((pg||[]).map(toItem)); });
      }
      if (!items.length) throw new Error('gate empty');
      installChapterNav(); installSearch();
      return JSON.stringify(cfg.array ? items : { questions: items });
    } catch (e) {
      /* z417: normal orig path is Firestore permission-denied under gate
         rules, fallback only misleads. Empty subset + seeded counts.
         Admin direct Firestore read works, keep fallback there. */
      if (pr && !pr.admin) {
        installChapterNav(); installSearch();
        try { await waitCounts(); } catch (x) {}
        return JSON.stringify(cfg.array ? [] : { questions: [] });
      }
      if (e && e.cap) {
        try { await waitCounts(); } catch (x) {}
        return JSON.stringify(cfg.array ? [] : { questions: [] });
      }
      /* gate down: admin orig direct read can still serve; normal orig
         throws permission-denied, then empty beats the warning */
      try {
        var fb = await Promise.race([orig.loader(name, opts),
          new Promise(function (_, rej) { setTimeout(function () { rej(new Error('fb timeout')); }, 10000); })]);
        var parsed = typeof fb === 'string' ? JSON.parse(fb) : fb;
        var arr = Array.isArray(parsed) ? parsed : (parsed && parsed.questions);
        if (arr && arr.length) return fb;
      } catch (x) {}
      try { await waitCounts(); } catch (x) {}
      return JSON.stringify(cfg.array ? [] : { questions: [] });
    }
  }
  /* z421 entry: same rules for all, separate load per module. Gate
     files fall back to cache then empty; orig-source files fall back
     to cache then their own error (app behaviour unchanged). */
  function loader(name, opts) {
    var cfg = FILES[name];
    if (blocked() && cfg) return Promise.resolve(null); /* DataOFF semantics kept */
    return moduleLoad(name, opts, function () { return loaderOnce(name, opts); },
      cfg ? JSON.stringify(cfg.array ? [] : { questions: [] }) : undefined);
  }
  /* z416: re-injection race — old loader trap already installed and payload
     orig captured (persisted login, slow net: injected loader arrives late).
     Old code set orig=old wrapped and assignment hit old setter, getter kept
     returning OLD wrapped forever, so badge/count fix never reached device.
     Force-redefine, preserving prev orig only if it is the real payload fn. */
  var prev = window.__ITQA_SUPABASE_LOADER;
  if (prev && prev.orig) { orig.loader = prev.orig.loader; orig.meta = prev.orig.meta; }
  function trap(prop, key, wrapped) {
    var cur = window[prop];
    if (typeof cur === 'function' && !(prev && cur === prev[key])) orig[key] = cur;
    try {
      Object.defineProperty(window, prop, {
        configurable: true,
        get: function () { return orig[key] ? wrapped : undefined; },
        set: function (fn) { if (typeof fn === 'function' && fn !== wrapped && !(prev && fn === prev[key])) orig[key] = fn; }
      });
    } catch (e) { try { window[prop] = wrapped; } catch (e2) {} }
  }
  /* z496 false load-banner guard + working retry */
  function sbBannerGuard() {
    try {
      var el = document.getElementById('jsonStatus');
      if (!el || el.hidden) return;
      var txt = String(el.textContent || '');
      if (!/built-in|\u09b8\u09ac \u09aa\u09cd\u09b0\u09b6\u09cd\u09a8 \u09b2\u09cb\u09a1/.test(txt)) return;
      if (countsStore && countsStore.totals &&
          ((countsStore.totals.mcq && Object.keys(countsStore.totals.mcq).length) ||
           (gvar('MCQ_DB') || []).length)) el.hidden = true;
    } catch (e) {}
  }
  try {
    setInterval(sbBannerGuard, 3000);
    document.addEventListener('click', function (ev) {
      var t = ev && ev.target;
      var b = t && t.closest ? t.closest('[data-ja="retry"]') : null;
      if (!b) return;
      if (countsStore) { /* Supabase already loaded: no reload loop */
        if (ev.preventDefault) ev.preventDefault();
        if (ev.stopPropagation) ev.stopPropagation();
        var el = document.getElementById('jsonStatus'); if (el) el.hidden = true;
        try { streamCurrent(); } catch (e) {}
      } else {
        countsRetryAt = 0; countsP = null;
        counts().then(sbBannerGuard).catch(function () {});
      }
    }, true);
  } catch (e) {}
  trap('ITQA_DATA_LOADER', 'loader', loader);
  trap('ITQA_DATA_META', 'meta', meta);
  /* z429: numbering/nav from script load, not only after data load
     (cached subset / slow gate left global headings untouched) */
  try { installChapterNav(); installSearch(); } catch (e) {}

  /* z432 Admin write path. Client only asks; gate verifies admin.
     Accepts gate shape or app item shape (q/a/ch/src/opts/ans). */
  function toGateItem(it, kind) {
    if (!it || typeof it !== 'object') return it;
    if (it.dataset && it.question) return it;
    var src = it.src || 'py';
    var type = it.sec === 'ex' ? 'exam_wise'
      : src === 'cm' ? 'custom_made' : src === 'website' ? 'website' : 'previous_year';
    var dataset = kind === 'mcq' ? 'mcqs' : (src === 'cm' ? 'questions-cm' : 'questions-py');
    return {
      dataset: dataset, kind: kind || (it.opts ? 'mcq' : 'written'),
      source_type: type, source_id: String(it.id || ''),
      chapter_no: it.ch == null ? null : Number(it.ch),
      chapter_name: it.chapter || null, topic: it.topic || null,
      difficulty: Number.isInteger(it.d) ? it.d : null,
      question: it.q || '', answer: it.a == null ? null : it.a,
      options: it.opts || null,
      correct_index: it.ans == null ? null : Number(it.ans),
      explanation: it.exp || null, tags: it.tags || [],
      key_points: it.key || null,
      exams: it.exams || (it.exam ? [it.exam] : null),
      hidden: !!it.hidden, raw: it
    };
  }
  async function adminCall(body) {
    var j = await gate(body); /* blocked/DataOFF + token handled in gate() */
    if (!j || j.ok !== true) throw new Error('admin write: ' + ((j && j.error) || 'failed'));
    countsStore = null; countsP = null; countsModeSig = ''; /* refetch single source */
    return j;
  }
  window.ITQA_SUPABASE_ADMIN = {
    upsert: async function (items, kind) {
      var list = (items || []).map(function (it) { return toGateItem(it, kind); });
      var total = 0;
      for (var i = 0; i < list.length; i += 100) {
        var r = await adminCall({ action: 'admin_upsert', items: list.slice(i, i + 100) });
        total += r.upserted || 0;
      }
      return { ok: true, upserted: total };
    },
    publish: function (item, kind) { return this.upsert([item], kind); },
    remove: function (ids) { return adminCall({ action: 'admin_delete', ids: ids || [] }); },
    setHidden: function (ids, hidden) {
      return adminCall({ action: 'admin_hide', ids: ids || [], hidden: !!hidden });
    }
  };
  window.__ITQA_SUPABASE_LOADER = { loader: loader, meta: meta, orig: orig, moduleState: moduleState, counts: counts, store: function () { return countsStore; } };

  /* z438 Non-IT all-data switch: screen loads ONLY from Supabase gate.
     Counts and fetched pool are ALL data as given (624 sets, 33,788 questions,
     no category exclusion, no dedupe): subject/category/difficulty sums all equal
     total, pagination 40/page fetches exactly the shown count.
     Cap 200/10min separate, shrink to remaining, cache re-read free,
     DataOFF zero fetch/cache. Rollback rollback-z437. */
  var nonitCountsP = null, nonitCounts = null, nonitCountsAt = 0;
  function nonitGate(body) { return gate(body); }
  async function nonitGetCounts(force) {
    if (blocked()) return null;
    if (!force && nonitCounts && Date.now() - nonitCountsAt < CACHE.countsTtl) return nonitCounts;
    var cached = !force && cacheRead('nonit-counts-z439');
    if (cached) { try { nonitCounts = JSON.parse(cached); nonitCountsAt = Date.now(); return nonitCounts; } catch (e) {} }
    if (!nonitCountsP) nonitCountsP = nonitGate({ action: 'nonit_counts' }).then(function (j) {
      if (!j || j.ok !== true) throw new Error('nonit counts');
      nonitCounts = j; nonitCountsAt = Date.now();
      cacheWrite('nonit-counts-z439', JSON.stringify(j));
      return j;
    }).catch(function (e) { nonitCountsP = null; throw e; });
    return nonitCountsP;
  }
  async function nonitQuestions(opts) {
    if (blocked()) return null;
    var key = 'nonit-z439|' + (opts.subject || '') + '|' + (opts.difficulty || '') +
      '|' + (opts.category || '') + '|' + (opts.setId || '') + '|' + (opts.offset || 0);
    var cached = cacheRead(key);
    if (cached) { try { return JSON.parse(cached); } catch (e) {} }
    var j = await nonitGate({ action: 'nonit_questions', set_id: opts.setId || null,
      subject: opts.subject || null, category: opts.category || null,
      difficulty: opts.difficulty || null, limit: 40, offset: opts.offset || 0 });
    if (j && j.ok === true && Array.isArray(j.questions) && j.questions.length)
      cacheWrite(key, JSON.stringify(j));
    return j;
  }
  window.ITQA_NONIT_SUPABASE = {
    counts: function () { return nonitGetCounts(false); },
    sets: function (category, offset) { if (blocked()) return Promise.resolve(null);
      return gate({action:'nonit_sets',category:category||null,limit:40,offset:offset||0}); },
    questions: function (setId, subject, offset, limit, difficulty, category) {
      return nonitQuestions({ setId: setId, subject: subject, offset: offset,
        difficulty: difficulty, category: category }); }
  };

  /* ---- Non-IT screen (subject-wise পড়াশোনা + পরীক্ষা/Weak/report) ---- */
  var NIT_DIFF = { easy: 'সহজ', medium: 'মাঝারি', hard: 'কঠিন' };
  var nitOv = null, nitState = null;
  function nitEsc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function nitBn(n) { return Number(n || 0).toLocaleString('en-US'); }
  function nitClose() { if (nitOv) { nitOv.remove(); nitOv = null; }
    if(document.documentElement.classList.contains('sb-noscroll'))document.documentElement.classList.remove('sb-noscroll'); }
  function nitHead(t, back) {
    return '<div class="rh">' + (back ? '<button type="button" data-nit="back">←</button>' : '') +
      '<b>' + nitEsc(t) + '</b><button type="button" data-nit="x" aria-label="বন্ধ করুন">✕</button></div>';
  }
    function nitCss() {} /* design: css/design.css */
  function nitWeak() { try { return JSON.parse(localStorage.getItem('itqa_nonit_weak') || '[]'); } catch (e) { return []; } }
  function nitSaveWeak(list) { try { localStorage.setItem('itqa_nonit_weak', JSON.stringify(list.slice(0, 200))); } catch (e) {} }
  function nitQCard(q, i, exam, picked) {
    var opts = Array.isArray(q.options) ? q.options : [];
    return '<div class="card"><div class="q"><b>' + (i + 1) + '.</b> ' + nitEsc(q.q) + '</div>'
      + '<div class="m">' + nitEsc(q.subject || '') + (q.exam ? ' · ' + nitEsc(q.exam) : '') + '</div>'
      + opts.map(function (o, j) {
          return exam
            ? '<button type="button" class="opt' + (picked === o ? ' on' : '') + '" data-pick="' + i + '" data-opt="' + nitEsc(o) + '">' + nitEsc(o) + '</button>'
            : '<div class="m nit-opt-plain">' + nitEsc(o) + '</div>';
        }).join('')
      + (!exam && (q.answer || q.explain)
          ? '<div class="nit-answrap"><button type="button" data-ans="' + i + '">উত্তর দেখুন</button></div><div data-ansbox="' + i + '"></div>' : '')
      + '</div>';
  }
  function nitWire(backFn) {
    var x = nitOv.querySelector('[data-nit="x"]'); if (x) x.onclick = nitClose;
    var b = nitOv.querySelector('[data-nit="back"]'); if (b && backFn) b.onclick = backFn;
  }
  async function nitRender() {
    if (!nitOv) return;
    var st = nitState;
    if (blocked()) { nitOv.innerHTML = nitHead('🗂️ Non-IT', false) +
      '<div class="empty">Data load বন্ধ আছে।</div>'; nitWire(null); return; }
    if (!st.counts) {
      nitOv.innerHTML = nitHead('🗂️ Non-IT', false) + '<div class="empty">লোড হচ্ছে…</div>'; nitWire(null);
      try { st.counts = await nonitGetCounts(false); } catch (e) {
        nitOv.innerHTML = nitHead('🗂️ Non-IT', false) +
          '<div class="empty">প্রশ্ন আনা যায়নি। ইন্টারনেট দেখে আবার খুলুন।</div>'; nitWire(null); return;
      }
    }
    var c = st.counts;
    if (st.view === 'home') {
      var diff = {}; (c.by_difficulty || []).forEach(function (d) { diff[d.difficulty] = d.questions; });
      nitOv.innerHTML = nitHead('🗂️ Non-IT', false)
        + '<p class="sub">মোট ' + nitBn(c.questions) + ' প্রশ্ন · ' + nitBn(c.sets) + ' সেট</p>'
        + '<article class="card tap" data-go="study"><div class="row"><h3>📚 পড়াশোনা</h3><span>' + nitBn(c.questions) + ' প্রশ্ন</span></div>'
        + '<div class="m">subject ধরে পড়ুন — বাংলা / English / গণিত / সাধারণ জ্ঞান…</div></article>'
        + '<article class="card tap" data-go="examSetup"><div class="row"><h3>📝 পরীক্ষা</h3><span>' + nitBn(c.questions) + ' প্রশ্ন</span></div>'
        + '<div class="m">সহজ ' + nitBn(diff.easy) + ' / মাঝারি ' + nitBn(diff.medium) + ' / কঠিন ' + nitBn(diff.hard) + '</div></article>'
        + '<article class="card tap" data-go="weak"><div class="row"><h3>Non-IT Weak</h3><span>' + nitBn(nitWeak().length) + 'টা</span></div></article>'
        + '<article class="card tap" data-go="report"><h3>রিপোর্ট</h3><div class="m">' +
          nitEsc(st.report || 'আগের ফলাফল নেই') + '</div></article>';
      nitWire(null);
      nitOv.querySelectorAll('[data-go]').forEach(function (el) {
        el.onclick = function () { st.view = el.getAttribute('data-go'); nitRender(); };
      });
      return;
    }
    if (st.view === 'study') {
      nitOv.innerHTML = nitHead('📚 পড়াশোনা', true)
        + (c.by_subject || []).map(function (s) {
            return '<article class="card tap" data-subj="' + nitEsc(s.subject) + '"><div class="row"><h3>' +
              nitEsc(s.subject) + '</h3><span>' + nitBn(s.questions) + ' প্রশ্ন</span></div></article>';
          }).join('');
      nitWire(function () { st.view = 'home'; nitRender(); });
      nitOv.querySelectorAll('[data-subj]').forEach(function (el) {
        el.onclick = function () { st.view = 'subject'; st.subject = el.getAttribute('data-subj');
          st.items = []; st.offset = 0; st.total = null; st.done = false; nitRender(); };
      });
      return;
    }
    if (st.view === 'subject') {
      if (!st.items.length && !st.loading && !st.done) { st.loading = true; await nitMore(); st.loading = false; }
      nitOv.innerHTML = nitHead(st.subject, true)
        + '<p class="sub">' + nitBn(st.total == null ? '' : st.total) + ' প্রশ্ন · ' +
          nitBn(st.items.length) + 'টা এসেছে, ৪০টা করে আসবে</p>'
        + st.items.map(function (q, i) { return nitQCard(q, i, false); }).join('')
        + (st.done ? '<div class="empty">সব প্রশ্ন এসে গেছে (' + nitBn(st.items.length) + '/' + nitBn(st.total) + ')</div>'
          : '<button type="button" data-more="1" class="nit-wide">আরো ৪০টা</button>')
        + (st.note ? '<p class="sub">' + nitEsc(st.note) + '</p>' : '');
      nitWire(function () { st.view = 'study'; nitRender(); });
      var mb = nitOv.querySelector('[data-more]');
      if (mb) mb.onclick = async function () { mb.disabled = true; await nitMore(); nitRender(); };
      nitOv.querySelectorAll('[data-ans]').forEach(function (btn) {
        btn.onclick = function () {
          var i = Number(btn.getAttribute('data-ans')), q = st.items[i];
          var box = nitOv.querySelector('[data-ansbox="' + i + '"]');
          if (!box || !q) return;
          box.innerHTML = box.innerHTML ? '' : '<div class="ans">' +
            (q.answer ? '<b>উত্তর:</b> ' + nitEsc(q.answer) : '') +
            (q.explain ? '<br>' + nitEsc(q.explain) : '') + '</div>';
          btn.textContent = box.innerHTML ? 'উত্তর লুকান' : 'উত্তর দেখুন';
        };
      });
      return;
    }
    if (st.view === 'weak') {
      var wk = nitWeak();
      nitOv.innerHTML = nitHead('Non-IT Weak', true) + (wk.length
        ? wk.map(function (q, i) { return nitQCard(q, i, false); }).join('')
        : '<div class="empty">ভুলের তালিকা খালি।</div>');
      nitWire(function () { st.view = 'home'; nitRender(); });
      return;
    }
    if (st.view === 'report') {
      nitOv.innerHTML = nitHead('রিপোর্ট', true) + '<div class="card">' +
        nitEsc(st.report || 'আগের ফলাফল নেই') + '</div>';
      nitWire(function () { st.view = 'home'; nitRender(); });
      return;
    }
    if (st.view === 'examSetup') {
      var pool = st.examSubject
        ? ((c.by_subject_difficulty || []).filter(function (x) {
            return x.subject === st.examSubject && (!st.examDiff || x.difficulty === st.examDiff);
          }).reduce(function (t, x) { return t + x.questions; }, 0))
        : (st.examDiff
          ? ((c.by_difficulty || []).filter(function (x) { return x.difficulty === st.examDiff; })[0] || {}).questions || 0
          : c.questions);
      nitOv.innerHTML = nitHead('📝 পরীক্ষা', true)
        + '<p class="sub">subject বাছুন</p><div class="chips">'
        + '<button type="button" data-es="" class="' + (!st.examSubject ? 'on' : '') + '">সব</button>'
        + (c.by_subject || []).map(function (s) {
            return '<button type="button" data-es="' + nitEsc(s.subject) + '" class="' +
              (st.examSubject === s.subject ? 'on' : '') + '">' + nitEsc(s.subject) + ' ' + nitBn(s.questions) + '</button>';
          }).join('') + '</div><p class="sub">স্তর বাছুন</p><div class="chips">'
        + '<button type="button" data-ed="" class="' + (!st.examDiff ? 'on' : '') + '">সব</button>'
        + Object.keys(NIT_DIFF).map(function (d) {
            var n = ((c.by_difficulty || []).filter(function (x) { return x.difficulty === d; })[0] || {}).questions || 0;
            return '<button type="button" data-ed="' + d + '" class="' + (st.examDiff === d ? 'on' : '') + '">' +
              NIT_DIFF[d] + ' ' + nitBn(n) + '</button>';
          }).join('') + '</div>'
        + '<div class="card"><div class="row"><h3>৪০ প্রশ্নের পরীক্ষা</h3><span>' + nitBn(pool) + ' প্রশ্ন থেকে</span></div>'
        + '<button type="button" data-start="1" class="nit-wide nit-mt8">▶ পরীক্ষা শুরু করুন</button></div>'
        + (st.note ? '<p class="sub">' + nitEsc(st.note) + '</p>' : '');
      nitWire(function () { st.view = 'home'; nitRender(); });
      nitOv.querySelectorAll('[data-es]').forEach(function (el) {
        el.onclick = function () { st.examSubject = el.getAttribute('data-es') || null; nitRender(); }; });
      nitOv.querySelectorAll('[data-ed]').forEach(function (el) {
        el.onclick = function () { st.examDiff = el.getAttribute('data-ed') || null; nitRender(); }; });
      var sb = nitOv.querySelector('[data-start]');
      if (sb) sb.onclick = async function () {
        sb.disabled = true; st.note = '';
        var off = pool > 40 ? Math.floor(Math.random() * Math.floor(pool / 40)) * 40 : 0;
        var j = await nonitQuestions({ subject: st.examSubject, difficulty: st.examDiff, offset: off })
          .catch(function () { return null; });
        if (!j || j.ok !== true || !j.questions.length) {
          st.note = 'এখন প্রশ্ন আনা যাচ্ছে না, একটু পরে আবার চেষ্টা করুন।'; nitRender(); return;
        }
        st.examItems = j.questions; st.picks = {}; st.view = 'exam'; nitRender();
      };
      return;
    }
    if (st.view === 'exam') {
      nitOv.innerHTML = nitHead('📝 পরীক্ষা (' + nitBn(st.examItems.length) + ' প্রশ্ন)', true)
        + st.examItems.map(function (q, i) { return nitQCard(q, i, true, st.picks[i]); }).join('')
        + '<button type="button" data-submit="1" class="nit-wide">জমা দিন</button>';
      nitWire(function () { st.view = 'examSetup'; nitRender(); });
      nitOv.querySelectorAll('[data-pick]').forEach(function (el) {
        el.onclick = function () { st.picks[el.getAttribute('data-pick')] = el.getAttribute('data-opt'); nitRender(); }; });
      var sub = nitOv.querySelector('[data-submit]');
      if (sub) sub.onclick = function () {
        var right = 0, wrong = [];
        st.examItems.forEach(function (q, i) {
          if (st.picks[i] && st.picks[i] === q.answer) right++;
          else if (st.picks[i]) wrong.push(q);
        });
        var wk = nitWeak(), seen = {};
        wk.concat(wrong).forEach(function (q) { seen[q.id || q.q] = q; });
        nitSaveWeak(Object.keys(seen).map(function (k) { return seen[k]; }));
        st.report = 'শেষ পরীক্ষা: ' + right + '/' + st.examItems.length + ' সঠিক';
        try { localStorage.setItem('itqa_nonit_report', st.report); } catch (e) {}
        st.view = 'report'; nitRender();
      };
      return;
    }
  }
  async function nitMore() {
    var st = nitState; st.note = '';
    var j = await nonitQuestions({ subject: st.subject, offset: st.offset }).catch(function () { return null; });
    if (!j || j.ok !== true) { st.note = 'এখন আর প্রশ্ন আনা যাচ্ছে না, একটু পরে আবার চাপুন।'; return; }
    st.total = j.total;
    var seen = {}; st.items.forEach(function (q) { seen[q.id] = 1; });
    j.questions.forEach(function (q) { if (!seen[q.id]) { st.items.push(q); seen[q.id] = 1; } });
    st.offset += j.questions.length;
    if (!j.questions.length || st.items.length >= st.total) st.done = true;
    else if (j.questions.length < 40) st.note = 'এখন ' + j.questions.length + 'টা এসেছে, বাকিটা একটু পরে আরো চাপলেই আসবে।';
  }
  function nitOpen(arg) {
    nitCss(); nitClose();
    nitOv = document.createElement('div'); nitOv.className = 'nitov'; nitOv.id = 'nonItRoot';
    nitOv.setAttribute('role', 'dialog'); document.body.appendChild(nitOv);
    if(!document.documentElement.classList.contains('sb-noscroll'))document.documentElement.classList.add('sb-noscroll');
    var rep = ''; try { rep = localStorage.getItem('itqa_nonit_report') || ''; } catch (e) {}
    nitState = { view: arg === 'exam' ? 'examSetup' : arg === 'study' ? 'study' : 'home',
      counts: nonitCounts, items: [], offset: 0, total: null, done: false,
      examSubject: null, examDiff: null, examItems: [], picks: {}, report: rep, note: '' };
    nitRender();
  }
  var nitOrig = null;
  function nitInstall() {
    var api = { open: nitOpen, close: nitClose, CATS: (nitOrig && nitOrig.CATS) || [] };
    try {
      Object.defineProperty(window, 'NonIT', { configurable: true,
        get: function () { return api; },
        set: function (fn) { if (fn && fn !== api) nitOrig = fn; } });
    } catch (e) { window.NonIT = api; }
  }

  /* z480 one-answer fetch. In-memory cache only; inflight dedupe so
     pointerdown prefetch + click share the same single request. */
  var ansInflight = {}; var ansCache = {}; var ansRegistry = []; var ansSynced = {};
  function ansApply(item, a) {
    if (!item || !a) return;
    if (a.answer != null && a.answer !== '') item.a = a.answer;
    if (a.correct_index != null && Number.isFinite(Number(a.correct_index))) item.ans = Number(a.correct_index);
    if (Array.isArray(item.opts) && item.opts.length) {
      if (!(Number.isFinite(Number(item.ans)) && item.opts[Number(item.ans)] != null) && item.a) {
        var ai = item.opts.findIndex(function (o) { return String(o).trim() === String(item.a).trim(); });
        if (ai >= 0) item.ans = ai;
      }
      if (Number.isFinite(Number(item.ans)) && item.opts[Number(item.ans)] != null)
        item.a = String(item.opts[Number(item.ans)]);
    }
    if (a.explanation) item.exp = a.explanation;
    if (a.key_points) item.key = a.key_points;
    item.__sbAns = 1;
  }
  function ansSameCopy(x, item) {
    if (!x || !item) return false;
    if (x.__sbKey && item.__sbKey) return x.__sbKey === item.__sbKey;
    if (x.__sbId && item.__sbId) return x.__sbId === item.__sbId;
    if (String(x.id) !== String(item.id)) return false;
    if (x.src && item.src && x.src !== item.src) return false;
    if ((x.sec || '') !== (item.sec || '')) return false;
    return (!!x.opts) === (!!item.opts);
  }
  var ansIdxSig='', ansIdx={};
  function ansCopyIndex() {
    var pools=[gvar('DB')||[],gvar('MCQ_DB')||[]].concat(ansRegistry);
    var sig=pools.map(function(a){return (a||[]).length;}).join(',');
    if(sig===ansIdxSig) return ansIdx;
    ansIdxSig=sig; ansIdx={};
    pools.forEach(function(arr){(arr||[]).forEach(function(x){ if(!x)return;
      [x.__sbKey,x.__sbId,x.id!=null?String(x.id):null].forEach(function(k){
        if(k){ (ansIdx[k]=ansIdx[k]||[]).push(x); }});
    });});
    return ansIdx;
  }
  function ansSync(item, a) {
    ansCache[item.__sbKey || item.__sbId] = a; ansApply(item, a);
    var idx=ansCopyIndex(), seen=[];
    [item.__sbKey,item.__sbId,item.id!=null?String(item.id):null].forEach(function(k){
      (idx[k]||[]).forEach(function(x){ if(seen.indexOf(x)<0){seen.push(x);
        if(ansSameCopy(x,item)) ansApply(x,a); }});});
  }
  window.__sbAnsRegister = function (arr) { if (arr && ansRegistry.indexOf(arr) < 0) ansRegistry.push(arr); };
  window.__sbAnsCached = function (id) { return ansCache[id] || null; };
  function findItem(id, wantOpts, hintSrc) {
    var idx = ansCopyIndex();
    var cand = [].concat(idx[String(id)]||[]);
    if (!cand.length) { var suf=String(id).split(':').pop(); cand=[].concat(idx[suf]||[]); }
    var pools = cand.length ? [cand] : [gvar('DB') || [], gvar('MCQ_DB') || []].concat(ansRegistry);
    var best = null, bestScore = -1;
    for (var n = 0; n < pools.length; n++) {
      var arr = pools[n] || [];
      for (var i = 0; i < arr.length; i++) {
        var x = arr[i]; if (!x) continue;
        var exact = x.__sbId && x.__sbId === String(id);
        var hit = exact || String(x.id) === String(id) ||
          (x.__sbId && x.__sbId.slice(x.__sbId.indexOf(':') + 1) === String(id));
        if (!hit) continue;
        if (wantOpts && !x.opts && !exact) continue;
        if (hintSrc && x.src && x.src !== hintSrc && !exact) continue;
        var score = (exact ? 16 : 0) + (x.__sbId ? 2 : 0) +
          ((!!x.opts) === (!!wantOpts) ? 4 : 0) + (ansComplete(x) ? 1 : 0);
        if (score > bestScore) { bestScore = score; best = x; }
      }
    }
    return best;
  }
  function ansComplete(item) {
    if (!item || !item.__sbAns) return false;
    if (Array.isArray(item.opts) && item.opts.length) {
      if (!(Number.isInteger(Number(item.ans)) && item.opts[Number(item.ans)] != null)) return false;
      if (item.a && String(item.a).trim() !== String(item.opts[Number(item.ans)]).trim() &&
          item.opts.indexOf(item.a) < 0) return false;
      return true;
    }
    return !!(item.a && item.a !== ANS_MARK);
  }
  function fetchAnswer(item) {
    if (!item) return Promise.resolve(null);
    var cachedAns = ansCache[item.__sbKey] || ansCache[item.__sbId];
    if (cachedAns && !ansComplete(item)) ansApply(item, cachedAns);
    if (ansComplete(item)) {
      /* z501: sync whole pools only ONCE per question; re-syncing on
         every tap/scan hung the page. Incomplete copies apply
         ansCache above on their own fetchAnswer call. */
      var syncKey = item.__sbKey || item.__sbId;
      if (syncKey && !ansSynced[syncKey]) { ansSynced[syncKey] = 1;
        ansSync(item, { answer: item.a, correct_index: item.ans,
          explanation: item.exp, key_points: item.key }); }
      return Promise.resolve(item);
    }
    if (!item.__sbId) return Promise.resolve(item); /* admin/orig item already full */
    if (ansInflight[item.__sbId]) return ansInflight[item.__sbId];
    var p = Promise.race([gate({ action: 'answer', id: item.__sbId }),
      new Promise(function (_, rej) { setTimeout(function () { rej(new Error('answer timeout')); }, 12000); })])
    .then(function (j) {
      if (!j || j.ok !== true || !j.answer) throw new Error('answer ' + ((j && j.error) || 'not ok'));
      if (j.answer.id && item.__sbId && String(j.answer.id) !== String(item.__sbId)) throw new Error('answer id mismatch');
      ansSynced[item.__sbKey || item.__sbId] = 1; ansSync(item, j.answer);
      return item;
    }).then(function (it) { delete ansInflight[item.__sbId]; return it; },
      function (e) { delete ansInflight[item.__sbId]; throw e; });
    ansInflight[item.__sbId] = p;
    return p;
  }
  window.ITQA_ANSWER = { fetch: fetchAnswer, find: findItem };
  var ansReady = (typeof WeakSet !== 'undefined') ? new WeakSet() : null;
  var ansSeenEv = (typeof WeakSet !== 'undefined') ? new WeakSet() : null;
  function ansClosest(el, sel) { try { return el && el.closest ? el.closest(sel) : null; } catch (e) { return null; } }
  function ansCardOf(t) {
    return ansClosest(t, '[data-mid]') || ansClosest(t, '.q') || ansClosest(t, '[data-id]');
  }
  function ansDomOpts(card) {
    if (!card || !card.querySelectorAll) return [];
    var out = [], els = card.querySelectorAll('.mcq-opt');
    if (!els.length) els = card.querySelectorAll('.opt');
    for (var i = 0; i < els.length; i++) {
      var tEl = els[i].querySelector ? els[i].querySelector('.t') : null;
      out.push(String((tEl && tEl.textContent) || els[i].textContent || '')
        .replace(/^\s*[A-D](?=\s)/, '').trim());
    }
    return out;
  }
  var ansCardCache = (typeof WeakMap!=='undefined') ? new WeakMap() : null;
  function ansItemForCard(card, mid) {
    if (card && ansCardCache) { var hitC=ansCardCache.get(card);
      if (hitC && String(hitC.mid)===String(mid) && hitC.item && hitC.item.__sbId) return hitC.item; }
    var _res = ansItemForCardScan(card, mid);
    if (card && ansCardCache && _res) ansCardCache.set(card,{mid:mid,item:_res});
    return _res;
  }
  function ansItemForCardScan(card, mid) {
    /* DOM opts first: bare id collides across sections, opts are the
       card's own identity (z499 OSPF wrong-answer screenshot) */
    var domOpts0 = ansDomOpts(card);
    if (domOpts0.length >= 2) {
      var pools0 = [gvar('MCQ_DB') || []].concat(ansRegistry);
      for (var n0 = 0; n0 < pools0.length; n0++)
        for (var i0 = 0; i0 < (pools0[n0] || []).length; i0++) {
          var x0 = pools0[n0][i0];
          if (x0 && x0.__sbId && Array.isArray(x0.opts) && x0.opts.length === domOpts0.length &&
              x0.opts.every(function (o, j) { return String(o).trim() === domOpts0[j]; }) &&
              (mid == null || String(x0.id) === String(mid) || x0.__sbId === String(mid)))
            return x0;
        }
    }
    var item = mid != null ? findItem(mid, true) : null;
    if (item && item.__sbId && item.opts) return item;
    var domOpts = domOpts0;
    if (domOpts.length >= 2) {
      var pools = [gvar('MCQ_DB') || []].concat(ansRegistry);
      for (var n = 0; n < pools.length; n++)
        for (var i = 0; i < (pools[n] || []).length; i++) {
          var x = pools[n][i];
          if (x && x.__sbId && Array.isArray(x.opts) && x.opts.length === domOpts.length &&
              x.opts.every(function (o, j) { return String(o).trim() === domOpts[j]; }))
            return x;
        }
    }
    if (mid != null && domOpts.length >= 2) {
      /* constructed fetch handle: gate answer id is mcqs:<id>; sync
         spreads the fetched answer to every real copy by id+opts */
      var sid = String(mid).indexOf(':') >= 0 ? String(mid) : 'mcqs:' + mid;
      var made = { id: String(mid).split(':').slice(1).join(':') || String(mid),
        __sbId: sid, __sbAns: 0, opts: domOpts.slice() };
      var dupMade = ansRegistry.some(function (arr) { return (arr || []).some(function (x) {
        return x && x.__sbId === sid; }); });
      if (!dupMade) ansRegistry.push([made]);
      return made;
    }
    return item;
  }
  function ansTarget(ev) {
    var t = ev && ev.target;
    if (!t || !t.closest) return null;
    if (ansClosest(t, '#shmod') || ansClosest(t, '.nitov')) return null;
    var btn = ansClosest(t, 'button[data-act]');
    if (btn) {
      var act = btn.getAttribute ? btn.getAttribute('data-act') : (btn.dataset && btn.dataset.act);
      if (act === 'mcqpick' || act === 'mcqshow') {
        var mcard = ansClosest(btn, '[data-mid]') || ansClosest(btn, '.mcq-card');
        var mid0 = btn.getAttribute ? btn.getAttribute('data-id') : null;
        var mitem0 = mcard ? ansItemForCard(mcard, mid0) : (mid0 != null ? findItem(mid0, true) : null);
        if (mitem0 && mitem0.__sbId && mitem0.opts)
          return { el: btn, item: mitem0, act: 'mcqopt', card: mcard };
        return null;
      }
      if (act === 'show' || act === 'doubt' || act === 'visualize') {
        var id = btn.getAttribute ? btn.getAttribute('data-id') : (btn.dataset && btn.dataset.id);
        var item = id != null ? findItem(id) : null;
        if (item && item.__sbId) return { el: btn, item: item, act: act };
        return null;
      }
      if (act) return null; /* star/read/rev/share handled elsewhere */
    }
    if (ansClosest(t, 'a') || ansClosest(t, 'input') || ansClosest(t, 'select') ||
        ansClosest(t, 'textarea')) return null;
    var opt = ansClosest(t, '.mcq-opt') || ansClosest(t, '.opt') || ansClosest(t, '[data-opt]') ||
      ansClosest(t, '[data-optidx]');
    var inMcq = ansClosest(t, '#mcqList');
    if (!opt && inMcq) opt = ansClosest(t, 'button');
    var card = opt ? (ansClosest(opt, '[data-mid]') || ansClosest(t, '[data-mid]') ||
      ansClosest(opt, '.q')) : null;
    if (!opt && inMcq) {
      /* option may be a plain div/li row: branch of the card clicked */
      card = ansClosest(t, '[data-mid]');
      if (card && t !== card) {
        var branch = t;
        while (branch && branch.parentElement && branch.parentElement !== card)
          branch = branch.parentElement;
        if (branch && branch !== card && ansDomOpts(card).length >= 2) opt = branch;
      }
    }
    if (!opt || !card) return null;
    if (ansClosest(opt, 'button[data-act]') && opt.tagName !== 'BUTTON') return null;
    var mid = card.getAttribute ? (card.getAttribute('data-mid') || card.getAttribute('data-id')) : null;
    var mitem = ansItemForCard(card, mid);
    if (mitem && mitem.__sbId && mitem.opts)
      return { el: opt, item: mitem, act: 'mcqopt', card: card };
    return null;
  }
  function ansStop(ev) {
    if (ev.stopPropagation) ev.stopPropagation();
    if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
  }
  /* z498: core may grade on pointerdown/mousedown/touchstart, before
     click; click-only capture therefore missed and core graded with
     ans undefined. Stop every tap phase at window capture (loader is
     registered before core), fetch the one answer, replay click only
     after it is complete. Fetch failure: no replay, no undefined
     grade; user can tap again. */
  var ansHitCache=(typeof WeakMap!=='undefined')?new WeakMap():null;
  function ansHitFor(ev){
    var t=ev&&ev.target, el=t&&t.closest?t.closest('button[data-act],.mcq-opt,.opt,[data-opt]'):null;
    if(el&&ansHitCache){var h=ansHitCache.get(el);
      if(h&&Date.now()-h.at<1500) return h.hit;}
    var hit=ansTarget(ev);
    if(el&&ansHitCache&&hit) ansHitCache.set(el,{hit:hit,at:Date.now()});
    return hit;
  }
  function ansTapDown(ev) {
    if (ansSeenEv && ansSeenEv.has(ev)) return;
    var hit = ansHitFor(ev);
    if (!hit) return;
    if (hit.card) ansStripAuto(hit.card);
    /* z504: mark seen before ANY return — handler runs on window AND
       document capture; unmarked return = second handler reprocesses */
    if (ansSeenEv) ansSeenEv.add(ev);
    if (hit.act === 'mcqopt' && hit.card && ansCardAnswered(hit.card) && ansComplete(hit.item)) return;
    if (ansReady && ansReady.has(hit.el)) return;
    ansStop(ev); /* no preventDefault: scrolling stays natural */
    fetchAnswer(hit.item).catch(function () {});
  }
  /* z516: intent from label at tap time; latest tap seq wins.
     Settle enforces final state idempotently: show -> body visible
     + label উত্তর লুকান; hide -> body hidden + label উত্তর দেখান.
     Old timers from an earlier tap are dead (seq mismatch), so a
     show-settle can never re-unhide after the user hides. */
  function ansSettle(el, item, intent, seq, fast) {
    (fast ? [0, 350, 900] : [350, 900, 1800]).forEach(function (ms) { setTimeout(function () {
      try {
        if (el.__sbAnsSeq !== seq) return;
        var card = el.closest ? el.closest('.q') : null;
        var ae = card && card.querySelector ? card.querySelector('.a') : null;
        if (!ae) return;
        if (intent === 'hide') {
          if (ae.setAttribute) ae.setAttribute('hidden', '');
          if (ae.classList && !ae.classList.contains('sb-ans-off')) ae.classList.add('sb-ans-off'); if (ae.style && ae.style.display !== 'none') ae.style.display = 'none';
          if (String(el.textContent || '').trim() !== '\u0989\u09a4\u09cd\u09a4\u09b0 \u09a6\u09c7\u0996\u09be\u09a8')
            el.textContent = '\u0989\u09a4\u09cd\u09a4\u09b0 \u09a6\u09c7\u0996\u09be\u09a8';
        } else {
          var tx = String(ae.textContent || '').trim();
          if (ae.hasAttribute && ae.hasAttribute('hidden')) ae.removeAttribute('hidden');
          if (ae.style && ae.style.display === 'none') { ae.style.display = ''; if (ae.classList) ae.classList.remove('sb-ans-off'); }
          if (!tx || tx.indexOf('\u0989\u09a4\u09cd\u09a4\u09b0 \u0986\u09a8\u09be') >= 0)
            ae.innerHTML = item.a || '\u0989\u09a4\u09cd\u09a4\u09b0 \u098f\u0996\u09a8\u09cb \u09b2\u09c7\u0996\u09be \u09b9\u09af\u09bc\u09a8\u09bf\u0964';
          if (String(el.textContent || '').trim() !== '\u0989\u09a4\u09cd\u09a4\u09b0 \u09b2\u09c1\u0995\u09be\u09a8')
            el.textContent = '\u0989\u09a4\u09cd\u09a4\u09b0 \u09b2\u09c1\u0995\u09be\u09a8';
        }
      } catch (e) {}
    }, ms); });
  }
  function ansClick(ev) {
    if (ansSeenEv && ansSeenEv.has(ev)) return;
    var hit = ansHitFor(ev);
    if (!hit) return;
    if (hit.card) ansStripAuto(hit.card);
    /* z504: mark seen BEFORE the ansReady return. Replay click: window
       handler consumed ansReady unmarked, document handler then saw a
       fresh tap and replayed forever — the Written-tap hang. */
    if (ansSeenEv) ansSeenEv.add(ev);
    if (hit.act === 'mcqopt' && hit.card && ansCardAnswered(hit.card) && ansComplete(hit.item)) return;
    if (ansReady && ansReady.has(hit.el)) { ansReady.delete(hit.el); return; }
    var el = hit.el, item = hit.item;
    var ansIntent = null, ansSeq = 0;
    if (hit.act === 'show') {
      ansIntent = String(el.textContent || '').trim() === '\u0989\u09a4\u09cd\u09a4\u09b0 \u09b2\u09c1\u0995\u09be\u09a8' ? 'hide' : 'show'; /* z517 exact: combined label = show */
      ansSeq = el.__sbAnsSeq = (el.__sbAnsSeq || 0) + 1;
      el.__sbAnsTapAt = Date.now(); /* z517 sweep guard */
      if (ansComplete(item)) {
        /* z516 cached: fill + let this click reach core NOW (sync
           toggle, no fetch, no replay delay); settle only verifies */
        var ccard = el.closest ? el.closest('.q') : null;
        var cae = ccard && ccard.querySelector ? ccard.querySelector('.a') : null;
        if (cae && ansIntent === 'show') cae.innerHTML = item.a || '\u0989\u09a4\u09cd\u09a4\u09b0 \u098f\u0996\u09a8\u09cb \u09b2\u09c7\u0996\u09be \u09b9\u09af\u09bc\u09a8\u09bf\u0964';
        ansSettle(el, item, ansIntent, ansSeq, true);
        return;
      }
    }
    if (ev.preventDefault) ev.preventDefault();
    ansStop(ev);
    try { el.setAttribute && el.setAttribute('aria-busy', 'true'); if (el.classList && !el.classList.contains('sb-busy')) el.classList.add('sb-busy'); } catch (e) {}
    fetchAnswer(item).then(function () {
      try { el.removeAttribute && el.removeAttribute('aria-busy'); if (el.classList && el.classList.contains('sb-busy')) el.classList.remove('sb-busy'); } catch (e) {}
      if (!ansComplete(item) && hit.act === 'mcqopt') throw new Error('answer incomplete');
      if (hit.act === 'show') {
        var card = el.closest ? el.closest('.q') : null;
        var ae = card && card.querySelector ? card.querySelector('.a') : null;
        if (ae) ae.innerHTML = item.a || 'উত্তর এখনো লেখা হয়নি।';
      }
      if (ansReady) ansReady.add(el);
      if (el.click) el.click();
      if (hit.act === 'show') ansSettle(el, item, ansIntent, ansSeq);
      /* synthetic click may not reach delegated core handler if el was
         re-rendered; repair scan patches any undefined render */
      setTimeout(ansRepairScan, 700);
    }).catch(function () {
      try { el.removeAttribute && el.removeAttribute('aria-busy'); if (el.classList && el.classList.contains('sb-busy')) el.classList.remove('sb-busy'); } catch (e) {}
      if (hit.act === 'show') {
        var card2 = el.closest ? el.closest('.q') : null;
        var ae2 = card2 && card2.querySelector ? card2.querySelector('.a') : null;
        if (ae2) { if (ae2.removeAttribute) ae2.removeAttribute('hidden'); ae2.style.display = ''; if (ae2.classList) ae2.classList.remove('sb-ans-off'); ae2.innerHTML = 'উত্তর আনা যায়নি। আবার উত্তর দেখান চাপুন।'; }
      } else if (hit.card) {
        var note = hit.card.querySelector ? hit.card.querySelector('.sb-ans-note') : null;
        if (!note && document.createElement && hit.card.appendChild) {
          note = document.createElement('div'); note.className = 'sb-ans-note';
          hit.card.appendChild(note);
        }
        if (note) note.textContent = 'উত্তর আনা যায়নি। আবার option-এ চাপুন।';
      }
    });
  }
  ['pointerdown', 'mousedown', 'touchstart'].forEach(function (tp) {
    try { window.addEventListener(tp, ansTapDown, true); } catch (e) {}
    document.addEventListener(tp, ansTapDown, true);
  });
  try { window.addEventListener('click', ansClick, true); } catch (e) {}
  document.addEventListener('click', ansClick, true);


  /* z495 persisted answered-state repair: a card answered before the
     answer arrived (or before z494) renders 'উত্তর: undefined' from
     saved state and core will not re-grade it. Scan for that exact
     broken render, fetch that one answer, patch the DOM in place. */
  var ansRepairing = {};
  function ansCardAnswered(card, txt) {
    txt = txt || (card && card.textContent) || '';
    if (txt.indexOf('উত্তর লুকাও') >= 0 || txt.indexOf('উত্তর লুকান') >= 0) return true;
    var opts = card && card.querySelectorAll ? card.querySelectorAll('.mcq-opt') : [];
    if (!opts.length && card && card.querySelectorAll) opts = card.querySelectorAll('.opt');
    for (var i = 0; i < opts.length; i++)
      if (opts[i].classList && opts[i].classList.contains('wrong')) return true;
    return false;
  }
  function ansStripAuto(card) {
    /* z501: correct/on with উত্তর ও ব্যাখ্যা দেখুন still showing and no
       wrong pick = auto highlight from repair, not a user answer */
    try {
      var txt = card.textContent || '';
      if (ansCardAnswered(card, txt)) return;
      if (txt.indexOf('দেখুন') < 0 && txt.indexOf('দেখান') < 0) return;
      var opts = card.querySelectorAll('.mcq-opt'); if (!opts.length) opts = card.querySelectorAll('.opt');
      for (var i = 0; i < opts.length; i++)
        if (opts[i].classList) { opts[i].classList.remove('correct'); opts[i].classList.remove('on'); }
    } catch (e) {}
  }
  function ansRepairCard(card) {
    try {
      if (!card || !card.querySelectorAll) return;
      var txt = card.textContent || '';
      var isMcqCard = !!(card.querySelector && (card.querySelector('.mcq-opt') || card.querySelector('.opt')));
      if (isMcqCard && !ansCardAnswered(card, txt)) { ansStripAuto(card); return; }
      var wrongAns = false;
      if (txt.indexOf('undefined') < 0) {
        var domO = ansDomOpts(card);
        var mAns = txt.match(/উত্তর:\s*([^\n]+)/);
        if (domO.length >= 2 && mAns) {
          var shown = mAns[1].trim();
          wrongAns = shown && domO.indexOf(shown) < 0 &&
            !domO.some(function (o) { return shown.indexOf(o) === 0; });
        }
        if (!wrongAns) return;
      }
      var wantOpts = !!(card.querySelector && (card.querySelector('.mcq-opt') || card.querySelector('.opt')));
      var ids = [];
      if (card.getAttribute) { ids.push(card.getAttribute('data-mid')); ids.push(card.getAttribute('data-id')); }
      var bs = card.querySelectorAll ? card.querySelectorAll('[data-id]') : [];
      for (var bi = 0; bi < bs.length; bi++)
        ids.push(bs[bi].getAttribute && bs[bi].getAttribute('data-id'));
      var item = null, id = null;
      for (var ii = 0; ii < ids.length; ii++) {
        if (ids[ii] == null || ids[ii] === '') continue;
        var cand = wantOpts ? ansItemForCard(card, ids[ii]) : findItem(ids[ii], wantOpts);
        if (cand && cand.__sbId && (!wantOpts || cand.opts)) { item = cand; id = ids[ii]; break; }
        if (cand && !item) { item = cand; id = ids[ii]; }
      }
      if (!item || !item.__sbId) return;
      var key = String(id);
      if (ansRepairing[key]) return;
      ansRepairing[key] = 1;
      fetchAnswer(item).then(function () {
        var ansTxt = (Array.isArray(item.opts) && item.opts[item.ans] != null)
          ? String(item.opts[item.ans]) : String(item.a || '');
        delete ansRepairing[key];
        if (!ansTxt || ansTxt === 'undefined') return;
        var els = card.querySelectorAll('*');
        for (var i = 0; i < els.length; i++) {
          var e = els[i];
          if (e.children && e.children.length) continue;
          if ((e.textContent || '').indexOf('undefined') >= 0)
            e.textContent = e.textContent.replace(/undefined/g, ansTxt);
          else if (wrongAns && /^\s*উত্তর:/.test(e.textContent || ''))
            e.textContent = 'উত্তর: ' + ansTxt;
        }
        if (Array.isArray(item.opts) && Number.isFinite(Number(item.ans))) {
          var opts = card.querySelectorAll('.mcq-opt'); if (!opts.length) opts = card.querySelectorAll('.opt');
          var co = opts[Number(item.ans)];
          if (co && co.classList) { co.classList.add('correct'); co.classList.add('on'); }
        }
        if (item.exp) {
          var all = card.querySelectorAll('*');
          for (var j = 0; j < all.length; j++) {
            var x = all[j];
            if ((!x.children || !x.children.length) &&
                (x.textContent || '').indexOf('ব্যাখ্যা এখনো যোগ করা হয়নি') >= 0) {
              x.textContent = 'ব্যাখ্যা: ' + shText(item.exp); break;
            }
          }
        }
      }).catch(function () { delete ansRepairing[key]; });
    } catch (e) {}
  }
  var ansScanAt = 0, ansScanQueued = false;
  function ansRepairScan(force) {
    var nowMs = Date.now();
    if (!force && nowMs - ansScanAt < 1200) {
      if (!ansScanQueued) { ansScanQueued = true;
        setTimeout(function () { ansScanQueued = false; ansRepairScan(); }, 1250); }
      return;
    }
    ansScanAt = nowMs;
    try {
      var seen = [], cards = [];
      ['.mcq-card', '.q', '[data-mid]'].forEach(function (sel) {
        var found = document.querySelectorAll(sel);
        for (var i = 0; i < found.length; i++)
          if (seen.indexOf(found[i]) < 0) { seen.push(found[i]); cards.push(found[i]); }
      });
      for (var j = 0; j < cards.length; j++) {
        /* never treat a list container as one card: patching it replaced
           every card's উত্তর with the first card's answer (z500 UDP) */
        var inner = cards[j].querySelectorAll ? cards[j].querySelectorAll('.mcq-card') : [];
        if (inner.length && !(inner.length === 1 && inner[0] === cards[j])) continue;
        ansRepairCard(cards[j]);
      }
    } catch (e) {}
  }
  try {
    if (typeof MutationObserver !== 'undefined' && document.body) {
      var ansRepairTimer = null, ansRepairCards=[];
      new MutationObserver(function (recs) {
        var found=false;
        (recs||[]).forEach(function(r){
          var nodes=[r.target].concat([].slice.call(r.addedNodes||[]));
          nodes.forEach(function(n){ if(!n||n.nodeType===3) n=n&&n.parentElement; if(!n||!n.closest)return;
            var card=n.closest('.mcq-card')||n.closest('[data-mid]')||n.closest('.q');
            if(card && ansRepairCards.indexOf(card)<0){ansRepairCards.push(card);found=true;} });
        });
        if(!found||ansRepairTimer) return;
        ansRepairTimer = setTimeout(function () { ansRepairTimer = null;
          var cs=ansRepairCards; ansRepairCards=[];
          cs.forEach(function(c){ ansRepairCard(c); }); }, 400);
      }).observe(document.body, { childList: true, subtree: true });
    }
    setTimeout(ansRepairScan, 1500);
  } catch (e) {}
  window.__sbAnsRepairScan = function () { ansRepairScan(true); };

  /* z454 share modal: user ordered NO text share. Share opens modal
     with ছবি শেয়ার / PDF শেয়ার / ছবি দেখুন only. Core rendered
     image was blank on his phone, so image is drawn with canvas 2D
     (header + chapter + question + answer). PDF embeds that image.
     Share API fail -> download the file. Never text. */
  function shText(html) {
    var t = String(html == null ? '' : html);
    try { var d = document.createElement('div'); d.innerHTML = t; t = d.textContent || t; } catch (e) {}
    return t.replace(/\n{3,}/g, '\n\n').trim();
  }
  function shareData(act, id, btn) {
    var x = findItem(id);
    var q = '', a = '', ch = '', qHtml = '', aHtml = '';
    if (x) {
      q = shText(x.q); qHtml = String(x.q || ''); ch = shText(x.chapter || '');
      if (act === 'mcqshare' && Array.isArray(x.opts)) {
        a = x.opts.map(function (o, j) { return 'ABCD'[j] + '. ' + shText(o) + (j === x.ans ? ' ✓' : ''); }).join('\n')
          + '\nউত্তর: ' + ('ABCD'[x.ans] || '');
        if (x.exp) a += '\nব্যাখ্যা: ' + shText(x.exp);
      } else { a = shText(x.a); aHtml = String(x.a || ''); }
    }
    var card = btn && btn.closest ? btn.closest('.q') : null;
    if (card && card.querySelector) {
      var qt2 = card.querySelector('.qt'), ae2 = card.querySelector('.a');
      if (qt2 && qt2.innerHTML && String(qt2.innerHTML).indexOf('<') >= 0) qHtml = String(qt2.innerHTML);
      if (ae2 && ae2.innerHTML && String(ae2.innerHTML).indexOf('<') >= 0 && act !== 'mcqshare') aHtml = String(ae2.innerHTML);
      if (!q) { var qt = card.querySelector('.qt'); if (qt) q = shText(qt.textContent); }
      if (!a) { var ae = card.querySelector('.a'); if (ae) a = shText(ae.textContent); }
      if (!ch) { var cn = card.querySelector('.sb-chname'); if (cn) ch = shText(cn.textContent); }
    }
    return { q: q, a: a, ch: ch, qHtml: qHtml, aHtml: aHtml, qEl: card ? card.querySelector('.qt') : null, aEl: (card && act !== 'mcqshare') ? card.querySelector('.a') : null };
  }
  function shWrap(cx, text, maxW) {
    var lines = [];
    String(text || '').split('\n').forEach(function (para) {
      var words = para.split(/\s+/).filter(Boolean), line = '';
      if (!words.length) { lines.push(''); return; }
      words.forEach(function (w) {
        var t = line ? line + ' ' + w : w;
        if (cx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
      });
      if (line) lines.push(line);
    });
    return lines;
  }
  function shCanvas(d) {
    var W = 900, pad = 48, cv = document.createElement('canvas'), cx = cv.getContext && cv.getContext('2d');
    if (!cx) return null;
    var F = '"Hind Siliguri",sans-serif';
    cx.font = '600 34px ' + F; var ql = shWrap(cx, d.q, W - pad * 2);
    cx.font = '400 30px ' + F; var al = shWrap(cx, d.a, W - pad * 2);
    var H = 110 + (d.ch ? 56 : 24) + ql.length * 46 + 30 + 44 + al.length * 42 + 70;
    cv.width = W; cv.height = Math.min(H, 6000); cx = cv.getContext('2d');
    cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, W, cv.height);
    cx.fillStyle = '#2443b8'; cx.fillRect(0, 0, W, 92);
    cx.fillStyle = '#ffffff'; cx.font = '600 36px ' + F;
    cx.fillText('Turing IT Job Solution', pad, 60);
    var y = 92;
    if (d.ch) { cx.fillStyle = '#e9ecfa'; cx.fillRect(pad, y + 18, Math.min(W - pad * 2, cx.measureText(d.ch).width + 90), 44);
      cx.fillStyle = '#2443b8'; cx.font = '500 26px ' + F; cx.fillText(d.ch, pad + 18, y + 49); y += 82; } else y += 30;
    cx.fillStyle = '#191b22'; cx.font = '600 34px ' + F;
    ql.forEach(function (l) { y += 46; cx.fillText(l, pad, y); });
    y += 34; cx.fillStyle = '#1a7f4b'; cx.font = '600 28px ' + F; cx.fillText('উত্তর', pad, y); y += 14;
    cx.strokeStyle = '#2443b8'; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(pad, y); cx.lineTo(pad, Math.min(cv.height - 56, y + al.length * 42 + 16)); cx.stroke();
    cx.fillStyle = '#22242c'; cx.font = '400 30px ' + F;
    al.forEach(function (l) { y += 42; if (y < cv.height - 40) cx.fillText(l, pad + 24, y); });
    return cv;
  }
  /* z457: structured canvas render. On his phone the exact
     foreignObject render fails (taint/blank), and the old flat-text
     fallback merged table cells into running text
     (PointOCROMRFull form...). Parse answer HTML into text/table
     segments and draw table cells row by row with borders/padding,
     exactly as the website table. Used whenever a table is present,
     and as fallback instead of flat text. */
  function shDecode(t) {
    return String(t || '').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'").replace(/&#(\d+);/g, function (m, n) { return String.fromCharCode(+n); });
  }
  function shCellText(html) {
    return shDecode(String(html || '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' '))
      .replace(/[ \t]+/g, ' ').replace(/\n\s+/g, '\n').trim();
  }
  function shSegments(html, plain) {
    var src = String(html || ''), segs = [];
    if (!src || src.indexOf('<') < 0) { if (plain) segs.push({ t: 'text', text: plain }); return segs; }
    var re = /<table[\s\S]*?<\/table>/gi, last = 0, m;
    function pushText(chunk) {
      var txt = shDecode(chunk.replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/(p|div|li|h[1-6])>/gi, '\n').replace(/<li[^>]*>/gi, '• ')
        .replace(/<[^>]+>/g, ' ')).replace(/[ \t]+/g, ' ')
        .replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
      if (txt) segs.push({ t: 'text', text: txt });
    }
    while ((m = re.exec(src))) {
      pushText(src.slice(last, m.index));
      var rows = [], rre = /<tr[\s\S]*?<\/tr>/gi, rm;
      while ((rm = rre.exec(m[0]))) {
        var cells = [], cre = /<(t[dh])[^>]*>([\s\S]*?)<\/\1>/gi, cm;
        while ((cm = cre.exec(rm[0]))) cells.push({ text: shCellText(cm[2]), head: cm[1].toLowerCase() === 'th' });
        if (cells.length) rows.push(cells);
      }
      if (rows.length) segs.push({ t: 'table', rows: rows });
      last = m.index + m[0].length;
    }
    pushText(src.slice(last));
    if (!segs.length && plain) segs.push({ t: 'text', text: plain });
    return segs;
  }
  function shStructuredCanvas(d) {
    var W = 900, pad = 48, cw = W - pad * 2, F = '"Hind Siliguri",sans-serif';
    var qSegs = shSegments(d.qHtml, d.q), aSegs = shSegments(d.aHtml, d.a);
    var cv = document.createElement('canvas'), cx = cv.getContext && cv.getContext('2d');
    if (!cx) return null;
    function segHeight(segs, font, lh) {
      var h = 0;
      segs.forEach(function (s) {
        if (s.t === 'text') { cx.font = font; h += shWrap(cx, s.text, cw).length * lh + 12; }
        else h += shTableLayout(cx, s.rows, cw).height + 16;
      });
      return h;
    }
    var H = 92 + (d.ch ? 82 : 30) + segHeight(qSegs, '600 34px ' + F, 46)
      + 58 + segHeight(aSegs, '400 30px ' + F, 42) + 56;
    cv.width = W; cv.height = Math.min(6000, Math.max(400, H)); cx = cv.getContext('2d');
    cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, W, cv.height);
    cx.fillStyle = '#2443b8'; cx.fillRect(0, 0, W, 92);
    cx.fillStyle = '#ffffff'; cx.font = '600 36px ' + F;
    cx.fillText('Turing IT Job Solution', pad, 60);
    var y = 92;
    if (d.ch) { cx.font = '500 26px ' + F;
      cx.fillStyle = '#e9ecfa'; cx.fillRect(pad, y + 18, Math.min(cw, cx.measureText(d.ch).width + 90), 44);
      cx.fillStyle = '#2443b8'; cx.fillText(d.ch, pad + 18, y + 49); y += 82; } else y += 30;
    function drawSegs(segs, font, lh, color, x0, width) {
      segs.forEach(function (s) {
        if (s.t === 'text') {
          cx.font = font; cx.fillStyle = color;
          shWrap(cx, s.text, width).forEach(function (l) { y += lh; if (y < cv.height - 30) cx.fillText(l, x0, y); });
          y += 12;
        } else { y += 8; y = shDrawTable(cx, s.rows, x0, y, width, F, cv.height); y += 16; }
      });
    }
    drawSegs(qSegs, '600 34px ' + F, 46, '#191b22', pad, cw);
    y += 22; cx.fillStyle = '#1a7f4b'; cx.font = '600 28px ' + F;
    cx.fillText('\u0989\u09a4\u09cd\u09a4\u09b0', pad, y); y += 16;
    var ansTop = y;
    drawSegs(aSegs, '400 30px ' + F, 42, '#22242c', pad + 24, cw - 24);
    cx.strokeStyle = '#2443b8'; cx.lineWidth = 5; cx.beginPath();
    cx.moveTo(pad, ansTop); cx.lineTo(pad, Math.min(cv.height - 40, y)); cx.stroke();
    return cv;
  }
  function shTableLayout(cx, rows, width) {
    var cols = 0; rows.forEach(function (r) { cols = Math.max(cols, r.length); });
    var weights = [];
    for (var c = 0; c < cols; c++) {
      var mx = 4;
      rows.forEach(function (r) { if (r[c]) mx = Math.max(mx, r[c].text.length); });
      weights.push(Math.max(1, Math.sqrt(mx)));
    }
    var sum = weights.reduce(function (s, w) { return s + w; }, 0);
    var widths = weights.map(function (w) { return Math.max(90, Math.floor(width * w / sum)); });
    var scale = width / widths.reduce(function (s, w) { return s + w; }, 0);
    widths = widths.map(function (w) { return Math.floor(w * scale); });
    var F = '"Hind Siliguri",sans-serif', rowH = [], height = 0;
    rows.forEach(function (r, ri) {
      var lines = 1;
      r.forEach(function (cell, ci) {
        cx.font = (cell.head || ri === 0 ? '600' : '400') + ' 26px ' + F;
        lines = Math.max(lines, shWrap(cx, cell.text, widths[ci] - 20).length);
      });
      rowH.push(lines * 34 + 18); height += lines * 34 + 18;
    });
    return { widths: widths, rowH: rowH, height: height };
  }
  function shDrawTable(cx, rows, x0, y0, width, F, maxH) {
    var lay = shTableLayout(cx, rows, width), y = y0;
    rows.forEach(function (r, ri) {
      var x = x0, h = lay.rowH[ri];
      r.forEach(function (cell, ci) {
        var w = lay.widths[ci];
        if (ri === 0 || cell.head) { cx.fillStyle = '#e9ecfa'; cx.fillRect(x, y, w, h); }
        cx.strokeStyle = '#9aa7c7'; cx.lineWidth = 1.5; cx.strokeRect(x, y, w, h);
        cx.font = (cell.head || ri === 0 ? '600' : '400') + ' 26px ' + F;
        cx.fillStyle = '#22242c';
        shWrap(cx, cell.text, w - 20).forEach(function (l, li) {
          var ly = y + 34 + li * 34;
          if (ly < maxH - 20) cx.fillText(l, x + 10, ly);
        });
        x += w;
      });
      y += h;
    });
    return y;
  }
  /* z455: share image/PDF exactly website format -- clone question+
     answer HTML (table/image/flowchart/Boolean as shown) into an
     SVG foreignObject with site card CSS, draw to canvas. Pixel-check
     non-blank; only then canvas-text fallback (never text share). */
  /* z456: copy computed styles inline so table/grid/borders render
     exactly as website (clone CSS classes alone flattened tables). */
  function shStyledHtml(el) {
    try {
      if (!el || !el.cloneNode || typeof getComputedStyle !== 'function' || typeof XMLSerializer === 'undefined') return '';
      var clone = el.cloneNode(true);
      var props = ['display','width','max-width','margin','padding','border','border-collapse','border-spacing','background','background-color','color','font-family','font-size','font-weight','font-style','line-height','text-align','vertical-align','white-space','word-break','overflow-wrap','grid-template-columns','gap','flex-direction','align-items','justify-content'];
      var walk = function (o, c) {
        try { var cs = getComputedStyle(o), st = ''; props.forEach(function (pr) { var v = cs.getPropertyValue ? cs.getPropertyValue(pr) : cs[pr]; if (v) st += pr + ':' + v + ';'; }); if (st) c.setAttribute('style', st); } catch (e) {}
        var oc = o.children || [], cc = c.children || [];
        for (var i = 0; i < oc.length && i < cc.length; i++) walk(oc[i], cc[i]);
      };
      walk(el, clone);
      clone.querySelectorAll && clone.querySelectorAll('script,button').forEach(function (n) { if (n.remove) n.remove(); });
      return new XMLSerializer().serializeToString(clone);
    } catch (e) { return ''; }
  }
  function shExactNode(d) {
    var esc = function (t) { return String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
    var css = '';
    try {
      for (var si = 0; si < document.styleSheets.length; si++) {
        var rules; try { rules = document.styleSheets[si].cssRules; } catch (e) { continue; }
        if (!rules) continue;
        for (var ri = 0; ri < rules.length; ri++) {
          var sel = rules[ri].selectorText || '';
          if (sel.indexOf('.sb-share-img') === 0) css += rules[ri].cssText.replace(/\.sb-share-img ?/g, function (m) { return m.trim() === '.sb-share-img' ? 'body' : ''; }) + '\n';
        }
      }
    } catch (e) {}
    return '<div xmlns="http://www.w3.org/1999/xhtml"><style>' + css + '</style>'
      + '<div class="hd">Turing IT Job Solution</div>'
      + (d.ch ? '<div class="ch">' + esc(d.ch) + '</div>' : '')
      + '<div class="qt">' + (shStyledHtml(d.qEl) || d.qHtml || esc(d.q)) + '</div>'
      + '<div class="al">\u0989\u09a4\u09cd\u09a4\u09b0</div>'
      + '<div class="a">' + (shStyledHtml(d.aEl) || d.aHtml || esc(d.a)) + '</div></div>';
  }
  function shExactCanvas(d, done) {
    try {
      var node = shExactNode(d);
      var probe = document.createElement('div');
      probe.className = 'sb-share-probe';
      probe.innerHTML = node; document.body.appendChild(probe);
      var H = Math.min(6000, Math.max(400, (probe.scrollHeight || 900) + 10));
      if (probe.remove) probe.remove();
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="' + H + '">'
        + '<foreignObject width="100%" height="100%">' + node + '</foreignObject></svg>';
      var url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
      var img = new Image();
      img.onload = function () {
        try {
          var cv = document.createElement('canvas'); cv.width = 900; cv.height = H;
          var cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, 900, H);
          cx.drawImage(img, 0, 0, 900, H); URL.revokeObjectURL(url);
          var px = cx.getImageData(0, 160, 900, Math.min(400, H - 160)).data, dark = 0;
          for (var i = 0; i < px.length; i += 16) if (px[i] < 200 || px[i + 1] < 200 || px[i + 2] < 200) dark++;
          done(dark > 40 ? cv : null);
        } catch (e) { done(null); }
      };
      img.onerror = function () { try { URL.revokeObjectURL(url); } catch (e) {} done(null); };
      img.src = url;
    } catch (e) { done(null); }
  }
  function shPdfBlob(cv) {
    var jpg = cv.toDataURL('image/jpeg', 0.92), b64 = jpg.split(',')[1] || '';
    var bin = atob(b64), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    var pw = 595, ph = Math.round(pw * cv.height / cv.width);
    var objs = [], offsets = [], out = '%PDF-1.4\n';
    function obj(n, body) { objs[n] = body; }
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
    obj(3, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pw + ' ' + ph + '] /Resources << /XObject << /Im 4 0 R >> >> /Contents 5 0 R >>');
    obj(5, null);
    var content = 'q ' + pw + ' 0 0 ' + ph + ' 0 0 cm /Im Do Q';
    var parts = [out];
    for (var n = 1; n <= 5; n++) {
      offsets[n] = parts.reduce(function (s, p) { return s + (typeof p === 'string' ? p.length : p.length); }, 0);
      if (n === 4) {
        parts.push('4 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + cv.width + ' /Height ' + cv.height + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + bytes.length + ' >>\nstream\n');
        parts.push(bytes); parts.push('\nendstream\nendobj\n');
      } else if (n === 5) parts.push('5 0 obj\n<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream\nendobj\n');
      else parts.push(n + ' 0 obj\n' + objs[n] + '\nendobj\n');
    }
    var xrefAt = parts.reduce(function (s, p) { return s + p.length; }, 0);
    var xref = 'xref\n0 6\n0000000000 65535 f \n';
    for (var k = 1; k <= 5; k++) xref += ('0000000000' + offsets[k]).slice(-10) + ' 00000 n \n';
    parts.push(xref + 'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xrefAt + '\n%%EOF');
    return new Blob(parts, { type: 'application/pdf' });
  }
  function shDownload(blob, name, note) {
    try {
      var u = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = u; a.download = name; document.body.appendChild(a); a.click();
      if (a.remove) a.remove(); setTimeout(function () { try { URL.revokeObjectURL(u); } catch (e) {} }, 4000);
      if (note) note.textContent = 'ডাউনলোড হচ্ছে: ' + name;
    } catch (e) { if (note) note.textContent = 'শেয়ার করা যায়নি, আবার চেষ্টা করো'; }
  }
  function shShareFile(blob, name, note) {
    var file = null;
    try { file = new File([blob], name, { type: blob.type }); } catch (e) {}
    if (file && navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
      navigator.share({ files: [file] }).catch(function (e) {
        if (e && e.name === 'AbortError') return;
        shDownload(blob, name, note);
      });
    } else shDownload(blob, name, note);
  }
  function shareModal(act, id, btn) {
    var d = shareData(act, id, btn); if (!d.q) return;
    var old = document.getElementById('shmod'); if (old && old.remove) old.remove();
    var cv = null;
    var m = document.createElement('div'); m.id = 'shmod';
    m.className = 'sb-share-modal';
    var box = document.createElement('div');
    box.className = 'sb-share-box';
    box.oncontextmenu = function (e) { if (e && e.preventDefault) e.preventDefault(); return false; };
    var head = document.createElement('div');
    head.className = 'sb-share-head';
    var ttl = document.createElement('b'); ttl.textContent = 'উত্তর শেয়ার করুন';
    ttl.className = 'sb-share-ttl';
    /* z457: × was invisible (white box) -- core button colour won.
       Explicit dark colour/bg/border so it shows in every theme. */
    var x = document.createElement('button'); x.textContent = '✕'; x.setAttribute('aria-label', 'বন্ধ');
    x.className = 'sb-share-x';
    x.addEventListener('click', function () { m.remove(); });
    head.appendChild(ttl); head.appendChild(x); box.appendChild(head);
    var pv = document.createElement('div'); pv.id = 'shpv';
    pv.className = 'sb-share-pv';
    pv.oncontextmenu = box.oncontextmenu;
    box.appendChild(pv);
    /* z457: table present -> structured cell-by-cell canvas (exact
       foreignObject fails on his phone and flat fallback merged
       cells). No table -> exact render, structured fallback. */
    var hasTable = /<table/i.test(String(d.aHtml || '') + String(d.qHtml || ''));
    var renderDone = function (exact) {
      cv = exact || shStructuredCanvas(d) || shCanvas(d);
      if (cv && pv.appendChild) { var img = document.createElement('img'); img.src = cv.toDataURL('image/png');
        img.draggable = false;
        img.className = 'sb-share-img';
        pv.appendChild(img); }
    };
    if (hasTable) renderDone(shStructuredCanvas(d));
    else shExactCanvas(d, renderDone);
    var note = document.createElement('div'); note.id = 'shnote';
    note.className = 'sb-share-note'; box.appendChild(note);
    var row = document.createElement('div');
    row.className = 'sb-share-row';
    function mkBtn(label, primary, fn) {
      var b = document.createElement('button'); b.textContent = label;
      b.className = 'sb-share-btn ' + (primary ? 'sb-share-primary' : 'sb-share-ghost');
      b.addEventListener('click', fn); row.appendChild(b); return b;
    }
    mkBtn('📤 ছবি শেয়ার', true, function () {
      if (!cv) { note.textContent = 'ছবি তৈরি হচ্ছে, একটু পরে আবার চাপো'; return; }
      if (cv.toBlob) cv.toBlob(function (b) { if (b) shShareFile(b, 'turing-question.png', note); }, 'image/png');
      else { var bin = atob(cv.toDataURL('image/png').split(',')[1]); var by = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) by[i] = bin.charCodeAt(i);
        shShareFile(new Blob([by], { type: 'image/png' }), 'turing-question.png', note); }
    });
    mkBtn('📤 PDF শেয়ার', true, function () {
      if (!cv) { note.textContent = 'ছবি তৈরি হচ্ছে, একটু পরে আবার চাপো'; return; }
      try { shShareFile(shPdfBlob(cv), 'turing-question.pdf', note); }
      catch (e) { note.textContent = 'PDF বানানো যায়নি, আবার চেষ্টা করো'; }
    });
    mkBtn('🖼 ছবি দেখুন', false, function () {
      if (!cv) return;
      try { var w = window.open(cv.toDataURL('image/png'), '_blank'); if (!w) note.textContent = 'উপরের ছবিটাই preview'; }
      catch (e) { note.textContent = 'উপরের ছবিটাই preview'; }
    });
    box.appendChild(row); m.appendChild(box); document.body.appendChild(m);
  }
  document.addEventListener('click', function (ev) {
    var t = ev && ev.target;
    var btn = t && t.closest ? t.closest('button[data-act]') : null;
    if (!btn && t && t.getAttribute && t.getAttribute('data-act')) btn = t;
    if (!btn) return;
    var act = btn.getAttribute ? btn.getAttribute('data-act') : (btn.dataset && btn.dataset.act);
    if (act !== 'share' && act !== 'mcqshare') return;
    var id = btn.getAttribute ? btn.getAttribute('data-id') : (btn.dataset && btn.dataset.id);
    if (ev.preventDefault) ev.preventDefault();
    if (ev.stopPropagation) ev.stopPropagation();
    if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
    /* z479 user rule: Read mark না হলে share করা যাবে না. Written card
       Read button marked = class on / aria-pressed true. MCQ has no Read
       button; answered option (on/correct/wrong) is its read state.
       Blocked: clear message, no modal. Marked: modal as before. */
    var card = btn.closest ? (btn.closest('.q') || btn.closest('.mcq-card')) : null;
    var readBtn = card && card.querySelector ? card.querySelector('button[data-act="read"],.sb-mread') : null;
    var marked = false;
    /* z516: on class is truth; aria-pressed can be stale between
       paints after unmark and wrongly allowed share */
    if (readBtn) marked = !!(readBtn.classList && readBtn.classList.contains('on'));
    else if (card && card.querySelector)
      marked = !!card.querySelector('.opt.on,.opt.correct,.opt.wrong,.opt[aria-pressed="true"],.mcq-opt.correct,.mcq-opt.wrong');
    else marked = true;
    if (!marked) {
      try { alert('\u0986\u0997\u09c7 \u2713 Read mark \u0995\u09b0\u09cb, \u09a4\u09be\u09b0\u09aa\u09b0 share \u0995\u09b0\u09be \u09af\u09be\u09ac\u09c7'); } catch (e) {}
      return;
    }
    var sitem = id != null ? findItem(id) : null;
    if (sitem && sitem.__sbId && !(Array.isArray(sitem.opts) ? Number.isFinite(Number(sitem.ans)) : sitem.a)) {
      fetchAnswer(sitem).then(function () {
        var ae = card && card.querySelector ? card.querySelector('.a') : null;
        if (ae && sitem.a) ae.innerHTML = sitem.a;
        shareModal(act, id, btn);
      }).catch(function () { shareModal(act, id, btn); });
    } else shareModal(act, id, btn);
  }, true);

  /* z453: core payload style injected after head style won equal-specificity
     rules on phone (কম/বেশি সময় white strip pseudo, big star/share circles).
     Re-assert as LAST body style with higher specificity. */
  /* design: css/design.css (sb453 rules) */
  /* z461/z462 test-only Filter button + bottom sheet (user order 2026-12-31).
     Page-top Filter button; tap opens fixed bottom-sheet overlay, homepage
     not pushed down. Sheet MOVES the existing toolbar/reset/time-clear
     nodes in (same ids, same handlers, no clones, no duplicate ids) and
     returns them to their exact original place on close.
     z468 search step 1 (user order 2026-12-31): the EXISTING keyword
     search nodes (#s input + suggestion element below it + #chips tag
     chips, contiguous siblings in the sidebar sp-search panel) are MOVED
     into the same page-top row beside the Filter button, sticky on
     scroll. Same nodes/ids/handlers, no new search logic, no duplicate
     #s, sidebar panel no longer holds the search. Voice search module
     and module/general search untouched; NO unified search. */
  try {
    var sbFilterMoves = null;
    function sbFilterCss() {} /* design: css/design.css */
    function sbFilterSheet() {
      var sheet = document.getElementById('sbFilterSheet');
      if (sheet) return sheet;
      sheet = document.createElement('div'); sheet.id = 'sbFilterSheet'; sheet.hidden = true;
      var back = document.createElement('div'); back.className = 'sb-fs-back';
      back.addEventListener('click', sbFilterClose);
      var panel = document.createElement('div'); panel.className = 'sb-fs-panel';
      var head = document.createElement('div'); head.className = 'sb-fs-head';
      var title = document.createElement('b'); title.textContent = '🎚️ ফিল্টার';
      var close = document.createElement('button'); close.id = 'sbFilterClose'; close.type = 'button';
      close.textContent = '✕'; close.setAttribute('aria-label', 'বন্ধ করুন');
      close.addEventListener('click', sbFilterClose);
      head.appendChild(title); head.appendChild(close);
      var bodyEl = document.createElement('div'); bodyEl.id = 'sbFilterBody';
      var foot = document.createElement('div'); foot.id = 'sbFilterFoot';
      var done = document.createElement('button'); done.id = 'sbFilterDone'; done.type = 'button';
      done.textContent = 'হয়ে গেছে';
      done.addEventListener('click', sbFilterClose);
      panel.appendChild(head); panel.appendChild(bodyEl); panel.appendChild(foot); panel.appendChild(done);
      sheet.appendChild(back); sheet.appendChild(panel);
      document.body.appendChild(sheet);
      return sheet;
    }
    function sbFilterOpen() {
      sbFilterCss();
      var sheet = sbFilterSheet();
      var bodyEl = document.getElementById('sbFilterBody');
      var foot = document.getElementById('sbFilterFoot');
      if (!bodyEl || !foot) return;
      sbFilterMoves = [];
      var mcqPanel = document.getElementById('mcqPanel');
      var isMcq = !!(mcqPanel && !mcqPanel.hidden);
      var bookBar = document.getElementById('bookToolbar');
      var mcqBar = (document.querySelectorAll('.mcq-toolbar') || [])[0] || null;
      /* z462: move ONLY the active module toolbar. z461 moved both and
         hid one with [hidden], but the sheet CSS display:flex!important
         overrode [hidden], so Written+MCQ controls stacked together. */
      [[isMcq ? mcqBar : bookBar, bodyEl, true],
       [document.getElementById('rf'), foot, true],
       [document.getElementById('cleartimes'), foot, true]].forEach(function (item) {
        var el = item[0]; if (!el || !el.parentElement) return;
        sbFilterMoves.push({ el: el, parent: el.parentElement, next: el.nextSibling || null, hidden: !!el.hidden });
        el.hidden = !item[2];
        item[1].appendChild(el);
        if (el.querySelectorAll) el.querySelectorAll('select').forEach(function (sel) {
          var opts = sel.options || [];
          var blank = !opts.length || ![].some.call(opts, function (o) { return String(o.textContent || o.text || '').trim(); });
          if (blank && !sel.hidden) { sel.hidden = true; sbFilterMoves.push({ el: sel, parent: null, next: null, hidden: false }); }
        });
      });
      sbChapterNorm(document.getElementById('ch'));
      sbChapterNorm(document.getElementById('mcqCh'));
      /* z469: paint chapter options ONCE before sheet shows, then freeze */
      try { fillChapters(document.getElementById('ch'), 'written'); } catch (e) {}
      try { fillChapters(document.getElementById('mcqCh'), 'mcq'); } catch (e) {}
      sbSheetOpen = true;
      sheet.hidden = false;
      if (document.body.classList && !document.body.classList.contains('sb-noscroll')) document.body.classList.add('sb-noscroll');
    }
    function sbFilterClose() {
      var sheet = document.getElementById('sbFilterSheet');
      if (sbFilterMoves) {
        sbFilterMoves.forEach(function (m) {
          m.el.hidden = m.hidden;
          if (m.parent && m.parent.appendChild) {
            if (m.next && m.next.parentElement === m.parent && m.parent.insertBefore) m.parent.insertBefore(m.el, m.next);
            else m.parent.appendChild(m.el);
          }
        });
        sbFilterMoves = null;
      }
      if (sheet) sheet.hidden = true;
      sbSheetOpen = false; /* z469: background repaint resumes */
      if (document.body && document.body.classList && document.body.classList.contains('sb-noscroll')) document.body.classList.remove('sb-noscroll');
      sbFilterMark();
    }
    function sbFilterMark() {
      var btn = document.getElementById('sbFilterBtn'); if (!btn) return;
      var active = false;
      ['ch', 'df', 'st', 'mcqCh', 'mcqDiff', 'mcqSt'].forEach(function (id) {
        var s = document.getElementById(id); if (!s) return;
        var v = String(s.value == null ? '' : s.value);
        if (v && v !== '0' && v !== '-1' && v !== 'all') active = true;
      });
      btn.textContent = active ? '🎚️ Filter ●' : '🎚️ Filter';
    }
    /* z468: move existing #s + contiguous suggestion/#chips siblings
       (stop at iconrow/toolbars/buttons) into the sticky row. Idempotent:
       once #s lives in the wrap this is a no-op, so the MutationObserver
       re-checks never duplicate or re-move it. If the payload rebuilds
       #s in the sidebar later, the observer moves the fresh node again. */
    function sbSearchMove() {
      var btn = document.getElementById('sbFilterBtn');
      var s = document.getElementById('s');
      if (!btn || !btn.parentElement || !s) return;
      var wrap = document.getElementById('sbSearchWrap');
      if (wrap && s.parentElement === wrap) {
        /* late-created suggestion/#chips left in the sidebar panel by a
           core repaint still belongs under the moved input */
        var panel = document.getElementById('sp-search');
        if (panel && panel.children) [].slice.call(panel.children).forEach(function (el) {
          if (el.id === 'chips' || /sug|kw/i.test(String(el.id || '') + ' ' + String(el.className || '')))
            wrap.appendChild(el);
        });
        return;
      }
      if (!wrap) {
        wrap = document.createElement('div'); wrap.id = 'sbSearchWrap';
        btn.parentElement.insertBefore(wrap, btn);
      }
      var stopIds = { rf: 1, cleartimes: 1, helpBtn: 1, mcqBtn: 1, bookBtn: 1,
        bookToolbar: 1, sideFiltersWritten: 1, sideFiltersMcq: 1,
        sideProgressWritten: 1, sideProgressMcq: 1, sideFilterHint: 1 };
      var node = s, moved = 0;
      while (node && moved < 6) {
        var next = node.nextSibling;
        var cls = String(node.className || '');
        if (node !== s && (stopIds[node.id] ||
            /(^|\s)(iconrow|book-toolbar|mcq-toolbar|sp-title|side-bucket)(\s|$)/.test(cls) ||
            (node.querySelector && node.querySelector('#rf')))) break;
        wrap.appendChild(node);
        moved++;
        if (node.id === 'chips') break;
        node = next;
        if (node && node.nodeType && node.nodeType !== 1) node = node.nextSibling;
      }
    }
    function sbFilterEnsureBtn() {
      if (!document.body) return;
      if (document.getElementById('sbFilterBtn')) { sbSearchMove(); return; }
      var anchor = document.getElementById('secTabs') || document.getElementById('subTabs');
      if (!anchor || !anchor.parentElement) return;
      sbFilterCss();
      var row = document.createElement('div'); row.className = 'sb-filter-row';
      var btn = document.createElement('button'); btn.id = 'sbFilterBtn'; btn.type = 'button';
      btn.textContent = '🎚️ Filter';
      btn.addEventListener('click', sbFilterOpen);
      row.appendChild(btn);
      if (anchor.nextSibling && anchor.parentElement.insertBefore) anchor.parentElement.insertBefore(row, anchor.nextSibling);
      else anchor.parentElement.appendChild(row);
      sbFilterMark();
      sbSearchMove();
    }
    document.addEventListener('keydown', function (ev) {
      if (ev && ev.key === 'Escape') sbFilterClose();
    });
    document.addEventListener('change', function (ev) {
      var t = ev && ev.target;
      if (t && ['ch', 'df', 'st', 'mcqCh', 'mcqDiff', 'mcqSt'].indexOf(t.id) >= 0) sbFilterMark();
    });
    sbFilterEnsureBtn();
    if (typeof MutationObserver !== 'undefined' && document.body) {
      new MutationObserver(function (recs) { if (sbFrozen()) return;
        var need=!recs||!recs.length||recs.some(function(r){return [].slice.call(r.addedNodes||[]).some(function(n){return n&&(n.id==='sbFilterBtn'||(n.querySelector&&n.querySelector('#sbFilterBtn,.mcq-toolbar,.book-toolbar')));});});
        if(need) sbFilterEnsureBtn(); }) /* z469 */
        .observe(document.body, { childList: true, subtree: true });
    }

    /* z482 unfold selector: design/layout only. Existing section
       buttons keep ids/handlers/counts; this only toggles body classes
       that show/hide their existing containers, one level per tap.
       No observer/interval: state changes only on the tap itself. */
        /* z487: unfold design CSS lives in index.html <style id="sb-tree-css"> (design place); loader keeps only toggle wiring. */
    function sbTreeCss() {}
    function sbTreeMode() {
      var web = document.getElementById('subWebsite');
      return (web && !web.hidden) ? 'mcq' : 'written';
    }
    var sbTreeOpenMode = null, sbTreePrevOpen = false;
    function sbTreeApply() {
      if (!document.body) return;
      var b = document.body.classList;
      if (sbTreeOpenMode) b.add('sb-tree-open'); else b.remove('sb-tree-open');
      if (sbTreeOpenMode === 'written' && sbTreePrevOpen) b.add('sb-tree-prev');
      else b.remove('sb-tree-prev');
    }
    function sbTreeEnsure() {
      if (!document.body) return;
      sbTreeCss();
      /* z483: tag the real row container. Buttons may be siblings in
         one container, or each wrapped in its own cell under a common
         parent -- handle both, else each wrapper stays full-width. */
      function sbTagRow(ids, cls) {
        var btns = ids.map(function (id) { return document.getElementById(id); })
                      .filter(function (b) { return b && b.parentElement; });
        if (!btns.length) return;
        var parents = [];
        btns.forEach(function (b) { if (parents.indexOf(b.parentElement) < 0) parents.push(b.parentElement); });
        if (parents.length === 1) { if(!parents[0].classList.contains(cls))parents[0].classList.add(cls); return; }
        var gp = parents[0].parentElement;
        if (gp && parents.every(function (p) { return p.parentElement === gp; })) {
          if(!gp.classList.contains(cls))gp.classList.add(cls);
          parents.forEach(function (p) { if(!p.classList.contains('sb-tree-cell'))p.classList.add('sb-tree-cell'); });
        } else {
          parents.forEach(function (p) { if(!p.classList.contains(cls))p.classList.add(cls); });
        }
      }
      sbTagRow(['subPy', 'subCm', 'subWebsite'], 'sb-tree-l1');
      sbTagRow(['secEx', 'secCh'], 'sb-tree-l2');
      var swM = document.getElementById('swMcq');
      if (swM && swM.parentElement) {
        [].slice.call(swM.parentElement.children || []).forEach(function (b) {
          if (b === swM || /written/i.test(String(b.textContent || ''))) {
            if (!b.classList.contains('sb-mode-btn')) b.classList.add('sb-mode-btn');
            if (b !== swM && !b.classList.contains('sb-mode-wbtn')) b.classList.add('sb-mode-wbtn');
          }
        });
      }
      var mode = sbTreeMode(), want = mode === 'mcq' ? 'sb-mode-m' : 'sb-mode-w',
          drop = mode === 'mcq' ? 'sb-mode-w' : 'sb-mode-m';
      if (!document.body.classList.contains(want)) document.body.classList.add(want);
      if (document.body.classList.contains(drop)) document.body.classList.remove(drop);
    }
    document.addEventListener('click', function (ev) {
      var t = ev && ev.target;
      var btn = t && t.closest ? t.closest('button') : null;
      if (!btn || !document.body) return;
      var isW = btn.id === 'swWritten' || btn.classList.contains('sb-mode-wbtn') ||
                (/written/i.test(String(btn.textContent || '')) && btn.id !== 'swMcq' &&
                 btn.parentElement && document.getElementById('swMcq') &&
                 btn.parentElement === document.getElementById('swMcq').parentElement);
      var isM = btn.id === 'swMcq';
      if (!isW && !isM && ['subPy', 'subCm', 'subWebsite', 'secEx', 'secCh'].indexOf(btn.id) < 0) return;
      sbTreeEnsure();
      var mode = sbTreeMode(), stop = false;
      if (isW) {
        if (mode === 'written') {
          /* already Written: tap only toggles the tree, no core
             re-switch/re-render (that was the slow part) */
          sbTreeOpenMode = sbTreeOpenMode === 'written' ? null : 'written';
          sbTreePrevOpen = false; stop = true;
        } else { sbTreeOpenMode = 'written'; sbTreePrevOpen = false; }
      } else if (isM) {
        if (mode === 'mcq') {
          sbTreeOpenMode = sbTreeOpenMode === 'mcq' ? null : 'mcq';
          sbTreePrevOpen = false; stop = true;
        } else { sbTreeOpenMode = 'mcq'; sbTreePrevOpen = false; }
      } else if (btn.id === 'subPy' && mode === 'written') {
        sbTreeOpenMode = 'written';
        sbTreePrevOpen = !sbTreePrevOpen;
        /* Previous already selected: toggle only, no refetch */
        if (btn.classList.contains('on')) stop = true;
      } else {
        sbTreeOpenMode = null; sbTreePrevOpen = false;
      }
      sbTreeApply();
      if (stop && ev.stopPropagation) ev.stopPropagation();
      if (stop && ev.preventDefault) ev.preventDefault();
      /* core may repaint containers on a real switch: retag once,
         next microtask -- no observer, no interval, no polling */
      if (typeof queueMicrotask !== 'undefined')
        queueMicrotask(function () { sbTreeEnsure(); sbTreeApply(); });
    }, true);
    sbTreeEnsure();
    /* z469 keyword chips expanded (user: exam/chapter related keyword
       আরও বেশি): core render paints only top-14 tags of the LOADED
       subset. Static count-backed map from the actual dataset
       (Written tags 49 distinct, Exam Wise exam names, per-chapter
       tags, Custom tags) -- every chip has real questions behind it,
       count shown. Chip click = existing core #tag filter unchanged.
       Core render overwrites #chips; observer repaints expanded set,
       sig-guarded, frozen while sheet open (blink fix). */
    var SB_CHIPS = {"py": [["networking", 180], ["programming", 134], ["data-structures", 122], ["database", 119], ["algorithms", 114], ["security", 112], ["data-communication", 94], ["operating-system", 91], ["architecture", 86], ["software-engineering", 81], ["digital-logic", 71], ["cloud", 70], ["electronics", 63], ["ai-ml", 58], ["tree", 54], ["subnet", 51], ["sql", 44], ["transaction", 42], ["web", 37], ["java", 27], ["compiler", 27], ["stack", 25], ["graph", 25], ["queue", 23], ["fundamentals", 22], ["cache", 19], ["e-commerce", 19], ["tcp", 17], ["testing", 17], ["index", 15], ["hash", 15], ["deadlock", 15], ["osi", 15], ["pointer", 14], ["heap", 13], ["encryption", 13]], "cm": [["security", 105], ["database", 60], ["sql", 42], ["cryptography", 23], ["programming", 23], ["algorithms", 19], ["networking", 18], ["operating-system", 17], ["web", 15], ["cloud", 15], ["group-by", 14], ["java", 14], ["digital-logic", 13], ["data-structures", 12], ["software-engineering", 12], ["ai-ml", 12], ["architecture", 11], ["data-communication", 11], ["compiler", 10], ["window", 9], ["cte", 9], ["electronics", 8], ["aggregate", 7], ["fundamentals", 6]], "ex": [["45th BCS", 38], ["BPSC", 29], ["Combined Bank", 29], ["ICT 2024", 25], ["BPSC AP 2021", 25], ["CSE 2024", 21], ["17th NTRCA(ICT) 2023", 24], ["17th NTRCA(CSE) 2023", 20], ["BPSC AP 2023", 19], ["ADA 2022", 17], ["AP 2022", 17], ["BPSC SAE 2021", 13], ["BCC AP 2023", 12], ["BPSC AME 2021", 14], ["RAKUB NSE 2021", 11], ["Combined Bank SO(IT) 2023", 10], ["Combined Bank Officer(IT) 2023", 10], ["JAM 2022", 9], ["ICT Ministry AP 2017", 9], ["45th BCS (General)", 8], ["38th BCS", 8], ["BTCL", 8], ["SO(IT) 2024", 8], ["BRiCM AME 2024", 8], ["Rupali Bank ANE 2023", 7], ["40th BCS 2021", 8], ["Combined Bank AME/AHE 2023", 7], ["BPSC ANE 2020", 7], ["40th BCS 2020", 8], ["BPSC ME 2021", 7], ["SPCBL AME 2021", 8], ["AME/AE(IT) 2024", 7], ["MM AP 2017", 6], ["RAKUB ANSE 2023", 6], ["Officer(IT) 2020", 6], ["18th NTRCA School 2024", 5]], "ch": {"1": [["fundamentals", 22], ["transaction", 1]], "2": [["architecture", 86], ["cache", 12], ["pipeline", 7], ["index", 5], ["raid", 5], ["transaction", 2], ["pointer", 1], ["stack", 1]], "3": [["programming", 134], ["java", 25], ["pointer", 8], ["sorting", 1], ["stack", 1], ["transaction", 1]], "4": [["data-structures", 122], ["tree", 31], ["queue", 21], ["stack", 20], ["heap", 10], ["bst", 8], ["hash", 5], ["pointer", 4], ["graph", 2], ["index", 1]], "5": [["algorithms", 114], ["graph", 17], ["tree", 12], ["sorting", 7], ["heap", 3], ["bst", 2], ["stack", 2], ["queue", 1]], "6": [["database", 119], ["sql", 39], ["transaction", 15], ["join", 8], ["index", 6], ["normalization", 6], ["hash", 4], ["tree", 4], ["deadlock", 2], ["graph", 1], ["pointer", 1], ["raid", 1]], "7": [["operating-system", 91], ["deadlock", 13], ["graph", 2], ["index", 2], ["cache", 1], ["queue", 1], ["transaction", 1], ["virtualization", 1]], "8": [["data-communication", 94], ["index", 1]], "9": [["networking", 180], ["subnet", 51], ["tcp", 17], ["osi", 14], ["dhcp", 8], ["dns", 8], ["udp", 5], ["cache", 3], ["firewall", 3], ["encryption", 1], ["transaction", 1], ["tree", 1]], "10": [["digital-logic", 71]], "11": [["electronics", 63]], "12": [["security", 112], ["encryption", 11], ["hash", 6], ["rsa", 6], ["firewall", 5], ["sql", 5], ["transaction", 3], ["dhcp", 2], ["dns", 2], ["cache", 1], ["join", 1], ["testing", 1]], "13": [["software-engineering", 81], ["testing", 14], ["agile", 6], ["pipeline", 2], ["transaction", 2], ["graph", 1]], "14": [["web", 37], ["dns", 2], ["java", 2], ["firewall", 1], ["testing", 1], ["tree", 1]], "15": [["cloud", 70], ["raid", 6], ["virtualization", 6], ["cache", 2], ["pipeline", 2], ["transaction", 2], ["encryption", 1], ["osi", 1]], "16": [["ai-ml", 58], ["transaction", 9], ["graph", 2], ["tree", 2], ["pipeline", 1], ["testing", 1]], "17": [["e-commerce", 19], ["transaction", 5]], "18": [["compiler", 27], ["tree", 3], ["stack", 1]]}, "cmch": {"19": [["security", 12], ["authentication", 2], ["fundamentals", 2], ["aaa", 1], ["access-control", 1], ["cia", 1], ["digital-signature", 1], ["least-privilege", 1], ["mfa", 1], ["non-repudiation", 1], ["risk", 1]], "20": [["cryptography", 23], ["security", 15], ["hash", 4], ["encryption", 3], ["des", 2], ["digital-signature", 2], ["aes", 1], ["certificate", 1], ["diffie-hellman", 1], ["ecc", 1], ["hmac", 1], ["password", 1], ["pki", 1], ["rsa", 1]], "21": [["security", 24], ["malware", 4], ["dos", 2], ["phishing", 2], ["social-engineering", 2], ["apt", 1], ["arp", 1], ["botnet", 1], ["brute-force", 1], ["ddos", 1], ["dns", 1], ["hacker", 1], ["hijacking", 1], ["insider", 1], ["kill-chain", 1], ["mitm", 1], ["password", 1], ["pentest", 1], ["ransomware", 1], ["replay", 1], ["revision", 1], ["rootkit", 1], ["session", 1], ["sniffing", 1], ["spoofing", 1], ["spyware", 1], ["tcp", 1], ["trojan", 1], ["virus", 1], ["worm", 1], ["zero-day", 1]], "22": [["security", 12], ["tls", 3], ["ipsec", 2], ["ports", 2], ["protocols", 2], ["ssl", 2], ["wifi", 2], ["authentication", 1], ["evil-twin", 1], ["https", 1], ["kerberos", 1], ["network-security", 1], ["ssh", 1], ["telnet", 1], ["vpn", 1], ["web", 1], ["wpa", 1]], "23": [["security", 15], ["web", 14], ["xss", 3], ["csrf", 2], ["sql-injection", 2], ["clickjacking", 1], ["command-injection", 1], ["directory-traversal", 1], ["file-upload", 1], ["idor", 1], ["ldap", 1], ["owasp", 1], ["rce", 1], ["sql", 1], ["ssrf", 1], ["xxe", 1]], "24": [["security", 14], ["firewall", 5], ["ids", 2], ["dmz", 1], ["honeypot", 1], ["ips", 1], ["non-repudiation", 1], ["ports", 1], ["proxy", 1], ["snort", 1], ["tools", 1], ["vpn", 1], ["waf", 1]], "25": [["security", 13], ["session", 3], ["access-control", 2], ["monitoring", 2], ["server", 2], ["audit", 1], ["authentication", 1], ["backup", 1], ["cookie", 1], ["hardening", 1], ["incident-response", 1], ["jwt", 1], ["mfa", 1], ["pam", 1], ["patch", 1], ["pentest", 1], ["siem", 1], ["vulnerability", 1]], "26": [["sql", 41], ["database", 36], ["group-by", 14], ["cte", 9], ["window", 9], ["aggregate", 7], ["date", 6], ["subquery", 6], ["having", 4], ["join", 4], ["lag", 3], ["order-by", 3], ["ntile", 1], ["rank", 1], ["row-number", 1], ["where", 1]], "27": [["fundamentals", 4]], "28": [["architecture", 11]], "29": [["digital-logic", 13]], "30": [["programming", 23]], "31": [["java", 14]], "32": [["compiler", 10]], "33": [["data-structures", 12]], "34": [["algorithms", 19]], "35": [["database", 24]], "36": [["operating-system", 17]], "37": [["networking", 18]], "38": [["data-communication", 11]], "39": [["electronics", 8]], "40": [["software-engineering", 12]], "41": [["cloud", 15]], "42": [["ai-ml", 12]], "43": [["e-commerce", 2]]}, "exch": {"1": [["BPSC", 9], ["ICT 2024", 6], ["ADA 2022", 5], ["45th BCS (General)", 4], ["AP 2022", 4], ["MM AP 2017", 4], ["38th BCS", 3], ["40th BCS 2021", 3], ["BB AME 2016", 3], ["Combined Bank SO(IT) 2023", 3], ["ICT Ministry AP 2017", 3], ["18th NTRCA School 2024", 2], ["45th BCS", 2], ["BITAC AP 2023", 2], ["BKKB AP 2017", 2], ["Combined Bank AME/AHE 2023", 2]], "2": [["17th NTRCA(ICT) 2023", 4], ["BPSC AP", 3], ["17th NTRCA(CSE) 2023", 2], ["45th BCS", 2], ["AP 2022", 2], ["BBL AM (ICT) 2019", 2], ["BCPSC AP 2018", 2], ["BPSC ADA", 2], ["BPSC ANE 2020", 2], ["BPSC AP 2022", 2], ["BPSC AP 2023", 2], ["17th NTRCA(ICT) 2023; BPSC ADA", 1], ["17th NTRCA(ICT) 2023; NU AP 2020", 1], ["40th BCS", 1], ["40th BCS 2020", 1], ["45th BCS ICT 2024", 1]], "3": [["Combined Bank", 4], ["BPSC AP 2021", 3], ["17th NTRCA(CSE) 2023", 2], ["AP 2022", 2], ["AP 2024", 2], ["BCC AP 2023", 2], ["BPSC", 2], ["PBL SO 2018", 2], ["(ICT) 2023", 1], ["17th NTRCA(CSE)", 1], ["17th NTRCA(ICT) 2023", 1], ["17th NTRCA(ICT) 2023; Bank SO(AME)", 1], ["40th BCS 2020", 1], ["40th BCS 2021", 1], ["45th BCS CSE 2024", 1], ["45th BCS CSE 2024; Bank SO(AME) 2021", 1]], "4": [["45th BCS", 9], ["17th NTRCA(CSE) 2023", 7], ["CSE 2024", 7], ["17th NTRCA(ICT) 2023", 4], ["BPSC AP 2021", 4], ["BPSC AP 2023", 4], ["BNPS AP 2017", 3], ["BPSC", 3], ["45th BCS CSE 2024", 2], ["ADA 2022", 2], ["BCC AP 2023", 2], ["BPSC AME 2021", 2], ["BPSC SAE 2021", 2], ["BUET M.Sc. April 2017", 2], ["Combined Bank", 2], ["DBBL PO 2017", 2]], "5": [["ADA 2022", 4], ["Combined Bank", 4], ["17th NTRCA(ICT) 2023", 3], ["BPSC", 3], ["Combined 2 bank", 3], ["45th BCS", 2], ["AP 2022", 2], ["BKKB AP 2017", 2], ["BPSC AP 2021", 2], ["BPSC ME 2021", 2], ["BPSC SAE 2021", 2], ["ICT 2024", 2], ["Officer(IT) 2020", 2], ["17th NTRCA(CSE) 2023", 1], ["17th NTRCA(ICT", 1], ["38th BCS", 1]], "6": [["RAKUB NSE 2021", 11], ["BPSC AP 2021", 9], ["Combined Bank Officer(IT) 2023", 6], ["BPSC", 5], ["BPSC AP 2023", 5], ["Combined Bank", 5], ["RAKUB ANSE 2023", 5], ["BCC AP 2023", 4], ["BRiCM AME 2024", 4], ["BTCL AM (Technical) 2021", 4], ["SPARRSO 2020", 4], ["17th NTRCA(CSE) 2023", 3], ["17th NTRCA(ICT) 2023", 3], ["40th BCS 2021", 3], ["45th BCS", 3], ["AE 2022", 3]], "7": [["17th NTRCA(ICT) 2023", 6], ["Combined Bank", 5], ["45th BCS", 4], ["BPSC AME 2021", 4], ["BPSC AP 2023", 4], ["RAKUB ME 2021", 4], ["17th NTRCA(CSE) 2023", 3], ["BCC Programmer 2019", 3], ["BTCL", 3], ["ICT 2024", 3], ["38th BCS", 2], ["ADBA 2024", 2], ["AM (ICT) 2022", 2], ["AME/AE(IT) 2024", 2], ["BB AME 2019", 2], ["BPSC AP 2021", 2]], "8": [["45th BCS", 7], ["CSE 2024", 4], ["BPSC AP 2021", 3], ["BRiCM AME 2024", 3], ["ICT 2024", 3], ["18th NTRCA School 2024", 2], ["ADA 2022", 2], ["ADBA 2024", 2], ["BPSC", 2], ["BPSC AME 2021", 2], ["DPDC 2020", 2], ["JAM 2022", 2], ["MRA SCO 2023", 2], ["NPCNL", 2], ["38th BCS", 1], ["AME/AE(IT) 2024", 1]], "9": [["45th BCS", 3], ["BUET M.Sc. CSE April 2017", 2], ["Combined Bank", 2], ["CSE 2024", 2], ["SO(IT) 2024", 2], ["SPCBL AME 2021", 2], ["BB AME 2017", 1], ["BUET M.Sc. CSE October 2017", 1], ["BUET M.Sc. CSE October-2015", 1], ["BUET M.Sc. CSE October2017", 1], ["BUET M.Sc. October 2015", 1], ["Combined Bank SO(IT) 2023", 1], ["ICT 2024", 1], ["ICT 2024; BUET M.Sc. CSE April 2017", 1], ["MM AP 2017", 1], ["PGCB SAE (CSE) 2021", 1]], "10": [["40th BCS 2020", 3], ["17th NTRCA(CSE) 2023", 2], ["17th NTRCA(ICT) 2023", 2], ["45th BCS", 2], ["BPSC", 2], ["BPSC AP 2021", 2], ["BUET M.Sc. October 2019", 2], ["ICT 2024", 2], ["PBL SQA 2023", 2], ["ADA 2022", 1], ["AE 2022", 1], ["AP 2022", 1], ["BARC Programmer", 1], ["BARC Programmer 2023", 1], ["BICIC", 1], ["BLPU AP 2018", 1]], "11": [["BPSC ANE 2020", 1], ["Combined 2 Bank", 1], ["Officer(IT) 2024", 1]], "12": [["5 Bank AME 2019", 2], ["17th NTRCA(ICT) 2023", 1], ["ABL Officer (ICT) 2017", 1], ["CB AP 2018", 1], ["ICB AP 2017", 1]], "13": [["45th BCS (General)", 3], ["ICT 2024", 3], ["BEPZA Programmer 2023", 2], ["BPSC SAE 2021", 2], ["Combined Bank AME/AHE", 2], ["Combined Bank Officer(IT) 2023", 2], ["Combined Bank SO(IT) 2023", 2], ["Rupali Bank ANE 2023", 2], ["40th BCS 2020", 1], ["40th BCS 2021", 1], ["45th BCS", 1], ["AP 2022", 1], ["BAPEX AGM(ICT) 2023", 1], ["BB AP 2023", 1], ["BICIC", 1], ["BPSC AE 2022", 1]], "14": [["AME/AE(IT) 2024", 2], ["BB AP 2023", 2], ["Combined Bank", 2], ["ABL SO (IT) 2017", 1], ["AP 2022", 1], ["BPSC", 1], ["Rupali Bank ANE 2023", 1]], "15": [["45th BCS", 3], ["AP 2022", 2], ["BCC AP 2023", 2], ["BPSC", 2], ["CSE 2024", 2], ["BTCL AME 2023", 1], ["Combined Bank", 1], ["ICT 2024", 1], ["SO(IT) 2024", 1]], "16": [["BB", 1], ["CB AP 2018", 1], ["Combined 5 Bank AME 2019", 1], ["Combined Bank", 1], ["Officer (IT) 2020", 1]]}};
    var SB_MCHIPS = {"mpy": [["49 BCS", 99], ["CB, SO(ANE/ANSE), 26", 65], ["CB, ADA, 21", 62], ["CB, AP, 26", 60], ["PBL, O(IT), 12", 42], ["SB, ADA, 20", 41], ["Combined Bank - Senior Officer (IT) (17.05.2024 (BIBM))", 35], ["JB, ANE(SO), 20", 33], ["SB-JB-RAKUB, AE(IT)/AHME/AME, 20", 33], ["BUET MSc Admission Test - Department of ICT (01.07.2021)", 29], ["CB, SO(IT), 25", 27], ["BPSC, AE(Xray), 26", 26], ["Bangladesh Bank - Assistant Director (ICT) (07.02.2025 (DU))", 25], ["BPSC, AP(Dept. of ICT), 20", 24], ["CB, AME/AE, 21", 24], ["Combined Bank - Senior Officer (IT) (25.09.2021 (AUST))", 23], ["C4B, AP, 20", 21], ["CB, O(IT)-2, 26", 21], ["CB, O(IT), 26", 20], ["BB, AD(IT), 16", 20], ["6 Banks & Financial Institutions - Assistant Programmer (18.03.2021)", 20], ["BREB - Assistant Programmer (2023)", 19], ["C2B, SO(IT), 20", 19], ["CB, SO(IT), 24 • Combined Bank - Senior Officer (IT) (17.05.2024 (BIBM))", 19], ["CB, O(IT)-2, 26 • CB, O(IT), 26", 18], ["Unspecified Exam (Pages 13-15, Q19-42)", 17], ["BTRC, SAD(Technical), 19", 17], ["SB-JB, O(IT), 20", 17], ["NPCBL - Executive Trainee (Software) (2023)", 17], ["SB, AE(IT), 16", 16], ["Rupali Bank Ltd. - Assistant Network Engineer (2021)", 16], ["Rupali Bank, ANE, 21", 16], ["PKB, AP, 18", 15], ["Bangladesh Bank - Assistant Maintenance Engineer (04.02.2023 (BIBM))", 15], ["BPSC, ANE, 19", 14], ["BB, AP, 23", 14]], "mpych": {"1": [["BREB - Assistant Programmer (2023)", 4], ["BPSC (Ministry) - Assistant Maintenance Engineer (2022)", 2], ["BUET MSc Admission Test - Department of ICT (01.07.2021)", 2], ["Combined Bank - Senior Officer (IT) (25.09.2021 (AUST))", 2], ["Bangladesh Bank - Assistant Director (ICT) (07.02.2025 (DU))", 1], ["Combined Bank - Senior Officer (IT) (17.05.2024 (BIBM))", 1], ["Unspecified Exam (Pages 13-15, Q19-42)", 1], ["Bangladesh Bank - Assistant Maintenance Engineer (04.02.2023 (BIBM))", 1]], "2": [["BB, AD(IT), 16", 19], ["49BCS, 25", 9], ["CB, SO(IT), 25", 8], ["BUET(MSc), ICT, 21", 8], ["49 BCS", 7], ["BPSC, AP(Dept. of ICT), 20", 6], ["C2B, SO(IT), 20", 6], ["SB-JB-RB, SO(AHE)/AE(IT)/AME, 21", 5], ["BPSC, AE(Xray), 26", 5], ["BTRC, SAD(Technical), 19", 5], ["CB, O(IT), 26", 4], ["PBL, HE, 23", 4], ["BREB, AGM(IT), 16", 4], ["BREB, AJE(IT), 19", 4], ["CB, AME/AE, 21", 4], ["BUET MSc Admission Test - Department of ICT (01.07.2021)", 4]], "3": [["Combined Bank - Senior Officer (IT) (17.05.2024 (BIBM))", 16], ["6 Banks & Financial Institutions - Assistant Programmer (18.03.2021)", 11], ["Unspecified Exam (Pages 13-15, Q19-42)", 9], ["NPCBL - Executive Trainee (Software) (2023)", 8], ["Bangladesh Bank - Assistant Programmer (03.02.2023 (BIBM))", 6], ["BUET MSc Admission Test - Department of ICT (01.07.2021)", 6], ["Bangladesh Bank - Assistant Director (ICT) (07.02.2025 (DU))", 4], ["BREB - Assistant Programmer (2023)", 2], ["Rupali Bank Ltd. - Assistant Network Engineer (2021)", 2], ["BPSC (Ministry) - Assistant Maintenance Engineer (2022)", 1], ["Rupali Bank Ltd. - Assistant Network Engineer (2021) • 6 Banks & Financial Institutions - Assistant Programmer (18.03.2021)", 1], ["Combined Bank - Senior Officer (IT) (25.09.2021 (AUST))", 1]], "4": [["49 BCS", 32], ["CB, AP, 26", 15], ["PKB, AP, 18", 9], ["SB-JB-RAKUB, AE(IT)/AHME/AME, 20", 8], ["SB-JB, O(IT/ICT), 19", 8], ["SB, ADA, 20", 8], ["BB, AP, 23", 7], ["C3B, AP, 18", 7], ["CB, SO(IT), 25", 7], ["CB, AP, 24", 6], ["BB, AP, 23 • Bangladesh Bank - Assistant Programmer (03.02.2023 (BIBM))", 6], ["NPCBL, ET(Software), 23", 6], ["BB, AP, 16", 5], ["BB, AD(ICT), 25 • Bangladesh Bank - Assistant Director (ICT) (07.02.2025 (DU))", 5], ["CB, AP, 21", 5], ["JB, ANE(SO), 20", 5]], "5": [["Bangladesh Bank - Assistant Programmer (03.02.2023 (BIBM))", 2], ["BREB - Assistant Programmer (2023)", 1], ["NPCBL - Executive Trainee (Software) (2023)", 1], ["BPSC (Ministry) - Assistant Maintenance Engineer (2022)", 1], ["6 Banks & Financial Institutions - Assistant Programmer (18.03.2021)", 1]], "6": [["CB, ADA, 21", 55], ["SB, ADA, 20", 23], ["CB, AP, 26", 11], ["49 BCS", 10], ["JB, ANE(SO), 20", 9], ["CB, AME/AE, 21", 9], ["49BCS, ICT", 7], ["CB, Maintenance Engineer, 18", 7], ["BPSC, AP, 22", 5], ["CB, SO(IT), 24", 5], ["CB, AP, 18", 5], ["PKB, P, 19", 5], ["CB, SO(IT), 24 • Combined Bank - Senior Officer (IT) (17.05.2024 (BIBM))", 4], ["CB, SO(AHE) / AE(IT)/ AME, 21", 4], ["CB, O(IT)-2, 26", 4], ["BB, AD(ICT), 25 • Bangladesh Bank - Assistant Director (ICT) (07.02.2025 (DU))", 4]], "7": [["CB, AP, 26", 9], ["49th BCS (Special) Written, 25", 9], ["BPSC — AME, 19", 6], ["Sonali & Janata Bank — Officer (IT/ICT), 19", 6], ["Combined 3 Bank — AP, 18", 5], ["49 BCS", 5], ["SB, ADA, 20", 4], ["Sonali Bank — ADBA, 20", 4], ["Sonali Bank — AE (IT), 16", 3], ["BB, AD(ICT), 25", 3], ["Sonali & Janata Bank — Officer (IT), 20 • SB-JB, O(IT), 20", 3], ["CB, O(IT)-2, 26 • Combined Bank — Officer (IT), 26", 3], ["Janata Bank — AE (IT), 15", 3], ["NPCBL — ET (Software), 23 • NPCBL - Executive Trainee (Software) (2023)", 3], ["Combined Bank — Officer (IT), 26 • CB, O(IT)-2, 26", 3], ["CB, AME/AE, 21", 2]], "8": [["49 BCS", 9], ["JB, ANE(SO), 20", 7], ["BPSC, AME, 19", 6], ["CB, SO(ANE/ANSE), 26", 6], ["SB-JB-RAKUB, AE(IT)/AHME/AME, 20", 4], ["BTRC, SAD(Technical), 19", 4], ["Combined Bank - Senior Officer (IT) (25.09.2021 (AUST))", 4], ["CB, SO(IT), 21", 3], ["BPSC, AP, 22", 2], ["BPSC, AE(Xray), 26", 2], ["BREB - Assistant Programmer (2023)", 2], ["BDCCL, AM(Transmission), 22", 2], ["C4B, AP, 20", 2], ["SB-BDBL, SO(IT), 21", 2], ["CB, O(IT), 26", 1], ["NPCBL - Executive Trainee (Software) (2023)", 1]], "9": [["PBL, O(IT), 12", 40], ["CB, SO(ANE/ANSE), 26", 28], ["49 BCS", 19], ["CB, O(IT)-2, 26 • CB, O(IT), 26", 12], ["Rupali Bank, ANE, 21", 11], ["SB, AE(IT), 16", 11], ["BPSC, ANE, 19", 9], ["BTRC, SAD(Technical), 19", 8], ["Rupali Bank Ltd. - Assistant Network Engineer (2021)", 8], ["Rupali Bank, ANE, 21 • RBL, ANE, 21 • Rupali Bank Ltd. - Assistant Network Engineer (2021)", 7], ["CB, AP, 26", 7], ["PKB, P, 19", 7], ["RBL, ANE, 21", 7], ["BPSC, AP(Dept. of ICT), 20", 6], ["BUET MSc Admission Test - Department of ICT (01.07.2021)", 6], ["BREB, AGM(O&M/E&C), 21", 6]], "10": [["BUET MSc Admission Test - Department of ICT (01.07.2021)", 8], ["CB, SO(IT), 25", 6], ["BPSC, AE(Xray), 26", 5], ["49 BCS", 5], ["SB-JB-RAKUB, AE(IT)/AHME/AME, 20", 5], ["CB, O(IT)-2, 26", 3], ["CB, SO(ANE/ANSE), 26", 3], ["CB, AP, 26", 3], ["JB, ANE(SO), 20", 3], ["CB, SO(IT), 24 • Combined Bank - Senior Officer (IT) (17.05.2024 (BIBM))", 3], ["Rupali Bank, ANE, 21", 2], ["BB, AD(ICT), 25", 2], ["SB, ADA, 20", 2], ["CB, SO(IT), 24", 2], ["Combined Bank - Senior Officer (IT) (17.05.2024 (BIBM))", 2], ["Rupali Bank Ltd. - Assistant Network Engineer (2021)", 2]], "11": [["Bangladesh Bank - Assistant Director (ICT) (07.02.2025 (DU))", 5], ["BPSC (Ministry) - Assistant Maintenance Engineer (2022)", 3], ["Combined Bank - Senior Officer (IT) (25.09.2021 (AUST))", 2]], "12": [["CB, SO(ANE/ANSE), 26", 13], ["CB, O(IT)-2, 26", 9], ["SB-JB-RAKUB, AE(IT)/AHME/AME, 20", 7], ["C4B, AP, 20", 5], ["SB-JB, O(IT), 20", 4], ["CB, O(IT), 26", 3], ["C2B, SO(IT), 20", 3], ["BB, AD(ICT), 25 • Bangladesh Bank - Assistant Director (ICT) (07.02.2025 (DU))", 3], ["Rupali Bank, ANE, 21 • Rupali Bank Ltd. - Assistant Network Engineer (2021)", 2], ["CB, ADA, 21", 2], ["CB, AME/AE, 21", 2], ["BB, AP, 23", 2], ["CB, AP, 26", 2], ["BPSC, AP(Dept. of ICT), 20", 2], ["CB, SO(IT), 21", 2], ["BPSC, AP, 22", 2]], "13": [["CB, AP, 26", 7], ["C4B, AP, 20", 5], ["49 BCS", 4], ["CB, O(IT)-2, 26", 4], ["CB, SO(ANE/ANSE), 26", 3], ["CB, ADA, 21", 3], ["SB-JB, O(IT), 20", 2], ["CB, SO(IT), 21 • Combined Bank - Senior Officer (IT) (25.09.2021 (AUST))", 2], ["CB, SO(IT), 24 • Combined Bank - Senior Officer (IT) (17.05.2024 (BIBM))", 2], ["BB, AME, 23", 2], ["Combined Bank - Senior Officer (IT) (17.05.2024 (BIBM))", 2], ["BPSC, AME/AP, 26", 1], ["BB, AP, 23", 1], ["BB, AD(ICT), 25 • Bangladesh Bank - Assistant Director (ICT) (07.02.2025 (DU))", 1], ["CB, O(IT), 26", 1], ["CB, SO(IT), 21", 1]], "14": [["Combined Bank - Senior Officer (IT) (17.05.2024 (BIBM))", 4], ["Bangladesh Bank - Assistant Director (ICT) (07.02.2025 (DU))", 2], ["Combined Bank - Senior Officer (IT) (25.09.2021 (AUST))", 1]], "15": [["Bangladesh Bank - Assistant Maintenance Engineer (04.02.2023 (BIBM))", 5], ["BPSC (Ministry) - Assistant Maintenance Engineer (2022)", 1]], "17": [["BREB - Assistant Programmer (2023)", 2]], "18": [["Combined Bank - Senior Officer (IT) (17.05.2024 (BIBM))", 3], ["Rupali Bank Ltd. - Assistant Network Engineer (2021)", 1], ["6 Banks & Financial Institutions - Assistant Programmer (18.03.2021)", 1]], "19": [["Unspecified Exam (Pages 13-15, Q19-42)", 2]], "20": [["49 BCS", 7], ["BPSC, AME/AP, 26", 6], ["CB, SO(IT), 24 • Combined Bank - Senior Officer (IT) (17.05.2024 (BIBM))", 5], ["BPSC, AE(Xray), 26", 4], ["CB, AP, 26", 4], ["CB, SO(ANE/ANSE), 26", 3], ["SB-JB, O(IT), 20", 2], ["C2B, SO(IT), 20", 2], ["CB, O(IT), 26", 2], ["CB, SO(IT), 25", 1], ["CB, SO(IT), 21 • Combined Bank - Senior Officer (IT) (25.09.2021 (AUST))", 1], ["CB, AP, 24", 1], ["BPSC, AP(Dept. of ICT), 20", 1], ["BB, DEO(IT), 20", 1], ["BPSC, ANE, 19", 1], ["CB, O(IT)-2, 26", 1]], "23": [["BREB - Assistant Programmer (2023)", 1]], "29": [["Bangladesh Bank - Assistant Director (ICT) (07.02.2025 (DU))", 5], ["Unspecified Exam (Pages 13-15, Q19-42)", 4], ["Bangladesh Bank - Assistant Maintenance Engineer (04.02.2023 (BIBM))", 2]], "31": [["Bangladesh Bank - Assistant Director (ICT) (07.02.2025 (DU))", 5], ["Bangladesh Bank - Assistant Maintenance Engineer (04.02.2023 (BIBM))", 3], ["Previous Exam Fragment (Page 5 - Unspecified Exam Title)", 2], ["BPDB - Assistant Engineer (CSE) (24.02.2023 (BUET))", 1]], "32": [["Bangladesh Bank - Assistant Maintenance Engineer (04.02.2023 (BIBM))", 1]]}, "mcm": [["microprocessor", 98], ["interfacing", 52], ["algorithms", 51], ["data-structures", 43], ["computer-organization", 29], ["english", 12]], "mcmch": {"2": [["microprocessor", 98], ["interfacing", 52], ["computer-organization", 29]], "4": [["data-structures", 43]], "5": [["algorithms", 51]], "19": [["english", 12]]}, "mweb": [["database", 1026], ["networking", 275], ["java-programming", 255], ["introduction-to-sql", 67], ["data-modeling-with-the-entity-relationship-model", 40], ["database-redesign", 40], ["managing-multiuser-databases", 40], ["jdbc-java-server-pages-and-mysql", 40], ["managing-databases-with-oracle", 40], ["odbc-ole-db-ado-and-asp", 40], ["xml-and-ado-net", 40], ["threads", 39], ["database-design-using-normalization", 39], ["database-processing-for-business-intelligence-systems", 39], ["managing-databases-with-sql-server-2000", 39], ["sql-for-database-construction-and-application-processing", 39], ["transforming-data-models-into-database-designs", 39], ["the-relational-model-and-normalization", 38], ["java-lang-class", 36], ["introduction-to-database", 34], ["declarations-and-access-control", 33], ["networking-basics", 31], ["the-database-environment", 30], ["data-and-database-administration", 30], ["logical-database-design-and-the-relational-model", 30], ["modeling-data-in-the-organization", 30], ["object-oriented-data-modeling", 30], ["object-oriented-database-development", 30], ["the-enhanced-e-r-model-and-business-rules", 30], ["the-database-development-process", 30], ["objects-and-collections", 29], ["data-warehousing", 29], ["distributed-databases", 29], ["physical-database-design-and-performance", 29], ["the-client-server-database-environment", 29], ["the-internet-database-environment", 29]], "mwebch": {"3": [["java-programming", 255], ["threads", 39], ["java-lang-class", 36], ["declarations-and-access-control", 33], ["objects-and-collections", 29], ["flow-control", 25], ["language-fundamentals", 21], ["operators-and-assignments", 21], ["exceptions", 17], ["garbage-collections", 12], ["assertions", 11], ["inner-classes", 11]], "6": [["database", 1026], ["introduction-to-sql", 67], ["data-modeling-with-the-entity-relationship-model", 40], ["database-redesign", 40], ["managing-multiuser-databases", 40], ["jdbc-java-server-pages-and-mysql", 40], ["managing-databases-with-oracle", 40], ["odbc-ole-db-ado-and-asp", 40], ["xml-and-ado-net", 40], ["database-design-using-normalization", 39], ["database-processing-for-business-intelligence-systems", 39], ["managing-databases-with-sql-server-2000", 39], ["sql-for-database-construction-and-application-processing", 39], ["transforming-data-models-into-database-designs", 39], ["the-relational-model-and-normalization", 38], ["introduction-to-database", 34]], "9": [["networking", 275], ["networking-basics", 31], ["ios-and-security-device-manager", 19], ["wireless-technologies", 19], ["managing-a-cisco-internetwork", 19], ["security", 19], ["eigrp-and-ospf", 18], ["internetworking", 18], ["tcp-ip", 18], ["network-address-translation", 18], ["virtual-lans", 17], ["wide-area-networks", 17], ["spanning-tree-protocol", 16], ["subnetting", 16], ["ip-routing", 15], ["ipv6", 15]]}};
    function sbChipsPaint() {
      if (sbFrozen()) return;
      var box = document.getElementById('chips'); if (!box) return;
      var web = document.getElementById('subWebsite');
      var isOn2 = function (id) { var e = document.getElementById(id);
        return !!(e && e.classList && e.classList.contains('on')); };
      var type, list, chv2 = '';
      if (web && !web.hidden) {
        /* z476 MCQ: each section OWN keyword list from its own
           questions (Previous exam sets / Custom tags / Website
           tags, DB-audited counts); never the Written list. */
        type = isOn2(web.id) ? 'mweb' : (isOn2('subCm') ? 'mcm' : 'mpy');
        list = (SB_MCHIPS[type] || []).slice();
        var mSel2 = document.getElementById('mcqCh');
        chv2 = mSel2 && mSel2.value ? String(mSel2.value) : '';
        if (chv2) { var per = ((SB_MCHIPS[type + 'ch'] || {})[chv2] || []); if (per.length) list = per.slice(); } /* z493: chapter without own chips -> section list, never empty */
      } else {
        type = isOn2('subCm') ? 'cm' : (isOn2('secEx') ? 'ex' : 'py');
        list = (SB_CHIPS[type] || []).slice();
        /* z471: chapter selected -> ONLY that chapter's keyword chips,
           counts inside that chapter; no chapter -> overall list. */
        var chSel2 = document.getElementById('ch');
        chv2 = chSel2 && chSel2.value ? String(chSel2.value) : '';
        if (chv2) {
          var perMap = type === 'cm' ? SB_CHIPS.cmch : type === 'ex' ? SB_CHIPS.exch : SB_CHIPS.ch;
          if (perMap && perMap[chv2]) list = perMap[chv2].slice();
        }
      }
      var sig = type + '|' + chv2 + '|' + list.map(function (o) { return o[0]; }).join(',');
      if (box.__sbChipsSig === sig && box.children && box.children.length === list.length) return;
      box.__sbChipsSig = sig;
      box.innerHTML = list.map(function (o) {
        var t = String(o[0]).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
        return '<button class="tag" data-act="tag" data-id="' + t + '" title="' + o[1] + '">#' + t + ' \u00b7 ' + o[1] + '</button>';
      }).join('');
    }
    sbChipsPaint();
    if (typeof MutationObserver !== 'undefined' && document.body) {
      new MutationObserver(function (recs) {
        var need=!recs||!recs.length||recs.some(function(r){var t=r.target;
          return t&&(t.id==='chips'||(t.closest&&t.closest('#chips,#subTabs,#secTabs')));});
        if(need) sbChipsPaint(); })
        .observe(document.body, { childList: true, subtree: true });
    }
    setInterval(sbChipsPaint, 700);
    /* z471 keyword chip click (user: design ok, chip click-এ প্রশ্নের
       set আসছে না). Cause: core chip click only sets #s='#tag' and
       renders the LOADED subset (40/chapter); no input event fires, so
       the gate search hook never runs, and gate text search never
       matched tags/exams anyway. Fix: gate 'tag:' exact tag/exam-token
       search (gate-tag.sql, counts = chip counts: networking 180,
       BPSC 29, fundamentals ch1 22), chip click fetches 40/page
       through the same cap, merges, and direct-renders exactly the
       fetched set (core slice/substring match would hide or add
       cards). Chapter select respected; level/status cleared like
       lab pick. Clear search/reset/section tab restores core list. */
    var sbTagPick = null; var sbTagCache = {};
    function sbTagType() {
      var web = document.getElementById('subWebsite');
      var on = function (id) { var e = document.getElementById(id);
        return !!(e && e.classList && e.classList.contains('on')); };
      if (web && !web.hidden) return { kind: 'mcq', type: mPart() }; /* z476 */
      if (on('subCm')) return { kind: 'written', type: 'custom_made' };
      if (on('secEx')) return { kind: 'written', type: 'exam_wise' };
      return { kind: 'written', type: 'previous_year' };
    }
    function sbTagNoteHtml() {
      var total = sbTagPick.total || sbTagPick.items.length;
      var moreBtn = sbTagPick.items.length < total
        ? ' <button data-sbtagmore="1" class="sb-more-btn">\u0986\u09b0\u0993 \u09a6\u09c7\u0996\u09c1\u09a8</button>' : '';
      var err = sbTagPick.err
        ? ' \u2014 \u098f\u0996\u09a8 \u0986\u09a8\u09be \u09af\u09be\u099a\u09cd\u099b\u09c7 \u09a8\u09be, \u0995\u09bf\u099b\u09c1\u0995\u09cd\u09b7\u09a3 \u09aa\u09b0\u09c7 \u0986\u09ac\u09be\u09b0 \u099a\u09be\u09aa\u09c1\u09a8' : '';
      return '#' + sbTagPick.tag.replace(/&/g, '&amp;').replace(/</g, '&lt;') + ': ' +
        sbTagPick.items.length + '/' + total + err + moreBtn;
    }
    /* z476 MCQ pick render: core renderMcq + hide non-pick cards
       (data-mid), note sibling before #mcqList so core repaint of the
       list cannot wipe it; grow mcqLimit until fetched set shows. */
    function sbTagRenderMcq() {
      var list = document.getElementById('mcqList');
      if (!list) return -1;
      var note = document.getElementById('sbTagNote');
      if (!note && document.createElement && list.parentElement) {
        note = document.createElement('div'); note.id = 'sbTagNote';
        note.className = 'sb-tagnote';
        note.className = 'sb-tag-note';
        list.parentElement.insertBefore(note, list);
      }
      if (note) { note.hidden = false; note.innerHTML = sbTagNoteHtml(); }
      /* z496: core renderMcq filters by chapter select; overall tag
         pick (pick.ch null) must render across chapters or list is
         blank while count shows 40. Save + clear, restore on clear. */
      var mCh = document.getElementById('mcqCh');
      if (mCh && !sbTagPick.ch && mCh.value) {
        if (sbTagPick.prevCh == null) sbTagPick.prevCh = mCh.value;
        mCh.value = '';
      }
      var sEl = document.getElementById('s');
      if (sEl && /^\s*#/.test(String(sEl.value || ''))) sEl.value = '';
      var set = {}; sbTagPick.items.forEach(function (x) { set[x.id] = 1; });
      var shown = 0, tries = 0;
      while (true) {
        try {
          mcqLimit = Math.max(typeof mcqLimit === 'number' ? mcqLimit : 0, 800) * (tries ? 3 : 1);
          if (typeof renderMcq === 'function') renderMcq();
        } catch (e) {}
        shown = 0;
        Array.prototype.forEach.call(list.children || [], function (c) {
          var isHead = c.className && /(mcq-chhead|\bmeta\b)/.test(String(c.className));
          var id = c.getAttribute && c.getAttribute('data-mid');
          var show = !isHead && !!id && !!set[id];
          if (c.classList && c.classList.contains('sb-card-off')===!!show) c.classList.toggle('sb-card-off', !show); /* z519 design in css */
          if (show) shown++;
        });
        if (shown >= sbTagPick.items.length || tries++ >= 3) break;
      }
      var mm = document.getElementById('mcqMore'); if (mm) mm.hidden = true;
      return shown;
    }
    function sbTagRender() {
      if (!sbTagPick) return -1;
      if (sbTagPick.kind === 'mcq') return sbTagRenderMcq();
      var list = document.getElementById('list');
      var cardFn = null;
      try { cardFn = eval('typeof card === "function" ? card : null'); } catch (e) {}
      if (!list || !cardFn) return -1;
      var total = sbTagPick.total || sbTagPick.items.length;
      var moreBtn = sbTagPick.items.length < total
        ? ' <button data-sbtagmore="1" class="sb-more-btn">\u0986\u09b0\u0993 \u09a6\u09c7\u0996\u09c1\u09a8</button>' : '';
      var err = sbTagPick.err
        ? ' \u2014 \u098f\u0996\u09a8 \u0986\u09a8\u09be \u09af\u09be\u099a\u09cd\u099b\u09c7 \u09a8\u09be, \u0995\u09bf\u099b\u09c1\u0995\u09cd\u09b7\u09a3 \u09aa\u09b0\u09c7 \u0986\u09ac\u09be\u09b0 \u099a\u09be\u09aa\u09c1\u09a8' : '';
      var note = '<div class="sb-tagnote sb-note-pad">#' +
        sbTagPick.tag.replace(/&/g, '&amp;').replace(/</g, '&lt;') + ': ' +
        sbTagPick.items.length + '/' + total + err + moreBtn + '</div>';
      var html = sbTagPick.items.map(function (x) {
        try { return cardFn(x); } catch (e) { return ''; }
      }).join('');
      list.innerHTML = note + html;
      var more = document.getElementById('more'); if (more) more.hidden = true;
      return sbTagPick.items.length;
    }
    /* z473: chip click fetched the WHOLE set at once (180 networking =
       the entire 180/10min new-question budget; after that every other
       keyword fetch was refused and the list silently stayed). User:
       networking/data-structure বাদে আর কোনো keyword কাজ করে না.
       Fix: 40 at a time (his standing rule), আরও দেখুন fetches next
       40; render re-applies if a core repaint overwrites the list
       (tag pick had no tick like lab pick); fetch refusal shows a
       plain retry note instead of silence. Cap unchanged. */
    async function sbTagFetch(tag, total, append) {
      var pick;
      if (append && sbTagPick) { pick = sbTagPick; }
      else {
        var kt = sbTagType(); if (!kt || blocked()) return;
        var type = kt.type;
        var chSel = document.getElementById(kt.kind === 'mcq' ? 'mcqCh' : 'ch');
        var ch = chSel && chSel.value ? Number(chSel.value) || null : null;
        /* z495: section chip count is overall; chapter select (often
           chapter 1 by default) must not shrink the tag set to 0/0.
           Keep chapter only when chip count == in-chapter count. */
        if (ch) {
          var perMap2 = null;
          try {
            if (kt.kind === 'mcq') perMap2 = (SB_MCHIPS[(type === 'website' ? 'mweb' : type === 'custom_made' ? 'mcm' : 'mpy') + 'ch'] || {})[String(ch)];
            else perMap2 = (type === 'custom_made' ? SB_CHIPS.cmch : type === 'exam_wise' ? SB_CHIPS.exch : SB_CHIPS.ch || {})[String(ch)];
          } catch (e) {}
          var inCh = perMap2 && perMap2.some(function (o) { return o[0] === tag && Number(o[1]) === Number(total); });
          if (!inCh) ch = null;
        }
        (kt.kind === 'mcq' ? ['mcqDiff', 'mcqSt'] : ['df', 'st']).forEach(function (id) {
          var el = document.getElementById(id);
          if (el) el.value = (id === 'df' || id === 'mcqDiff') ? '-1' : 'all';
        });
        if (kt.kind === 'mcq') { var sB = document.getElementById('s'); if (sB) sB.value = ''; }
        var ck = kt.kind + '|' + type + '|' + (ch || '') + '|' + tag;
        pick = sbTagPick = sbTagCache[ck] || (sbTagCache[ck] =
          { tag: tag, kind: kt.kind, type: type, ch: ch, items: [], total: total || 0, seen: {} });
        if (total) pick.total = total;
        window.__sbTagPickActive = 1;
        if (pick.items.length) { sbTagRender(); return; } /* z474 cache reuse, no refetch */
      }
      if (pick.loading) return;
      pick.loading = true; pick.err = false;
      var cfg = pick.kind === 'mcq' ? FILES['mcqs.json'] : FILES[pick.type === 'custom_made' ? 'questions-cm.json' : 'questions-py.json'];
      var off = pick.items.length;
      try {
        /* z474 cap-shrink: gate is all-or-nothing; remaining window
           under 40 refused the whole page (0/112). Try 40/20/10/5. */
        var rows = null, sizes = [40, 20, 10, 5];
        for (var si = 0; si < sizes.length; si++) {
          try { rows = await gatePage(cfg, pick.type, pick.ch, off, sizes[si], 'tag:' + pick.tag); break; }
          catch (e2) { if (!(e2 && e2.cap) || si === sizes.length - 1) throw e2; }
        }
        if (sbTagPick !== pick) return;
        var items = rows.map(toItem).filter(function (x) {
          var k = x.id + '|' + (x.src || '') + '|' + (x.sec || '');
          if (pick.seen[k]) return false; pick.seen[k] = 1; return true;
        });
        mergeInto(pick.kind === 'mcq' ? 'MCQ_DB' : 'DB', items, null);
        pick.items = pick.items.concat(items); try { window.__sbAnsRegister && window.__sbAnsRegister(pick.items); } catch (e) {}
        if (rows.length && rows.length < sizes[si]) pick.total = pick.items.length;
        if (!rows.length && !pick.items.length) pick.err = true; /* z495 never silent 0/0 */
      } catch (e) {
        if (sbTagPick !== pick) return;
        pick.err = true;
      } finally { pick.loading = false; }
      if (sbTagPick === pick) sbTagRender();
    }
    setInterval(function () {
      if (!sbTagPick || sbFrozen()) return;
      var moreEl = document.getElementById('more'); if (moreEl) moreEl.hidden = true; /* z474 one more button */
      var mmEl = document.getElementById('mcqMore'); if (mmEl) mmEl.hidden = true; /* z496 one more button MCQ too */
      if (sbTagPick.kind === 'mcq') {
        var ml = document.getElementById('mcqList');
        var vis = 0;
        if (ml) Array.prototype.forEach.call(ml.children || [], function (c) {
          if (c.getAttribute && c.getAttribute('data-mid') && !(c.classList && c.classList.contains('sb-card-off')) && !(c.style && c.style.display === 'none')) vis++;
        });
        if (!document.getElementById('sbTagNote') || vis < sbTagPick.items.length) sbTagRender();
        return;
      }
      var list = document.getElementById('list');
      if (list && !list.querySelector('.sb-tagnote')) sbTagRender();
    }, 700);
    function sbTagClear() {
      if (!sbTagPick) return;
      var wasMcq = sbTagPick.kind === 'mcq';
      var prevCh = sbTagPick.prevCh;
      sbTagPick = null; window.__sbTagPickActive = 0;
      var note = document.getElementById('sbTagNote'); if (note) note.hidden = true;
      if (wasMcq) {
        var mCh2 = document.getElementById('mcqCh');
        if (mCh2 && prevCh != null) mCh2.value = prevCh; /* z496 restore chapter */
        try { mcqLimit = 20; if (typeof renderMcq === 'function') renderMcq(); } catch (e) {}
        return;
      }
      var r = gvar('render'); if (typeof r === 'function') r();
    }
    document.addEventListener('click', function (ev) {
      var t = ev && ev.target;
      var mb = t && t.closest ? t.closest('button[data-sbtagmore]') : null;
      if (!mb && t && t.dataset && t.dataset.sbtagmore) mb = t;
      if (mb && sbTagPick) { sbTagFetch(sbTagPick.tag, sbTagPick.total, true); return; }
      var b = t && t.closest ? t.closest('button[data-act="tag"]') : null;
      if (b && b.dataset && b.dataset.id) {
        var total = Number(b.getAttribute && b.getAttribute('title')) || 0;
        setTimeout(function () { sbTagFetch(String(b.dataset.id), total); }, 0);
        return;
      }
      var id = t && (t.id || (t.closest && t.closest('[id]') && t.closest('[id]').id)) || '';
      if (['secEx', 'secCh', 'subPy', 'subCm', 'subWebsite', 'rf'].indexOf(id) >= 0) { sbTagPick = null; window.__sbTagPickActive = 0; var nt = document.getElementById('sbTagNote'); if (nt) nt.hidden = true; }
    });
    document.addEventListener('input', function (ev) {
      var el = ev && ev.target;
      if (el && el.id === 's' && !String(el.value || '').trim()) sbTagClear();
    }, true);
  } catch (e) {}
  /* z463 test-only Algorithm Lab filter fix (user 2026-12-31: lab portion
     shows no number, nothing works). Cause: visualization.js counts lab
     options over DB/MCQ_DB, but Supabase loader keeps only loaded pages
     (40/chapter) there, so counts were subset/0; Written passWritten was
     never wired into core filtered(), and MCQ hook only filtered the
     loaded subset, so selecting a topic usually showed nothing.
     Fix: true counts from the static lab map (Written 216 = Chapter 158
     + Exam Wise 58, verified in DB; MCQ map 310 = Previous 141 +
     Custom 143 + Website 12, verified in DB), fetch exactly the lab ids
     for the chosen option through the gate (search 'labids:' prefix,
     same 180 cap/delivery counting, 40/page), then filter. MCQ
     auto-detect option removed: it was text-guess over the loaded subset
     with a wrong count and no fetchable id list. Reset clears lab. */
  try {
    var SB_LAB_NAMES = { expr: 'ইনফিক্স/প্রিফিক্স', conv_io: 'Infix→Postfix', acid: 'ACID', network: 'OSI/TCP-IP', bubble: 'বাবল সর্ট', selection: 'সিলেকশন সর্ট', insertion: 'ইনসার্শন সর্ট', merge: 'মার্জ সর্ট', quick: 'কুইক সর্ট', linear: 'লিনিয়ার সার্চ', binary: 'বাইনারি সার্চ', stack: 'স্ট্যাক', queue: 'কিউ', linked: 'লিঙ্কড লিস্ট', bst: 'বাইনারি সার্চ ট্রি', heap: 'হিপ', hash: 'হ্যাশ টেবিল', bfs: 'BFS', dfs: 'DFS', dijkstra: 'ডাইকস্ট্রা', kruskal: 'ক্রুসকাল', prim: 'প্রিম', knapsack: 'ন্যাপস্যাক', tsp: 'TSP' };
    var SB_LAB_MCQ_PARTS = {"custom_made": ["bbad-046", "bbad-047", "bbad-048", "bbad-051", "bbad-052", "bbad-054", "bbad-055", "bbad-056", "bbad-059", "ln-103", "ln-104", "ln-16", "ln-205", "ln-278", "ln-3", "ln-32", "ln-401", "ln-402", "ln-403", "ln-404", "ln-410", "ln-411", "ln-412", "ln-413", "ln-414", "ln-415", "ln-416", "ln-417", "ln-418", "ln-419", "ln-423", "ln-426", "ln-427", "ln-428", "ln-430", "ln-431", "ln-432", "ln-433", "ln-435", "ln-436", "ln-446", "ln-447", "ln-453", "ln-454", "ln-455", "ln-456", "ln-458", "ln-459", "ln-466", "ln-467", "ln-468", "ln-469", "ln-470", "ln-471", "ln-472", "ln-475", "ln-476", "ln-478", "ln-479", "ln-480", "ln-481", "ln-483", "ln-484", "ln-485", "ln-486", "ln-491", "ln-493", "ln-50", "mcqw-15", "mcqw-16", "mcqw-323", "mcqw-325", "mcqw-327", "mcqw-332", "mcqw-334", "mcqw-335", "mcqw-343", "mcqw-344", "mcqw-349", "pdf-194", "pdf-449", "pdf-450", "pdf-458", "pdf-464", "pdf-497", "pdf-498", "pdf-652", "pdf-654", "pdf-655", "pdf-656", "pdf-658", "pdf-663", "pdf-664", "pdf-665", "pdf-667", "pdf-668", "pdf-669", "pdf-671", "pdf-672", "pdf-673", "pdf-677", "pdf-678", "pdf11-20-154", "pdf11-20-155", "pdf11-20-191", "pdf11-20-195", "pdf11-20-197", "pdf120-2-133", "pdf120-3-134", "pdf120-6-137", "pdf161-algorithms-012", "pdf161-algorithms-013", "pdf161-algorithms-016", "pdf161-algorithms-022", "pdf161-algorithms-029", "pdf161-algorithms-036", "pdf161-algorithms-039", "pdf161-algorithms-040", "pdf161-algorithms-044", "pdf181-algorithms-071", "pdf181-algorithms-072", "pdf181-algorithms-073", "pdf181-algorithms-074", "pdf181-algorithms-077", "pdf181-algorithms-082", "pdf181-algorithms-083", "pdf181-algorithms-084", "pdf181-algorithms-085", "pdf181-algorithms-086", "pdf181-algorithms-087", "pdf181-algorithms-089", "pdf181-algorithms-091", "pdf181-algorithms-092", "pdf201-dbms-062", "pdf201-dbms-063", "pdf201-dbms-064", "pdf21-30-206", "pdf241-network-tail-081", "pdf241-network-tail-082", "pdf241-network-tail-084", "pdf244-networkmcq-026", "pdf244-networkmcq-033", "pdf244-networkmcq-040"], "previous_year": ["prev-1016", "prev-1096", "prev-1098", "prev-1100", "prev-1236", "prev-1249", "prev-1250", "prev-1255", "prev-1256", "prev-1257", "prev-1267", "prev-1277", "prev-1307", "prev-1314", "prev-1330", "prev-1331", "prev-1335", "prev-1340", "prev-1342", "prev-1343", "prev-1347", "prev-1458", "prev-1658", "prev-1679", "prev-1680", "prev-1711", "prev-1725", "prev-194", "prev-195", "prev-196", "prev-197", "prev-198", "prev-199", "prev-201", "prev-203", "prev-204", "prev-205", "prev-206", "prev-207", "prev-208", "prev-209", "prev-210", "prev-211", "prev-212", "prev-214", "prev-216", "prev-217", "prev-218", "prev-220", "prev-221", "prev-233", "prev-234", "prev-235", "prev-238", "prev-239", "prev-241", "prev-242", "prev-244", "prev-247", "prev-250", "prev-252", "prev-255", "prev-258", "prev-260", "prev-261", "prev-262", "prev-263", "prev-265", "prev-268", "prev-276", "prev-278", "prev-279", "prev-280", "prev-284", "prev-287", "prev-289", "prev-292", "prev-293", "prev-294", "prev-296", "prev-298", "prev-299", "prev-301", "prev-302", "prev-304", "prev-305", "prev-306", "prev-310", "prev-311", "prev-312", "prev-313", "prev-317", "prev-318", "prev-324", "prev-332", "prev-335", "prev-338", "prev-343", "prev-344", "prev-346", "prev-348", "prev-349", "prev-350", "prev-365", "prev-390", "prev-399", "prev-406", "prev-412", "prev-413", "prev-415", "prev-416", "prev-417", "prev-418", "prev-420", "prev-421", "prev-422", "prev-423", "prev-427", "prev-438", "prev-450", "prev-455", "prev-459", "prev-460", "prev-461", "prev-462", "prev-463", "prev-464", "prev-465", "prev-467", "prev-470", "prev-472", "prev-520", "prev-522", "prev-523", "prev-524", "prev-526", "prev-528", "prev-529", "prev-530", "prev-531", "prev-981"], "website": ["website-1013", "website-1021", "website-1022", "website-15", "website-288", "website-370", "website-374", "website-57", "website-9", "website-963", "website-988", "website-992"]};
    function sbLab() { return (typeof window !== 'undefined' && window.VisualizationLab) || null; }
    function sbLabEn() { try { return typeof LANG !== 'undefined' && LANG === 'en'; } catch (e) { return false; } }
    /* z465: section from VISIBLE tabs, not localStorage. On phone the
       same lab number showed in Exam/Chapter/Custom: wPart/wSec read
       itqa_wpart/itqa_wsec, which did not follow the visible section
       there, so paint/fetch always used one section (158). Visible
       'on' tab wins (core syncSub), LS only as fallback. Counts audited
       in DB: Chapter 158, Exam Wise 58, Custom 0 (no lab ids exist as
       custom_made), MCQ Previous 141 / Custom 143 / Website 12. */
    function sbLabWrittenType() {
      try {
        var web = document.getElementById('subWebsite');
        if (web && web.hidden) { /* Written mode: subPy/subCm are Written */
          if (isOn(document.getElementById('subCm'))) return 'custom_made';
          if (isOn(document.getElementById('secEx'))) return 'exam_wise';
          if (isOn(document.getElementById('secCh'))) return 'previous_year';
          if (isOn(document.getElementById('subPy'))) return wSec() === 'ex' ? 'exam_wise' : 'previous_year';
        }
      } catch (e) {}
      return wPart() === 'cm' ? 'custom_made' : (wSec() === 'ex' ? 'exam_wise' : 'previous_year');
    }
    function sbLabWrittenIds() {
      var lab = sbLab(); if (!lab || !lab.writtenIds) return [];
      var type = sbLabWrittenType();
      return lab.writtenIds().filter(function (id) {
        return type === 'custom_made' ? false
          : (type === 'exam_wise' ? id.indexOf('ew-') === 0 : id.indexOf('ew-') !== 0);
      });
    }
    function sbLabWrittenPick(v) {
      var lab = sbLab(); if (!lab) return [];
      return sbLabWrittenIds().filter(function (id) {
        var h = lab.hitForWritten(id); if (!h) return false;
        if (!v || v === 'all') return true;
        if (v === 'exact') return !h.approx;
        if (v === 'approx') return !!h.approx;
        var t = v.slice(2); return h.t === t || (h.m || []).indexOf(t) > -1;
      });
    }
    function sbLabMcqIds() { return SB_LAB_MCQ_PARTS[mPart()] || []; }
    function sbLabMcqPick(v) {
      var lab = sbLab(); if (!lab || !lab.hitFor) return sbLabMcqIds().slice();
      return sbLabMcqIds().filter(function (id) {
        if (!v || v === 'map') return true;
        var h = lab.hitFor({ id: id, q: '', opts: [] });
        return !!h && v === 't:' + h.t;
      });
    }
    function sbLabOptions(kind) {
      var en = sbLabEn(), out = [], by = {};
      if (kind === 'written') {
        var ids = sbLabWrittenIds(), ex = 0, ap = 0, lab = sbLab();
        ids.forEach(function (id) {
          var h = lab && lab.hitForWritten(id); if (!h) return;
          if (h.approx) ap++; else ex++;
          [h.t].concat(h.m || []).filter(function (t, i, a) { return a.indexOf(t) === i; })
            .forEach(function (t) { by[t] = (by[t] || 0) + 1; });
        });
        out.push(['', (en ? '🔬 Lab: all questions' : '🔬 ল্যাব: সব প্রশ্ন') + ' (' + ids.length + ')']);
        out.push(['all', (en ? '🔬 Lab-linked (' : '🔬 ল্যাব-লিঙ্কড (') + ids.length + ')']);
        out.push(['exact', (en ? '✅ Exact match (' : '✅ হুবহু মিল (') + ex + ')']);
        out.push(['approx', (en ? '💡 Concept only (' : '💡 ধারণা / আনুমানিক (') + ap + ')']);
      } else {
        var mids = sbLabMcqIds(), lab2 = sbLab();
        mids.forEach(function (id) {
          var h = lab2 && lab2.hitFor({ id: id, q: '', opts: [] });
          if (h) by[h.t] = (by[h.t] || 0) + 1;
        });
        out.push(['', (en ? '🔬 Lab: all questions' : '🔬 ল্যাব: সব প্রশ্ন') + ' (' + mids.length + ')']);
        out.push(['map', (en ? '🔬 Lab-linked (' : '🔬 ল্যাব-লিঙ্কড (') + mids.length + ')']);
      }
      Object.keys(by).sort(function (a, b) { return by[b] - by[a]; }).forEach(function (t) {
        out.push(['t:' + t, (SB_LAB_NAMES[t] || t) + ' (' + by[t] + ')']);
      });
      return out;
    }
    /* z464: z463 numbers showed but selecting changed nothing on phone.
       Whole-area audit found three breaks in the real path (z463 test
       render was a no-op, card static): (1) core render() knows no lab
       filter and the chapter select kept lab questions of other
       chapters out of the DOM, so fetched lab ids never appeared;
       (2) core refreshWSel/refreshSel rewrites the select options on
       every list mutation, wiping z463 counts, and the paint signature
       never repainted; (3) loader wired only getElementById's first
       select, so a duplicate lab select in the sheet was dead.
       Fix: wire/paint EVERY lab select, repaint when core overwrites,
       on lab select clear the chapter restriction, fetch, render with
       enough limit, and hide non-lab cards by picked id set after
       every core repaint (MutationObserver), Written and MCQ. */
    function sbLabSels(id) {
      var out = [];
      try { out = Array.prototype.slice.call(document.querySelectorAll('[id="' + id + '"]')); } catch (e) {}
      if (!out.length) { var one = document.getElementById(id); if (one) out = [one]; }
      return out;
    }
    /* z466: pick lives in loader state, not only in the select. On the
       phone the select value was lost between sheet close / core option
       rewrite / section-tab repaint, so tick saw no pick and unhid
       everything: counts right, selecting changed nothing. State is
       cleared only by choosing '' , Reset, or a real section-tab click. */
    var sbLabState = { written: null, mcq: null };
    function sbLabValue(kind) {
      if (sbLabState[kind]) return sbLabState[kind].v;
      var sels = sbLabSels(kind === 'written' ? 'vzWFilter' : 'vzFilter');
      for (var i = 0; i < sels.length; i++) if (sels[i].value) return sels[i].value;
      return '';
    }
    function sbLabPaint(sel, kind) {
      if (!sel || !sbLab()) return;
      var opts = sbLabOptions(kind);
      var sig = kind + '|' + (kind === 'written' ? sbLabWrittenType() : mPart()) + '|' + sbLabEn() + '|' +
        opts.map(function (o) { return o[0] + ':' + o[1]; }).join(',');
      var coreWiped = !sel.options || sel.options.length !== opts.length ||
        !sel.options[1] || String(sel.options[1].textContent || '') !== opts[1][1];
      if (sel.__sbLabSig === sig && !coreWiped) return;
      var cur = sel.value || sbLabValue(kind);
      sel.innerHTML = opts.map(function (o) {
        return '<option value="' + o[0] + '">' + o[1] + '</option>';
      }).join('');
      sel.value = opts.some(function (o) { return o[0] === cur; }) ? cur : '';
      sel.__sbLabSig = sig;
    }
    async function sbLabFetch(kind, ids) {
      if (blocked() || !ids.length) return 0;
      var type = (sbLabState[kind] && sbLabState[kind].type) ||
        (kind === 'mcq' ? mPart() : sbLabWrittenType());
      var cfg = kind === 'mcq' ? FILES['mcqs.json']
        : FILES[type === 'custom_made' ? 'questions-cm.json' : 'questions-py.json'];
      var arrName = kind === 'mcq' ? 'MCQ_DB' : 'DB';
      var have = {};
      (gvar(arrName) || []).forEach(function (x) { if (x) have[x.id] = 1; });
      var want = ids.filter(function (id) { return !have[id]; });
      var got = 0;
      for (var off = 0; off < want.length; off += 40) {
        var chunk = want.slice(off, off + 40);
        var rows;
        try { rows = await gatePage(cfg, type, null, 0, 40, 'labids:' + chunk.join(',')); }
        catch (e) { break; } /* cap full: keep what arrived, no retry burn */
        if (!rows.length) break;
        /* z505: merge render-free; caller sbLabApply once after all
           chunks. Per-chunk full render recreated every card/button
           (Visualize blink while lab loading). */
        got += mergeInto(arrName, rows.map(toItem), null) || 0;
      }
      return got;
    }
    function sbLabPickSet(kind) {
      if (sbLabState[kind]) return sbLabState[kind];
      var v = sbLabValue(kind);
      if (!v) return null;
      var ids = kind === 'written' ? sbLabWrittenPick(v) : sbLabMcqPick(v);
      var set = {}; ids.forEach(function (id) { set[id] = 1; });
      return { v: v, ids: ids, set: set, type: kind === 'written' ? sbLabWrittenType() : mPart() };
    }
    function sbLabHide(kind) {
      if (window.__sbTagPickActive) return 0; /* z476 tag pick owns list */
      var pick = sbLabPickSet(kind);
      var list = document.getElementById(kind === 'written' ? 'list' : 'mcqList');
      if (!list || !list.children) return 0;
      var shown = 0;
      Array.prototype.forEach.call(list.children, function (card) {
        if (!card || !card.querySelector) return;
        /* z465: chapter headings / meta rows have no card id; hide them
           while a lab pick is active so stray headings do not remain */
        var isHead = card.className && /(mcq-chhead|\bmeta\b)/.test(String(card.className));
        if (isHead) { if (card.classList && card.classList.contains('sb-card-off')!==!!pick) card.classList.toggle('sb-card-off', !!pick); return; } /* z519 */
        var id = null;
        if (kind === 'written') {
          var star = card.querySelector('[data-act="star"]') || card.querySelector('button[data-id]');
          if (!star) return;
          id = star.getAttribute('data-id');
        } else {
          id = card.getAttribute && card.getAttribute('data-mid');
          if (!id) return;
        }
        var show = !pick || !!pick.set[id];
        if (card.classList && card.classList.contains('sb-card-off')===!!show) card.classList.toggle('sb-card-off', !show); /* z519 design in css */
        if (show && pick) shown++;
      });
      return shown;
    }
    function sbLabDirectWritten(pick) {
      /* z466: core render slices DB order (lab appended at end) and
         applies part/sec/chapter/level/status; hide-after-render never
         brought lab cards into the DOM on the phone. Render exactly
         the picked lab items with the core card() instead. */
      var list = document.getElementById('list');
      var cardFn = null;
      try { cardFn = eval('typeof card === "function" ? card : null'); } catch (e) {}
      if (!list || !cardFn) return -1;
      var byId = {};
      (gvar('DB') || []).forEach(function (x) { if (x) byId[x.id] = x; });
      var items = pick.ids.map(function (id) { return byId[id]; }).filter(Boolean);
      var note = items.length < pick.ids.length
        ? '<div class="sb-labnote sb-note-pad">\u{1F52C} \u09b2\u09cd\u09af\u09be\u09ac: ' +
          items.length + '/' + pick.ids.length + '</div>' : '';
      list.innerHTML = note + items.map(function (x) { return cardFn(x); }).join('');
      var more = document.getElementById('more'); if (more) more.hidden = true;
      return items.length;
    }
    function sbLabApply(kind) {
      var pick = sbLabPickSet(kind);
      if (!pick) {
        try {
          if (kind === 'written') { limit = 100; if (typeof render === 'function') render(); }
          else { mcqLimit = 20; if (typeof renderMcq === 'function') renderMcq(); }
        } catch (e) {}
        return 0;
      }
      if (kind === 'written' && pick) {
        var direct = sbLabDirectWritten(pick);
        if (direct >= 0) return direct;
      }
      try {
        if (kind === 'written') { try { limit = Math.max(typeof limit === 'number' ? limit : 0, 800); } catch (e) {} if (typeof render === 'function') render(); }
        else { try { mcqLimit = Math.max(typeof mcqLimit === 'number' ? mcqLimit : 0, 800); } catch (e) {} if (typeof renderMcq === 'function') renderMcq(); }
      } catch (e) {}
      var shown = sbLabHide(kind);
      /* lab ids are appended to DB, so a small render limit can cut
         them off; grow once or twice until the picked count shows */
      var tries = 0;
      while (pick && shown < pick.ids.length && tries++ < 3) {
        try {
          if (kind === 'written') { limit = (typeof limit === 'number' ? limit : 800) * 3; if (typeof render === 'function') render(); }
          else { mcqLimit = (typeof mcqLimit === 'number' ? mcqLimit : 800) * 3; if (typeof renderMcq === 'function') renderMcq(); }
        } catch (e) { break; }
        var next = sbLabHide(kind);
        if (next <= shown) { shown = next; break; }
        shown = next;
      }
      return shown;
    }
    async function sbLabOnChange(sel, kind) {
      var v = sel.value || '';
      sbLabSels(kind === 'written' ? 'vzWFilter' : 'vzFilter').forEach(function (s) { if (s !== sel) s.value = v; });
      if (!v) { sbLabState[kind] = null; sbLabApply(kind); return; }
      var pickIds = kind === 'written' ? sbLabWrittenPick(v) : sbLabMcqPick(v);
      var pickSet = {}; pickIds.forEach(function (id) { pickSet[id] = 1; });
      sbLabState[kind] = { v: v, ids: pickIds, set: pickSet,
        type: kind === 'written' ? sbLabWrittenType() : mPart() };
      if (v) {
        /* z465: core render() also applies chapter/level/status/search;
           with any set (e.g. সহজ + পড়া হয়েছে from same sheet) fetched
           lab cards never reach DOM and selecting lab changed nothing.
           Lab view clears those so shown count = visible lab cards. */
        var clearIds = kind === 'written' ? ['ch', 'df', 'st'] : ['mcqCh', 'mcqDiff', 'mcqSt'];
        clearIds.forEach(function (id) {
          var el = document.getElementById(id);
          if (el) el.value = id === 'df' || id === 'mcqDiff' ? '-1' : (id === 'st' || id === 'mcqSt' ? 'all' : ''); /* z467: chapter all-option value is '' not '0'; '0' matched no option -> blank select */
        });
        var sBox = document.getElementById('s');
        if (sBox && sBox.value) sBox.value = '';
        sbLabApply(kind); /* already-loaded lab cards show at once */
        await sbLabFetch(kind, pickIds);
      }
      sbLabApply(kind);
    }
    function sbLabWire(sel, kind) {
      if (!sel || sel.__sbLabWire) return;
      sel.__sbLabWire = 1;
      sel.addEventListener('change', function () { sbLabOnChange(sel, kind); });
    }
    /* z465: core may replace the select node; document delegation catches
       a change on a fresh unwired select too (dedupe same value/time) */
    var sbLabLastChange = {};
    document.addEventListener('change', function (ev) {
      var t = ev && ev.target;
      if (!t || (t.id !== 'vzWFilter' && t.id !== 'vzFilter')) return;
      var kind = t.id === 'vzWFilter' ? 'written' : 'mcq';
      var key = kind + '|' + (t.value || '');
      var now = Date.now();
      if (sbLabLastChange[key] && now - sbLabLastChange[key] < 400) return;
      sbLabLastChange[key] = now;
      if (!t.__sbLabWire) sbLabOnChange(t, kind);
    });
    var sbLabSection = { written: null, mcq: null };
    var sbLabTickSig = { written: '', mcq: '' }; /* z505 */
    var sbLabObserved = {};
    function sbLabTick() {
      if (sbFrozen() || window.__sbTagPickActive) return;
      if (!sbLabState.written && !sbLabState.mcq &&
          !document.getElementById('vzFilter') && !document.getElementById('vzWFilter')) return; /* z476 */ /* z469: no lab repaint behind open sheet */
      /* z465: section/part switch updates count and clears the old
         section's lab pick (its ids do not render in the new section;
         keeping it blanked/truncated the list until re-select) */
      /* z466: no clear on detected section change -- tab repaint made
         the detected section flip and wiped the pick before it applied.
         Real section-tab clicks clear it (listener below). */
      [['written', 'vzWFilter', sbLabWrittenType()], ['mcq', 'vzFilter', mPart()]].forEach(function (row) {
        sbLabSection[row[0]] = row[2];
        if (sbLabState[row[0]]) sbLabSels(row[1]).forEach(function (s) {
          if (s.value !== sbLabState[row[0]].v) s.value = sbLabState[row[0]].v;
        });
      });
      sbLabSels('vzWFilter').forEach(function (s) { sbLabPaint(s, 'written'); sbLabWire(s, 'written'); });
      sbLabSels('vzFilter').forEach(function (s) { sbLabPaint(s, 'mcq'); sbLabWire(s, 'mcq'); });
      /* z465: loader runs before payload builds #list/#mcqList, so the
         one-time observer install found nothing; install when present */
      if (typeof MutationObserver !== 'undefined') {
        ['list', 'mcqList'].forEach(function (id) {
          var el = document.getElementById(id);
          if (el && !sbLabObserved[id]) {
            sbLabObserved[id] = 1;
            new MutationObserver(function () {
              if (!sbFrozen()) sbLabHide(id === 'list' ? 'written' : 'mcq'); /* z469 */
            }).observe(el, { childList: true });
          }
        });
      }
      /* z465: core resets limit=40/mcqLimit=20 on any filter/section
         change, lab cards appended at DB end fall out of the slice;
         re-apply (grow+render) while a pick is active and truncated */
      ['written', 'mcq'].forEach(function (kind) {
        var pick = sbLabPickSet(kind);
        if (!pick) return;
        var shown = sbLabHide(kind);
        var dbSet = {};
        (gvar(kind === 'written' ? 'DB' : 'MCQ_DB') || []).forEach(function (x) { if (x) dbSet[x.id] = 1; });
        var inDb = pick.ids.filter(function (id) { return dbSet[id]; }).length;
        /* z505: same truncated signature must not re-render every
           700ms tick forever (button blink); retry only on change */
        var sig = pick.v + '|' + shown + '|' + inDb;
        if (shown < inDb && sbLabTickSig[kind] !== sig) { sbLabTickSig[kind] = sig; sbLabApply(kind); }
      });
    }
    setInterval(sbLabTick, 700);
    /* z466: real section/part tab click clears that kind's lab pick;
       sheet close re-applies it (close restores toolbar nodes). */
    document.addEventListener('click', function (ev) {
      var t = ev && ev.target; if (!t) return;
      var id = t.id || (t.closest && t.closest('[id]') && t.closest('[id]').id) || '';
      if (['secEx', 'secCh', 'subPy', 'subCm'].indexOf(id) >= 0) {
        var web = document.getElementById('subWebsite');
        if (web && !web.hidden) sbLabState.mcq = null; else sbLabState.written = null;
      }
      if (id === 'subWebsite') sbLabState.mcq = null;
      if (id === 'sbFilterClose' || id === 'sbFilterDone' ||
          (t.className && String(t.className).indexOf('sb-fs-back') >= 0)) {
        setTimeout(function () { sbLabApply('written'); sbLabApply('mcq'); }, 80);
      }
    }, true);
    document.addEventListener('click', function (ev) {
      var el = ev && ev.target, hops = 0;
      while (el && hops++ < 4) {
        var hint = String(el.id || '') + ' ' + String(el.textContent || '').slice(0, 60);
        if (el.id === 'rf' || (/(filter|ফিল্টার)/i.test(hint) && /(reset|রিসেট)/i.test(hint))) {
          setTimeout(function () {
            sbLabState.written = null; sbLabState.mcq = null;
            ['vzWFilter', 'vzFilter'].forEach(function (id) {
              sbLabSels(id).forEach(function (s) { if (s.value) s.value = ''; });
            });
            sbLabHide('written'); sbLabHide('mcq');
          }, 60);
          return;
        }
        el = el.parentElement;
      }
    }, true);
  } catch (e) {}
  nitInstall();
})();

/* z472 test-only merged module+voice search (user approved small wiring
   only; both engines' internal logic unchanged). One bar: module overlay
   input (typing = module/settings/topic) + mic beside it. Mic drives the
   existing voice engine hidden offscreen; transcript lands in the same
   bar; voice result nodes move into the same list (handlers preserved,
   title duplicates dropped). Sidebar voice entry now opens this merged
   bar instead of the separate panel. Written keyword bar untouched, no
   unified question search. Mic permission only on mic tap (existing
   engine), AI fallback manual 5/day (existing engine). Rollback
   rollback-z471. */
;(function () { try {
  var sbMerged = null, sbLastVsVal = '';
  /* design: css/design.css (merged search rules) */
  function vsRoot() { return document.getElementById('vsRoot'); }
  function hideVs() {
    var r = vsRoot(); if (!r) return;
    if(!r.classList.contains('sb-vs-off'))r.classList.add('sb-vs-off'); if(!r.classList.contains('sb-vs-on'))r.classList.add('sb-vs-on');
    var nav = document.getElementById('glossyNav');
    if (nav && nav.classList.contains('vs-takeover')) nav.classList.remove('vs-takeover');
  }
  function ensureVs() {
    if (window.VoiceSearch && !vsRoot()) {
      var hadMenu = document.body.classList.contains('menu');
      try { window.VoiceSearch.open(''); } catch (e) {}
      if (!hadMenu) document.body.classList.remove('menu');
      document.querySelectorAll('[data-go="voicesearch"]').forEach(function (el) { el.classList.remove('active'); });
    }
    hideVs();
    return vsRoot();
  }
  function fireInput(el) {
    try { el.dispatchEvent(new Event('input', { bubbles: true })); }
    catch (e) { try { var ev = document.createEvent('Event'); ev.initEvent('input', true, false); el.dispatchEvent(ev); } catch (e2) {} }
  }
  function listElOf(ov) {
    var card = ov.children && ov.children[0];
    return card && card.children && card.children[1];
  }
  function mergeVoiceResults() {
    if (!sbMerged) return;
    var r = vsRoot(); if (!r) return;
    var vl = r.querySelector('.vs-list'); if (!vl || !vl.children || !vl.children.length) return;
    var listEl = listElOf(sbMerged.ov); if (!listEl) return;
    var box = document.getElementById('sbVsMerged');
    if (!box || box.parentElement !== listEl) {
      box = document.createElement('div'); box.id = 'sbVsMerged'; box.className = 'sb-vs-merged';
      listEl.appendChild(box);
    }
    var titles = {};
    Array.prototype.forEach.call(listEl.children, function (b) {
      if (b !== box) titles[String(b.textContent || '').trim()] = 1;
    });
    while (vl.children.length) {
      var node = vl.children[0];
      var bEl = node.querySelector && node.querySelector('b');
      var title = bEl ? String(bEl.textContent || '').trim() : '';
      var dup = title && Object.keys(titles).some(function (t) { return t.indexOf(title) === 0; });
      if (dup && node.classList && node.classList.contains('vs-item') &&
          !node.getAttribute('data-vs-ai') && !node.getAttribute('data-vs-retry')) {
        node.remove(); continue;
      }
      box.appendChild(node);
    }
  }
  function inject(ov) {
    var input = ov.querySelector('input'); if (!input) return;
    /* z475: overlay node is reused on reopen with the old row+mic still
       inside; re-injecting added a second mic and squeezed the input to a
       tiny pill. Reuse the existing mic, drop any duplicates. */
    var mics = ov.querySelectorAll('#sbMergedMic');
    if (mics.length) {
      for (var i = 1; i < mics.length; i++) mics[i].remove();
      var mic0 = mics[0];
      var row0 = mic0.parentElement;
      if (row0) { row0.className = 'sb-merged-row'; row0.className = 'sb-merged-row'; }
      
      sbMerged = { ov: ov, input: input, mic: mic0 };
      return;
    }
    var head = input.parentElement; if (!head) return;
    var row = document.createElement('div');
    row.className = 'sb-merged-row';
    row.className = 'sb-merged-row';
    head.insertBefore(row, input); row.appendChild(input);
    
    if (input.placeholder && input.placeholder.indexOf('🎤') < 0)
      input.placeholder = input.placeholder.replace(/…$/, '') + ' — বা 🎤 বলুন…';
    var mic = document.createElement('button');
    mic.type = 'button'; mic.id = 'sbMergedMic'; mic.textContent = '🎤 বলুন';
    mic.setAttribute('aria-label', 'ভয়েস সার্চ');
    row.appendChild(mic);
    mic.onclick = function (ev) {
      if (ev) ev.preventDefault();
      var r = ensureVs();
      if (!r) { mic.textContent = '🎤 পরে'; return; }
      var vm = r.querySelector('.vs-mic');
      if (vm) vm.click();
    };
    input.addEventListener('input', function () {
      var q = input.value;
      if (!window.VoiceSearch) return;
      var r = ensureVs(); if (!r) return;
      var vi = r.querySelector('input');
      if (vi && vi.value !== q) {
        sbLastVsVal = q; vi.value = q; fireInput(vi);
        if (!q) { var vl = r.querySelector('.vs-list'); if (vl) vl.innerHTML = ''; }
      }
    });
    sbMerged = { ov: ov, input: input, mic: mic };
  }
  function tick() {
    var ov = document.getElementById('modSearchOverlay');
    if (!ov) {
      if (sbMerged) {
        sbMerged = null;
        if (window.VoiceSearch) { try { window.VoiceSearch.close(); } catch (e) {} }
        var r0 = vsRoot(); if (r0) r0.classList.remove('sb-vs-off');
      }
      return;
    }
    if (!sbMerged || sbMerged.ov !== ov) inject(ov);
    if (!sbMerged) return;
    var dupMics = ov.querySelectorAll('#sbMergedMic');
    for (var di = 1; di < dupMics.length; di++) dupMics[di].remove();
    var r = vsRoot(); if (!r) return;
    var vi = r.querySelector('input');
    if (vi && vi.value && vi.value !== sbLastVsVal && vi.value !== sbMerged.input.value) {
      sbLastVsVal = vi.value;
      sbMerged.input.value = vi.value;
      fireInput(sbMerged.input);
    }
    var vm = r.querySelector('.vs-mic');
    if (vm && sbMerged.mic) {
      var t = String(vm.textContent || '🎤 বলুন');
      sbMerged.mic.textContent = t.indexOf('🎤') >= 0 ? t : '🎤 ' + t;
      if (vm.classList.contains('rec')) { if(!sbMerged.mic.classList.contains('rec'))sbMerged.mic.classList.add('rec'); } else if (sbMerged.mic.classList.contains('rec')) sbMerged.mic.classList.remove('rec');
    }
    mergeVoiceResults();
  }
  /* voice entry opens the merged bar, not the separate panel */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('[data-go="voicesearch"]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    if (window.__turingModuleSearch) window.__turingModuleSearch();
  }, true);
  /* shield: voice engine closes its panel on any outside click; while the
     merged bar is open, hide root during capture so it survives, restore
     after (keeps recording + AI callback alive) */
  document.addEventListener('click', function (e) {
    var ov = document.getElementById('modSearchOverlay');
    if (!ov || !e.target || !e.target.closest || !e.target.closest('#modSearchOverlay')) return;
    var r = vsRoot();
    if (r && r.classList.contains('sb-vs-on')) {
      r.classList.remove('sb-vs-on');
      setTimeout(function () { if (document.getElementById('modSearchOverlay')) hideVs(); }, 0);
    }
  }, true);
  /* voice result tap: destination opens via its own handler, then close bar */
  document.addEventListener('click', function (e) {
    var item = e.target && e.target.closest && e.target.closest('.sb-vs-merged .vs-item');
    if (!item || item.getAttribute('data-vs-ai') || item.getAttribute('data-vs-retry')) return;
    setTimeout(function () {
      var ov = document.getElementById('modSearchOverlay');
      if (ov) ov.click();
    }, 80);
  }, false);
  setInterval(tick, 250);
} catch (e) {} })();
