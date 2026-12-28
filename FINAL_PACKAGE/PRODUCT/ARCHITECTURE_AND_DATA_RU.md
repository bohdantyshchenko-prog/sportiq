# Архитектура и данные VELQOR

## 1. Архитектурная модель

Текущая реализация — статический JavaScript PWA + отдельный Fastify backend. Она допускает Local/Demo mode без внешних ключей и будущий Connected mode за API-адаптерами.

```
Browser / PWA
  ├─ index.html + CSS
  ├─ core-v52.js (domain state, local storage, rules)
  ├─ app-v52.js + prelaunch-v61.js (application flows)
  ├─ velqor-intelligence-v69.js (Match Intelligence UI)
  ├─ auth-client.js / api-client.js
  └─ sw-v52.js (offline shell; auth/API network-only)
            │
            ▼ HTTPS /v1/*
Fastify Backend
  ├─ Supabase JWT verification (JWKS)
  ├─ Zod request validation + rate limits
  ├─ Profile / Match / Thesis / Replay / Memory / Push API
  ├─ Football-data.org adapter (optional token)
  ├─ OpenAI Responses adapter (optional API key)
  └─ Web Push adapter (optional VAPID)
            │
            ▼
PostgreSQL + Prisma
  Profile / Match / Thesis / Replay / Memory / PushDevice
```

## 2. Текущая точка входа

`index.html` — единственная подтверждённая точка входа текущего frontend. Загруженные скрипты:
1. `polyfills-v52.js`
2. `runtime-config.js`
3. `auth-client.js`
4. `api-client.js`
5. `data.js`
6. `core-v52.js`
7. `platform-v6.js`
8. `app-v52.js`
9. `a11y-v52.js`
10. `mvp-beta.js`
11. `prelaunch-v61.js`
12. `velqor-intelligence-v69.js`

Подключённые CSS: `styles-v52.css`, `mvp-beta.css`, `prelaunch-v61.css`, `velqor-intelligence-v69.css`, `velqor-design-v70.css`.

В репозитории есть исторические или автономные файлы `app-core.js`, `app-shell.js`, `app-live.js`, `app-thesis.js`, `config.js`, `services.js` и несколько поколений стилей. Они не перечислены как прямые script tags в текущем `index.html`. Перед изменением проверять фактический execution path, не править похожий неактивный файл вместо активного модуля.

## 3. Frontend domain boundaries

- Domain state — пользовательский Sports IQ, profile preferences, diagnostic, thesis, replay, memory и локальные решения.
- UI modules — отображение и orchestration пользовательских сценариев.
- API client — transport, timeout/retry, no-store и structured errors.
- Auth client — Supabase session adapter.
- Platform layer — release metadata, feature flags, local-only telemetry/performance/crash diagnostics.
- Service worker — cache shell/assets, но не auth/API/runtime config.
- Match Intelligence v6.9 — отдельный workspace для match/team/player/game-state analysis; сейчас он читает curated dataset.

UI не должен напрямую обращаться к внешнему sports provider и не должен содержать секреты.

## 4. Backend routes в текущем исходнике

| Route | Назначение | Примечание |
|---|---|---|
| GET /health | Liveness | Минимальный публичный ответ |
| GET /ready | DB readiness | Проверяет SELECT 1 |
| GET /v1/me | Read/create profile | JWT protected |
| PATCH /v1/me | Update profile | Strict Zod schema |
| DELETE /v1/me/data | Delete profile-owned data | Проверить также Supabase auth account deletion process |
| GET /v1/bootstrap | Profile + theses + memories | JWT scoped |
| GET /v1/memory | List memories | JWT scoped |
| GET /v1/replays | List replays | Scoped through Thesis owner |
| POST /v1/sync | Local-to-cloud sync | Transaction, client IDs, rate limit |
| GET /v1/matches | Query provider range and upsert | Requires sports token |
| GET /v1/matches/:id | Read stored match | Provider data must exist first |
| POST /v1/theses | Create Thesis | JWT scoped |
| GET /v1/theses | List Thesis + Replay | JWT scoped |
| POST /v1/replays | Save Replay and Memory | JWT scoped |
| POST /v1/ai/briefing | Structured match briefing | Requires OpenAI key and stored match |
| POST /v1/ai/review-thesis | Structured Thesis review | Requires OpenAI key |
| POST /v1/ai/ask | Contextual question | Requires OpenAI key |
| POST /v1/push/subscribe | Save push subscription | Requires VAPID config |
| POST /v1/push/test | Test delivery | Rate-limited; requires VAPID config |

