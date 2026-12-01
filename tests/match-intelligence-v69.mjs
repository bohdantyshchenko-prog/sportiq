import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const source = fs.readFileSync('match-intelligence-v69.js', 'utf8');
new vm.Script(source, { filename: 'match-intelligence-v69.js' });

const window = {
  NOVIQ: {
    state: { language: 'en' },
    util: {
      escape: value => String(value == null ? '' : value).replace(/[&<>'"]/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
      }[char]))
    }
  }
};
const document = { body: null, addEventListener() {}, querySelectorAll() { return []; } };
vm.runInNewContext(source, { window, document });

const lab = window.NOVIQ.matchLab;
assert.equal(lab.version, '6.9.0');

const anchor = '2026-11-22T18:00:00.000Z';
assert.deepEqual(
  JSON.parse(JSON.stringify(lab.getHistoryWindow(anchor))),
  { dateFrom: '2026-10-23', dateTo: '2026-11-22' }
);

const provenance = id => ({
  mode: 'provider',
  providerKey: 'sportmonks',
  providerRecordId: id,
  source: 'https://provider.example/fixtures/' + id,
  retrievedAt: '2026-12-01T12:00:00.000Z',
  verified: true,
  licenseReviewStatus: 'approved'
});
const unapproved = id => Object.assign({}, provenance(id), { licenseReviewStatus: 'pending' });

const playerStat = (fixtureId, code, developerName, name, value) => ({
  providerRecordId: fixtureId + ':' + code,
  typeId: code,
  code,
  developerName,
  group: 'overall',
  name,
  value,
  source: 'Sportmonks',
  retrievedAt: '2026-12-01T12:00:00.000Z',
  provenance: provenance(fixtureId + ':' + code)
});

const fixture = (id, date, homeId, awayId, homeScore, awayScore, options = {}) => {
  const source = provenance(id);
  const teamStatistics = [
    {
      providerRecordId: id + ':home-possession',
      participantId: homeId,
      typeId: '1',
      code: 'ball-possession',
      developerName: 'BALL_POSSESSION',
      group: 'overall',
      name: 'Ball Possession',
      value: options.homePossession ?? 55,
      provenance: source
    },
    {
      providerRecordId: id + ':away-possession',
      participantId: awayId,
      typeId: '1',
      code: 'ball-possession',
      developerName: 'BALL_POSSESSION',
      group: 'overall',
      name: 'Ball Possession',
      value: options.awayPossession ?? 45,
      provenance: source
    }
  ];
  const lineups = [];
  if (options.player !== false) {
    const playerTeamId = homeId === 'team-a' || awayId === 'team-a' ? 'team-a' : homeId;
    const playerStats = [
      playerStat(id, 'minutes', 'MINUTES_PLAYED', 'Minutes Played', options.minutes ?? 90),
      playerStat(id, 'rating', 'RATING', 'Rating', options.rating ?? 7.5),
      playerStat(id, 'goals', 'GOALS', 'Goals', options.goals ?? 0),
      playerStat(id, 'expected_goals', 'EXPECTED_GOALS', 'Expected Goals', options.xg ?? 0),
      playerStat(id, 'expected_assists', 'EXPECTED_ASSISTS', 'Expected Assists', options.xa ?? 0),
      playerStat(id, 'key_passes', 'KEY_PASSES', 'Key Passes', options.keyPasses ?? 0),
      playerStat(id, 'shots_on_target', 'SHOTS_ON_TARGET', 'Shots on Target', options.shotsOnTarget ?? 0),
      playerStat(id, 'pass_accuracy', 'PASS_ACCURACY', 'Pass Accuracy', options.passAccuracy ?? 80),
      playerStat(id, 'passes', 'PASSES', 'Passes', options.passes ?? 40),
      playerStat(id, 'aerial_duels_won', 'AERIAL_DUELS_WON', 'Aerial Duels Won', options.aerialDuelsWon ?? 1),
      playerStat(id, 'recoveries', 'BALL_RECOVERIES', 'Ball Recoveries', options.recoveries ?? 2)
    ];
    lineups.push({
      providerRecordId: id + ':lineup-101',
      teamId: playerTeamId,
      playerId: 'player-101',
      playerName: 'Sample Midfielder',
      jerseyNumber: 8,
      position: 'CM',
      formationField: 'M',
      formationPosition: 8,
      role: 'Starting XI',
      provenance: source,
      statistics: playerStats
    });
  }
  return {
    id,
    status: 'REPLAY',
    startsAt: date + 'T18:00:00.000Z',
    home: homeId,
    away: awayId,
    homeScore,
    awayScore,
    homeTeamRef: { id: 'db-' + homeId, providerTeamId: homeId, name: homeId },
    awayTeamRef: { id: 'db-' + awayId, providerTeamId: awayId, name: awayId },
    competitionId: options.competitionId ?? 'competition-1',
    competition: options.competition ?? 'Sample League',
    provenance: source,
    teamStatistics,
    lineups
  };
};

