# Полный каталог функций VELQOR

Статусы сверяются с `IMPLEMENTATION_STATUS_RU.md`. Каталог описывает целевой объём продукта, но не маскирует будущие функции под готовые.

## A. Core platform

1. Installable responsive PWA — сейчас есть.
2. Mobile-first navigation and safe-area layout — сейчас есть.
3. RU / UK / EN localization — сейчас есть.
4. Dark / Light Elite visual themes — сейчас есть.
5. Offline shell and static asset cache — сейчас есть.
6. Network-only auth/API/config — сейчас есть.
7. Keyboard navigation, focus management, reduced motion — базовые механизмы есть; нужен расширенный accessibility audit.
8. Local state validation, migration, backup, export/import/reset — есть.
9. Release channel / runtime feature flags — частично; требуется полноценная remote configuration policy.
10. Diagnostics and error visibility — локальная platform telemetry есть; central monitoring отсутствует.

## B. Identity, account and data control

1. Email signup/sign-in/password recovery — клиентский Supabase adapter есть; production setup не подтверждён.
2. Session refresh and sign-out — adapter code exists; end-to-end production validation required.
3. Profile: name, avatar seed, favorite team, locale, theme, timezone — backend schema/API есть.
4. Cloud bootstrap and sync — backend endpoints and client adapter exist; not configured in current runtime.
5. Conflict resolution and idempotent sync — server logic uses client IDs and transaction; broader chaos/concurrency tests required.
6. Data export — local JSON exists; cloud export/download needs explicit implementation.
7. Cloud data deletion — endpoint exists; verify cascading deletion, auth account deletion, backups/retention and proof.
8. Consent center — planned: independent switches for cloud sync, push, AI processing, optional personalization and location.
9. Account recovery/deletion UX — complete user flows and operational support are release blockers.

## C. Home and daily intelligence

1. Sports IQ identity and skill profile.
2. Daily Intelligence Brief with new, verified match signals.
3. Continue unfinished Thesis/Replay loop.
4. Upcoming and live matches relevant to follows.
5. Personal daily mission.
6. Recently learned memory patterns.
7. What changed since last visit.
8. Explainable recommendation cards.
9. Weekly Intelligence Report.
10. VELQOR Moments: high-value learning moments, not infinite engagement feed.

Current Home has local/demo representations of these concepts; verified live daily aggregation is planned.

## D. Match Center

1. Match date navigator and timezone-aware display.
2. Competition and team filters.
3. Search by team/competition.
4. Followed teams and competitions.
5. Upcoming / Live / Finished / For You / Thesis / Replay filters.
6. Match card with state, kickoff, score, competition and intelligence availability.
7. Source status, last updated time, freshness and missing-data banner.
8. Match detail and event timeline.
9. Starting lineups / substitutes / formations — only from trusted provider.
10. Head-to-head — with sample size and context.
11. Match calendar and schedule changes.
12. Offline last-known view with explicit stale label.

Current sample supports a limited match center; production provider coverage and event pipeline are not live.

## E. Match Intelligence

1. Match summary: confirmed facts, signals, unknowns.
2. Team-v-team comparison.
3. Tactical profiles: attacking patterns, pressing, build-up, defence, transitions.
4. Contextual form across a configurable sample; separate result points, opponent strength, venue and recovery.
5. Explicit sample size and formula transparency.
6. Key tactical matchup.
7. Game-state scenarios: level score, goal ahead/behind, red card, substitution, formation change.
8. Risks and alternative scenarios.
9. Confidence and evidence updates.
10. Source lineage per claim/metric.

Current v6.9 includes a visual workspace and heuristic model using illustrative data. Production calculations require real inputs, validation and historical backtesting.

## F. Team Intelligence

1. Team profile and competition context.
2. Playing identity / formations.
3. Attack and chance-creation profile.
4. Pressing intensity and press-resistance.
5. Build-up and progression.
6. Defensive structure / rest-defence.
7. Transition behaviour.
8. Set-piece profile.
9. Form context and schedule congestion.
10. Home/away splits.
11. Strengths, vulnerabilities and tactical matchup.
12. Change radar: manager, formation, injuries and recent role changes — with source/freshness.
13. Team history and trend visualization.

