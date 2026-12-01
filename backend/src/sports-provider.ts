export type ProviderKey = 'sportmonks' | 'football-data';
export interface NormalizedTeam { id: string; provider: ProviderKey; providerTeamId: string; name: string; shortName: string | null; country: string | null; countryCode: string | null; logoUrl: string | null; }
export interface NormalizedVenue { id: string; provider: ProviderKey; providerVenueId: string; name: string; city: string | null; country: string | null; countryCode: string | null; address: string | null; latitude: number | null; longitude: number | null; capacity: number | null; surface: string | null; imageUrl: string | null; coordinatesSource: string | null; }
export interface NormalizedCompetition { id: string; provider: ProviderKey; providerCompetitionId: string; name: string; country: string | null; countryCode: string | null; logoUrl: string | null; }
export interface NormalizedTimelineEvent { id: string; phase: 'live'; minute: number | null; title: string; description: string; type: string | null; source: string; retrievedAt: string; provenance: { mode: 'provider'; providerKey: ProviderKey; providerRecordId: string; source: string; retrievedAt: string; verified: true; licenseReviewStatus: 'approved' | 'pending'; }; }
export interface NormalizedPlayerStatistic {
  providerRecordId: string;
  typeId: string | null;
  code: string | null;
  developerName: string | null;
  name: string;
  group: string | null;
  value: string | number | boolean | null;
  source: string;
  retrievedAt: string;
  provenance: NormalizedTimelineEvent['provenance'];
}

export interface NormalizedLineupPlayer {
  providerRecordId: string;
  teamId: string;
  playerId: string | null;
  playerName: string | null;
  jerseyNumber: number | null;
  position: string | null;
  formationField: string | null;
  formationPosition: number | null;
  role: string | null;
  statistics: NormalizedPlayerStatistic[];
  source: string;
  retrievedAt: string;
  provenance: NormalizedTimelineEvent['provenance'];
}

export interface NormalizedUnavailablePlayer {
  providerRecordId: string;
  teamId: string | null;
  playerId: string | null;
  playerName: string | null;
  status: string | null;
  reason: string | null;
  expectedReturn: string | null;
  source: string;
  retrievedAt: string;
  provenance: NormalizedTimelineEvent['provenance'];
}

export interface NormalizedTeamStatistic {
  providerRecordId: string;
  participantId: string;
  participantName: string;
  typeId: string | null;
  code: string | null;
  developerName: string | null;
  group: string | null;
  name: string;
  value: string | number | boolean | null;
  source: string;
  retrievedAt: string;
  provenance: NormalizedTimelineEvent['provenance'];
}

