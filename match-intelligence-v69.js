(() => {
  'use strict';

  const N = window.NOVIQ = window.NOVIQ || {};
  const RELEASE = '6.9.0';
  const DEMO_LABEL = 'ILLUSTRATIVE MODEL DATA · NOT LIVE FEED';
  const TEAM_DATA = {
    mci: {
      id: 'mci', name: 'Manchester City', short: 'MCI', style: 'Control, positional rotations',
      metrics: { attack: 91, pressing: 88, buildUp: 94, defense: 84, transition: 82 },
      form: [
        { result: 'W', opponent: 'Top-tier opponent', strength: 91, venue: 'A', rest: 4, note: 'Progression through the first press' },
        { result: 'D', opponent: 'Top-tier opponent', strength: 88, venue: 'H', rest: 3, note: 'Territory without enough box access' },
        { result: 'W', opponent: 'Upper-mid opponent', strength: 76, venue: 'H', rest: 5, note: 'Wide rotations created overloads' },
        { result: 'L', opponent: 'Top-tier opponent', strength: 90, venue: 'A', rest: 3, note: 'Space exposed behind the full-backs' },
        { result: 'W', opponent: 'Mid-table opponent', strength: 65, venue: 'H', rest: 6, note: 'Sustained pressure after the break' }
      ],
      players: [
        { name: 'Build-up controller', position: 'DM / CM', archetype: 'Tempo setter', impact: 91, creation: 88, progression: 94, defensive: 84, note: 'Connects the first and second phases; value rises when the opponent presses with two forwards.' },
        { name: 'Right half-space creator', position: 'AM / RW', archetype: 'Between-lines creator', impact: 87, creation: 93, progression: 86, defensive: 68, note: 'Receives between the lines and combines around the box; needs protection in defensive transition.' },
        { name: 'Depth runner', position: 'ST', archetype: 'Last-line threat', impact: 89, creation: 72, progression: 81, defensive: 61, note: 'Pins the centre-backs and attacks space behind; service quality is a major dependency.' }
      ]
    },
    rma: {
      id: 'rma', name: 'Real Madrid', short: 'RMA', style: 'Transitions, carries and depth',
      metrics: { attack: 92, pressing: 79, buildUp: 86, defense: 85, transition: 95 },
      form: [
        { result: 'W', opponent: 'Top-tier opponent', strength: 92, venue: 'H', rest: 5, note: 'Fast attacks after regaining possession' },
        { result: 'W', opponent: 'Upper-mid opponent', strength: 78, venue: 'A', rest: 4, note: 'Carries broke the first pressure line' },
        { result: 'D', opponent: 'Top-tier opponent', strength: 89, venue: 'A', rest: 3, note: 'Threat remained high despite low possession' },
        { result: 'W', opponent: 'Mid-table opponent', strength: 66, venue: 'H', rest: 6, note: 'Attacked the space outside the centre-backs' },
        { result: 'L', opponent: 'Top-tier opponent', strength: 90, venue: 'A', rest: 3, note: 'Build-up was disrupted by a coordinated press' }
      ],
      players: [
        { name: 'Ball-carrying midfielder', position: 'CM', archetype: 'Line breaker', impact: 90, creation: 82, progression: 95, defensive: 79, note: 'Turns pressure into territory with forward carries; impact depends on access to the central lanes.' },
        { name: 'Left-channel attacker', position: 'LW / ST', archetype: 'Isolation threat', impact: 92, creation: 85, progression: 91, defensive: 62, note: 'Creates separation in one-v-one situations and attacks the space behind an advanced full-back.' },
        { name: 'Covering centre-back', position: 'CB', archetype: 'Recovery defender', impact: 86, creation: 64, progression: 79, defensive: 92, note: 'Protects large spaces when the team attacks with numbers; vulnerable if the midfield screen is bypassed.' }
      ]
    },
    ars: {
      id: 'ars', name: 'Arsenal', short: 'ARS', style: 'Structured pressure, half-spaces',
      metrics: { attack: 87, pressing: 91, buildUp: 89, defense: 90, transition: 83 },
      form: [
        { result: 'W', opponent: 'Top-tier opponent', strength: 89, venue: 'H', rest: 5, note: 'Won territory through coordinated pressure' },
        { result: 'D', opponent: 'Upper-mid opponent', strength: 77, venue: 'A', rest: 4, note: 'Control did not become clear chances' },
        { result: 'W', opponent: 'Mid-table opponent', strength: 65, venue: 'H', rest: 6, note: 'Strong rest-defence structure' },
        { result: 'W', opponent: 'Top-tier opponent', strength: 90, venue: 'A', rest: 3, note: 'Pressing forced errors in the first phase' },
        { result: 'L', opponent: 'Top-tier opponent', strength: 88, venue: 'A', rest: 3, note: 'Final-third efficiency was below the chance volume' }
      ],
      players: [
        { name: 'Half-space midfielder', position: '8 / 10', archetype: 'Connector', impact: 87, creation: 89, progression: 88, defensive: 80, note: 'Links the wide and central lanes; strongest when the team pins the opposing midfield.' },
        { name: 'Wide isolation forward', position: 'LW / RW', archetype: 'One-v-one winger', impact: 88, creation: 85, progression: 90, defensive: 67, note: 'Creates separation against a set block; value falls when receiving with no support nearby.' },
        { name: 'Front-foot centre-back', position: 'CB', archetype: 'Aggressive stopper', impact: 86, creation: 75, progression: 84, defensive: 91, note: 'Steps into midfield to compress space; needs cover against direct balls over the line.' }
      ]
    },
    bar: {
      id: 'bar', name: 'Barcelona', short: 'BAR', style: 'Possession, rotations and width',
      metrics: { attack: 89, pressing: 86, buildUp: 93, defense: 78, transition: 80 },
      form: [
        { result: 'W', opponent: 'Upper-mid opponent', strength: 78, venue: 'H', rest: 5, note: 'Created overloads on the right' },
        { result: 'L', opponent: 'Top-tier opponent', strength: 92, venue: 'A', rest: 3, note: 'Rest-defence was stretched by direct transitions' },
        { result: 'W', opponent: 'Mid-table opponent', strength: 66, venue: 'H', rest: 6, note: 'Patient circulation opened the low block' },
        { result: 'D', opponent: 'Top-tier opponent', strength: 88, venue: 'A', rest: 4, note: 'Good progression, inconsistent box occupation' },
        { result: 'W', opponent: 'Upper-mid opponent', strength: 77, venue: 'H', rest: 5, note: 'Counterpress limited opponent exits' }
      ],
      players: [
        { name: 'Deep playmaker', position: 'DM / CM', archetype: 'Possession hub', impact: 90, creation: 89, progression: 94, defensive: 76, note: 'Controls the speed of circulation; pressure resistance is central to the team structure.' },
        { name: 'Inverted winger', position: 'RW / LW', archetype: 'Inside creator', impact: 88, creation: 91, progression: 87, defensive: 64, note: 'Combines inside the full-back and creates central overloads; needs width on the outside.' },
        { name: 'Mobile striker', position: 'ST', archetype: 'Link-forward', impact: 86, creation: 80, progression: 78, defensive: 69, note: 'Connects midfield with the last line and opens space for runners from deep.' }
      ]
    },
    int: {
      id: 'int', name: 'Inter', short: 'INT', style: 'Compact block, vertical exits',
      metrics: { attack: 85, pressing: 82, buildUp: 84, defense: 92, transition: 90 },
      form: [
        { result: 'W', opponent: 'Top-tier opponent', strength: 91, venue: 'H', rest: 5, note: 'Protected the centre and attacked second balls' },
        { result: 'W', opponent: 'Upper-mid opponent', strength: 77, venue: 'A', rest: 4, note: 'Vertical passes bypassed the midfield line' },
        { result: 'D', opponent: 'Top-tier opponent', strength: 89, venue: 'H', rest: 3, note: 'Defensive control, limited attacking volume' },
        { result: 'L', opponent: 'Top-tier opponent', strength: 92, venue: 'A', rest: 3, note: 'Wide rotations created repeated overloads' },
        { result: 'W', opponent: 'Mid-table opponent', strength: 64, venue: 'H', rest: 6, note: 'Strong box occupation on crosses' }
      ],
      players: [
        { name: 'Deep distributor', position: 'DM', archetype: 'First-phase passer', impact: 89, creation: 86, progression: 92, defensive: 85, note: 'Finds vertical lanes early and changes the point of attack; pressure on the first touch is the key matchup.' },
        { name: 'Wing-back runner', position: 'WB', archetype: 'Touchline outlet', impact: 85, creation: 82, progression: 89, defensive: 78, note: 'Provides width and repeated runs; workload and recovery space matter against fast wide players.' },
        { name: 'Near-post striker', position: 'ST', archetype: 'Box finisher', impact: 87, creation: 72, progression: 79, defensive: 73, note: 'Attacks near-post space and pins the central defenders; supply from wide areas is decisive.' }
      ]
    },
    bay: {
      id: 'bay', name: 'Bayern', short: 'BAY', style: 'High line, aggressive counterpress',
      metrics: { attack: 93, pressing: 94, buildUp: 88, defense: 79, transition: 91 },
      form: [
        { result: 'W', opponent: 'Mid-table opponent', strength: 66, venue: 'H', rest: 5, note: 'High volume of box entries' },
        { result: 'W', opponent: 'Top-tier opponent', strength: 90, venue: 'A', rest: 4, note: 'Counterpress kept attacks close to goal' },
        { result: 'L', opponent: 'Top-tier opponent', strength: 91, venue: 'H', rest: 3, note: 'Space behind the back line was targeted' },
        { result: 'D', opponent: 'Upper-mid opponent', strength: 78, venue: 'A', rest: 3, note: 'Pressing intensity dropped late' },
        { result: 'W', opponent: 'Upper-mid opponent', strength: 76, venue: 'H', rest: 6, note: 'Fast combinations through the centre' }
      ],
      players: [
        { name: 'Pressing forward', position: 'ST', archetype: 'First defender', impact: 90, creation: 78, progression: 83, defensive: 88, note: 'Sets the pressing direction and attacks the near-post channel; timing with the second line matters.' },
        { name: 'Advanced creator', position: 'AM', archetype: 'Final-third playmaker', impact: 92, creation: 95, progression: 85, defensive: 65, note: 'Finds runners and final passes; can be isolated if the opponent closes the central pocket.' },
        { name: 'High-line defender', position: 'CB', archetype: 'Space defender', impact: 84, creation: 76, progression: 87, defensive: 86, note: 'Defends forward and keeps the team compact; recovery speed and goalkeeper positioning are dependencies.' }
      ]
    },
    pol: {
      id: 'pol', name: 'Polissya', short: 'POL', style: 'Direct pressure, quick attacks',
      metrics: { attack: 78, pressing: 82, buildUp: 73, defense: 79, transition: 85 },
      form: [
        { result: 'W', opponent: 'Upper-mid opponent', strength: 76, venue: 'H', rest: 5, note: 'Direct play created second-ball pressure' },
        { result: 'D', opponent: 'Top-tier opponent', strength: 87, venue: 'A', rest: 4, note: 'Compact middle block restricted central access' },
        { result: 'L', opponent: 'Top-tier opponent', strength: 90, venue: 'A', rest: 3, note: 'Build-up struggled against a high press' },
        { result: 'W', opponent: 'Mid-table opponent', strength: 64, venue: 'H', rest: 6, note: 'Quick wide attacks created box entries' },
        { result: 'W', opponent: 'Upper-mid opponent', strength: 78, venue: 'A', rest: 4, note: 'Transition threat remained high away from home' }
      ],
      players: [
        { name: 'Direct outlet forward', position: 'ST', archetype: 'Target and runner', impact: 82, creation: 71, progression: 81, defensive: 74, note: 'Offers a route out under pressure and competes for second balls; support distance is critical.' },
        { name: 'Ball-winning midfielder', position: 'CM', archetype: 'Counterpress anchor', impact: 80, creation: 72, progression: 78, defensive: 86, note: 'Protects central space and starts transitions; can be overloaded by a third midfielder.' },
        { name: 'Overlapping full-back', position: 'FB', archetype: 'Wide runner', impact: 77, creation: 76, progression: 84, defensive: 73, note: 'Adds width and delivery; space behind the advanced position is a risk.' }
      ]
    },
    dky: {
      id: 'dky', name: 'Dynamo Kyiv', short: 'DKY', style: 'Possession build-up, mobile front line',
      metrics: { attack: 80, pressing: 79, buildUp: 83, defense: 78, transition: 81 },
      form: [
        { result: 'W', opponent: 'Mid-table opponent', strength: 65, venue: 'H', rest: 5, note: 'Central combinations created box access' },
        { result: 'D', opponent: 'Upper-mid opponent', strength: 77, venue: 'A', rest: 4, note: 'Possession was stable but slow' },
        { result: 'W', opponent: 'Top-tier opponent', strength: 88, venue: 'H', rest: 6, note: 'Press resistance created high-value attacks' },
        { result: 'L', opponent: 'Top-tier opponent', strength: 91, venue: 'A', rest: 3, note: 'Wide defensive coverage was exposed' },
        { result: 'W', opponent: 'Mid-table opponent', strength: 66, venue: 'H', rest: 5, note: 'Strong counterpress after losing the ball' }
      ],
      players: [
        { name: 'Progression midfielder', position: 'CM', archetype: 'Carrier and passer', impact: 82, creation: 81, progression: 86, defensive: 76, note: 'Moves the team upfield with carries and combinations; needs a safe outlet behind the ball.' },
        { name: 'Wide forward', position: 'LW / RW', archetype: 'Diagonal runner', impact: 81, creation: 78, progression: 87, defensive: 67, note: 'Attacks the channel between full-back and centre-back; delivery timing affects output.' },
        { name: 'Cover centre-back', position: 'CB', archetype: 'Depth protector', impact: 79, creation: 69, progression: 76, defensive: 84, note: 'Protects space behind the defensive line; can be drawn wide by coordinated rotations.' }
      ]
    },
    psg: {
      id: 'psg', name: 'PSG', short: 'PSG', style: 'Individual creation, fluid front line',
      metrics: { attack: 92, pressing: 86, buildUp: 87, defense: 80, transition: 89 },
      form: [
        { result: 'W', opponent: 'Upper-mid opponent', strength: 77, venue: 'H', rest: 5, note: 'Wide isolation created repeated entries' },
        { result: 'W', opponent: 'Top-tier opponent', strength: 90, venue: 'A', rest: 4, note: 'Counterpress recovered possession high' },
        { result: 'D', opponent: 'Top-tier opponent', strength: 88, venue: 'H', rest: 3, note: 'Chance creation did not match territory' },
        { result: 'L', opponent: 'Top-tier opponent', strength: 91, venue: 'A', rest: 3, note: 'Central protection was bypassed' },
        { result: 'W', opponent: 'Mid-table opponent', strength: 65, venue: 'H', rest: 6, note: 'Individual quality solved a low block' }
      ],
      players: [
        { name: 'Wide creator', position: 'LW / RW', archetype: 'Isolation specialist', impact: 92, creation: 94, progression: 91, defensive: 66, note: 'Creates an advantage from static situations; the opponent may need a second defender to contain the matchup.' },
        { name: 'Flexible number nine', position: 'ST', archetype: 'Channel runner', impact: 88, creation: 79, progression: 86, defensive: 76, note: 'Moves across the frontline and attacks depth; pressing triggers must be coordinated.' },
        { name: 'Possession midfielder', position: 'CM', archetype: 'Rhythm controller', impact: 86, creation: 87, progression: 89, defensive: 78, note: 'Maintains circulation and changes tempo; vulnerable when receiving with a closed body shape.' }
      ]
    },
    liv: {
      id: 'liv', name: 'Liverpool', short: 'LIV', style: 'Counterpress, vertical combinations',
      metrics: { attack: 90, pressing: 93, buildUp: 85, defense: 82, transition: 94 },
      form: [
        { result: 'W', opponent: 'Top-tier opponent', strength: 90, venue: 'H', rest: 5, note: 'High regains created immediate shots' },
        { result: 'D', opponent: 'Upper-mid opponent', strength: 78, venue: 'A', rest: 4, note: 'Pressing forced turnovers but left space behind' },
        { result: 'W', opponent: 'Mid-table opponent', strength: 66, venue: 'H', rest: 6, note: 'Fast combinations through the inside channels' },
        { result: 'W', opponent: 'Top-tier opponent', strength: 88, venue: 'A', rest: 3, note: 'Won second balls around the centre circle' },
        { result: 'L', opponent: 'Top-tier opponent', strength: 91, venue: 'A', rest: 3, note: 'Attacks became rushed after the first press was beaten' }
      ],
      players: [
        { name: 'Counterpress midfielder', position: 'CM', archetype: 'Ball hunter', impact: 89, creation: 79, progression: 84, defensive: 91, note: 'Wins territory through immediate pressure; a bypassed first wave creates a large midfield space.' },
        { name: 'Vertical passer', position: 'CM / AM', archetype: 'Line splitter', impact: 88, creation: 91, progression: 90, defensive: 72, note: 'Finds direct passes into runners; needs the front line to stretch the last defensive line.' },
        { name: 'Depth attacker', position: 'ST / RW', archetype: 'Transition finisher', impact: 90, creation: 82, progression: 93, defensive: 70, note: 'Attacks the space immediately after a regain; output depends on the quality of the first forward pass.' }
      ]
    }
  };

  const LABELS = {
    ru: {
      nav: 'Интеллект', eyebrow: 'VELQOR MATCH LAB', title: 'Match Intelligence', subtitle: 'Сравниваем не только цифры — читаем контекст, стили и ключевые роли.',
      demo: 'Демонстрационные данные', compare: 'Сравнение команд', overview: 'Обзор', form: 'Форма + контекст', players: 'Игроки', tactics: 'Тактический матчап',
      attack: 'Атака', pressing: 'Прессинг', buildUp: 'Выход из обороны', defense: 'Оборона', transition: 'Переходы',
      edge: 'Преимущество по профилю', balanced: 'Сопоставимые профили', teamStyle: 'Игровая модель', strengths: 'Сильные стороны',
      context: 'Контекстная форма', raw: 'Результат без контекста', adjusted: 'Индекс с контекстом', opponent: 'Сила соперника',
      venue: 'Площадка', rest: 'Отдых', days: 'дн.', home: 'Дома', away: 'В гостях', win: 'Победа', draw: 'Ничья', loss: 'Поражение',
      formula: 'Индекс учитывает результат, силу соперника, выезд и короткий интервал отдыха. Это объяснимый демонстрационный скоринг, не рейтинг лиги.',
      playerIntel: 'Player Intelligence', playerModel: 'Ролевые профили игроков', impact: 'Влияние', creation: 'Созидание', progression: 'Продвижение', defensive: 'Оборонительный вклад',
      role: 'Роль', matchup: 'Влияние на этот матчап', tactical: 'Тактическая картина', pressVsBuild: 'Прессинг против выхода из обороны',
      attackVsDefense: 'Атака против обороны', transitionSpace: 'Пространство для переходов', read: 'Что важно отслеживать',
      noLive: 'Live-источник не подключён. Составы, рейтинги и форма ниже — учебный набор для проверки интерфейса и логики.',
      sample: 'SAMPLE MODEL · НЕ ФАКТИЧЕСКАЯ СТАТИСТИКА', source: 'Источник', sampleSource: 'Curated demo dataset',
      pickHome: 'Команда 1', pickAway: 'Команда 2', disclaimer: 'VELQOR не выводит вероятность победы из демонстрационных индексов и не подменяет отсутствующие данные выдуманным live-анализом.',
      balancedDetail: 'Разница профилей мала: решать могут состав, план на матч и игровые состояния.'
    },
    uk: {
      nav: 'Інтелект', eyebrow: 'VELQOR MATCH LAB', title: 'Match Intelligence', subtitle: 'Порівнюємо не лише цифри — читаємо контекст, стилі та ключові ролі.',
      demo: 'Демонстраційні дані', compare: 'Порівняння команд', overview: 'Огляд', form: 'Форма + контекст', players: 'Гравці', tactics: 'Тактичний матчап',
      attack: 'Атака', pressing: 'Пресинг', buildUp: 'Вихід з оборони', defense: 'Оборона', transition: 'Переходи',
      edge: 'Перевага за профілем', balanced: 'Порівнювані профілі', teamStyle: 'Ігрова модель', strengths: 'Сильні сторони',
      context: 'Контекстна форма', raw: 'Результат без контексту', adjusted: 'Індекс із контекстом', opponent: 'Сила суперника',
      venue: 'Майданчик', rest: 'Відпочинок', days: 'дн.', home: 'Вдома', away: 'На виїзді', win: 'Перемога', draw: 'Нічия', loss: 'Поразка',
      formula: 'Індекс враховує результат, силу суперника, виїзд і короткий інтервал відпочинку. Це пояснюваний демонстраційний скоринг, не рейтинг ліги.',
      playerIntel: 'Player Intelligence', playerModel: 'Рольові профілі гравців', impact: 'Вплив', creation: 'Створення', progression: 'Просування', defensive: 'Оборонний внесок',
      role: 'Роль', matchup: 'Вплив на цей матчап', tactical: 'Тактична картина', pressVsBuild: 'Пресинг проти виходу з оборони',
      attackVsDefense: 'Атака проти оборони', transitionSpace: 'Простір для переходів', read: 'За чим стежити',
      noLive: 'Live-джерело не підключено. Склади, рейтинги та форма нижче — навчальний набір для перевірки інтерфейсу й логіки.',
      sample: 'SAMPLE MODEL · НЕ ФАКТИЧНА СТАТИСТИКА', source: 'Джерело', sampleSource: 'Curated demo dataset',
      pickHome: 'Команда 1', pickAway: 'Команда 2', disclaimer: 'VELQOR не виводить імовірність перемоги з демонстраційних індексів і не підміняє відсутні дані вигаданим live-аналізом.',
      balancedDetail: 'Різниця профілів невелика: вирішальними можуть бути склад, план на матч і ігрові стани.'
    },
    en: {
      nav: 'Intelligence', eyebrow: 'VELQOR MATCH LAB', title: 'Match Intelligence', subtitle: 'Compare more than numbers: read context, styles and decisive roles.',
      demo: 'Demonstration data', compare: 'Team comparison', overview: 'Overview', form: 'Form + context', players: 'Players', tactics: 'Tactical matchup',
      attack: 'Attack', pressing: 'Pressing', buildUp: 'Build-up', defense: 'Defence', transition: 'Transitions',
      edge: 'Profile edge', balanced: 'Comparable profiles', teamStyle: 'Playing model', strengths: 'Strengths',
      context: 'Contextual form', raw: 'Result-only score', adjusted: 'Context-adjusted index', opponent: 'Opponent strength',
      venue: 'Venue', rest: 'Rest', days: 'd', home: 'Home', away: 'Away', win: 'Win', draw: 'Draw', loss: 'Loss',
      formula: 'The index accounts for result, opponent strength, away venue and short rest. It is an explainable demonstration score, not a league rating.',
      playerIntel: 'Player Intelligence', playerModel: 'Role-based player profiles', impact: 'Influence', creation: 'Creation', progression: 'Progression', defensive: 'Defensive contribution',
      role: 'Role', matchup: 'Impact in this matchup', tactical: 'Tactical picture', pressVsBuild: 'Pressing vs build-up',
      attackVsDefense: 'Attack vs defence', transitionSpace: 'Transition space', read: 'What to monitor',
      noLive: 'No live source is connected. Lineups, ratings and form below are a learning dataset for testing the interface and logic.',
      sample: 'SAMPLE MODEL · NOT FACTUAL STATISTICS', source: 'Source', sampleSource: 'Curated demo dataset',
      pickHome: 'Team 1', pickAway: 'Team 2', disclaimer: 'VELQOR does not infer win probabilities from demonstration indices or disguise missing data as live analysis.',
      balancedDetail: 'The profile gap is small: lineups, match plan and game states may decide the matchup.'
    }
  };

  const lang = () => LABELS[N.state?.language] ? N.state.language : 'ru';
  const t = key => LABELS[lang()][key] || LABELS.ru[key] || key;
  const esc = value => N.util?.escape ? N.util.escape(value) : String(value ?? '').replace(/[&<>'"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[ch]));
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const [teamOneDefault, teamTwoDefault] = ['mci', 'rma'];
  const view = { teamOne: teamOneDefault, teamTwo: teamTwoDefault, tab: 'overview' };
  const team = id => TEAM_DATA[id] || TEAM_DATA.mci;
  const metricLabels = [['attack','attack'],['pressing','pressing'],['buildUp','buildUp'],['defense','defense'],['transition','transition']];
  const resultBase = { W: 70, D: 46, L: 20 };

  function contextualScore(game) {
    const base = resultBase[game.result] || 20;
    const opponentAdjustment = (Number(game.strength || 70) - 70) * 0.35;
    const venueAdjustment = game.venue === 'A' ? 5 : 0;
    const restAdjustment = Number(game.rest || 5) <= 3 ? -5 : Number(game.rest || 5) >= 6 ? 2 : 0;
    const score = Math.round(clamp(base + opponentAdjustment + venueAdjustment + restAdjustment, 0, 100));
    return { score, base, opponentAdjustment: Math.round(opponentAdjustment), venueAdjustment, restAdjustment };
  }

  function formSummary(t) {
    const items = t.form.map(contextualScore);
    return {
      raw: Math.round(items.reduce((sum, item) => sum + item.base, 0) / items.length),
      adjusted: Math.round(items.reduce((sum, item) => sum + item.score, 0) / items.length),
      games: items
    };
  }

  function profileWinner(a, b, metric) {
    const delta = a.metrics[metric] - b.metrics[metric];
    return Math.abs(delta) < 4 ? 'even' : delta > 0 ? 'one' : 'two';
  }

  function metricRows(a, b) {
    return metricLabels.map(([key,label]) => {
      const av = a.metrics[key], bv = b.metrics[key];
      const winner = profileWinner(a,b,key);
      return '<div class="mi-metric-row">' +
        '<div class="mi-metric-values"><b>' + av + '</b><span>' + esc(t(label)) + '</span><b>' + bv + '</b></div>' +
        '<div class="mi-dual-bars"><span class="mi-bar-track"><i class="mi-bar-fill one" style="width:' + av + '%"></i></span>' +
        '<span class="mi-bar-track"><i class="mi-bar-fill two" style="width:' + bv + '%"></i></span></div>' +
        '<small class="mi-metric-edge">' + (winner === 'even' ? esc(t('balanced')) : winner === 'one' ? esc(a.short) : esc(b.short)) + '</small>' +
      '</div>';
    }).join('');
  }

  function teamSelect(which, selected) {
    const options = Object.values(TEAM_DATA).map(item =>
      '<option value="' + item.id + '"' + (item.id === selected ? ' selected' : '') + '>' + esc(item.name) + '</option>'
    ).join('');
    return '<label class="mi-select-wrap"><span>' + esc(t(which === 'teamOne' ? 'pickHome' : 'pickAway')) + '</span>' +
      '<select data-mi-select="' + which + '">' + options + '</select></label>';
  }

  function renderHeader(a, b) {
    return '<div class="mi-hero">' +
      '<div class="mi-hero-top"><div><p class="mi-kicker">' + esc(t('eyebrow')) + '</p>' +
      '<h1>' + esc(t('title')) + '</h1><p class="mi-subtitle">' + esc(t('subtitle')) + '</p></div>' +
      '<div class="mi-live-state"><span></span> ' + esc(t('demo')) + '</div></div>' +
      '<div class="mi-clashup">' +
        '<div class="mi-side"><div class="mi-crest crest-one">' + esc(a.short) + '</div><b>' + esc(a.name) + '</b><small>' + esc(a.style) + '</small></div>' +
        '<div class="mi-versus"><span>VS</span><i></i></div>' +
        '<div class="mi-side"><div class="mi-crest crest-two">' + esc(b.short) + '</div><b>' + esc(b.name) + '</b><small>' + esc(b.style) + '</small></div>' +
      '</div>' +
      '<div class="mi-team-pickers">' + teamSelect('teamOne', view.teamOne) + teamSelect('teamTwo', view.teamTwo) + '</div>' +
      '<div class="mi-source-line"><span class="mi-source-dot"></span>' + esc(DEMO_LABEL) + '</div>' +
    '</div>';
  }

  function renderOverview(a,b) {
    const formA = formSummary(a), formB = formSummary(b);
    const maxGap = Math.max(...metricLabels.map(([key]) => Math.abs(a.metrics[key] - b.metrics[key])));
    const strongest = metricLabels.map(([key,label]) => ({key,label,delta:a.metrics[key]-b.metrics[key]})).sort((x,y)=>Math.abs(y.delta)-Math.abs(x.delta))[0];
    const verdict = maxGap < 7 ? t('balancedDetail') : esc(strongest.delta > 0 ? a.name + ' shows the stronger sample profile in ' + t(strongest.label).toLowerCase() + '.' : b.name + ' shows the stronger sample profile in ' + t(strongest.label).toLowerCase() + '.');
    return '<section class="mi-panel"><div class="mi-section-heading"><div><p class="mi-kicker">01 / ' + esc(t('overview')) + '</p><h2>' + esc(t('compare')) + '</h2></div><span class="mi-chip">5 DIMENSIONS</span></div>' +
      '<div class="mi-compare-labels"><span>' + esc(a.short) + '</span><span>' + esc(b.short) + '</span></div>' +
      '<div class="mi-metrics">' + metricRows(a,b) + '</div>' +
      '<div class="mi-verdict"><span class="mi-spark">✦</span><div><b>' + esc(t('edge')) + '</b><p>' + verdict + '</p></div></div></section>' +
      '<div class="mi-two-cards"><article class="mi-panel mi-mini-panel"><small>' + esc(a.short) + ' · ' + esc(t('context')) + '</small><strong>' + formA.adjusted + '<em>/100</em></strong><p>' + esc(t('adjusted')) + '</p><span>' + esc(t('raw')) + ': ' + formA.raw + '</span></article>' +
      '<article class="mi-panel mi-mini-panel"><small>' + esc(b.short) + ' · ' + esc(t('context')) + '</small><strong>' + formB.adjusted + '<em>/100</em></strong><p>' + esc(t('adjusted')) + '</p><span>' + esc(t('raw')) + ': ' + formB.raw + '</span></article></div>' +
      '<div class="mi-note"><b>' + esc(t('noLive')) + '</b><p>' + esc(t('disclaimer')) + '</p></div>';
  }

  function formCard(t) {
    const summary = formSummary(t);
    const rows = t.form.map((game, index) => {
      const score = summary.games[index];
      const resultLabel = game.result === 'W' ? t('win') : game.result === 'D' ? t('draw') : t('loss');
      const resultClass = game.result === 'W' ? 'win' : game.result === 'D' ? 'draw' : 'loss';
      const venue = game.venue === 'A' ? t('away') : t('home');
      return '<article class="mi-form-row"><div class="mi-form-result ' + resultClass + '">' + game.result + '</div>' +
        '<div class="mi-form-copy"><b>' + esc(resultLabel) + ' · ' + esc(game.opponent) + '</b><p>' + esc(game.note) + '</p>' +
        '<small>' + esc(t('venue')) + ': ' + esc(venue) + ' · ' + esc(t('rest')) + ': ' + game.rest + ' ' + esc(t('days')) + '</small></div>' +
        '<div class="mi-form-score"><b>' + score.score + '</b><small>' + (score.score >= score.base ? '+' : '') + (score.score - score.base) + '</small></div></article>';
    }).join('');
    return '<article class="mi-panel mi-form-team"><div class="mi-team-line"><div><small>' + esc(t('context')) + '</small><h3>' + esc(t.name) + '</h3></div>' +
      '<div class="mi-form-total"><strong>' + summary.adjusted + '</strong><span>/100</span></div></div>' +
      '<div class="mi-form-track"><i style="width:' + summary.adjusted + '%"></i></div>' +
      '<div class="mi-form-statline"><span>' + esc(t('raw')) + ' <b>' + summary.raw + '</b></span><span>' + esc(t('adjusted')) + ' <b>' + summary.adjusted + '</b></span></div>' +
      '<div class="mi-form-list">' + rows + '</div></article>';
  }

  function renderForm(a,b) {
    return '<section class="mi-panel"><div class="mi-section-heading"><div><p class="mi-kicker">02 / ' + esc(t('form')) + '</p><h2>' + esc(t('context')) + '</h2></div><span class="mi-chip">LAST 5 · SAMPLE</span></div>' +
      '<p class="mi-explainer">' + esc(t('formula')) + '</p><div class="mi-form-grid">' + formCard(a) + formCard(b) + '</div></section>';
  }

  function playerCard(p, teamName, opponent) {
    const bars = [['creation','creation'],['progression','progression'],['defensive','defensive']];
    return '<article class="mi-player-card"><div class="mi-player-top"><div class="mi-player-avatar">' + esc(p.position.split('/')[0].trim()) + '</div><div><small>' + esc(teamName) + '</small><h3>' + esc(p.name) + '</h3><span>' + esc(p.position) + ' · ' + esc(p.archetype) + '</span></div><strong>' + p.impact + '<small>' + esc(t('impact')) + '</small></strong></div>' +
      '<div class="mi-player-bars">' + bars.map(([key,label]) => '<div><span>' + esc(t(label)) + '</span><i><b style="width:' + p[key] + '%"></b></i><strong>' + p[key] + '</strong></div>').join('') + '</div>' +
      '<div class="mi-player-note"><b>' + esc(t('matchup')) + '</b><p>' + esc(p.note) + '</p></div>' +
      '<small class="mi-player-disclaimer">' + esc(t('sample')) + '</small></article>';
  }

  function renderPlayers(a,b) {
    return '<section class="mi-panel"><div class="mi-section-heading"><div><p class="mi-kicker">03 / ' + esc(t('players')) + '</p><h2>' + esc(t('playerIntel')) + '</h2></div><span class="mi-chip">ROLE PROFILES</span></div>' +
      '<p class="mi-explainer">' + esc(t('noLive')) + '</p><div class="mi-player-grid"><div><h3 class="mi-column-title">' + esc(a.name) + '</h3>' + a.players.map(p=>playerCard(p,a.name,b.name)).join('') + '</div>' +
      '<div><h3 class="mi-column-title">' + esc(b.name) + '</h3>' + b.players.map(p=>playerCard(p,b.name,a.name)).join('') + '</div></div></section>';
  }

  function buildTacticalEdges(a,b) {
    const pairs = [
      {key:'pressing', against:'buildUp', title:t('pressVsBuild'), one:a.metrics.pressing-b.metrics.buildUp, detail:'A coordinated first wave can force longer exits and reduce clean central progression.'},
      {key:'attack', against:'defense', title:t('attackVsDefense'), one:a.metrics.attack-b.metrics.defense, detail:'Final-third quality must be tested against the opponent’s box protection and recovery structure.'},
      {key:'transition', against:'defense', title:t('transitionSpace'), one:a.metrics.transition-b.metrics.defense, detail:'The transition threat rises when the opponent commits full-backs and loses the ball with a stretched rest-defence.'}
    ];
    return pairs.map(item => {
      const delta = item.one;
      const owner = Math.abs(delta) < 5 ? t('balanced') : delta > 0 ? a.short : b.short;
      const magnitude = Math.abs(delta);
      return '<article class="mi-edge-card"><div class="mi-edge-head"><span>' + esc(item.title) + '</span><b>' + esc(owner) + '</b></div>' +
        '<div class="mi-edge-scale"><i style="width:' + clamp(50 + delta * 1.1, 8, 92) + '%"></i></div>' +
        '<p>' + esc(item.detail) + '</p><small>' + esc(t('sample')) + ' · Δ ' + (delta > 0 ? '+' : '') + delta + '</small></article>';
    }).join('');
  }

  function renderTactics(a,b) {
    return '<section class="mi-panel"><div class="mi-section-heading"><div><p class="mi-kicker">04 / ' + esc(t('tactics')) + '</p><h2>' + esc(t('tactical')) + '</h2></div><span class="mi-chip">MATCHUP MAP</span></div>' +
      '<div class="mi-pitch"><div class="mi-pitch-half"></div><div class="mi-pitch-circle"></div><div class="mi-pitch-line"></div>' +
      '<span class="mi-dot dot-a a1"></span><span class="mi-dot dot-a a2"></span><span class="mi-dot dot-a a3"></span><span class="mi-dot dot-a a4"></span><span class="mi-dot dot-a a5"></span>' +
      '<span class="mi-dot dot-b b1"></span><span class="mi-dot dot-b b2"></span><span class="mi-dot dot-b b3"></span><span class="mi-dot dot-b b4"></span><span class="mi-dot dot-b b5"></span>' +
      '<span class="mi-pitch-caption">' + esc(a.short) + ' <i></i> ' + esc(b.short) + '</span></div>' +
      '<div class="mi-edge-grid">' + buildTacticalEdges(a,b) + '</div>' +
      '<div class="mi-note"><b>' + esc(t('read')) + '</b><p>' + esc(t('balancedDetail')) + '</p></div></section>';
  }

  function renderBody() {
    const a = team(view.teamOne), b = team(view.teamTwo);
    const panel = view.tab === 'form' ? renderForm(a,b) : view.tab === 'players' ? renderPlayers(a,b) : view.tab === 'tactics' ? renderTactics(a,b) : renderOverview(a,b);
    const tabs = [['overview','overview'],['form','form'],['players','players'],['tactics','tactics']];
    const screen = document.querySelector('[data-screen="intelligence"]');
    if (!screen) return;
    screen.innerHTML = renderHeader(a,b) +
      '<nav class="mi-tabs" aria-label="Match Intelligence sections">' +
      tabs.map(([key,label]) => '<button type="button" data-mi-tab="' + key + '" class="' + (view.tab === key ? 'active' : '') + '" aria-pressed="' + (view.tab === key) + '">' + esc(t(label)) + '</button>').join('') +
      '</nav><div class="mi-body">' + panel + '</div><footer class="mi-footer"><span>' + esc(t('source')) + ': ' + esc(t('sampleSource')) + '</span><span>VELQOR ' + RELEASE + '</span></footer>';
    screen.dataset.miReady = '1';
  }

  function ensureModule() {
    const app = document.querySelector('.app');
    const nav = document.querySelector('.bottom-nav');
    if (!app || !nav) return;

    const brand = document.querySelector('.brand');
    if (brand && brand.textContent.trim() !== 'VELQOR 6.9') brand.innerHTML = 'VELQOR <span>6.9</span>';
    document.title = 'VELQOR 6.9 — Match Intelligence';
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = 'VELQOR 6.9 — contextual team comparison, form intelligence and tactical player-role analysis.';
    document.documentElement.dataset.product = 'velqor';

    const identity = document.querySelector('.identity-brand');
    if (identity) {
      const word = identity.querySelector('b');
      const mark = identity.querySelector('.identity-mark');
      if (word && word.textContent !== 'VELQOR') word.textContent = 'VELQOR';
      if (mark && mark.textContent !== 'V') mark.textContent = 'V';
    }

    if (!nav.querySelector('[data-nav="intelligence"]')) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.nav = 'intelligence';
      button.setAttribute('aria-current', 'false');
      button.innerHTML = '<span class="glyph" aria-hidden="true">✦</span><span>' + esc(t('nav')) + '</span>';
      nav.append(button);
      nav.classList.add('mi-nav-ready');
    }

    let screen = app.querySelector('[data-screen="intelligence"]');
    if (!screen) {
      screen = document.createElement('section');
      screen.className = 'screen mi-screen';
      screen.dataset.screen = 'intelligence';
      const anchor = app.querySelector('[data-screen="matches"]');
      if (anchor) anchor.insertAdjacentElement('afterend', screen);
      else app.append(screen);
      renderBody();
    } else if (screen.dataset.miReady !== '1') {
      renderBody();
    }

    const home = app.querySelector('[data-screen="home"]');
    if (home && !home.querySelector('.mi-home-entry')) {
      const entry = document.createElement('section');
      entry.className = 'mi-home-entry';
      entry.innerHTML = '<div><small>VELQOR MATCH LAB</small><b>See what others miss.</b><span>Team comparison · contextual form · player roles</span></div><button type="button" data-nav="intelligence">Explore <span aria-hidden="true">↗</span></button>';
      const featured = home.querySelector('#featured')?.closest('.section');
      if (featured) featured.insertAdjacentElement('afterend', entry);
      else home.append(entry);
    }

    nav.classList.add('mi-nav-ready');
    if (N.state?.activeScreen === 'intelligence') {
      app.querySelectorAll('.screen').forEach(item => item.classList.toggle('active', item.dataset.screen === 'intelligence'));
      nav.querySelectorAll('[data-nav]').forEach(item => item.setAttribute('aria-current', String(item.dataset.nav === 'intelligence')));
    }
  }

  document.addEventListener('click', event => {
    const tab = event.target.closest?.('[data-mi-tab]');
    if (tab) {
      view.tab = tab.dataset.miTab;
      renderBody();
      return;
    }
  });

  document.addEventListener('change', event => {
    const select = event.target.closest?.('[data-mi-select]');
    if (!select) return;
    const key = select.dataset.miSelect;
    if (key === 'teamOne' || key === 'teamTwo') view[key] = select.value;
    if (view.teamOne === view.teamTwo) {
      view[key] = key === 'teamOne' ? 'rma' : 'mci';
    }
    renderBody();
  });

  const observer = new MutationObserver(() => ensureModule());
  if (document.body) observer.observe(document.body, { childList: true, subtree: true });
  ensureModule();

  N.matchIntelligence = Object.freeze({
    version: RELEASE,
    demo: true,
    teams: TEAM_DATA,
    contextualScore,
    formSummary,
    getComparison: () => ({ teamOne: view.teamOne, teamTwo: view.teamTwo, tab: view.tab })
  });
})();