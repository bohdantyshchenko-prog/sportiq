import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const read = file => fs.readFileSync(file, 'utf8');
const index = read('index.html');
const scripts = [...index.matchAll(/<script src="([^"]+)"/g)].map(match => match[1]);
const stylesheets = [...index.matchAll(/<link[^>]+href="([^"]+\\.css)"/g)].map(match => match[1]);
const htmlPages = ['index.html', 'about.html', 'privacy.html', 'terms.html'];
const walk = directory => fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
  const full = path.join(directory, entry.name);
  return entry.isDirectory() ? walk(full) : [full];
});
const imageAssets = fs.existsSync('assets') ? walk('assets') : [];
const jsFiles = [...new Set([...scripts, 'sw-v52.js'])].filter(file => file.endsWith('.js'));
const cssFiles = [...new Set(stylesheets)];
const files = [...new Set([...htmlPages, ...jsFiles, ...cssFiles, 'manifest.webmanifest', 'icon.svg', '_headers', ...imageAssets])];
for (const file of files) assert.ok(fs.existsSync(file), `missing runtime asset: ${file}`);

const sizes = Object.fromEntries(files.map(file => [file, fs.statSync(file).size]));
const total = Object.values(sizes).reduce((sum, size) => sum + size, 0);
const budgets = { total: 520_000, javascript: 340_000, css: 170_000, html: 22_000 };
const js = jsFiles.reduce((sum, file) => sum + sizes[file], 0);
const css = cssFiles.reduce((sum, file) => sum + sizes[file], 0);
const html = htmlPages.reduce((sum, file) => sum + sizes[file], 0);
assert.ok(total <= budgets.total, `runtime ${total} exceeds ${budgets.total}`);
assert.ok(js <= budgets.javascript, `javascript ${js} exceeds ${budgets.javascript}`);
assert.ok(css <= budgets.css, `css ${css} exceeds ${budgets.css}`);
assert.ok(html <= budgets.html, `html ${html} exceeds ${budgets.html}`);

for (const file of [...scripts.filter(file => file !== 'runtime-config.js'), ...cssFiles]) {
  const sw = read('sw-v52.js');
  assert.ok(sw.includes(`'./${file}'`), `${file} missing from offline cache`);
}
const sw = read('sw-v52.js');
assert.ok(!sw.includes("'./runtime-config.js'"), 'runtime config must never be precached');

const platform = read('platform-v6.js');
for (const requirement of ['Object.freeze', 'MAX_EVENTS', 'MAX_ERRORS', 'capture(error', 'track(name', 'redact', 'performance.mark']) {
  assert.ok(platform.includes(requirement), `platform missing ${requirement}`);
}
assert.ok(!platform.includes('fetch('), 'local telemetry must not send data');

const auth = read('auth-client.js');
assert.ok(auth.includes("credentials: 'omit'") && auth.includes("cache: 'no-store'"));
assert.ok(!auth.includes('service_role'), 'browser bundle must not contain privileged keys');
const headers = read('_headers');
assert.ok(headers.includes("frame-ancestors 'none'") && headers.includes("object-src 'none'") && headers.includes('Strict-Transport-Security'));
assert.ok(fs.existsSync('docs/ARCHITECTURE_V6.md') && fs.existsSync('docs/RELEASE_V6.md') && fs.existsSync('SECURITY.md'));

console.log(JSON.stringify({ ok: true, total, javascript: js, css, html, files: files.length, budgets }, null, 2));
