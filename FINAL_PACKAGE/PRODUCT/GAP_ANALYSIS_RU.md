# VELQOR — полный технический и продуктовый gap analysis

**Baseline:** доступный снимок VELQOR 6.9.3 / branch velqor-6.9, проверка 28.12.2026.  
**Цель:** определить реальное положение проекта, а не просто перечислить функции.

## 1. Итоговая оценка

В проекте есть работающий frontend/PWA, завершённый пользовательский reasoning loop, отдельный Match Intelligence workspace, локальная persistence layer, optional auth/API adapters и Fastify/Prisma backend. Основные CI-проверки на зафиксированном снимке прошли.

Но текущий продукт ещё нельзя считать production-ready football intelligence service: sports data sample ограничен, production provider setup не подтверждён, cloud configuration не включена, live events/lineups/player stats не имеют полноценного источника и pipeline, а несколько будущих слоёв (Twin/Graph/Moments, subscriptions, advanced notifications) описаны концептуально, а не реализованы.

**Текущее состояние правильнее назвать:** functional demo / integration-ready closed beta foundation, а не public production.

## 2. Сильные стороны

- Сильная дифференциация от score apps: основной цикл улучшения качества анализа.
- Сформирована структура Thesis/Replay/Memory/Sports IQ.
- Local-first и offline-first помогают пережить отсутствие cloud provider.
- Match Intelligence вынесен в отдельный модуль и не ломает core loop.
- Backend уже имеет JWT ownership, sync idempotency, Zod validation, rate limiting и explicit optional integrations.
- CI проверяет Production Gates, backend, Chromium, WebKit и mobile rendering.
- Система явно маркирует demo-data и неизвестные факты.
- Security baseline содержит CSP, no-store, network-only API/auth caching и отсутствие service-role key в browser.

## 3. Критические gaps по приоритету

### P0 — закрыть до внешней connected beta

1. **Data truth and coverage.** Сейчас Match Intelligence uses illustrative dataset. Нужны provider contract, покрытие соревнований, normalized entities, freshness/provenance, delayed/stale state и terms review.
2. **Production identity.** Runtime config оставлен demo/local; Supabase project, redirect URLs, SMTP, secrets, production API URL и DB deployment не подтверждены.
3. **Cloud deletion semantics.** Текущий API удаляет профиль с cascade в продуктовой DB, но нужно проверить процедуру удаления Supabase Auth identity, backups, retention и подтверждение завершения.
4. **Ownership and integration tests.** Текущие backend Vitest tests — 6 contract tests; они не заменяют реальные API tests на Postgres/JWT для cross-user isolation, race conditions и delete behavior.
5. **Source / freshness contract.** Нет универсальной provenance model для каждого metric/fact и отдельного source status UI для всех будущих provider fields.
6. **AI groundedness.** Backend AI adapter uses OpenAI when configured, но нужны source-aware context builder, prompt versioning, eval dataset, output validators, anti-hallucination cases, cost/time limits.
7. **Deployment proof.** CI Docker image build проходит, но deployed backend + deployed frontend + live DB + configured providers are not verified.
8. **External security review.** CI не заменяет penetration test; особенно важен XSS review при client session storage.
9. **Operational readiness.** Нужны error monitoring, uptime/latency, backup restore, key rotation, incident owner, support process and rollback runbook.
10. **Real-device validation.** Chromium/WebKit automation and screenshot do not prove iOS/Android device behavior.

### P1 — основной продукт после P0

- Real Match Center across selected leagues.
- Verified team/player datasets and metric definitions.
- Match detail, lineups and substitutions from provider.
- Actual live event timeline and delayed-feed handling.
- Follow graph for teams, players and competitions.
- Team Intelligence and Player Intelligence based on verified data.
- Structured AI briefing and thesis review grounded in source IDs.
- Full replay with event evidence and ex-ante context.
- Sports Memory minimum-sample rules and dispute controls.
- Notification preferences and actual opt-in push scheduling.
- Personalization with explanations and diversity constraints.

