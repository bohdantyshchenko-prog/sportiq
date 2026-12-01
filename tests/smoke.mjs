import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const read = path => fs.readFileSync(path, 'utf8');
const index = read('index.html');
const core = read('core-v52.js');
const data = read('data.js');
const platform = read('platform-v6.js');
const app = read('app-v52.js');
const a11y = read('a11y-v52.js');
const styles = read('styles-v52.css');
const sw = read('sw-v52.js');
const auth = read('auth-client.js');
const api = read('api-client.js');
const main = read('backend/src/main.ts');
const prelaunch = read('prelaunch-v61.js');
const matchDetail = read('match-detail.js');
const matchEngine = read('match-engine.js');
const matchEngineV67 = read('match-engine-v67.js');
const intelligenceUiV67 = read('match-intelligence-ui-v67.js');
const matchIntelligenceV69 = read('match-intelligence-v69.js');
const matchIntelligenceCssV69 = read('match-intelligence-v69.css');
const i18nV67 = read('i18n-v67.js');
const geoV67 = read('geo-recommendations-v67.js');
const decisionLens = read('decision-lens.js');
const velqorTen = read('velqor-ten.js');
const homeExperience = read('home-experience-polish.js');
const mvp = read('mvp-beta.js');
const regionalCssV67 = read('regional-intelligence-v67.css');
const experience = read('velqor-experience.js');
const experienceCss = read('velqor-experience.css');
const prelaunchCss = read('prelaunch-v61.css');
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
  'i18n-v67.js',
  'platform-v6.js',
  'app-v52.js',
  'a11y-v52.js',
  'mvp-beta.js',
  'prelaunch-v61.js',
  'home-experience-polish.js',
  'decision-lens.js',
  'velqor-ten.js',
  'match-engine.js',
  'match-engine-v67.js',
  'match-detail.js',
  'match-intelligence-ui-v67.js',
  'match-intelligence-v69.js',
  'velqor-experience.js',
  'geo-recommendations-v67.js',
  'velqor-world-ui.js',
  'velqor-tactical-lab.js',
  'velqor-match-briefing.js'
]);
assert.deepEqual(stylesheets, ['styles-v52.css', 'mvp-beta.css', 'prelaunch-v61.css', 'home-experience-polish.css', 'decision-lens.css', 'velqor-ten.css', 'match-detail.css', 'match-engine.css', 'velqor-experience.css', 'velqor-page-polish.css', 'regional-intelligence-v67.css', 'velqor-world-design.css', 'velqor-tactical-lab.css', 'velqor-match-briefing.css', 'match-intelligence-v69.css']);
assert.ok(index.includes('<title>VELQOR') && manifest.name.startsWith('VELQOR'), 'VELQOR brand metadata mismatch');

for (const asset of [...scripts, ...stylesheets, 'manifest.webmanifest', 'icon.svg', 'about.html', 'privacy.html', 'terms.html']) {
  assert.ok(fs.existsSync(asset), `missing ${asset}`);
}
for (const script of scripts) new vm.Script(read(script), { filename: script });
for (const script of scripts.filter(script => script !== 'runtime-config.js')) {
  assert.ok(sw.includes(`'./${script}'`), `${script} missing from offline cache`);
}

