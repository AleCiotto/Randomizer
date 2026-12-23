import { test } from 'vitest'
import assert from 'node:assert/strict'
import { createBalancedTeams, createSeededTeams, createTeams } from '../src/teams'

test('shuffles players without changing the input and distributes them evenly', () => {
  const players = ['Alex', 'Sam', 'Taylor', 'Jordan', 'Morgan']
  const teams = createTeams(players, 2, () => 0)

  assert.deepEqual(teams, [['Sam', 'Jordan', 'Alex'], ['Taylor', 'Morgan']])
  assert.deepEqual(players, ['Alex', 'Sam', 'Taylor', 'Jordan', 'Morgan'])
  assert.deepEqual(teams.map(team => team.length), [3, 2])
})

test('keeps duplicate names as separate players', () => {
  assert.deepEqual(createTeams(['Alex', 'Alex'], 2, () => 0), [['Alex'], ['Alex']])
})

test('rejects invalid team counts', () => {
  for (const count of [0, -1, 1.5, 3, NaN]) {
    assert.throws(() => createTeams(['Alex', 'Sam'], count), RangeError)
  }
  assert.throws(() => createTeams([], 1), RangeError)
})

test('balances scores while keeping team sizes even', () => {
  const players = [5, 5, 1, 1].map((score, id) => ({ id, score }))
  const teams = createBalancedTeams(players, 2, () => 0)
  assert.deepEqual(teams.map(team => team.reduce((sum, player) => sum + player.score, 0)), [6, 6])
  assert.deepEqual(players.map(player => player.score), [5, 5, 1, 1])

  const uneven = createBalancedTeams(Array.from({ length: 10 }, (_, id) => ({ id, score: 3 })), 3, () => 0)
  assert.deepEqual(uneven.map(team => team.length).sort(), [3, 3, 4])
  assert.equal(new Set(uneven.flat().map(player => player.id)).size, 10)
  assert.throws(() => createBalancedTeams([{ score: 0 }], 1), RangeError)
  assert.throws(() => createBalancedTeams([{ score: 2.5 }], 1), RangeError)
})

test('distributes excess seeded players and keeps team sizes even', () => {
  const players = Array.from({ length: 8 }, (_, id) => ({ id, seeded: id < 5 }))
  const teams = createSeededTeams(players, 3, () => 0)
  assert.deepEqual(teams.map(team => team.filter(player => player.seeded).length).sort(), [1, 2, 2])
  assert.deepEqual(teams.map(team => team.length).sort(), [2, 3, 3])
  assert.equal(new Set(teams.flat().map(player => player.id)).size, players.length)
})

test('advanced strategies keep every player and balanced team sizes for different counts', () => {
  for (let count = 1; count <= 20; count++) {
    const players = Array.from({ length: count }, (_, id) => ({ id, score: id % 5 + 1, seeded: id % 2 === 0 }))
    for (let teamCount = 1; teamCount <= count; teamCount++) {
      for (const teams of [
        createBalancedTeams(players, teamCount, () => 0),
        createSeededTeams(players, teamCount, () => 0),
      ]) {
        const sizes = teams.map(team => team.length)
        assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1)
        assert.deepEqual(teams.flat().map(player => player.id).sort((a, b) => a - b), players.map(player => player.id))
      }
      const seeds = createSeededTeams(players, teamCount, () => 0)
        .map(team => team.filter(player => player.seeded).length)
      assert.ok(Math.max(...seeds) - Math.min(...seeds) <= 1)
    }
  }
})
