import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { PrismaClient, Prisma } from '@prisma/client';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import OpenAI from 'openai';
import webpush from 'web-push';
import { z } from 'zod';
import { normalizeSportmonksFixture, type NormalizedSportsFixture } from './sports-provider.js';
import { rankMatchRecommendations } from './sports-recommendations.js';

const VERSION = '6.8.0';
const env = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(8080),
  APP_ORIGIN: z.string().url(),
  DATABASE_URL: z.string().min(1),
  TRUST_PROXY: z.enum(['true', 'false']).default('false').transform(value => value === 'true'),
  SUPABASE_URL: z.string().url(),
  SUPABASE_JWT_ISSUER: z.string().url(),
  SUPABASE_JWT_AUDIENCE: z.string().default('authenticated'),
  SPORTS_PROVIDER: z.enum(['football-data', 'sportmonks']).default('football-data'),
  SPORTS_DATA_PUBLICATION_APPROVED: z.enum(['true', 'false']).default('false').transform(value => value === 'true'),
  SPORTS_IMAGES_PUBLICATION_APPROVED: z.enum(['true', 'false']).default('false').transform(value => value === 'true'),
  FOOTBALL_DATA_BASE_URL: z.string().url().default('https://api.football-data.org/v4'),
  FOOTBALL_DATA_TOKEN: z.string().optional().default(''),
  SPORTMONKS_BASE_URL: z.string().url().default('https://api.sportmonks.com/v3/football'),
  SPORTMONKS_TOKEN: z.string().optional().default(''),
  OPENAI_API_KEY: z.string().optional().default(''),
  OPENAI_MODEL: z.string().default('gpt-5-mini'),
  VAPID_PUBLIC_KEY: z.string().optional().default(''),
  VAPID_PRIVATE_KEY: z.string().optional().default(''),
  VAPID_SUBJECT: z.string().optional().default('')
}).parse(process.env);

const prisma = new PrismaClient();
const openai = env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: env.OPENAI_API_KEY, timeout: 15_000, maxRetries: 2 })
  : null;
const jwks = createRemoteJWKSet(new URL(`${env.SUPABASE_URL}/auth/v1/.well-known/jwks.json`));
const pushConfigured = Boolean(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY && env.VAPID_SUBJECT);
if (pushConfigured) webpush.setVapidDetails(env.VAPID_SUBJECT, env.VAPID_PUBLIC_KEY, env.VAPID_PRIVATE_KEY);

const safeRequestId = (value: unknown) =>
  typeof value === 'string' && /^[A-Za-z0-9._:-]{1,100}$/.test(value) ? value : crypto.randomUUID();

const app = Fastify({
  logger: true,
  requestTimeout: 15_000,
  bodyLimit: 256_000,
  trustProxy: env.TRUST_PROXY,
  genReqId: request => safeRequestId(request.headers['x-request-id']),
  disableRequestLogging: env.NODE_ENV === 'production'
});

await app.register(cors, {
  origin: env.APP_ORIGIN,
  credentials: false,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['authorization', 'content-type', 'x-request-id']
});
await app.register(helmet, { contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'same-site' } });
await app.register(rateLimit, {
  max: 120,
  timeWindow: '1 minute',
  keyGenerator: request => request.user?.id || request.ip
});

app.addHook('onSend', async (request, reply, payload) => {
  reply
    .header('x-request-id', request.id)
    .header('cache-control', 'no-store')
    .header('pragma', 'no-cache');
  return payload;
});

app.addHook('onRequest', async (request, reply) => {
  if (request.url === '/health' || request.url === '/ready') return;
  const token = request.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) return reply.code(401).send({ error: 'AUTH_REQUIRED' });
  try {
    const verified = await jwtVerify(token, jwks, {
      issuer: env.SUPABASE_JWT_ISSUER,
      audience: env.SUPABASE_JWT_AUDIENCE
    });
    const id = z.string().uuid().parse(verified.payload.sub);
    request.user = {
      id,
      email: typeof verified.payload.email === 'string' ? verified.payload.email.toLowerCase() : null
    };
  } catch {
    return reply.code(401).send({ error: 'INVALID_TOKEN' });
  }
});

declare module 'fastify' {
  interface FastifyRequest {
    user: { id: string; email: string | null };
  }
}

const cleanText = (value: string, max: number) => value.replace(/\s+/g, ' ').trim().slice(0, max);
const notConfigured = (code: string) => Object.assign(new Error(code), { statusCode: 503 });

