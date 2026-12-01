# VELQOR Architecture — 6.9

VELQOR is a football-first sports intelligence product. The codebase preserves legacy NOVIQ runtime identifiers and storage keys for backward compatibility; those identifiers are not user-facing brand names.

## Current runtime layers

1. polyfills-v52.js — browser compatibility.
2. runtime-config.js, auth-client.js, api-client.js — optional cloud identity and network-only API boundary.
3. data.js — curated offline/demo fixtures, never silently treated as live records.
4. core-v52.js — schema-7 state, storage migration, decision loop, Sports IQ and local rules.
5. platform-v6.js — release 6.9 metadata, feature flags, bounded local telemetry and crash capture.
6. app-v52.js — primary navigation, match list, profile and product orchestration.
7. match-engine-v67.js — evidence validation, freshness, confidence and conditional scenarios.
8. match-intelligence-ui-v67.js — provider facts, event timeline and user observations in Match Detail.
9. match-intelligence-v69.js / match-intelligence-v69.css — provider-grounded Match Lab: team comparison, contextual form, player aggregates and Game Plan.
10. match-detail.js, velqor-experience.js, velqor-world-ui.js, velqor-tactical-lab.js, velqor-match-briefing.js — Match Detail and progressive experience layers.
11. a11y-v52.js — focus, inert behavior and keyboard accessibility.
12. sw-v52.js — versioned offline asset cache; runtime configuration, auth and API traffic remain network-only.

## Backend and normalized data

The backend uses Fastify, Supabase JWT verification, Prisma and PostgreSQL. Provider credentials remain server-side. Sportmonks is the geospatial/lineup-rich adapter; Football-Data is a compatibility adapter with narrower coverage.

Persisted domain models include Profile, Match, Team, Venue, Competition, Thesis, Replay, Memory and PushDevice. Player match statistics are retained as normalized, provenance-bearing records inside the permitted Match payload; there is no independent Player identity table in this release.

The Sportmonks adapter normalizes fixtures, teams, competitions, venues, timeline events, starting lineups, unavailable-player reports and team statistics. Release 6.9 also normalizes each lineup entry's details into player statistics with provider type IDs/codes, names, values, retrieval timestamps and publication provenance.

## Match Intelligence 6.9 data flow

1. Match Detail is opened for a selected fixture.
2. Match Lab requests a 31-day history through the authenticated API.
3. Only records whose fixture and statistic provenance are mode=provider, verified=true, licenseReviewStatus=approved, with provider key, record ID, source and retrieval time, enter the aggregates.
4. Team comparisons use matching statistic keys and the selected fixture competition; sample counts stay visible.
5. Contextual form uses completed scores and immutable provider team IDs. Opponent points-per-game uses the same competition sample and excludes the direct fixture.
6. Player Intelligence aggregates actual lineup-detail fields across the most recent five completed fixtures in the window. It displays no synthetic overall player score.
7. Existing Match Engine evaluates evidence coverage/freshness and returns conditional scenarios. It does not create win probabilities or odds.

If the provider token, provider integration or publication-rights flag is inactive, Match Lab renders an explicit unavailable/empty state. It never fills missing statistics with sample or generated values.

## Data, rights and evidence boundaries

- Curated fixtures are not live data, even when their demo status label is LIVE.
- Provider ingestion and public display remain blocked until the operator has valid written publication rights. A paid API subscription is not itself proof of storage/display/redistribution rights.
- Provider source, provider record ID, retrieval time, freshness and license-review status must be preserved through normalization and display.
- Null means unknown; do not substitute zero or guessed values.
- Team-statistic keys are compared only when provider identifiers match and competition scope is the same.
- Historical samples and player values must expose their sample size; they are not season-long ratings unless the provider supplies that season scope.
- AI output must be grounded in retrieved records and expose source context, missing inputs and uncertainty.

## State compatibility

The domain store continues to use noviq-v5.2-state, schema version 7. Platform diagnostics use noviq-v6-platform. These keys remain unchanged. Match Lab state is transient UI state; it does not alter Match Thesis, Replay or account records.

## Security and offline behavior

- Runtime config and all /v1/*, auth and health/readiness endpoints are network-only.
- The service worker caches only static app assets; provider API responses are not cached.
- No provider or service-role secret may appear in browser code or local storage.
- Precise location stays request-scoped and is not added to the Match Intelligence history query.

## Quality gates

Every release must pass frontend smoke, provider model, production budget, dependency audit, Chromium/WebKit user journeys, Prisma validation/migrations, TypeScript build and backend contract tests.

See [Match Intelligence 6.9 implementation notes](MATCH_INTELLIGENCE_V69.md), [Sports Provider Setup](SPORTS_PROVIDER_SETUP.md), and [VELQOR 12-Month Roadmap](VELQOR_12_MONTH_ROADMAP.md).
