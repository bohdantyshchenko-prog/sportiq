import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const source = fs.readFileSync('match-intelligence-v69.js', 'utf8');
new vm.Script(source, { filename: 'match-intelligence-v69.js' });

const window = {
  NOVIQ: {
    state: { language: 'en' },
    util: { escape: value => String(value == null ? '' : value).replace(/[&<>'"]/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    }[char])) }
  }
};
const document = { body: null, addEventListener() {}, querySelectorAll() { return []; } };
vm.runInNewContext(source, { window, document });

const lab = window.NOVIQ.matchLab;
assert.equal(lab.version, '6.9.0');
const anchoredWindow = JSON.parse(JSON.stringify(lab.getHistoryWindow('2026-11-30T20:00:00.000Z')));
assert.deepEqual(anchoredWindow, { dateFrom: '2026-10-31', dateTo: '2026-11-30' });
assert.equal(typeof lab.contextualForm, 'function');
assert.equal(typeof lab.aggregateTeamStatistics, 'function');
assert.equal(typeof lab.aggregatePlayers, 'function');

const provenance = id => ({
  mode: 'provider', providerKey: 'sportmonks', providerRecordId: id,
  source: 'https://provider.example/fixtures/' + id,
  retrievedAt: '2026-12-01T12:00:00.000Z',
  verified: true, licenseReviewStatus: 'approved'
});
const unapproved = id => Object.assign({}, provenance(id), { licenseReviewStatus: 'pending' });
const playerStat = (id, code, developerName, name, value) => ({
  providerRecordId: id, code, developerName, name, typeId: id, group: 'overall',
  value, source: 'Sportmonks', retrievedAt: '2026-12-01T12:00:00.000Z',
  provenance: provenance(id)
});
const fixture = (id, date, homeId, awayId, homeScore, awayScore, options = {}) => {
  const source = provenance(id);
  const teamStatistics = [
    {
      providerRecordId: id + ':home-possession', participantId: homeId,
      typeId: '1', code: 'ball-possession', developerName: 'BALL_POSSESSION',
      group: 'overall', name: 'Ball Possession', value: options.homePossession ?? 55,
      provenance: source
    },
    {
      providerRecordId: id + ':away-possession', participantId: awayId,
      typeId: '1', code: 'ball-possession', developerName: 'BALL_POSSESSION',
      group: 'overall', name: 'Ball Possession', value: options.awayPossession ?? 45,
      provenance: source
    }
  ];
  const lineups = [];
  if (options.player !== false) {
    const playerTeamId = homeId === 'team-a' || awayId === 'team-a' ? 'team-a' : homeId;
    lineups.push({
      providerRecordId: id + ':lineup-101', teamId: playerTeamId, playerId: 'player-101',
      playerName: 'Sample Midfielder', jerseyNumber: 8, position: 'CM',
      formationField: 'M', formationPosition: 8, role: 'Starting XI',
      provenance: source,
      statistics: [
        playerStat(id + ':minutes', 'minutes', 'MINUTES_PLAYED', 'Minutes Played', options.minutes ?? 90),
        playerStat(id + ':rating', 'rating', 'RATING', 'Rating', options.rating ?? 7.5),
        playerStat(id + ':goals', 'goals', 'GOALS', 'Goals', options.goals ?? 0),
        playerStat(id + ':xg', 'xg', 'EXPECTED_GOALS', 'Expected Goals', options.xg ?? 0),
        playerStat(id + ':xa', 'xa', 'EXPECTED_ASSISTS', 'Expected Assists', options.xa ?? 0),
        playerStat(id + ':key-passes', 'key_passes', 'KEY_PASSES', 'Key Passes', options.keyPasses ?? 2),
        playerStat(id + ':pass-accuracy', 'pass_accuracy', 'PASS_ACCURACY', 'Pass Accuracy', options.passAccuracy ?? 80),
        playerStat(id + ':passes', 'passes', 'PASSES', 'Passes', options.passes ?? 35),
        playerStat(id + ':aerial-duels', 'aerial_duels_won', 'AERIAL_DUELS_WON', 'Aerial Duels Won', options.aerialDuelsWon ?? 2),
        playerStat(id + ':recoveries', 'recoveries', 'BALL_RECOVERIES', 'Ball Recoveries', options.recoveries ?? 4)
      ]
    });
  }
  return {
    id, status: 'REPLAY', startsAt: date + 'T18:00:00.000Z',
    home: homeId, away: awayId, homeScore, awayScore,
    homeTeamRef: { id: 'db-' + homeId, providerTeamId: homeId, name: homeId },
    awayTeamRef: { id: 'db-' + awayId, providerTeamId: awayId, name: awayId },
    competitionId: 'competition-1', competition: 'Sample League',
    provenance: source, teamStatistics, lineups
  };
};

const selectedKickoff = '2026-11-30T17:00:00.000Z';
const laterSameDay = fixture('later-same-day', '2026-11-30', 'team-a', 'late-opponent', 4, 0);
const selectedFixture = fixture('selected-fixture', '2026-11-30', 'team-a', 'selected-opponent', 0, 0);
selectedFixture.startsAt = selectedKickoff;
const matches = [
  fixture('a1', '2026-11-10', 'team-a', 'opponent-1', 2, 1, { homePossession: 55, minutes: 90, rating: 7.5, goals: 1, xg: 0.2, xa: 0.05, passAccuracy: 82 }),
  fixture('a2', '2026-11-14', 'opponent-2', 'team-a', 0, 1, { awayPossession: 60, minutes: 80, rating: 8.1, goals: 2, xg: 0.3, xa: 0.1, passAccuracy: 84 }),
  fixture('a3', '2026-11-18', 'team-a', 'opponent-3', 1, 1, { homePossession: 58, minutes: 90, rating: 7.8, xg: 0.1, xa: 0.2, passAccuracy: 83 }),
  fixture('a4', '2026-11-22', 'opponent-4', 'team-a', 2, 0, { awayPossession: 51, minutes: 70, rating: 7.2, xg: 0.1, xa: 0.05, passAccuracy: 81 }),
  fixture('a5', '2026-11-26', 'team-a', 'opponent-5', 3, 0, { homePossession: 62, minutes: 90, rating: 8.4, xg: 0.3, xa: 0.1, passAccuracy: 85 }),
  fixture('o1', '2026-11-02', 'opponent-1', 'rival-1', 2, 0, { player: false }),
  fixture('o2', '2026-11-05', 'opponent-1', 'rival-2', 1, 1, { player: false }),
  fixture('o3', '2026-11-07', 'opponent-1', 'rival-3', 0, 1, { player: false }),
  fixture('o4', '2026-11-12', 'opponent-1', 'rival-4', 1, 0, { player: false }),
  laterSameDay,
  selectedFixture
];

const form = lab.contextualForm(matches, 'team-a', 'Team A', selectedKickoff);
assert.equal(form.count, 5);
assert.equal(form.record, '3-1-1');
assert.equal(form.games[form.games.length - 1].opponent, 'opponent-1');
assert.equal(form.games[form.games.length - 1].opponentForm.games, 3);
assert.ok(form.games.every(game => Date.parse(game.date) < Date.parse(selectedKickoff)), 'form must exclude selected and later fixtures');
assert.ok(Math.abs(form.games[form.games.length - 1].opponentForm.ppg - 4 / 3) < 0.001,
  'opponent PPG should exclude the direct fixture and use same-competition completed matches');

const teamAStats = lab.aggregateTeamStatistics(matches, 'team-a', 'competition-1', selectedKickoff);
const possession = teamAStats.find(item => item.key === 'ball-possession');
assert.ok(possession);
assert.equal(possession.count, 5);
assert.ok(Math.abs(possession.average - 57.2) < 0.001);

const teamOpponentStats = lab.aggregateTeamStatistics(matches, 'opponent-1', 'competition-1', selectedKickoff);
assert.ok(teamOpponentStats.some(item => item.key === 'ball-possession'));

const players = lab.aggregatePlayers(matches, 'team-a', selectedKickoff);
assert.equal(players.length, 1);
assert.equal(players[0].name, 'Sample Midfielder');
assert.equal(players[0].appearances, 5);
assert.equal(players[0].starts, 5);
assert.equal(players[0].metrics.minutes, 420);
assert.equal(players[0].metrics.goals, 3);
assert.ok(Math.abs(players[0].metrics.rating - 7.8) < 0.001);
assert.ok(Math.abs(players[0].metrics.expectedGoals - 1) < 0.001);
assert.ok(Math.abs(players[0].metrics.expectedAssists - 0.5) < 0.001);
assert.equal(players[0].metrics.keyPasses, 10);
assert.equal(players[0].metrics.passes, 175);
assert.ok(Math.abs(players[0].metrics.passAccuracy - 83) < 0.001);
assert.equal(players[0].metrics.aerialDuelsWon, 10);
assert.equal(players[0].metrics.recoveries, 20);

const pendingMatch = fixture('pending', '2026-11-28', 'team-a', 'opponent-6', 3, 0);
pendingMatch.provenance = unapproved('pending');
pendingMatch.teamStatistics.forEach(item => { item.provenance = unapproved(item.providerRecordId); });
pendingMatch.lineups.forEach(player => {
  player.provenance = unapproved(player.providerRecordId);
  player.statistics.forEach(stat => { stat.provenance = unapproved(stat.providerRecordId); });
});
assert.equal(lab.contextualForm([pendingMatch], 'team-a', 'Team A').count, 0);
assert.equal(lab.aggregatePlayers([pendingMatch], 'team-a').length, 0);
assert.equal(lab.approved(unapproved('not-approved')), false);

console.log('VELQOR 6.9 Match Intelligence tests passed.');