assert.ok(!sw.includes("'./runtime-config.js'"), 'runtime config must never be precached');
assert.ok(sw.includes("pathname.startsWith('/v1/')") && sw.includes("pathname==='/runtime-config.js'"), 'network-only API/config policy missing');
assert.ok(sw.includes("const VERSION='6.9.0'"), 'service-worker version mismatch');
assert.ok(sw.includes("'./home-experience-polish.js'") && sw.includes("'./home-experience-polish.css'"), 'home experience assets missing from offline cache');
assert.ok(index.includes('home-experience-polish.js') && index.includes('home-experience-polish.css'), 'personalized home assets are not loaded');
assert.ok(index.includes('velqor-world-ui.js') && index.includes('velqor-world-design.css'), 'world design layer is not connected');
assert.ok(index.includes('match-intelligence-v69.js') && index.includes('match-intelligence-v69.css'), 'Match Intelligence 6.9 assets are not connected');
assert.ok(matchIntelligenceV69.includes("const RELEASE = '6.9.0'") && matchIntelligenceV69.includes('contextualForm') && matchIntelligenceV69.includes('aggregatePlayers'), 'Match Intelligence 6.9 provider model missing');
assert.ok(matchIntelligenceCssV69.includes('.v69-matchlab') && matchIntelligenceCssV69.includes('prefers-reduced-motion'), 'Match Intelligence 6.9 styling or accessibility missing');
assert.ok(sw.includes("'./match-intelligence-v69.js'") && sw.includes("'./match-intelligence-v69.css'"), 'Match Intelligence assets missing from PWA cache');
assert.ok(sw.includes("'./velqor-world-ui.js'") && sw.includes("'./velqor-world-design.css'"), 'world design layer missing from offline cache');
const briefingJS = read('velqor-match-briefing.js');
const briefingCSS = read('velqor-match-briefing.css');
assert.ok(briefingJS.includes('Deterministic interface summary') && briefingJS.includes('data-vq-open-match'), 'evidence-aware briefing and match CTA missing');
assert.ok(briefingCSS.includes('.vq-briefing-focus') && briefingCSS.includes('prefers-reduced-motion'), 'briefing responsive styling/accessibility missing');
assert.ok(sw.includes("'./velqor-match-briefing.js'") && sw.includes("'./velqor-match-briefing.css'"), 'match briefing missing from offline cache');
const worldUI = read('velqor-world-ui.js');
const worldDesignCss = read('velqor-world-design.css');
assert.ok(worldUI.includes('photos.stadium') && worldUI.includes('renderChart') && worldUI.includes('YOUR DATA'), 'world UI photo and evidence-based chart modules missing');
assert.ok(worldUI.includes('photo-1678281967101') && worldUI.includes('photo-1748112444120') && worldUI.includes('photo-1795546268049'), 'verified editorial football photo assets missing');
assert.ok(worldUI.includes('kicker.remove()'), 'hero must not show duplicate eyebrow labels');
assert.ok(worldDesignCss.includes('[data-world-role="featured-match"]{grid-column:1;') && worldDesignCss.includes('[data-world-role="insights"]{grid-column:2;'), 'desktop Home two-column placement is broken');
assert.ok(headers.includes("img-src 'self' data: https://images.unsplash.com") && sw.includes("url.hostname === 'images.unsplash.com'") && sw.includes("request.destination === 'image'"), 'photo CDN must be CSP-allowlisted and runtime-cached');
assert.ok(index.includes('match-detail.js') && index.includes('match-detail.css') && index.includes('match-engine.js') && index.includes('match-engine.css'), 'Match Intelligence assets are not loaded');
assert.ok(matchEngine.includes('N.matchIntelligence={weights:W,evaluate:get}') && matchEngine.includes('No forecast, odds or win probabilities are calculated'), 'Match Intelligence engine contract missing');
assert.ok(matchDetail.includes('t.factors') && matchDetail.includes('t.scenarios') && matchDetail.includes('t.missingList'), 'Match Intelligence factor/scenario UI missing');
assert.ok(i18nV67.includes("register('ru'") && i18nV67.includes("register('uk'") && i18nV67.includes("register('en'"), 'RU/UK/EN locale packs missing');
assert.ok(i18nV67.includes('getCanonicalLocales') && i18nV67.includes('function namespace') && i18nV67.includes('register,'), 'extensible BCP-47 locale registry missing');
assert.ok(i18nV67.includes("noviq:language-changed"), 'legacy language change event compatibility missing');
assert.ok(decisionLens.includes("namespace('decisionLens'") && velqorTen.includes("namespace('velqorTen'"), 'Decision Lens and VELQOR Home locale namespace wiring missing');
assert.ok(prelaunch.includes("namespace('prelaunch'") && mvp.includes("namespace('mvp'"), 'Prelaunch and beta locale namespace wiring missing');
assert.ok(matchEngineV67.includes("mode !== 'provider'") && matchEngineV67.includes("provenance.verified === true"), 'verified provenance gate missing');
assert.ok(matchEngineV67.includes('likelihood: null') && matchEngineV67.includes('No outcome probabilities'), 'engine must abstain from unsupported probabilities');
assert.ok(intelligenceUiV67.includes('data-v67-phase') && intelligenceUiV67.includes('timelineObservations') && intelligenceUiV67.includes("provenance.mode === 'provider'"), '6.7 verified timeline and analyst notes missing');
assert.ok(geoV67.includes('navigator.geolocation.getCurrentPosition') && geoV67.includes('sessionCoordinates') && geoV67.includes('recommendationList'), 'session-only geolocation and regional recommendations missing');
assert.ok(geoV67.includes('data-vgeo-key') && regionalCssV67.includes('.vgeo-home'), 'regional widget render guard/styles missing');
assert.ok(api.includes("recommendations(context={})") && app.includes("async function loadRemoteMatches()"), 'remote provider match feed wiring missing');
assert.ok(api.includes('livescores(){') && app.includes('N.api.livescores()') && app.includes('window.setInterval'), 'live score polling integration missing');
assert.ok(app.includes('const health = await N.api.health()') && app.includes("N.matchesSource = 'demo-fallback'"), 'frontend must retain demo fallback when provider health is disabled');
assert.ok(app.includes('window.NOVIQ_RUNTIME_CONFIG?.requireAccount'), 'cloud-required sessions must not open the local first-run diagnostic modal over identity navigation');
assert.ok(app.includes('(N.auth?.configured?.()&&!N.session)'), 'do not open local onboarding while cloud identity is unresolved');
assert.ok(app.includes("'IN_PLAY'") && app.includes("'FINISHED'"), 'football-data status compatibility missing');
assert.ok(geoV67.includes('sportsProviderReady()') && geoV67.includes('N.api.health()'), 'geolocation must be health-gated before coordinates are sent');
assert.ok(geoV67.includes('capabilities.geospatial ? sessionCoordinates?.latitude : undefined') && main.includes('sportsGeospatial:'), 'GPS transmission must require a provider with geospatial capabilities');
assert.ok(main.includes('let sportmonksRetryAt = 0') && main.includes('SPORTS_PROVIDER_BACKOFF'), 'provider quota/error cooldown missing');
assert.ok(app.includes('N.matchesSource = response.source') && app.includes("status === 'LIVE'") && app.includes("groups.push('replay')"), 'provider fixture mapping/status grouping missing');
assert.ok(app.includes('followed.find(m=>m.status===\'LIVE\')') && velqorTen.includes("velqor:matcheschange"), 'followed-team match priority / Home refresh missing');
assert.ok(geoV67.includes('N.api.recommendations') && geoV67.includes('remoteRecommendations'), 'server-backed regional recommendation flow missing');
assert.ok(intelligenceUiV67.includes('payloadMetadata.timeline.events'), 'provider timeline payload adapter missing');
assert.ok(intelligenceUiV67.includes('providerUnavailable') && intelligenceUiV67.includes('providerStatistics') && intelligenceUiV67.includes('hasApprovedProvenance'), 'provider lineup/availability/statistics UI missing');
assert.ok(homeExperience.includes('providerConnected') && homeExperience.includes('providerLive'), 'provider status disclosure on Home missing');