Current team cards are illustrative; production data and source validation are future work.

## G. Player Intelligence

1. Player profile, primary role and positions.
2. Playing style and tactical responsibilities.
3. Relevant performance metrics by role.
4. Form and minutes/availability context.
5. Player-vs-player / role matchup.
6. On-ball contribution, progression and chance creation.
7. Defensive actions and pressing.
8. Off-ball movement and space occupation.
9. Role changes and substitutions in match context.
10. Data confidence and sample-size warning.

No real player-statistics or verified injury feed is active in current snapshot. No medical diagnosis or inferred injury claims.

## H. AI Core

1. Match Briefing.
2. Fact/signal/unknown separation.
3. Source-aware answer generation.
4. Thesis Review: specificity, causality, evidence, risk, calibration, bias, alternative.
5. Ask VELQOR contextual question-answer.
6. Match and tactical scenario analysis.
7. Team Intelligence narrative.
8. Player Intelligence narrative.
9. Live change interpretation.
10. Post-match Replay coach.
11. Explainable recommendation reason.
12. User-facing confidence and caveat.
13. Safe fallback to local/demo mode if AI provider is unavailable.
14. Prompt/version registry, structured outputs and evaluation dataset.
15. Cost, latency, refusal and hallucination monitoring.

Current backend OpenAI adapter exists but isn't configured in the frontend runtime; local/demo briefing remains available.

## I. Decision loop and learning

1. Adaptive diagnostic (current 10-question demo dataset).
2. Skill scoring and trust.
3. Match Thesis: scenario, reasons, risk, alternative, confidence.
4. AI Thesis Review.
5. Immutable Thesis lock and timestamp.
6. Separate private live notes.
7. Replay timeline and expectation-vs-reality.
8. Foreseeable vs random factor classification.
9. Mandatory reflection.
10. Sports IQ / skill update.
11. Calibration Lab.
12. Evidence-backed Sports Memory.
13. Pattern confidence and minimum-sample threshold.
14. User ability to dispute/correct memory.
15. Personal training missions and weekly progress.

Current loop is primarily local/demo. Backend supports Thesis/Replay/Memory records, subject to integration configuration.

## J. VELQOR Twin, Intelligence Graph, Moments

**VELQOR Twin**
- user skills and confidence calibration;
- preferred competitions, teams and players;
- proven strengths and recurrent biases;
- learning goals and explanation of every inference;
- user correction, opt-out and delete.

**Intelligence Graph**
- entities: club, player, manager, competition, match, tactical style, event, source, thesis, memory;
- typed relationships with evidence, source, valid-time and freshness;
- explainable queries and provenance;
- no unsupported inference across sparse data.

**VELQOR Moments**
- tactical turning points;
- thesis confirmation/break;
- player-role changes;
- source-backed post-match lessons;
- personalized moments attached to a learning goal.

All three are future roadmap capabilities, not current production functions.

## K. Personalization and notifications

1. Follow teams, players, competitions.
2. Home ranking based on follows, upcoming/live matches and learning value.
3. Recommendations linked to a user skill or unfinished loop.
4. Notification categories and quiet hours.
5. Opt-in match-start / lineup / event / briefing alerts.
6. Push subscription lifecycle and unsubscribe.
7. Per-alert reason and deep link.
8. No spam, no compulsive streak pressure.

Backend supports push subscribe and test endpoints; production delivery and notification preference centre are incomplete.

## L. Subscription and commercial model

1. Free tier for core match discovery and limited learning loop.
2. Premium tier for advanced analytics, personalization and expanded history.
3. Clear entitlement/limits and transparent cancellation.
4. Server-side purchase validation and entitlement state.
5. Restore purchases, refund/support process, tax/compliance review.
6. No paid prediction guarantees or pay-to-win Sports IQ.

Subscription implementation starts only after identity, data quality, product value and security gates have passed. Payments are not present in current source.

## M. Explicit exclusions from first-year scope unless formally approved

- multi-sport expansion;
- bookmaker odds, betting execution or paid picks;
- social network, DMs, public user ranking;
- fantasy marketplace;
- medical advice or inferred injury diagnosis;
- automatic location tracking;
- unverified scraping or bypassing provider restrictions.
