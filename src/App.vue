<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import PlayerList from './components/PlayerList.vue'
import TeamResults from './components/TeamResults.vue'
import TeamSetup from './components/TeamSetup.vue'
import { createTeams } from './teams'

let nextPlayerId = 3
const players = ref([
  { id: 1, name: '' },
  { id: 2, name: '' },
])
const teamCount = ref('')
const teams = ref<string[][]>([])
const error = ref('')
const errorField = ref<'' | 'players' | 'teams'>('')
const playerNames = computed(() => players.value.map(player => player.name.trim()).filter(Boolean))

watch([playerNames, teamCount], () => {
  const count = Number(teamCount.value)
  if (
    (errorField.value === 'players' && playerNames.value.length > 0) ||
    (errorField.value === 'teams' && Number.isInteger(count) && count >= 1 && count <= playerNames.value.length)
  ) {
    error.value = ''
    errorField.value = ''
  }
})

function addPlayer() {
  players.value.push({ id: nextPlayerId++, name: '' })
}

function updatePlayer(id: number, name: string) {
  players.value = players.value.map(player => player.id === id ? { ...player, name } : player)
}

function removePlayer(id: number) {
  players.value = players.value.filter(player => player.id !== id)
}

function generateTeams() {
  const count = Number(teamCount.value)

  if (playerNames.value.length === 0) {
    error.value = 'Add at least one player name to get started.'
    errorField.value = 'players'
    teams.value = []
    return
  }

  if (!Number.isInteger(count) || count < 1 || count > playerNames.value.length) {
    error.value = 'Choose a whole number of teams between 1 and the number of players.'
    errorField.value = 'teams'
    teams.value = []
    return
  }

  error.value = ''
  errorField.value = ''
  teams.value = createTeams(playerNames.value, count)
}
</script>

<template>
  <div class="page">
    <header class="site-header">
      <a class="brand" href="#" aria-label="Randomizer home">
        <span class="brand-mark" aria-hidden="true">✦</span>
        <span>randomizer<span class="brand-dot">.</span></span>
      </a>
      <span class="header-note">Better teams, less planning</span>
    </header>

    <main class="app-content">
      <div class="intro">
        <span class="eyebrow"><span aria-hidden="true">✦</span> THE TEAM MAKER</span>
        <h1>Good times start with <span>great teams.</span></h1>
        <p>Add your players, choose how many teams you need, and let the shuffle do its thing.</p>
      </div>

      <form class="workspace" novalidate @submit.prevent="generateTeams">
        <PlayerList
          :players="players"
          :player-count="playerNames.length"
          :error="errorField === 'players' ? error : ''"
          @add-player="addPlayer"
          @update-player="updatePlayer"
          @remove-player="removePlayer"
        />
        <TeamSetup v-model:team-count="teamCount" :error="errorField === 'teams' ? error : ''" />
      </form>

      <TeamResults v-if="teams.length" :teams="teams" />
    </main>

    <footer>Made for playing together <span aria-hidden="true">✦</span></footer>
  </div>
</template>
