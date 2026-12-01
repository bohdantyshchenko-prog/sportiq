(() => {
  'use strict';
  const N = window.NOVIQ;
  if (!N || !N.state || !N.matches) return;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const esc = N.util?.escape || (value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])));
  const photos = {
    stadium: 'https://images.unsplash.com/photo-1678281967101-d350b502d17b?auto=format&fit=crop&fm=jpg&q=82&w=2400',
    action: 'https://images.unsplash.com/photo-1748112444120-a0768b1dc582?auto=format&fit=crop&fm=jpg&q=82&w=1800',
    coach: 'https://images.unsplash.com/photo-1795546268049-85b59e1f1a4e?auto=format&fit=crop&fm=jpg&q=82&w=1600',
    pitch: 'https://images.unsplash.com/photo-1674760726595-d12f5e45482a?auto=format&fit=crop&fm=jpg&q=82&w=1600'
  };
  const copy = {
    ru: {
      overline:'FOOTBALL INTELLIGENCE · PERSONAL TO YOU',
      title:'Больше, чем <em>спорт.</em>',
      body:'Матчи, тактика и персональная спортивная аналитика — в одном пространстве. Смотри глубже, проверяй аргументы, развивай Sports IQ.',
      cta:'Продолжить мой путь', chips:['Живой матч-центр','AI-анализ','Тактические данные'],
      showcase:'ОТКРОЙ ВОЗМОЖНОСТИ', showcaseSub:'Инструменты, которые раскрывают игру с другой стороны.',
      tiles:[
        ['TACTICAL INTELLIGENCE','Тактическая картина','Разбирай схемы, прессинг, пространство и ключевые дуэли.','Открыть AI Core','ai','✳',photos.coach],
        ['PLAYER & TEAM DATA','Форма и детали','Смотри на контекст, составы и доступные подтверждённые показатели.','Перейти к матчам','matches','◈',photos.action],
        ['REGIONAL DISCOVERY','Спорт рядом','Находи матчи и спортивные события в своём регионе, когда источник данных доступен.','Изучить','profile','⌖',photos.pitch]
      ],
      live:'ТВОЙ MATCH CENTER', liveSub:'Матчи, которые стоит держать в фокусе.',
      dataLive:'SPORTS DATA', demo:'CURATED DEMO · НЕ LIVE',
      chart:'Твоя динамика Sports IQ', chartSub:'Прирост за последние завершённые Replay. Без выдуманных значений.',
      chartEmpty:'Пока нет завершённых Replay. Пройди первый цикл — и здесь появится твоя динамика.',
      xp:'Sports IQ points', decisions:'Решения', replays:'Replay',
      dataNote:'Данные поставщика', demoNote:'Встроенная демонстрационная подборка',
      matchOpen:'Открыть матч', noMatch:'Матчи появятся, когда будут доступны данные.'
    },
    uk: {
      overline:'FOOTBALL INTELLIGENCE · PERSONAL TO YOU',
      title:'Більше, ніж <em>спорт.</em>',
      body:'Матчі, тактика й персональна спортивна аналітика — в одному просторі. Дивись глибше, перевіряй аргументи, розвивай Sports IQ.',
      cta:'Продовжити мій шлях', chips:['Живий Match Center','AI-аналіз','Тактичні дані'],
      showcase:'ВІДКРИЙ МОЖЛИВОСТІ', showcaseSub:'Інструменти, що допомагають побачити гру інакше.',
      tiles:[
        ['TACTICAL INTELLIGENCE','Тактична картина','Розбирай схеми, пресинг, простір і ключові дуелі.','Відкрити AI Core','ai','✳',photos.coach],
        ['PLAYER & TEAM DATA','Форма й деталі','Дивись на контекст, склади та доступні підтверджені показники.','До матчів','matches','◈',photos.action],
        ['REGIONAL DISCOVERY','Спорт поруч','Знаходь матчі й спортивні події у своєму регіоні, коли джерело даних доступне.','Дослідити','profile','⌖',photos.pitch]
      ],
      live:'ТВІЙ MATCH CENTER', liveSub:'Матчі, які варто тримати у фокусі.',
      dataLive:'SPORTS DATA', demo:'CURATED DEMO · НЕ LIVE',
      chart:'Твоя динаміка Sports IQ', chartSub:'Приріст за останні завершені Replay. Без вигаданих значень.',
      chartEmpty:'Поки немає завершених Replay. Пройди перший цикл — і тут з’явиться твоя динаміка.',
      xp:'Sports IQ points', decisions:'Рішення', replays:'Replay',
      dataNote:'Дані постачальника', demoNote:'Вбудована демонстраційна добірка',
      matchOpen:'Відкрити матч', noMatch:'Матчі з’являться, коли будуть доступні дані.'
    },
    en: {
      overline:'FOOTBALL INTELLIGENCE · PERSONAL TO YOU',
      title:'More than <em>sport.</em>',
      body:'Matches, tactics and personal sports intelligence in one space. Look deeper, challenge the evidence and build your Sports IQ.',
      cta:'Continue my journey', chips:['Match Center','AI analysis','Tactical data'],
      showcase:'EXPLORE THE PLATFORM', showcaseSub:'Tools that help you see the game from another angle.',
      tiles:[
        ['TACTICAL INTELLIGENCE','Tactical picture','Explore formations, pressing, space and decisive matchups.','Open AI Core','ai','✳',photos.coach],
        ['PLAYER & TEAM DATA','Form & detail','Review context, lineups and available verified metrics.','Explore matches','matches','◈',photos.action],
        ['REGIONAL DISCOVERY','Sport near you','Discover matches and sporting events nearby when a data source is available.','Explore','profile','⌖',photos.pitch]
      ],
      live:'YOUR MATCH CENTER', liveSub:'The fixtures worth keeping in focus.',
      dataLive:'SPORTS DATA', demo:'CURATED DEMO · NOT LIVE',
      chart:'Your Sports IQ trajectory', chartSub:'Points earned from completed Replays. No fabricated metrics.',
      chartEmpty:'No completed Replays yet. Complete your first loop and your progress will appear here.',
      xp:'Sports IQ points', decisions:'Decisions', replays:'Replays',
      dataNote:'Provider data', demoNote:'Built-in demonstration fixtures',
      matchOpen:'Open match', noMatch:'Fixtures will appear when data is available.'
    }
  };
  const language = () => {
    const raw = String(N.state.language || document.documentElement.lang || 'en').toLowerCase().split('-')[0];
    return copy[raw] ? raw : 'en';
  };
  let current = copy[language()];
  document.body.classList.add('velqor-world-body');

  function addImage(host, src, className, alt, eager = false) {
    if (!host || $(className.startsWith('.') ? className : '.' + className, host)) return;
    const img = document.createElement('img');
    img.className = className.replace(/^\./, '');
    img.src = src;
    img.alt = alt;
    img.loading = eager ? 'eager' : 'lazy';
    img.decoding = 'async';
    if (eager) img.fetchPriority = 'high';
    img.addEventListener('error', () => img.classList.add('is-unavailable'), { once: true });
    host.prepend(img);
  }

  function enhanceBrand() {
    const brand = $('.brand');
    if (!brand || brand.dataset.worldBrand === '1') return;
    brand.dataset.worldBrand = '1';
    brand.innerHTML = '<span class="vw-brand-mark" aria-hidden="true">V</span><span class="vw-brand-name">VELQOR</span><small>SPORTS INTELLIGENCE</small>';
  }

  function enhanceHero() {
    const home = $('[data-screen="home"]');
    const hero = $('.hero', home);
    if (!home || !hero) return;
    addImage(hero, photos.stadium, 'vw-hero-photo', 'Football stadium filled with supporters under night floodlights', true);
    let overline = $('.vw-hero-overline', hero);
    if (!overline) {
      overline = document.createElement('div');
      overline.className = 'vw-hero-overline';
      const kicker = $('.kicker', hero);
      if (kicker) {
        kicker.insertAdjacentElement('afterend', overline);
        kicker.remove();
      } else {
        hero.prepend(overline);
      }
    }
    overline.innerHTML = '<i aria-hidden="true"></i>' + current.overline;
    const heading = $('.hero-grid h1', hero);
    const paragraph = $('.hero-grid p', hero);
    if (heading) heading.innerHTML = current.title;
    if (paragraph) paragraph.textContent = current.body;
    const cta = $('[data-action="continue"]', hero);
    if (cta) cta.textContent = current.cta;
    let chips = $('.vw-hero-features', hero);
    if (!chips) {
      chips = document.createElement('div');
      chips.className = 'vw-hero-features';
      hero.insertBefore(chips, cta || null);
    }
    chips.innerHTML = current.chips.map((label, i) => '<span><b>' + ['✦','◉','⌖'][i] + '</b>' + esc(label) + '</span>').join('');
    const iqLabel = $('.iq small', hero);
    if (iqLabel) iqLabel.textContent = 'SPORTS IQ';
    const sections = $$('.section', home);
    if (sections[0]) sections[0].dataset.worldRole = 'featured-match';
    if (sections[1]) sections[1].dataset.worldRole = 'insights';
  }

  function enhancePulse() {
    const home = $('[data-screen="home"]');
    const pulse = $('.home-pulse', home);
    const match = $('.pulse-match', pulse);
    if (match) addImage(match, photos.action, 'vw-pulse-photo', 'Football players competing for the ball', false);
    if (pulse) {
      const label = $('.pulse-demo-label', pulse);
      if (label) {
        const provider = ['sportmonks','football-data'].includes(String(N.matchesSource || ''));
        label.textContent = provider ? current.dataLive : current.demo;
      }
    }
  }

  function buildShowcase() {
    const home = $('[data-screen="home"]');
    if (!home || $('.vw-showcase', home)) return;
    const section = document.createElement('section');
    section.className = 'vw-showcase';
    section.innerHTML =
      '<div class="vw-section-head"><div><p class="kicker">' + current.showcase + '</p><h2>VELQOR Intelligence</h2><p>' + current.showcaseSub + '</p></div><span class="vw-chart-tag">SPORT, UNDERSTOOD.</span></div>' +
      '<div class="vw-showcase-grid">' + current.tiles.map(tile =>
        '<article class="vw-feature-tile"><img src="' + tile[6] + '" alt="" loading="lazy" decoding="async" /><span class="vw-tile-icon" aria-hidden="true">' + tile[5] + '</span><small class="vw-feature-kicker">' + tile[0] + '</small><h3>' + tile[1] + '</h3><p>' + tile[2] + '</p><button type="button" data-world-nav="' + tile[4] + '">' + tile[3] + ' <span aria-hidden="true">↗</span></button></article>'
      ).join('') + '</div>';
    const insight = $('[data-world-role="insights"]', home);
    (insight || home).insertAdjacentElement('afterend', section);
    section.addEventListener('click', event => {
      const button = event.target.closest('[data-world-nav]');
      if (!button) return;
      const destination = button.dataset.worldNav;
      $('[data-nav="' + destination + '"]')?.click();
    });
  }

  function buildMatchRail() {
    const home = $('[data-screen="home"]');
    if (!home || $('.vw-live-rail', home)) return;
    const matches = Array.isArray(N.matches) ? N.matches : [];
    const provider = ['sportmonks','football-data'].includes(String(N.matchesSource || ''));
    const section = document.createElement('section');
    section.className = 'vw-live-rail';
    const list = matches.slice(0, 3);
    section.innerHTML =
      '<div class="vw-section-head"><div><p class="kicker">' + current.live + '</p><h2>Match Center</h2><p>' + current.liveSub + '</p></div><span class="vw-chart-tag">' + (provider ? current.dataLive : current.demo) + '</span></div>' +
      (list.length ? '<div class="vw-live-grid">' + list.map((match, index) => {
        const isProvider = provider && match.provider;
        const status = isProvider ? String(match.status || 'SCHEDULED') : 'DEMO';
        const statusLabel = isProvider && status === 'LIVE' ? '● LIVE' : status;
        const photo = index === 1 ? photos.stadium : photos.action;
        return '<button type="button" class="vw-live-card" data-world-match="' + esc(match.id) + '"><img src="' + photo + '" alt="" loading="lazy" decoding="async" /><span class="vw-live-meta"><span>' + esc(match.tournament || 'Football') + '</span><b class="vw-demo-pill">' + esc(statusLabel) + '</b></span><span class="vw-live-teams">' + esc(match.home || 'Home') + '<i>vs</i>' + esc(match.away || 'Away') + '</span><span class="vw-live-foot"><span>' + esc(isProvider ? (match.time || '') : 'Illustrative fixture') + '</span><b>↗</b></span></button>';
      }).join('') + '</div>' : '<div class="vw-chart-empty">' + current.noMatch + '</div>');
    const showcase = $('.vw-showcase', home);
    (showcase || home).insertAdjacentElement('afterend', section);
    section.addEventListener('click', event => {
      const card = event.target.closest('[data-world-match]');
      if (!card) return;
      const id = card.dataset.worldMatch;
      const target = $('[data-action="match"][data-id="' + CSS.escape(id) + '"]');
      if (target) target.click();
      else $('[data-nav="matches"]')?.click();
    });
  }

  function buildChart() {
    const home = $('[data-screen="home"]');
    if (!home || $('.vw-chart-panel', home)) return;
    const section = document.createElement('section');
    section.className = 'vw-chart-panel';
    section.innerHTML =
      '<div class="vw-chart-head"><div><p class="kicker">PERSONAL PROGRESS</p><h3>' + current.chart + '</h3><p>' + current.chartSub + '</p></div><span class="vw-chart-tag">YOUR DATA</span></div><div class="vw-chart-body"></div>';
    const rail = $('.vw-live-rail', home);
    (rail || home).insertAdjacentElement('afterend', section);
    renderChart();
  }

  function renderChart() {
    const section = $('.vw-chart-panel');
    if (!section) return;
    const replays = Array.isArray(N.state.replays) ? N.state.replays.slice(-7) : [];
    const body = $('.vw-chart-body', section);
    const completedPoints = replays.map(item => ({
      delta: Number(item.delta),
      date: item.completedAt ? new Date(item.completedAt) : null
    })).filter(item => Number.isFinite(item.delta) && item.delta >= 0);
    const total = completedPoints.reduce((sum, item) => sum + item.delta, 0);
    const decisions = Array.isArray(N.state.theses) ? N.state.theses.length : 0;
    const max = Math.max(1, ...completedPoints.map(item => item.delta));
    const bars = completedPoints.length
      ? '<div class="vw-chart-bars">' + completedPoints.map((item, i) => {
          const height = Math.max(7, Math.round(item.delta / max * 100));
          const label = item.date && !Number.isNaN(item.date.valueOf())
            ? item.date.toLocaleDateString(language(), { month:'short', day:'numeric' })
            : '#' + (i + 1);
          return '<div class="vw-chart-col"><strong>+' + item.delta + '</strong><i style="--bar-height:' + height + '%"></i><small>' + esc(label) + '</small></div>';
        }).join('') + '</div><div class="vw-chart-foot"><span>' + current.xp + '</span><b>+' + total + '</b></div>'
      : '<div class="vw-chart-empty">' + current.chartEmpty + '</div>';
    body.innerHTML = bars +
      '<div class="vw-world-stats"><div><small>SPORTS IQ</small><strong>' + esc(N.util.format(Number(N.state.sportsIQ) || 0)) + '</strong></div><div><small>' + esc(current.decisions) + '</small><strong>' + decisions + '</strong></div><div><small>' + esc(current.replays) + '</small><strong>' + completedPoints.length + '</strong></div></div>';
  }

  function enhanceMatchList() {
    const list = $('#matchList');
    if (!list) return;
    $$('.mini-match', list).forEach((card, index) => {
      if ($('.vw-match-image', card)) return;
      const img = document.createElement('img');
      img.className = 'vw-match-image';
      img.src = index % 2 ? photos.stadium : photos.action;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.addEventListener('error', () => img.classList.add('is-unavailable'), { once: true });
      card.prepend(img);
    });
  }

  function update() {
    current = copy[language()];
    enhanceBrand();
    enhanceHero();
    enhancePulse();
    renderChart();
    enhanceMatchList();
    const home = $('[data-screen="home"]');
    if (home) {
      const heading = $('.vw-showcase .vw-section-head', home);
      if (heading) {
        const kicker = $('.kicker', heading);
        const title = $('h2', heading);
        const sub = $('p:last-child', heading);
        if (kicker) kicker.textContent = current.showcase;
        if (sub) sub.textContent = current.showcaseSub;
      }
      const rail = $('.vw-live-rail', home);
      if (rail) {
        const tag = $('.vw-chart-tag', rail);
        if (tag) tag.textContent = ['sportmonks','football-data'].includes(String(N.matchesSource || '')) ? current.dataLive : current.demo;
      }
    }
    renderChart();
  }

  enhanceBrand();
  enhanceHero();
  buildShowcase();
  buildMatchRail();
  buildChart();
  enhancePulse();
  enhanceMatchList();
  renderChart();

  const observer = new MutationObserver(() => {
    if (document.documentElement.lang !== observer.lastLang) {
      observer.lastLang = document.documentElement.lang;
      update();
    }
    enhanceMatchList();
  });
  observer.lastLang = document.documentElement.lang;
  observer.observe(document.documentElement, { attributes:true, attributeFilter:['lang','data-theme'] });
  const list = $('#matchList');
  if (list) new MutationObserver(enhanceMatchList).observe(list, { childList:true });
  document.addEventListener('click', event => {
    if (event.target.closest('[data-nav="home"]')) window.setTimeout(update, 80);
    if (event.target.closest('[data-action="complete-replay"]')) window.setTimeout(renderChart, 350);
    if (event.target.closest('[data-action="confirm-import"]') || event.target.closest('[data-action="confirm-reset"]')) window.setTimeout(update, 350);
  });
  document.addEventListener('velqor:matcheschange', () => window.setTimeout(() => {
    const rail = $('.vw-live-rail');
    if (rail) rail.remove();
    buildMatchRail();
    update();
  }, 50));
})();