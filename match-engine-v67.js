(() => {
  'use strict';
  const N = window.NOVIQ;
  if (!N) return;

  const FACTORS = [
    { id: 'teamForm', weight: 20, maxAgeHours: 24 * 14, required: true },
    { id: 'lineups', weight: 20, maxAgeHours: 2, required: true },
    { id: 'tacticalMatchup', weight: 25, maxAgeHours: 24 * 7, required: true },
    { id: 'workload', weight: 15, maxAgeHours: 24 * 3, required: false },
    { id: 'dataQuality', weight: 20, maxAgeHours: 24 * 30, required: false, meta: true }
  ];
  const SIGNAL_FACTORS = FACTORS.filter(factor => !factor.meta);
  const missingInputs = {
    teamForm: 'Verified recent form, comparable sample and opponent strength',
    lineups: 'Confirmed starting lineups, bench and player availability',
    tacticalMatchup: 'Provider-backed tactical and event-level evidence',
    workload: 'Verified minutes, rest days, travel and workload'
  };
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const text = value => String(value == null ? '' : value).trim();
  const parseTime = value => {
    const parsed = Date.parse(value || '');
    return Number.isFinite(parsed) ? parsed : null;
  };
  const isProviderEvidence = (row, definition, now) => {
    if (!row || typeof row !== 'object') return null;
    const provenance = row.provenance || {};
    const source = text(row.source || provenance.source || provenance.sourceUrl);
    const providerKey = text(provenance.providerKey || row.providerKey);
    const retrievedAt = row.retrievedAt || provenance.retrievedAt;
    const timestamp = parseTime(retrievedAt);
    const mode = provenance.mode || row.mode;
    const verified = provenance.verified === true || row.verified === true;
    const providerRecordId = text(provenance.providerRecordId || row.providerRecordId);
    const licenseReviewStatus = text(provenance.licenseReviewStatus || row.licenseReviewStatus);
    const declaredQuality = Number(row.evidenceQuality ?? provenance.evidenceQuality);
    const score = Number(row.score);
    if (mode !== 'provider' || !verified || !providerKey || !providerRecordId ||
        licenseReviewStatus !== 'approved' || !source || timestamp === null ||
        !Number.isFinite(declaredQuality) || declaredQuality < 0 || declaredQuality > 1 ||
        !Number.isFinite(score) || score < -100 || score > 100) return null;
    const ageMs = now - timestamp;
    if (ageMs < -5 * 60 * 1000) return null;
    const explicitFreshness = provenance.freshness || row.freshness;
    if (!['fresh', 'stale'].includes(explicitFreshness)) return null;
    const stale = explicitFreshness === 'stale' || ageMs > definition.maxAgeHours * 60 * 60 * 1000;
    if (stale) return { stale: true, providerKey, source, retrievedAt, score: null, quality: 0 };
    const sampleSize = Number(row.sampleSize || provenance.sampleSize || 0);
    if (definition.id !== 'lineups' && (!Number.isFinite(sampleSize) || sampleSize <= 0)) return null;
    const sampleQuality = definition.id === 'lineups' ? 1 : clamp(
      Math.log10(sampleSize + 1) / Math.log10(31), 0.35, 1
    );
    const quality = clamp(Math.min(declaredQuality, sampleQuality), 0, 1);
    return {
      stale: false, providerKey, providerRecordId, source, retrievedAt, score, quality,
      sampleSize: Number.isFinite(sampleSize) && sampleSize > 0 ? sampleSize : null,
      evidence: text(row.explanation || row.evidence || provenance.note),
      opposingEvidence: text(row.opposingEvidence)
    };
  };

  function evaluate(match) {
    const m = match || {};
    const inputs = m.intelligenceInputs || m.analysisInputs || {};
    const now = Date.now();
    const facts = FACTORS.map(definition => {
      if (definition.meta) return null;
      const raw = inputs[definition.id];
      const rows = Array.isArray(raw) ? raw : raw ? [raw] : [];
      const validRows = rows.map(row => isProviderEvidence(row, definition, now)).filter(Boolean);
      const fresh = validRows.filter(row => !row.stale);
      const stale = validRows.some(row => row.stale);
      let status = 'MISSING';
      let score = null;
      let quality = 0;
      let source = '';
      let retrievedAt = null;
      let explanation = N.i18n ? N.i18n.t('intelligence.note.' + definition.id) : 'Verified evidence is unavailable.';
      let evidence = [];
      if (fresh.length) {
        const primary = fresh[0];
        const conflicted = fresh.some(row => primary.score * row.score < 0 && Math.abs(primary.score) >= 20 && Math.abs(row.score) >= 20);
        status = conflicted ? 'CONFLICTED' : fresh.length > 1 ? 'VERIFIED' : 'VERIFIED';
        score = conflicted ? null : primary.score;
        quality = conflicted ? 0.35 : primary.quality;
        source = primary.source;
        retrievedAt = primary.retrievedAt;
        explanation = primary.evidence || explanation;
        evidence = fresh.map(row => ({
          source: row.source, providerKey: row.providerKey, providerRecordId: row.providerRecordId, retrievedAt: row.retrievedAt,
          score: row.score, evidence: row.evidence, opposingEvidence: row.opposingEvidence,
          sampleSize: row.sampleSize
        }));
      } else if (stale) {
        status = 'STALE';
        explanation = 'The available provider evidence exceeds the freshness window.';
      } else if (definition.id === 'tacticalMatchup' && (m.homeStyle || m.awayStyle)) {
        status = 'HYPOTHESIS';
        explanation = 'The fixture contains tactical labels, but they are not verified provider observations.';
      }
      return {
        id: definition.id, weight: definition.weight, status, value: score,
        score, evidenceQuality: quality, confidence: quality, source, retrievedAt,
        explanation, evidence, missing: status === 'MISSING' || status === 'STALE' || status === 'HYPOTHESIS',
        hypothesis: status === 'HYPOTHESIS' ? { home: text(m.homeStyle), away: text(m.awayStyle) } : null
      };
    }).filter(Boolean);

    const verifiedSignal = facts.filter(factor => factor.status === 'VERIFIED' && Number.isFinite(factor.score));
    const scoreWeight = SIGNAL_FACTORS.reduce((sum, factor) => sum + factor.weight, 0);
    const evidenceWeight = verifiedSignal.reduce((sum, factor) => sum + factor.weight * factor.evidenceQuality, 0);
    const coverage = Math.round(clamp((evidenceWeight / scoreWeight) * 100, 0, 100));
    const enoughEvidence = verifiedSignal.length >= 3 && coverage >= 60;
    const signalScore = enoughEvidence
      ? verifiedSignal.reduce((sum, factor) => sum + factor.score * factor.weight * factor.evidenceQuality, 0) / evidenceWeight
      : null;
    const signalDirection = signalScore === null ? 'insufficient'
      : signalScore > 12 ? 'home' : signalScore < -12 ? 'away' : 'balanced';
    const requiredCount = facts.filter(factor => ['teamForm', 'lineups', 'tacticalMatchup'].includes(factor.id) && factor.status === 'VERIFIED').length;
    const confidence = coverage >= 75 && requiredCount === 3 ? 'HIGH'
      : coverage >= 45 && verifiedSignal.length >= 2 ? 'MEDIUM' : 'LOW';
    const confidenceReasons = [];
    if (!verifiedSignal.length) confidenceReasons.push('No provider-verified factor input is available.');
    if (facts.some(factor => factor.status === 'HYPOTHESIS')) confidenceReasons.push('Tactical labels are fixture hypotheses, not source-backed observations.');
    if (facts.some(factor => factor.status === 'STALE')) confidenceReasons.push('At least one data input is outside its freshness window.');
    if (facts.some(factor => factor.status === 'CONFLICTED')) confidenceReasons.push('Some independent source signals conflict.');
    if (verifiedSignal.length < 3) confidenceReasons.push('Fewer than three independent match factors are verified.');
    if (confidence === 'LOW' && !confidenceReasons.length) confidenceReasons.push('Evidence coverage is too limited for a strong assessment.');

    const metaEvidenceCount = verifiedSignal.length;
    const framework = facts.concat([{
      id: 'dataQuality', weight: 20, status: metaEvidenceCount ? 'VERIFIED' : 'MISSING',
      value: null, source: '', note: metaEvidenceCount
        ? 'At least one factor has a verified provider source; this is a quality indicator, not a match advantage.'
        : 'No verified provider source is connected.'
    }]);
    const scenarios = [
      {
        id: 'home-plan', title: 'Home-side plan', condition: 'If the home tactical profile is accurate and the team establishes its intended phase.',
        impact: 'Check whether the opponent can disrupt the build-up or progression phase.',
        triggers: ['Confirmed starting structure', 'Repeated access to the intended attacking zones'],
        invalidationConditions: ['Opponent consistently blocks the intended progression route', 'Key tactical assumption is contradicted by verified events'],
        likelihood: null, status: 'CONDITIONAL'
      },
      {
        id: 'away-plan', title: 'Away-side plan', condition: 'If the away team can establish its transition, pressing or possession plan.',
        impact: 'Check space behind pressure, rest-defence balance and the quality of exits.',
        triggers: ['Verified access to transition or pressing situations', 'Opponent leaves the expected space available'],
        invalidationConditions: ['The opponent removes the transition route', 'The expected tactical matchup is not observed'],
        likelihood: null, status: 'CONDITIONAL'
      },
      {
        id: 'game-state', title: 'Game-state change', condition: 'If a goal, dismissal, injury or tactical substitution changes incentives.',
        impact: 'Reassess the thesis against the new state; do not carry the pre-match assessment forward unchanged.',
        triggers: ['Verified major event', 'Substitution that changes team structure'],
        invalidationConditions: ['No longer applicable after the relevant game-state change is reversed or resolved'],
        likelihood: null, status: 'ALWAYS_POSSIBLE'
      }
    ];
    const missing = Object.keys(missingInputs).filter(id => {
      const factor = facts.find(item => item.id === id);
      return !factor || factor.status !== 'VERIFIED';
    }).map(id => missingInputs[id]);

    return {
      matchId: m.id || null,
      modelVersion: '6.5.0',
      framework,
      factors: facts,
      coverage,
      confidence,
      confidenceReasons,
      signal: {
        available: enoughEvidence,
        score: signalScore === null ? null : Math.round(signalScore),
        direction: signalDirection,
        label: signalDirection === 'home' ? 'Home-side signal'
          : signalDirection === 'away' ? 'Away-side signal'
          : signalDirection === 'balanced' ? 'Balanced verified factors'
          : 'Insufficient verified evidence'
      },
      scenarios,
      missing,
      evidenceLedger: facts.flatMap(factor => factor.evidence.map(item => ({
        factorId: factor.id, ...item
      }))),
      guardrail: 'No outcome probabilities, betting odds or forecasts are calculated by this rules engine.'
    };
  }

  N.matchIntelligence = {
    ...(N.matchIntelligence || {}),
    weights: FACTORS.map(({ id, weight }) => ({ id, weight })),
    evaluate,
    isProviderEvidence(row, factorId) {
      const definition = FACTORS.find(item => item.id === factorId);
      const evidence = definition && !definition.meta
        ? isProviderEvidence(row, definition, Date.now()) : null;
      return Boolean(evidence && !evidence.stale && typeof evidence.score === 'number');
    },
    factorDefinitions: FACTORS
  };
})();