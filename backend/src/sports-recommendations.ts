export interface RecommendationTeam { name: string; }
export interface RecommendationVenue { name: string; city: string | null; latitude: number | null; longitude: number | null; }
export interface RecommendationMatch {
  id: string; homeTeam: RecommendationTeam; awayTeam: RecommendationTeam; startsAt: Date;
  status: string; tournament: string; competitionCountryCode: string | null; venue: RecommendationVenue | null;
}
export interface RecommendationContext {
  favoriteTeam?: string | null; countryCode?: string | null; latitude?: number | null;
  longitude?: number | null; radiusKm?: number;
}
export interface MatchRecommendation {
  match: RecommendationMatch; score: number; distanceKm: number | null;
  reasonCodes: Array<'favorite-team' | 'country' | 'near-venue'>;
}
const rad = (degrees: number) => degrees * Math.PI / 180;
export function haversineKm(origin: { latitude: number; longitude: number }, destination: { latitude: number; longitude: number }): number {
  const dLat = rad(destination.latitude - origin.latitude);
  const dLon = rad(destination.longitude - origin.longitude);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(origin.latitude)) * Math.cos(rad(destination.latitude)) * Math.sin(dLon / 2) ** 2;
  return 6371.0088 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
const normalName = (value: string) => value.normalize('NFKC').toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
export function rankMatchRecommendations(matches: RecommendationMatch[], context: RecommendationContext, limit = 10): MatchRecommendation[] {
  const favorite = normalName(context.favoriteTeam ?? '');
  const countryCode = String(context.countryCode ?? '').toUpperCase();
  const hasCoordinates = Number.isFinite(context.latitude) && Number.isFinite(context.longitude) &&
    Number(context.latitude) >= -90 && Number(context.latitude) <= 90 &&
    Number(context.longitude) >= -180 && Number(context.longitude) <= 180;
  const radiusKm = Math.max(1, Math.min(500, Number(context.radiusKm) || 100));
  const origin = hasCoordinates ? { latitude: Number(context.latitude), longitude: Number(context.longitude) } : null;
  return matches.flatMap(match => {
    const reasonCodes: MatchRecommendation['reasonCodes'] = [];
    let score = 0;
    const home = normalName(match.homeTeam.name);
    const away = normalName(match.awayTeam.name);
    if (favorite && (home.includes(favorite) || favorite.includes(home) || away.includes(favorite) || favorite.includes(away))) {
      reasonCodes.push('favorite-team');
      score += 100;
    }
    if (countryCode && match.competitionCountryCode?.toUpperCase() === countryCode) {
      reasonCodes.push('country');
      score += 60;
    }
    let distanceKm: number | null = null;
    const venue = match.venue;
    if (origin && venue && Number.isFinite(venue.latitude) && Number.isFinite(venue.longitude)) {
      distanceKm = haversineKm(origin, { latitude: Number(venue.latitude), longitude: Number(venue.longitude) });
      if (distanceKm <= radiusKm) {
        reasonCodes.push('near-venue');
        score += Math.round(50 * (1 - distanceKm / radiusKm));
      }
    }
    if (!score) return [];
    return [{ match, score, distanceKm: distanceKm === null ? null : Math.round(distanceKm * 10) / 10, reasonCodes }];
  }).sort((a, b) => b.score - a.score ||
    (a.distanceKm ?? Number.POSITIVE_INFINITY) - (b.distanceKm ?? Number.POSITIVE_INFINITY) ||
    a.match.startsAt.getTime() - b.match.startsAt.getTime()
  ).slice(0, Math.max(1, Math.min(50, limit)));
}
