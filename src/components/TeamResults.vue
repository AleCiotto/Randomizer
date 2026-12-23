<script setup lang="ts">
import { ref } from 'vue'
import { QBadge, QBtn, QCard } from 'quasar'
import type { Player, TeamResult } from '../types'

const props = defineProps<{
  result: TeamResult
}>()

const copyMessage = ref('')

function totalScore(team: Player[]): number {
  return team.reduce((sum, player) => {
    if (player.score === null) throw new Error('A balanced team contains a player without a score.')
    return sum + player.score
  }, 0)
}

async function copyTeams() {
  const text = props.result.teams.map((team, index) =>
    `Team ${index + 1}\n${team.map(player => `- ${player.name}`).join('\n')}`).join('\n\n')

  if (!navigator.clipboard?.writeText) {
    copyMessage.value = 'Copy is unavailable in this browser.'
    return
  }
  try {
    await navigator.clipboard.writeText(text)
    copyMessage.value = 'Teams copied to clipboard.'
  } catch (error) {
    console.error('Could not copy teams to clipboard:', error)
    copyMessage.value = 'Could not copy teams. Please try again.'
  }
}
</script>

<template>
  <section class="results" aria-labelledby="results-title" aria-live="polite">
    <div class="results-heading">
      <div>
        <span class="eyebrow">READY TO PLAY</span>
        <h2 id="results-title">Meet your teams.</h2>
        <p>Want a different mix? Generate them again.</p>
      </div>
      <q-badge class="results-count">{{ result.teams.length }} {{ result.teams.length === 1 ? 'TEAM' : 'TEAMS' }}</q-badge>
    </div>
    <div class="team-grid">
      <q-card v-for="(team, index) in result.teams" :key="index" tag="article" bordered class="team-card">
        <div class="team-title">
          <h3>Team {{ index + 1 }}</h3>
          <span>{{ team.length }} {{ team.length === 1 ? 'player' : 'players' }}</span>
        </div>
        <p v-if="result.mode === 'balanced'" class="team-score">Total score: {{ totalScore(team) }}</p>
        <ul>
          <li v-for="player in team" :key="player.id">
            <span class="player-avatar" aria-hidden="true">{{ player.name.charAt(0).toUpperCase() }}</span>
            <span>{{ player.name }}</span>
            <span v-if="result.mode === 'balanced'" class="player-detail">Score {{ player.score }}</span>
            <span v-else-if="result.mode === 'seeded' && player.seeded" class="player-detail">Seed</span>
          </li>
        </ul>
      </q-card>
    </div>
    <q-btn type="button" no-caps outline class="copy-button" @click="copyTeams">Copy teams</q-btn>
    <p v-if="copyMessage" class="copy-message" role="status">{{ copyMessage }}</p>
  </section>
</template>
