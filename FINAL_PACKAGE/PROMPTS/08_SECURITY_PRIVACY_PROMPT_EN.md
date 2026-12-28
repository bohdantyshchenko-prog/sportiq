# VELQOR Security and Privacy Review Prompt

Act as an application security architect and privacy engineer. Review the entire feature and data flow, not only the changed UI.

Examine:
- auth/session storage and refresh;
- JWT/JWKS issuer, audience, expiry and subject;
- owner scoping for all reads/writes/deletes;
- client-supplied IDs and sync idempotency;
- SQL/ORM, validation and mass assignment;
- CSP, CORS, HSTS, Permissions-Policy and service-worker cache;
- secret exposure and environment separation;
- XSS, HTML rendering and untrusted provider/AI content;
- rate limiting, request size, timeout, retries and abuse;
- logs, request IDs, PII and retention;
- data export, deletion and backups;
- AI prompt injection and untrusted sports-source text;
- provider terms, licensing, data freshness and redistribution;
- push consent, unsubscribe and expired endpoints;
- future microphone/geolocation permission flows.

For each finding report severity, exploitability, affected assets, user impact, reproduction, remediation, tests and residual risk. Do not claim security from headers alone. Treat all provider and AI content as untrusted data. Do not disable audits or weaken policies to make CI green.

Output a threat model, abuse cases, mitigations, regression tests and launch blockers. Separate verified controls from assumed controls.