const profilePatchSchema = z.object({
  displayName: z.string().trim().min(1).max(80).optional(),
  avatarSeed: z.string().trim().max(80).nullable().optional(),
  favoriteTeam: z.string().trim().max(100).nullable().optional(),
  locale: z.string().trim().max(35).regex(/^[A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/)
    .transform(value => Intl.getCanonicalLocales(value)[0] ?? value).optional(),
  theme: z.enum(['dark', 'light']).optional(),
  timezone: z.string().trim().min(1).max(80).optional(),
  sportsIQ: z.number().int().min(0).max(1_000_000).optional()
}).strict();

const thesisSchema = z.object({
  matchId: z.string().min(1).max(120),
  scenario: z.string().min(20).max(1200),
  reason: z.string().min(20).max(1200),
  risk: z.string().min(10).max(800),
  alternative: z.string().max(800).optional(),
  confidence: z.number().int().min(1).max(99)
}).strict();

const syncThesisSchema = z.object({
  clientId: z.string().min(1).max(160),
  matchId: z.string().min(1).max(120),
  scenario: z.string().min(12).max(1200),
  reason: z.string().min(12).max(1200),
  risk: z.string().min(12).max(800),
  alternative: z.string().max(800).optional(),
  confidence: z.number().int().min(1).max(99),
  createdAt: z.string().datetime().optional()
}).strict();

const syncReplaySchema = z.object({
  clientId: z.string().min(1).max(160),
  thesisClientId: z.string().min(1).max(160),
  reflection: z.string().min(1).max(1000),
  delta: z.number().int().min(0).max(100),
  evidence: z.record(z.string(), z.unknown()).default({}),
  createdAt: z.string().datetime().optional()
}).strict();

const syncSchema = z.object({
  profile: profilePatchSchema.optional(),
  theses: z.array(syncThesisSchema).max(500),
  replays: z.array(syncReplaySchema).max(500)
}).strict();

const briefingSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    facts: { type: 'array', items: { type: 'string' } },
    signals: { type: 'array', items: { type: 'string' } },
    unknowns: { type: 'array', items: { type: 'string' } },
    confidence: { type: 'integer', minimum: 0, maximum: 100 },
    summary: { type: 'string' }
  },
  required: ['facts', 'signals', 'unknowns', 'confidence', 'summary']
} as const;

const CURATED_MATCHES: Record<string, { tournament: string; home: string; away: string; status: string }> = {
  'mci-rma': { tournament: 'Champions League', home: 'Manchester City', away: 'Real Madrid', status: 'upcoming' },
  'ars-bar': { tournament: 'Champions League', home: 'Arsenal', away: 'Barcelona', status: 'live' },
  'int-bay': { tournament: 'Champions League', home: 'Inter', away: 'Bayern', status: 'replay' },
  'pol-dyn': { tournament: 'Ukraine', home: 'Polissya', away: 'Dynamo Kyiv', status: 'upcoming' },
  'psg-liv': { tournament: 'Club World Cup', home: 'PSG', away: 'Liverpool', status: 'upcoming' }
};

const ensureProfile = (user: { id: string; email: string | null }) =>
  prisma.profile.upsert({
    where: { id: user.id },
    update: { email: user.email, lastSeenAt: new Date() },
    create: { id: user.id, email: user.email, lastSeenAt: new Date() }
  });

const ensureMatch = async (tx: Prisma.TransactionClient, id: string) => {
  const existing = await tx.match.findUnique({ where: { id }, select: { id: true } });
  if (existing) return existing;
  const curated = CURATED_MATCHES[id];
  if (!curated) throw Object.assign(new Error('MATCH_NOT_FOUND'), { statusCode: 404 });
  return tx.match.create({
    data: {
      id,
      provider: 'noviq-curated',
      providerMatchId: id,
      tournament: curated.tournament,
      homeTeam: curated.home,
      awayTeam: curated.away,
      startsAt: new Date(),
      status: curated.status,
      payload: { demo: true, curated: true }
    },
    select: { id: true }
  });
};

const sportsRequest = async (path: string) => {
  if (!env.FOOTBALL_DATA_TOKEN) throw notConfigured('SPORTS_PROVIDER_NOT_CONFIGURED');
  if (!env.SPORTS_DATA_PUBLICATION_APPROVED) throw notConfigured('SPORTS_DATA_PUBLICATION_NOT_APPROVED');
  const response = await fetch(env.FOOTBALL_DATA_BASE_URL + path, {
    headers: { 'X-Auth-Token': env.FOOTBALL_DATA_TOKEN, Accept: 'application/json' },
    signal: AbortSignal.timeout(8_000)
  });
  if (!response.ok) {
    throw Object.assign(new Error('SPORTS_PROVIDER_REQUEST_FAILED'), {
      statusCode: response.status === 429 || response.status === 403 ? 503 : 502
    });
  }
  return response.json() as Promise<Record<string, unknown>>;
};

let sportmonksRetryAt = 0;
const sportmonksRequest = async (path: string) => {
  if (!env.SPORTMONKS_TOKEN) throw notConfigured('SPORTS_PROVIDER_NOT_CONFIGURED');
  if (!env.SPORTS_DATA_PUBLICATION_APPROVED) throw notConfigured('SPORTS_DATA_PUBLICATION_NOT_APPROVED');
  if (Date.now() < sportmonksRetryAt) throw Object.assign(new Error('SPORTS_PROVIDER_BACKOFF'), { statusCode: 503 });
  const base = env.SPORTMONKS_BASE_URL.replace(/\/$/, '');
  const response = await fetch(base + path, {
    headers: { Authorization: env.SPORTMONKS_TOKEN, Accept: 'application/json' },
    signal: AbortSignal.timeout(10_000)
  });
  if (!response.ok) {
    sportmonksRetryAt = Date.now() + (
      response.status === 429 ? 60_000 :
      response.status === 401 || response.status === 403 ? 300_000 : 15_000
    );
    throw Object.assign(new Error('SPORTS_PROVIDER_REQUEST_FAILED'), {
      statusCode: response.status === 429 || response.status === 403 ? 503 : response.status === 401 ? 503 : 502
    });
  }
  sportmonksRetryAt = 0;
  return response.json() as Promise<Record<string, unknown>>;
};

