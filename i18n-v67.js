(() => {
  'use strict';
  const N = window.NOVIQ;
  if (!N) return;

  const packs = Object.create(null);
  const metadata = Object.create(null);
  const valid = tag => {
    try { return Intl.getCanonicalLocales(String(tag || '').trim())[0] || null; }
    catch { return null; }
  };
  const merge = (a, b) => {
    const out = { ...(a || {}) };
    for (const [key, value] of Object.entries(b || {})) {
      out[key] = value && typeof value === 'object' && !Array.isArray(value)
        ? merge(out[key], value) : value;
    }
    return out;
  };
  const at = (object, path) => path.split('.').reduce((value, key) =>
    value && Object.prototype.hasOwnProperty.call(value, key) ? value[key] : undefined, object);

  function register(locale, messages, meta = {}) {
    const key = valid(locale);
    if (!key || !messages || typeof messages !== 'object' || Array.isArray(messages)) {
      throw new TypeError('A valid BCP-47 locale and translation object are required.');
    }
    const core = messages.core || {};
    N.copy[key] = { ...(N.copy[key] || N.copy[key.split('-')[0]] || N.copy.en || {}), ...core };
    const namespaced = Object.fromEntries(Object.entries(messages).filter(([name]) => name !== 'core'));
    packs[key] = merge(packs[key], namespaced);
    metadata[key] = {
      nativeName: String(meta.nativeName || key),
      englishName: String(meta.englishName || key),
      direction: meta.direction === 'rtl' ? 'rtl' : 'ltr'
    };
    document.dispatchEvent(new CustomEvent('velqor:localeschange', { detail: { locale: key } }));
    return key;
  }

  const translations = {
    ru: {
      intelligence: {
        title: 'Аналитика факторов',
        engine: 'Intelligence Engine 6.5',
        signal: 'Аналитический сигнал',
        insufficient: 'Недостаточно подтверждённых данных',
        signalReady: 'ПОДТВЕРЖДЁННЫЙ СИГНАЛ',
        signalPending: 'НУЖНЫ ДОКАЗАТЕЛЬСТВА',
        weight: 'Вес фактора',
        evidenceQuality: 'Качество доказательств',
        homeSignal: 'Преимущество хозяев по подтверждённым факторам',
        awaySignal: 'Преимущество гостей по подтверждённым факторам',
        balanced: 'Подтверждённые факторы сбалансированы',
        coverage: 'Покрытие данных',
        confidence: 'Уровень уверенности',
        evidence: 'Реестр доказательств',
        scenarios: 'Сценарии матча',
        noProbability: 'Вероятности исхода, коэффициенты и прогнозы не рассчитываются.',
        noProvider: 'В проекте пока нет подключённого и проверенного спортивного data provider.',
        providerContext: 'Данные матча получены из указанного источника. Составы и аналитические факторы проверяются отдельно.',
        providerFacts: 'ДАННЫЕ ПОСТАВЩИКА',
        providerLineups: 'Стартовые составы и роли',
        providerUnavailable: 'Игроки вне заявки / недоступны',
        providerStatistics: 'Статистика команд',
        providerNoLineups: 'Составы не опубликованы источником.',
        providerNoUnavailable: 'Источник не сообщил о недоступных игроках.',
        providerNoStatistics: 'Статистика матча пока не предоставлена.',
        providerValue: 'Значение',
        providerHome: 'Хозяева',
        providerAway: 'Гости',
        providerSource: 'Источник',

        verified: 'Подтверждено источником',
        hypothesis: 'Гипотеза',
        missing: 'Нет данных',
        stale: 'Устаревшие данные',
        conflicted: 'Противоречивые данные',
        low: 'Низкая',
        medium: 'Средняя',
        high: 'Высокая',
        factor: {
          teamForm: 'Форма и качество соперников',
          lineups: 'Составы и доступность игроков',
          tacticalMatchup: 'Тактическое противостояние',
          workload: 'Нагрузка и восстановление',
          dataQuality: 'Качество и происхождение данных'
        },
        note: {
          teamForm: 'Нужны сопоставимые матчи, окно выборки и качество соперников.',
          lineups: 'Нужны подтверждённый стартовый состав и статус доступности.',
          tacticalMatchup: 'Тактические метки из demo fixture остаются гипотезами.',
          workload: 'Нужны подтверждённые минуты, дни отдыха и нагрузка.',
          dataQuality: 'Проверяются источник, время получения и актуальность каждого входа.'
        },
        scenario: {
          base: 'Основной сценарий',
          alternative: 'Альтернативный сценарий',
          upset: 'Сценарий неожиданного развития',
          baseBody: 'Сохраняется только при подтверждении ключевых предпосылок.',
          altBody: 'Возникает, если одна из ключевых тактических предпосылок не выполняется.',
          upsetBody: 'Высокое влияние, но не подтверждённое вероятностное преимущество.',
          trigger: 'Условия активации',
          invalidation: 'Что отменяет сценарий',
          conditional: 'Условный',
          notRanked: 'Вероятность не присваивается'
        }
      },
      timeline: {
        title: 'Match Timeline Intelligence',
        pre: 'До матча',
        live: 'По ходу матча',
        post: 'После матча',
        all: 'Все этапы',
        events: 'Подтверждённые события',
        noVerified: 'Нет подтверждённых событий от внешнего поставщика данных.',
        observations: 'Заметки аналитика',
        placeholder: 'Что изменилось? Укажи наблюдение и его значение…',
        phase: 'Этап',
        add: 'Добавить заметку',
        saved: 'Заметка сохранена локально.',
        localOnly: 'Личные заметки хранятся только на этом устройстве и отделены от данных поставщика.',
        emptyNotes: 'Пока нет сохранённых заметок.',
        source: 'Источник',
        updated: 'Получено',
        kicker: '6.7 · КОНТЕКСТ МАТЧА',
        event: 'Событие матча',
        invalidNote: 'Добавь конкретное наблюдение (не менее 8 символов).'
      },
      geo: {
        title: 'Региональный контекст',
        context: 'VELQOR · КОНТЕКСТ',
        privacyFirst: 'ПЕРСОНАЛИЗАЦИЯ С ПРИОРИТЕТОМ КОНФИДЕНЦИАЛЬНОСТИ',
        subtitle: 'Рекомендации учитывают выбранную команду, страну, турнир и доступные данные о стадионе.',
        deviceHint: 'Контекст устройства',
        detected: 'Определённый регион',
        city: 'Город',
        cityPlaceholder: 'Например, Днепр',
        country: 'Страна',
        save: 'Сохранить регион',
        clear: 'Сбросить',
        device: 'Использовать регион устройства',
        gps: 'Разрешить геолокацию на время сессии',
        gpsReady: 'Геолокация разрешена. Если спортивный API активен, координаты передаются серверу VELQOR только для ранжирования ближайших матчей и не сохраняются в профиле.',
        gpsDenied: 'Доступ к геолокации запрещён или недоступен.',
        gpsUnsupported: 'Браузер не поддерживает геолокацию.',
        saved: 'Регион сохранён.',
        cleared: 'Регион сброшен.',
        picks: 'Рекомендации по региону',
        whyFavorite: 'Матч с твоей любимой командой',
        whyRegion: 'Турнир связан с выбранной страной',
        whyNearby: 'Есть координаты площадки рядом с тобой',
        noPicks: 'В текущем demo-наборе нет матчей с подтверждённой региональной релевантностью.',
        noRegionalMatches: 'В ближайших матчах нет подтверждённой связи с выбранной командой или регионом.',
        liveData: 'ПЕРСОНАЛЬНЫЕ РЕКОМЕНДАЦИИ · SPORTS DATA',
        demo: 'Демо-матчи · не live-данные',
        privacy: 'Точное GPS-местоположение запрашивается только после разрешения, отправляется серверу для расчёта ближайших матчей и не сохраняется в профиле. Пока лицензированные координаты стадионов недоступны, используются только команда и страна.',
        configure: 'Настроить регион',
        unknown: 'Регион не определён',
        all: 'Все регионы',
        locationRequired: 'Укажи город и страну.'
      }
    },
    uk: {
      intelligence: {
        title: 'Аналіз факторів',
        engine: 'Intelligence Engine 6.5',
        signal: 'Аналітичний сигнал',
        insufficient: 'Недостатньо підтверджених даних',
        signalReady: 'ПІДТВЕРДЖЕНИЙ СИГНАЛ',
        signalPending: 'ПОТРІБНІ ДОКАЗИ',
        weight: 'Вага фактора',
        evidenceQuality: 'Якість доказів',
        homeSignal: 'Перевага господарів за підтвердженими факторами',
        awaySignal: 'Перевага гостей за підтвердженими факторами',
        balanced: 'Підтверджені фактори збалансовані',
        coverage: 'Покриття даних',
        confidence: 'Рівень упевненості',
        evidence: 'Реєстр доказів',
        scenarios: 'Сценарії матчу',
        noProbability: 'Імовірності результату, коефіцієнти та прогнози не розраховуються.',
        noProvider: 'У проєкті поки немає підключеного та перевіреного спортивного data provider.',
        providerContext: 'Дані матчу отримано із зазначеного джерела. Склади й аналітичні фактори перевіряються окремо.',
        providerFacts: 'ДАНІ ПОСТАЧАЛЬНИКА',
        providerLineups: 'Стартові склади та ролі',
        providerUnavailable: 'Гравці поза заявкою / недоступні',
        providerStatistics: 'Статистика команд',
        providerNoLineups: 'Склади ще не опубліковано джерелом.',
        providerNoUnavailable: 'Джерело не повідомляє про недоступних гравців.',
        providerNoStatistics: 'Статистика матчу поки не надана.',
        providerValue: 'Значення',
        providerHome: 'Господарі',
        providerAway: 'Гості',
        providerSource: 'Джерело',

        verified: 'Підтверджено джерелом',
        hypothesis: 'Гіпотеза',
        missing: 'Немає даних',
        stale: 'Застарілі дані',
        conflicted: 'Суперечливі дані',
        low: 'Низька',
        medium: 'Середня',
        high: 'Висока',
        factor: {
          teamForm: 'Форма та якість суперників',
          lineups: 'Склади й доступність гравців',
          tacticalMatchup: 'Тактичне протистояння',
          workload: 'Навантаження та відновлення',
          dataQuality: 'Якість і походження даних'
        },
        note: {
          teamForm: 'Потрібні порівнювані матчі, вікно вибірки та якість суперників.',
          lineups: 'Потрібні підтверджений стартовий склад і статус доступності.',
          tacticalMatchup: 'Тактичні мітки з demo fixture залишаються гіпотезами.',
          workload: 'Потрібні підтверджені хвилини, дні відпочинку та навантаження.',
          dataQuality: 'Перевіряються джерело, час отримання й актуальність кожного входу.'
        },
        scenario: {
          base: 'Основний сценарій',
          alternative: 'Альтернативний сценарій',
          upset: 'Сценарій несподіваного розвитку',
          baseBody: 'Залишається чинним лише за підтвердження ключових припущень.',
          altBody: 'Виникає, якщо одне з ключових тактичних припущень не справджується.',
          upsetBody: 'Високий вплив, але не підтверджена ймовірнісна перевага.',
          trigger: 'Умови активації',
          invalidation: 'Що скасовує сценарій',
          conditional: 'Умовний',
          notRanked: 'Імовірність не присвоюється'
        }
      },
      timeline: {
        title: 'Match Timeline Intelligence',
        pre: 'До матчу',
        live: 'Під час матчу',
        post: 'Після матчу',
        all: 'Усі етапи',
        events: 'Підтверджені події',
        noVerified: 'Немає підтверджених подій від зовнішнього постачальника даних.',
        observations: 'Нотатки аналітика',
        placeholder: 'Що змінилося? Вкажи спостереження та його значення…',
        phase: 'Етап',
        add: 'Додати нотатку',
        saved: 'Нотатку збережено локально.',
        localOnly: 'Особисті нотатки зберігаються лише на цьому пристрої та відокремлені від даних постачальника.',
        emptyNotes: 'Поки що немає збережених нотаток.',
        source: 'Джерело',
        updated: 'Отримано',
        kicker: '6.7 · КОНТЕКСТ МАТЧУ',
        event: 'Подія матчу',
        invalidNote: 'Додай конкретне спостереження (щонайменше 8 символів).'
      },
      geo: {
        title: 'Регіональний контекст',
        context: 'VELQOR · КОНТЕКСТ',
        privacyFirst: 'ПЕРСОНАЛІЗАЦІЯ З ПРІОРИТЕТОМ ПРИВАТНОСТІ',
        subtitle: 'Рекомендації враховують обрану команду, країну, турнір і доступні дані про стадіон.',
        deviceHint: 'Контекст пристрою',
        detected: 'Визначений регіон',
        city: 'Місто',
        cityPlaceholder: 'Наприклад, Дніпро',
        country: 'Країна',
        save: 'Зберегти регіон',
        clear: 'Скинути',
        device: 'Використати регіон пристрою',
        gps: 'Дозволити геолокацію на час сесії',
        gpsReady: 'Геолокацію дозволено. Якщо спортивний API активний, координати передаються серверу VELQOR лише для ранжування найближчих матчів і не зберігаються в профілі.',
        gpsDenied: 'Доступ до геолокації заборонено або недоступний.',
        gpsUnsupported: 'Браузер не підтримує геолокацію.',
        saved: 'Регіон збережено.',
        cleared: 'Регіон скинуто.',
        picks: 'Рекомендації за регіоном',
        whyFavorite: 'Матч за участю твоєї улюбленої команди',
        whyRegion: 'Турнір пов’язаний з обраною країною',
        whyNearby: 'Є координати майданчика поруч із тобою',
        noPicks: 'У поточному demo-наборі немає матчів із підтвердженою регіональною релевантністю.',
        noRegionalMatches: 'У найближчих матчах немає підтвердженого зв’язку з обраною командою або регіоном.',
        liveData: 'ПЕРСОНАЛЬНІ РЕКОМЕНДАЦІЇ · SPORTS DATA',
        demo: 'Демо-матчі · не live-дані',
        privacy: 'Точне GPS-місцезнаходження запитується лише після дозволу, надсилається серверу для ранжування найближчих матчів і не зберігається в профілі. Поки ліцензовані координати стадіонів недоступні, використовуються лише команда та країна.',
        configure: 'Налаштувати регіон',
        unknown: 'Регіон не визначено',
        all: 'Усі регіони',
        locationRequired: 'Укажи місто та країну.'
      }
    },
    en: {
      intelligence: {
        title: 'Factor analysis',
        engine: 'Intelligence Engine 6.5',
        signal: 'Analytical signal',
        insufficient: 'Insufficient verified evidence',
        signalReady: 'VERIFIED SIGNAL',
        signalPending: 'EVIDENCE REQUIRED',
        weight: 'Factor weight',
        evidenceQuality: 'Evidence quality',
        homeSignal: 'Home-side advantage across verified factors',
        awaySignal: 'Away-side advantage across verified factors',
        balanced: 'Verified factors are balanced',
        coverage: 'Data coverage',
        confidence: 'Confidence level',
        evidence: 'Evidence ledger',
        scenarios: 'Match scenarios',
        noProbability: 'Outcome probabilities, odds and forecasts are not calculated.',
        noProvider: 'No verified external sports data provider is connected to this project.',
        providerContext: 'The match record was retrieved from the named provider. Lineups and analytical factors are validated separately.',
        providerFacts: 'PROVIDER FACTS',
        providerLineups: 'Lineups and roles',
        providerUnavailable: 'Unavailable players',
        providerStatistics: 'Team statistics',
        providerNoLineups: 'Lineups have not been published by the provider.',
        providerNoUnavailable: 'The provider has not reported unavailable players.',
        providerNoStatistics: 'Match statistics are not available yet.',
        providerValue: 'Value',
        providerHome: 'Home',
        providerAway: 'Away',
        providerSource: 'Source',

        verified: 'Provider verified',
        hypothesis: 'Hypothesis',
        missing: 'Missing data',
        stale: 'Stale data',
        conflicted: 'Conflicting data',
        low: 'Low',
        medium: 'Medium',
        high: 'High',
        factor: {
          teamForm: 'Form & opponent quality',
          lineups: 'Lineups & player availability',
          tacticalMatchup: 'Tactical matchup',
          workload: 'Workload & recovery',
          dataQuality: 'Data quality & provenance'
        },
        note: {
          teamForm: 'Requires comparable matches, a defined sample window and opponent quality.',
          lineups: 'Requires a confirmed starting XI and player availability status.',
          tacticalMatchup: 'Tactical labels from demo fixtures remain hypotheses.',
          workload: 'Requires verified minutes, rest days and workload.',
          dataQuality: 'Checks source identity, retrieval time and freshness for every input.'
        },
        scenario: {
          base: 'Base scenario',
          alternative: 'Alternative scenario',
          upset: 'Upset scenario',
          baseBody: 'Remains valid only while the key assumptions are supported.',
          altBody: 'Activates when a key tactical assumption does not hold.',
          upsetBody: 'High impact, but no probability advantage is claimed.',
          trigger: 'Activation triggers',
          invalidation: 'What invalidates it',
          conditional: 'Conditional',
          notRanked: 'No likelihood assigned'
        }
      },
      timeline: {
        title: 'Match Timeline Intelligence',
        pre: 'Pre-match',
        live: 'In-match',
        post: 'Post-match',
        all: 'All phases',
        events: 'Verified events',
        noVerified: 'No provider-verified events are available.',
        observations: 'Analyst notes',
        placeholder: 'What changed? Record the observation and why it matters…',
        phase: 'Phase',
        add: 'Add note',
        saved: 'Note saved locally.',
        localOnly: 'Personal notes stay on this device and are kept separate from provider data.',
        emptyNotes: 'No notes saved yet.',
        source: 'Source',
        updated: 'Retrieved',
        kicker: '6.7 · MATCH CONTEXT',
        event: 'Match event',
        invalidNote: 'Add a specific observation (at least 8 characters).'
      },
      geo: {
        title: 'Regional context',
        context: 'VELQOR · CONTEXT',
        privacyFirst: 'PRIVACY-FIRST PERSONALIZATION',
        subtitle: 'Recommendations consider your followed team, country, competition and available venue data.',
        deviceHint: 'Device context',
        detected: 'Detected region',
        city: 'City',
        cityPlaceholder: 'For example, Dnipro',
        country: 'Country',
        save: 'Save region',
        clear: 'Clear',
        device: 'Use device region',
        gps: 'Allow session-only geolocation',
        gpsReady: 'Location access is enabled. When a sports API is active, coordinates are sent to the VELQOR server only to rank nearby matches and are not saved to your profile.',
        gpsDenied: 'Location access was denied or is unavailable.',
        gpsUnsupported: 'This browser does not support geolocation.',
        saved: 'Region saved.',
        cleared: 'Region cleared.',
        picks: 'Regional recommendations',
        whyFavorite: 'Includes your followed team',
        whyRegion: 'Competition is associated with your selected country',
        whyNearby: 'Venue coordinates place it near you',
        noPicks: 'No matches in the current demo dataset have a supported regional relevance signal.',
        noRegionalMatches: 'No upcoming matches match the selected team or region.',
        liveData: 'PERSONAL RECOMMENDATIONS · SPORTS DATA',
        demo: 'Demo fixtures · not live data',
        privacy: 'Precise GPS is requested only after permission, sent to the server to rank nearby matches, and never saved to your profile. Until licensed venue coordinates are available, recommendations use followed teams and country only.',
        configure: 'Configure region',
        unknown: 'Region not detected',
        all: 'All regions',
        locationRequired: 'Enter both a city and country.'
      }
    }
  };

  register('ru', { core: N.copy.ru || {}, ...translations.ru }, { nativeName: 'Русский', englishName: 'Russian' });
  register('uk', { core: N.copy.uk || {}, ...translations.uk }, { nativeName: 'Українська', englishName: 'Ukrainian' });
  register('en', { core: N.copy.en || {}, ...translations.en }, { nativeName: 'English', englishName: 'English' });

  function activeLocale() {
    const current = valid(N.state && N.state.language) || 'ru';
    if (N.copy[current]) return current;
    const base = current.split('-')[0];
    return N.copy[base] ? base : 'en';
  }
  function translate(key, locale) {
    const requested = valid(locale || (N.state && N.state.language)) || 'ru';
    const base = requested.split('-')[0];
    const candidates = [...new Set([requested, base, 'en', 'ru'])];
    for (const candidate of candidates) {
      const namespaced = at(packs[candidate], key);
      if (typeof namespaced === 'string' || typeof namespaced === 'number') return String(namespaced);
      if (!key.includes('.')) {
        const flat = N.copy[candidate] && N.copy[candidate][key];
        if (flat !== undefined && flat !== null) return String(flat);
      }
    }
    return key;
  }
  function namespace(name, englishDefaults = {}, localeDefaults = {}) {
    const requested = valid(N.state && N.state.language) || 'ru';
    const base = requested.split('-')[0];
    return merge(
      merge(englishDefaults, localeDefaults),
      merge(packs.en && packs.en[name], packs[requested] && packs[requested][name] || packs[base] && packs[base][name])
    );
  }
  function available() {
    return Object.keys(metadata).sort((a, b) => {
      const order = ['en', 'ru', 'uk'];
      return (order.indexOf(a) < 0 ? 99 : order.indexOf(a)) - (order.indexOf(b) < 0 ? 99 : order.indexOf(b));
    }).map(locale => ({ locale, ...metadata[locale] }));
  }
  function optionsHtml() {
    const escape = N.util && N.util.escape ? N.util.escape : value => String(value);
    return available().map(item => '<option value="' + escape(item.locale) + '"' +
      (activeLocale() === item.locale ? ' selected' : '') + '>' +
      escape(item.nativeName) + '</option>').join('');
  }
  function setLanguage(locale) {
    const key = valid(locale);
    if (!key || !N.copy[key]) return false;
    N.state.language = key;
    document.documentElement.lang = key;
    document.documentElement.dir = metadata[key]?.direction || 'ltr';
    if (N.storage && N.storage.save) N.storage.save();
    document.dispatchEvent(new CustomEvent('velqor:languagechange', { detail: { locale: key } }));
    if (typeof window.dispatchEvent === 'function') {
      window.dispatchEvent(new CustomEvent('noviq:language-changed', { detail: { locale: key } }));
    }
    return true;
  }

  N.i18n = {
    register,
    namespace,
    available,
    optionsHtml,
    setLanguage,
    t: translate,
    formatNumber(value, options) {
      try { return new Intl.NumberFormat(activeLocale(), options).format(value); }
      catch { return new Intl.NumberFormat('en').format(value); }
    },
    formatDate(value, options) {
      try { return new Intl.DateTimeFormat(activeLocale(), options).format(new Date(value)); }
      catch { return String(value || ''); }
    }
  };
  N.t = key => translate(String(key));
  if (N.util) N.util.format = value => N.i18n.formatNumber(value);
  if (N.state && !N.copy[N.state.language]) {
    const base = String(N.state.language || '').split('-')[0];
    if (N.copy[base]) N.state.language = base;
    else N.state.language = 'ru';
  }
  document.documentElement.lang = N.state && N.state.language || 'ru';
  document.documentElement.dir = metadata[activeLocale()]?.direction || 'ltr';
})();