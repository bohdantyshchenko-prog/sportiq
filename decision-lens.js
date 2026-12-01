(() => {
  'use strict';
  const N = window.NOVIQ;
  if (!N || !Array.isArray(N.matches)) return;

  const matchesScreen = document.querySelector('[data-screen="matches"]');
  const list = document.querySelector('#matchList');
  if (!matchesScreen || !list) return;

  const copy = {
    ru: { title:'Decision Lens', sub:'Сначала матчи, где есть что понять', demo:'ЛОКАЛЬНЫЕ ДЕМО-СИГНАЛЫ', search:'Поиск команды или турнира', sortIQ:'По Sports IQ', sortTime:'По времени', sortRisk:'По неопределённости', live:'LIVE', upcoming:'Скоро', replay:'Replay', all:'Все', empty:'По этому запросу матчей нет.', filters:'Фильтр по статусу', sortOptions:'Сортировка' },
    uk: { title:'Decision Lens', sub:'Спочатку матчі, в яких є що зрозуміти', demo:'ЛОКАЛЬНІ ДЕМО-СИГНАЛИ', search:'Пошук команди або турніру', sortIQ:'За Sports IQ', sortTime:'За часом', sortRisk:'За невизначеністю', live:'LIVE', upcoming:'Скоро', replay:'Replay', all:'Усі', empty:'За цим запитом матчів немає.', filters:'Фільтр за статусом', sortOptions:'Сортування' },
    en: { title:'Decision Lens', sub:'Start with matches worth understanding', demo:'LOCAL DEMO SIGNALS', search:'Search team or competition', sortIQ:'Sports IQ', sortTime:'Kickoff', sortRisk:'Uncertainty', live:'LIVE', upcoming:'Upcoming', replay:'Replay', all:'All', empty:'No matches found.', filters:'Filter by match status', sortOptions:'Sort matches' }
  };

  const escape = N.util?.escape || (value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  }[char])));
  const t = () => N.i18n
    ? N.i18n.namespace('decisionLens', copy.en, copy[N.state?.language] || copy[String(N.state?.language || '').split('-')[0]] || {})
    : (copy[N.state?.language] || copy[String(N.state?.language || '').split('-')[0]] || copy.en);
  let query = '';
  let sort = 'iq';
  let status = 'all';

  function mount() {
    let panel = matchesScreen.querySelector('.decision-lens');
    if (panel) return panel;

    panel = document.createElement('section');
    panel.className = 'decision-lens';
    panel.innerHTML = '<div class="dl-head"><div><p class="kicker">VELQOR · INTELLIGENCE</p><h3></h3><p class="dl-sub"></p></div><span class="dl-mark" aria-hidden="true">V</span></div>' +
      '<span class="dl-demo"></span><label class="dl-search"><span aria-hidden="true">⌕</span><input type="search" maxlength="80" /></label>' +
      '<div class="dl-controls"><div class="dl-status" role="group"></div><div class="dl-sort" role="group"></div></div>';

    list.insertAdjacentElement('beforebegin', panel);
    panel.addEventListener('input', event => {
      if (event.target.matches('input[type="search"]')) {
        query = event.target.value;
        apply();
      }
    });
    panel.addEventListener('click', event => {
      const statusButton = event.target.closest('[data-dl-status]');
      const sortButton = event.target.closest('[data-dl-sort]');
      if (statusButton) {
        status = statusButton.dataset.dlStatus;
        apply();
      }
      if (sortButton) {
        sort = sortButton.dataset.dlSort;
        apply();
      }
    });
    return panel;
  }

  function syncPanel(panel) {
    const labels = t();
    panel.querySelector('h3').textContent = labels.title;
    panel.querySelector('.dl-sub').textContent = labels.sub;
    panel.querySelector('.dl-demo').textContent = labels.demo;
    const input = panel.querySelector('input');
    input.placeholder = labels.search;
    input.setAttribute('aria-label', labels.search);
    const filters = panel.querySelector('.dl-status');
    const sorts = panel.querySelector('.dl-sort');
    filters.setAttribute('aria-label', labels.filters);
    sorts.setAttribute('aria-label', labels.sortOptions);
    filters.innerHTML = [['all', labels.all], ['LIVE', labels.live], ['UPCOMING', labels.upcoming], ['REPLAY', labels.replay]]
      .map(([value, label]) => '<button type="button" data-dl-status="' + value + '" class="' + (status === value ? 'active' : '') + '" aria-pressed="' + (status === value) + '">' + escape(label) + '</button>').join('');
    sorts.innerHTML = [['iq', labels.sortIQ], ['time', labels.sortTime], ['risk', labels.sortRisk]]
      .map(([value, label]) => '<button type="button" data-dl-sort="' + value + '" class="' + (sort === value ? 'active' : '') + '" aria-pressed="' + (sort === value) + '">' + escape(label) + '</button>').join('');
  }

  const riskCount = match => (Array.isArray(match.signals) ? match.signals : [])
    .filter(signal => /OPEN|MED|HIGH/i.test(String(signal?.[0] || ''))).length;
  const dateRank = value => ({ today:0, tomorrow:1, week:2, yesterday:3 }[value] ?? 4);
  const statusRank = value => ({ LIVE:0, UPCOMING:1, REPLAY:2 }[value] ?? 3);
  const clockValue = value => {
    const found = String(value || '').match(/^(\d{1,2}):(\d{2})$/);
    return found ? Number(found[1]) * 60 + Number(found[2]) : Number.MAX_SAFE_INTEGER;
  };

  function compareMatches(a, b) {
    if (sort === 'risk') return riskCount(b) - riskCount(a) || statusRank(a.status) - statusRank(b.status);
    if (sort === 'time') return dateRank(a.date) - dateRank(b.date) || statusRank(a.status) - statusRank(b.status) || clockValue(a.time) - clockValue(b.time);
    return Number(b.intelligence || 0) - Number(a.intelligence || 0);
  }

  function apply() {
    const panel = mount();
    syncPanel(panel);
    const input = panel.querySelector('input');
    if (input.value !== query) input.value = query;

    const cards = [...list.querySelectorAll('.mini-match')];
    const byId = new Map(N.matches.map(match => [match.id, match]));
    const normalizedQuery = query.trim().toLocaleLowerCase();
    const filtered = cards.filter(card => {
      const match = byId.get(card.dataset.id);
      if (!match) return true;
      const searchText = [match.home, match.away, match.tournament].join(' ').toLocaleLowerCase();
      return (!normalizedQuery || searchText.includes(normalizedQuery)) && (status === 'all' || match.status === status);
    });

    filtered.sort((left, right) => compareMatches(byId.get(left.dataset.id) || {}, byId.get(right.dataset.id) || {}));
    const visible = new Set(filtered);
    cards.forEach(card => { card.hidden = !visible.has(card); });

    const currentOrder = cards.filter(card => !card.hidden).map(card => card.dataset.id);
    const targetOrder = filtered.map(card => card.dataset.id);
    if (currentOrder.join('|') !== targetOrder.join('|')) {
      filtered.forEach(card => list.append(card));
    }

    let empty = list.querySelector('.dl-empty');
    if (filtered.length === 0) {
      if (!empty) {
        empty = document.createElement('div');
        empty.className = 'dl-empty';
        if (empty.textContent !== t().empty) empty.textContent = t().empty;
        list.append(empty);
      } else {
        empty.textContent = t().empty;
      }
    } else {
      empty?.remove();
    }
  }

  apply();

  const listObserver = new MutationObserver(() => apply());
  listObserver.observe(list, { childList:true });

  const localeObserver = new MutationObserver(() => apply());
  localeObserver.observe(document.documentElement, { attributes:true, attributeFilter:['lang'] });

  document.addEventListener('click', event => {
    if (event.target.closest('[data-nav="matches"]')) window.setTimeout(apply, 0);
  });
})();