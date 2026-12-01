# VELQOR Architecture — 6.9

VELQOR is a football-first sports intelligence product. The codebase preserves legacy NOVIQ runtime identifiers and storage keys for backward compatibility; those identifiers are not user-facing brand names.

## Frontend runtime

1. polyfills-v52.js — browser compatibility.
2. runtime-config.js, auth-client.js, api-client.js — runtime configuration, optional identity and API boundary.
3. data.js — curated offline/demo fixtures; never treated as live facts.
4. core-v52.js — version-7 state schema, storage, migration, local AI rules, Match Thesis, Replay and Sports IQ.
5. platform-v6.js — release metadata, feature flags, bounded local telemetry, crash capture and performance marks.
6. app-v52.js — primary navigation, Match Center and interaction orchestration.
7. match-engine-v67.js, match-detail.js, match-intelligence-ui-v67.js — evidence-gated match model, detail overlay and verified timeline.
8. match-intelligence-v69.js — Match Lab: team comparison, as-of contextual form, player-level aggregation and conditional Game Plan.
9. match-intelligence-v69.css — responsive Match Lab layout, source states and reduced-motion support.
10. sw-v52.js — offline cache; runtime configuration, auth and API traffic remain network-only.

The 6.9 Match Lab mounts inside the existing match detail overlay. It does not introduce a second match engine or replace the existing Match Thesis / Replay workflow.

## Backend and provider adapters

The backend uses Fastify, Supabase JWT verification, Prisma and PostgreSQL. Provider credentials remain server-only. The provider layer supports football-data and Sportmonks for their existing Match Center use cases.

The 6.9 Match Lab's detailed team and player analytics require Sportmonks with publication rights explicitly approved. Its fixture request includes normalized team statistics and lineups.details.type; the normalizer preserves per-player statistic type/code/group/value and provenance. The football-data adapter does not currently provide the same lineup-detail contract, so the UI reports the capability boundary rather than showing fabricated data.

## Match Intelligence 6.9

- Team comparison: comparable statistic codes only, scoped to the selected competition, displayed as provider averages with sample counts. There is no composite Team IQ.
- Contextual form: last five completed fixtures from a 31-day window anchored to the selected match kickoff. It includes W-D-L, points per game, venue, rest interval and opponent PPG where at least three same-competition matches remain after excluding the direct fixture.
- Player Intelligence: aggregated verified lineup details over the last five prior completed fixtures. Provider fields are kept distinct; source ratings are not replaced by a proprietary generated score.
- Game Plan: consumes existing conditional scenarios, triggers, invalidation conditions and missing-input coverage from the 6.7 engine. It does not generate win probabilities or odds.

The selected fixture's kickoff is an information boundary. Fixtures after kickoff and the selected fixture itself are excluded from historical team/player aggregates to avoid look-ahead leakage. Each provider record must pass provenance, verification and publication-rights checks. Missing values remain missing.

## Data and evidence boundaries

- Curated bundled fixtures are illustrative and are never promoted to provider facts.
- Provider-backed facts preserve provider key, provider record ID, source URL/name, retrieval timestamp, verification and publication-rights status.
- Form is limited to the returned 31-day provider window; it is not a season rating or league table.
- Opponent PPG is withheld when the same-competition sample contains fewer than three completed matches.
- Player Intelligence only renders supported fields present in the provider response. A lineup without detailed stats remains a lineup, not a made-up player rating.
- AI output must distinguish retrieved evidence from model interpretation and expose source context, uncertainty and missing inputs.

## State compatibility

The domain store continues to use noviq-v5.2-state; platform diagnostics use noviq-v6-platform. Do not rename these keys as part of visual/product work. Any migration must be additive, tested with old and new fixtures, and retain export/restore capability.

## Quality gates

Every release milestone must pass frontend smoke, product contract and Match Intelligence aggregation tests; production bundle budgets and offline service-worker asset checks; dependency audit and backend TypeScript build; provider normalization and backend contract tests; Chromium and WebKit end-to-end journeys; responsive, accessibility, offline and provider-unavailable states.

See VELQOR 12-Month Roadmap, 6.7 Baseline Audit and Match Intelligence 6.9.
