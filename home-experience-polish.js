(() => {
  'use strict';
  const N = window.NOVIQ;
  if (!N || !Array.isArray(N.matches)) return;
  const matches = N.matches;
  const home = document.querySelector('[data-screen="home"]');
  const hero = home?.querySelector('.hero');
  if (!home || !hero || home.querySelector('.home-pulse')) return;
  const live = matches.find(m => m.status === 'LIVE');
  const next = matches.find(m => m.status === 'UPCOMING');
  const esc = N.util.escape;
  const matchCard = match => match ? `
    <article class="pulse-match">
      <div class="pulse-match-meta"><span>${esc(match.tournament || 'Football')}</span><span class="pulse-status ${match.status === 'LIVE' ? 'is-live' : ''}">${esc(match.status === 'LIVE' ? '● LIVE · DEMO' : match.time || 'UPCOMING')}</span></div>
      <div class="pulse-teams">
        <div><span class="pulse-crest">${esc(match.hc || match.home.slice(0,3).toUpperCase())}</span><b>${esc(match.home)}</b></div>
        <strong class="pulse-score">${esc(match.score || '—')}</strong>
        <div><span class="pulse-crest">${esc(match.ac || match.away.slice(0,3).toUpperCase())}</span><b>${esc(match.away)}</b></div>
      </div>
      <p class="pulse-note">${esc((match.signals?.[0]?.[1] || 'Curated demo match') + ' · Illustrative analysis only')}</p>
      <button type="button" class="pulse-open" data-pulse-nav="matches">Explore Match Center <span aria-hidden="true">↗</span></button>
    </article>` : '';
  const section = document.createElement('section');
  section.className = 'home-pulse';
  section.setAttribute('aria-label', 'Football pulse');
  section.innerHTML = `
    <div class="pulse-heading"><div><p class="kicker">YOUR FOOTBALL PULSE</p><h2>Football, in context.</h2><p class="pulse-sub">A focused snapshot of your demo football universe.</p></div><span class="pulse-orb" aria-hidden="true">V</span></div>
    <span class="pulse-demo-label">DEMO CONTENT · NOT LIVE DATA</span>
    <div class="pulse-grid">
      <div class="pulse-feature">${matchCard(live || next)}</div>
      <div class="pulse-side">
        <article class="pulse-mini"><span class="pulse-mini-icon">✦</span><div><small>AI CORE · DEMO</small><b>Look beyond the score</b><p>Compare scenario, evidence and uncertainty before forming a thesis.</p></div><button type="button" data-pulse-nav="ai">Open AI Core →</button></article>
        <article class="pulse-mini pulse-next"><small>NEXT IN YOUR DEMO FEED</small><b>${esc(next?.home || 'Featured match')} — ${esc(next?.away || '')}</b><p>${esc(next?.tournament || 'Curated demo fixture')} · ${esc(next?.time || 'Scheduled')}</p><button type="button" data-pulse-nav="matches">View fixtures →</button></article>
      </div>
    </div>
    <div class="pulse-foot"><span><i></i> Match and insight content is locally curated demo data.</span><button type="button" data-pulse-nav="matches">All matches ↗</button></div>`;
  hero.insertAdjacentElement('afterend', section);
  section.addEventListener('click', event => {
    const button = event.target.closest('[data-pulse-nav]');
    if (!button) return;
    document.querySelector(`[data-nav="${button.dataset.pulseNav}"]`)?.click();
  });
  const observer = new MutationObserver(() => { section.dataset.theme = document.documentElement.dataset.theme || 'dark'; });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
})();