# VELQOR — 12-Month Product & Engineering Roadmap

**Planning horizon:** 12 months from approval of the 6.7 foundation  
**Product:** VELQOR — SPORT, UNDERSTOOD.  
**Initial sport:** Football  
**Primary loop:** Context → Briefing → Match Thesis → Decision Replay → Sports IQ

## Data contract 0.1 — groundwork ahead of Month 2

A draft canonical football entity, provider provenance, freshness and AI-grounding contract is published at [VELQOR_DATA_CONTRACT_0_1.md](VELQOR_DATA_CONTRACT_0_1.md). Provider review is governed by the [provider selection worksheet](VELQOR_PROVIDER_SELECTION_GATE.md). It is a design artifact only: no provider is selected, connected or claimed live. Month 2 still requires provider rights/coverage/price review and adapter implementation.

## Product outcome

At the end of this program, VELQOR should be a dependable football-intelligence product that helps a user understand teams, players and matches; construct evidence-based scenarios; review the quality of prior decisions; and build a personal learning history.

The target is not a feature-count milestone. Every analytical screen must communicate what is known, where it came from, when it was current, what is missing and how uncertain the conclusion remains.

## Twelve-month sequence

| Month | Workstream | Shippable outcome | Exit gate |
|---|---|---|---|
| 1 | Foundation and quality | Stable 6.7 baseline; accurate CI; reliable mobile navigation; test coverage for new screens | Static, production-budget, MVP and Chromium/WebKit journeys run on branch pushes; no known P0/P1 defects |
| 2 | Data contracts and provenance | Canonical football entities, provider IDs, source registry, timestamps, freshness and demo/live separation | Every provider-backed record is traceable to provider, provider ID, retrieval time and source status |
| 3 | Team Intelligence v1 | Team profile, competition/season context, style hypotheses and recent verified results | Team profile renders only fields supported by the selected provider; missing fields remain explicit |
| 4 | Team comparison | Side-by-side team comparison, strengths/risks by phase, tactical matchup workspace | Comparison uses the same time window and comparable inputs on both sides; no unsupported composite score |
| 5 | Player Intelligence v1 | Player profile, position/role, appearances and verified season statistics | Stable provider identity and season scope; no invented player ratings |
| 6 | Player comparison and squad context | Role-aware comparison, minutes/sample-size context, availability and lineup links | Comparison warns when roles, competitions or samples are not comparable |
| 7 | Match Intelligence v1 | Match brief with verified fixtures, lineups, form, availability and workload inputs | Every important input has source and timestamp; confidence falls when essential inputs are absent |
| 8 | Match Center reliability | Provider refresh, delayed/stale-state handling, event timeline and outage fallback | Live state is never inferred from a static fixture; stale feed and provider outage are visibly distinct |
| 9 | Personal Sports IQ | Followed teams/players, tailored learning path, decision history and user-controlled Sports Twin | Recommendations explain why they appeared and can be dismissed or reset |
| 10 | Evidence-grounded AI | AI Briefing and Analyst Assistant grounded in retrieved product data, citations and evaluation cases | No unsupported source claims in the critical evaluation set; abstention works when evidence is missing |
| 11 | Closed beta | Instrumented onboarding, feedback loop, accessibility/performance passes and 10–20 structured user sessions | Core journeys pass on supported browsers/devices; top usability defects are resolved or explicitly deferred |
| 12 | Commercial readiness | Pricing experiments, subscription entitlement design, privacy/deletion/export review and release runbook | A real user value signal exists before a paywall is made default; rollback and support processes are tested |

## Work that must precede features

### Data integrity

The current browser runtime is configured for demo/local preview. The bundled fixtures include records with a `LIVE` status, but the browser runtime has no configured API base URL. Those records must remain visibly marked as demonstration data. A status string is not proof of a live match.

The backend already has an optional football-data provider configuration and a Fastify/Prisma/PostgreSQL foundation. The current Prisma model contains Profile, Match, Thesis, Replay, Memory and PushDevice, but not normalized Team, Player, provider-source or event entities. Month 2 must design those entities and their relations before team/player screens become data-heavy.

### Analysis integrity

- The existing Match Intelligence factor weights are design hypotheses, not statistically calibrated coefficients.
- Do not convert those weights into win probabilities, betting advice or an implied prediction.
- Preserve the distinction between observation, provider fact, model inference and user hypothesis.
- Record source timestamp, retrieval timestamp, provider identity, competition/season and sample size where applicable.
- Allow the system to abstain; missing data must reduce certainty rather than be silently filled.

### Product focus

Do not expand to other sports during the first football release. Do not make betting odds/picks, public social feeds, a fantasy game, or a creator marketplace a dependency for the core product. Revisit expansion only after the football workflow demonstrates repeat use and a clear user benefit.

## Engineering principles

1. **One canonical model:** UI components must not invent their own team/player/match identities.
2. **Provider adapters:** provider-specific payloads are mapped into internal contracts; provider names and IDs are retained for traceability.
3. **Additive migrations:** schema changes are backward-compatible; no destructive migration without a reviewed rollback and data backup.
4. **Test before expansion:** each new module adds unit/contract checks, a browser journey and accessibility coverage.
5. **Privacy by default:** local preview remains usable; telemetry is opt-in/transparent; no secrets in browser code; deletion/export remain first-class.
6. **Honest UI:** demo, delayed, stale, unavailable and live are separate states.
7. **Feature flags for unfinished integrations:** an incomplete provider or AI path must not appear as production-ready.
8. **Preserve migration compatibility:** legacy `NOVIQ` namespace and storage keys remain until a separately tested migration exists.

## Release gates

A milestone is not complete because its screen renders. It is complete only when:

- the source/data contract is documented;
- all displayed fields have defined meaning and provenance;
- loading, empty, error, stale and offline states are covered;
- RU / UA / EN strings are complete;
- dark and light themes remain usable;
- keyboard, screen-reader, reduced-motion and mobile viewport checks pass;
- tests cover successful and failure paths;
- production budgets and dependency/security checks pass;
- rollback and data migration implications are understood.

## Decision checkpoints

At the end of months 2, 4, 6, 8 and 10, review provider cost/rights, data quality, user feedback and engineering load before authorizing the next workstream. If real-data licensing or quality is inadequate, keep the product in a clearly labeled local/demo mode rather than implying live intelligence.

## First implementation cycle — Month 1

1. Make CI run on feature-branch pushes as well as pull requests.
2. Run smoke, production-budget and MVP gates in CI, not only as optional local commands.
3. Count every asset actually loaded by `index.html` in the runtime budget.
4. Fix stale product-name assertions in tests.
5. Add Playwright coverage for the 6.7 Home, Match Center, AI Core, Match Intelligence and Profile enhancements.
6. Record any remaining defects and do not merge to `main` until required checks pass.

**Status:** Month 1 is in progress. No production deployment or merge to `main` is implied by work on the feature branch.
