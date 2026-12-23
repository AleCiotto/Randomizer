import { computed, ref, watch } from 'vue'
import { createBalancedTeams, createSeededTeams, createTeams } from './teams'
import { namesForTeams, validateTeamName } from './teamNames'
import type { AdvancedStrategy, Player, TeamResult } from './types'

function hasValidScore(player: Player): player is Player & { score: number } {
  return typeof player.score === 'number' && Number.isInteger(player.score) && player.score >= 1 && player.score <= 5
}

export function useTeamGenerator() {
  let nextPlayerId = 3
  const players = ref<Player[]>([
    { id: 1, name: '', score: 3, seeded: false },
    { id: 2, name: '', score: 3, seeded: false },
  ])
  const teamCount = ref('')
  const advanced = ref(false)
  const strategy = ref<AdvancedStrategy>('balanced')
  const result = ref<TeamResult | null>(null)
  const teamNames = ref<string[]>([])
  const generation = ref(0)
  const error = ref('')
  const errorField = ref<'' | 'players' | 'teams' | 'scores'>('')
  const playerNames = computed(() => players.value.map(player => player.name.trim()).filter(Boolean))

  watch([playerNames, teamCount, advanced, strategy, players], () => {
    const count = Number(teamCount.value)
    if (
      (errorField.value === 'players' && playerNames.value.length > 0) ||
      (errorField.value === 'teams' && Number.isInteger(count) && count >= 1 && count <= playerNames.value.length) ||
      (errorField.value === 'scores' && (!advanced.value || strategy.value !== 'balanced' ||
        players.value.filter(player => player.name.trim()).every(hasValidScore)))
    ) {
      error.value = ''
      errorField.value = ''
    }
  })

  function addPlayer() {
    players.value.push({ id: nextPlayerId++, name: '', score: 3, seeded: false })
  }

  function updatePlayer(id: number, name: string) {
    players.value = players.value.map(player => player.id === id ? { ...player, name } : player)
  }

  function updateScore(id: number, score: number | null) {
    players.value = players.value.map(player => player.id === id ? { ...player, score } : player)
  }

  function updateSeeded(id: number, seeded: boolean) {
    players.value = players.value.map(player => player.id === id ? { ...player, seeded } : player)
  }

  function removePlayer(id: number) {
    players.value = players.value.filter(player => player.id !== id)
  }

  function renameTeam(teamId: number, name: string) {
    const validationError = validateTeamName(teamNames.value, teamId, name)
    if (validationError) throw new RangeError(validationError)
    teamNames.value[teamId - 1] = name.trim()
  }

  function generateTeams() {
    const count = Number(teamCount.value)
    const activePlayers = players.value.filter(player => player.name.trim()).map(player => ({
      ...player,
      name: player.name.trim(),
    }))

    if (playerNames.value.length === 0) {
      error.value = 'Add at least one player name to get started.'
      errorField.value = 'players'
      result.value = null
      return
    }

    if (!Number.isInteger(count) || count < 1 || count > playerNames.value.length) {
      error.value = 'Choose a whole number of teams between 1 and the number of players.'
      errorField.value = 'teams'
      result.value = null
      return
    }

    if (advanced.value && strategy.value === 'balanced') {
      if (!activePlayers.every(hasValidScore)) {
        error.value = 'Enter a whole number from 1 to 5 for every named player.'
        errorField.value = 'scores'
        result.value = null
        return
      }
      result.value = { teams: createBalancedTeams(activePlayers, count), mode: 'balanced' }
    } else if (advanced.value) {
      result.value = { teams: createSeededTeams(activePlayers, count), mode: 'seeded' }
    } else {
      result.value = { teams: createTeams(activePlayers, count), mode: 'random' }
    }
    teamNames.value = namesForTeams(count, teamNames.value)
    error.value = ''
    errorField.value = ''
    generation.value++
  }

  return {
    players, teamCount, advanced, strategy, result, teamNames, generation, error, errorField, playerNames,
    addPlayer, updatePlayer, updateScore, updateSeeded, removePlayer, renameTeam, generateTeams,
  }
}
