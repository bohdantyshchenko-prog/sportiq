# VELQOR 6.9 — Sports Intelligence

**See What Others Miss.**

VELQOR turns football analysis into a structured intelligence workflow:

**Diagnostic → AI Briefing → Match Thesis → Decision Replay → Sports IQ**

## Release 6.9 — Match Intelligence

- Side-by-side team profile comparison across attack, pressing, build-up, defence and transitions.
- Contextual form with an explainable adjustment for opponent strength, away venue and short rest.
- Player Intelligence built around role profiles, impact, creation, progression and defensive contribution.
- Tactical matchup signals: press vs build-up, attack vs defence and transition space.
- Russian, Ukrainian and English labels, mobile-responsive layout and reduced-motion support.
- Offline-first delivery; the module is cached by the service worker.

## Data integrity

The current Match Intelligence pack is a curated illustrative dataset. Its scores and recent-form rows are **not real-time statistics**, verified match results, confirmed squads or provider-backed player ratings. The UI labels sample values and explicitly avoids producing win probabilities from them.

No live sports provider is connected in this release. A production feed should be integrated behind a Sports Provider Adapter with source timestamps, competition coverage, lineup status, player IDs and data-quality metadata. Do not replace missing facts with generated values.

## Existing product loop

The 6.9 feature extends the existing foundation: persistent local state, validated backup/import, optional Supabase identity and cloud sync, Match Thesis, Decision Replay, Sports IQ, Sports Memory, local AI rules, offline PWA and accessibility gates.

## Architecture

- core-v52.js — stable domain state, storage and decision loop.
- data.js — curated match fixtures and recommendations.
- app-v52.js — existing navigation and product screens.
- match-intelligence-v69.js — isolated Match Intelligence domain/UI module.
- match-intelligence-v69.css — responsive VELQOR Match Lab design.
- platform-v6.js — release metadata and local telemetry.
- prelaunch-v61.js — identity, profile and memory UI.
- sw-v52.js — offline cache and network-only security boundaries.

Internal NOVIQ namespace and legacy storage keys remain unchanged for migration compatibility; the visible product identity is VELQOR.

## Run locally

    python3 -m http.server 8080

Open http://localhost:8080.

## Quality gates

    npm run test:smoke
    npm run test:production
    npm run test:mvp
    npm run test:match-intelligence
    npm run test:e2e

The complete npm test pipeline also runs the dependency audit.