const matches = [
  // The opponent's pre-match record is 1W-1D-1L = 4 points from 3 games.
  fixture('opp-old-1', '2026-10-25', 'opponent-1', 'rival-1', 2, 0, { player: false }),
  fixture('opp-old-2', '2026-10-27', 'opponent-1', 'rival-2', 1, 1, { player: false }),
  fixture('opp-old-3', '2026-10-30', 'rival-3', 'opponent-1', 1, 0, { player: false }),

  fixture('team-old-outside-window', '2026-10-20', 'team-a', 'old-rival', 4, 0, {
    homePossession: 100, minutes: 90, rating: 10, goals: 4, xg: 4, player: true
  }),

  fixture('a1', '2026-11-02', 'team-a', 'opponent-1', 2, 1, {
    homePossession: 55, minutes: 90, rating: 7.5, goals: 1, xg: 0.4, xa: 0.2,
    keyPasses: 2, shotsOnTarget: 1, passAccuracy: 82
  }),
  fixture('opp-after-a1', '2026-11-08', 'opponent-1', 'rival-4', 3, 0, {
    player: false
  }),
  fixture('a2', '2026-11-06', 'opponent-2', 'team-a', 0, 1, {
    awayPossession: 60, minutes: 80, rating: 8.1, goals: 2, xg: 0.6, xa: 0.3,
    keyPasses: 3, shotsOnTarget: 2, passAccuracy: 86
  }),
  fixture('a3', '2026-11-10', 'team-a', 'opponent-3', 1, 1, {
    homePossession: 58, minutes: 90, rating: 7.8, xg: 0.1, xa: 0.1,
    keyPasses: 1, shotsOnTarget: 0, passAccuracy: 80
  }),
  fixture('a4', '2026-11-14', 'opponent-4', 'team-a', 2, 0, {
    awayPossession: 51, minutes: 70, rating: 7.2, xg: 0, xa: 0.1,
    keyPasses: 0, shotsOnTarget: 0, passAccuracy: 88
  }),
  fixture('a5', '2026-11-18', 'team-a', 'opponent-5', 3, 0, {
    homePossession: 62, minutes: 90, rating: 8.4, xg: 0.9, xa: 0.3,
    keyPasses: 4, shotsOnTarget: 2, passAccuracy: 84
  }),

  // Same date but after the selected kickoff, the selected fixture, and a later date
  // must not leak into pre-match form, player totals, or team comparisons.
  Object.assign(fixture('same-day-later', '2026-11-22', 'team-a', 'opponent-7', 4, 0, {
    homePossession: 100, minutes: 90, rating: 10, goals: 4, xg: 4, player: true
  }), { startsAt: '2026-11-22T21:00:00.000Z' }),
  fixture('selected-fixture', '2026-11-22', 'team-a', 'opponent-6', 0, 0, {
    homePossession: 100, minutes: 90, rating: 10, goals: 4, xg: 4, player: true
  }),
  fixture('future-fixture', '2026-11-24', 'team-a', 'future-opponent', 4, 0, {
    homePossession: 100, minutes: 90, rating: 10, goals: 4, xg: 4, player: true
  }),

];
const otherCompetitionMatch = fixture('other-competition', '2026-11-12', 'team-a', 'other-league-opponent', 1, 0, {
  competitionId: 'competition-2', competition: 'Other League',
  homePossession: 100, minutes: 90, rating: 10, goals: 4, xg: 4, player: false
});