const normalizeMatch = (match: any): Prisma.MatchUncheckedCreateInput => ({
  id: 'football-data:match:' + String(match.id),
  provider: 'football-data',
  providerMatchId: String(match.id),
  tournament: String(match.competition?.name ?? 'Unknown'),
  homeTeam: String(match.homeTeam?.name ?? 'Home'),
  awayTeam: String(match.awayTeam?.name ?? 'Away'),
  startsAt: new Date(match.utcDate),
  status: String(match.status ?? 'SCHEDULED').toLowerCase(),
  competitionCountry: typeof match.competition?.area?.name === 'string' ? match.competition.area.name : null,
  competitionCountryCode: typeof match.competition?.area?.code === 'string' ? match.competition.area.code : null,
  payload: match as Prisma.InputJsonValue
});

const sportmonksCache = new Map<string, { expiresAt: number; fixtures: NormalizedSportsFixture[] }>();
const sportmonksInflight = new Map<string, Promise<NormalizedSportsFixture[]>>();
const SPORTMONKS_CACHE_TTL_MS = 180_000;
const SPORTMONKS_MAX_PAGES = 3;

const fetchSportmonksFixtures = async (from: string, to: string): Promise<NormalizedSportsFixture[]> => {
  if (!env.SPORTMONKS_TOKEN) throw notConfigured('SPORTS_PROVIDER_NOT_CONFIGURED');
  if (!env.SPORTS_DATA_PUBLICATION_APPROVED) throw notConfigured('SPORTS_DATA_PUBLICATION_NOT_APPROVED');
  const key = from + ':' + to;
  const cached = sportmonksCache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.fixtures;
  const active = sportmonksInflight.get(key);
  if (active) return active;

  const pending = (async () => {
    const fixtures: NormalizedSportsFixture[] = [];
    for (let page = 1; page <= SPORTMONKS_MAX_PAGES; page += 1) {
      const query = new URLSearchParams({
        include: 'participants.country;venue.country;league.country;state;scores;statistics.type;lineups.player;lineups.type;lineups.position;lineups.details.type;events.type;events.player;events.relatedPlayer;sidelined.player;sidelined.sideline',
        per_page: '50',
        page: String(page),
        timezone: 'UTC'
      });
      const endpoint = '/fixtures/between/' + encodeURIComponent(from) + '/' + encodeURIComponent(to) + '?' + query.toString();
      const response = await sportmonksRequest(endpoint);
      const sourceUrl = env.SPORTMONKS_BASE_URL.replace(/\/$/, '') + endpoint;
      const rows = Array.isArray(response.data) ? response.data : [];
      const retrievedAt = new Date();
      for (const row of rows) {
        const normalized = normalizeSportmonksFixture(row, {
          retrievedAt,
          publicationApproved: env.SPORTS_DATA_PUBLICATION_APPROVED,
          sourceBaseUrl: env.SPORTMONKS_BASE_URL,
          sourceUrl
        });
        if (normalized) fixtures.push(normalized);
      }
      const meta = typeof response.meta === 'object' && response.meta !== null
        ? response.meta as Record<string, unknown> : {};
      const pagination = typeof meta.pagination === 'object' && meta.pagination !== null
        ? meta.pagination as Record<string, unknown> : meta;
      const hasMore = Boolean(pagination.has_more ?? pagination.has_more_pages);
      if (!hasMore || rows.length === 0) break;
    }
    await persistSportmonksFixtures(fixtures);
    sportmonksCache.set(key, { expiresAt: Date.now() + SPORTMONKS_CACHE_TTL_MS, fixtures });
    return fixtures;
  })();
  sportmonksInflight.set(key, pending);
  try {
    return await pending;
  } finally {
    sportmonksInflight.delete(key);
  }
};

const stripUnapprovedImageFields = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(stripUnapprovedImageFields);
  if (!value || typeof value !== 'object') return value;
  const imageFields = new Set(['image_path', 'image_url', 'imageurl', 'logo_url', 'logourl', 'photo_url', 'photourl']);
  return Object.fromEntries(Object.entries(value as Record<string, unknown>)
    .filter(([key]) => !imageFields.has(key.toLowerCase()))
    .map(([key, item]) => [key, stripUnapprovedImageFields(item)]));
};

