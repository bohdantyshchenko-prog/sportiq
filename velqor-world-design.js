(() => {
  'use strict';
  const N = window.NOVIQ;
  if (!N) return;

  const photos = {
    stadium: 'https://images.unsplash.com/photo-1706675780107-7c43cc487928?auto=format&fit=crop&fm=jpg&q=82&w=1900',
    action: 'https://images.unsplash.com/photo-1752681304917-453df272eed7?auto=format&fit=crop&fm=jpg&q=82&w=1300',
    atmosphere: 'https://images.unsplash.com/photo-1745997632578-d973c2cec775?auto=format&fit=crop&fm=jpg&q=82&w=1300'
  };
  const copy = {
    ru: {
      overline:'SPORTS INTELLIGENCE PLATFORM',features:['Матчи и события','AI-анализ','Тактика и форма'],
      showcaseEyebrow:'ОТ СЧЁТА К ПОНИМАНИЮ ИГРЫ',showcaseTitle:'Инструменты, которые меняют просмотр спорта',showcaseCopy:'Одна платформа для контекста, анализа и осознанных решений.',
      featureTitles:['Match Intelligence','Тактическая картина','Твой спортивный контекст'],
      featureCopy:['Факторы, сценарии и качество доказательств до вывода.','Формы, зоны давления и игровые переходы — в одном рабочем пространстве.','Матчи и команды, которые важны именно тебе.'],
      featureActions:['Открыть матчи','Открыть AI Core','Настроить профиль'],
      railEyebrow:'MATCH CENTER',railTitle:'Матчи в фокусе',railCopy:'Сначала важные события и команды, за которыми ты следишь.',
      demo:'КУРАТОРСКИЕ ДЕМО-ДАННЫЕ',source:'СПОРТИВНЫЙ ИСТОЧНИК',view:'Открыть Match Center',
      chartEyebrow:'INTELLIGENCE DASHBOARD',chartTitle:'Срез спортивной аналитики',chartCopy:'Индекс демонстрационной модели по выбранным матчам. Это не коэффициенты и не вероятность победы.',
      chartTag:'DEMO MODEL',chartEmpty:'Нет совместимых данных для графика. Подключи разрешённый источник спортивных данных.',
      chartFoot:'Пример модельных сигналов на демонстрационном наборе.',chartScore:'Sports IQ',chartCalibration:'Калибровка',chartPattern:'Уверенность паттерна',
      journey:'Твой цикл развития',matchPhoto:'Футбольный матч на стадионе',playerPhoto:'Футболисты в игровом эпизоде',
      aiEyebrow:'AI CORE / DECISION INTELLIGENCE',aiTitle:'Сначала аргументы. Потом вывод.',aiCopy:'Сопоставляй факты, допущения и альтернативные сценарии — без выдачи неизвестного за доказанное.',
      matchEyebrow:'GLOBAL MATCH CENTER',profileEyebrow:'YOUR SPORTS PROFILE'
    },
    uk: {
      overline:'SPORTS INTELLIGENCE PLATFORM',features:['Матчі та події','AI-аналіз','Тактика й форма'],
      showcaseEyebrow:'ВІД РАХУНКУ ДО РОЗУМІННЯ ГРИ',showcaseTitle:'Інструменти, що змінюють перегляд спорту',showcaseCopy:'Одна платформа для контексту, аналізу та усвідомлених рішень.',
      featureTitles:['Match Intelligence','Тактична картина','Твій спортивний контекст'],
      featureCopy:['Фактори, сценарії та якість доказів до висновку.','Форма, зони тиску та ігрові переходи — в одному просторі.','Матчі й команди, важливі саме для тебе.'],
      featureActions:['Відкрити матчі','Відкрити AI Core','Налаштувати профіль'],
      railEyebrow:'MATCH CENTER',railTitle:'Матчі у фокусі',railCopy:'Спочатку важливі події та команди, за якими ти стежиш.',
      demo:'КУРАТОРСЬКІ ДЕМО-ДАНІ',source:'СПОРТИВНЕ ДЖЕРЕЛО',view:'Відкрити Match Center',
      chartEyebrow:'INTELLIGENCE DASHBOARD',chartTitle:'Зріз спортивної аналітики',chartCopy:'Індекс демонстраційної моделі для вибраних матчів. Це не коефіцієнти й не ймовірність перемоги.',
      chartTag:'DEMO MODEL',chartEmpty:'Немає сумісних даних для графіка. Підключи дозволене джерело спортивних даних.',
      chartFoot:'Приклад модельних сигналів на демонстраційному наборі.',chartScore:'Sports IQ',chartCalibration:'Калібрування',chartPattern:'Впевненість патерну',
      journey:'Твій цикл розвитку',matchPhoto:'Футбольний матч на стадіоні',playerPhoto:'Футболісти в ігровому епізоді',
      aiEyebrow:'AI CORE / DECISION INTELLIGENCE',aiTitle:'Спочатку аргументи. Потім висновок.',aiCopy:'Зіставляй факти, припущення й альтернативні сценарії — не видавай невідоме за доказ.',
      matchEyebrow:'GLOBAL MATCH CENTER',profileEyebrow:'YOUR SPORTS PROFILE'
    },
    en: {
      overline:'SPORTS INTELLIGENCE PLATFORM',features:['Matches & events','AI analysis','Tactics & form'],
      showcaseEyebrow:'BEYOND THE SCORELINE',showcaseTitle:'Tools that change how you experience sport',showcaseCopy:'One platform for context, analysis and better-informed decisions.',
      featureTitles:['Match Intelligence','Tactical picture','Your sports context'],
      featureCopy:['Factors, scenarios and evidence quality before the conclusion.','Form, pressure zones and transitions in one analytical workspace.','The matches and teams that matter to you.'],
      featureActions:['Explore matches','Open AI Core','Tune your profile'],
      railEyebrow:'MATCH CENTER',railTitle:'Matches in focus',railCopy:'Your followed teams and relevant events come first.',
      demo:'CURATED DEMO DATA',source:'SPORTS DATA SOURCE',view:'Open Match Center',
      chartEyebrow:'INTELLIGENCE DASHBOARD',chartTitle:'Sports intelligence snapshot',chartCopy:'Illustrative model index across selected matches. Not odds and not win probability.',
      chartTag:'DEMO MODEL',chartEmpty:'No compatible metrics are available for this chart. Connect an approved sports data source.',
      chartFoot:'Illustrative model signals from the bundled demo dataset.',chartScore:'Sports IQ',chartCalibration:'Calibration',chartPattern:'Pattern confidence',
      journey:'Your development loop',matchPhoto:'Football match in a stadium',playerPhoto:'Footballers in an action moment',
      aiEyebrow:'AI CORE / DECISION INTELLIGENCE',aiTitle:'Evidence first. Conclusions second.',aiCopy:'Compare facts, assumptions and alternative scenarios without presenting unknowns as evidence.',
      matchEyebrow:'GLOBAL MATCH CENTER',profileEyebrow:'YOUR SPORTS PROFILE'
    }
  };

  const locale = () => {
    const value = String(N.state?.language || document.documentElement.lang || 'en').toLowerCase().split('-')[0];
    return copy[value] ? value : 'en';
  };
  const t = () => copy[locale()];
  const esc = value => N.util?.escape ? N.util.escape(value) : String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const providerConnected = () => ['sportmonks','football-data'].includes(String(N.matchesSource || ''));
  const addPhoto = (parent, className, src, alt, eager = false) => {
    if (!parent || parent.querySelector('.' + className)) return;
    const img = document.createElement('img');
    img.className = className;
    img.src = src;
    img.alt = alt || '';
    img.loading = eager ? 'eager' : 'lazy';
    img.decoding = 'async';
    if (eager) img.fetchPriority = 'high';
    img.addEventListener('error', () => img.classList.add('is-unavailable'), { once:true });
    parent.prepend(img);
  };

  function decorateBrand(app) {
    const brand = app.querySelector('.topbar .brand');
    if (!brand || brand.dataset.worldBrand === 'true') return;
    brand.dataset.worldBrand = 'true';
    brand.innerHTML = '<span class="vw-brand-mark" aria-hidden="true">V</span><span class="vw-brand-name">VELQOR</span><small>SPORTS INTELLIGENCE</small>';
    app.querySelectorAll('.top-actions .icon-btn').forEach(button => button.classList.add('vw-icon-button'));
  }

  function decorateHero(home) {
    const hero = home.querySelector('.hero');
    if (!hero) return;
    hero.classList.add('vw-hero');
    addPhoto(hero, 'vw-hero-photo', photos.stadium, '', true);
    let overline = hero.querySelector('.vw-hero-overline');
    if (!overline) {
      overline = document.createElement('div');
      overline.className = 'vw-hero-overline';
      overline.innerHTML = '<i aria-hidden="true"></i><span>' + esc(t().overline) + '</span>';
      hero.prepend(overline);
    } else {
      overline.querySelector('span').textContent = t().overline;
    }
    const kicker = hero.querySelector('.kicker');
    if (kicker) kicker.textContent = 'PERSONAL SPORTS INTELLIGENCE';
    let features = hero.querySelector('.vw-hero-features');
    if (!features) {
      features = document.createElement('div');
      features.className = 'vw-hero-features';
      features.innerHTML = t().features.map((label, i) => '<span><b>' + ['◉','✦','⌁'][i] + '</b>' + esc(label) + '</span>').join('');
      hero.querySelector('.primary')?.before(features);
    } else {
      features.innerHTML = t().features.map((label, i) => '<span><b>' + ['◉','✦','⌁'][i] + '</b>' + esc(label) + '</span>').join('');
    }
  }

  function decoratePulse(home) {
    const pulse = home.querySelector('.home-pulse');
    if (!pulse) return;
    pulse.classList.add('vw-pulse');
    const match = pulse.querySelector('.pulse-match');
    if (match) addPhoto(match, 'vw-pulse-photo', photos.action, t().matchPhoto);
    const status = pulse.querySelector('.pulse-demo-label');
    if (status) status.textContent = providerConnected() ? t().source : t().demo;
  }

  function decorateJourney(home) {
    const journey = home.querySelector('#journey');
    if (!journey) return;
    journey.classList.add('vw-journey');
    journey.setAttribute('aria-label', t().journey);
    const steps = journey.querySelectorAll('.step');
    steps.forEach((step, index) => {
      step.setAttribute('data-step-index', String(index + 1));
      const number = step.querySelector('span');
      if (number) number.setAttribute('aria-hidden','true');
    });
  }

  function buildShowcase(home) {
    let section = home.querySelector('.vw-showcase');
    if (!section) {
      section = document.createElement('section');
      section.className = 'vw-showcase';
      section.innerHTML =
        '<header class="vw-section-head"><div><p class="kicker">' + esc(t().showcaseEyebrow) + '</p><h2>' + esc(t().showcaseTitle) + '</h2></div><p>' + esc(t().showcaseCopy) + '</p></header>' +
        '<div class="vw-showcase-grid">' +
          '<article class="vw-feature-tile"><img src="' + photos.action + '" alt="' + esc(t().playerPhoto) + '" loading="lazy" decoding="async"><span class="vw-tile-icon" aria-hidden="true">⌁</span><h3></h3><p></p><button type="button" data-nav="matches"></button></article>' +
          '<article class="vw-feature-tile"><img src="' + photos.stadium + '" alt="' + esc(t().matchPhoto) + '" loading="lazy" decoding="async"><span class="vw-tile-icon" aria-hidden="true">✦</span><h3></h3><p></p><button type="button" data-nav="ai"></button></article>' +
          '<article class="vw-feature-tile"><img src="' + photos.atmosphere + '" alt="' + esc(t().matchPhoto) + '" loading="lazy" decoding="async"><span class="vw-tile-icon" aria-hidden="true">◎</span><h3></h3><p></p><button type="button" data-nav="profile"></button></article>' +
        '</div>';
      const journey = home.querySelector('#journey');
      journey?.after(section);
    }
    const cards = [...section.querySelectorAll('.vw-feature-tile')];
    cards.forEach((card, index) => {
      card.querySelector('h3').textContent = t().featureTitles[index];
      card.querySelector('p').textContent = t().featureCopy[index];
      card.querySelector('button').textContent = t().featureActions[index] + ' ↗';
    });
    const head = section.querySelector('.vw-section-head');
    if (head) {
      head.querySelector('.kicker').textContent = t().showcaseEyebrow;
      head.querySelector('h2').textContent = t().showcaseTitle;
      head.querySelector('p:last-child').textContent = t().showcaseCopy;
    }
  }

  function renderMatchRail(home) {
    let rail = home.querySelector('.vw-live-rail');
    if (!rail) {
      rail = document.createElement('section');
      rail.className = 'vw-live-rail';
      const showcase = home.querySelector('.vw-showcase');
      (showcase || home.querySelector('#journey'))?.after(rail);
    }
    const matches = Array.isArray(N.matches) ? [...N.matches] : [];
    const favorite = String(N.state?.account?.favoriteTeam || '').trim().toLowerCase();
    matches.sort((a, b) => {
      const score = match => {
        const names = [match.home,match.away].map(name => String(name || '').toLowerCase());
        return (favorite && names.some(name => name.includes(favorite)) ? 4 : 0) +
          (match.status === 'LIVE' ? 3 : match.status === 'UPCOMING' ? 2 : 1);
      };
      return score(b) - score(a);
    });
    const rows = matches.slice(0,3);
    const image = photos.action;
    const cards = rows.map((match, index) => {
      const status = providerConnected() ? String(match.status || 'UPCOMING') : 'DEMO · ' + String(match.status || 'UPCOMING');
      const time = match.time || match.date || '';
      return '<button type="button" class="vw-live-card" data-action="match" data-id="' + esc(match.id) + '">' +
        '<img src="' + (index === 1 ? photos.atmosphere : image) + '" alt="' + esc(t().matchPhoto) + '" loading="lazy" decoding="async">' +
        '<span class="vw-live-meta"><span>' + esc(match.tournament || 'Football') + '</span><span class="vw-demo-pill">' + esc(status) + '</span></span>' +
        '<span class="vw-live-teams">' + esc(match.home || 'Home') + '<i>vs</i>' + esc(match.away || 'Away') + '</span>' +
        '<span class="vw-live-foot"><span>' + esc(time) + '</span><span>VIEW MATCH ↗</span></span>' +
      '</button>';
    }).join('');
    rail.innerHTML =
      '<header class="vw-section-head"><div><p class="kicker">' + esc(t().railEyebrow) + '</p><h2>' + esc(t().railTitle) + '</h2></div><p>' + esc(t().railCopy) + '</p></header>' +
      (cards ? '<div class="vw-live-grid">' + cards + '</div>' : '<div class="vw-chart-empty">' + esc(N.t('empty')) + '</div>');
    const tag = document.createElement('span');
    tag.className = 'vw-rail-source';
    tag.textContent = providerConnected() ? t().source : t().demo;
    rail.querySelector('.vw-section-head')?.append(tag);
  }

  function buildAnalytics(home) {
    const insight = home.querySelector('.section[data-world-role="insights"]');
    if (!insight || insight.querySelector('.vw-chart-panel')) return;
    const scores = (Array.isArray(N.matches) ? N.matches : [])
      .map(match => ({ label:String(match.hc || match.home || '—').slice(0,8), value:Number(match.intelligence) }))
      .filter(item => Number.isFinite(item.value) && item.value >= 0 && item.value <= 100)
      .slice(0,6);
    const bars = scores.map(item =>
      '<div class="vw-chart-col"><strong>' + esc(Math.round(item.value)) + '</strong><i style="--bar-height:' + Math.max(4,Math.min(100,item.value)) + '%"></i><small>' + esc(item.label) + '</small></div>'
    ).join('');
    const panel = document.createElement('section');
    panel.className = 'vw-chart-panel';
    panel.innerHTML =
      '<header class="vw-chart-head"><div><p class="kicker">' + esc(t().chartEyebrow) + '</p><h3>' + esc(t().chartTitle) + '</h3><p>' + esc(t().chartCopy) + '</p></div><span class="vw-chart-tag">' + esc(t().chartTag) + '</span></header>' +
      (scores.length ? '<div class="vw-chart-bars" role="img" aria-label="' + esc(t().chartTitle) + '">' + bars + '</div>' : '<div class="vw-chart-empty">' + esc(t().chartEmpty) + '</div>') +
      '<footer class="vw-chart-foot"><span>' + esc(t().chartFoot) + '</span><b>' + (providerConnected() ? esc(t().source) : esc(t().demo)) + '</b></footer>';
    insight.append(panel);
  }

  function decorateMatchCenter(app) {
    const screen = app.querySelector('[data-screen="matches"]');
    if (!screen) return;
    screen.classList.add('vw-match-center');
    const heading = screen.querySelector('.section-head');
    if (heading) {
      heading.querySelector('.kicker').textContent = t().matchEyebrow;
    }
    screen.querySelectorAll('.mini-match').forEach((card, index) => {
      if (card.querySelector('.vw-match-image')) return;
      const img = document.createElement('img');
      img.className = 'vw-match-image';
      img.src = index % 2 ? photos.atmosphere : photos.action;
      img.alt = t().matchPhoto;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.addEventListener('error', () => img.classList.add('is-unavailable'), { once:true });
      card.prepend(img);
    });
  }

  function decorateAI(app) {
    const screen = app.querySelector('[data-screen="ai"]');
    const card = screen?.querySelector('.card');
    if (!screen || !card || screen.querySelector('.vw-ai-heading')) return;
    const heading = document.createElement('div');
    heading.className = 'vw-ai-heading';
    heading.innerHTML = '<span class="vw-ai-orb" aria-hidden="true">V</span><div><p class="kicker">' + esc(t().aiEyebrow) + '</p><h3>' + esc(t().aiTitle) + '</h3><p>' + esc(t().aiCopy) + '</p></div>';
    card.prepend(heading);
  }

  function decorateProfile(app) {
    const screen = app.querySelector('[data-screen="profile"]');
    if (!screen) return;
    screen.classList.add('vw-profile');
    const profile = screen.querySelector('.profile-card');
    if (profile && !profile.querySelector('.vw-profile-chip')) {
      const chip = document.createElement('span');
      chip.className = 'vw-profile-chip';
      chip.textContent = t().profileEyebrow;
      profile.prepend(chip);
    }
  }

  function enhance() {
    const app = document.querySelector('.app');
    if (!app) return;
    document.body.classList.add('velqor-world-body');
    document.documentElement.classList.add('velqor-world');
    decorateBrand(app);
    const home = app.querySelector('[data-screen="home"]');
    if (home) {
      const sections = [...home.querySelectorAll(':scope > section.section')];
      if (sections[0]) sections[0].dataset.worldRole = 'featured-match';
      if (sections[1]) sections[1].dataset.worldRole = 'insights';
      decorateHero(home);
      decoratePulse(home);
      decorateJourney(home);
      buildShowcase(home);
      renderMatchRail(home);
      buildAnalytics(home);
    }
    decorateMatchCenter(app);
    decorateAI(app);
    decorateProfile(app);
  }

  enhance();
  const bodyObserver = new MutationObserver(() => enhance());
  bodyObserver.observe(document.body, { childList:true });
  const matchObserver = new MutationObserver(() => decorateMatchCenter(document.querySelector('.app') || document));
  const list = document.querySelector('#matchList');
  if (list) matchObserver.observe(list, { childList:true });
  document.addEventListener('velqor:matcheschange', () => {
    window.setTimeout(() => {
      const app = document.querySelector('.app');
      if (!app) return;
      const home = app.querySelector('[data-screen="home"]');
      if (home) {
        renderMatchRail(home);
        const chart = home.querySelector('.vw-chart-panel');
        if (chart) chart.remove();
        buildAnalytics(home);
        decoratePulse(home);
      }
      decorateMatchCenter(app);
    }, 0);
  });
  const refreshCopy = () => {
    const app = document.querySelector('.app');
    if (!app) return;
    const overline = app.querySelector('.vw-hero-overline span');
    if (overline) overline.textContent = t().overline;
    app.querySelectorAll('.vw-hero-features span').forEach((node,i) => {
      if (t().features[i]) node.innerHTML = '<b>' + ['◉','✦','⌁'][i] + '</b>' + esc(t().features[i]);
    });
    const home = app.querySelector('[data-screen="home"]');
    if (home) {
      buildShowcase(home);
      const rail = home.querySelector('.vw-live-rail');
      if (rail) renderMatchRail(home);
    }
    decorateAI(app);
  };
  const attrObserver = new MutationObserver(() => {
    refreshCopy();
  });
  attrObserver.observe(document.documentElement, { attributes:true, attributeFilter:['lang'] });
})();