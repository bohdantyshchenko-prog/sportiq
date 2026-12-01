# VELQOR 6.9 — Match Intelligence

## Product scope

Match Lab is an evidence-driven extension inside the existing Match Detail overlay. It does not replace the 6.7 evidence engine, Match Thesis or Replay loop.

### 1. Team comparison

- Uses provider-backed team statistics from completed matches.
- Matches rows by stable provider statistic code/type ID, not translated display labels.
- Restricts the aggregate to the selected fixture's competition.
- Shows average values and source-record sample counts for each team.
- Does not compute a composite overall team rating from unlike metrics.

### 2. Contextual form

- Reads at most the five most recent completed provider fixtures per team.
- Queries a 31-day window anchored to the selected fixture kickoff, not to the current date.
- Excludes the selected fixture and every fixture that starts after the selected kickoff to prevent look-ahead leakage.
- Shows result, venue, score, competition, opponent and rest gap between appearances.
- Opponent context is points per game from prior completed fixtures in the same competition and anchored window, before the historical match being evaluated.
- Excludes the direct fixture and every later fixture from opponent-form calculation, preventing look-ahead bias.
- Requires at least three comparable opponent results before showing PPG; otherwise it displays an insufficient-sample state.
- Shows sample count and does not describe this short window as a season rating or official table.

### 3. Player Intelligence

Sportmonks lineup details records are normalized as individual player statistics, preserving provider type ID, code, developer name, group, raw value, provider record ID, retrieval time and license provenance.

The UI aggregates the fields the provider actually supplies: minutes, provider rating, goals, assists, expected goals/assists, key passes, chances created, shots/on target, accurate passes/pass accuracy, dribbles, aerial/ground duels, blocks, recoveries, tackles, interceptions, clearances, goalkeeper saves, crosses, long balls and cards where present. Metrics are capability-driven; minutes and counting statistics are summed across appearances while source rating and pass accuracy are averaged. Every displayed metric includes its own observed sample count (for example, n=4/5). A substitute counts as an appearance only when provider minutes are positive; an unused substitute is excluded. Unknown fields remain absent rather than being converted to zero. No proprietary player ranking is created.

### 4. Game Plan

Uses the existing Match Engine output for conditional scenarios, evidence coverage, confidence and missing inputs. It does not infer win probabilities or betting odds.

## Data contract and guardrails

A fixture or stat is accepted only when provenance contains:
- mode: provider
- verified: true
- licenseReviewStatus: approved
- provider key and provider record ID
- source and retrieval timestamp

The provider health endpoint must report sports integration enabled and the active provider must be Sportmonks. This depends on server-side credentials and the operator-approved publication-rights flag. The football-data adapter does not yet publish the detailed team/player-statistics contract required by Match Lab; it returns an explicit provider-limitation state. If the provider is disabled or rights are not approved, Match Lab displays a clear unavailable state. Curated demo fixtures are not used to simulate provider analytics.

## Backend changes

- backend/src/sports-provider.ts: adds typed normalized player-stat rows from lineup detail objects; also preserves statistic code, developer name and group for team stats.
- backend/src/sports-provider.test.ts: validates player minutes/rating extraction and provenance on normalized facts.
- Existing backend/src/main.ts payload contract already persists normalized lineups and team statistics under payload._velqor; the richer lineup statistic records flow through that same contract.

No Prisma migration is required: normalized player statistics are carried as structured JSON in the existing Match payload.

## Frontend changes

- match-intelligence-v69.js: provider history, contextual form, team aggregation, player aggregation and four-tab Match Lab.
- match-intelligence-v69.css: responsive premium styling.
- index.html: loads module after the existing provider intelligence layer.
- sw-v52.js: caches static Match Lab assets; API calls remain network-only.
- tests/match-intelligence-v69.mjs: checks context, team aggregation, player totals and rejection of unapproved records.
- Browser E2E checks Match Lab mount and navigation.

## Activation limitation

No token or publication license is added by this pull request. Production provider analytics will remain unavailable until the operator sets up the server-side provider credentials and receives written publication approval for the intended storage/display scope.
