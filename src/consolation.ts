import { makeBracketMatch, selectableMatch } from './bracket'
import type { Bracket, BracketMatch, BracketSelections, BracketSlot, BracketSource } from './bracket'

interface ConsolationMatch extends BracketMatch {
  sources: [BracketSource | null, BracketSource | null]
}

interface ConsolationBracket extends Bracket {
  rounds: ConsolationMatch[][]
}

export function buildConsolationBracket(main: Bracket, selections: BracketSelections = {}): ConsolationBracket {
  const mainMatches = new Map(main.rounds.flat().map(match => [match.id, match]))
  const rounds: ConsolationMatch[][] = []
  let previous: ConsolationMatch[] = []

  for (let round = 0; round < main.rounds.length || previous.length > 1; round++) {
    const previousMatches = new Map(previous.map(match => [match.id, match]))
    const advancing: BracketSource[] = previous.map(match => ({ type: 'consolation-winner', matchId: match.id }))
    const incoming: BracketSource[] = (main.rounds[round] ?? [])
      .filter(match => !match.automatic)
      .map(match => ({ type: 'main-loser', matchId: match.id }))
    const bye = (advancing.length + incoming.length) % 2 ? incoming.pop() ?? advancing.pop() : undefined
    const pairs: [BracketSource | null, BracketSource | null][] = []

    while (advancing.length && incoming.length) pairs.push([advancing.shift()!, incoming.shift()!])
    while (advancing.length >= 2) pairs.push([advancing.shift()!, advancing.shift()!])
    while (incoming.length >= 2) pairs.push([incoming.shift()!, incoming.shift()!])
    if (bye) pairs.push([bye, null])

    const resolve = (source: BracketSource | null): BracketSlot => {
      if (!source) return null
      if (source.type === 'consolation-winner') {
        const match = previousMatches.get(source.matchId)
        if (!match) throw new Error(`Unknown consolation match: ${source.matchId}`)
        return match.winner
      }
      const match = mainMatches.get(source.matchId)
      if (!match) throw new Error(`Unknown main match: ${source.matchId}`)
      if (typeof match.winner !== 'number' || match.slots.some(slot => typeof slot !== 'number')) return undefined
      return match.slots[0] === match.winner ? match.slots[1] : match.slots[0]
    }

    previous = pairs.map((sources, position) => ({
      ...makeBracketMatch(round, position, [resolve(sources[0]), resolve(sources[1])], selections),
      sources,
    }))
    rounds.push(previous)
  }

  const winner = previous[0]?.winner
  return { rounds, champion: typeof winner === 'number' ? winner : undefined }
}

export function selectConsolationWinner(
  main: Bracket,
  selections: BracketSelections,
  matchId: string,
  teamId: number,
): BracketSelections {
  const bracket = buildConsolationBracket(main, selections)
  const selected = selectableMatch(bracket, matchId, teamId)
  if (selections[matchId] === teamId) return selections

  const updated = { ...selections, [matchId]: teamId }
  const affected = new Set([matchId])
  for (const round of bracket.rounds.slice(selected.round + 1)) {
    for (const match of round) {
      if (match.sources.some(source => source?.type === 'consolation-winner' && affected.has(source.matchId))) {
        delete updated[match.id]
        affected.add(match.id)
      }
    }
  }
  return updated
}

export function reconcileConsolationSelections(
  previous: Bracket,
  main: Bracket,
  selections: BracketSelections,
): BracketSelections {
  const retained: BracketSelections = {}
  const roundCount = buildConsolationBracket(main).rounds.length
  for (let round = 0; round < roundCount; round++) {
    const matches = buildConsolationBracket(main, retained).rounds[round]
    for (const match of matches) {
      const oldMatch = previous.rounds[round]?.[match.position]
      const selected = selections[match.id]
      if (oldMatch && selected !== undefined && !match.automatic &&
        match.slots.every(slot => typeof slot === 'number') &&
        match.slots[0] === oldMatch.slots[0] && match.slots[1] === oldMatch.slots[1] &&
        match.slots.includes(selected)) {
        retained[match.id] = selected
      }
    }
  }
  return retained
}
