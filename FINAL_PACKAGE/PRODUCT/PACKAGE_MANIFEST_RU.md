# Package Manifest — VELQOR Final Bundle 1.0

## Included
- Complete source snapshot of VELQOR 6.9.3 branch state: frontend/PWA, backend, Prisma schema and migrations, static assets, legal pages, tests and CI workflows.
- Product Canon and functional catalogue.
- Implementation status and evidence boundary.
- Architecture, API, data model and integration contracts.
- Security/privacy review.
- Metric governance.
- Full gap analysis.
- QA/release gates.
- January–December 2027 roadmap.
- Final reusable prompts in English.

## Excluded
- Git metadata (.git directory and history).
- node_modules, generated build outputs and temporary test artifacts.
- .env files and runtime secrets.
- Any external API credentials.

## Build facts
The package workflow injects BUILD_INFO.txt containing exact source branch, commit SHA and UTC build time. SHA256SUMS.txt contains checksums for files in the final archive.

## Naming
- `source/` is the source snapshot to run/deploy.
- `PRODUCT/` is the product/engineering canon and plan.
- `PROMPTS/` contains prompts ready to copy into an AI coding or analysis environment.

This is a standalone file package, not a Git checkout.
