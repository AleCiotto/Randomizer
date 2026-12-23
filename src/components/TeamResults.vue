<script setup lang="ts">
import { computed, ref } from 'vue'
import { QBadge, QBtn, QCard } from 'quasar'
import { getTeamName, validateTeamName } from '../teamNames'
import type { Player, TeamResult } from '../types'
import CancelIcon from './icons/CancelIcon.vue'
import ConfirmIcon from './icons/ConfirmIcon.vue'
import EditIcon from './icons/EditIcon.vue'

const props = defineProps<{
  result: TeamResult
  teamNames: readonly string[]
}>()

const emit = defineEmits<{
  'rename-team': [teamId: number, name: string]
}>()

const copyMessage = ref('')
const editingTeam = ref<number | null>(null)
const draftName = ref('')
const nameError = computed(() =>
  editingTeam.value === null ? '' : validateTeamName(props.teamNames, editingTeam.value, draftName.value))

function editTeam(teamId: number) {
  draftName.value = getTeamName(props.teamNames, teamId)
  editingTeam.value = teamId
}

function saveTeamName() {
  if (editingTeam.value === null) throw new Error('No team is being renamed.')
  if (nameError.value) return
  emit('rename-team', editingTeam.value, draftName.value.trim())
  editingTeam.value = null
  copyMessage.value = ''
}

function totalScore(team: Player[]): number {
  return team.reduce((sum, player) => {
    if (player.score === null) throw new Error('A balanced team contains a player without a score.')
    return sum + player.score
  }, 0)
}

async function copyTeams() {
  const formattedTeams = props.result.teams.map((team, index) => {
    const name = getTeamName(props.teamNames, index + 1)
    const players = team.map(player => `- ${player.name}`).join('\n')
    return `${name}\n${players}`
  })
  const text = formattedTeams.join('\n\n')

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
          <div class="team-name-heading" :class="{ 'team-name-heading--editing': editingTeam === index + 1 }">
            <h3>
              <input
                v-if="editingTeam === index + 1"
                v-model="draftName"
                class="team-name-input"
                type="text"
                autofocus
                :aria-label="`Name for ${getTeamName(teamNames, index + 1)}`"
                :aria-invalid="nameError ? 'true' : 'false'"
                :aria-describedby="nameError ? 'team-name-error' : undefined"
                @keydown.enter.prevent="saveTeamName"
                @keydown.esc.prevent="editingTeam = null"
              >
              <template v-else>{{ getTeamName(teamNames, index + 1) }}</template>
            </h3>
            <template v-if="editingTeam === index + 1">
              <q-btn
                type="button"
                flat
                round
                dense
                class="team-name-action team-name-save"
                :disable="Boolean(nameError)"
                aria-label="Save team name"
                title="Save team name"
                @click="saveTeamName"
              ><ConfirmIcon /></q-btn>
              <q-btn
                type="button"
                flat
                round
                dense
                class="team-name-action team-name-cancel"
                aria-label="Cancel renaming"
                title="Cancel renaming"
                @click="editingTeam = null"
              ><CancelIcon /></q-btn>
            </template>
            <q-btn
              v-else
              type="button"
              flat
              round
              dense
              class="team-name-action team-name-rename"
              :disable="editingTeam !== null"
              :aria-label="`Rename ${getTeamName(teamNames, index + 1)}`"
              :title="`Rename ${getTeamName(teamNames, index + 1)}`"
              @click="editTeam(index + 1)"
            ><EditIcon /></q-btn>
          </div>
          <span v-if="editingTeam !== index + 1">{{ team.length }} {{ team.length === 1 ? 'player' : 'players' }}</span>
        </div>
        <p v-if="editingTeam === index + 1 && nameError" id="team-name-error" class="team-name-error" role="alert">{{ nameError }}</p>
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

<style scoped lang="scss" src="./TeamResults.scss"></style>
