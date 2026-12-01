(() => {
  'use strict';

  const N = window.NOVIQ;
  if (!N) return;

  const RELEASE = '6.9.0';
  const WINDOW_DAYS = 31;
  const FORM_LIMIT = 5;
  const CACHE_TTL_MS = 180000;
  const panelState = new WeakMap();
  const historyCache = new Map();
  const historyInFlight = new Map();

  const COPY = {
    ru: {
      kicker: 'VELQOR MATCH LAB · 6.9',
      title: 'Match Intelligence',
      subtitle: 'Сравнение команд, контекст формы, игроки и сценарии — только на проверяемых данных.',
      tabs: { comparison: 'Команды', form: 'Форма', players: 'Игроки', plan: 'Game Plan' },
      comparison: 'Сравнение команд',
      currentSample: 'Завершённые матчи · средние значения',
      comparisonNote: 'Сравниваются только одинаковые типы статистики в рамках турнира выбранного матча и до его kickoff. Искусственный общий рейтинг команды не рассчитывается.',
      noTeamStats: 'Сопоставимая командная статистика в доступных provider-записях отсутствует.',
      sample: 'матчей',
      source: 'Источник',
      form: 'Контекстная форма',
      window: 'Окно данных: последние 31 день',
      noForm: 'В доступном окне нет завершённых provider-матчей для этой команды.',
      opponent: 'Соперник',
      venueHome: 'Дома',
      venueAway: 'В гостях',
      opponentForm: 'Форма соперника',
      ppg: 'очков за матч',
      sampleN: 'матчей в выборке',
      insufficientOpponent: 'Недостаточно матчей соперника',
      rest: 'Интервал между матчами',
      days: 'дн.',
      contextNote: 'PPG соперника считается только по завершённым матчам того же турнира до времени анализируемой встречи; прямой матч и все более поздние встречи исключены. Окно — 31 день до kickoff. Это недавняя выборка, а не сезонный рейтинг или турнирная таблица.',
      players: 'Player Intelligence',
      playersSubtitle: 'Фактические показатели игроков из provider lineups.details.',
      noPlayers: 'Подтверждённые составы или индивидуальная статистика игроков в этой выборке не опубликованы.',
      appearances: 'Матчи',
      starts: 'В старте',
      minutes: 'Минуты', rating: 'Средний рейтинг', goals: 'Голы', assists: 'Ассисты',
      keyPasses: 'Ключевые передачи', chancesCreated: 'Созданные моменты', shots: 'Удары',
      shotsOnTarget: 'Удары в створ', expectedGoals: 'Ожидаемые голы', expectedAssists: 'Ожидаемые ассисты',
      accuratePasses: 'Точные передачи', passAccuracy: 'Точность передач', dribbles: 'Обводки',
      duelsWon: 'Выигранные единоборства', tackles: 'Отборы', interceptions: 'Перехваты',
      clearances: 'Выносы', saves: 'Сейвы', yellowCards: 'Жёлтые карточки', redCards: 'Красные карточки',
      aerialDuelsWon: 'Выигранные верховые дуэли', groundDuelsWon: 'Выигранные единоборства внизу',
      blocks: 'Блоки', recoveries: 'Возвраты мяча', defensiveActions: 'Оборонительные действия',
      passes: 'Передачи', crosses: 'Навесы', longBalls: 'Длинные передачи', fouls: 'Фолы', offsides: 'Офсайды',
      unavailable: 'Недоступные игроки',
      noUnavailable: 'Provider не сообщил подтверждённые пропуски для этого матча.',
      playerDataNote: 'Собственный Player Rating не рассчитывается. Показываются только поля, которые вернул источник; отсутствие поля не трактуется как ноль.',
      scenarios: 'Условные сценарии',
      triggers: 'Что подтвердит сценарий',
      invalidates: 'Что его опровергнет',
      missing: 'Критически недостающие данные',
      noEngine: 'Движок Match Intelligence не получил достаточных входных данных.',
      noProbability: 'Вероятности победы и коэффициенты из неполных данных не рассчитываются.',
      loading: 'Проверяем provider-историю и статистику…',
      noProvider: 'Live sports provider не активирован: проверьте токен и разрешение на публикацию данных.',
      providerLimited: 'Для Match Intelligence нужен Sportmonks с разрешёнными командными и индивидуальными статистическими данными. Текущий provider этого контракта не предоставляет.',
      noApi: 'Backend API не настроен для этой сборки.',
      noTeamRef: 'Для этой пары нет подтверждённых provider ID команд.',
      apiError: 'Историю не удалось загрузить. Текущие данные матча не изменены.',
      verifiedOnly: 'В анализ включаются только provider-записи с подтверждённым источником, временем получения и разрешением на публикацию.',
      refresh: 'Обновить данные',
      updated: 'Получено',
      noStatsDetails: 'Состав доступен, но индивидуальные показатели не предоставлены для этой лиги/матча.',
      W: 'В',
      D: 'Н',
      L: 'Пор',
      empty: 'Нет данных',
      ratingCoverage: 'полевая статистика',
      noStatsForCompetition: 'Нет сопоставимых метрик для турнира выбранного матча.',
      gamePlan: 'Game Plan',
      confidence: 'Уровень доказательств',
      providerLineups: 'Подтверждённые составы',
      lineupStatus: 'Только записи с разрешённым источником'
    },
    uk: {
      kicker: 'VELQOR MATCH LAB · 6.9',
      title: 'Match Intelligence',
      subtitle: 'Порівняння команд, контекст форми, гравці та сценарії — лише на перевірених даних.',
      tabs: { comparison: 'Команди', form: 'Форма', players: 'Гравці', plan: 'Game Plan' },
      comparison: 'Порівняння команд',
      currentSample: 'Завершені матчі · середні значення',
      comparisonNote: 'Порівнюються лише однакові типи статистики в межах турніру обраного матчу та до його kickoff. Штучний загальний рейтинг команди не розраховується.',
      noTeamStats: 'Порівнювана командна статистика у доступних provider-записах відсутня.',
      sample: 'матчів',
      source: 'Джерело',
      form: 'Контекстна форма',
      window: 'Вікно даних: останні 31 день',
      noForm: 'У доступному вікні немає завершених provider-матчів для цієї команди.',
      opponent: 'Суперник',
      venueHome: 'Вдома',
      venueAway: 'На виїзді',
      opponentForm: 'Форма суперника',
      ppg: 'очок за матч',
      sampleN: 'матчів у вибірці',
      insufficientOpponent: 'Недостатньо матчів суперника',
      rest: 'Інтервал між матчами',
      days: 'дн.',
      contextNote: 'PPG суперника рахується лише за завершеними матчами того самого турніру до часу аналізованої зустрічі; прямий матч і всі пізніші зустрічі виключено. Вікно — 31 день до kickoff. Це недавня вибірка, а не сезонний рейтинг чи турнірна таблиця.',
      players: 'Player Intelligence',
      playersSubtitle: 'Фактичні показники гравців із provider lineups.details.',
      noPlayers: 'Підтверджені склади або індивідуальна статистика гравців у цій вибірці не опубліковані.',
      appearances: 'Матчі',
      starts: 'У старті',
      minutes: 'Хвилини', rating: 'Середній рейтинг', goals: 'Голи', assists: 'Асисти',
      keyPasses: 'Ключові передачі', chancesCreated: 'Створені моменти', shots: 'Удари',
      shotsOnTarget: 'Удари в площину', expectedGoals: 'Очікувані голи', expectedAssists: 'Очікувані асисти',
      accuratePasses: 'Точні передачі', passAccuracy: 'Точність передач', dribbles: 'Обведення',
      duelsWon: 'Виграні єдиноборства', tackles: 'Відбори', interceptions: 'Перехоплення',
      clearances: 'Виноси', saves: 'Сейви', yellowCards: 'Жовті картки', redCards: 'Червоні картки',
      aerialDuelsWon: 'Виграні верхові дуелі', groundDuelsWon: 'Виграні єдиноборства внизу',
      blocks: 'Блокування', recoveries: 'Повернення м’яча', defensiveActions: 'Оборонні дії',
      passes: 'Передачі', crosses: 'Навіси', longBalls: 'Довгі передачі', fouls: 'Фоли', offsides: 'Поза грою',
      unavailable: 'Недоступні гравці',
      noUnavailable: 'Provider не повідомив підтверджені пропуски для цього матчу.',
      playerDataNote: 'Власний Player Rating не розраховується. Показуються лише поля, які повернуло джерело; відсутнє поле не трактується як нуль.',
      scenarios: 'Умовні сценарії',
      triggers: 'Що підтвердить сценарій',
      invalidates: 'Що його спростує',
      missing: 'Критично відсутні дані',
      noEngine: 'Рушій Match Intelligence не отримав достатніх вхідних даних.',
      noProbability: 'Імовірності перемоги та коефіцієнти з неповних даних не розраховуються.',
      loading: 'Перевіряємо provider-історію та статистику…',
      noProvider: 'Live sports provider не активовано: перевірте токен і дозвіл на публікацію даних.',
      providerLimited: 'Для Match Intelligence потрібен Sportmonks із дозволеною командною та індивідуальною статистикою. Поточний provider не надає цей контракт даних.',
      noApi: 'Backend API не налаштовано для цієї збірки.',
      noTeamRef: 'Для цієї пари немає підтверджених provider ID команд.',
      apiError: 'Не вдалося завантажити історію. Поточні дані матчу не змінено.',
      verifiedOnly: 'До аналізу потрапляють лише provider-записи з підтвердженим джерелом, часом отримання та дозволом на публікацію.',
      refresh: 'Оновити дані',
      updated: 'Отримано',
      noStatsDetails: 'Склад доступний, але індивідуальні показники не надані для цієї ліги/матчу.',
      W: 'В',
      D: 'Н',
      L: 'П',
      empty: 'Немає даних',
      ratingCoverage: 'польова статистика',
      noStatsForCompetition: 'Немає порівнюваних метрик для турніру обраного матчу.',
      gamePlan: 'Game Plan',
      confidence: 'Рівень доказів',
      providerLineups: 'Підтверджені склади',
      lineupStatus: 'Лише записи з дозволеним джерелом'
    },
    en: {
      kicker: 'VELQOR MATCH LAB · 6.9',
      title: 'Match Intelligence',
      subtitle: 'Team comparison, contextual form, player intelligence and scenarios — grounded in verified data only.',
      tabs: { comparison: 'Teams', form: 'Form', players: 'Players', plan: 'Game Plan' },
      comparison: 'Team comparison',
      currentSample: 'Completed matches · averages',
      comparisonNote: 'Only matching statistic types are compared within the selected fixture competition and before its kickoff. No artificial overall team rating is calculated.',
      noTeamStats: 'No comparable team statistics are available in the provider records.',
      sample: 'matches',
      source: 'Source',
      form: 'Contextual form',
      window: 'Data window: latest 31 days',
      noForm: 'There are no completed provider-backed matches for this team in the available window.',
      opponent: 'Opponent',
      venueHome: 'Home',
      venueAway: 'Away',
      opponentForm: 'Opponent form',
      ppg: 'points per match',
      sampleN: 'matches sampled',
      insufficientOpponent: 'Not enough opponent matches',
      rest: 'Gap between matches',
      days: 'd',
      contextNote: 'Opponent PPG uses completed matches in the same competition before the analysed kickoff; the direct fixture and all later fixtures are excluded. The window is the 31 days before kickoff. This is a recent sample, not a season rating or league table.',
      players: 'Player Intelligence',
      playersSubtitle: 'Observed player statistics from provider lineups.details.',
      noPlayers: 'Verified lineups or individual player statistics have not been published in this sample.',
      appearances: 'Apps',
      starts: 'Starts',
      minutes: 'Minutes', rating: 'Average rating', goals: 'Goals', assists: 'Assists',
      keyPasses: 'Key passes', chancesCreated: 'Chances created', shots: 'Shots',
      shotsOnTarget: 'Shots on target', expectedGoals: 'Expected goals', expectedAssists: 'Expected assists',
      accuratePasses: 'Accurate passes', passAccuracy: 'Pass accuracy', dribbles: 'Dribbles',
      duelsWon: 'Duels won', tackles: 'Tackles', interceptions: 'Interceptions',
      clearances: 'Clearances', saves: 'Saves', yellowCards: 'Yellow cards', redCards: 'Red cards',
      aerialDuelsWon: 'Aerial duels won', groundDuelsWon: 'Ground duels won',
      blocks: 'Blocks', recoveries: 'Ball recoveries', defensiveActions: 'Defensive actions',
      passes: 'Passes', crosses: 'Crosses', longBalls: 'Long balls', fouls: 'Fouls', offsides: 'Offsides',
      unavailable: 'Unavailable players',
      noUnavailable: 'The provider has not reported verified absences for this fixture.',
      playerDataNote: 'No proprietary Player Rating is calculated. Only fields returned by the source are displayed; missing fields are not treated as zero.',
      scenarios: 'Conditional scenarios',
      triggers: 'What would support it',
      invalidates: 'What would invalidate it',
      missing: 'Critical missing inputs',
      noEngine: 'The Match Intelligence engine does not have enough input evidence.',
      noProbability: 'Win probabilities and odds are not calculated from incomplete evidence.',
      loading: 'Checking provider history and statistics…',
      noProvider: 'The live sports provider is not active. Check the token and publication-rights approval.',
      providerLimited: 'Match Intelligence currently requires Sportmonks with approved team and player statistics. The configured provider does not expose this data contract.',
      noApi: 'The backend API is not configured for this build.',
      noTeamRef: 'This fixture has no verified provider team IDs.',
      apiError: 'History could not be loaded. Current match data has not been changed.',
      verifiedOnly: 'Only provider records with verified source, retrieval time and publication approval enter this analysis.',
      refresh: 'Refresh data',
      updated: 'Retrieved',
      noStatsDetails: 'Lineups are available, but individual performance stats are not provided for this league/fixture.',
      W: 'W',
      D: 'D',
      L: 'L',
      empty: 'No data',
      ratingCoverage: 'statistics fields',
      noStatsForCompetition: 'No comparable metrics are available for the selected fixture competition.',
      gamePlan: 'Game Plan',
      confidence: 'Evidence level',
      providerLineups: 'Verified lineups',
      lineupStatus: 'Only records from an approved source'
    }
  };

  const escape = N.util && typeof N.util.escape === 'function'
    ? N.util.escape
    : value => String(value == null ? '' : value).replace(/[&<>'"]/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    }[char]));

  const language = () => {
    const current = String(N.state && N.state.language || 'en').toLowerCase().split('-')[0];
    return COPY[current] ? current : 'en';
  };
  const t = key => COPY[language()][key] || COPY.en[key] || key;
  const approved = provenance => Boolean(
    provenance && provenance.mode === 'provider' && provenance.verified === true &&
    provenance.licenseReviewStatus === 'approved' && provenance.providerKey &&
    provenance.providerRecordId && provenance.source && provenance.retrievedAt
  );
  const safeNumber = value => {
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    if (typeof value === 'string') {
      const normalized = value.trim().replace(',', '.');
      const match = normalized.match(/^(-?\d+(?:\.\d+)?)\s*%?$/);
      if (!match) return null;
      const parsed = Number(match[1]);
      return Number.isFinite(parsed) ? parsed : null;
    }
    return null;
  };
  const dateValue = value => {
    const parsed = Date.parse(value || '');
    return Number.isFinite(parsed) ? parsed : null;
  };
  const historyBounds = referenceDate => {
    const anchor = dateValue(referenceDate);
    return anchor === null ? null : {
      start: anchor - (WINDOW_DAYS - 1) * 86400000,
      end: anchor
    };
  };
  const inHistoryWindow = (match, bounds) => {
    const timestamp = dateValue(match && match.startsAt);
    return timestamp !== null && (!bounds || (timestamp >= bounds.start && timestamp < bounds.end));
  };
  const teamId = team => String(team && team.providerTeamId || '');
  const get = (value, path, fallback) => {
    const result = String(path || '').split('.').reduce((acc, key) => acc && acc[key], value);
    return result == null ? fallback : result;
  };

  function providerMatch(row) {
    const payload = row && row.payload && typeof row.payload === 'object' ? row.payload : {};
    const metadata = payload._velqor && typeof payload._velqor === 'object' ? payload._velqor : {};
    return Object.assign({}, row, {
      home: row.home || get(row, 'homeTeamRef.name', row.homeTeam || '—'),
      away: row.away || get(row, 'awayTeamRef.name', row.awayTeam || '—'),
      startsAt: row.startsAt || row.startingAt || null,
      homeScore: Number.isInteger(row.homeScore) ? row.homeScore : null,
      awayScore: Number.isInteger(row.awayScore) ? row.awayScore : null,
      competitionId: row.competitionId || row.competitionRefId || get(row, 'competitionRef.id', null),
      competition: row.competition || row.tournament || get(row, 'competitionRef.name', '—'),
      provenance: row.provenance || metadata.provenance || null,
      lineups: Array.isArray(row.lineups) ? row.lineups : Array.isArray(metadata.lineups) ? metadata.lineups : [],
      unavailablePlayers: Array.isArray(row.unavailablePlayers) ? row.unavailablePlayers : Array.isArray(metadata.unavailablePlayers) ? metadata.unavailablePlayers : [],
      teamStatistics: Array.isArray(row.teamStatistics) ? row.teamStatistics : Array.isArray(metadata.teamStatistics) ? metadata.teamStatistics : []
    });
  }

  function isCompleted(match) {
    return String(match.status || '').toUpperCase() === 'REPLAY' &&
      Number.isFinite(match.homeScore) && Number.isFinite(match.awayScore) &&
      approved(match.provenance);
  }

  function sideId(match, side) {
    return teamId(side === 'home' ? match.homeTeamRef : match.awayTeamRef);
  }

  function formResult(match, id) {
    const homeId = sideId(match, 'home');
    const awayId = sideId(match, 'away');
    if (homeId !== id && awayId !== id) return null;
    const isHome = homeId === id;
    const scored = isHome ? match.homeScore : match.awayScore;
    const conceded = isHome ? match.awayScore : match.homeScore;
    return { isHome, scored, conceded, result: scored > conceded ? 'W' : scored < conceded ? 'L' : 'D' };
  }

  function buildCompetitionRecords(matches, excludedMatchId, beforeDate, windowStart) {
    const records = new Map();
    const cutoff = dateValue(beforeDate);
    const lowerBound = dateValue(windowStart);
    for (const match of matches) {
      const matchTime = dateValue(match.startsAt);
      if (!isCompleted(match) || match.id === excludedMatchId ||
          matchTime === null || (cutoff !== null && matchTime >= cutoff) ||
          (lowerBound !== null && matchTime < lowerBound)) continue;
      const competition = String(match.competitionId || '');
      for (const side of ['home', 'away']) {
        const id = sideId(match, side);
        if (!id) continue;
        const result = formResult(match, id);
        if (!result) continue;
        const key = id + '|' + competition;
        const record = records.get(key) || { games: 0, points: 0 };
        record.games += 1;
        record.points += result.result === 'W' ? 3 : result.result === 'D' ? 1 : 0;
        records.set(key, record);
      }
    }
    return records;
  }

  function contextualForm(matches, id, teamName, referenceDate) {
    const bounds = historyBounds(referenceDate);
    const rows = matches.filter(match =>
      isCompleted(match) && inHistoryWindow(match, bounds) &&
      (sideId(match, 'home') === id || sideId(match, 'away') === id)
    )
      .sort((a, b) => (dateValue(b.startsAt) || 0) - (dateValue(a.startsAt) || 0))
      .slice(0, FORM_LIMIT);
    const summary = { W: 0, D: 0, L: 0, points: 0 };
    const games = rows.map((match, index) => {
      const own = formResult(match, id);
      if (!own) return null;
      summary[own.result] += 1;
      summary.points += own.result === 'W' ? 3 : own.result === 'D' ? 1 : 0;
      const opponent = own.isHome ? match.awayTeamRef : match.homeTeamRef;
      const opponentId = teamId(opponent);
      const records = buildCompetitionRecords(matches, match.id, match.startsAt, bounds && bounds.start);
      const opponentRecord = records.get(opponentId + '|' + String(match.competitionId || '')) || { games: 0, points: 0 };
      const opponentPpg = opponentRecord.games >= 3 ? opponentRecord.points / opponentRecord.games : null;
      const olderMatch = rows[index + 1];
      const rest = olderMatch && dateValue(match.startsAt) && dateValue(olderMatch.startsAt)
        ? Math.max(0, Math.round((dateValue(match.startsAt) - dateValue(olderMatch.startsAt)) / 86400000))
        : null;
      return {
        id: match.id,
        date: match.startsAt,
        opponent: own.isHome ? match.away : match.home,
        opponentForm: { games: opponentRecord.games, ppg: opponentPpg },
        venue: own.isHome ? 'H' : 'A',
        score: own.isHome ? match.homeScore + '–' + match.awayScore : match.awayScore + '–' + match.homeScore,
        result: own.result,
        competition: match.competition,
        rest
      };
    }).filter(Boolean);
    return {
      teamName,
      games,
      record: summary.W + '-' + summary.D + '-' + summary.L,
      pointsPerGame: games.length ? summary.points / games.length : null,
      count: games.length
    };
  }

  function statKey(stat) {
    return String(stat.code || stat.typeId || stat.developerName || stat.name || '').trim().toLowerCase();
  }

  function aggregateTeamStatistics(matches, id, competitionId, beforeDate, excludedMatchId) {
    const groups = new Map();
    const bounds = historyBounds(beforeDate);
    for (const match of matches) {
      if (!isCompleted(match) || match.id === excludedMatchId || !inHistoryWindow(match, bounds) ||
          String(match.competitionId || '') !== String(competitionId || '')) continue;
      for (const stat of match.teamStatistics || []) {
        if (String(stat.participantId || '') !== id || !approved(stat.provenance)) continue;
        const numeric = safeNumber(stat.value);
        const key = statKey(stat);
        if (numeric === null || !key) continue;
        const entry = groups.get(key) || {
          key, name: stat.name, code: stat.code || null, group: stat.group || null,
          sum: 0, count: 0, hasPercent: typeof stat.value === 'string' && stat.value.includes('%')
        };
        entry.sum += numeric;
        entry.count += 1;
        groups.set(key, entry);
      }
    }
    return Array.from(groups.values()).map(item => ({
      key: item.key, name: item.name, code: item.code, group: item.group,
      average: item.count ? item.sum / item.count : null,
      count: item.count, hasPercent: item.hasPercent
    })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }

  function playerMetric(stat) {
    const key = (String(stat.code || '') + ' ' + String(stat.developerName || '') + ' ' + String(stat.name || ''))
      .toLowerCase().replace(/[_-]+/g, ' ');
    const value = safeNumber(stat.value);
    if (value === null) return null;
    const matchers = [
      ['minutes', /\bminutes?\b|\btime played\b/],
      ['rating', /\brating\b|\baverage rating\b/],
      ['expectedGoals', /\bxg\b|\bexpected goals?\b/],
      ['expectedAssists', /\bxa\b|\bexpected assists?\b/],
      ['shotsOnTarget', /\bshots? on target\b|\bshots? on goal\b/],
      ['keyPasses', /\bkey passes?\b/],
      ['chancesCreated', /\bchances created\b/],
      ['accuratePasses', /\baccurate passes?\b|\bcompleted passes?\b/],
      ['passAccuracy', /\bpass accuracy\b|\bpass completion\b/],
      ['dribbles', /\bsuccessful dribbles?\b|\bdribbles?\b/],
      ['aerialDuelsWon', /\baerial duels? won\b|\bwon aerial duels?\b/],
      ['groundDuelsWon', /\bground duels? won\b|\bwon ground duels?\b/],
      ['duelsWon', /\bduels? won\b|\bwon duels?\b/],
      ['tackles', /\btackles?\b/],
      ['interceptions', /\binterceptions?\b/],
      ['blocks', /\bblocks?\b/],
      ['recoveries', /\bball recoveries\b|\brecoveries\b/],
      ['defensiveActions', /\bdefensive actions\b/],
      ['clearances', /\bclearances?\b/],
      ['passes', /\bpasses?\b/],
      ['crosses', /\bcrosses?\b/],
      ['longBalls', /\blong balls?\b/],
      ['fouls', /\bfouls?\b/],
      ['offsides', /\boffsides?\b/],
      ['saves', /\bsaves?\b/],
      ['yellowCards', /\byellow cards?\b/],
      ['redCards', /\bred cards?\b/],
      ['goals', /\bgoals?\b/],
      ['assists', /\bassists?\b/],
      ['shots', /\bshots?( total)?\b/]
    ];
    for (const matcher of matchers) if (matcher[1].test(key)) return { metric: matcher[0], value };
    return null;
  }

  function aggregatePlayers(matches, id, beforeDate) {
    const bounds = historyBounds(beforeDate);
    const rows = matches.filter(match =>
      isCompleted(match) && inHistoryWindow(match, bounds) &&
      (sideId(match, 'home') === id || sideId(match, 'away') === id)
    )
      .sort((a, b) => (dateValue(b.startsAt) || 0) - (dateValue(a.startsAt) || 0))
      .slice(0, FORM_LIMIT);
    const players = new Map();
    for (const match of rows) {
      for (const player of match.lineups || []) {
        if (String(player.teamId || '') !== id || !approved(player.provenance) || !player.playerId) continue;
        const observedMetrics = (player.statistics || [])
          .filter(stat => approved(stat.provenance))
          .map(playerMetric)
          .filter(Boolean);
        const minutesMetric = observedMetrics.find(metric => metric.metric === 'minutes');
        const isStarter = player.formationField != null || player.formationPosition != null ||
          /starting|starter/i.test(String(player.role || ''));
        if (minutesMetric && minutesMetric.value <= 0) continue;
        if (!minutesMetric && !isStarter) continue;

        const key = String(player.playerId);
        const item = players.get(key) || {
          id: key, name: player.playerName || '—', position: player.position || player.role || '—',
          appearances: 0, starts: 0, metrics: Object.create(null), sampleGames: new Set()
        };
        if (item.sampleGames.has(match.id)) continue;
        item.sampleGames.add(match.id);
        item.appearances += 1;
        if (isStarter) item.starts += 1;
        for (const metric of observedMetrics) {
          const aggregate = item.metrics[metric.metric] || { sum: 0, count: 0 };
          aggregate.sum += metric.value;
          aggregate.count += 1;
          item.metrics[metric.metric] = aggregate;
        }
        players.set(key, item);
      }
    }
    return Array.from(players.values()).map(player => {
      const metrics = {};
      const metricSamples = {};
      for (const key of Object.keys(player.metrics)) {
        const aggregate = player.metrics[key];
        metrics[key] = key === 'rating' || key === 'passAccuracy' ? aggregate.sum / aggregate.count : aggregate.sum;
        metricSamples[key] = aggregate.count;
      }
      return {
        id: player.id, name: player.name, position: player.position,
        appearances: player.appearances, starts: player.starts, metrics, metricSamples
      };
    }).sort((a, b) => (b.metrics.minutes || 0) - (a.metrics.minutes || 0) || b.appearances - a.appearances);
  }

  function fmt(value, digits) {
    if (typeof value !== 'number' || !Number.isFinite(value)) return '—';
    return Number.isInteger(value) ? String(value) : value.toFixed(digits == null ? 1 : digits);
  }

  function formatDate(value) {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return N.i18n && N.i18n.formatDate ? N.i18n.formatDate(date, { dateStyle: 'medium' }) : date.toLocaleDateString();
  }

  function getHistoryWindow(referenceDate) {
    const anchor = dateValue(referenceDate) || Date.now();
    const bounds = historyBounds(new Date(anchor).toISOString());
    const end = new Date(bounds.end).toISOString().slice(0, 10);
    const start = new Date(bounds.start).toISOString().slice(0, 10);
    return { dateFrom: start, dateTo: end };
  }

  async function loadHistory(referenceDate, force) {
    const range = getHistoryWindow(referenceDate);
    const cacheKey = range.dateFrom + '|' + range.dateTo;
    const cached = historyCache.get(cacheKey);
    if (!force && cached && Date.now() - cached.at < CACHE_TTL_MS) return cached.value;
    if (historyInFlight.has(cacheKey)) return historyInFlight.get(cacheKey);
    const pending = (async () => {
      if (!N.api || typeof N.api.configured !== 'function' || !N.api.configured()) {
        return { status: 'no-api', matches: [], generatedAt: null, range: range };
      }
      const health = await N.api.health();
      if (!health || !health.integrations || !health.integrations.sports) {
        return { status: 'provider-off', matches: [], generatedAt: health && health.time || null, range: range };
      }
      const provider = String(health.integrations.sportsProvider || '').toLowerCase();
      if (provider !== 'sportmonks') {
        return { status: 'provider-limited', matches: [], generatedAt: health.time || null, source: provider, range: range };
      }
      const response = await N.api.matches(range);
      const rows = Array.isArray(response && response.data) ? response.data.map(providerMatch) : [];
      const matches = rows.filter(row => approved(row.provenance));
      return {
        status: matches.length ? 'ready' : 'empty',
        matches: matches,
        generatedAt: response && response.generatedAt || new Date().toISOString(),
        source: response && response.source || provider,
        range: range
      };
    })().catch(error => ({
      status: 'error', matches: [], generatedAt: null, errorCode: error && (error.code || error.message) || 'API_ERROR',
      range: range
    }));
    historyInFlight.set(cacheKey, pending);
    const value = await pending;
    historyInFlight.delete(cacheKey);
    historyCache.set(cacheKey, { value: value, at: Date.now() });
    if (historyCache.size > 8) historyCache.delete(historyCache.keys().next().value);
    return value;
  }

  function emptyState(text) {
    return '<div class="v69-empty"><span>—</span><p>' + escape(text) + '</p></div>';
  }

  function renderTeamComparison(match, history) {
    const homeId = teamId(match.homeTeamRef);
    const awayId = teamId(match.awayTeamRef);
    if (!homeId || !awayId) return emptyState(t('noTeamRef'));
    const competitionId = match.competitionId || match.competitionRefId || get(match, 'competitionRef.id', '');
    const home = aggregateTeamStatistics(history.matches, homeId, competitionId, match.startsAt, match.id);
    const away = aggregateTeamStatistics(history.matches, awayId, competitionId, match.startsAt, match.id);
    const awayByKey = new Map(away.map(item => [item.key, item]));
    const rows = home.filter(item => awayByKey.has(item.key))
      .map(item => ({ home: item, away: awayByKey.get(item.key) }))
      .filter(item => item.home.count >= 1 && item.away.count >= 1)
      .slice(0, 12);
    const generated = history.generatedAt ? t('updated') + ': ' + formatDate(history.generatedAt) : '';
    if (!rows.length) {
      return '<div class="v69-content-head"><div><p class="v69-eyebrow">' + escape(t('currentSample')) + '</p><h4>' +
        escape(match.home) + ' <span>vs</span> ' + escape(match.away) + '</h4></div></div>' +
        emptyState(t('noStatsForCompetition')) + '<p class="v69-note">' + escape(t('comparisonNote')) + '</p>';
    }
    return '<div class="v69-content-head"><div><p class="v69-eyebrow">' + escape(t('currentSample')) + '</p><h4>' +
      escape(match.home) + ' <span>vs</span> ' + escape(match.away) + '</h4><small>' + escape(generated) +
      '</small></div><span class="v69-count">' + history.matches.length + ' ' + escape(t('sample')) + '</span></div>' +
      '<div class="v69-compare-list">' + rows.map(row => {
        const values = [row.home.average, row.away.average].filter(Number.isFinite);
        const max = Math.max.apply(null, values.map(Math.abs).concat([1]));
        const homeWidth = Math.max(3, Math.min(100, Math.abs(row.home.average) / max * 100));
        const awayWidth = Math.max(3, Math.min(100, Math.abs(row.away.average) / max * 100));
        const suffix = row.home.hasPercent || /possess|accuracy|accurate|percentage|percent/i.test(row.home.name) ? '%' : '';
        return '<article class="v69-compare-row"><div class="v69-stat-head"><strong>' + escape(row.home.name) +
          '</strong><span>' + escape(row.home.group || '') + '</span></div>' +
          '<div class="v69-stat-values"><b>' + escape(fmt(row.home.average)) + suffix + '<small>n=' + row.home.count +
          '</small></b><span>' + escape(row.away.name) + '</span><b>' + escape(fmt(row.away.average)) + suffix +
          '<small>n=' + row.away.count + '</small></b></div>' +
          '<div class="v69-dual-bars"><i class="home" style="width:' + homeWidth + '%"></i><i class="away" style="width:' +
          awayWidth + '%"></i></div></article>';
      }).join('') + '</div><p class="v69-note">' + escape(t('comparisonNote')) + '</p>';
  }

  function renderOneForm(form) {
    if (!form.count) return '<article class="v69-team-form"><h4>' + escape(form.teamName) + '</h4>' +
      emptyState(t('noForm')) + '</article>';
    return '<article class="v69-team-form"><header><div><p class="v69-eyebrow">' + escape(t('window')) +
      '</p><h4>' + escape(form.teamName) + '</h4></div><strong>' + escape(form.record) + ' · ' +
      escape(fmt(form.pointsPerGame, 2)) + ' PPG</strong></header>' +
      '<div class="v69-form-list">' + form.games.map(game => {
        const opponent = game.opponentForm;
        const opponentLabel = opponent.ppg == null
          ? t('insufficientOpponent') + ' · n=' + opponent.games
          : fmt(opponent.ppg) + ' ' + t('ppg') + ' · n=' + opponent.games;
        const resultLabel = t(game.result);
        return '<article class="v69-form-game"><span class="v69-result ' + game.result.toLowerCase() + '">' +
          escape(resultLabel) + '</span><div class="v69-form-main"><b>' + escape(t('opponent')) + ': ' +
          escape(game.opponent) + '</b><p>' + escape(game.competition) + ' · ' +
          escape(game.venue === 'H' ? t('venueHome') : t('venueAway')) + ' · ' + escape(game.score) + '</p>' +
          '<small>' + escape(t('opponentForm')) + ': ' + escape(opponentLabel) + '</small>' +
          (game.rest == null ? '' : '<small>' + escape(t('rest')) + ': ' + game.rest + ' ' + escape(t('days')) + '</small>') +
          '</div><time>' + escape(formatDate(game.date)) + '</time></article>';
      }).join('') + '</div></article>';
  }

  function renderForm(match, history) {
    const home = contextualForm(history.matches, teamId(match.homeTeamRef), match.home, match.startsAt);
    const away = contextualForm(history.matches, teamId(match.awayTeamRef), match.away, match.startsAt);
    if (!home.count && !away.count) return emptyState(t('noForm'));
    return '<div class="v69-content-head"><div><p class="v69-eyebrow">' + escape(t('window')) +
      '</p><h4>' + escape(t('form')) + '</h4></div></div>' +
      '<div class="v69-form-grid">' + renderOneForm(home) + renderOneForm(away) + '</div>' +
      '<p class="v69-note">' + escape(t('contextNote')) + '</p>';
  }

  function renderPlayerCard(player) {
    const labels = [
      ['minutes', 'minutes'], ['rating', 'rating'], ['goals', 'goals'], ['assists', 'assists'],
      ['expectedGoals', 'expectedGoals'], ['expectedAssists', 'expectedAssists'],
      ['keyPasses', 'keyPasses'], ['chancesCreated', 'chancesCreated'],
      ['shotsOnTarget', 'shotsOnTarget'], ['shots', 'shots'],
      ['accuratePasses', 'accuratePasses'], ['passAccuracy', 'passAccuracy'],
      ['dribbles', 'dribbles'], ['aerialDuelsWon', 'aerialDuelsWon'], ['groundDuelsWon', 'groundDuelsWon'],
      ['duelsWon', 'duelsWon'], ['tackles', 'tackles'], ['interceptions', 'interceptions'],
      ['blocks', 'blocks'], ['recoveries', 'recoveries'], ['defensiveActions', 'defensiveActions'],
      ['clearances', 'clearances'], ['passes', 'passes'], ['crosses', 'crosses'], ['longBalls', 'longBalls'],
      ['fouls', 'fouls'], ['offsides', 'offsides'], ['saves', 'saves'],
      ['yellowCards', 'yellowCards'], ['redCards', 'redCards']
    ];
    const stats = labels.filter(item => player.metrics[item[0]] != null);
    return '<article class="v69-player"><div class="v69-player-heading"><div class="v69-player-initial">' +
      escape(String(player.name || '?').trim().slice(0, 1).toUpperCase()) + '</div><div><h5>' +
      escape(player.name) + '</h5><p>' + escape(player.position || '—') + '</p></div><span class="v69-appearances">' +
      player.appearances + ' / ' + FORM_LIMIT + '</span></div><div class="v69-player-starts">' +
      escape(t('starts')) + ': ' + player.starts + ' · ' + escape(t('appearances')) + ': ' + player.appearances +
      '</div>' + (stats.length ? '<div class="v69-player-stats">' + stats.map(item =>
        '<span><small>' + escape(t(item[1])) + '</small><b>' + escape(fmt(player.metrics[item[0]])) +
        '</b><small class="v69-stat-sample">n=' + player.metricSamples[item[0]] + '/' + player.appearances + '</small></span>').join('') + '</div>' : '<p class="v69-note">' + escape(t('noStatsDetails')) +
        '</p>') + '</article>';
  }

  function renderPlayers(match, history) {
    const homeId = teamId(match.homeTeamRef);
    const awayId = teamId(match.awayTeamRef);
    if (!homeId || !awayId) return emptyState(t('noTeamRef'));
    const home = aggregatePlayers(history.matches, homeId, match.startsAt);
    const away = aggregatePlayers(history.matches, awayId, match.startsAt);
    const unavailable = (match.unavailablePlayers || []).filter(item => approved(item.provenance));
    if (!home.length && !away.length && !unavailable.length) return emptyState(t('noPlayers'));
    const homeCards = home.slice(0, 8).map(renderPlayerCard).join('');
    const awayCards = away.slice(0, 8).map(renderPlayerCard).join('');
    return '<p class="v69-note">' + escape(t('playersSubtitle')) + '</p><div class="v69-player-columns">' +
      '<section><h4>' + escape(match.home) + '</h4>' + (homeCards || emptyState(t('noPlayers'))) + '</section>' +
      '<section><h4>' + escape(match.away) + '</h4>' + (awayCards || emptyState(t('noPlayers'))) +
      '</section></div><section class="v69-unavailable"><h4>' + escape(t('unavailable')) + '</h4>' +
      (unavailable.length ? unavailable.map(item => '<p><b>' + escape(item.playerName || '—') + '</b> · ' +
        escape(item.status || item.reason || '—') + '<small>' + escape(item.provenance.source || '') +
        '</small></p>').join('') : '<p>' + escape(t('noUnavailable')) + '</p>') +
      '</section><p class="v69-note">' + escape(t('playerDataNote')) + '</p>';
  }

  function renderPlan(match) {
    const result = N.matchIntelligence && typeof N.matchIntelligence.evaluate === 'function'
      ? N.matchIntelligence.evaluate(match) : null;
    if (!result) return emptyState(t('noEngine'));
    const scenarios = (result.scenarios || []).map(scenario =>
      '<article class="v69-scenario"><div class="v69-scenario-head"><b>' +
      escape(scenario.title || scenario.id || 'Scenario') + '</b><span>' +
      escape(scenario.status || 'CONDITIONAL') + '</span></div><p>' +
      escape(scenario.condition || scenario.impact || '') + '</p><div class="v69-scenario-columns"><div><small>' +
      escape(t('triggers')) + '</small><ul>' + (scenario.triggers || []).map(item => '<li>' +
      escape(item) + '</li>').join('') + '</ul></div><div><small>' + escape(t('invalidates')) +
      '</small><ul>' + (scenario.invalidationConditions || []).map(item => '<li>' +
      escape(item) + '</li>').join('') + '</ul></div></div></article>'
    ).join('');
    const missing = (result.missing || []).map(item => '<li>' + escape(item) + '</li>').join('');
    return '<div class="v69-plan-metrics"><span>' + escape(t('source')) + ': ' +
      escape(match.provenance && match.provenance.providerKey || '—') + '</span><span>' +
      escape(t('confidence')) + ': ' + escape(result.confidence || 'LOW') + '</span><span>Coverage: ' +
      (Number.isFinite(result.coverage) ? result.coverage : 0) + '%</span></div><h4>' +
      escape(t('scenarios')) + '</h4><div class="v69-scenario-grid">' +
      (scenarios || emptyState(t('noEngine'))) + '</div><h4>' + escape(t('missing')) +
      '</h4><ul class="v69-missing">' + (missing || '<li>' + escape(t('empty')) + '</li>') +
      '</ul><p class="v69-note">' + escape(t('noProbability')) + '</p>';
  }

  function renderContent(state) {
    const history = state.history;
    if (!history) return emptyState(t('loading'));
    if (history.status !== 'ready') {
      const message = history.status === 'no-api' ? t('noApi')
        : history.status === 'provider-off' ? t('noProvider')
        : history.status === 'provider-limited' ? t('providerLimited')
        : history.status === 'error' ? t('apiError')
        : t('noForm');
      return emptyState(message) + '<p class="v69-note">' + escape(t('verifiedOnly')) + '</p>';
    }
    const kickoff = dateValue(state.match.startsAt);
    const eligible = history.matches.filter(item => {
      const startsAt = dateValue(item.startsAt);
      return item.id !== state.match.id && startsAt !== null && (kickoff === null || startsAt < kickoff);
    });
    const asOfHistory = Object.assign({}, history, { matches: eligible });
    if (state.tab === 'form') return renderForm(state.match, asOfHistory);
    if (state.tab === 'players') return renderPlayers(state.match, asOfHistory);
    if (state.tab === 'plan') return renderPlan(state.match);
    return renderTeamComparison(state.match, asOfHistory);
  }

  function renderPanel(state) {
    if (!state.host || !state.host.isConnected) return;
    const labels = t('tabs');
    let content = '<div class="v69-content">' + renderContent(state) + '</div>';
    state.host.innerHTML = '<div class="v69-head"><div><p class="v69-kicker">' + escape(t('kicker')) +
      '</p><h3>' + escape(t('title')) + '</h3><p>' + escape(t('subtitle')) + '</p></div>' +
      '<button type="button" data-v69-refresh>' + escape(t('refresh')) + '</button></div>' +
      '<nav class="v69-tabs" aria-label="' + escape(t('title')) + '">' +
      Object.keys(labels).map(key => '<button type="button" data-v69-tab="' + key + '" aria-pressed="' +
        String(state.tab === key) + '" class="' + (state.tab === key ? 'active' : '') + '">' +
        escape(labels[key]) + '</button>').join('') + '</nav>' + content;
  }

  async function refresh(state) {
    state.history = null;
    renderPanel(state);
    state.history = await loadHistory(state.match.startsAt, true);
    renderPanel(state);
  }

  function mount(panel) {
    if (!panel || panel.dataset.v69Mounted === 'true') return;
    const timeline = panel.querySelector('[data-v67-timeline]');
    if (!timeline) return;
    const thesisButton = panel.querySelector('[data-vmd-thesis]');
    const match = N.matches && N.matches.find(item => item.id === (thesisButton && thesisButton.dataset.id));
    if (!match) return;
    const host = document.createElement('section');
    host.className = 'v69-matchlab';
    host.dataset.v69Matchlab = 'true';
    panel.dataset.v69Mounted = 'true';
    timeline.insertAdjacentElement('afterend', host);
    const state = { host, match, tab: 'comparison', history: null };
    panelState.set(panel, state);
    renderPanel(state);
    loadHistory(match.startsAt).then(history => {
      if (!host.isConnected) return;
      state.history = history;
      renderPanel(state);
    });
  }

  document.addEventListener('click', event => {
    const target = event.target && event.target.closest ? event.target : null;
    if (!target) return;
    const tab = target.closest('[data-v69-tab]');
    if (tab) {
      const panel = tab.closest('.vmd-panel');
      const state = panel && panelState.get(panel);
      if (!state) return;
      state.tab = tab.dataset.v69Tab;
      renderPanel(state);
      return;
    }
    const refreshButton = target.closest('[data-v69-refresh]');
    if (refreshButton) {
      const panel = refreshButton.closest('.vmd-panel');
      const state = panel && panelState.get(panel);
      if (state) void refresh(state);
    }
  });

  if (document.body && typeof MutationObserver !== 'undefined') {
    const observer = new MutationObserver(() => {
      document.querySelectorAll('.vmd-panel').forEach(mount);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  N.matchLab = Object.freeze({
    version: RELEASE,
    approved: approved,
    providerMatch: providerMatch,
    contextualForm: contextualForm,
    aggregateTeamStatistics: aggregateTeamStatistics,
    aggregatePlayers: aggregatePlayers,
    buildCompetitionRecords: buildCompetitionRecords,
    getHistoryWindow: getHistoryWindow
  });
})();