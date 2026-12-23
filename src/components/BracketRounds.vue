<script setup lang="ts">
import { computed, toRef } from 'vue'
import { QBtn } from 'quasar'
import type { Bracket, BracketSource } from '../bracket'
import { getTeamName } from '../teamNames'
import TrophyIcon from './icons/TrophyIcon.vue'
import { useBracketConnectors } from './useBracketConnectors'

const props = defineProps<{
  bracket: Bracket
  teamNames: readonly string[]
  title: string
  highlightWinner?: boolean
}>()
const progressive = computed(() => props.bracket.rounds.some(round => round.some(match => match.sources)))
const { diagram, viewBox, paths } = useBracketConnectors(toRef(props, 'bracket'))

const emit = defineEmits<{
  select: [matchId: string, teamId: number]
}>()

function slotLabel(source: BracketSource | null | undefined): string {
  if (!source) return 'To be decided'
  const [round, match] = source.matchId.split('-').map(Number)
  const origin = source.type === 'main-loser' ? 'Loser of main' : 'Winner of loser bracket'
  return `${origin} round ${round + 1}, match ${match + 1}`
}
</script>

<template>
  <div class="bracket-section">
    <h3>{{ title }}</h3>
    <div v-if="bracket.rounds.length" class="bracket-rounds">
      <div ref="diagram" class="bracket-diagram" :class="{ 'bracket-progressive': progressive }">
        <svg v-if="progressive" class="bracket-connectors" :viewBox="viewBox" preserveAspectRatio="none" aria-hidden="true">
          <path v-for="path in paths" :key="path.id" :d="path.d" />
        </svg>
        <section v-for="(round, roundIndex) in bracket.rounds" :key="roundIndex" class="bracket-round">
          <h4>{{ roundIndex === bracket.rounds.length - 1 ? 'Final' : `Round ${roundIndex + 1}` }}</h4>
          <div class="bracket-matches">
            <div v-for="(match, matchIndex) in round" :key="match.id" class="bracket-node">
              <div
                class="bracket-match"
                :class="{ 'bracket-match--champion': highlightWinner && bracket.champion !== undefined && roundIndex === bracket.rounds.length - 1 }"
                v-bind="{ 'data-match-id': match.id }"
              >
                <p>Match {{ matchIndex + 1 }}</p>
                <template v-for="(team, slotIndex) in match.slots" :key="slotIndex">
                  <q-btn
                    v-if="typeof team === 'number'"
                    type="button"
                    no-caps
                    flat
                    class="bracket-team"
                    :class="{
                      'bracket-winner': match.winner === team,
                      'bracket-team--champion': highlightWinner && roundIndex === bracket.rounds.length - 1 && team === bracket.champion,
                    }"
                    :disable="match.automatic || match.slots.some(slot => typeof slot !== 'number')"
                    :aria-label="`Select ${getTeamName(teamNames, team)} as winner of ${title}, round ${roundIndex + 1}, match ${matchIndex + 1}`"
                    :aria-pressed="match.winner === team"
                    @click="emit('select', match.id, team)"
                  >{{ getTeamName(teamNames, team) }}<span v-if="highlightWinner && roundIndex === bracket.rounds.length - 1 && team === bracket.champion" class="bracket-champion-star" aria-hidden="true">✦</span></q-btn>
                  <span v-else class="bracket-placeholder">{{ team === null ? 'Bye' : slotLabel(match.sources?.[slotIndex]) }}</span>
                </template>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
    <p v-if="bracket.champion !== undefined" class="bracket-champion" :class="{ 'bracket-champion--featured': highlightWinner }" role="status">
      <TrophyIcon v-if="highlightWinner" class="bracket-champion-icon" />
      <span>Winner: {{ getTeamName(teamNames, bracket.champion) }}</span>
    </p>
    <p v-else-if="!bracket.rounds.length" class="helper-text">Waiting for a team.</p>
  </div>
</template>

<style scoped lang="scss" src="./BracketRounds.scss"></style>
