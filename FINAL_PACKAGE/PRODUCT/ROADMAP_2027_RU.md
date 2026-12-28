# VELQOR — план развития на 12 месяцев (январь–декабрь 2027)

## Цель года

Перевести VELQOR от локального/demo PWA с ограниченным Match Intelligence workspace к закрытой connected beta, основанной на проверенных футбольных данных, безопасной идентичности, объяснимом AI и реальном пользовательском learning loop. К декабрю — решение о Public Beta/GA по фактическим критериям качества, не по дате.

## Последовательность зависимостей

**Foundation → Identity & Privacy → Trusted Data → Match Center → Team/Player Intelligence → Live → Grounded AI → Replay & Personal Twin → Retention → Monetization decision → Public launch gate.**

| Месяц | Основная работа | Конкретный результат и exit criteria |
|---|---|---|
| **Январь 2027** | Product/technical foundation | Зафиксирован scope football-first; очищена карта active vs legacy modules; data contracts, environments, CI, release versioning, threat model; error/freshness states; analytics baseline. Нет ложных live claims. |
| **Февраль 2027** | Identity, profile, privacy, cloud data | Supabase project, signup/sign-in/recovery, secure session flow, profile, local-to-cloud sync, conflict handling, export/delete, consent centre. Ownership and deletion tests pass. |
| **Март 2027** | Real football data foundation | Provider terms and quotas reviewed; normalized competitions/teams/matches; schedules, status, timezone; freshness/provenance; caching and retry policy; demo/real source clearly separated. |
| **Апрель 2027** | Match Center and follows | Real upcoming/live/finished fixtures for selected competitions; date/search/favourites/follows; match detail; source and update timestamps; offline stale label. No broad coverage promise before provider coverage verified. |
| **Май 2027** | Metrics and contextual form | Team form, home/away, rest, opponent quality and selected performance metrics with definitions/sample sizes; deterministic calculations tested; initial historical backtest and coverage report. |
| **Июнь 2027** | Team and Player Intelligence | Team tactical profiles, player role profiles and comparable metrics for supported competitions; transparent missing-data handling; team/player pages; user can inspect metric source and sample. |
| **Июль 2027** | Live Intelligence | Event timeline and match state updates using provider-supported mechanism; polling first unless streaming is justified; rate-limit/backoff; separate immutable Thesis and live annotations; delay/failure indicators. |
| **Август 2027** | Grounded AI Core | Server-side Match Briefing, Thesis Review and contextual Ask; normalized context only; strict JSON schemas; source IDs, facts/signals/unknowns; prompt/model versioning; cost/latency budgets; golden evaluation suite. |
| **Сентябрь 2027** | Replay, Calibration and Sports Memory | Match outcomes/events linked to original locked Thesis; process-vs-outcome scoring; calibration by confidence bins; memory minimum sample thresholds and dispute controls; full learning loop tested. |
| **Октябрь 2027** | VELQOR Twin, Intelligence Graph, Moments beta | First minimal user Twin with editable profile and evidence-backed patterns; graph entity/link model with source provenance; event/learning Moments; no opaque user scoring or unsupported inference. |
| **Ноябрь 2027** | Personalization, notifications and monetization decision | Explainable Home ranking; follows; notification preferences/quiet hours/push opt-in; retention pilot. Only if reliability and value metrics justify it, build a limited subscription entitlement/payment test. |
| **Декабрь 2027** | Public Beta / GA readiness | External penetration test, device matrix, load and resilience, restore drill, support/incident runbooks, provider/legal review, onboarding, public privacy/terms, release rollback, SLO review. Launch only if all gates pass. |

## Рабочие потоки

1. **Product & UX:** daily loop, match workspace, profile, consent and accessible mobile flow.
2. **Frontend/PWA:** active-module boundaries, state migration, cache, offline and responsive behavior.
3. **Backend/Data:** identity, normalized football data, freshness, database, sync and provider abstraction.
4. **AI/Intelligence:** grounded prompts, schema validation, evaluation, memory and explainable personalization.
5. **Security/Operations:** secrets, logs, monitoring, backups, SLOs, incident response and release automation.
6. **QA/Research:** test fixtures, E2E, mobile devices, pilot feedback, retention and trust metrics.

## Release gates per phase

Every monthly milestone must ship as an integrated slice with:
- user story and acceptance criteria;
- data source and rights review;
- threat/privacy review;
- implementation and tests;
- mobile UX verification;
- telemetry and failure states;
- release note and rollback.

Do not ship disconnected screens that imply nonexistent backend functionality.

## Product KPIs to baseline in January

- activation: % who complete first Diagnostic and first Thesis;
- loop completion: % who complete Replay after locking a Thesis;
- return: D1/D7/D30, cohort-based;
- insight value: user rating and explanation usefulness;
- data trust: freshness, missing/incorrect record rate, source coverage;
- AI quality: grounded-claim precision, unsupported-claim rate, schema success, evaluation win rate;
- reliability: uptime, p95 API latency, crash-free sessions, sync success/conflict rate;
- privacy: consent withdrawal, deletion completion and unresolved requests;
- cost: AI cost per active user and provider cost per covered competition.

Do not set arbitrary success thresholds without a baseline. Establish baselines in January, set targets after first pilot and keep metric definitions stable.

## Scope protection

- No multi-sport expansion until football data coverage, AI quality and retention are proven.
- No betting/odds product.
- No public social network in year one unless a clear user need and moderation/security budget are approved.
- No monetization before identity, security, data reliability and repeat usage are demonstrated.
- Do not turn Twin/Memory into opaque personality profiling; every pattern needs evidence, confidence, sample size and user control.