const persistSportmonksFixtures = async (fixtures: NormalizedSportsFixture[]) => {
  await prisma.$transaction(async tx => {
    for (const fixture of fixtures) {
      for (const team of [fixture.homeTeam, fixture.awayTeam]) {
        await tx.team.upsert({
          where: { id: team.id },
          create: {
            ...team,
            logoUrl: env.SPORTS_IMAGES_PUBLICATION_APPROVED ? team.logoUrl : null
          },
          update: {
            name: team.name, shortName: team.shortName, country: team.country,
            countryCode: team.countryCode, logoUrl: env.SPORTS_IMAGES_PUBLICATION_APPROVED ? team.logoUrl : null
          }
        });
      }
      if (fixture.venue) {
        await tx.venue.upsert({
          where: { id: fixture.venue.id },
          create: {
            ...fixture.venue,
            imageUrl: env.SPORTS_IMAGES_PUBLICATION_APPROVED ? fixture.venue.imageUrl : null
          },
          update: {
            name: fixture.venue.name, city: fixture.venue.city, country: fixture.venue.country,
            countryCode: fixture.venue.countryCode, address: fixture.venue.address,
            latitude: fixture.venue.latitude, longitude: fixture.venue.longitude,
            capacity: fixture.venue.capacity, surface: fixture.venue.surface,
            imageUrl: env.SPORTS_IMAGES_PUBLICATION_APPROVED ? fixture.venue.imageUrl : null, coordinatesSource: fixture.venue.coordinatesSource
          }
        });
      }
      if (fixture.competition) {
        await tx.competition.upsert({
          where: { id: fixture.competition.id },
          create: {
            ...fixture.competition,
            logoUrl: env.SPORTS_IMAGES_PUBLICATION_APPROVED ? fixture.competition.logoUrl : null
          },
          update: {
            name: fixture.competition.name, country: fixture.competition.country,
            countryCode: fixture.competition.countryCode,
            logoUrl: env.SPORTS_IMAGES_PUBLICATION_APPROVED ? fixture.competition.logoUrl : null
          }
        });
      }
      const rawFixture = env.SPORTS_IMAGES_PUBLICATION_APPROVED
        ? fixture.raw
        : stripUnapprovedImageFields(fixture.raw);
      const payload = {
        ...(rawFixture as Record<string, unknown>),
        _velqor: {
          provenance: fixture.provenance,
          timeline: { events: fixture.timelineEvents },
          lineups: fixture.lineups,
          unavailablePlayers: fixture.unavailablePlayers,
          teamStatistics: fixture.teamStatistics,
          source: 'sportmonks'
        }
      } as unknown as Prisma.InputJsonValue;
      await tx.match.upsert({
        where: { id: fixture.id },
        create: {
          id: fixture.id, provider: fixture.provider, providerMatchId: fixture.providerMatchId,
          tournament: fixture.tournament, homeTeam: fixture.homeTeam.name, awayTeam: fixture.awayTeam.name,
          startsAt: fixture.startsAt, status: fixture.status, homeScore: fixture.homeScore, awayScore: fixture.awayScore,
          competitionCountry: fixture.competitionCountry, competitionCountryCode: fixture.competitionCountryCode,
          homeTeamRefId: fixture.homeTeam.id, awayTeamRefId: fixture.awayTeam.id,
          venueRefId: fixture.venue?.id ?? null, competitionRefId: fixture.competition?.id ?? null, payload
        },
        update: {
          tournament: fixture.tournament, homeTeam: fixture.homeTeam.name, awayTeam: fixture.awayTeam.name,
          startsAt: fixture.startsAt, status: fixture.status, homeScore: fixture.homeScore, awayScore: fixture.awayScore,
          competitionCountry: fixture.competitionCountry, competitionCountryCode: fixture.competitionCountryCode,
          homeTeamRefId: fixture.homeTeam.id, awayTeamRefId: fixture.awayTeam.id,
          venueRefId: fixture.venue?.id ?? null, competitionRefId: fixture.competition?.id ?? null, payload
        }
      });
    }
  });
};

const SPORTMONKS_LIVE_CACHE_MS = 15_000;
let sportmonksLiveCache: { expiresAt: number; fixtures: NormalizedSportsFixture[] } | null = null;
let sportmonksLiveInflight: Promise<NormalizedSportsFixture[]> | null = null;

const fetchSportmonksLiveScores = async (): Promise<NormalizedSportsFixture[]> => {
  if (!env.SPORTMONKS_TOKEN) throw notConfigured('SPORTS_PROVIDER_NOT_CONFIGURED');
  if (!env.SPORTS_DATA_PUBLICATION_APPROVED) throw notConfigured('SPORTS_DATA_PUBLICATION_NOT_APPROVED');
  if (sportmonksLiveCache && sportmonksLiveCache.expiresAt > Date.now()) return sportmonksLiveCache.fixtures;
  if (sportmonksLiveInflight) return sportmonksLiveInflight;

  sportmonksLiveInflight = (async () => {
    const query = new URLSearchParams({
      include: 'participants.country;venue.country;league.country;state;scores;events.type;events.player;events.relatedPlayer;statistics.type;lineups.player;lineups.type;lineups.position;lineups.details.type;sidelined.player;sidelined.sideline',
      timezone: 'UTC'
    });
    const endpoint = '/livescores/inplay?' + query.toString();
    const response = await sportmonksRequest(endpoint);
    const sourceUrl = env.SPORTMONKS_BASE_URL.replace(/\/$/, '') + endpoint;
    const rows = Array.isArray(response.data) ? response.data : [];
    const retrievedAt = new Date();
    const fixtures = rows.flatMap(row => {
      const normalized = normalizeSportmonksFixture(row, {
        retrievedAt,
        publicationApproved: env.SPORTS_DATA_PUBLICATION_APPROVED,
        sourceBaseUrl: env.SPORTMONKS_BASE_URL,
        sourceUrl
      });
      return normalized ? [normalized] : [];
    });
    await persistSportmonksFixtures(fixtures);
    sportmonksLiveCache = { expiresAt: Date.now() + SPORTMONKS_LIVE_CACHE_MS, fixtures };
    return fixtures;
  })();

  try {
    return await sportmonksLiveInflight;
  } finally {
    sportmonksLiveInflight = null;
  }
};

