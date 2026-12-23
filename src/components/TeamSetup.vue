<script setup lang="ts">
import { QBtn, QCard, QInput, QRadio } from 'quasar'
import type { AdvancedStrategy } from '../types'

defineProps<{
  teamCount: string
  error: string
  advanced: boolean
  strategy: AdvancedStrategy
}>()

const emit = defineEmits<{
  'update:teamCount': [value: string]
  'update:strategy': [value: AdvancedStrategy]
}>()
</script>

<template>
  <q-card tag="section" bordered class="app-panel setup-panel" aria-labelledby="teams-title">
    <div class="panel-heading">
      <div class="heading-icon purple" aria-hidden="true">02</div>
      <div>
        <h2 id="teams-title">Set up teams</h2>
        <p>Let's make it official.</p>
      </div>
    </div>

    <label for="team-count" class="team-label">Number of teams</label>
    <q-input
      for="team-count"
      :model-value="teamCount"
      type="number"
      outlined
      dense
      hide-bottom-space
      v-bind="{ min: 1, step: 1, placeholder: 'e.g. 2' }"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="error ? 'team-help team-error' : 'team-help'"
      @update:model-value="emit('update:teamCount', String($event ?? ''))"
    />
    <p id="team-help" class="helper-text">Choose between 1 and the number of players. Teams will be as even as possible.</p>

    <fieldset v-if="advanced" class="strategy-options">
      <legend>Team strategy</legend>
      <q-radio :model-value="strategy" val="balanced" label="Balance player scores" color="deep-purple" @update:model-value="emit('update:strategy', 'balanced')" />
      <q-radio :model-value="strategy" val="seeded" label="Spread seeded players" color="deep-purple" @update:model-value="emit('update:strategy', 'seeded')" />
    </fieldset>

    <div v-if="error" id="team-error" class="error-message" role="alert">{{ error }}</div>
    <q-btn type="submit" no-caps unelevated class="generate-button"><span aria-hidden="true">✦</span> Generate teams <span aria-hidden="true">→</span></q-btn>
    <p class="privacy-note"><span aria-hidden="true">✳</span> Your players stay in this browser.</p>
  </q-card>
</template>

<style scoped lang="scss" src="./TeamSetup.scss"></style>
