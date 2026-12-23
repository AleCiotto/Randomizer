<script setup lang="ts">
import { QBadge, QBtn, QCard, QInput } from 'quasar'

defineProps<{
  players: { id: number; name: string }[]
  playerCount: number
  error: string
}>()

const emit = defineEmits<{
  'add-player': []
  'update-player': [id: number, name: string]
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
    <div v-if="error" id="player-error" class="error-message" role="alert">{{ error }}</div>
  </q-card>
</template>
