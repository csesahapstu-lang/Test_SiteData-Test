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
