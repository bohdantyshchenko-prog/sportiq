(() => {
  'use strict';

  const N = window.NOVIQ;
  if (!N || !Array.isArray(N.matches)) return;

  const home = document.querySelector('[data-screen="home"]');
  const hero = home?.querySelector('.hero');
  if (!home || !hero) return;

  const copy = {
    ru: {
      kicker: 'ТВОЙ ФУТБОЛЬНЫЙ КОНТЕКСТ',
      title: 'Матчи в твоём контексте',
      subtitle: 'Главное — любимая команда, важные матчи и аргументы, которые стоит проверить.',
      demo: 'ДЕМО-КОНТЕНТ · НЕ LIVE-ДАННЫЕ',
      following: 'ТВОЯ КОМАНДА',
      fixtures: 'матчей в демо-подборке',
      noFixtures: 'В локальной демо-подборке пока нет матчей этой команды.',
      choose: 'Добавь любимую команду, чтобы персонализировать главную.',
      edit: 'Изменить предпочтения',
      chooseAction: 'Выбрать команду',
      featured: 'В ФОКУСЕ',
      next: 'СЛЕДУЮЩИЙ МАТЧ В ЛЕНТЕ',
      noNext: 'Других матчей в текущей демо-подборке нет.',
      aiLabel: 'AI CORE · ДЕМО',
      aiTitle: 'Смотри глубже счёта',
      aiCopy: 'Сопоставляй сценарий, доказательства и неопределённость до вывода.',
      openAI: 'Открыть AI Core →',
      explore: 'Открыть Match Center',
      viewFixtures: 'Все матчи →',
      foot: 'Расписание и инсайты — локально подготовленные демонстрационные данные.',
      providerFoot: 'Матчи и события получены из подключённого спортивного источника.',
      providerDemo: 'ВСТРОЕННЫЕ ДЕМО-ДАННЫЕ',
      providerLive: 'ДАННЫЕ СПОРТИВНОГО ПРОВАЙДЕРА',
      live: '● LIVE · DEMO',
      upcoming: 'СКОРО · DEMO',
      replay: 'REPLAY · DEMO',
      football: 'Футбол',
      scheduled: 'В расписании'
    },
    uk: {
      kicker: 'ТВІЙ ФУТБОЛЬНИЙ КОНТЕКСТ',
      title: 'Матчі у твоєму контексті',
      subtitle: 'Головне — улюблена команда, важливі матчі та аргументи, які варто перевірити.',
      demo: 'ДЕМОКОНТЕНТ · НЕ LIVE-ДАНІ',
      following: 'ТВОЯ КОМАНДА',
      fixtures: 'матчів у демопідбірці',
      noFixtures: 'У локальній демопідбірці поки немає матчів цієї команди.',
      choose: 'Додай улюблену команду, щоб персоналізувати головну.',
      edit: 'Змінити вподобання',
      chooseAction: 'Обрати команду',
      featured: 'У ФОКУСІ',
      next: 'НАСТУПНИЙ МАТЧ У СТРІЧЦІ',
      noNext: 'Інших матчів у поточній демопідбірці немає.',
      aiLabel: 'AI CORE · ДЕМО',
      aiTitle: 'Дивись глибше за рахунок',
      aiCopy: 'Зіставляй сценарій, докази й невизначеність перед висновком.',
      openAI: 'Відкрити AI Core →',
      explore: 'Відкрити Match Center',
      viewFixtures: 'Усі матчі →',
      foot: 'Розклад та інсайти — локально підготовлені демонстраційні дані.',
      providerFoot: 'Матчі та події отримано з підключеного спортивного джерела.',
      providerDemo: 'ВБУДОВАНІ ДЕМО-ДАНІ',
      providerLive: 'ДАНІ СПОРТИВНОГО ПРОВАЙДЕРА',
      live: '● LIVE · DEMO',
      upcoming: 'СКОРО · DEMO',
      replay: 'REPLAY · DEMO',
      football: 'Футбол',
      scheduled: 'У розкладі'
    },
    en: {
      kicker: 'YOUR FOOTBALL CONTEXT',
      title: 'Matches in your context',
      subtitle: 'Your club, relevant fixtures and the arguments worth checking come first.',
      demo: 'DEMO CONTENT · NOT LIVE DATA',
      following: 'YOUR CLUB',
      fixtures: 'fixtures in the demo feed',
      noFixtures: 'There are no fixtures for this club in the local demo feed yet.',
      choose: 'Add a favorite team to personalize your home screen.',
      edit: 'Edit preferences',
      chooseAction: 'Choose a team',
      featured: 'IN FOCUS',
      next: 'NEXT MATCH IN YOUR FEED',
      noNext: 'There are no other fixtures in the current demo feed.',
      aiLabel: 'AI CORE · DEMO',
      aiTitle: 'Look beyond the score',
      aiCopy: 'Compare scenarios, evidence and uncertainty before forming a thesis.',
      openAI: 'Open AI Core →',
      explore: 'Explore Match Center',
      viewFixtures: 'All matches →',
      foot: 'Fixtures and insights are locally curated demonstration data.',
      providerFoot: 'Matches and events are supplied by the connected sports data provider.',
      providerDemo: 'BUNDLED DEMO DATA',
      providerLive: 'SPORTS PROVIDER DATA',
      live: '● LIVE · DEMO',
      upcoming: 'UPCOMING · DEMO',
      replay: 'REPLAY · DEMO',
      football: 'Football',
      scheduled: 'Scheduled'
    }
  };

  const escape = N.util?.escape || (value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char])));

  const getCopy = () => N.i18n
    ? N.i18n.namespace('home', copy.en, copy[N.state?.language] || copy[String(N.state?.language || '').split('-')[0]] || {})
    : (copy[N.state?.language] || copy[String(N.state?.language || '').split('-')[0]] || copy.en);
  const includesTeam = (match, team) => {
    if (!team) return false;
    const needle = team.trim().toLocaleLowerCase();
    return [match.home, match.away].some(name => String(name || '').toLocaleLowerCase().includes(needle));
  };

  function render() {
    const t = getCopy();
    const matches = N.matches;
    const providerConnected = ['sportmonks', 'football-data'].includes(String(N.matchesSource || ''));
    const favoriteTeam = String(N.state?.account?.favoriteTeam || '').trim();
    const followed = favoriteTeam ? matches.filter(match => includesTeam(match, favoriteTeam)) : [];
    const byPriority = list => list.find(match => match.status === 'LIVE')
      || list.find(match => match.status === 'UPCOMING')
      || list[0]
      || null;
    const featured = byPriority(followed) || byPriority(matches);
    const next = followed.find(match => match.id !== featured?.id && match.status === 'UPCOMING')
      || matches.find(match => match.id !== featured?.id && match.status === 'UPCOMING')
      || null;

    const matchCard = match => {
      if (!match) return '<div class="pulse-empty">' + escape(t.noNext) + '</div>';
      const status = match.status === 'LIVE' ? (providerConnected ? '● LIVE' : t.live) : match.status === 'REPLAY' ? t.replay : (match.time || t.upcoming);
      const homeName = String(match.home || '');
      const awayName = String(match.away || '');
      return '<article class="pulse-match">' +
        '<div class="pulse-match-meta"><span>' + escape(match.tournament || t.football) + '</span><span class="pulse-status ' + (match.status === 'LIVE' ? 'is-live' : '') + '">' + escape(status) + '</span></div>' +
        '<div class="pulse-teams">' +
          '<div><span class="pulse-crest">' + escape(match.hc || homeName.slice(0, 3).toUpperCase()) + '</span><b>' + escape(homeName) + '</b></div>' +
          '<strong class="pulse-score">' + escape(match.score || '—') + '</strong>' +
          '<div><span class="pulse-crest">' + escape(match.ac || awayName.slice(0, 3).toUpperCase()) + '</span><b>' + escape(awayName) + '</b></div>' +
        '</div>' +
        '<p class="pulse-note">' + escape((match.signals?.[0]?.[1] || 'Curated demo match') + ' · Illustrative analysis only') + '</p>' +
        '<button type="button" class="pulse-open" data-pulse-nav="matches">' + escape(t.explore) + ' <span aria-hidden="true">↗</span></button>' +
      '</article>';
    };

    const section = document.createElement('section');
    section.className = 'home-pulse';
    section.dataset.theme = document.documentElement.dataset.theme || 'dark';
    section.setAttribute('aria-label', t.title);
    section.innerHTML =
      '<div class="pulse-heading"><div><p class="kicker">' + escape(t.kicker) + '</p><h2>' + escape(t.title) + '</h2><p class="pulse-sub">' + escape(t.subtitle) + '</p></div><span class="pulse-orb" aria-hidden="true">V</span></div>' +
      '<span class="pulse-demo-label">' + escape(providerConnected ? t.providerLive : t.providerDemo) + '</span>' +
      '<div class="pulse-following">' +
        '<div class="pulse-following-copy"><small>' + escape(t.following) + '</small><strong>' + escape(favoriteTeam || t.chooseAction) + '</strong><span>' +
          (favoriteTeam ? escape(followed.length + ' ' + t.fixtures) : escape(t.choose)) +
        '</span></div>' +
        '<button type="button" data-pulse-nav="profile" data-pulse-edit-profile>' + escape(favoriteTeam ? t.edit : t.chooseAction) + ' <span aria-hidden="true">↗</span></button>' +
      '</div>' +
      (favoriteTeam && !followed.length ? '<p class="pulse-no-fixtures">' + escape(t.noFixtures) + '</p>' : '') +
      '<div class="pulse-grid">' +
        '<div class="pulse-feature"><div class="pulse-section-label">' + escape(t.featured) + '</div>' + matchCard(featured) + '</div>' +
        '<div class="pulse-side">' +
          '<article class="pulse-mini"><span class="pulse-mini-icon" aria-hidden="true">✦</span><div><small>' + escape(t.aiLabel) + '</small><b>' + escape(t.aiTitle) + '</b><p>' + escape(t.aiCopy) + '</p></div><button type="button" data-pulse-nav="ai">' + escape(t.openAI) + '</button></article>' +
          '<article class="pulse-mini pulse-next"><small>' + escape(t.next) + '</small>' +
            (next ? '<b>' + escape(next.home) + ' — ' + escape(next.away) + '</b><p>' + escape(next.tournament || t.football) + ' · ' + escape(next.time || t.scheduled) + '</p>' : '<p>' + escape(t.noNext) + '</p>') +
            '<button type="button" data-pulse-nav="matches">' + escape(t.viewFixtures) + '</button></article>' +
        '</div>' +
      '</div>' +
      '<div class="pulse-foot"><span><i aria-hidden="true"></i>' + escape(providerConnected ? t.providerFoot : t.foot) + '</span><button type="button" data-pulse-nav="matches">' + escape(t.viewFixtures) + '</button></div>';

    home.querySelector('.home-pulse')?.remove();
    hero.insertAdjacentElement('afterend', section);

    section.addEventListener('click', event => {
      const button = event.target.closest('[data-pulse-nav]');
      if (!button) return;
      const destination = button.dataset.pulseNav;
      document.querySelector('[data-nav="' + destination + '"]')?.click();
      if (destination === 'profile' && button.hasAttribute('data-pulse-edit-profile')) {
        window.setTimeout(() => document.querySelector('[data-prelaunch-edit]')?.click(), 80);
      }
    });
  }

  render();

  document.addEventListener('velqor:matcheschange', () => window.setTimeout(render, 0));
  document.addEventListener('click', event => {
    if (event.target.closest('[data-nav="home"]')) window.setTimeout(render, 0);
  });

  const observer = new MutationObserver(() => {
    const currentLanguage = document.documentElement.lang || 'ru';
    const currentTheme = document.documentElement.dataset.theme || 'dark';
    const section = home.querySelector('.home-pulse');
    if (section && (section.dataset.language !== currentLanguage || section.dataset.theme !== currentTheme)) render();
    const updated = home.querySelector('.home-pulse');
    if (updated) updated.dataset.language = currentLanguage;
  });
  const section = home.querySelector('.home-pulse');
  if (section) section.dataset.language = document.documentElement.lang || 'ru';
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'lang'] });
})();