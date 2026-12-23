# Randomizer

Create random, balanced teams from a list of players. Built with Vue, TypeScript, Vite and Quasar.

## Getting started

Use Node.js 20.19+ or 22.12+ (including newer supported major versions).

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Add player names, select a number of teams and generate the result. Empty names are ignored, and the number of teams must be between one and the number of non-empty names. Teams differ in size by at most one player. Player data stays in the browser and is not saved between reloads.

```sh
npm test          # Run the team-generation tests
npm run typecheck # Check TypeScript and Vue templates
npm run build     # Build the production site in dist/
npm run preview   # Preview the production build locally
```
