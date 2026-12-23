import { test } from 'vitest'
import assert from 'node:assert/strict'
import { buildBracket, selectBracketWinner } from '../src/bracket'
import type { BracketSelections } from '../src/bracket'
import { buildConsolationBracket, reconcileConsolationSelections, selectConsolationWinner } from '../src/consolation'

test('advances main-bracket byes automatically', () => {
  const teams = [1, 2, 3, 4, 5]
  let selections = {}
  let bracket = buildBracket(teams, selections)
  assert.equal(bracket.rounds[0].filter(match => match.automatic).length, 3)

  selections = selectBracketWinner(teams, selections, '0-3', 4)
  selections = selectBracketWinner(teams, selections, '1-0', 1)
  selections = selectBracketWinner(teams, selections, '1-1', 3)
  selections = selectBracketWinner(teams, selections, '2-0', 1)
  bracket = buildBracket(teams, selections)
  assert.equal(bracket.champion, 1)
})

test('feeds each main round into the corresponding consolation round', () => {
  const teams = [1, 2, 3, 4, 5, 6, 7, 8]
  let mainSelections: BracketSelections = {}
  let consolationSelections: BracketSelections = {}
  let main = buildBracket(teams, mainSelections)
  let consolation = buildConsolationBracket(main)

  assert.deepEqual(consolation.rounds.map(round => round.length), [2, 2, 2, 1])
  assert.deepEqual(consolation.rounds[0].map(match => match.sources.map(source => source?.matchId)),
    [['0-0', '0-1'], ['0-2', '0-3']])
  assert.deepEqual(consolation.rounds[1].map(match => match.sources.map(source => source?.type)),
    [['consolation-winner', 'main-loser'], ['consolation-winner', 'main-loser']])

  for (const [match, winner] of [['0-0', 1], ['0-1', 3], ['0-2', 5], ['0-3', 7]] as const) {
    mainSelections = selectBracketWinner(teams, mainSelections, match, winner)
  }
  main = buildBracket(teams, mainSelections)
  consolation = buildConsolationBracket(main)
  assert.deepEqual(consolation.rounds[0].map(match => match.slots), [[2, 4], [6, 8]])
  consolationSelections = selectConsolationWinner(main, consolationSelections, '0-0', 2)
  consolationSelections = selectConsolationWinner(main, consolationSelections, '0-1', 6)

  const previous = buildConsolationBracket(main, consolationSelections)
  mainSelections = selectBracketWinner(teams, mainSelections, '1-0', 1)
  main = buildBracket(teams, mainSelections)
  assert.deepEqual(reconcileConsolationSelections(previous, main, consolationSelections), consolationSelections)
  consolation = buildConsolationBracket(main, consolationSelections)
  assert.deepEqual(consolation.rounds[1][0].slots, [2, 3])
  assert.deepEqual(consolation.rounds[1][1].slots, [6, undefined])
  consolationSelections = selectConsolationWinner(main, consolationSelections, '1-0', 2)

  mainSelections = selectBracketWinner(teams, mainSelections, '1-1', 5)
  main = buildBracket(teams, mainSelections)
  consolationSelections = selectConsolationWinner(main, consolationSelections, '1-1', 6)
  mainSelections = selectBracketWinner(teams, mainSelections, '2-0', 1)
  main = buildBracket(teams, mainSelections)
  consolation = buildConsolationBracket(main, consolationSelections)
  assert.deepEqual(consolation.rounds[2].map(match => match.slots), [[2, 6], [5, null]])
  consolationSelections = selectConsolationWinner(main, consolationSelections, '2-0', 2)
  consolationSelections = selectConsolationWinner(main, consolationSelections, '3-0', 5)
  assert.equal(buildConsolationBracket(main, consolationSelections).champion, 5)
  assert.equal(main.champion, 1)
})

test('retains unaffected consolation results when a main result changes', () => {
  const teams = [1, 2, 3, 4, 5, 6, 7, 8]
  let mainSelections: BracketSelections = {}
  for (const [match, winner] of [
    ['0-0', 1], ['0-1', 3], ['0-2', 5], ['0-3', 7], ['1-0', 1], ['1-1', 5], ['2-0', 1],
  ] as const) {
    mainSelections = selectBracketWinner(teams, mainSelections, match, winner)
  }
  const main = buildBracket(teams, mainSelections)
  let selections: BracketSelections = {}
  for (const [match, winner] of [
    ['0-0', 2], ['0-1', 6], ['1-0', 2], ['1-1', 6], ['2-0', 2], ['3-0', 2],
  ] as const) {
    selections = selectConsolationWinner(main, selections, match, winner)
  }
  const previous = buildConsolationBracket(main, selections)

  assert.deepEqual(selectConsolationWinner(main, selections, '0-0', 4), {
    '0-0': 4, '0-1': 6, '1-1': 6,
  })
  mainSelections = selectBracketWinner(teams, mainSelections, '0-0', 2)
  const changed = buildBracket(teams, mainSelections)
  assert.deepEqual(reconcileConsolationSelections(previous, changed, selections), { '0-1': 6, '1-1': 6 })
})

