# Changes made outside Kiro

Kiro built the foundation of this project (steering docs, specs, the engine and its
tests, the first web UI, the MCP server). Its credits ran out before the final
polish. The changes below were made afterwards by Esha with help from Claude, and are
listed here so the history stays honest. Kiro's own log is in `docs/kiro-log.md`.

The engine's rules (events, gossip, moods, confidence) were not changed. The only
engine edits are the villagers' daily routines and one corrected test, described below.

## Engine (`packages/engine`)

- `src/schedule.ts`: replaced the fixed per-character posts with daily routines
  (each villager visits several places per day and night). Reason: with fixed posts
  almost nobody met anybody, so news spread to only about 2.6 of 6 villagers within
  24 ticks on average; with routines it is about 4 to 5. Chosen by simulating many
  seeds and also checking that the church and the square always have someone present,
  so an event never happens with no witness. First stops still match the original
  starting positions, and Odalys is still at the square on the last day tick.
- `src/events.test.ts`: fixed property 1 ("no teleportation"). It compared the
  speaker's position from before the tick with the listener's position after
  movement, which only passed because almost nobody moved under the old schedule.
  The test now checks the same rule correctly: the speaker is in the same place as
  the listener after movement, and knew the news before the tick. The engine's
  gossip logic was not changed.
- `src/schedule.test.ts` (new): tests for the routines and for news spreading.

## Game layer (`apps/web/src/game`, new)

"The Haunting" is built on top of the engine and only reads the world.

- `missions.ts`: five nights with goals, haunt and tick limits, hints and star
  thresholds. Mission timings were checked with a brute-force search over event
  timings to make sure every night is winnable and none can be won by doing nothing.
- `useGame.ts`: game state (title, briefing, playing, result, free play), haunts,
  the ghost guide's lines, and saved stars (browser local storage).
- `audio.ts`: sound effects and ambience synthesised with the Web Audio API
  (no audio files, so nothing to license).
- `missions.test.ts`: 15 tests (each night is winnable with three stars, cannot be
  won by doing nothing, and the helper functions work).

## Web app (`apps/web`)

- `src/canvas/renderer.ts`, `src/canvas/VillageCanvas.tsx`: rewritten. Responsive
  canvas that fills its area and stays sharp on high-DPI screens; drawn buildings,
  day and night sky, fog, lanterns; characters in tidy rows with initials, memory
  badges and mood rings; pulses and speech bubbles showing who witnessed or told
  whom; screen shake and a short glitch on dramatic events.
- `src/engine/useSimulation.ts`: added pause, step, speed, loading a village from a
  seed, a tick callback for the game layer, and a feed with tick numbers. Default
  seed changed from 42 to 6 because news spreads well from that seed. `?seed=N` still works.
- New components: title screen, briefing and result cards, objective HUD, haunt bar,
  ghost guide (Wisp), rumour trail graph, controls, icons.
- `src/App.tsx`, `src/styles/global.css`, new `src/styles/game.css`, `GossipFeed.tsx`,
  `CharacterPanel.tsx`: new layout, coloured feed with ticks, legend, location line,
  mood label fix (a mood of 0 now reads "Calm" instead of "Uneasy"), dither and
  scanline film, reduced-motion support.
- `public/scene.svg`, `public/favicon.svg`, `index.html`: animated title scene,
  favicon, page title and description.
- Removed unused files: Vite template files (`App.css`, `index.css`, `assets/`,
  `public/icons.svg`) and `components/EventButtons.tsx` (replaced by the haunt bar).
- `vite.config.ts`: relative asset paths (`base: './'`). `vitest.config.ts` and a
  `test` script added so the game tests run.

### Villager figures and story (added later)

- `src/canvas/figures.ts` (new): each villager is drawn in code as a ghostly figure with their own
  costume and prop. They sway, flicker and go grey as their mood drops. `renderer.ts` now calls it
  instead of drawing a coloured circle; positions, hit-testing, labels and memory badges are adjusted
  to match. `VillageCanvas.tsx` passes the clock and the reduced-motion setting.
- `src/game/story.ts` (new): per-villager speech bubble lines, Wisp's extra remarks and the Night 5
  reveal text. `story.test.ts` checks that every engine villager has every line and that lines fit.
- `src/game/missions.ts`: each night gets a `beat` (shown on the result card) and a `wispWin` line.
  Mission rules and goals are unchanged.
- `Overlays.tsx`, `App.tsx`, `useGame.ts`, `game.css`: result card shows the beat; winning Night 5
  opens an epilogue card. Speech bubbles are capped at two per tick so they do not pile up.

## MCP server (`apps/mcp-server`)

- `src/tools/getWorldSummary.ts`: same mood label fix as the web app.

## Repository

- `README.md` written and redesigned (animated banner, animated rumour diagram,
  screenshots in `docs/assets/`); `vercel.json` and `.nvmrc` added.
- Root `package.json`: `npm run dev` builds the engine first, and `pretest` builds
  it before tests run, so both work from a fresh clone.

## Verification at the time of these changes

- `npm test`: 44 engine tests, 19 MCP server tests and 20 game tests (83) passing.
- `npm run build`, the TypeScript check and `oxlint` (0 warnings, 0 errors) clean.
- All five MCP tools were called over stdio and returned the expected results.
- The game was played end to end in a headless browser (title, briefing, haunt,
  speech bubbles, rumour trail, result card, phone-sized screen).
