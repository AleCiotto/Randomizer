<script setup lang="ts">
import { QBadge, QCard } from 'quasar'

defineProps<{
  teams: string[][]
}>()
</script>

<template>
  <section class="results" aria-labelledby="results-title" aria-live="polite">
    <div class="results-heading">
      <div>
        <span class="eyebrow">READY TO PLAY</span>
        <h2 id="results-title">Meet your teams.</h2>
        <p>Want a different mix? Generate them again.</p>
      </div>
      <q-badge class="results-count">{{ teams.length }} {{ teams.length === 1 ? 'TEAM' : 'TEAMS' }}</q-badge>
    </div>
    <div class="team-grid">
      <q-card v-for="(team, index) in teams" :key="index" tag="article" bordered class="team-card">
        <div class="team-title">
          <h3>Team {{ index + 1 }}</h3>
          <span>{{ team.length }} {{ team.length === 1 ? 'player' : 'players' }}</span>
        </div>
        <ul>
          <li v-for="(player, playerIndex) in team" :key="playerIndex">
            <span class="player-avatar" aria-hidden="true">{{ player.charAt(0).toUpperCase() }}</span>
            <span>{{ player }}</span>
          </li>
        </ul>
      </q-card>
    </div>
  </section>
</template>
