import fs from 'node:fs';
import assert from 'node:assert/strict';
const files=['index.html','styles-v52.css','mvp-beta.css','prelaunch-v61.css','polyfills-v52.js','runtime-config.js','auth-client.js','api-client.js','data.js','core-v52.js','platform-v6.js','app-v52.js','a11y-v52.js','mvp-beta.js','prelaunch-v61.js','velqor-intelligence-v69.js','velqor-intelligence-v69.css','velqor-design-v70.css','sw-v52.js','manifest.webmanifest'];
const sizes=Object.fromEntries(files.map(file=>[file,fs.statSync(file).size]));
const total=Object.values(sizes).reduce((sum,size)=>sum+size,0);
const budgets={total:520_000,javascript:340_000,css:170_000,html:22_000};
const js=Object.entries(sizes).filter(([file])=>file.endsWith('.js')).reduce((sum,[,size])=>sum+size,0);
const css=Object.entries(sizes).filter(([file])=>file.endsWith('.css')).reduce((sum,[,size])=>sum+size,0);
assert.ok(total<=budgets.total,`runtime ${total} exceeds ${budgets.total}`);assert.ok(js<=budgets.javascript,`javascript ${js} exceeds ${budgets.javascript}`);assert.ok(css<=budgets.css,`css ${css} exceeds ${budgets.css}`);assert.ok(sizes['index.html']<=budgets.html,`html ${sizes['index.html']} exceeds ${budgets.html}`);
const platform=fs.readFileSync('platform-v6.js','utf8');for(const requirement of ['Object.freeze','MAX_EVENTS','MAX_ERRORS','capture(error','track(name','redact','performance.mark'])assert.ok(platform.includes(requirement),`platform missing ${requirement}`);assert.ok(!platform.includes('fetch('),'local telemetry must not send data');
const auth=fs.readFileSync('auth-client.js','utf8');assert.ok(auth.includes("credentials: 'omit'")&&auth.includes("cache: 'no-store'"));assert.ok(!auth.includes('service_role'),'browser bundle must not contain privileged keys');
const headers=fs.readFileSync('_headers','utf8');
assert.ok(headers.includes("frame-ancestors 'none'")&&headers.includes("object-src 'none'")&&headers.includes('Strict-Transport-Security'));
const policyHeader=headers.match(/^\s*Permissions-Policy:\s*([^\r\n]+)$/m)?.[1];
assert.ok(policyHeader,'Permissions-Policy header is required');
const policyEntries=[...policyHeader.matchAll(/([a-z-]+)=\(([^)]*)\)/g)];
const policy=Object.fromEntries(policyEntries.map(([,name,allowlist])=>[name,allowlist.trim()]));
assert.equal(policyEntries.length,7,'Permissions-Policy must contain exactly seven explicit directives');
assert.deepEqual(policy,{
  camera:'',
  microphone:'self',
  geolocation:'self',
  payment:'',
  usb:'',
  serial:'',
  bluetooth:''
},'only microphone and geolocation may be requested by same-origin app code');
assert.ok(!policyHeader.includes('*'),'wildcard feature permissions are prohibited');
assert.ok(fs.existsSync('docs/ARCHITECTURE_V6.md'));assert.ok(fs.existsSync('docs/RELEASE_V6.md'));assert.ok(fs.existsSync('SECURITY.md'));
console.log(JSON.stringify({ok:true,total,js,css,budgets,permissionsPolicy:policy},null,2));
