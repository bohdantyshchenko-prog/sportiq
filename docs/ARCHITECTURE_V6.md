# VELQOR Architecture — 6.6 Baseline

VELQOR is a football-first sports intelligence product. The current codebase preserves legacy NOVIQ runtime identifiers and storage keys for backward compatibility; those identifiers are not user-facing brand names.

## Current runtime layers

1. `polyfills-v52.js` — compatibility.
2. `data.js` — curated offline/demo sports content.
3. `core-v52.js` — domain rules, storage, migration, AI rules and Sports IQ.
4. `platform-v6.js` — release metadata, feature flags, bounded local telemetry, crash capture and performance marks.
5. `app-v52.js` — primary navigation, screens and interaction orchestration.
6. `home-experience-polish.js`, `decision-lens.js`, `velqor-ten.js`, `match-engine.js`, `match-detail.js`, `velqor-experience.js` — incremental product experience layers.
7. `a11y-v52.js` — focus management, inert behavior and keyboard accessibility.
8. `sw-v52.js` — offline asset cache; runtime configuration, auth and API traffic remain network-only.

## Backend

The backend uses Fastify, Supabase JWT verification, Prisma and PostgreSQL. Environment-based adapters are prepared for a football data provider, server-side OpenAI and Web Push. Provider/API credentials are server-only.

Current persisted domain models are Profile, Match, Thesis, Replay, Memory and PushDevice. Team, Player, provider-source and normalized event models are planned; they must be designed before building data-dependent team/player intelligence screens.

## Data and evidence boundaries

- The checked-in runtime configuration defaults to local/demo mode.
- Curated fixtures are not live data, even when their demo status label is `LIVE`.
- Every future provider-backed record must preserve provider name, provider record ID, retrieval time, source/update time and freshness status.
- AI output must be grounded in retrieved records and must expose source context, missing inputs and uncertainty.
- Match factor weights are preliminary design choices; they are not statistically calibrated probabilities.

## State compatibility

The domain store continues to use `noviq-v5.2-state`. Platform diagnostics use `noviq-v6-platform`. Do not rename these keys as part of visual/product work. Any migration must be additive, tested with old and new fixtures, and retain export/restore capability.

## Adapter boundaries

Future integrations must sit behind explicit contracts:

- Sports Provider Adapter
- Provider Source/Provenance Registry
- AI Provider Adapter
- Authentication Adapter
- Analytics Adapter
- Remote Configuration Adapter
- Payments Adapter

Provider payloads must be normalized before they reach UI or analysis services. No client component may call a provider directly or use provider-specific field names as the canonical domain model.

## Quality gates

Every feature milestone must pass:

- smoke and product contract tests;
- production bundle budgets derived from the actual entrypoint;
- dependency and backend security audits;
- Chromium and WebKit end-to-end journeys;
- backend contract tests and migration validation where backend/schema changes are made;
- responsive, accessibility, offline and failure-state checks.

See [VELQOR 12-Month Roadmap](VELQOR_12_MONTH_ROADMAP.md) and [6.6 Baseline Audit](VELQOR_6_6_BASELINE.md).
