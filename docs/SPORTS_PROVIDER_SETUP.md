# VELQOR sports provider and regional recommendations

## Provider adapter

The backend supports a provider selection setting. The current first-class geospatial adapter is Sportmonks Football API; Football-Data remains available as a compatibility provider.

The Sportmonks adapter:
- queries complete fixtures in a bounded date window, in UTC, with provider pagination capped at three pages of 50 records;
- queries the separate `/livescores/inplay` endpoint through a 15-second backend cache for active matches; the browser refreshes the Match Center every 60 seconds while visible;
- normalizes fixture IDs, home/away participants, teams, league, stadium, country codes, scores, match state and event timeline;
- normalizes provider lineup records, sidelined/unavailable-player reports and team statistics as source-traceable facts;
- persists normalized Team, Venue, Competition and Match records through Prisma;
- retains provider provenance and the retrieved event records in the match payload;
- validates coordinate ranges before they can influence nearby-match ranking.

Match states are reduced to the product-facing statuses LIVE, REPLAY, UPCOMING, POSTPONED and CANCELLED. Raw provider fields remain available in the source payload for later adapter refinement.

## Configuration

Copy \`backend/.env.example\` to \`backend/.env\` and set:

\`\`\`dotenv
SPORTS_PROVIDER=sportmonks
SPORTMONKS_BASE_URL=https://api.sportmonks.com/v3/football
SPORTMONKS_TOKEN=<server-side token>
SPORTS_DATA_PUBLICATION_APPROVED=false
SPORTS_IMAGES_PUBLICATION_APPROVED=false
\`\`\`

Never place \`SPORTMONKS_TOKEN\` in runtime-config.js, a browser bundle, public repository settings or client-side local storage. It is read only by the backend.

The publication flag deliberately defaults to false for both Sportmonks and the Football-Data compatibility adapter. No configured sports token is fetched or published until the operator explicitly confirms data rights. A separate `SPORTS_IMAGES_PUBLICATION_APPROVED` flag also defaults to false; team logos, competition logos and venue imagery are not persisted unless image rights are separately confirmed. Sportmonks has separate product/help and terms language about displaying, storing and distributing data. Keep the flag false until the provider confirms in writing that the planned VELQOR commercial product may retrieve, cache, store, display and redistribute the selected data fields to its users, and clarifies any attribution, retention, image/logo and user-count requirements. A paid API plan alone is not a substitute for a confirmed publication license.

When the flag is false, Sportmonks API calls are blocked by the backend. Health reports the integration as unavailable, and the browser keeps its curated fallback. This is intentional.

The current public FAQ states that the service's Terms of Service govern; however, the plain-language Integrity Support page says in-product storage/display is permitted while Article 6.2 of the published Terms requires prior written consent for reproduction, transfer, distribution or storage of data. Article 5 also prohibits resale without consent and limits the account to a single domain. Treat the stricter Terms language as the activation gate: request written confirmation for VELQOR's single domain, internal database storage, end-user display and any redistribution before setting the data flag to true. The separate image flag stays false until the relevant rights holder's permission is documented.

## Migrations and local run

From the repository root:

\`\`\`bash
docker compose up -d postgres
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
npm run dev
\`\`\`

The backend must have an authenticated Supabase JWT for /v1 routes. After environment setup, inspect \`GET /health\` and \`GET /ready\`. Health does not reveal provider tokens.

## API contracts

- \`GET /v1/matches?dateFrom=YYYY-MM-DD&dateTo=YYYY-MM-DD\` loads and normalizes up to the configured date-window limit.
- \`GET /v1/matches/:id\` returns the match and normalized entity relations.
- \`GET /v1/teams/:id\` returns a normalized team.
- \`GET /v1/venues/:id\` returns a normalized stadium/venue.
- \`POST /v1/recommendations\` accepts an optional country code and an optional latitude/longitude pair plus a radius; it uses the authenticated profile's followed team and ranks only matches with explainable relevance.

The recommendations response sets locationStored: false. Precise coordinates are sent only when GET /health reports integrations.sportsGeospatial=true (Sportmonks plus the publication-rights gate) and are used for ranking in request memory only. They are not persisted in profile, match or telemetry tables. Football-Data can support favorite-team/country relevance, but it does not enable the near-stadium branch in this adapter. The user's manually selected city stays in local app state; only the country code is sent for coarse regional matching.

## Ranking semantics

- Followed team in either side: +100.
- Competition country matches selected country: +60.
- Venue within the chosen radius: up to +50, decreasing linearly with distance.
- No relevance signal: the match is not returned.

The ranking is transparent relevance ordering, not a calibrated prediction, probability, betting model or statement of match quality. It returns reason codes and distance so the UI can explain each result.

## Operational limits

The initial adapter refreshes a fixed near-term window and caches successful normalized results for three minutes in backend memory, coalescing concurrent refreshes for the same date range. Database persistence occurs only on a cache miss. The initial fetch is deliberately capped to three pages; it must be expanded only after query cost and provider quotas are measured.

The current adapter retains normalized match fields, event provenance and a sanitized raw fixture payload to support the product contract. When image rights are not approved, image/logo/photo fields are removed before the raw payload is persisted. Before expanding retention, validate the signed data license, retention period, database storage policy and downstream user display rights.

## Current activation state

This repository change adds the adapter and routes, but does not include a Sportmonks API token or activate publication rights. Live provider fetching therefore remains disabled until the operator supplies credentials and confirms the license gate.