const a3 = matches.find(match => match.id === 'a3');
a3.lineups[0].statistics = a3.lineups[0].statistics.filter(stat => stat.code !== 'expected_assists');
const a1 = matches.find(match => match.id === 'a1');
a1.lineups.push({
  providerRecordId: 'a1:lineup-played-sub', teamId: 'team-a', playerId: 'played-sub',
  playerName: 'Used Substitute', position: 'FW', role: 'Substitute',
  provenance: provenance('a1:lineup-played-sub'),
  statistics: [playerStat('played-sub', 'minutes', 'MINUTES_PLAYED', 'Minutes Played', 12)]
});
a1.lineups.push({
  providerRecordId: 'a1:lineup-unused-sub', teamId: 'team-a', playerId: 'unused-sub',
  playerName: 'Unused Substitute', position: 'FW', role: 'Substitute',
  provenance: provenance('a1:lineup-unused-sub'),
  statistics: [playerStat('unused-sub', 'minutes', 'MINUTES_PLAYED', 'Minutes Played', 0)]
});

const form = lab.contextualForm(matches, 'team-a', 'Team A', anchor);
assert.equal(form.count, 5, 'only five completed matches before the selected kickoff and inside the 31-day window');
assert.equal(form.record, '3-1-1');
assert.equal(form.games[0].id, 'a5', 'form is newest-first');
assert.equal(form.games[form.games.length - 1].id, 'a1', 'the oldest sampled match is still inside the window');
assert.equal(form.games[form.games.length - 1].opponent, 'opponent-1');
assert.equal(form.games[form.games.length - 1].opponentForm.games, 3);
assert.ok(Math.abs(form.games[form.games.length - 1].opponentForm.ppg - 4 / 3) < 0.001,
  'opponent PPG must use only same-competition games before the historical fixture, excluding later results');
assert.equal(form.games[0].rest, 4, 'rest gap is computed between consecutive team appearances');

const teamAStats = lab.aggregateTeamStatistics(
  matches.concat(otherCompetitionMatch), 'team-a', 'competition-1', anchor, 'selected-fixture'
);
const possession = teamAStats.find(item => item.key === 'ball-possession');
assert.ok(possession);
assert.equal(possession.count, 5, 'team comparison excludes old, later, selected and other-competition fixtures');
assert.ok(Math.abs(possession.average - 57.2) < 0.001);

const players = lab.aggregatePlayers(matches, 'team-a', anchor);
assert.equal(players.length, 2, 'played substitute is included; zero-minute unused substitute is excluded');
assert.equal(players[0].name, 'Sample Midfielder');
const substitute = players.find(player => player.id === 'played-sub');
assert.equal(substitute.appearances, 1);
assert.equal(substitute.starts, 0);
assert.equal(substitute.metrics.minutes, 12);
assert.equal(players.some(player => player.id === 'unused-sub'), false);
assert.equal(players[0].appearances, 5);
assert.equal(players[0].starts, 5);
assert.equal(players[0].metrics.minutes, 420);
assert.equal(players[0].metrics.goals, 3);
assert.ok(Math.abs(players[0].metrics.rating - 7.8) < 0.001);
assert.ok(Math.abs(players[0].metrics.expectedGoals - 2.0) < 0.001);
assert.ok(Math.abs(players[0].metrics.expectedAssists - 0.9) < 0.001);
assert.equal(players[0].metricSamples.expectedAssists, 4, 'missing xA remains absent and exposes a four-match sample');
assert.equal(players[0].metrics.keyPasses, 10);
assert.equal(players[0].metrics.shotsOnTarget, 5);
assert.equal(players[0].metrics.passes, 200);
assert.equal(players[0].metrics.aerialDuelsWon, 5);
assert.equal(players[0].metrics.recoveries, 10);
assert.equal(players[0].metrics.passAccuracy, 84);
assert.equal(players[0].metricSamples.passAccuracy, 5);
assert.equal(players[0].metricSamples.expectedGoals, 5);

const pendingMatch = fixture('pending', '2026-11-21', 'team-a', 'opponent-8', 3, 0);
pendingMatch.provenance = unapproved('pending');
pendingMatch.teamStatistics.forEach(item => { item.provenance = unapproved(item.providerRecordId); });
pendingMatch.lineups.forEach(player => {
  player.provenance = unapproved(player.providerRecordId);
  player.statistics.forEach(stat => { stat.provenance = unapproved(stat.providerRecordId); });
});
assert.equal(lab.contextualForm([pendingMatch], 'team-a', 'Team A', anchor).count, 0);
assert.equal(lab.aggregatePlayers([pendingMatch], 'team-a', anchor).length, 0);
assert.equal(lab.approved(unapproved('not-approved')), false);

console.log('VELQOR 6.9 Match Intelligence tests passed.');
