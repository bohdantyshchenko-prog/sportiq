import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const read = path => fs.readFileSync(path, 'utf8');
const index = read('index.html');
const core = read('core-v52.js');
const platform = read('platform-v6.js');
const app = read('app-v52.js');
const a11y = read('a11y-v52.js');
const styles = read('styles-v52.css');
const sw = read('sw-v52.js');
const auth = read('auth-client.js');
const api = read('api-client.js');
const prelaunch = read('prelaunch-v61.js');
const prelaunchCss = read('prelaunch-v61.css');
const intelligence = read('velqor-intelligence-v69.js');
const intelligenceCss = read('velqor-intelligence-v69.css');
const designCss = read('velqor-design-v70.css');
const headers = read('_headers');
const privacy = read('privacy.html');
const terms = read('terms.html');
const manifest = JSON.parse(read('manifest.webmanifest'));

const scripts = [...index.matchAll(/<script src="([^"]+)"/g)].map(match => match[1]);
const stylesheets = [...index.matchAll(/<link[^>]+href="([^"]+\.css)"/g)].map(match => match[1]);

assert.deepEqual(scripts, [
  'polyfills-v52.js',
  'runtime-config.js',
  'auth-client.js',
  'api-client.js',
  'data.js',
  'core-v52.js',
  'platform-v6.js',
  'app-v52.js',
  'a11y-v52.js',
  'mvp-beta.js',
  'prelaunch-v61.js',
  'velqor-intelligence-v69.js'
]);
assert.deepEqual(stylesheets, ['styles-v52.css', 'mvp-beta.css', 'prelaunch-v61.css', 'velqor-intelligence-v69.css', 'velqor-design-v70.css']);
assert.ok(index.includes('VELQOR 6.9') && manifest.name.includes('VELQOR 6.9'));

for (const asset of [...scripts, ...stylesheets, 'manifest.webmanifest', 'icon.svg', 'about.html', 'privacy.html', 'terms.html']) {
  assert.ok(fs.existsSync(asset), `missing ${asset}`);
}
for (const script of scripts) new vm.Script(read(script), { filename: script });
for (const script of scripts.filter(script => script !== 'runtime-config.js')) {
  assert.ok(sw.includes(`'./${script}'`), `${script} missing from offline cache`);
}

assert.ok(!sw.includes("'./runtime-config.js'"), 'runtime config must never be precached');
assert.ok(sw.includes("pathname.startsWith('/v1/')") && sw.includes("pathname==='/runtime-config.js'"), 'network-only API/config policy missing');
assert.ok(sw.includes("pathname==='/health'") && sw.includes("pathname==='/ready'"), 'health and readiness probes must bypass the service-worker cache');
assert.ok(sw.includes("const VERSION='6.9.3'"), 'service-worker version mismatch');

assert.ok(core.includes('schemaVersion:7') || core.includes('schemaVersion: 7'));
new vm.Script(intelligence, { filename: 'velqor-intelligence-v69.js' });
assert.ok(intelligence.includes('Player Intelligence') && intelligence.includes('Game State'));
assert.ok(intelligence.includes('vq-match-hero') && intelligence.includes('vq-match-sides'), 'matchday hero markup missing');
assert.ok(intelligenceCss.includes('.vq-match-hero') && intelligenceCss.includes('.vq-match-crest'), 'matchday hero styling missing');
assert.ok(intelligenceCss.includes('.vq-page-head') && intelligenceCss.includes('.vq-tabs'), 'editorial intelligence header and navigation missing');
assert.ok(styles.includes('.velqor-ready .hero') && styles.includes('var(--vq-photo-stadium'), 'photographic home hero styling missing');
assert.ok(designCss.includes('.velqor-ready .hero') && designCss.includes('.vq-page-head') && designCss.includes('.vq-match-hero'), 'VELQOR 7.0 editorial design layer missing');
assert.ok(designCss.includes('prefers-reduced-motion') && designCss.includes('var(--accent)'), 'editorial design accessibility or theme tokens missing');
assert.ok(sw.includes("'./velqor-design-v70.css'"), 'editorial design layer missing from offline cache');
assert.ok(styles.includes('prefers-reduced-motion:reduce'), 'global reduced-motion fallback missing');
assert.ok(intelligence.includes('DEMO DATA') || intelligence.includes('ДЕМО-ДАННЫЕ'));
assert.ok(intelligenceCss.includes('.vq-matchup') && intelligenceCss.includes('.vq-scenario'));
assert.ok(intelligenceCss.includes('photo-1706675780107') && intelligenceCss.includes('photo-1752681304917'), 'matchday photography missing');
assert.ok(core.includes("legacyBackupKeys: ['noviq-v5.2-backup'"), 'legacy backup migration key missing');
assert.ok(prelaunchCss.includes('#identityGate'), 'auth gate wrapper must occupy viewport');
assert.ok(core.includes("version: '6.9.3'") && core.includes("storageKey: 'velqor-v6.9-state'"));
assert.ok(core.includes("throw new Error('REPLAY_EXISTS')") && core.includes('scoreReplay('));
assert.ok(platform.includes("version:'6.9.3'") && platform.includes('cloudIdentity:true') && platform.includes('cloudSync:true'));
assert.ok(app.includes('data-testid="save-thesis"') && app.includes('data-testid="replay"'));
assert.ok(!app.includes('alert(') && !app.includes('confirm('));
assert.ok(a11y.includes("child.setAttribute('inert'"));
assert.ok(styles.includes('prefers-reduced-motion') && styles.includes(':focus-visible'));

for (const token of [
  'async signIn(email, password)',
  'async signUp(email, password',
  'async recover(email)',
  'async updatePassword(password)',
  'async refresh(force = false)',
  'async accessToken()',
  'consumeRedirect'
]) assert.ok(auth.includes(token), `auth missing ${token}`);
assert.ok(auth.includes('/signup?redirect_to=') && auth.includes('/recover?redirect_to='), 'Supabase redirects not explicit');
assert.ok(auth.includes("cache: 'no-store'"), 'auth requests must be no-store');
assert.ok(!auth.includes('password: payload') && !auth.includes('password, expiresAt'), 'password must never be persisted');

for (const token of ['bootstrap()', 'updateProfile(profile)', 'deleteMyData()', 'sync(payload)']) {
  assert.ok(api.includes(token), `api client missing ${token}`);
}

for (const token of [
  'identity-gate',
  'function syncPayload()',
  'function syncCloud(',
  'function renderProfile()',
  'function showRecoveryDialog()',
  'data-prelaunch-edit',
  'data-prelaunch-delete',
  'deleteMyData()',
  'Sports Memory'
]) assert.ok(prelaunch.includes(token), `prelaunch missing ${token}`);
assert.ok(!prelaunch.includes("matches:(N.matches"), 'client must not synchronize shared match records');
assert.ok(prelaunchCss.includes('.identity-gate') && prelaunchCss.includes('.prelaunch-profile'));
assert.ok(prelaunch.includes("gate.id = 'identityGate'"), 'identity gate must own the fixed visible surface');

assert.ok(headers.includes("connect-src 'self' https://*.supabase.co") && !headers.includes("connect-src 'self' https: wss:"));
assert.ok(headers.includes('Strict-Transport-Security'));
assert.ok(privacy.includes('Cloud Account') && privacy.includes('Supabase Auth') && privacy.includes('PostgreSQL'));
assert.ok(terms.includes('Local Preview') && terms.includes('Cloud Account'));

console.log('VELQOR 6.9 Match Intelligence structural checks passed.');