# Engineering Implementation Prompt — VELQOR

Act as a staff-level full-stack engineer. Work against the supplied VELQOR source tree and do not require Git as a delivery format.

## First inspect

- index.html and every loaded script/style;
- package.json and all CI scripts;
- service worker cache list and network-only rules;
- core state schema, migrations and storage keys;
- auth-client.js and api-client.js;
- backend/src/main.ts and Prisma schema/migrations;
- runtime-config.js and environment examples;
- current security headers and production workflows;
- all tests and their discovery patterns.

Make an Active Runtime Map before changing code. Files not imported by index.html should be treated as historical/unconnected until proven otherwise.

## Implementation rules

- Preserve local-first operation and the existing state model.
- Introduce new features behind clear modules, API adapters and feature flags.
- Use strict input validation and typed/structured API contracts.
- Keep network concerns out of domain scoring logic.
- Use source adapters and normalized domain records for sports data.
- Never allow the browser to author shared Match records or trusted sports facts.
- Use stable IDs and idempotent mutations for sync.
- Scope every account record by the authenticated JWT subject.
- Keep authentication, API and runtime configuration network-only in the service worker.
- Keep external provider failures visible and non-destructive.
- Use bounded retries, timeouts, rate limits, and structured errors.
- Escape user/provider text before rendering HTML; prefer safe DOM APIs.
- Do not store secrets in frontend configuration.
- Do not increase runtime size budgets without an architecture note.

## Required states

Every new screen or feature must define:
- loading;
- empty;
- success;
- stale data;
- provider unavailable;
- offline;
- unauthorized/session expired;
- validation failure;
- retry/recovery;
- user-disabled/consent-revoked.

## Testing

Add:
- unit tests for deterministic business rules;
- contract tests for API schemas and ownership;
- migration tests against supported previous versions;
- provider adapter fixtures for empty/malformed/slow/rate-limited responses;
- integration tests for sync idempotency and conflict isolation;
- E2E tests for the full user journey;
- PWA offline and mobile viewport checks.

Never use a test command that can pass with zero discovered tests. Print the exact test count in the final report.

## Deliverable

Return complete updated source files, setup/config instructions, database migration, test output, release notes, known limitations and rollback steps. Do not silently change public API semantics or local storage schema.