test('changing a main result clears only its downstream matches', () => {
  const teams = [1, 2, 3, 4]
  let selections = {}
  selections = selectBracketWinner(teams, selections, '0-0', 1)
  selections = selectBracketWinner(teams, selections, '0-1', 3)
  selections = selectBracketWinner(teams, selections, '1-0', 1)
  selections = selectBracketWinner(teams, selections, '0-0', 2)
  assert.deepEqual(selections, { '0-0': 2, '0-1': 3 })
  assert.deepEqual(buildBracket(teams, selections).rounds[1][0].slots, [2, 3])
})

test('rejects invalid results and waits for a single consolation entrant', () => {
  assert.throws(() => buildBracket([]), RangeError)
  assert.throws(() => buildBracket([1, 1]), RangeError)
  assert.throws(() => buildBracket([1, undefined, 1]), RangeError)
  assert.throws(() => selectBracketWinner([1, 2, 3], {}, '0-0', 1), RangeError)
  assert.throws(() => selectBracketWinner([1, 2], {}, '0-0', 3), RangeError)
  assert.throws(() => selectBracketWinner([1, undefined], {}, '0-0', 1), RangeError)
  assert.equal(buildBracket([undefined, undefined]).rounds[0][0].automatic, false)
  assert.deepEqual(buildBracket([2]), { rounds: [], champion: 2 })

  const pending = buildBracket([1, 2])
  assert.equal(buildConsolationBracket(pending).champion, undefined)
  assert.throws(() => selectConsolationWinner(pending, {}, '0-0', 2), RangeError)
  const completed = buildBracket([1, 2], { '0-0': 1 })
  assert.equal(buildConsolationBracket(completed).champion, 2)
})

test('every loser enters the correct round and both brackets finish for different team counts', () => {
  for (let count = 2; count <= 20; count++) {
    const teams = Array.from({ length: count }, (_, index) => index + 1)
    let mainSelections: BracketSelections = {}
    for (let played = 0; played < count - 1; played++) {
      const match = buildBracket(teams, mainSelections).rounds.flat().find(item =>
        !item.automatic && item.winner === undefined && item.slots.every(slot => typeof slot === 'number'))
      assert.ok(match, `Expected a playable main match for ${count} teams`)
      const winner = match.slots[0]
      assert.ok(typeof winner === 'number')
      mainSelections = selectBracketWinner(teams, mainSelections, match.id, winner)
    }

    const main = buildBracket(teams, mainSelections)
    assert.ok(typeof main.champion === 'number')
    let consolationSelections: BracketSelections = {}
    let consolation = buildConsolationBracket(main)
    const losers: number[] = []
    for (const [roundIndex, mainRound] of main.rounds.entries()) {
      const expected = mainRound.filter(match => !match.automatic)
      const sources = consolation.rounds[roundIndex].flatMap(match =>
        match.sources.filter(source => source?.type === 'main-loser'))
      assert.deepEqual(sources.map(source => source?.matchId).sort(), expected.map(match => match.id).sort())
      for (const match of expected) {
        const loser = match.slots.find(team => team !== match.winner)
        assert.ok(typeof loser === 'number')
        losers.push(loser)
      }
    }
    assert.equal(new Set(losers).size, count - 1)
    assert.deepEqual([...losers, main.champion].sort((a, b) => a - b), teams)

    while (consolation.champion === undefined) {
      const match = consolation.rounds.flat().find(item =>
        !item.automatic && item.winner === undefined && item.slots.every(slot => typeof slot === 'number'))
      assert.ok(match, `Expected a playable consolation match for ${count} teams`)
      const winner = match.slots[0]
      assert.ok(typeof winner === 'number')
      consolationSelections = selectConsolationWinner(main, consolationSelections, match.id, winner)
      consolation = buildConsolationBracket(main, consolationSelections)
    }
    for (const [roundIndex, round] of consolation.rounds.entries()) {
      for (const match of round) {
        for (const [slotIndex, source] of match.sources.entries()) {
          if (!source) {
            assert.equal(match.slots[slotIndex], null)
          } else if (source.type === 'main-loser') {
            const origin = main.rounds[roundIndex].find(item => item.id === source.matchId)
            assert.ok(origin)
            assert.equal(match.slots[slotIndex], origin.slots.find(team => team !== origin.winner))
          } else {
            const origin = consolation.rounds[roundIndex - 1].find(item => item.id === source.matchId)
            assert.ok(origin)
            assert.equal(match.slots[slotIndex], origin.winner)
          }
        }
      }
    }
    assert.ok(losers.includes(consolation.champion))
  }
})
