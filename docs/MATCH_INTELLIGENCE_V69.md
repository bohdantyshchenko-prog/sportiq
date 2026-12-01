# Match Intelligence — Release 6.9

## Capability set

### Team comparison
Five comparable dimensions: attack, pressing, build-up, defence and transitions. Each side is shown independently to avoid collapsing different football concepts into one opaque rating.

### Contextual form
Five illustrative sample matches per team. The adjustment is explicit: outcome baseline, opponent-strength adjustment, away-venue adjustment and short-rest adjustment.

The interface shows both a result-only aggregate and the context-adjusted index. These are internal demo calculations, not official form ratings.

### Player Intelligence
This release uses role archetypes (for example, build-up controller, half-space creator and depth runner). Each profile separates influence, creation, progression and defensive contribution. It is not a player database and does not assert a current roster.

### Tactical matchup
Three pairwise lenses: pressing vs build-up, attack vs defence, and transition threat vs defensive structure. The model reports profile signals, not match outcome probabilities.

## Production data prerequisites

Before enabling real match or player analysis, connect a licensed provider and implement source metadata, provider IDs, season/competition scopes, source timestamps, roster-validity dates and lineup states. Historical form needs opponent-strength calibration on the same competition/season scale. Player ratings need minutes, role, position, event coverage and sample-size confidence.

The demo dataset must never be silently mixed with provider data.
