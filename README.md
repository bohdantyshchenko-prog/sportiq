# VELQOR — SPORT, UNDERSTOOD.

Football-first sports intelligence for sharper match analysis and better decisions.

VELQOR trains sports reasoning through one repeatable loop:

**Diagnostic → AI Briefing → Match Thesis → Decision Replay → Sports IQ**

## Development roadmap

The product is being developed as a 12-month, gated programme. The sequence prioritizes data integrity and quality before Team Intelligence, Player Intelligence, verified Match Intelligence, grounded AI and commercial launch.

- [12-month roadmap](docs/VELQOR_12_MONTH_ROADMAP.md)
- [6.7 engineering baseline](docs/VELQOR_6_7_BASELINE.md)
- [6.5–6.7 implementation notes](docs/VELQOR_6_5_TO_6_7_IMPLEMENTATION.md)
- [6.8 sports provider and geospatial recommendations](docs/SPORTS_PROVIDER_SETUP.md)
- [Localization and BCP-47 extension guide](docs/LOCALIZATION_GUIDE.md)


VELQOR 6.9 is a closed-beta, offline-first product build. It can run without an external sports feed, cloud account or server-generated AI. Cloud identity and synchronization are optional and depend on deployment configuration.

## Release 6.9 — Match Intelligence

Match Lab adds four evidence-aware views inside Match Detail: team comparison, contextual form, Player Intelligence and conditional Game Plan scenarios. It reuses the 6.7 evidence engine and the 6.8 Sportmonks/Football-Data provider adapter.

- Team comparison averages matching team-statistic identifiers within the selected competition and shows sample counts.
- Contextual form uses completed, provider-approved matches in a 31-day window anchored to the selected kickoff; the selected fixture and every later kickoff are excluded. Opponent PPG uses only results already available before that historical meeting in the same competition.
- Player Intelligence aggregates actual lineup-detail fields such as minutes, provider rating, goals, assists, xG/xA, key passes, passing, shots, duels and defensive actions. Each displayed metric exposes its own observed sample count; missing fields remain absent and no proprietary player score is invented.
- All records require provider provenance, a retrieved timestamp and approved publication rights. If the provider or rights gate is inactive, Match Lab shows an explicit unavailable state.
- No win probabilities, betting odds or proprietary Player Rating are generated from incomplete evidence.

See [Match Intelligence 6.9 implementation notes](docs/MATCH_INTELLIGENCE_V69.md).

Bundled fixtures and signals are curated demonstration content. They are clearly labeled as demo data and must not be presented as live scores, current schedules or verified sports reporting. The local AI rules engine challenges evidence, confidence and alternative scenarios; it does not present predictions as facts.

## Home: 10 modules

1. World Cup Command Center (demo tournament shell)
2. AI Tournament Outlook (scenario/risk framing)
3. AI Briefing
4. Community Pulse (local demo poll)
5. Sports IQ Journey
6. Personal Mission
7. Today For You
8. Continue Learning (micro-lesson)
9. Sports Twin (local behavior summary)
10. World Snapshot & Activity

## Match Intelligence and Sports Data (6.8)

The 6.5–6.7 implementation adds evidence-gated factor scoring, confidence and uncertainty separation, conditional scenarios, and a phase-based match timeline. The 6.8 backend adds a Sportmonks fixture adapter, normalized Team/Venue/Competition entities, stadium coordinates, event provenance, provider-backed Match Center loading and explainable regional ranking. The frontend keeps curated demo fixtures when the provider is unavailable or the publication-rights gate is disabled. Provider events are rendered only with verified provenance; analyst notes remain local. The current bundled fixtures still have no connected provider or venue coordinates, so they do not produce live events or proximity-based venue recommendations. See [6.5–6.7 implementation notes](docs/VELQOR_6_5_TO_6_7_IMPLEMENTATION.md).

Match Center cards open a responsive detail overlay with tactical-profile hypotheses, demo-model signals, explicit unknowns and a pre-analysis checklist. A transparent factor framework shows weighted inputs (form 20%, lineups 20%, tactical matchup 25%, workload 15%, data quality 20%), input coverage, conditional scenarios and missing data. When external sports data is unavailable or publication rights are not approved, the framework marks inputs unavailable and does not calculate win probabilities, odds or forecasts. It offers routes to AI Analysis and Match Thesis.

## Match Intelligence 6.9

Match Intelligence extends the verified Match Center detail view with four connected workflows:

- **Team comparison:** averages only matching provider statistic types from the same competition as the selected fixture. Every metric shows its sample count; the app does not invent a composite team score.
- **Contextual form:** last five completed fixtures in a 31-day window anchored to the selected match kickoff. It shows W-D-L, points per game, home/away context, rest interval and opponent points per game where at least three other same-competition results are available. The direct fixture is excluded from opponent context.
- **Player Intelligence:** aggregates verified player-level records from provider lineups, including available minutes, provider rating, goals, assists, xG/xA, key passes, chances created, shots, passing, dribbles, duels, tackles, interceptions, clearances, saves and cards. Only fields returned by the provider are rendered; no proprietary Player Rating is fabricated.
- **Game Plan:** reuses the existing Match Intelligence engine to show conditional scenarios, supporting triggers, invalidation conditions and missing evidence. It does not derive win probabilities or betting odds.

**Provider boundary:** the current 6.9 Match Lab requires Sportmonks with explicit publication approval because this adapter supplies normalized team statistics, lineups and per-player lineups.details statistics. The football-data adapter does not yet satisfy this detailed-statistics contract; the UI explains that limitation instead of filling gaps with demo values. If the provider is disabled or rights are not approved, the Match Lab shows a clear unavailable state.

