import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const read = path => fs.readFileSync(path,'utf8');
const index = read('index.html');
const beta = read('mvp-beta.js');
const css = read('mvp-beta.css');
const sw = read('sw-v52.js');

for (const file of ['about.html','privacy.html','terms.html','mvp-beta.js','mvp-beta.css']) assert.ok(fs.existsSync(file), `missing ${file}`);
new vm.Script(beta,{filename:'mvp-beta.js'});

assert.ok(index.includes('mvp-beta.css') && index.includes('mvp-beta.js'));
assert.ok(index.includes('<title>VELQOR — SPORT, UNDERSTOOD.</title>'), 'current VELQOR brand metadata missing');
assert.ok(beta.includes('noviq-mvp-feedback') && beta.includes('beta_feedback_saved'));
assert.ok(beta.includes('noviq-mvp-metrics') && beta.includes('activeDays'), 'beta retention metrics missing');
assert.ok(beta.includes('briefingDays') && beta.includes('thesisDays') && beta.includes('replayDays'), 'decision-loop daily measurement missing');
assert.ok(beta.includes('buildReport()') && beta.includes('beta_report_exported'), 'beta report export missing');
assert.ok(beta.includes('Briefing → Thesis → Replay'));
assert.ok(beta.includes("dialog.showModal()") && beta.includes("type=\"submit\""));
assert.ok(beta.includes("aria-labelledby','mvpFeedbackTitle'"), 'feedback dialog labelling missing');
assert.ok(css.includes('.mvp-mission') && css.includes('.mvp-dialog') && css.includes('.mvp-beta-summary'));
assert.ok(css.includes('prefers-reduced-motion'), 'beta reduced-motion handling missing');
for (const asset of ['mvp-beta.js','mvp-beta.css','about.html','privacy.html','terms.html']) assert.ok(sw.includes(`./${asset}`), `${asset} missing from offline cache`);
assert.ok(read('privacy.html').includes('bounded and local-only in this build'), 'privacy disclosure must describe local-only telemetry accurately');
assert.ok(read('terms.html').includes('No outcome guarantee'), 'terms must state that sporting outcomes are not guaranteed');
console.log('VELQOR MVP beta gates passed.');
