# VELQOR 6.9 Architecture

VELQOR 6.9 retains the existing version-7 product-state schema and extends the browser application with an isolated Match Intelligence module.

## Runtime order

1. polyfills-v52.js — browser compatibility.
2. runtime-config.js, auth-client.js, api-client.js — optional identity and cloud API boundaries.
3. data.js — curated match fixtures.
4. core-v52.js — state migration, storage, Match Thesis, Replay and Sports IQ.
5. platform-v6.js — release metadata, local telemetry and crash capture.
6. app-v52.js — core screen rendering and delegated navigation.
7. a11y-v52.js, mvp-beta.js, prelaunch-v61.js — accessibility, beta controls, identity and profile.
8. match-intelligence-v69.js — independent Match Lab UI and comparison logic.
9. match-intelligence-v69.css — premium responsive styling.

## Match Intelligence boundaries

The module exposes N.matchIntelligence with:
- teams: curated team profile objects.
- contextualScore(game): transparent result/context score.
- formSummary(team): result-only and context-adjusted form aggregates.
- getComparison(): active team and tab selection.

Contextual form is a transparent illustrative calculation using result, opponent strength, away venue and short rest. It is not an official league rating. The player layer currently uses role archetypes rather than live player records. All numerical samples are marked as demonstration data.

## Integration contract

The module adds a fifth navigation destination and mounts its screen after the existing Match Center. It does not change the stable state schema, rewrite existing Match Thesis/Replay records, or claim provider-backed facts.

Future live integrations should resolve provider and competition identifiers, team/player IDs and roster validity dates, source timestamps and freshness, confirmed vs projected lineup status, event/stat coverage and quality flags. A live adapter must keep observed source facts separate from model interpretations and must not silently fall back to sample values.

## Compatibility and security

- Existing noviq-v5.2-state and backup keys remain unchanged to protect user progress.
- The internal window.NOVIQ namespace remains for backward compatibility; visible branding and PWA metadata use VELQOR.
- Runtime configuration remains network-only and is not precached.
- API/auth endpoints remain network-only; no service-role secret is allowed in the browser.
- Reduced-motion, responsive breakpoints and keyboard focus styling remain enabled.

## Release gates

Run smoke, production budget, MVP, Match Intelligence and browser E2E tests before promotion.
