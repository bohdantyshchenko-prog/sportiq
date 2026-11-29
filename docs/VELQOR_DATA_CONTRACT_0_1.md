# VELQOR — Canonical Sports Data Contract (Draft 0.1)

**Status:** Proposed contract; not yet a live provider integration.  
**Scope:** Football entities, provenance, freshness, fixture/demo separation and future provider adapters.  
**Non-goal:** Forecasts, betting odds or ratings generated from incomplete inputs.

## Rules
1. Internal IDs are immutable UUIDs/opaque IDs. Provider IDs are namespaced by provider and entity type; never use provider IDs as cross-provider identity.
2. Every externally sourced field is attributable: provider, provider record ID, retrieved-at time, source update time when available, status and license/usage note.
3. curated-demo, provider, live, stale and unknown are distinct states. Demo fixture status cannot be inferred from match status (a fixture labelled LIVE is still a demo fixture).
4. Null means unknown/not supplied. Do not substitute zero, false or guessed values.
5. Season, competition, timezone and sample size are explicit dimensions for stats.
6. Refresh is idempotent: upsert by provider namespace + provider ID. Preserve source timestamps; record retrieval rather than silently rewriting provenance.
7. Raw provider payloads are retained only when rights, security and retention policies allow. Normalize a minimal field set.
8. Cross-provider entity matching is explicit reviewed mapping; fuzzy matches remain suggestions until confirmed.

## Entity contracts (minimum fields)
### Provider
key, displayName, baseUrl, termsUrl, coverage, rateLimitPolicy, licenseReviewStatus, enabled.

### Team
id, name, shortName?, country?, crestUrl?, competitionIds[]?, providerRefs[], status, retrievedAt.

### Player
id, name, knownAs?, position?, teamIds[], providerRefs[], status, retrievedAt. Date of birth only if licensed and product requires it.

### Competition / Season
Competition identity is separate from season. Season has ID, label, start/end dates and status. Statistics reference both when applicable.

### Match
id, competitionId, seasonId, homeTeamId, awayTeamId, scheduledAtUtc, venue?, status, statusSource?, score?, lineupStatus?, providerRefs[], provenance.
Schedule timestamp is UTC; UI uses user locale/timezone. Postponed/cancelled states remain explicit.

### Statistic
entityId, entityType, competitionId, seasonId, period?, value, unit, sampleSize?, sourceRef, retrievedAt.
Never combine incompatible seasons, competitions, roles or units without a documented normalization method.

### Provider reference
providerKey, entityType, providerId, retrievedAt, sourceUpdatedAt?, sourceUrl?, status, licenseReviewStatus.

### Provenance
mode: curated-demo | provider; providerKey?, providerRecordId?, retrievedAt?, sourceUpdatedAt?, sourceUrl?, freshness: fresh | stale | unknown, licenseReviewStatus, fixture.

## Freshness policy (initial defaults; tune per provider SLA)
| Data class | Soft stale | Hard stale | UX behavior |
|---|---:|---:|---|
| Fixtures/schedule | 6 hours | 24 hours | Mark stale; do not imply kickoff is current |
| Lineups/availability | 15 minutes | 60 minutes | Label missing/unconfirmed; avoid claims |
| Live score/status | 60 seconds | 5 minutes | Stale badge; no live animation |
| Team/player season stats | 24 hours | 7 days | Show update time and season |
| Historical match facts | 30 days | provider correction | Stable display; correction timestamp |

These thresholds are provisional product defaults, not provider guarantees. UI shows actual retrieval time, never inferred “live” labels.

## Provider adapter boundary
Adapter responsibilities: fetch; respect terms/rate limits; validate response; normalize; deduplicate; persist; emit provenance; retries/backoff and outages. UI and AI consume normalized domain objects only, never provider-specific raw shapes.

## AI grounding requirements
- Briefings include entity/match IDs and evidence references internally.
- Source claims map to retrieved records and timestamps.
- Missing/stale essential data leads to checklist or conditional analysis; abstain from numeric forecasts.
- Demo fixtures are excluded from real-world accuracy evaluation.
- Keep prompt/model version, retrieved record IDs and output timestamp for audit. Never store credentials in analysis records.

## Rollout gates
- Month 2: contracts, provider/license decision, fixture-to-provider identity map.
- Month 3: team profiles backed by verified provider fields, with source/freshness UI.
- Month 5: player identity and season/stat contract validated against provider coverage.
- Month 7: match analysis only when source completeness thresholds are met.
- Month 10: evaluation includes stale/missing/contradictory data and abstention.

## Decision log
- First data provider is not selected yet; selection depends on rights, coverage, reliability, price and API terms.
- Demo fixtures remain clearly labeled; do not relabel them live.
- Contract is versioned. Breaking changes require migration and adapter compatibility review.
