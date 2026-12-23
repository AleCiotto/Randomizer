# Randomizer

Create random, balanced teams from a list of players. Built with Vue, TypeScript, Vite and Quasar.

## Getting started

Use Node.js 22.13+, 24, or 26 (within those major versions).

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Add player names, select a number of teams and generate the result. Empty names are ignored, and the number of teams must be between one and the number of non-empty names. Teams differ in size by at most one player. Player data stays in the browser and is not saved between reloads.

Enable **Advanced mode** to choose either approximate score balancing or seeded-player distribution. Scores are whole numbers from 1 to 5 and default to 3. Seeded players are spread as evenly as possible, including when there are more seeds than teams. Generated teams can be copied to the clipboard.

Teams can be renamed after generation using the edit icon beside their name. Press Enter to save or Escape to cancel. Names must not be empty or duplicate another team name (ignoring case and surrounding spaces). Changes apply after saving and are reflected in copied teams and both brackets. Regenerating teams preserves names by team number: names of removed teams are discarded, and new teams receive unique default names.

With at least two generated teams, advanced mode can create an interactive single-elimination bracket. Byes advance automatically. Teams eliminated from each main-bracket round enter the corresponding loser-bracket round, where available matches can be played immediately. Byes and extra loser-bracket rounds are added when needed. The loser-bracket winner is separate from the main bracket winner; this is not double elimination. Changing a winner clears affected later results in both brackets. Generating new teams resets the bracket.

Component styles are scoped SCSS files alongside their Vue components. Global styles and shared SCSS mixins are in `src/styles`.

```sh
npm test          # Run all tests with Vitest
npx vitest        # Run tests in watch mode
npm run lint      # Lint JavaScript, TypeScript and Vue files
npm run typecheck # Check TypeScript and Vue templates
npm run build     # Build the production site in dist/
npm run preview   # Preview the production build locally
```

## GitHub Pages

The site is published at `https://aleciotto.github.io/Randomizer/`. The deployment workflow sets Vite's base to `/Randomizer/`; update it there if the repository name or deployment URL changes. Local development and builds use `/` by default.

To preview the GitHub Pages build locally:

```sh
npm run build -- --base=/Randomizer/
npm run preview -- --base=/Randomizer/
```