Текущий backend не предоставляет полноценные отдельные API для team/player statistics, lineups, injuries, odds, standings, live event stream, Intelligence Graph или subscription billing.

## 5. Текущая модель данных (Prisma)

- **Profile:** UUID, email, displayName, avatarSeed, favoriteTeam, locale, theme, timezone, Sports IQ, timestamps.
- **Match:** id, provider, providerMatchId, tournament, home/away teams, startsAt, status, JSON payload.
- **Thesis:** owner profile, match, scenario, reason, risk, alternative, confidence, lock timestamp, clientId.
- **Replay:** unique Thesis, outcome, reflection, score, evidence JSON, clientId.
- **Memory:** owner profile, sourceReplayId, kind/title/summary/confidence/evidence.
- **PushDevice:** owner profile, unique endpoint, p256dh/auth keys and user agent.

Уникальные client IDs помогают idempotent sync. Ownership должен проверяться на каждом запросе и каждой связи, в том числе при update/delete. Дальнейшие модели Follow, Competition, Team, Player, MatchEvent, SourceRecord, MetricSnapshot, Consent, NotificationPreference, Subscription и IntelligenceGraphEntity/Edge — roadmap, не существующая schema.

## 6. Рекомендуемый data pipeline

`Provider adapter → raw response → normalized domain record → validation → provenance/freshness → PostgreSQL → API projection → AI context builder → structured AI output → schema validation → UI`

Для каждой внешней метрики хранить:
- provider и external ID;
- retrievedAt и sourceUpdatedAt;
- valid time / event time;
- competition/season/sample scope;
- unit and metric definition;
- source URL/reference where licensing permits;
- freshness state: fresh, stale, delayed, unavailable;
- transformation/version.

Не подставлять эвристический placeholder при сбое провайдера как реальное значение. Demo fallback должен иметь собственный data source label.

## 7. AI architecture

AI получает ограниченный JSON-контекст из normalized, permitted data. Не передавать всю БД и не давать модели прямой произвольный доступ к provider API. Выход — строгая схема:
- facts;
- signals;
- hypotheses;
- unknowns;
- sources;
- freshness;
- confidence and confidence rationale;
- alternative scenario;
- conditions that would change the view.

До показа валидировать schema, source IDs и границы длины. Если контекст неполный — возвращать неполный ответ с unknowns, а не додумывать.

## 8. Runtime configuration

Frontend currently has `edition: closed-beta`, `demoMode: true`, `requireAccount: false`, `allowLocalPreview: true`, empty `apiBaseUrl`, `supabaseUrl` and `supabaseAnonKey`. This is intentionally non-production.

Backend requires `APP_ORIGIN`, `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_JWT_ISSUER`; it also supports `SUPABASE_JWT_AUDIENCE`, `FOOTBALL_DATA_BASE_URL`, `FOOTBALL_DATA_TOKEN`, `OPENAI_API_KEY`, `OPENAI_MODEL`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `TRUST_PROXY`.

Never place backend secrets in frontend runtime config. CORS and CSP must use exact deployed origins.

## 9. State and sync strategy

- Local-first state remains usable before account creation.
- Sign-in offers an explicit preview of what data will sync.
- Sync is idempotent and owner-scoped.
- Conflict rules must preserve the immutable original Thesis.
- User can export local data before sync and request cloud deletion.
- Failed cloud sync must not erase local state.
- Any schema migration requires forward and rollback analysis, backup and test fixtures.

## 10. Deployment topology (target)

- Static frontend hosting with HTTPS and headers.
- Fastify backend in a managed container service.
- Managed PostgreSQL with automated backups and migration job.
- Supabase Auth or equivalent identity provider.
- Provider credentials held only in backend secret store.
- AI service behind a budgeted server adapter.
- Push service only with opt-in.
- Monitoring: uptime, request rate, provider freshness/error rate, p95 latency, AI cost, sync conflicts, queue/backlog, backup/restore status.
