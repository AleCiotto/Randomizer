function normalizedName(name: string): string {
  return name.trim().toLowerCase()
}

export function getTeamName(names: readonly string[], teamId: number): string {
  if (!Number.isInteger(teamId) || teamId < 1 || teamId > names.length) {
    throw new RangeError(`Unknown team: ${teamId}`)
  }
  return names[teamId - 1]
}

export function validateTeamName(names: readonly string[], teamId: number, name: string): string {
  getTeamName(names, teamId)
  const normalized = normalizedName(name)
  if (!normalized) return 'Enter a team name.'
  if (names.some((existing, index) => index !== teamId - 1 && normalizedName(existing) === normalized)) {
    return 'Team names must be unique.'
  }
  return ''
}

export function namesForTeams(count: number, previous: readonly string[]): string[] {
  if (!Number.isInteger(count) || count < 0) throw new RangeError('The team count must be a non-negative integer.')
  const names = previous.slice(0, count)
  const used = new Set(names.map(normalizedName))
  for (let index = names.length; index < count; index++) {
    const base = `Team ${index + 1}`
    let name = base
    let suffix = 2
    while (used.has(normalizedName(name))) name = `${base} (${suffix++})`
    names.push(name)
    used.add(normalizedName(name))
  }
  return names
}
