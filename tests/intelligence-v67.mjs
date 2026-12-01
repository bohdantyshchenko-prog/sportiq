import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const read = path => fs.readFileSync(path, 'utf8');

function loadEngine() {
  const context = {
    window: { NOVIQ: { i18n: { t: key => key } } }
  };
  vm.runInNewContext(read('match-engine-v67.js'), context, { filename: 'match-engine-v67.js' });
  return context.window.NOVIQ.matchIntelligence;
}

function loadI18n() {
  const events = [];
  const windowEvents = [];
  let saves = 0;
  class MockCustomEvent {
    constructor(type, options = {}) { this.type = type; this.detail = options.detail; }
  }
  const context = {
    window: {
      NOVIQ: {
        copy: {
          ru: { home: 'Главная', language: 'Язык' },
          uk: { home: 'Головна', language: 'Мова' },
          en: { home: 'Home', language: 'Language' }
        },
        state: { language: 'ru' },
        util: { format: value => String(value) },
        storage: { save: () => { saves += 1; } }
      },
      dispatchEvent: event => { windowEvents.push(event); }
    },
    document: {
      documentElement: { lang: 'ru' },
      dispatchEvent: event => { events.push(event); }
    },
    CustomEvent: MockCustomEvent
  };
  vm.runInNewContext(read('i18n-v67.js'), context, { filename: 'i18n-v67.js' });
  return { i18n: context.window.NOVIQ.i18n, N: context.window.NOVIQ, events, windowEvents, get saves() { return saves; } };
}

const engine = loadEngine();
const demo = engine.evaluate({
  id: 'demo-match',
  homeStyle: 'Control & overloads',
  awayStyle: 'Transitions & depth'
});
assert.equal(demo.coverage, 0, 'demo labels must not count as provider coverage');
assert.equal(demo.signal.available, false, 'demo labels must not create a directional signal');
assert.equal(demo.factors.find(factor => factor.id === 'tacticalMatchup').status, 'HYPOTHESIS');
assert.equal(demo.confidence, 'LOW');
assert.equal(demo.scenarios.length, 3);
assert.ok(demo.scenarios.every(scenario => scenario.likelihood === null), 'scenarios must not invent probabilities');
assert.ok(demo.guardrail.includes('No outcome probabilities'));

const now = new Date().toISOString();
const providerEvidence = (score, retrievedAt = now, sampleSize = 16) => ({
  score,
  providerKey: 'contract-test-provider',
  source: 'https://provider.example.test/record',
  retrievedAt,
  sampleSize,
  evidenceQuality: 0.95,
  providerRecordId: 'record-' + Math.abs(score),
  licenseReviewStatus: 'approved',
  explanation: 'Contract-test evidence record.',
  provenance: {
    mode: 'provider',
    verified: true,
    providerKey: 'contract-test-provider',
    source: 'https://provider.example.test/record',
    retrievedAt,
    freshness: 'fresh',
    sampleSize,
    providerRecordId: 'record-' + Math.abs(score),
    licenseReviewStatus: 'approved',
    evidenceQuality: 0.95
  }
});
const verifiedMatch = {
  id: 'verified-match',
  intelligenceInputs: {
    teamForm: providerEvidence(45),
    lineups: providerEvidence(18),
    tacticalMatchup: providerEvidence(55),
    workload: providerEvidence(-5)
  }
};
const verified = engine.evaluate(verifiedMatch);
assert.equal(verified.factors.filter(factor => factor.status === 'VERIFIED').length, 4);
assert.ok(verified.coverage >= 60);
assert.equal(verified.signal.available, true);
assert.equal(verified.signal.direction, 'home');
assert.equal(verified.scenarios.every(scenario => scenario.likelihood === null), true);

const unapproved = providerEvidence(50);
unapproved.licenseReviewStatus = 'pending';
unapproved.provenance.licenseReviewStatus = 'pending';
const unapprovedResult = engine.evaluate({ id: 'unapproved-match', intelligenceInputs: { teamForm: unapproved } });
assert.equal(unapprovedResult.factors.find(factor => factor.id === 'teamForm').status, 'MISSING',
  'unapproved provider records must not enter the evidence model');

const unknownFreshness = providerEvidence(45);
unknownFreshness.provenance.freshness = 'unknown';
const unknownFreshnessResult = engine.evaluate({
  id: 'unknown-freshness-match',
  intelligenceInputs: { teamForm: unknownFreshness }
});
assert.equal(unknownFreshnessResult.factors.find(factor => factor.id === 'teamForm').status, 'MISSING',
  'unknown source freshness must not be scored');

const staleTimestamp = new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString();
const stale = engine.evaluate({
  id: 'stale-match',
  intelligenceInputs: { teamForm: providerEvidence(70, staleTimestamp) }
});
assert.equal(stale.factors.find(factor => factor.id === 'teamForm').status, 'STALE');
assert.equal(engine.isProviderEvidence(providerEvidence(70, staleTimestamp), 'teamForm'), false,
  'stale provider evidence must not pass the provider evidence helper');

const conflicted = engine.evaluate({
  id: 'conflicted-match',
  intelligenceInputs: {
    teamForm: [providerEvidence(70), providerEvidence(-45)],
    lineups: providerEvidence(20),
    tacticalMatchup: providerEvidence(15),
    workload: providerEvidence(10)
  }
});
assert.equal(conflicted.factors.find(factor => factor.id === 'teamForm').status, 'CONFLICTED');
assert.equal(conflicted.factors.find(factor => factor.id === 'teamForm').score, null);
assert.ok(conflicted.confidenceReasons.some(reason => reason.toLowerCase().includes('conflict')));

const locale = loadI18n();
assert.equal(locale.i18n.available().length, 3);
assert.equal(locale.i18n.t('intelligence.title', 'ru'), 'Аналитика факторов');
assert.equal(locale.i18n.t('timeline.title', 'uk'), 'Match Timeline Intelligence');
locale.i18n.register('fr-CA', {
  core: { home: 'Accueil' },
  home: { title: 'Votre contexte football' },
  intelligence: { title: 'Analyse des facteurs' }
}, {
  nativeName: 'Français (Canada)',
  englishName: 'Canadian French',
  direction: 'ltr'
});
assert.ok(locale.i18n.available().some(item => item.locale === 'fr-CA'));
assert.equal(locale.i18n.setLanguage('fr-CA'), true);
assert.equal(locale.N.t('home'), 'Accueil');
assert.equal(locale.i18n.namespace('home', { title: 'English title' }).title, 'Votre contexte football');
assert.equal(locale.i18n.t('intelligence.title'), 'Analyse des facteurs');
assert.equal(locale.i18n.t('intelligence.noProvider'), 'No verified external sports data provider is connected to this project.',
  'untranslated future-locale keys must fall back to English');
assert.equal(locale.saves, 1);
assert.ok(locale.events.some(event => event.type === 'velqor:localeschange'));
assert.ok(locale.windowEvents.some(event => event.type === 'noviq:language-changed'));

console.log('VELQOR 6.5–6.7 evidence, scenario and locale tests passed.');
