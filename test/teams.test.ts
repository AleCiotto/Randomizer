import test from 'node:test'
import assert from 'node:assert/strict'
import { createTeams } from '../src/teams'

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
