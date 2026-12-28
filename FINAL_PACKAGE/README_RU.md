# VELQOR — единый финальный пакет проекта

**Редакция пакета:** Final Product & Engineering Bundle 1.0  
**Дата сборки:** 28 декабря 2026  
**Продукт:** VELQOR — Football Sports Intelligence  
**Кодовая база:** ветка `velqor-6.9`, исходный проверенный снимок PR #21 (VELQOR 6.9.3).  
**Главное:** этот архив самодостаточен и не содержит каталога `.git`.

## Что внутри

1. `source/` — полный снимок текущего исходного проекта: frontend/PWA, backend, Prisma schema и migrations, тесты, runtime-конфигурация, юридические страницы, ресурсы и CI workflow.
2. `PRODUCT/` — единый продуктовый Canon, полный каталог функций, фактический статус реализации, архитектура, данные, безопасность, QA и годовой roadmap на январь–декабрь 2027.
3. `PROMPTS/` — финальная библиотека промптов для продуктовой стратегии, разработки, спортивного AI, анализа матчей/команд/игроков, live-пересмотра, персонализации, UX, безопасности и QA.
4. `BUILD_INFO.txt` — точный commit SHA и дата исходного снимка, из которого собран архив.

## Как запустить текущий frontend

Требуется Python 3 или любой статический HTTP-сервер. В корне папки `source/`:

```bash
python3 -m http.server 8080
```

Откройте `http://localhost:8080`.

Не запускайте приложение через `file://`: PWA, service worker и часть browser API требуют HTTP(S).

## Что реально работает сейчас

- Mobile-first PWA shell, responsive interface, RU/UK/EN, dark/light themes.
- Локальный продуктовый цикл: Diagnostic → Briefing → Thesis → Review/Lock → Live notes → Replay → Sports IQ / Sports Memory.
- Match Intelligence: сравнение команд, тактические характеристики, условная форма, игроки и игровые сценарии на демонстрационных данных.
- Локальное сохранение, валидация и миграция состояния, резервная копия, JSON export/import и reset.
- Offline cache, accessibility basics, локальная диагностика и CI.
- Backend source с Supabase JWT auth, PostgreSQL/Prisma, profile/sync/thesis/replay/memory APIs, необязательными sports/AI/push adapters.

## Важные ограничения — прочитать до запуска с пользователями

Текущая конфигурация `source/runtime-config.js` работает в demo/local режиме. Внешние ключи и production URL не заполнены. Встроенные матчи, форма, оценки команд/игроков, match events и примеры AI — демонстрационные данные, а не действующая официальная live-лента. Backend-код и адаптеры присутствуют, но сами по себе не означают, что внешний сервис подключён или развёрнут.

**Не считать готовыми без отдельной настройки и проверки:** production sports provider, server AI, Supabase cloud identity, cloud sync, Web Push и production hosting. Не публиковать секреты в браузерный `runtime-config.js`.

## Каноническая точка входа и активные модули

Production entrypoint текущего frontend — `source/index.html`. Он подключает `core-v52.js`, `app-v52.js`, `prelaunch-v61.js` и отдельный модуль `velqor-intelligence-v69.js`, а также PWA, auth/API и design assets. Репозиторий содержит исторические/неподключённые скрипты старших и младших поколений; см. `PRODUCT/IMPLEMENTATION_STATUS_RU.md` и `PRODUCT/ARCHITECTURE_AND_DATA_RU.md`. Не считать каждый файл в корне одновременно активным runtime-модулем.

## Рекомендуемый порядок работы

1. Прочитать `PRODUCT/PRODUCT_CANON_RU.md`.
2. Прочитать `PRODUCT/IMPLEMENTATION_STATUS_RU.md` — это граница между существующим кодом и планом.
3. Использовать `PRODUCT/FEATURE_CATALOG_RU.md` как единый backlog.
4. Открыть `PRODUCT/ROADMAP_2027_RU.md` и идти по зависимостям, а не добавлять функции хаотично.
5. Использовать соответствующий финальный prompt из `PROMPTS/`.
6. Перед каждым релизом выполнить `PRODUCT/QA_RELEASE_RU.md`.

## Принцип продукта

VELQOR развивает качество спортивного мышления, а не обещает угадывать результат. Источники, время обновления, размер выборки, неизвестные и уровень уверенности должны быть видимы. Результат матча нельзя путать с качеством решения. Продукт не является букмекерским сервисом или генератором гарантированных прогнозов.
