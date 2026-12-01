> Historical snapshot: this was the pre-6.7 audit. The current baseline and status of completed foundation changes are documented in [VELQOR 6.7 Engineering Baseline](VELQOR_6_7_BASELINE.md).

# VELQOR 6.6 — Engineering Baseline Audit

**Audit date:** 2026-11-28  
**Branch reviewed:** `feat/velqor-home-experience-polish`  
**Default branch:** `main`  
**Purpose:** establish a verified starting point for the 12-month roadmap.

## Confirmed current architecture

- Static/mobile-first frontend built from browser JavaScript modules and CSS; the current runtime is still internally namespaced as `window.NOVIQ`.
- Local domain storage retains the `noviq-v5.2-state` key. This is a compatibility boundary and must not be renamed without migration tests.
- Platform layer records bounded, redacted local diagnostics. Its current implementation does not transmit telemetry.
- Frontend runtime configuration defaults to `demoMode: true`, local preview enabled and an empty `apiBaseUrl`.
- Curated offline fixtures include statuses such as `LIVE`; these are fixture labels, not proof of a current provider feed.
- Backend uses Fastify, Supabase JWT verification, Prisma and PostgreSQL. Optional environment configuration exists for football-data.org, OpenAI and Web Push.
- The Prisma schema currently defines Profile, Match, Thesis, Replay, Memory and PushDevice. Team, Player, provider-source and normalized match-event entities are not yet represented as first-class models.
- Match Intelligence currently exposes preliminary factor weights and conditional scenarios. They are not calibrated predictive coefficients and must not be presented as win probabilities.

## Quality infrastructure already present

- `tests/smoke.mjs`: runtime wiring, syntax, offline cache and product contracts.
- `tests/production-gates.mjs`: static bundle size, security headers and runtime safeguards.
- `tests/mvp-gates.mjs`: beta feedback and retention contracts.
- `.github/workflows/e2e.yml`: Playwright decision-loop and cloud identity scenarios across Chromium and WebKit.
- `.github/workflows/backend.yml`: PostgreSQL service, Prisma validation/migration, TypeScript build, backend tests and container build.

## Gaps found and first-cycle actions

| Finding | Risk | Month 1 action |
|---|---|---|
| MVP gate still expects the old `NOVIQ 6 MVP` text while the app shell is branded VELQOR | A correct brand migration can fail an obsolete assertion | Assert current VELQOR document metadata |
| Production budget uses a manually maintained partial asset list | New JS/CSS can escape the size budget | Derive asset list from actual script and stylesheet links in `index.html` |
| E2E workflow is PR/workflow-dispatch driven | Feature-branch pushes can bypass browser checks until a PR exists | Add push trigger for branches |
| E2E workflow does not run the three repository-level frontend gates | Static and budget regressions may not be caught by the main UI workflow | Run smoke, production and MVP gates before browser E2E |
| 6.6 interaction layer is not covered by browser E2E | Search/re-render/theme/language/modal behavior can regress silently | Add an end-to-end journey for all updated sections |

## Known limitations — not defects to hide

- This audit did not execute GitHub Actions, install dependencies, run Playwright or access production secrets.
- The browser runtime is not currently configured to use a production API endpoint in the checked-in default configuration.
- Provider access, data-license terms, production Supabase configuration, OpenAI key, Web Push credentials and hosting configuration require separate owner-controlled setup.
- No claim is made that the current branch is production-ready or that the UI changes have been physically verified on an iPhone.

## Exit criteria for the foundation

- Frontend static checks run on every feature-branch push and every pull request to main.
- The runtime budget includes all assets loaded by the application entry point.
- Playwright exercises the new 6.6 sections and their state changes.
- CI results are green in GitHub Actions on the feature branch.
- No merge to `main` is made until the user reviews the resulting checks and scope.