assert.ok(read('match-detail.js').includes('providerVerified') && read('match-detail.js').includes('displaySource'), 'provider-aware match detail disclosure missing');
assert.ok(privacy.includes('transmitted over HTTPS') && privacy.includes('not persisted in the profile or database'), 'precise location data disclosure missing');
assert.ok(sw.includes('./match-engine.js') && sw.includes('./match-engine.css'), 'Match Intelligence engine assets missing from offline cache');
assert.ok(matchDetail.includes('TACTICAL HYPOTHESES') && matchDetail.includes('data-vmd-thesis'), 'Match Intelligence detail overlay missing');
assert.ok(sw.includes('./match-detail.js') && sw.includes('./match-detail.css'), 'Match Intelligence assets missing from offline cache');
assert.ok(experience.includes('data-vx-prompt') && experience.includes('vx-pitch-section') && experience.includes('vxMatchSearch'), 'multi-screen experience controls missing');
assert.ok(experienceCss.includes('.vx-focus') && experienceCss.includes('.vx-pitch') && experienceCss.includes('.vx-metric-grid'), 'multi-screen experience styles missing');
assert.ok(index.includes('velqor-experience.js') && index.includes('velqor-experience.css'), 'multi-screen experience assets are not loaded');
assert.ok(sw.includes('./velqor-experience.js') && sw.includes('./velqor-experience.css'), 'multi-screen experience assets missing from offline cache');
assert.ok(read('home-experience-polish.js').includes('DEMO CONTENT · NOT LIVE DATA'), 'demo data disclosure missing');
assert.ok(read('decision-lens.js').includes('cards.filter(card => !card.hidden)') && read('decision-lens.js').includes('currentOrder.join'), 'Decision Lens reordering guard missing');
assert.ok(read('velqor-ten.js').includes('10 PRODUCT MODULES') && read('velqor-ten.js').includes('Sports Twin'), 'VELQOR ten-module layer missing');
assert.ok(read('velqor-ten.js').includes('World Snapshot & Activity'), 'Snapshot/activity module missing');
assert.ok(sw.includes("const VERSION='6.9.0'"), 'service worker release mismatch');
const tacticalJs = read('velqor-tactical-lab.js');
const tacticalCss = read('velqor-tactical-lab.css');
assert.ok(tacticalJs.includes('TACTICAL PLAYGROUND') && tacticalJs.includes('ILLUSTRATIVE TACTICAL MODEL') && tacticalJs.includes('data-tactical-tab'), 'interactive tactical playground missing or not disclosed as illustrative');
assert.ok(tacticalJs.includes('Build-up') && tacticalJs.includes('High press') && tacticalJs.includes('Transition'), 'tactical concept states missing');
assert.ok(tacticalCss.includes('.vw-tactical-lab') && tacticalCss.includes('prefers-reduced-motion'), 'tactical board styling or motion accessibility missing');
assert.ok(index.includes('velqor-tactical-lab.js') && index.includes('velqor-tactical-lab.css'), 'tactical playground is not wired into the app');
assert.ok(sw.includes('./velqor-tactical-lab.js') && sw.includes('./velqor-tactical-lab.css'), 'tactical playground offline assets missing');

