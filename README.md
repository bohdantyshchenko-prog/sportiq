# VELQOR 6.9 — Sports Intelligence

**SPORT, UNDERSTOOD.**

VELQOR combines sports-decision training with a football intelligence workspace. The existing Diagnostic → AI Briefing → Match Thesis → Decision Replay → Sports IQ loop remains intact.

## VELQOR 6.9.2 — Visual refinement\n\nThe 6.9.2 visual pass adds a photographic matchday home hero, cinematic match/team/player panels, clearer editorial hierarchy, refined metric bars and circular form scores, responsive spacing, and reduced-motion-safe transitions. Decorative photography is remote; gradient fallbacks preserve layout when images are unavailable or the app is offline.\n\n## VELQOR 6.9 — Match Intelligence

- **Match Intelligence:** team-v-team tactical profile comparison across attack, pressing, build-up, defence and transitions.
- **Contextual Form:** five-match form index that exposes its inputs: result points, illustrative opponent quality, home/away context and recovery time.
- **Team Intelligence:** playing identity, strengths, exposure areas and contextual form profile.
- **Player Intelligence:** role, impact, tactical strengths and matchup cues.
- **Game State:** tactical implications of a level score, a goal, a red card or an attacking substitution.
- RU / UA / EN copy, dark/light theme compatibility, mobile-first layout and reduced-motion support.

## Data integrity boundary

This repository still uses curated demonstration data. Team attributes, form samples, player cards and ratings in Match Intelligence are **illustrative UI/model inputs**, not current official statistics. There is no connected live scores, lineup, injury, player-statistics or event provider in this build. The contextual form index is a transparent heuristic, not a win probability or a match prediction. Missing live data is surfaced as unknown rather than inferred.

## Existing product capabilities

- Match Center, AI Briefing, Match Thesis and Decision Replay
- Sports IQ, calibration and personal decision memory
- local AI rules engine with source and uncertainty labels
- RU / UA / EN localization
- dark and light themes
- validated local persistence, version migration and JSON export/import
- offline PWA installation and cache
- keyboard navigation, focus handling, skip link and reduced-motion support
- optional cloud identity/sync adapters; these require explicit runtime configuration

## Architecture

The production entry point is index.html. The current runtime is composed from:
- core-v52.js, data.js and platform-v6.js
- app-v52.js, mvp-beta.js and prelaunch-v61.js
- velqor-intelligence-v69.js and velqor-intelligence-v69.css
- sw-v52.js and manifest.webmanifest

The new intelligence workspace is an isolated module layered over the existing app runtime. The original Thesis/Replay state model and local profile are retained. The state storage key is versioned to VELQOR 6.9, with migration from the previous NOVIQ 5.2 storage key.

## Run locally

    python3 -m http.server 8080

Open http://localhost:8080.

## Quality checks

    npm run test:smoke
    npm run test:production
    npm run test:mvp
    npm run test:e2e

GitHub workflows additionally validate syntax, runtime assets, PWA behavior and browser screenshots.
