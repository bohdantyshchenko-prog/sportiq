# Security, Privacy and Trust Requirements

## 1. Security posture of the current snapshot

Existing controls include restrictive headers/CSP, same-origin-focused Permissions-Policy, no-store API requests/responses, service-worker network-only treatment for auth/API/config, Supabase JWT verification through JWKS, strict Zod validation, per-user Prisma query scoping, sync conflict checks, CORS to one configured app origin, request IDs, rate limits and optional adapters that fail closed without credentials.

The production header permits microphone and geolocation for same-origin only. This permission does not start recording or tracking; a future feature must separately request browser permission from a user action, explain purpose and offer a persistent off switch. Camera remains denied in the current policy.

## 2. Important residual risk

Supabase session data is stored in browser localStorage by the current auth adapter. This is a practical client model but makes XSS prevention especially important because same-origin script execution can access stored tokens. Keep CSP restrictive, avoid third-party scripts, use HTML escaping and safe DOM APIs, avoid unsafe evaluation, and run dependency/security scanning. For a higher assurance public launch, evaluate a Backend-for-Frontend session with HttpOnly, Secure, SameSite cookies where architecture and provider flows allow.

## 3. Identity and authorization controls

- Verify JWT signature with trusted JWKS, issuer, audience, expiry and UUID subject.
- Derive owner identity only from verified token; never accept client-supplied profileId as authority.
- Check ownership in all reads, updates, deletes and relation traversals.
- Enforce unique idempotency keys with cross-user collision checks.
- Use least-privilege database credentials and migration role separation.
- Test account deletion across profile, thesis, replay, memory, push endpoints, identity provider and backups/retention policy.
- Apply rate limits to login-facing, sync, AI and push endpoints.

## 4. Secrets and environments

- Secrets stay in hosting secret manager, never frontend code, repo or zip.
- Frontend may contain only public Supabase publishable/anon key and public URLs.
- Never expose service_role, database password, OpenAI key, sports-provider token or VAPID private key.
- Separate development, staging and production credentials and datasets.
- Rotate secrets on staff departure or suspected compromise.
- Restrict CORS and CSP to exact required origins.
- Enable TRUST_PROXY only behind a trusted proxy.

## 5. Data privacy and user control

Provide a consent centre with separate controls:
- Cloud account and sync.
- AI processing of submitted context.
- Push notifications and notification categories.
- Optional analytics/diagnostics sharing (off by default where not essential).
- Geolocation, only if a real feature requires it.

Provide:
- clear privacy notice and purpose limitation;
- local data export and cloud export;
- account/data deletion request;
- local reset;
- device sign-out and session revocation;
- retention/deletion policy;
- user-facing sync status and errors;
- ability to correct/dispute inferred Sports Memory patterns.

Do not infer sensitive characteristics from sports choices. Do not collect precise location unless needed for a clearly disclosed feature. Keep sport preferences separate from unnecessary identity data.

## 6. AI trust and content safety

- Label source type and retrieval timestamp.
- Separate confirmed fact, derived metric, hypothesis and unknown.
- Reject unsupported claims about injuries, lineups, medical status or private information.
- Do not create betting instructions or guaranteed predictions.
- Preserve user Thesis as immutable evidence.
- Explain why confidence changes; do not silently adjust it after outcome.
- Expose model/provider unavailable state.
- Track prompt version and model version in server-side evaluation logs without unnecessary personal text retention.
- Redact personal data from operational logs.
- Evaluate bias and sample size; do not make strong user-pattern claims from one or two matches.

## 7. Sports data rights and provenance

Before provider integration, review API terms, display/redistribution rights, rate limits, caching limits, attribution and geographic restrictions. An API key does not automatically grant permission to redistribute every field. Keep a source registry and a data deletion/expiry process where required by provider terms.

## 8. Push and location

Push must be opt-in, category-based, quiet-hours-aware and easily disabled. Do not store a push subscription without user action. Remove expired endpoint subscriptions on 404/410.

Location must be opt-in, contextual and coarse by default. No background tracking in the first-year scope. Same-origin permission in a header does not grant consent by itself.

## 9. Launch security gates

No public connected launch before:
1. production secrets and access policies reviewed;
2. auth flows and recovery tested;
3. owner isolation and sync conflicts tested;
4. cloud deletion and backup retention verified;
5. CORS/CSP/Permissions-Policy confirmed on deployed origin;
6. dependencies audited with no High/Critical blockers;
7. external penetration test / vulnerability review;
8. abuse/rate-limit tests;
9. data-provider terms documented;
10. incident response, key rotation and rollback owner assigned.
