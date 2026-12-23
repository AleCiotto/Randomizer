import { test } from 'vitest'
import assert from 'node:assert/strict'
import { getTeamName, validateTeamName } from '../src/teamNames'
import { useTeamGenerator } from '../src/useTeamGenerator'

test('validates team names and rejects invalid team IDs', () => {
  const names = ['Team 1', 'Blue']
  assert.equal(validateTeamName(names, 1, '   '), 'Enter a team name.')
  assert.equal(validateTeamName(names, 1, '  bLuE  '), 'Team names must be unique.')
  assert.equal(validateTeamName(names, 2, '  BLUE  '), '')
  assert.equal(validateTeamName(names, 1, 'Red'), '')
  for (const id of [0, -1, 1.5, 3, NaN]) {
    assert.throws(() => getTeamName(names, id), RangeError)
    assert.throws(() => validateTeamName(names, id, 'Red'), RangeError)
  }
})

test('saves valid names and preserves them by team number on regeneration', () => {
  const generator = useTeamGenerator()
  generator.updatePlayer(1, 'Alex')
  generator.updatePlayer(2, 'Sam')
  generator.teamCount.value = '2'
  generator.generateTeams()
  assert.deepEqual(generator.teamNames.value, ['Team 1', 'Team 2'])

  generator.renameTeam(2, ' Alpha ')
  generator.renameTeam(1, ' Team 2 ')
  assert.deepEqual(generator.teamNames.value, ['Team 2', 'Alpha'])
  assert.throws(() => generator.renameTeam(1, ' alpha '), RangeError)
  assert.throws(() => generator.renameTeam(1, '  '), RangeError)
  assert.deepEqual(generator.teamNames.value, ['Team 2', 'Alpha'])
  generator.generateTeams()
  assert.deepEqual(generator.teamNames.value, ['Team 2', 'Alpha'])

  generator.teamCount.value = '1'
  generator.generateTeams()
  assert.deepEqual(generator.teamNames.value, ['Team 2'])
  generator.teamCount.value = '2'
  generator.generateTeams()
  assert.deepEqual(generator.teamNames.value, ['Team 2', 'Team 2 (2)'])
})
