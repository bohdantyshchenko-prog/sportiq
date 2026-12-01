import { describe, expect, it } from 'vitest';
import { haversineKm, rankMatchRecommendations } from './sports-recommendations.js';
const base = {
  id: 'fixture-1', homeTeam: { name: 'Dnipro City' }, awayTeam: { name: 'Kyiv United' },
  startsAt: new Date('2026-12-02T18:00:00.000Z'), status: 'scheduled',
  tournament: 'Ukrainian Premier League', competitionCountryCode: 'UA',
  venue: { name: 'Central Stadium', city: 'Dnipro', latitude: 48.4501, longitude: 34.9833 }
};
describe('regional match recommendations', () => {
  it('calculates great-circle distance', () => {
    expect(haversineKm({ latitude: 48.4501, longitude: 34.9833 }, { latitude: 50.4501, longitude: 30.5234 })).toBeGreaterThan(390);
    expect(haversineKm({ latitude: 48.4501, longitude: 34.9833 }, { latitude: 48.4501, longitude: 34.9833 })).toBeCloseTo(0);
  });
  it('explains team, country and nearby-stadium relevance separately', () => {
    const result = rankMatchRecommendations([base], { favoriteTeam: 'Dnipro City', countryCode: 'UA', latitude: 48.45, longitude: 34.98, radiusKm: 30 });
    expect(result).toHaveLength(1);
    expect(result[0]?.reasonCodes).toEqual(['favorite-team', 'country', 'near-venue']);
    expect(result[0]?.score).toBeGreaterThan(200);
    expect(result[0]?.distanceKm).toBeLessThan(1);
  });
  it('does not claim nearby relevance without provider coordinates', () => {
    const noCoordinates = { ...base, venue: { ...base.venue, latitude: null, longitude: null } };
    expect(rankMatchRecommendations([noCoordinates], { latitude: 48.45, longitude: 34.98, radiusKm: 30 })).toHaveLength(0);
  });
  it('works with coarse region or followed team without precise GPS', () => {
    expect(rankMatchRecommendations([base], { countryCode: 'UA' })[0]?.reasonCodes).toEqual(['country']);
    expect(rankMatchRecommendations([base], { favoriteTeam: 'Dnipro City' })[0]?.reasonCodes).toEqual(['favorite-team']);
  });
  it('does not return a match without a relevance signal', () => {
    expect(rankMatchRecommendations([base], { countryCode: 'DE' })).toHaveLength(0);
  });
});
