export function createTeams(players: readonly string[], teamCount: number, random = Math.random): string[][] {
  if (!Number.isInteger(teamCount) || teamCount < 1 || teamCount > players.length) {
    throw new RangeError('The number of teams must be between 1 and the number of players.')
  }

  const shuffled = [...players]

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }

  const teams = Array.from({ length: teamCount }, (): string[] => [])
  shuffled.forEach((player, index) => teams[index % teamCount].push(player))
  return teams
}
