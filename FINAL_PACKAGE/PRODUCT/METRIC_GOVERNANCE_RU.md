# Metric Governance — определения и правила достоверности

## 1. Общий контракт каждой метрики

Каждая метрика, показанная пользователю, должна иметь:
- stable metric ID and human-readable name;
- definition and formula/version;
- unit;
- entity scope (match/team/player/competition);
- aggregation window;
- sample size and inclusion rules;
- source provider and source IDs;
- retrievedAt, sourceUpdatedAt and event time;
- freshness threshold and state;
- confidence/uncertainty and known confounders;
- transform/code version;
- display label that distinguishes actual data from demo/illustrative values.

Если ключевого поля нет, metric should not be represented as fully verified.

## 2. Form index

Current v6.9 uses five illustrative matches and a heuristic that combines W/D/L points, illustrative opponent quality, home/away and recovery. This must remain labeled **illustrative heuristic**, not official form, probability or prediction.

Production form must:
- set a clear time window and number of matches;
- account for competition/season strength where defensible;
- document home/away split;
- document days of rest and fixture congestion;
- handle red cards, penalties, extra time and opponent strength explicitly;
- expose the formula and sensitivity;
- show small-sample warning;
- compare with a baseline and historical backtest.

## 3. Team profile

A team metric must specify the possession/phase/event denominator, opponent adjustment and role of game state. Avoid using raw totals across teams with different minutes, possession or opposition.

## 4. Player profile

Prefer per-90 or role-adjusted metrics when appropriate, but always show minutes and match count. Separate starter/substitute role, position and tactical assignment. Avoid ranking players using incompatible roles or small samples. Availability/injury status requires a trusted source and timestamp; never infer it.

## 5. Confidence and calibration

Confidence is a claim about the analyst's uncertainty, not a probability unless validated as such. Calibration reporting needs:
- prediction-time confidence;
- outcome definition;
- sufficient sample;
- binning and reliability diagram;
- Brier/log-loss or other justified measure where appropriate;
- uncertainty interval and sample count;
- separate evaluation by competition and context when sample supports it.

Do not use a fake percent score to create premium appearance. If sample is insufficient, display qualitative confidence only.

## 6. Sports IQ

Sports IQ should derive from skill evidence, diagnostic performance, thesis review, replay and calibration. It must not reward raw app opens or lucky score guesses. Formula changes require a new version, migration plan and explanation to users.

## 7. AI confidence

Model confidence is not a calibrated probability by default. It must be tied to source completeness, freshness, sample size, agreement/conflict and model evaluation. Never present an LLM's self-reported confidence as statistical certainty.

## 8. Demo labels

Any demo/curated/test data must have a source badge and must not appear in public/live surfaces without an unmistakable Demo state. Demo-to-real provider mode change must invalidate stale cache and be tested.
