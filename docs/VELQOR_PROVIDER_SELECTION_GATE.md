# VELQOR — Data Provider Selection Gate

**Status:** Evaluation worksheet. No vendor selected. Do not commit credentials.

## Hard blockers (fail means no integration)
- Written terms permit intended display, derived insights, cache/storage and beta/commercial use.
- Football fixtures, match status, team identities and target competitions are covered.
- API limits and price fit the forecast, including peak usage.
- Provider IDs are stable and documentation includes corrections, postponed matches and timezone rules.
- Provider outage/stale-data policy can be implemented; timestamps and source identity are available.
- Privacy/security review completed; data fields minimized.

## Scored comparison (1–5; weights)

| Criterion | Weight | Evidence required |
|---|---:|---|
| Rights/terms clarity | 25% | Terms/API contract and written answers |
| Competition/fixture coverage | 20% | Coverage matrix, sample response |
| Reliability/freshness | 15% | SLA/status history, timestamp semantics |
| Data quality/identity stability | 15% | Stable IDs, corrections, duplicates |
| Cost at beta and 12-month scale | 15% | Current pricing, quota and overage |
| Developer ergonomics | 5% | API docs, SDK, pagination, errors |
| Support/operational risk | 5% | Support policy and incident handling |

Score evidence, not sales claims. If rights clarity is below 4/5 or any hard blocker fails, reject regardless of total.

## Coverage matrix to fill before purchase
- [ ] Target competitions and seasons
- [ ] Fixtures and kickoff time / timezone
- [ ] Results and match status
- [ ] Teams, stable IDs and aliases
- [ ] Players, positions and stable IDs
- [ ] Lineups / substitutes / confirmed status
- [ ] Injuries/suspensions (and permitted display)
- [ ] Events, stats and definitions
- [ ] Historical coverage window
- [ ] Refresh frequency, timestamps and corrections
- [ ] Rate limits, concurrency, quotas, overage
- [ ] Caching and storage rights
- [ ] Attribution requirements
- [ ] Derived-data / AI usage restrictions
- [ ] Beta and commercial rights, cancellation, vendor lock-in

## Cost model
Estimate users × request patterns × cache hit rate × active match days. Prefer server-side cache and normalized refresh jobs; avoid provider calls per page view. Calculate worst-case live-event usage before signing.

## Trial acceptance
Run a short, documented trial against a representative fixture/team/player set. Validate coverage, identity matching, timestamp behavior, data corrections, error handling and rate-limit response. Store sanitized fixtures for adapter contract tests only if terms allow.

## Recommendation template
Provider / trial date / terms reviewed by / coverage evidence / quota & price / hard blockers / weighted score / risks / decision / decision owner / next review.