export interface NormalizedSportsFixture {
  id: string;
  provider: ProviderKey;
  providerMatchId: string;
  tournament: string;
  competitionCountry: string | null;
  competitionCountryCode: string | null;
  homeTeam: NormalizedTeam;
  awayTeam: NormalizedTeam;
  venue: NormalizedVenue | null;
  competition: NormalizedCompetition | null;
  startsAt: Date;
  status: string;
  homeScore: number | null;
  awayScore: number | null;
  timelineEvents: NormalizedTimelineEvent[];
  lineups: NormalizedLineupPlayer[];
  unavailablePlayers: NormalizedUnavailablePlayer[];
  teamStatistics: NormalizedTeamStatistic[];
  provenance: NormalizedTimelineEvent['provenance'];
  raw: Record<string, unknown>;
}
type Dict = Record<string, unknown>;
const object = (value: unknown): Dict => value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Dict : {};
const array = (value: unknown): Dict[] => Array.isArray(value) ? value.map(object) : [];
const stringValue = (value: unknown): string | null => {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const text = String(value).replace(/\s+/g, ' ').trim();
  return text ? text.slice(0, 500) : null;
};
const numberValue = (value: unknown): number | null => {
  if (typeof value !== 'number' && typeof value !== 'string') return null;
  if (typeof value === 'string' && !value.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};
const countryCodeValue = (value: unknown): string | null => {
  const code = stringValue(value)?.toUpperCase() ?? null;
  return code && /^[A-Z]{2}$/.test(code) ? code : null;
};
const providerId = (provider: ProviderKey, kind: string, id: unknown): string | null => {
  const value = stringValue(id);
  return value ? provider + ':' + kind + ':' + value : null;
};
const parseUtcDate = (value: unknown): Date | null => {
  const input = stringValue(value);
  if (!input) return null;
  const iso = input.includes('T') ? input : input.replace(' ', 'T');
  const normalized = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(iso) ? iso : iso + 'Z';
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
};
const teamFromSportmonks = (value: unknown): NormalizedTeam | null => {
  const team = object(value);
  const id = providerId('sportmonks', 'team', team.id);
  const name = stringValue(team.name);
  if (!id || !name) return null;
  const country = object(team.country);
  return {
    id, provider: 'sportmonks', providerTeamId: String(team.id), name,
    shortName: stringValue(team.short_code) ?? stringValue(team.short_name),
    country: stringValue(country.name) ?? stringValue(team.country_name),
    countryCode: countryCodeValue(country.iso2 ?? country.code ?? team.country_code),
    logoUrl: stringValue(team.image_path)
  };
};
const venueFromSportmonks = (value: unknown): NormalizedVenue | null => {
  const venue = object(value);
  const id = providerId('sportmonks', 'venue', venue.id);
  const name = stringValue(venue.name);
  if (!id || !name) return null;
  const country = object(venue.country);
  const latitude = numberValue(venue.latitude);
  const longitude = numberValue(venue.longitude);
  const validCoordinates = latitude !== null && longitude !== null &&
    latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180;
  return {
    id, provider: 'sportmonks', providerVenueId: String(venue.id), name,
    city: stringValue(venue.city_name) ?? stringValue(object(venue.city).name),
    country: stringValue(country.name) ?? stringValue(venue.country_name),
    countryCode: countryCodeValue(country.iso2 ?? country.code ?? venue.country_code),
    address: stringValue(venue.address),
    latitude: validCoordinates ? latitude : null,
    longitude: validCoordinates ? longitude : null,
    capacity: numberValue(venue.capacity),
    surface: stringValue(venue.surface),
    imageUrl: stringValue(venue.image_path),
    coordinatesSource: validCoordinates ? 'sportmonks' : null
  };
};
const competitionFromSportmonks = (value: unknown): NormalizedCompetition | null => {
  const league = object(value);
  const id = providerId('sportmonks', 'competition', league.id);
  const name = stringValue(league.name);
  if (!id || !name) return null;
  const country = object(league.country);
  return {
    id, provider: 'sportmonks', providerCompetitionId: String(league.id), name,
    country: stringValue(country.name) ?? stringValue(league.country_name),
    countryCode: countryCodeValue(country.iso2 ?? country.code ?? league.country_code),
    logoUrl: stringValue(league.image_path)
  };
};
const currentScore = (scores: Dict[], participantId: string, location: 'home' | 'away'): number | null => {
  const ordered = [...scores].sort((a, b) => {
    const currentA = String(a.description ?? '').toUpperCase() === 'CURRENT' ? 1 : 0;
    const currentB = String(b.description ?? '').toUpperCase() === 'CURRENT' ? 1 : 0;
    return currentB - currentA;
  });
  for (const entry of ordered) {
    const score = object(entry.score);
    const scoreLocation = stringValue(score.participant)?.toLowerCase();
    const idMatches = String(entry.participant_id ?? '') === participantId;
    if (scoreLocation === location || idMatches) {
      const goals = numberValue(score.goals ?? entry.goals);
      if (goals !== null) return goals;
    }
  }
  return null;
};
export function normalizeSportmonksFixture(value: unknown, options: {
  retrievedAt?: Date; publicationApproved: boolean; sourceBaseUrl?: string; sourceUrl?: string;
}): NormalizedSportsFixture | null {
  const fixture = object(value);
  const matchId = stringValue(fixture.id);
  const startsAt = parseUtcDate(fixture.starting_at);
  const participants = array(fixture.participants);
  const homeRaw = participants.find(item => String(object(item.meta).location ?? '').toLowerCase() === 'home');
  const awayRaw = participants.find(item => String(object(item.meta).location ?? '').toLowerCase() === 'away');
  const homeTeam = teamFromSportmonks(homeRaw);
  const awayTeam = teamFromSportmonks(awayRaw);
  if (!matchId || !startsAt || !homeTeam || !awayTeam) return null;
  const retrievedAt = (options.retrievedAt ?? new Date()).toISOString();
  const sourceBase = (options.sourceBaseUrl ?? 'https://api.sportmonks.com/v3/football').replace(/\/$/, '');
  const source = options.sourceUrl || sourceBase + '/fixtures/' + matchId;
  const provenance: NormalizedTimelineEvent['provenance'] = {
    mode: 'provider', providerKey: 'sportmonks', providerRecordId: matchId, source, retrievedAt,
    verified: true, licenseReviewStatus: options.publicationApproved ? 'approved' : 'pending'
  };
  const venue = venueFromSportmonks(fixture.venue);
  const competition = competitionFromSportmonks(fixture.league);
  const state = object(fixture.state);
  const scores = array(fixture.scores);
  const stateName = stringValue(state.developer_name) ?? stringValue(state.name) ?? 'unknown';
  const stateCode = stateName.toUpperCase().replace(/[\s-]+/g, '_');
  const liveStates = new Set(['1H', '2H', 'HT', 'ET', 'BT', 'PEN', 'LIVE', 'INPLAY', '1ST_HALF', '2ND_HALF', 'FIRST_HALF', 'SECOND_HALF', 'HALF_TIME', 'HALFTIME', 'EXTRA_TIME', 'PENALTIES', 'BREAK', 'INTERRUPTED']);
  const finishedStates = new Set(['FT', 'AET', 'FT_PEN', 'FINISHED', 'FULL_TIME', 'AFTER_EXTRA_TIME', 'AFTER_PENALTIES']);
  const postponedStates = new Set(['POSTP', 'POSTPONED', 'SUSP', 'SUSPENDED']);
  const cancelledStates = new Set(['CANC', 'CANCELLED', 'ABANDONED', 'WO', 'WALKOVER']);
  const normalizedStatus = liveStates.has(stateCode) ? 'LIVE'
    : finishedStates.has(stateCode) ? 'REPLAY'
    : postponedStates.has(stateCode) ? 'POSTPONED'
    : cancelledStates.has(stateCode) ? 'CANCELLED'
    : 'UPCOMING';
  const timelineEvents: NormalizedTimelineEvent[] = array(fixture.events).flatMap(event => {
    const id = stringValue(event.id);
    if (!id) return [];
    const type = object(event.type);
    const minute = numberValue(event.minute);
    const title = stringValue(type.name) ?? stringValue(event.type_name) ?? stringValue(event.name) ?? 'Match event';
    const player = stringValue(event.player_name) ?? stringValue(object(event.player).display_name);
    const relatedPlayer = stringValue(event.related_player_name);
    const result = stringValue(event.result) ?? stringValue(event.addition);
    return [{
      id: 'sportmonks:event:' + id, phase: 'live', minute, title,
      description: [player, relatedPlayer, result].filter(Boolean).join(' · '),
      type: stringValue(type.name) ?? stringValue(event.type_name),
      source: 'Sportmonks', retrievedAt,
      provenance: { ...provenance, providerRecordId: matchId + ':event:' + id, source }
    }];
  });

  const lineups: NormalizedLineupPlayer[] = array(fixture.lineups).flatMap(row => {
    const player = object(row.player);
    const teamId = stringValue(row.participant_id ?? row.team_id);
    if (!teamId) return [];
    const playerId = stringValue(row.player_id ?? player.id);
    const recordId = stringValue(row.id) ?? (teamId + ':' + (playerId ?? 'unknown'));
    const playerStatistics: NormalizedPlayerStatistic[] = array(row.details).flatMap(detail => {
      const statisticType = object(detail.type);
      const data = object(detail.data);
      const typeId = stringValue(detail.type_id ?? statisticType.id);
      const name = stringValue(statisticType.name) ?? stringValue(detail.name);
      if (!name) return [];
      const rawValue = data.value ?? detail.value;
      const value = typeof rawValue === 'string' || typeof rawValue === 'number' || typeof rawValue === 'boolean'
        ? rawValue : null;
      const statisticRecordId = stringValue(detail.id) ?? (typeId ?? name);
      const providerRecordId = matchId + ':lineup:' + recordId + ':stat:' + statisticRecordId;
      return [{
        providerRecordId,
        typeId,
        code: stringValue(statisticType.code),
        developerName: stringValue(statisticType.developer_name),
        name,
        group: stringValue(statisticType.stat_group ?? statisticType.group),
        value,
        source: 'Sportmonks',
        retrievedAt,
        provenance: { ...provenance, providerRecordId, source }
      }];
    });
    return [{
      providerRecordId: matchId + ':lineup:' + recordId,
      teamId,
      playerId,
      playerName: stringValue(player.display_name) ?? stringValue(player.name),
      jerseyNumber: numberValue(row.jersey_number ?? player.jersey_number),
      position: stringValue(object(row.position).name) ?? stringValue(row.position_name),
      formationField: stringValue(row.formation_field),
      formationPosition: numberValue(row.formation_position),
      role: stringValue(object(row.type).name) ?? stringValue(row.type_name),
      statistics: playerStatistics,
      source: 'Sportmonks',
      retrievedAt,
      provenance: {
        ...provenance,
        providerRecordId: matchId + ':lineup:' + recordId,
        source
      }
    }];
  });

  const unavailablePlayers: NormalizedUnavailablePlayer[] = array(fixture.sidelined).flatMap(row => {
    const player = object(row.player);
    const sidelined = object(row.sideline ?? row.sidelined);
    const playerId = stringValue(row.player_id ?? player.id);
    const recordId = stringValue(row.id) ?? playerId;
    if (!recordId) return [];
    return [{
      providerRecordId: matchId + ':sidelined:' + recordId,
      teamId: stringValue(row.participant_id),
      playerId,
      playerName: stringValue(player.display_name) ?? stringValue(player.name),
      status: stringValue(sidelined.name) ?? stringValue(sidelined.developer_name),
      reason: stringValue(row.description) ?? stringValue(sidelined.description),
      expectedReturn: stringValue(row.end_date ?? row.expected_return),
      source: 'Sportmonks',
      retrievedAt,
      provenance: {
        ...provenance,
        providerRecordId: matchId + ':sidelined:' + recordId,
        source
      }
    }];
  });

  const teamStatistics: NormalizedTeamStatistic[] = array(fixture.statistics).flatMap(row => {
    const statisticType = object(row.type);
    const participantId = stringValue(row.participant_id ?? row.team_id);
    const participant = participants.find(item => String(item.id) === String(participantId));
    const participantName = stringValue(participant?.name);
    const typeId = stringValue(row.type_id ?? statisticType.id);
    const name = stringValue(statisticType.name) ?? stringValue(row.name);
    if (!participantId || !participantName || !name) return [];
    const data = object(row.data);
    const rawValue = data.value ?? row.value;
    const value = typeof rawValue === 'string' || typeof rawValue === 'number' || typeof rawValue === 'boolean'
      ? rawValue : null;
    const recordId = stringValue(row.id) ?? (participantId + ':' + (typeId ?? name));
    return [{
      providerRecordId: matchId + ':statistics:' + recordId,
      participantId,
      participantName,
      typeId,
      code: stringValue(statisticType.code),
      developerName: stringValue(statisticType.developer_name),
      group: stringValue(statisticType.stat_group ?? statisticType.group),
      name,
      value,
      source: 'Sportmonks',
      retrievedAt,
      provenance: {
        ...provenance,
        providerRecordId: matchId + ':statistics:' + recordId,
        source
      }
    }];
  });

  return {
    id: 'sportmonks:fixture:' + matchId, provider: 'sportmonks', providerMatchId: matchId,
    tournament: competition?.name ?? 'Football',
    competitionCountry: competition?.country ?? null,
    competitionCountryCode: competition?.countryCode ?? null,
    homeTeam, awayTeam, venue, competition, startsAt,
    status: normalizedStatus,
    homeScore: currentScore(scores, homeTeam.providerTeamId, 'home'),
    awayScore: currentScore(scores, awayTeam.providerTeamId, 'away'),
    timelineEvents, lineups, unavailablePlayers, teamStatistics, provenance, raw: fixture
  };
}
