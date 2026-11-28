# VELQOR 6.7 — Engineering Baseline Audit

**Audit date:** 2026-11-28  
**Branch:** `feat/velqor-home-experience-polish`  
**Default branch:** `main`

## Confirmed product state

- Platform and service-worker versions are 6.7.0.
- Fresh domain state starts with Sports IQ 0, zero completed loops, no calibration score and no personal patterns. These values are earned from user activity rather than prefilled.
- The curated dataset declares `mode: curated-demo`, `liveFeedConnected: false`, `provider: null`, `lastVerifiedAt: null` and `matchesAreFixtures: true`.
- Some fixture records still carry a `LIVE` status. That field is illustrative; the checked-in runtime remains `demoMode: true` with an empty `apiBaseUrl`.
- Match Intelligence factor weights are preliminary design hypotheses, not calibrated coefficients or win probabilities.

## Confirmed architecture

- Mobile-first static frontend with incremental JavaScript/CSS layers.
- Legacy `window.NOVIQ` namespace and `noviq-v5.2-state` store remain for backward compatibility.
- The local platform diagnostics layer is bounded and redacted.
- Backend uses Fastify, Supabase JWT verification, Prisma and PostgreSQL. Optional environment settings exist for football-data.org, OpenAI and Web Push.
- Prisma currently defines Profile, Match, Thesis, Replay, Memory and PushDevice. Team, Player, provider-source and normalized match-event entities are not yet first-class models.

## Foundation changes on this branch

- MVP gate now checks VELQOR document metadata, not the obsolete NOVIQ title.
- Production-budget inputs are derived from assets linked in `index.html`, including static pages and image assets.
- E2E workflow runs on branch pushes as well as pull requests to main.
- Smoke, production-budget and MVP gates run before browser E2E.
- Playwright covers Home focus, theme re-render, Match Center search/demo labels, Tactical Board, AI prompt starters and Profile/language re-render.
- Backend test command no longer permits a zero-test run to pass silently.

## Existing quality infrastructure

- `tests/smoke.mjs`: wiring, runtime syntax, offline cache, data provenance and product contracts.
- `tests/production-gates.mjs`: entrypoint-derived assets, runtime size budgets and security safeguards.
- `tests/mvp-gates.mjs`: beta feedback and retention contracts.
- `.github/workflows/e2e.yml`: Chromium and WebKit decision-loop, local/cloud identity and UI journeys.
- `.github/workflows/backend.yml`: PostgreSQL, Prisma validation/migration, backend build/tests and container build.

## Remaining unknowns

1. GitHub Actions must be inspected to confirm the branch checks actually pass; this audit does not claim a green CI run.
2. The checked-in runtime does not include a production API URL, provider credentials, Supabase production settings, OpenAI key, Web Push keys or hosting secrets.
3. Provider data rights, endpoint limits, player/competition coverage and pricing must be reviewed before a production feed is selected.
4. The database does not yet contain canonical Team, Player, ProviderSource or MatchEvent models.
5. Physical iPhone/Android verification has not been performed as part of this audit.

## Month 1 exit gate

- GitHub Actions is green for this branch in Chromium and WebKit.
- Frontend smoke, production and MVP gates pass.
- New UI journeys pass after theme/language changes and reload.
- Backend checks pass without allowing zero discovered tests.
- P0/P1 defects are resolved; lower-priority defects are tracked.
- No merge to `main` or production deployment occurs without review and explicit approval.
