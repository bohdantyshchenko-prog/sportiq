import fs from 'node:fs';
import { describe, expect, it } from 'vitest';

const source = fs.readFileSync(new URL('./main.ts', import.meta.url), 'utf8');
const schema = fs.readFileSync(new URL('../prisma/schema.prisma', import.meta.url), 'utf8');
const provider = fs.readFileSync(new URL('./sports-provider.ts', import.meta.url), 'utf8');

describe('NOVIQ 6.1 prelaunch backend contracts', () => {
  it('binds authenticated records to the JWT user', () => {
    expect(source).toContain("profileId: request.user.id");
    expect(source).toContain("where: { profileId: request.user.id }");
    expect(source).toContain("where: { thesis: { profileId: request.user.id } }");
    expect(source).toContain("where: { id: input.thesisId, profileId: request.user.id }");
  });

  it('does not accept client-authored shared Match records in sync', () => {
    const syncSchema = source.slice(source.indexOf('const syncSchema'), source.indexOf('const briefingSchema'));
    expect(syncSchema).not.toContain('matches:');
    expect(source).toContain('const CURATED_MATCHES');
    expect(source).toContain("if (!curated) throw Object.assign(new Error('MATCH_NOT_FOUND')");
  });

  it('uses idempotent client identifiers for durable local-to-cloud sync', () => {
    expect(schema).toContain('clientId    String?  @unique');
    expect(schema).toContain('sourceReplayId String?  @unique');
    expect(source).toContain('where: { clientId: item.clientId }');
    expect(source).toContain("throw Object.assign(new Error('SYNC_CONFLICT')");
  });

  it('keeps sports, AI and push integrations optional for beta identity/data deployment', () => {
    expect(source).toContain("FOOTBALL_DATA_TOKEN: z.string().optional().default('')");
    expect(source).toContain("OPENAI_API_KEY: z.string().optional().default('')");
    expect(source).toContain("VAPID_PUBLIC_KEY: z.string().optional().default('')");
    expect(source).toContain("SPORTS_PROVIDER_NOT_CONFIGURED");
    expect(source).toContain("AI_NOT_CONFIGURED");
    expect(source).toContain("PUSH_NOT_CONFIGURED");
  });

  it('keeps provider publication disabled until the operator explicitly approves the license', () => {
    expect(source).toContain("SPORTS_DATA_PUBLICATION_APPROVED: z.enum(['true', 'false']).default('false')");
    expect(source).toContain("const sportsRequest = async (path: string) =>");
    expect(source).toContain("if (!env.SPORTS_DATA_PUBLICATION_APPROVED) throw notConfigured('SPORTS_DATA_PUBLICATION_NOT_APPROVED')");
    expect(source).toContain("sportsGeospatial: env.SPORTS_PROVIDER === 'sportmonks'");
    expect(source).toContain("if (!env.SPORTS_DATA_PUBLICATION_APPROVED) throw notConfigured('SPORTS_DATA_PUBLICATION_NOT_APPROVED')");
    expect(source).toContain("SPORTS_IMAGES_PUBLICATION_APPROVED: z.enum(['true', 'false']).default('false')");
    expect(source).toContain("logoUrl: env.SPORTS_IMAGES_PUBLICATION_APPROVED ? team.logoUrl : null");
    expect(source).toContain("const stripUnapprovedImageFields =");
    expect(source).toContain("...(rawFixture as Record<string, unknown>)");
    expect(source).toContain("imageUrl: env.SPORTS_IMAGES_PUBLICATION_APPROVED ? fixture.venue.imageUrl : null");
    expect(source).toContain("if (!env.SPORTS_DATA_PUBLICATION_APPROVED) throw notConfigured('SPORTS_DATA_PUBLICATION_NOT_APPROVED')");
    expect(provider).toContain("licenseReviewStatus: options.publicationApproved ? 'approved' : 'pending'");
    expect(source).toContain("return { data: ranked.map(item => ({");
    expect(source).toContain("locationStored: false");
  });

  it('normalizes reusable team, venue and competition entities with explicit coordinates', () => {
    expect(schema).toContain('model Team {');
    expect(schema).toContain('model Venue {');
    expect(schema).toContain('model Competition {');
    expect(schema).toContain('latitude           Float?');
    expect(schema).toContain('longitude          Float?');
    expect(source).toContain("app.get('/v1/teams/:id'");
    expect(source).toContain("app.get('/v1/venues/:id'");
    expect(source).toContain("app.get('/v1/livescores'");
    expect(source).toContain("'/livescores/inplay?'");
    expect(source).toContain("lineups.position;lineups.details.type");
    expect(source).toContain("sidelined.sideline");
  });

  it('keeps API responses non-cacheable and validates JWT subject as UUID', () => {
    expect(source).toContain("header('cache-control', 'no-store')");
    expect(source).toContain("const id = z.string().uuid().parse(verified.payload.sub)");
  });
});