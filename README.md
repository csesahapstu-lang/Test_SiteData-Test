# Turing IT Job Solution — Staging Site

Staging copy used to build and verify changes before production. Access is
behind login; question/content data is loaded from the backend after sign-in
and must not be committed here. Staging and production share backend data, so
test actions can affect real data even though only the code differs.

## Run locally

Serve this directory with any static file server, for example:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/`. Backend-backed features require the
project's configured services and an authorized account.

## Repository layout

- `index.html` — staging entry point and version guard.
- `js/` — current runtime JavaScript, encoded bundles (`.dat`), and `ver.txt`.
- `api/` — server-side API functions deployed separately.
- `firebase.json` — Firebase configuration used by this copy.
- `manifest.webmanifest`, icons, splash files — PWA and branding assets.
- `README-TEST.md` — short staging reminder.
- `src/README.md` — source-module map and the safe, staged migration plan.

## Deploy and promotion

Batch small changes into one commit where possible; each test commit can
trigger an API deployment and consume the free daily deployment allowance.
Verify the live `js/ver.txt` after pushing. Promote to production only after
the change is checked here and an exact promotion scope is approved.

## Safety rules

- Never commit passwords, API keys, service-account files, OTP/PIN values, or
  private question data.
- Do not move or rename runtime files casually: HTML, loaders, caches, and
  encoded bundles refer to current paths.
- Audit background reads/writes before changing polling, listeners, heartbeat,
  or data loading; idle use should not create unexplained quota use.
- `src/` is currently documentation/mapping only; runtime code still loads from
  its existing paths, so adding it does not change site behaviour.

## LOCKED: read-reduction architecture (owner order, 2026-12-26)

Do not change this architecture in future work without the owner's explicit
order. Regression guard: `tests/read-reduction-lock.test.mjs` — if it fails,
the change broke a locked rule; fix the change, do not weaken the test.

1. Only as much data as is viewed/needed is pulled. Login/home never preloads
   full Written+MCQ (~190 encrypted parts); only meta plus the opened
   chapter's parts load. MCQ/Chapter-wise load only when opened.
2. Weak, Self Assessment, Study Plan and Game pull only their needed
   chapter/question subset (`__ensureWeakChapters`, `__ensureStudyChapters`,
   `__ensureGameChapters`, `__ensureChapters`) — never a full-file pull on open.
3. Admin home never whole-reads `users`/`publicProfiles`/`accessControl`/
   `userFlags`: count queries plus a 25-user page with search
   (`AP_PAGE=25`, `apUserPage`). Explicit Admin list views cap at 100 recent
   users (`apUsersUpTo(d,100)`); only CSV download may fetch the whole list.
4. User-panel lists stay limited/paginated (league, daily dashboard,
   recent-exam, blog, mention directory, study room).
5. No direct-Firestore fallback after a gate failure (double read / bypass):
   `contentV2` goes through the gate; gate failure uses cache or a clear
   retry error. Anti-theft limits are never raised to make loading work.
6. Loader stays single-flight, global concurrency cap 8, max 2 attempts,
   checked cache 6h (warm reload = 0 question reads), Data OFF = cache-only
   with 0 access/meta/part reads.
7. No question loading percent/bar UI — only a small non-blocking
   "লোড হচ্ছে…" indicator.

## LOCKED: write-reduction architecture (owner order, 2026-12-26)

Do not change without the owner's explicit order. Regression guard:
`tests/write-reduction-lock.test.mjs` — if it fails, fix the change,
do not weaken the test.

1. Sync debounce 60s idle / 5min max; tab hide/pagehide flushes at once;
   dirty state persists locally, so no data loss. Fast flush only on a
   big shrink (clear/delete), never on a single mark toggle.
2. Same-value `setItem` is not dirty; unchanged values are never
   re-pushed (dedupe). Idle use creates no writes except heartbeat.
3. Heartbeat 30min, visible tab only, persisted lastBeat (reload does
   not re-beat); active window 45min.
4. AI usage counter batches locally, one write per 5min or on
   hide/pagehide — never per question. Badge publish only on badge
   change/expiry gate; streak/room publish deduped by signature.
5. Admin action log stays one write per action (audit/undo) and sync
   meta stays one write per flush (manifest/delete/cross-device) —
   these are deliberate, not regressions to "optimise" away.

## LOCKED: unit testing rule (owner order, 2026-12-26)

Do not change without the owner's explicit order.

1. Every unit/feature launch ships with a behaviour/DOM unit test in
   `tests/` in the same batch — marker-only assertions are not enough
   for visible behaviour; test the real DOM path or state transition.
2. `npm test` is the gate before every push: the full suite must pass.
   A failing test blocks the push; fix the change, do not weaken,
   skip or delete the test to make it pass.
3. Tests must not pin the current version string or a local snapshot
   path — assert version format and read files relative to the repo,
   so a version bump never breaks the suite by itself.
4. A regression found on the owner's screen gets a test that would
   have caught it, in the same fix batch.