All form and comparison history is scoped to matches before the selected fixture kickoff to prevent future-result leakage. The query window is limited to 31 days; opponent PPG is hidden when fewer than three comparable results are available. Provider coverage, league and field availability remain variable. See [Match Intelligence 6.9 data contract](docs/MATCH_INTELLIGENCE_V69.md) and [Sportmonks setup](docs/SPORTS_PROVIDER_SETUP.md).

## Foundation quality pass (6.7)

- Fresh installs no longer start with fabricated Sports IQ, completed-loop, calibration or personal-pattern metrics. Sports IQ and loop count start at zero; calibration and patterns remain unavailable until earned from user activity.
- The bundled dataset now has a machine-readable provenance contract (`curated-demo`, no live provider, no verified timestamp). It remains illustrative and is not live sports data.
- Existing saved state is not reset or overwritten by this change; migration keeps user-saved values.

## Multi-screen experience layer (6.6)

- Home: a next-action focus card tied to the local Diagnostic → Briefing → Thesis → Replay loop.
- Match Center: local fixture search and explicit demo-entry labels, including records whose demo status says LIVE.
- AI Core: reusable question starters and an answer-quality protocol that requires source, timestamp, uncertainty and alternatives.
- Match Intelligence: a conceptual three-zone tactical board, explicitly not a depiction of actual player positions or match events.
- Profile: local-only progress counters for loops, theses, replays and calibration.

The presentation layer remains compatible with the local demo fallback. A real provider feed is available only after the backend is configured and the provider's publication rights are explicitly approved. No AI prediction or win probability is derived from fixture presence alone.

## Product capabilities

- personalized Home with favorite-team context
- football Match Center with purpose filters
- AI Briefing separating facts, signals and unknowns
- Match Thesis with scenario, evidence, risk and confidence
- Decision Replay focused on decision quality rather than luck
- Sports IQ, calibration and personal patterns
- structured AI Core answers with confidence and source labels
- RU / UA / EN localization with an extensible BCP-47 locale registry and English fallback
- privacy-first regional context: manual city/country preferences, timezone/locale country hints and opt-in session-only geolocation
- Dark and Light themes using the VELQOR black, off-white and electric-lime palette
- validated local persistence and version migration
- JSON export and validated import
- offline PWA installation and cache
- keyboard navigation, focus management, skip link and reduced-motion support

## Runtime architecture

The active browser entry point is index.html. It loads:

- runtime-config.js, auth-client.js, api-client.js
- data.js, core-v52.js, platform-v6.js
- app-v52.js, a11y-v52.js, mvp-beta.js
- prelaunch-v61.js, home-experience-polish.js, decision-lens.js, velqor-ten.js, match-engine.js, match-detail.js, velqor-experience.js
- styles-v52.css, mvp-beta.css, prelaunch-v61.css, home-experience-polish.css, decision-lens.css, velqor-ten.css, match-engine.css, match-detail.css, velqor-experience.css

The NOVIQ JavaScript namespace and noviq-* local-storage keys remain as internal compatibility identifiers so existing local progress and saved backups are not discarded during the VELQOR brand migration. User-facing product branding is VELQOR.

## Run locally

    python3 -m http.server 8080

Open http://localhost:8080.

## Quality gates

    npm test

The test pipeline includes frontend smoke and bundle-budget gates, provider normalization and Match Intelligence 6.9 analytics tests, backend contract tests, and browser E2E journeys.

The smoke test checks script and stylesheet wiring, offline cache coverage, runtime syntax, storage migration, cloud auth boundaries, and core product constraints. Pull-request workflows also cover screenshot and end-to-end checks when configured.

## Product boundary

VELQOR does not claim live scores, real provider data, push delivery or server-generated AI unless those integrations are explicitly configured and enabled. The application must continue to disclose curated fixtures and local analysis boundaries until production data providers and server AI are connected.

## Data integrity foundation

Canonical entity/provenance/freshness contract (draft, not a live provider connection): [docs/VELQOR_DATA_CONTRACT_0_1.md](docs/VELQOR_DATA_CONTRACT_0_1.md).

Provider selection checklist: [docs/VELQOR_PROVIDER_SELECTION_GATE.md](docs/VELQOR_PROVIDER_SELECTION_GATE.md).
## World design system (6.9)

The 6.9 visual layer expands the home experience into a responsive editorial sports-intelligence dashboard: full-width stadium hero, photographic feature tiles, Match Center rail, refined action controls, animated surfaces and a Sports IQ progress chart. The chart uses only completed local Replay deltas; it shows an explicit empty state until the user has real history. Curated fixtures remain labelled as demo content when no approved sports provider is connected.

Sports photography currently uses Unsplash-hosted image assets and requires an internet connection; gradients and core product workflows remain available offline. Image credits: [Eduard Delputte — stadium](https://unsplash.com/photos/soccer-match-in-a-packed-stadium-at-night-65yjpk2HSlA), [Leo_Visions — match action](https://unsplash.com/photos/soccer-players-competing-for-the-ball-during-a-match-n1GhAJVP7yg), [Gurdaas Malik — coach](https://unsplash.com/photos/coach-gesturing-on-a-football-field-at-dusk-Rnn9WrSfQl4), [Matthew Feeney — aerial pitch](https://unsplash.com/pt-br/fotografias/vista-panoramica-do-campo-de-futebol-asnVoy4lDx8). Images are published under the Unsplash License; production use should retain the credits and follow the current license terms.
