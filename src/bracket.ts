export type BracketSlot = number | null | undefined
export type BracketSelections = Record<string, number>
type BracketEntrant = number | undefined

export interface BracketSource {
  type: 'main-loser' | 'consolation-winner'
  matchId: string
}

export interface BracketMatch {
  id: string
  round: number
  position: number
  slots: [BracketSlot, BracketSlot]
  winner: BracketSlot
  automatic: boolean
  sources?: [BracketSource | null, BracketSource | null]
}

export interface Bracket {
  rounds: BracketMatch[][]
  champion: number | undefined
}

export function makeBracketMatch(
  round: number,
  position: number,
  slots: [BracketSlot, BracketSlot],
  selections: BracketSelections,
): BracketMatch {
  const id = `${round}-${position}`
  const [first, second] = slots
  const automatic = first !== undefined && second !== undefined && (first === null || second === null)
  let winner: BracketSlot
  if (automatic) {
    winner = first ?? second
  } else if (typeof first === 'number' && typeof second === 'number') {
    const selected = selections[id]
    winner = selected === first || selected === second ? selected : undefined
  }
  return { id, round, position, slots, winner, automatic }
}

export function buildBracket(teamIds: readonly BracketEntrant[], selections: BracketSelections = {}): Bracket {
  const knownTeams = teamIds.filter((team): team is number => team !== undefined)
  if (teamIds.length === 0 || new Set(knownTeams).size !== knownTeams.length) {
    throw new RangeError('A bracket needs at least one uniquely identified team.')
  }
  if (teamIds.length === 1) return { rounds: [], champion: teamIds[0] }

  const size = 2 ** Math.ceil(Math.log2(teamIds.length))
  const byes = size - teamIds.length
  const slots: BracketSlot[] = []
  let nextTeam = 0
  for (let index = 0; index < size / 2; index++) {
    slots.push(teamIds[nextTeam++], index < byes ? null : teamIds[nextTeam++])
  }

  const rounds: BracketMatch[][] = []
  let current = slots
  while (current.length > 1) {
    const round = rounds.length
    const matches: BracketMatch[] = []
    const next: BracketSlot[] = []
    for (let index = 0; index < current.length; index += 2) {
      const position = index / 2
      const match = makeBracketMatch(round, position, [current[index], current[index + 1]], selections)
      matches.push(match)
      next.push(match.winner)
    }
    rounds.push(matches)
    current = next
  }
  return { rounds, champion: typeof current[0] === 'number' ? current[0] : undefined }
}

export function selectableMatch(
  bracket: Bracket,
  matchId: string,
  teamId: number,
): BracketMatch {
  const match = bracket.rounds.flat().find(item => item.id === matchId)
  if (!match || match.automatic || match.slots.some(slot => typeof slot !== 'number') || !match.slots.includes(teamId)) {
    throw new RangeError('The selected team is not playing in this match.')
  }
  return match
}

export function selectBracketWinner(
  teamIds: readonly BracketEntrant[],
  selections: BracketSelections,
  matchId: string,
  teamId: number,
): BracketSelections {
  const bracket = buildBracket(teamIds, selections)
  const match = selectableMatch(bracket, matchId, teamId)
  if (selections[matchId] === teamId) return selections

  const updated = { ...selections, [matchId]: teamId }
  let position = match.position
  for (let round = match.round + 1; round < bracket.rounds.length; round++) {
    position = Math.floor(position / 2)
    delete updated[`${round}-${position}`]
  }
  return updated
}
