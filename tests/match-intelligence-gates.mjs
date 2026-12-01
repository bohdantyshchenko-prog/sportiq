import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const source = fs.readFileSync('match-intelligence-v69.js', 'utf8');
const css = fs.readFileSync('match-intelligence-v69.css', 'utf8');
new vm.Script(source, { filename: 'match-intelligence-v69.js' });

const window = {
  NOVIQ: {
    state: { language: 'ru', activeScreen: 'home' },
    util: { escape: value => String(value ?? '').replace(/[&<>'"]/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', "'":'&#39;', '"':'&quot;' }[ch])) }
  }
};
const document = { body: null, querySelector: () => null, addEventListener: () => {} };
class MutationObserver { observe() {} }
vm.runInNewContext(source, { window, document, MutationObserver, console });

const intelligence = window.NOVIQ.matchIntelligence;
assert.equal(intelligence.version, '6.9.0');
assert.equal(intelligence.demo, true);
assert.equal(Object.keys(intelligence.teams).length, 10);
assert.equal(JSON.stringify(Object.keys(intelligence.teams.mci.metrics).sort()), JSON.stringify(['attack','buildUp','defense','pressing','transition'].sort()));

for (const item of Object.values(intelligence.teams)) {
  assert.equal(item.form.length, 5, item.name + ' should have five sample form rows');
  assert.equal(item.players.length, 3, item.name + ' should have three role profiles');
  for (const value of Object.values(item.metrics)) assert.ok(value >= 0 && value <= 100);
  for (const player of item.players) {
    for (const key of ['impact','creation','progression','defensive']) assert.ok(player[key] >= 0 && player[key] <= 100);
  }
}

const summary = intelligence.formSummary(intelligence.teams.mci);
assert.equal(summary.games.length, 5);
assert.ok(summary.raw >= 0 && summary.raw <= 100);
assert.ok(summary.adjusted >= 0 && summary.adjusted <= 100);

const toughAwayWin = intelligence.contextualScore({ result:'W', strength:92, venue:'A', rest:6 });
const easyHomeWin = intelligence.contextualScore({ result:'W', strength:60, venue:'H', rest:3 });
assert.ok(toughAwayWin.score > easyHomeWin.score, 'opponent strength, away venue and rest should change contextual scoring');

assert.ok(source.includes('data-nav="intelligence"'));
assert.ok(source.includes('data-mi-select='));
assert.ok(source.includes('renderTactics') && source.includes('renderPlayers'));
assert.ok(css.includes('.mi-hero') && css.includes('.mi-form-row') && css.includes('.mi-player-card'));
console.log('VELQOR 6.9 Match Intelligence gates passed.');