const matchInclude = {
  homeTeamRef: true,
  awayTeamRef: true,
  venueRef: true,
  competitionRef: true
} as const;

const loadMatchesForRange = async (from: string, to: string) => {
  if (env.SPORTS_PROVIDER === 'sportmonks') {
    await fetchSportmonksFixtures(from, to);
    return prisma.match.findMany({
      where: { provider: 'sportmonks', startsAt: { gte: new Date(from + 'T00:00:00.000Z'), lte: new Date(to + 'T23:59:59.999Z') } },
      include: matchInclude,
      orderBy: { startsAt: 'asc' },
      take: 300
    });
  }
  const data = await sportsRequest('/matches?dateFrom=' + encodeURIComponent(from) + '&dateTo=' + encodeURIComponent(to));
  const matches = Array.isArray(data.matches) ? (data.matches as any[]).map(normalizeMatch) : [];
  for (const match of matches) {
    await prisma.match.upsert({ where: { id: match.id }, update: match, create: match });
  }
  return prisma.match.findMany({
    where: { provider: 'football-data', startsAt: { gte: new Date(from + 'T00:00:00.000Z'), lte: new Date(to + 'T23:59:59.999Z') } },
    include: matchInclude,
    orderBy: { startsAt: 'asc' },
    take: 300
  });
};

const haversineDistance = (latitude: number, longitude: number, venueLatitude: number, venueLongitude: number) => {
  const radians = (value: number) => value * Math.PI / 180;
  const dLat = radians(venueLatitude - latitude);
  const dLon = radians(venueLongitude - longitude);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(radians(latitude)) * Math.cos(radians(venueLatitude)) * Math.sin(dLon / 2) ** 2;
  return 6371.0088 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

app.get('/health', async () => ({
  status: 'ok',
  version: VERSION,
  integrations: {
    sports: env.SPORTS_PROVIDER === 'sportmonks'
      ? Boolean(env.SPORTMONKS_TOKEN && env.SPORTS_DATA_PUBLICATION_APPROVED) && Date.now() >= sportmonksRetryAt
      : Boolean(env.FOOTBALL_DATA_TOKEN && env.SPORTS_DATA_PUBLICATION_APPROVED),
    sportsProvider: env.SPORTS_PROVIDER,
    sportsPublicationApproved: env.SPORTS_PROVIDER === 'sportmonks' ? env.SPORTS_DATA_PUBLICATION_APPROVED : null,
    sportsImagesPublicationApproved: env.SPORTMONKS_TOKEN ? env.SPORTS_IMAGES_PUBLICATION_APPROVED : null,
    sportsGeospatial: env.SPORTS_PROVIDER === 'sportmonks' && Boolean(env.SPORTMONKS_TOKEN && env.SPORTS_DATA_PUBLICATION_APPROVED) && Date.now() >= sportmonksRetryAt,
    ai: Boolean(openai),
    push: pushConfigured
  },
  time: new Date().toISOString()
}));

app.get('/ready', async (_request, reply) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return { status: 'ready', version: VERSION };
  } catch {
    return reply.code(503).send({ status: 'not_ready', version: VERSION });
  }
});

app.get('/v1/me', async request => ensureProfile(request.user));

app.patch('/v1/me', async request => {
  await ensureProfile(request.user);
  const input = profilePatchSchema.parse(request.body);
  return prisma.profile.update({
    where: { id: request.user.id },
    data: { ...input, email: request.user.email, lastSeenAt: new Date() }
  });
});

app.delete('/v1/me/data', async request => {
  await prisma.profile.delete({ where: { id: request.user.id } }).catch(() => undefined);
  return { deleted: true };
});

app.get('/v1/bootstrap', async request => {
  const profile = await ensureProfile(request.user);
  const [theses, memories] = await Promise.all([
    prisma.thesis.findMany({
      where: { profileId: request.user.id },
      include: { replay: true },
      orderBy: { createdAt: 'desc' },
      take: 500
    }),
    prisma.memory.findMany({
      where: { profileId: request.user.id },
      orderBy: { createdAt: 'desc' },
      take: 200
    })
  ]);
  return { profile, theses, memories, generatedAt: new Date().toISOString() };
});

app.get('/v1/memory', async request =>
  prisma.memory.findMany({
    where: { profileId: request.user.id },
    orderBy: { createdAt: 'desc' },
    take: 200
  })
);

app.get('/v1/replays', async request =>
  prisma.replay.findMany({
    where: { thesis: { profileId: request.user.id } },
    include: { thesis: { select: { clientId: true, matchId: true } } },
    orderBy: { createdAt: 'desc' },
    take: 500
  })
);

