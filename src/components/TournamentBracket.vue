<script setup lang="ts">
import { computed, ref } from 'vue'
import { QBtn, QCard, QCheckbox } from 'quasar'
import { buildBracket, selectBracketWinner } from '../bracket'
import { buildConsolationBracket, reconcileConsolationSelections, selectConsolationWinner } from '../consolation'
import BracketRounds from './BracketRounds.vue'

const props = defineProps<{
  teamNames: readonly string[]
}>()

const started = ref(false)
const includeConsolation = ref(false)
const mainSelections = ref<Record<string, number>>({})
const consolationSelections = ref<Record<string, number>>({})
const teamIds = computed(() => Array.from({ length: props.teamNames.length }, (_, index) => index + 1))
const mainBracket = computed(() => buildBracket(teamIds.value, mainSelections.value))
const consolationBracket = computed(() => buildConsolationBracket(mainBracket.value, consolationSelections.value))

function selectMainWinner(matchId: string, teamId: number) {
  const updated = selectBracketWinner(teamIds.value, mainSelections.value, matchId, teamId)
  if (updated !== mainSelections.value) {
    const nextMain = buildBracket(teamIds.value, updated)
    consolationSelections.value = reconcileConsolationSelections(consolationBracket.value, nextMain, consolationSelections.value)
    mainSelections.value = updated
  }
}

function selectConsolationMatchWinner(matchId: string, teamId: number) {
  consolationSelections.value = selectConsolationWinner(mainBracket.value, consolationSelections.value, matchId, teamId)
}
</script>

<template>
  <q-card tag="section" bordered class="tournament-panel" aria-labelledby="tournament-title">
    <span class="eyebrow">KEEP PLAYING</span>
    <h2 id="tournament-title">Tournament bracket</h2>
    <p v-if="teamNames.length < 2" class="helper-text">Generate at least two teams to create a bracket.</p>
    <template v-else>
      <p class="helper-text">Select each match winner to advance. Changing a winner clears affected later results.</p>
      <q-checkbox v-model="includeConsolation" color="deep-purple" label="Include a loser bracket" />
      <p v-if="includeConsolation" class="helper-text">Teams enter the corresponding loser bracket round when they lose. Byes and extra rounds are added as needed. The brackets have separate winners.</p>
      <q-btn v-if="!started" type="button" no-caps unelevated class="bracket-start" @click="started = true">Create bracket</q-btn>
      <template v-else>
        <BracketRounds :bracket="mainBracket" :team-names="teamNames" title="Main bracket" highlight-winner @select="selectMainWinner" />
        <BracketRounds v-if="includeConsolation" :bracket="consolationBracket" :team-names="teamNames" title="Loser bracket" @select="selectConsolationMatchWinner" />
      </template>
    </template>
  </q-card>
</template>

<style scoped lang="scss" src="./TournamentBracket.scss"></style>
