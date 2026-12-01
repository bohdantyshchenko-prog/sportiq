(() => {
  'use strict';
  const N = window.NOVIQ;
  if (!N) return;
  const escape = N.util && N.util.escape ? N.util.escape : value => String(value == null ? '' : value);
  const t = key => N.i18n ? N.i18n.t(key) : key;
  const phaseLabels = { pre: 'timeline.pre', live: 'timeline.live', post: 'timeline.post' };
  const phases = ['pre', 'live', 'post'];
  const observationLimit = 250;
  if (!Array.isArray(N.state.timelineObservations)) N.state.timelineObservations = [];

  function verifiedEvents(match) {
    const payloadMetadata = match && match.payload && match.payload._velqor;
    const events = match && match.timeline && Array.isArray(match.timeline.events) ? match.timeline.events
      : payloadMetadata && payloadMetadata.timeline && Array.isArray(payloadMetadata.timeline.events) ? payloadMetadata.timeline.events : [];
    return events.filter(event => {
      const provenance = event && event.provenance || {};
      return provenance.mode === 'provider' && provenance.verified === true &&
        provenance.licenseReviewStatus === 'approved' &&
        Boolean(provenance.providerKey) && Boolean(provenance.providerRecordId) &&
        Boolean(provenance.source) && Boolean(provenance.retrievedAt);
    });
  }
  function phaseOf(event) {
    return phases.includes(event.phase) ? event.phase : 'live';
  }
  function renderEngine(match, result) {
    const signal = result.signal || {};
    const signalLabel = signal.direction === 'home' ? t('intelligence.homeSignal')
      : signal.direction === 'away' ? t('intelligence.awaySignal')
      : signal.direction === 'balanced' ? t('intelligence.balanced')
      : t('intelligence.insufficient');
    const statusLabel = status => ({
      VERIFIED: t('intelligence.verified'),
      HYPOTHESIS: t('intelligence.hypothesis'),
      STALE: t('intelligence.stale'),
      CONFLICTED: t('intelligence.conflicted'),
      MISSING: t('intelligence.missing')
    }[status] || status);
    const factorCards = (result.factors || []).map(factor => {
      const name = t('intelligence.factor.' + factor.id);
      const note = factor.explanation || t('intelligence.note.' + factor.id);
      const source = factor.source ? '<small class="v67-source">' + escape(factor.source) +
        (factor.evidence?.[0]?.providerRecordId ? ' · ' + escape(factor.evidence[0].providerRecordId) : '') +
        (factor.retrievedAt ? ' · ' + escape(N.i18n ? N.i18n.formatDate(factor.retrievedAt, { dateStyle: 'medium', timeStyle: 'short' }) : factor.retrievedAt) : '') + '</small>' : '';
      return '<article class="v67-factor"><div class="v67-factor-head"><b>' + escape(name) +
        '</b><span class="v67-status v67-' + factor.status.toLowerCase() + '">' + escape(statusLabel(factor.status)) +
        '</span></div><div class="v67-factor-meta"><span>' + escape(t('intelligence.weight')) + ': ' + factor.weight + '%</span><span>' +
        escape(t('intelligence.evidenceQuality')) + ': ' + (factor.status === 'VERIFIED' ? Math.round(factor.evidenceQuality * 100) + '%' : '—') + '</span><span>' +
        (factor.score === null ? '—' : factor.score) + '</span></div><p>' + escape(note) +
        '</p>' + (factor.hypothesis ? '<small>' + escape(factor.hypothesis.home || '—') + ' · ' + escape(factor.hypothesis.away || '—') + '</small>' : '') +
        source + '</article>';
    }).join('');
    const scenarios = (result.scenarios || []).map((scenario, index) => {
      const key = index === 0 ? 'base' : index === 1 ? 'alternative' : 'upset';
      return '<article class="v67-scenario"><div class="v67-factor-head"><b>' +
        escape(t('intelligence.scenario.' + key)) + '</b><span class="v67-status">' +
        escape(t('intelligence.scenario.conditional')) + '</span></div><p>' + escape(scenario.condition) +
        '</p><small>' + escape(t('intelligence.scenario.trigger')) + '</small><ul>' +
        scenario.triggers.map(item => '<li>' + escape(item) + '</li>').join('') +
        '</ul><small>' + escape(t('intelligence.scenario.invalidation')) + '</small><ul>' +
        scenario.invalidationConditions.map(item => '<li>' + escape(item) + '</li>').join('') +
        '</ul></article>';
    }).join('');
    const reasons = (result.confidenceReasons || []).map(reason => '<li>' + escape(reason) + '</li>').join('');
    const confidenceLabel = result.confidence === 'HIGH' ? t('intelligence.high')
      : result.confidence === 'MEDIUM' ? t('intelligence.medium') : t('intelligence.low');
    return '<section class="v67-section" data-v67-engine><div class="v67-heading"><div><p class="v67-kicker">' +
      escape(t('intelligence.engine')) + '</p><h3>' + escape(t('intelligence.title')) + '</h3></div><span class="v67-engine-chip">' +
      escape(signal.available ? t('intelligence.signalReady') : t('intelligence.signalPending')) + '</span></div>' +
      '<div class="v67-signal"><span>' + escape(t('intelligence.signal')) + '</span><strong>' + escape(signalLabel) +
      '</strong><p>' + escape(t('intelligence.noProbability')) + '</p></div>' +
      '<div class="v67-metrics"><div><small>' + escape(t('intelligence.coverage')) +
      '</small><strong>' + result.coverage + '%</strong></div><div><small>' + escape(t('intelligence.confidence')) +
      '</small><strong>' + escape(confidenceLabel) + '</strong></div><div><small>' +
      escape(t('intelligence.evidence')) + '</small><strong>' + (result.evidenceLedger || []).length + '</strong></div></div>' +
      '<h4>' + escape(t('intelligence.title')) + '</h4><div class="v67-factor-grid">' + factorCards + '</div>' +
      '<h4>' + escape(t('intelligence.scenarios')) + '</h4><div class="v67-scenario-grid">' + scenarios + '</div>' +
      '<details class="v67-audit"><summary>' + escape(t('intelligence.confidence')) + ' · ' + escape(confidenceLabel) + '</summary>' +
      '<ul>' + (reasons || '<li>—</li>') + '</ul><p>' + escape(t('intelligence.noProvider')) + '</p></details></section>';
  }

  function statisticsHtmlForTeams(rows, teamLabel, escape, t) {
    const grouped = new Map();
    for (const item of rows) {
      const key = String(item.participantId);
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key).push(item);
    }
    return Array.from(grouped.entries()).map(([teamId, items]) =>
      '<article class="v67-stat-team"><b>' + escape(teamLabel(teamId)) + '</b>' +
      items.map(item => '<div class="v67-stat-row"><span>' + escape(item.name) +
        '</span><strong>' + escape(item.value == null ? '—' : item.value) + '</strong></div>').join('') +
      '<small>' + escape(items[0]?.provenance.source || t('intelligence.providerSource')) +
      ' · ' + escape(items[0]?.provenance.retrievedAt || '') + '</small></article>'
    ).join('');
  }

  function renderTimeline(panel, match, selectedPhase) {
    const root = panel.querySelector('[data-v67-timeline]');
    if (!root) return;
    const phase = selectedPhase || root.dataset.phase || 'all';
    root.dataset.phase = phase;
    const providerEvents = verifiedEvents(match).filter(event => phase === 'all' || phaseOf(event) === phase);
    const notes = N.state.timelineObservations.filter(note => note.matchId === match.id &&
      (phase === 'all' || note.phase === phase));
    const payloadMetadata = match.payload && match.payload._velqor || {};
    const hasApprovedProvenance = item => {
      const p = item && item.provenance || {};
      return p.mode === 'provider' && p.verified === true &&
        p.licenseReviewStatus === 'approved' && Boolean(p.providerKey) &&
        Boolean(p.providerRecordId) && Boolean(p.source) && Boolean(p.retrievedAt);
    };
    const lineups = (match.lineups || payloadMetadata.lineups || []).filter(hasApprovedProvenance);
    const unavailablePlayers = (match.unavailablePlayers || payloadMetadata.unavailablePlayers || []).filter(hasApprovedProvenance);
    const teamStatistics = (match.teamStatistics || payloadMetadata.teamStatistics || []).filter(hasApprovedProvenance);
    const homeProviderId = String(match.homeTeamRef?.providerTeamId || match.homeTeamRef?.id || '');
    const awayProviderId = String(match.awayTeamRef?.providerTeamId || match.awayTeamRef?.id || '');
    const teamLabel = id => String(id) === homeProviderId ? (match.home || t('intelligence.providerHome'))
      : String(id) === awayProviderId ? (match.away || t('intelligence.providerAway')) : t('intelligence.providerSource');
    const lineupHtml = lineups.length ? lineups.map(item =>
      '<article class="v67-fact-row"><b>' + escape(item.playerName || '—') + '</b><span>' +
      escape(teamLabel(item.teamId)) + ' · ' + escape(item.role || item.position || '—') +
      (item.jerseyNumber != null ? ' · #' + escape(item.jerseyNumber) : '') +
      '</span><small>' + escape(item.provenance.source) + ' · ' + escape(item.provenance.retrievedAt) + '</small></article>'
    ).join('') : '<p class="v67-empty">' + escape(t('intelligence.providerNoLineups')) + '</p>';
    const unavailableHtml = unavailablePlayers.length ? unavailablePlayers.map(item =>
      '<article class="v67-fact-row"><b>' + escape(item.playerName || '—') + '</b><span>' +
      escape(teamLabel(item.teamId || '')) + ' · ' + escape(item.status || item.reason || '—') +
      (item.expectedReturn ? ' · ' + escape(item.expectedReturn) : '') +
      '</span><small>' + escape(item.provenance.source) + ' · ' + escape(item.provenance.retrievedAt) + '</small></article>'
    ).join('') : '<p class="v67-empty">' + escape(t('intelligence.providerNoUnavailable')) + '</p>';
    const statisticsHtml = teamStatistics.length ? statisticsHtmlForTeams(teamStatistics, teamLabel, escape, t)
      : '<p class="v67-empty">' + escape(t('intelligence.providerNoStatistics')) + '</p>';
    const hasProviderFacts = lineups.length || unavailablePlayers.length || teamStatistics.length;
    const eventHtml = providerEvents.length ? providerEvents.map(event => {
      const time = event.minute != null ? String(event.minute) + '′' : event.at || '';
      const provenance = event.provenance || {};
      return '<article class="v67-timeline-event"><time>' + escape(time) + '</time><div><b>' +
        escape(event.title || event.type || t('timeline.event')) + '</b><p>' + escape(event.description || '') +
        '</p><small>' + escape(provenance.source || event.source || '') + ' · ' +
        escape(provenance.retrievedAt || event.retrievedAt || '') + '</small></div></article>';
    }).join('') : '<p class="v67-empty">' + escape(t('timeline.noVerified')) + '</p>';
    const noteHtml = notes.length ? notes.slice().reverse().map(note =>
      '<article class="v67-note"><time>' + escape(N.i18n ? N.i18n.formatDate(note.createdAt, { dateStyle: 'medium', timeStyle: 'short' }) : note.createdAt) +
      '</time><span class="v67-phase-tag">' + escape(t(phaseLabels[note.phase])) +
      '</span><p>' + escape(note.text) + '</p></article>').join('')
      : '<p class="v67-empty">' + escape(t('timeline.emptyNotes')) + '</p>';
    root.innerHTML = (hasProviderFacts ? '<section class="v67-provider-facts"><div class="v67-heading"><div><p class="v67-kicker">' +
      escape(t('intelligence.providerFacts')) + '</p></div></div>' +
      '<h4>' + escape(t('intelligence.providerLineups')) + '</h4><div class="v67-fact-list">' + lineupHtml + '</div>' +
      '<h4>' + escape(t('intelligence.providerUnavailable')) + '</h4><div class="v67-fact-list">' + unavailableHtml + '</div>' +
      '<h4>' + escape(t('intelligence.providerStatistics')) + '</h4><div class="v67-stats-grid">' + statisticsHtml + '</div></section>' : '') +
      '<div class="v67-heading"><div><p class="v67-kicker">' + escape(t('timeline.kicker')) + '</p><h3>' +
      escape(t('timeline.title')) + '</h3></div></div><div class="v67-tabs">' +
      ['all', ...phases].map(item => '<button type="button" data-v67-phase="' + item + '" class="' +
        (phase === item ? 'active' : '') + '">' + escape(item === 'all' ? t('timeline.all') : t(phaseLabels[item])) +
        '</button>').join('') + '</div><h4>' + escape(t('timeline.events')) + '</h4><div class="v67-event-list">' +
      eventHtml + '</div><h4>' + escape(t('timeline.observations')) + '</h4><div class="v67-notes">' + noteHtml +
      '</div><div class="v67-observation-form"><label for="v67Observation">' + escape(t('timeline.phase')) +
      '</label><select data-v67-note-phase><option value="pre">' + escape(t('timeline.pre')) +
      '</option><option value="live">' + escape(t('timeline.live')) +
      '</option><option value="post">' + escape(t('timeline.post')) +
      '</option></select><textarea id="v67Observation" data-v67-observation maxlength="600" placeholder="' +
      escape(t('timeline.placeholder')) + '"></textarea><button type="button" class="v67-primary" data-v67-save-note>' +
      escape(t('timeline.add')) + '</button><p class="v67-privacy">' + escape(t('timeline.localOnly')) + '</p></div>';
  }

  function mount(panel) {
    if (!panel || panel.dataset.v67Mounted === 'true') return;
    const action = panel.querySelector('[data-vmd-thesis]');
    const match = N.matches.find(item => item.id === (action && action.dataset.id));
    if (!match || !N.matchIntelligence || typeof N.matchIntelligence.evaluate !== 'function') return;
    const result = N.matchIntelligence.evaluate(match);
    const footer = panel.querySelector('footer');
    const engineNode = document.createElement('div');
    engineNode.innerHTML = renderEngine(match, result);
    const timelineNode = document.createElement('div');
    timelineNode.innerHTML = '<section class="v67-section" data-v67-timeline></section>';
    if (footer) {
      footer.insertAdjacentElement('beforebegin', engineNode.firstElementChild);
      footer.insertAdjacentElement('beforebegin', timelineNode.firstElementChild);
    } else {
      panel.append(engineNode.firstElementChild, timelineNode.firstElementChild);
    }
    panel.dataset.v67Mounted = 'true';
    renderTimeline(panel, match, 'all');
  }

  document.addEventListener('click', event => {
    const phaseButton = event.target.closest('[data-v67-phase]');
    if (phaseButton) {
      const panel = phaseButton.closest('.vmd-panel');
      const idButton = panel && panel.querySelector('[data-vmd-thesis]');
      const match = idButton && N.matches.find(item => item.id === idButton.dataset.id);
      if (panel && match) renderTimeline(panel, match, phaseButton.dataset.v67Phase);
      return;
    }
    const saveButton = event.target.closest('[data-v67-save-note]');
    if (saveButton) {
      const panel = saveButton.closest('.vmd-panel');
      const idButton = panel && panel.querySelector('[data-vmd-thesis]');
      const match = idButton && N.matches.find(item => item.id === idButton.dataset.id);
      const textarea = panel && panel.querySelector('[data-v67-observation]');
      const phaseSelect = panel && panel.querySelector('[data-v67-note-phase]');
      const value = String(textarea && textarea.value || '').trim();
      if (!match || value.length < 8) {
        const toast = document.querySelector('#toast');
        if (toast) { toast.textContent = t('timeline.invalidNote'); toast.classList.add('show'); }
        return;
      }
      N.state.timelineObservations = Array.isArray(N.state.timelineObservations) ? N.state.timelineObservations : [];
      N.state.timelineObservations.push({
        id: 'obs-' + Date.now() + '-' + Math.random().toString(16).slice(2, 8),
        matchId: match.id, phase: phases.includes(phaseSelect && phaseSelect.value) ? phaseSelect.value : 'live',
        text: value.slice(0, 600), createdAt: new Date().toISOString()
      });
      N.state.timelineObservations = N.state.timelineObservations.slice(-observationLimit);
      N.storage.save();
      renderTimeline(panel, match, panel.querySelector('[data-v67-timeline]')?.dataset.phase || 'all');
      return;
    }
  });

  const observer = new MutationObserver(() => {
    document.querySelectorAll('.vmd-panel').forEach(mount);
  });
  observer.observe(document.body, { childList: true, subtree: true });
  N.timelineIntelligence = {
    verifiedEvents,
    renderTimeline,
    addObservation(matchId, phase, value) {
      const match = N.matches.find(item => item.id === matchId);
      const note = String(value || '').trim();
      if (!match || note.length < 8) return false;
      N.state.timelineObservations = Array.isArray(N.state.timelineObservations) ? N.state.timelineObservations : [];
      N.state.timelineObservations.push({
        id: 'obs-' + Date.now(), matchId, phase: phases.includes(phase) ? phase : 'live',
        text: note.slice(0, 600), createdAt: new Date().toISOString()
      });
      N.state.timelineObservations = N.state.timelineObservations.slice(-observationLimit);
      N.storage.save();
      return true;
    }
  };
})();