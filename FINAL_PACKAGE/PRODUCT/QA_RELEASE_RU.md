# QA, Release Policy and Acceptance Gates

## 1. Verified CI baseline for the source snapshot

For commit `1feb3c27f74959d88338a08b6c015dab10cab7a0` on 28.12.2026, the connected GitHub Actions runs reported success:
- Backend: dependencies installed, compatible security updates applied, npm audit passed, Prisma schema validation passed, Prisma client generated, PostgreSQL migrations passed, TypeScript build and Vitest passed (6/6 contract tests), Docker image build passed.
- Production Gates: dependency audit, structural checks, runtime size budgets and platform checks passed.
- Quality: static smoke checks passed.
- E2E: Chromium and WebKit decision-loop, profile and cloud identity scenarios passed in their test environment.
- Screenshot: mobile viewport capture and artifact upload passed.

These results are CI evidence for the tested commit and test configuration. They do not replace production deployment verification, independent penetration testing, real-device testing or live sports-provider validation.

## 2. Pull request gates

### Frontend
- npm dependency audit at high severity.
- JavaScript syntax checks for all active scripts.
- index.html references resolve to existing assets.
- Production CSP and Permissions-Policy are explicit and tested.
- Service worker caches required static assets and never caches auth/API/config.
- Runtime bundle size budgets: total 520 KB, JS 340 KB, CSS 170 KB, HTML 22 KB unless a documented architecture exception is approved.
- PWA install/offline/upgrade behavior.
- Accessibility smoke: focus order, keyboard, labels, reduced motion, contrast.

### Backend
- dependency audit and compatible remediation;
- Prisma validate/generate;
- migrations against clean PostgreSQL;
- TypeScript strict build;
- source contract tests must execute at least one test (never allow green empty suite);
- ownership/isolation/sync conflict tests;
- API schema, rate limit and no-store tests;
- Docker build and startup smoke test.

### Product E2E
- local preview startup;
- signup/sign-in/recovery when cloud environment is configured;
- session restore, sign-out, deletion;
- diagnostic completion;
- briefing → Thesis → lock;
- live notes do not mutate locked Thesis;
- Replay reflection required;
- Sports IQ and Memory update only once per Replay;
- profile and preferences persist;
- RU/UK/EN and light/dark;
- offline start and stale-data labels;
- export/import/reset;
- mobile widths and safe areas;
- notification permission opt-in/out if enabled.

## 3. Test design principles

- Every external provider has fixtures, malformed payload tests, timeout, rate-limit, empty result and stale-data cases.
- Every AI prompt has golden cases and adversarial/hallucination cases.
- Every score has formula tests and sample-size warnings.
- Every user data route has cross-user authorization tests.
- Every migration tests fresh DB and upgrade from last supported schema.
- E2E should verify observable user behavior, not implementation string matches alone.
- Never use `--passWithNoTests` in a way that can silently hide a missing test suite.

## 4. Device test matrix

Minimum:
- iOS Safari current and one previous major version;
- Android Chrome current and one previous major version;
- desktop Chrome, Safari and Edge;
- low-memory mobile profile;
- narrow viewport, large text, landscape;
- poor network, offline, slow provider and expired session.

Automated Chromium/WebKit tests are useful but do not prove every iOS/Android hardware behavior.

## 5. Data and AI validation gates

For every key metric:
- definition and unit;
- provider;
- freshness threshold;
- sample-size minimum;
- fallback and unknown behavior;
- expected range / anomaly rules.

For every AI surface:
- source context is auditable;
- no fabricated player availability/lineup/stats;
- outputs conform to schema;
- confidence rationale exists;
- answer degrades safely when data is absent;
- user can see a demo/source status;
- model output never mutates locked Thesis.

## 6. Production launch gates

- production host and HTTPS verified;
- CSP/CORS/Permissions-Policy exact;
- secrets configured and rotated;
- Supabase redirect URLs and SMTP tested;
- DB backups and tested restore;
- provider key, terms and rate limits verified;
- AI cost caps and alert thresholds;
- push opt-in and unsubscribe verified;
- monitoring, incident response and rollback ready;
- external security review closed;
- support/legal/privacy content approved;
- pilot feedback and retention evidence reviewed.

## 7. Release definition

A release is complete only when the build artifact, source revision, migrations, configuration schema, prompt versions, CI evidence, known limitations, rollback notes and release owner are recorded. A green CI badge alone is not a release.