### P2 — differentiators and growth

- VELQOR Twin with editable evidence-backed user model.
- Intelligence Graph with provenance and temporal relationships.
- Moments engine from verified events and learning outcomes.
- Advanced team/player comparison and tactical trend analytics.
- Premium tiers, entitlement management and payment provider.
- Additional competitions only after data coverage and reliability gates.
- Native mobile shell only if PWA evidence justifies the investment.

## 4. Codebase consistency debt

The repository evolved through NOVIQ and VELQOR generations. This creates naming/version drift:
- root package is VELQOR Match Intelligence 6.9.3;
- page title uses VELQOR 6.9;
- frontend storage config uses VELQOR 6.9.3;
- backend package and API version remain NOVIQ 6.1.0;
- global browser namespace is still `window.NOVIQ`;
- many active filenames retain v52 / v61 labels;
- CHANGELOG and older canon docs still describe NOVIQ 1.x;
- OFFLINE_PRODUCTION.md describes a legacy NOVIQ 4.0 edition;
- root README has historical version paragraphs and should be consolidated against this package canon;
- files such as `config.js`, `services.js`, `app-live.js`, `app-thesis.js` and older UI modules are not loaded directly by current index.html and must be classified before they are edited or deleted.

**Recommendation:** do not do a mass rename during feature work. First lock source map and tests; then perform a dedicated documentation/namespace cleanup with compatibility tests and a reversible migration.

## 5. Architecture gaps

- no dedicated domain layer for Team, Player, Competition, MatchEvent and MetricSnapshot;
- no provider-neutral source registry/freshness model;
- no provider failover or coverage SLA;
- no durable event-ingestion queue or reconciliation;
- no data backfill/versioning strategy;
- no central observability service; telemetry layer is local-only;
- no explicit subscription/entitlement schema;
- no notification preference/schedule model;
- no full server-side evaluation store for AI outputs and prompt/model versions;
- no documented key rotation and restore procedure.

## 6. Product risks

| Risk | Impact | Mitigation |
|---|---|---|
| Demo data mistaken for live | Severe loss of trust | Persistent source labels; demo mode default; provider-state tests |
| Unsupported tactical claims | Bad user decisions | Metric definitions, sample size, source-linked claims |
| AI hallucination | Credibility and safety | Structured context, strict schema, golden evals, unknowns |
| False Sports IQ precision | Misleading learning signals | Calibration and minimum samples; transparent method |
| Stale provider data | Wrong context | Freshness TTL, stale banner, no fake fallback |
| Identity/sync failure | Data loss | Local-first backup, idempotency, conflict tests |
| Browser token theft/XSS | Account compromise | Strict CSP, safe rendering, no third-party JS, BFF evaluation |
| Premature subscriptions | Low trust and poor retention | Defer until repeat value and reliability proven |

## 7. Recommended execution decisions

1. Keep PWA and existing state model; avoid rewrite.
2. Set up production identity and privacy/consent before expanding cloud features.
3. Choose one official data provider and a limited first set of competitions; validate rights and reliability.
4. Build normalized data contracts and freshness before richer AI.
5. Add real team/player metrics only when source coverage is sufficient.
6. Then connect AI to normalized facts and source IDs.
7. Rebuild Replay and calibration against actual verified events.
8. Add Twin/Graph/Moments as explainable incremental capabilities.
9. Measure retention and trust before monetization.
10. Approve Public Beta only from an evidence-based release review.

## 8. What this package does not claim

- It does not claim to contain the unavailable historical VELQOR 1440.0 RC1/RC4 source archive.
- It does not claim current demo dataset is official or live.
- It does not claim Supabase/OpenAI/Football-data.org/Web Push production credentials are configured.
- It does not claim native iOS/Android apps exist.
- It does not claim Twin/Graph/Moments/subscription features are implemented.
- It does not claim public production deployment or independent security approval.
