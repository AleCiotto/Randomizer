function validateTeamCount(playerCount: number, teamCount: number) {
  if (!Number.isInteger(teamCount) || teamCount < 1 || teamCount > playerCount) {
    throw new RangeError('The number of teams must be between 1 and the number of players.')
  }
}

function shuffle<T>(players: readonly T[], random: () => number): T[] {
  const shuffled = [...players]

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

export function createTeams<T>(players: readonly T[], teamCount: number, random = Math.random): T[][] {
  validateTeamCount(players.length, teamCount)
  const teams = Array.from({ length: teamCount }, (): T[] => [])
  shuffle(players, random).forEach((player, index) => teams[index % teamCount].push(player))
  return teams
}

export function createBalancedTeams<T extends { score: number }>(
  players: readonly T[], teamCount: number, random = Math.random,
): T[][] {
  validateTeamCount(players.length, teamCount)
  if (players.some(player => !Number.isInteger(player.score) || player.score < 1 || player.score > 5)) {
    throw new RangeError('Player scores must be whole numbers between 1 and 5.')
  }

  const capacities = shuffle(
    Array.from({ length: teamCount }, (_, index) =>
      Math.floor(players.length / teamCount) + (index < players.length % teamCount ? 1 : 0)),
    random,
  )
  const teams = Array.from({ length: teamCount }, (): T[] => [])
  const scores = Array.from({ length: teamCount }, () => 0)
  const sorted = shuffle(players, random).sort((a, b) => b.score - a.score)

  for (const player of sorted) {
    const candidates = teams.map((team, index) => index).filter(index => teams[index].length < capacities[index])
    const lowestScore = Math.min(...candidates.map(index => scores[index]))
    const lowest = candidates.filter(index => scores[index] === lowestScore)
    const smallestSize = Math.min(...lowest.map(index => teams[index].length))
    const smallest = lowest.filter(index => teams[index].length === smallestSize)
    const target = smallest[Math.floor(random() * smallest.length)]
    teams[target].push(player)
    scores[target] += player.score
  }

  return teams
}

export function createSeededTeams<T extends { seeded: boolean }>(
  players: readonly T[], teamCount: number, random = Math.random,
): T[][] {
  validateTeamCount(players.length, teamCount)
  const teams = Array.from({ length: teamCount }, (): T[] => [])
  const seeded = shuffle(players.filter(player => player.seeded), random)
  const others = shuffle(players.filter(player => !player.seeded), random)

  seeded.forEach((player, index) => teams[index % teamCount].push(player))
  for (const player of others) {
    const smallestSize = Math.min(...teams.map(team => team.length))
    const smallest = teams.map((team, index) => index).filter(index => teams[index].length === smallestSize)
    teams[smallest[Math.floor(random() * smallest.length)]].push(player)
  }
  return teams
}