app.post('/v1/sync', { config: { rateLimit: { max: 6, timeWindow: '1 minute' } } }, async request => {
  const input = syncSchema.parse(request.body);
  await ensureProfile(request.user);

  return prisma.$transaction(async tx => {
    if (input.profile) {
      await tx.profile.update({
        where: { id: request.user.id },
        data: { ...input.profile, email: request.user.email, lastSeenAt: new Date() }
      });
    }

    const thesisMap = new Map<string, string>();
    for (const item of input.theses) {
      await ensureMatch(tx, item.matchId);
      const existing = await tx.thesis.findUnique({ where: { clientId: item.clientId } });
      if (existing && existing.profileId !== request.user.id) {
        throw Object.assign(new Error('SYNC_CONFLICT'), { statusCode: 409 });
      }
      const data = {
        profileId: request.user.id,
        matchId: item.matchId,
        scenario: cleanText(item.scenario, 1200),
        reason: cleanText(item.reason, 1200),
        risk: cleanText(item.risk, 800),
        alternative: item.alternative ? cleanText(item.alternative, 800) : null,
        confidence: item.confidence,
        lockedAt: item.createdAt ? new Date(item.createdAt) : new Date()
      };
      const thesis = existing
        ? await tx.thesis.update({ where: { id: existing.id }, data })
        : await tx.thesis.create({
            data: {
              ...data,
              clientId: item.clientId,
              createdAt: item.createdAt ? new Date(item.createdAt) : undefined
            }
          });
      thesisMap.set(item.clientId, thesis.id);
    }

    for (const item of input.replays) {
      const thesisId = thesisMap.get(item.thesisClientId) || (
        await tx.thesis.findFirst({
          where: { clientId: item.thesisClientId, profileId: request.user.id },
          select: { id: true }
        })
      )?.id;
      if (!thesisId) continue;

      const existing = await tx.replay.findUnique({ where: { clientId: item.clientId } });
      if (existing && existing.thesisId !== thesisId) {
        throw Object.assign(new Error('SYNC_CONFLICT'), { statusCode: 409 });
      }
      const replayData = {
        thesisId,
        outcome: 'reviewed',
        reflection: cleanText(item.reflection, 1000),
        score: item.delta,
        evidence: item.evidence as Prisma.InputJsonValue,
        createdAt: item.createdAt ? new Date(item.createdAt) : undefined
      };
      const replay = existing
        ? await tx.replay.update({ where: { id: existing.id }, data: replayData })
        : await tx.replay.create({ data: { ...replayData, clientId: item.clientId } });

      const memoryOwner = await tx.memory.findUnique({
        where: { sourceReplayId: item.clientId },
        select: { id: true, profileId: true }
      });
      if (memoryOwner && memoryOwner.profileId !== request.user.id) {
        throw Object.assign(new Error('SYNC_CONFLICT'), { statusCode: 409 });
      }
      await tx.memory.upsert({
        where: { sourceReplayId: item.clientId },
        update: {
          summary: cleanText(item.reflection, 500),
          confidence: Math.max(0, Math.min(100, 50 + item.delta)),
          evidence: item.evidence as Prisma.InputJsonValue
        },
        create: {
          profileId: request.user.id,
          sourceReplayId: item.clientId,
          kind: 'decision-replay',
          title: 'Decision Replay',
          summary: cleanText(item.reflection, 500),
          confidence: Math.max(0, Math.min(100, 50 + item.delta)),
          evidence: item.evidence as Prisma.InputJsonValue
        }
      });
      void replay;
    }

    const profile = await tx.profile.update({
      where: { id: request.user.id },
      data: { sportsIQ: input.profile?.sportsIQ ?? undefined, lastSeenAt: new Date() }
    });
    return {
      ok: true,
      profile,
      synced: { theses: input.theses.length, replays: input.replays.length }
    };
  });
});

app.get('/v1/matches', async (request, reply) => {
  const date = /^\d{4}-\d{2}-\d{2}$/;
  const query = z.object({
    dateFrom: z.string().regex(date).optional(),
    dateTo: z.string().regex(date).optional()
  }).parse(request.query);
  const from = query.dateFrom ?? new Date().toISOString().slice(0, 10);
  const to = query.dateTo ?? new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10);
  const fromDate = new Date(`${from}T00:00:00Z`);
  const toDate = new Date(`${to}T00:00:00Z`);
  if (fromDate > toDate || toDate.getTime() - fromDate.getTime() > 31 * 86_400_000) {
    return reply.code(400).send({ error: 'INVALID_DATE_RANGE' });
  }
  const matches = await loadMatchesForRange(from, to);
  return {
    data: matches,
    source: env.SPORTS_PROVIDER,
    generatedAt: new Date().toISOString(),
    dataRightsApproved: env.SPORTS_PROVIDER === 'sportmonks' ? env.SPORTS_DATA_PUBLICATION_APPROVED : null
  };
});

app.get('/v1/livescores', async () => {
  if (env.SPORTS_PROVIDER !== 'sportmonks') {
    return { data: [], source: env.SPORTS_PROVIDER, generatedAt: new Date().toISOString() };
  }
  const fixtures = await fetchSportmonksLiveScores();
  const ids = fixtures.map(fixture => fixture.id);
  const data = ids.length ? await prisma.match.findMany({
    where: { id: { in: ids } },
    include: matchInclude,
    orderBy: { startsAt: 'asc' }
  }) : [];
  return { data, source: 'sportmonks', generatedAt: new Date().toISOString() };
});

app.get('/v1/matches/:id', async (request, reply) => {
  const { id } = z.object({ id: z.string().min(1) }).parse(request.params);
  const match = await prisma.match.findUnique({ where: { id }, include: matchInclude });
  return match ?? reply.code(404).send({ error: 'MATCH_NOT_FOUND' });
});

