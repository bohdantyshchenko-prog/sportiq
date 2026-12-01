import { describe, expect, it } from 'vitest';
import { normalizeSportmonksFixture } from './sports-provider.js';
const fixture = {
  id: 98765, starting_at: '2026-12-02 18:00:00', state: { name: 'Not Started', developer_name: 'NS' },
  participants: [
    { id: 10, name: 'Dnipro City', short_code: 'DNC', country: { name: 'Ukraine', iso2: 'UA' }, meta: { location: 'home' } },
    { id: 20, name: 'Kyiv United', short_code: 'KYU', country: { name: 'Ukraine', iso2: 'UA' }, meta: { location: 'away' } }
  ],
  league: { id: 200, name: 'Premier League', country: { name: 'Ukraine', iso2: 'UA' } },
  venue: { id: 300, name: 'Central Stadium', address: 'Sports Street', city_name: 'Dnipro',
    country: { name: 'Ukraine', iso2: 'UA' }, latitude: '48.4501', longitude: '34.9833', capacity: 25000, surface: 'grass' },
  scores: [
    { description: 'CURRENT', participant_id: 10, score: { goals: 1, participant: 'home' } },
    { description: 'CURRENT', participant_id: 20, score: { goals: 0, participant: 'away' } }
  ],
  events: [{ id: 7, minute: 45, type: { name: 'Goal' }, player_name: 'Example Player' }]
};
describe('Sportmonks fixture normalization', () => {
  it('normalizes lineups, unavailable players and team statistics as separate provider facts', () => {
    const enriched = structuredClone(fixture);
    enriched.lineups = [{
      id: 400, team_id: 10, player_id: 101, jersey_number: 9,
      formation_position: 10, player: { id: 101, display_name: 'Example Starter' },
      type: { name: 'Starting XI' },
      details: [{
        id: 701, type_id: 17,
        type: { id: 17, name: 'Minutes Played', code: 'minutes', developer_name: 'MINUTES_PLAYED', stat_group: 'overall' },
        data: { value: 85 }
      }, {
        id: 702, type_id: 118,
        type: { id: 118, name: 'Rating', code: 'rating', developer_name: 'RATING', stat_group: 'overall' },
        value: 7.8
      }]
    }];
    enriched.sidelined = [{
      id: 500, team_id: 10, player_id: 102,
      player: { id: 102, display_name: 'Example Injured Player' },
      sidelined: { name: 'Injury' }, description: 'Muscle injury', end_date: '2026-12-10'
    }];
    enriched.statistics = [{
      id: 600, participant_id: 10,
      type: { id: 1, name: 'Ball Possession', code: 'ball-possession', developer_name: 'BALL_POSSESSION', stat_group: 'overall' },
      data: { value: 57 }
    }];
    const result = normalizeSportmonksFixture(enriched, { publicationApproved: true });
    expect(result?.lineups[0]?.playerName).toBe('Example Starter');
    expect(result?.lineups[0]?.provenance.licenseReviewStatus).toBe('approved');
    expect(result?.lineups[0]?.statistics).toHaveLength(2);
    expect(result?.lineups[0]?.statistics[0]?.code).toBe('minutes');
    expect(result?.lineups[0]?.statistics[0]?.value).toBe(85);
    expect(result?.lineups[0]?.statistics[0]?.provenance.licenseReviewStatus).toBe('approved');
    expect(result?.lineups[0]?.statistics[1]?.value).toBe(7.8);
    expect(result?.unavailablePlayers[0]?.reason).toBe('Muscle injury');
    expect(result?.teamStatistics[0]?.value).toBe(57);
    expect(result?.teamStatistics[0]?.code).toBe('ball-possession');
    expect(result?.teamStatistics[0]?.group).toBe('overall');
    expect(result?.teamStatistics[0]?.participantName).toBe('Dnipro City');
    expect(result?.homeScore).toBe(1);
  });
  it('normalizes teams, competition, venue coordinates, scores and timeline provenance', () => {
    const result = normalizeSportmonksFixture(fixture, {
      retrievedAt: new Date('2026-11-30T12:00:00.000Z'),
      publicationApproved: true,
      sourceUrl: 'https://api.sportmonks.com/v3/football/fixtures/between/2026-12-02/2026-12-03?include=participants'
    });
    expect(result).not.toBeNull();
    expect(result?.provider).toBe('sportmonks');
    expect(result?.status).toBe('UPCOMING');
    expect(result?.homeTeam.name).toBe('Dnipro City');
    expect(result?.homeTeam.countryCode).toBe('UA');
    expect(result?.competitionCountryCode).toBe('UA');
    expect(result?.venue?.latitude).toBeCloseTo(48.4501);
    expect(result?.venue?.longitude).toBeCloseTo(34.9833);
    expect(result?.homeScore).toBe(1);
    expect(result?.awayScore).toBe(0);
    expect(result?.timelineEvents[0]?.provenance.providerRecordId).toBe('98765:event:7');
    expect(result?.timelineEvents[0]?.provenance.source).toBe('https://api.sportmonks.com/v3/football/fixtures/between/2026-12-02/2026-12-03?include=participants');
    expect(result?.timelineEvents[0]?.provenance.licenseReviewStatus).toBe('approved');
  });
  it('normalizes live and finished provider states', () => {
    const live = structuredClone(fixture);
    live.state.developer_name = '1H';
    expect(normalizeSportmonksFixture(live, { publicationApproved: true })?.status).toBe('LIVE');
    const finished = structuredClone(fixture);
    finished.state.developer_name = 'FT';
    expect(normalizeSportmonksFixture(finished, { publicationApproved: true })?.status).toBe('REPLAY');
  });

  it('does not mark provider data approved when the rights gate is off', () => {
    const result = normalizeSportmonksFixture(fixture, { publicationApproved: false });
    expect(result?.provenance.licenseReviewStatus).toBe('pending');
    expect(result?.timelineEvents[0]?.provenance.licenseReviewStatus).toBe('pending');
  });
  it('rejects incomplete fixtures rather than inventing teams or dates', () => {
    expect(normalizeSportmonksFixture({ id: 1 }, { publicationApproved: false })).toBeNull();
  });
  it('drops invalid venue coordinates but retains the venue record', () => {
    const invalid = structuredClone(fixture);
    (invalid.venue as { latitude: string; longitude: string }).latitude = '120';
    (invalid.venue as { latitude: string; longitude: string }).longitude = '200';
    const result = normalizeSportmonksFixture(invalid, { publicationApproved: false });
    expect(result?.venue?.latitude).toBeNull();
    expect(result?.venue?.longitude).toBeNull();
    expect(result?.venue?.coordinatesSource).toBeNull();
  });
});
