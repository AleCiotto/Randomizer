<script setup lang="ts">
import { QToggle } from 'quasar'
import PlayerList from './components/PlayerList.vue'
import TeamResults from './components/TeamResults.vue'
import TeamSetup from './components/TeamSetup.vue'
import TournamentBracket from './components/TournamentBracket.vue'
import { useTeamGenerator } from './useTeamGenerator'

const {
  players, teamCount, advanced, strategy, result, teamNames, generation, error, errorField, playerNames,
  addPlayer, updatePlayer, updateScore, updateSeeded, removePlayer, renameTeam, generateTeams,
} = useTeamGenerator()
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

      <div class="advanced-switch">
        <q-toggle v-model="advanced" label="Advanced mode" color="deep-purple" />
      </div>

      <form class="workspace" novalidate @submit.prevent="generateTeams">
        <PlayerList
          :players="players"
          :player-count="playerNames.length"
          :error="errorField === 'players' ? error : ''"
          :score-error="errorField === 'scores' ? error : ''"
          :mode="advanced ? strategy : 'random'"
          @add-player="addPlayer"
          @update-player="updatePlayer"
          @update-score="updateScore"
          @update-seeded="updateSeeded"
          @remove-player="removePlayer"
        />
        <TeamSetup
          v-model:team-count="teamCount"
          v-model:strategy="strategy"
          :advanced="advanced"
          :error="errorField === 'teams' ? error : ''"
        />
      </form>

      <template v-if="result">
        <TeamResults :key="generation" :result="result" :team-names="teamNames" @rename-team="renameTeam" />
        <TournamentBracket v-show="advanced" :key="generation" :team-names="teamNames" />
      </template>
    </main>

    <footer>Made for playing together <span aria-hidden="true">✦</span></footer>
  </div>
</template>

<style scoped lang="scss" src="./App.scss"></style>
