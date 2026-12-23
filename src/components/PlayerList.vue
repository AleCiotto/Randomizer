<script setup lang="ts">
import { QBadge, QBtn, QCard, QCheckbox, QInput } from 'quasar'
import type { GenerationMode, Player } from '../types'

defineProps<{
  players: Player[]
  playerCount: number
  error: string
  scoreError: string
  mode: GenerationMode
}>()

const emit = defineEmits<{
  'add-player': []
  'update-player': [id: number, name: string]
  'update-score': [id: number, score: number | null]
  'update-seeded': [id: number, seeded: boolean]
  'remove-player': [id: number]
}>()
</script>

<template>
  <q-card tag="section" bordered class="app-panel players-panel" aria-labelledby="players-title">
    <div class="panel-heading">
      <div class="heading-icon" aria-hidden="true">01</div>
      <div>
        <h2 id="players-title">Add your players</h2>
        <p>Who's joining the fun?</p>
      </div>
      <q-badge class="count-badge">{{ playerCount }} added</q-badge>
    </div>

    <div class="player-list">
      <div v-for="(player, index) in players" :key="player.id" class="player-row">
        <label class="sr-only" :for="`player-${player.id}`">Player {{ index + 1 }}</label>
        <span class="player-number" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
        <q-input
          :for="`player-${player.id}`"
          :model-value="player.name"
          class="player-input"
          type="text"
          outlined
          dense
          hide-bottom-space
          v-bind="{ placeholder: `Player ${index + 1} name`, autocomplete: 'off' }"
          :aria-invalid="error ? 'true' : undefined"
          :aria-describedby="error ? 'player-error' : undefined"
          @update:model-value="emit('update-player', player.id, String($event ?? ''))"
        />
        <template v-if="mode === 'balanced'">
          <label class="sr-only" :for="`score-${player.id}`">Score for player {{ index + 1 }}</label>
          <q-input
            :for="`score-${player.id}`"
            :model-value="player.score"
            class="score-input"
            type="number"
            outlined
            dense
            hide-bottom-space
            v-bind="{ min: 1, max: 5, step: 1 }"
            :aria-invalid="scoreError && player.name.trim() && (player.score === null || !Number.isInteger(player.score) || player.score < 1 || player.score > 5) ? 'true' : undefined"
            :aria-describedby="scoreError ? 'score-error' : 'score-help'"
            @update:model-value="emit('update-score', player.id, $event === null || $event === '' ? null : Number($event))"
          />
        </template>
        <q-checkbox
          v-if="mode === 'seeded'"
          :model-value="player.seeded"
          color="deep-purple"
          :aria-label="`Seed player ${index + 1}${player.name.trim() ? `: ${player.name.trim()}` : ''}`"
          @update:model-value="emit('update-seeded', player.id, $event === true)"
        />
        <q-btn
          type="button"
          flat
          class="remove-button"
          :aria-label="`Remove player ${index + 1}${player.name.trim() ? `: ${player.name.trim()}` : ''}`"
          @click="emit('remove-player', player.id)"
        >×</q-btn>
      </div>
    </div>

    <q-btn type="button" no-caps unelevated class="add-button" @click="emit('add-player')">
      <span class="add-icon" aria-hidden="true">+</span> Add another player
    </q-btn>
    <p class="helper-text">Empty player fields are ignored.</p>
    <p v-if="mode === 'balanced'" id="score-help" class="helper-text">Score each player from 1 to 5. The default is 3.</p>
    <p v-if="mode === 'seeded'" class="helper-text">Mark seeded players to spread them across teams.</p>
    <div v-if="error" id="player-error" class="error-message" role="alert">{{ error }}</div>
    <div v-if="scoreError" id="score-error" class="error-message" role="alert">{{ scoreError }}</div>
  </q-card>
</template>

<style scoped lang="scss" src="./PlayerList.scss"></style>