app.get('/v1/teams/:id', async (request, reply) => {
  const { id } = z.object({ id: z.string().min(1).max(180) }).parse(request.params);
  const team = await prisma.team.findUnique({ where: { id } });
  return team ?? reply.code(404).send({ error: 'TEAM_NOT_FOUND' });
});

app.get('/v1/venues/:id', async (request, reply) => {
  const { id } = z.object({ id: z.string().min(1).max(180) }).parse(request.params);
  const venue = await prisma.venue.findUnique({ where: { id } });
  return venue ?? reply.code(404).send({ error: 'VENUE_NOT_FOUND' });
});

app.post('/v1/recommendations', { config: { rateLimit: { max: 12, timeWindow: '1 minute' } } }, async request => {
  const input = z.object({
    countryCode: z.string().trim().regex(/^[A-Za-z]{2}$/).transform(value => value.toUpperCase()).optional(),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
    radiusKm: z.number().int().min(1).max(500).default(100)
  }).strict().parse(request.body ?? {});
  if ((input.latitude === undefined) !== (input.longitude === undefined)) {
    throw Object.assign(new Error('LOCATION_COORDINATES_INCOMPLETE'), { statusCode: 400 });
  }
  const profile = await ensureProfile(request.user);
  const from = new Date().toISOString().slice(0, 10);
  const to = new Date(Date.now() + 14 * 86_400_000).toISOString().slice(0, 10);
  const matches = await loadMatchesForRange(from, to);
  const ranked = rankMatchRecommendations(matches.map(match => ({
    id: match.id,
    homeTeam: { name: match.homeTeamRef?.name ?? match.homeTeam },
    awayTeam: { name: match.awayTeamRef?.name ?? match.awayTeam },
    startsAt: match.startsAt,
    status: match.status,
    tournament: match.tournament,
    competitionCountryCode: match.competitionCountryCode ?? match.competitionRef?.countryCode ?? null,
    venue: match.venueRef ? {
      name: match.venueRef.name,
      city: match.venueRef.city,
      latitude: match.venueRef.latitude,
      longitude: match.venueRef.longitude
    } : null
  })), {
    favoriteTeam: profile.favoriteTeam,
    countryCode: input.countryCode,
    latitude: input.latitude,
    longitude: input.longitude,
    radiusKm: input.radiusKm
  }, 10);
  return {
    data: ranked.map(item => ({
      id: item.match.id,
      home: item.match.homeTeam.name,
      away: item.match.awayTeam.name,
      tournament: item.match.tournament,
      status: item.match.status,
      startsAt: item.match.startsAt.toISOString(),
      venue: item.match.venue,
      score: item.score,
      distanceKm: item.distanceKm,
      reasonCodes: item.reasonCodes
    })),
    generatedAt: new Date().toISOString(),
    locationStored: false
  };
});

app.post('/v1/theses', { config: { rateLimit: { max: 30, timeWindow: '1 minute' } } }, async request => {
  const input = thesisSchema.parse(request.body);
  await ensureProfile(request.user);
  await prisma.$transaction(tx => ensureMatch(tx, input.matchId));
  return prisma.thesis.create({ data: { ...input, profileId: request.user.id } });
});

app.get('/v1/theses', async request =>
  prisma.thesis.findMany({
    where: { profileId: request.user.id },
    include: { replay: true },
    orderBy: { createdAt: 'desc' },
    take: 500
  })
);

app.post('/v1/replays', async request => {
  const input = z.object({
    thesisId: z.string().uuid(),
    reflection: z.string().min(1).max(1000),
    score: z.number().int().min(0).max(100),
    evidence: z.record(z.string(), z.unknown()).default({})
  }).parse(request.body);
  const thesis = await prisma.thesis.findFirst({
    where: { id: input.thesisId, profileId: request.user.id }
  });
  if (!thesis) throw Object.assign(new Error('THESIS_NOT_FOUND'), { statusCode: 404 });
  const replay = await prisma.replay.upsert({
    where: { thesisId: thesis.id },
    update: {
      reflection: cleanText(input.reflection, 1000),
      score: input.score,
      evidence: input.evidence as Prisma.InputJsonValue
    },
    create: {
      thesisId: thesis.id,
      outcome: 'reviewed',
      reflection: cleanText(input.reflection, 1000),
      score: input.score,
      evidence: input.evidence as Prisma.InputJsonValue
    }
  });
  const sourceReplayId = replay.clientId || replay.id;
  await prisma.memory.upsert({
    where: { sourceReplayId },
    update: {
      summary: cleanText(input.reflection, 500),
      confidence: Math.max(0, Math.min(100, 50 + input.score)),
      evidence: input.evidence as Prisma.InputJsonValue
    },
    create: {
      profileId: request.user.id,
      sourceReplayId,
      kind: 'decision-replay',
      title: 'Decision Replay',
      summary: cleanText(input.reflection, 500),
      confidence: Math.max(0, Math.min(100, 50 + input.score)),
      evidence: input.evidence as Prisma.InputJsonValue
    }
  });
  return replay;
});