assert.ok(core.includes('schemaVersion:7') || core.includes('schemaVersion: 7'));
assert.ok(core.includes('sportsIQ:0') && core.includes('completedLoops:0'), 'fresh install must not show fabricated progress');
assert.ok(core.includes('calibration:{score:null,history:[]}') && core.includes('patterns:[]'), 'fresh install calibration and patterns must be unearned');
assert.ok(data.includes("mode:'curated-demo'") && data.includes('liveFeedConnected:false') && data.includes('matchesAreFixtures:true'), 'demo data provenance must be explicit');
assert.ok(app.includes("calibrationUnavailable") && app.includes("patternUnavailable"), 'empty-state analytics copy missing');
assert.ok(core.includes("product:'VELQOR'") && core.includes('productVersion:N.platform?.release?.version'), 'VELQOR backup product version missing');
assert.ok(core.includes("throw new Error('REPLAY_EXISTS')") && core.includes('scoreReplay('));
assert.ok(platform.includes("version:'6.9.0'") && platform.includes('cloudIdentity:true') && platform.includes('cloudSync:true'));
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
assert.ok(prelaunch.includes('if (existing && force) existing.remove()') && prelaunch.includes("wrapper.setAttribute('aria-hidden', 'false')"), 'forced sign-in must recreate a clean visible identity gate after sign-out');
assert.ok(!prelaunch.includes("matches:(N.matches"), 'client must not synchronize shared match records');
assert.ok(prelaunchCss.includes('.identity-gate') && prelaunchCss.includes('.prelaunch-profile'));
assert.ok(prelaunchCss.includes('#identityGate') && prelaunchCss.includes('pointer-events: none'), 'identity gate host must have a measurable viewport for cross-browser visibility checks');

assert.ok(headers.includes("connect-src 'self' https://*.supabase.co") && !headers.includes("connect-src 'self' https: wss:"));
assert.ok(headers.includes('Strict-Transport-Security'));
assert.ok(privacy.includes('Cloud Account') && privacy.includes('Supabase Auth') && privacy.includes('PostgreSQL'));
assert.ok(terms.includes('Local Preview') && terms.includes('Cloud Account'));

console.log('VELQOR 6.7 foundation integrity checks passed.');