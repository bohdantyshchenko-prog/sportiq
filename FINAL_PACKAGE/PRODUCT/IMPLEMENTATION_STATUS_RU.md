# Статус реализации — проверенный снимок 28.12.2026

## 1. Точный источник

- Repository: `bohdantyshchenko-prog/sportiq`
- Branch: `velqor-6.9`
- PR: #21 — VELQOR 6.9.3 — Editorial Sports Intelligence Redesign
- Проверенный commit: `1feb3c27f74959d88338a08b6c015dab10cab7a0`
- Backend CI, Production Gates, Quality, Chromium E2E, WebKit E2E и mobile screenshot прошли на этом commit.
- PR открыт; изменения не считаются влитыми в `main`.
- ZIP выпускается как отдельный snapshot и не содержит `.git`.

## 2. Реализовано во frontend / PWA

| Область | Фактическое состояние |
|---|---|
| Entry point | `index.html`; frontend версии в package.json — 6.9.3 |
| Responsive PWA shell | Есть; manifest и service worker |
| Локализация | RU / UK / EN |
| Темы | Dark / Light |
| Главная панель | Sports IQ, daily/continuation UI, personal context на curated state |
| Match Center | Есть; текущий набор матчей демонстрационный |
| Diagnostic | 10 сценариев по пяти skill areas в локальном наборе |
| AI Briefing | UI и local rules gateway; текущие данные явно demo |
| Match Thesis | Есть сценарий, аргументы, риск, альтернатива и уверенность |
| Thesis Review | Локальная аналитика/правила и UI; cloud AI требует ключа и подключённого backend |
| Decision Lock | Модель фиксированного Thesis в текущем пользовательском цикле |
| Live Intelligence | UI и отдельные local notes; live timeline сейчас демонстрационный |
| Decision Replay | UI и локальная рефлексия; не является реальной автоматической сверкой live events |
| Sports IQ / skills | Локальная модель навыков и обновлений |
| Calibration Lab | UI с демонстрационными/локальными данными |
| Sports Memory | Локальные patterns/decisions; доказательства текущего набора не являются реальными долгосрочными данными пользователя |
| Recommendations | Локальные, объяснимые демонстрационные рекомендации |
| Match Intelligence 6.9 | Отдельный модуль сравнения команд, формы, игроков и игровых сценариев; illustrative data |
| Local persistence | Есть в browser storage, валидация, backup, state migration, export/import/reset |
| Accessibility | Skip link, focus/keyboard patterns, reduced-motion support и smoke/E2E checks |
| Offline | Service-worker cache; network-only для runtime-config, health/readiness, API и auth |

## 3. Backend: код присутствует, production integration не подтверждена

Backend — Fastify / Node.js 22 / Prisma / PostgreSQL. В исходниках присутствуют:
- Supabase JWT verification через JWKS, issuer/audience validation.
- Profile read/update и user-data deletion route.
- Bootstrap, profile, thesis, replay, memory retrieval.
- Local-to-cloud sync с client IDs, transaction и cross-user conflict checks.
- Curated match allowlist и Football-data.org adapter.
- OpenAI Responses API adapters для briefing, thesis review и question/answer.
- Web Push subscription и test delivery.
- Rate limiting, request IDs, no-store API headers, Zod validation, graceful shutdown.

**Это не означает production readiness.** Backend environment variables обязательны для Supabase/PostgreSQL; sports/AI/push keys опциональны и пусты по умолчанию. Runtime config frontend оставлен в demo/local режиме. В этом снимке нет доказательства, что production secrets, external provider accounts, deployed database, SMTP, live endpoints и push subscriptions настроены для реальных пользователей.

## 4. Данные и правдивость

Сейчас в `data.js` находится малый curated sample матчей. В Match Intelligence v6.9 team/player attributes и пяти-матчевая contextual form model — иллюстративные значения/эвристики. В README и самой Intelligence UI это ограничение обозначено. Нельзя использовать этот sample для публичных live claims, статистических выводов или прогноза.

Присутствующий backend adapter вызывает Football-data.org API при наличии token, но полного production data pipeline (широкое покрытие соревнований, lineups, injuries, advanced stats, event stream, provider failover, freshness monitoring) в текущем снимке нет.

## 5. Что не реализовано / не подтверждено

- Действующие live scores, confirmed lineups, official injuries, xG, event-by-event feed для полного рынка матчей.
- Verified team/player statistics pipeline и source lineage на каждую метрику.
- Production cloud deployment, configured Supabase project, SMTP/redirects, production PostgreSQL.
- Production OpenAI server credentials, AI evaluation/observability/cost guardrails.
- Working push delivery to production users.
- VELQOR Twin, persistent Intelligence Graph и production Moments engine.
- Subscription billing and entitlements.
- Social graph, sharing, messaging, betting/odds products, multi-sport.
- Native iOS/Android applications; current delivery is a web PWA.
- Independent penetration test and external-device field testing.
- Full source archive for historical release number 1440.0 was not present in the accessible repository snapshot. This package is grounded in VELQOR 6.9.3 codebase, not represented as RC4/1440.0.

## 6. Обязательное правило дальнейшей разработки

Ни один пункт из `ROADMAP_2027_RU.md` не переводить в `Implemented`, пока нет:
1. production code path;
2. working configuration/integration;
3. automated tests;
4. evidence from the deployed or repeatable environment;
5. user-facing source/status/consent where applicable.

Статусные слова:
- **Implemented & verified** — код + тесты + воспроизводимая проверка.
- **Implemented, integration pending** — код адаптера есть, внешний сервис не активирован.
- **Demo / illustrative** — UI/sample/local heuristic, не production data.
- **Planned** — roadmap only.