app.post('/v1/ai/briefing', { config: { rateLimit: { max: 12, timeWindow: '1 minute' } } }, async request => {
  if (!openai) throw notConfigured('AI_NOT_CONFIGURED');
  const input = z.object({
    matchId: z.string().min(1),
    locale: z.enum(['ru', 'uk', 'en']).default('ru')
  }).parse(request.body);
  const match = await prisma.match.findUnique({ where: { id: input.matchId } });
  if (!match) throw Object.assign(new Error('MATCH_NOT_FOUND'), { statusCode: 404 });
  const response = await openai.responses.create({
    model: env.OPENAI_MODEL,
    input: [
      {
        role: 'system',
        content: 'You are NOVIQ. Separate confirmed facts, derived signals, unknowns and confidence. Never invent injuries, lineups or statistics.'
      },
      { role: 'user', content: JSON.stringify({ locale: input.locale, match }) }
    ],
    text: { format: { type: 'json_schema', name: 'briefing', strict: true, schema: briefingSchema } }
  });
  return JSON.parse(response.output_text);
});

app.post('/v1/ai/review-thesis', { config: { rateLimit: { max: 12, timeWindow: '1 minute' } } }, async request => {
  if (!openai) throw notConfigured('AI_NOT_CONFIGURED');
  const thesis = thesisSchema.parse(request.body);
  const response = await openai.responses.create({
    model: env.OPENAI_MODEL,
    input: `Review this sports thesis for causality, evidence, risk, bias and calibration. ${JSON.stringify(thesis)}`,
    text: {
      format: {
        type: 'json_schema',
        name: 'review',
        strict: true,
        schema: {
          type: 'object',
          additionalProperties: false,
          properties: {
            specificity: { type: 'integer', minimum: 0, maximum: 100 },
            evidence: { type: 'integer', minimum: 0, maximum: 100 },
            risk: { type: 'integer', minimum: 0, maximum: 100 },
            calibration: { type: 'integer', minimum: 0, maximum: 100 },
            bias: { type: 'string' },
            question: { type: 'string' },
            alternative: { type: 'string' }
          },
          required: ['specificity', 'evidence', 'risk', 'calibration', 'bias', 'question', 'alternative']
        }
      }
    }
  });
  return JSON.parse(response.output_text);
});

app.post('/v1/ai/ask', { config: { rateLimit: { max: 12, timeWindow: '1 minute' } } }, async request => {
  if (!openai) throw notConfigured('AI_NOT_CONFIGURED');
  const input = z.object({
    question: z.string().min(3).max(1000),
    context: z.record(z.string(), z.unknown()).default({})
  }).parse(request.body);
  const response = await openai.responses.create({
    model: env.OPENAI_MODEL,
    input: [
      {
        role: 'system',
        content: 'Answer as NOVIQ. Be concise, separate verified facts from inference, and explicitly state unknowns.'
      },
      { role: 'user', content: JSON.stringify(input) }
    ]
  });
  return { answer: response.output_text };
});

app.post('/v1/push/subscribe', async request => {
  if (!pushConfigured) throw notConfigured('PUSH_NOT_CONFIGURED');
  const input = z.object({
    endpoint: z.string().url(),
    keys: z.object({ p256dh: z.string().min(1), auth: z.string().min(1) }),
    userAgent: z.string().max(500).optional()
  }).parse(request.body);
  await ensureProfile(request.user);
  return prisma.pushDevice.upsert({
    where: { endpoint: input.endpoint },
    update: {
      profileId: request.user.id,
      p256dh: input.keys.p256dh,
      auth: input.keys.auth,
      userAgent: input.userAgent
    },
    create: {
      profileId: request.user.id,
      endpoint: input.endpoint,
      p256dh: input.keys.p256dh,
      auth: input.keys.auth,
      userAgent: input.userAgent
    }
  });
});

app.post('/v1/push/test', { config: { rateLimit: { max: 3, timeWindow: '1 minute' } } }, async request => {
  if (!pushConfigured) throw notConfigured('PUSH_NOT_CONFIGURED');
  const devices = await prisma.pushDevice.findMany({ where: { profileId: request.user.id } });
  const payload = JSON.stringify({ title: 'NOVIQ', body: 'Your new NOVIQ briefing is ready.', url: '/' });
  const results = await Promise.all(devices.map(async device => {
    try {
      await webpush.sendNotification({
        endpoint: device.endpoint,
        keys: { p256dh: device.p256dh, auth: device.auth }
      }, payload);
      return true;
    } catch (error) {
      const status = Number((error as { statusCode?: number }).statusCode);
      if (status === 404 || status === 410) {
        await prisma.pushDevice.delete({ where: { id: device.id } }).catch(() => undefined);
      }
      return false;
    }
  }));
  return { delivered: results.filter(Boolean).length, total: results.length };
});

app.setErrorHandler((error, request, reply) => {
  app.log.error({ error, requestId: request.id });
  if (error instanceof z.ZodError) {
    return reply.code(400).send({ error: 'VALIDATION_ERROR', details: error.flatten() });
  }
  const status = Number((error as { statusCode?: number }).statusCode) || 500;
  const message = error instanceof Error ? error.message : 'REQUEST_FAILED';
  return reply.code(status).send({ error: status === 500 ? 'INTERNAL_ERROR' : message });
});

const shutdown = async (signal: string) => {
  app.log.info({ signal }, 'Shutting down');
  await app.close();
  await prisma.$disconnect();
  process.exit(0);
};

process.once('SIGTERM', () => void shutdown('SIGTERM'));
process.once('SIGINT', () => void shutdown('SIGINT'));
await prisma.$connect();
await app.listen({ port: env.PORT, host: '0.0.0.0' });