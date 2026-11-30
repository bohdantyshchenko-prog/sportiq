# VELQOR 6.5–6.7 implementation notes

**Scope:** evidence-gated Match Intelligence, match-detail integration, Match Timeline Intelligence, extensible localization and privacy-first regional recommendations.

## 6.5 — Evidence-gated Match Intelligence Engine

The browser engine consumes normalized factor records from \`match.intelligenceInputs\` (or the compatibility alias \`analysisInputs\`). A factor record is admitted only when it contains:

- \`provenance.mode = "provider"\`
- \`provenance.verified = true\`
- a provider key, namespaced provider record ID, source and retrieval timestamp
- `licenseReviewStatus = "approved"`, `freshness = "fresh"` and an explicit evidence-quality value from 0 to 1
- a numeric score in the range -100 to +100 (non-lineup factor records also require a positive sample size)

The score orientation is fixed: positive favors the home team, negative favors the away team. Scores describe factor direction, not a result probability. Evidence quality is supplied by the normalized provider adapter and capped by sample-size sufficiency; it is not inferred from the score itself.

Initial freshness windows are 14 days for form, 2 hours for lineups, 7 days for tactical evidence and 3 days for workload. Stale inputs are excluded from the signal. Contradictory source observations are flagged and excluded from that factor's score.

The existing factor weights remain initial product hypotheses (form 20%, lineups 20%, tactical matchup 25%, workload 15%). Data quality is a metadata/coverage control, not an additional match-advantage score. Weights are not calibrated predictive coefficients.

A directional match signal is withheld unless at least three independent factors are verified and evidence-weighted coverage is at least 60%. Confidence and coverage are reported separately. The engine never derives win probabilities, betting odds or forecasts from the factor score. Scenario records are conditional explanations with triggers and invalidation conditions; their likelihood remains null.

## 6.6 — Match Intelligence integration

The Match Detail overlay uses the same engine result for factor status, evidence source, retrieval time, coverage, confidence, uncertainty, scenarios and invalidation criteria. The UI distinguishes verified provider evidence, demo hypotheses, missing inputs, stale inputs and conflicting inputs.

The old compatibility engine remains loaded for existing screens and tests; the 6.5 engine registers last and becomes the active implementation.

## 6.7 — Match Timeline Intelligence

The timeline groups observations into pre-match, in-match and post-match phases. Provider events are shown only when provider provenance, verification, approved license status, provider ID, source and retrieval time are present. Demo fixtures do not create fake timeline events.

Analyst observations are private local notes, separate from provider facts. The browser stores at most the 250 most recent notes. No cloud synchronization is added by this module.

## Localization

Russian (\`ru\`), Ukrainian (\`uk\`) and English (\`en\`) ship as first-class locales. The registry accepts canonical BCP-47 tags and supports future locale registration, including script/region subtags.

Example extension:

\`\`\`js
NOVIQ.i18n.register('fr-CA', {
  core: { home: 'Accueil', matches: 'Matchs' },
  home: { title: 'Votre contexte football' },
  matchDetail: { title: 'Analyse du match' },
  experience: { home: 'VOTRE FOCUS DU JOUR' },
  intelligence: { title: 'Analyse des facteurs' },
  timeline: { title: 'Chronologie du match' },
  geo: { title: 'Contexte régional' }
}, {
  nativeName: 'Français (Canada)',
  englishName: 'Canadian French',
  direction: 'ltr'
});
\`\`\`

Untranslated keys fall back to English. The registry updates the language selector when a locale is registered at runtime. Module dictionaries can be extended through the home, matchDetail, experience, decisionLens, velqorTen, prelaunch and mvp namespaces. The legacy noviq:language-changed event is emitted alongside the VELQOR event so existing modules refresh after a language switch.

## Regional context and geolocation

Regional recommendations use three explainable signals:

1. followed/favorite team match;
2. competition-country match with the selected country;
3. venue distance only when both session coordinates and provider-verified, license-approved venue coordinates are available.

City and ISO-3166-1 alpha-2 country code may be entered manually and are kept in local profile state. Timezone/locale may suggest a country, but never a city or street address. Exact browser geolocation is opt-in and held in session memory only; it is not persisted, sent to the server or included in backups.

The current bundled fixtures do not include venue coordinates or verified external sports events. Therefore, nearby-venue recommendations and provider-event timelines remain empty until a licensed provider supplies valid, timestamped records. Existing demo fixtures remain labeled as demo. The regional scoring is a deterministic relevance heuristic, not a trained personalization model.

## Verification boundary

The repository's static smoke gate checks script syntax, wiring, offline cache membership and product contracts. The focused unit gate checks evidence admission, staleness, conflicts, abstention, scenario probabilities and locale registration. Browser E2E and GitHub Actions must still pass before the changes can be called fully verified. No provider credentials, external geocoding service or live football feed is added here.
