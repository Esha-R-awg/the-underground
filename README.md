<div align="center">

<img src="docs/assets/banner.svg" alt="The Underground: a village of whispers" width="100%">

### A haunting game where news spreads like gossip

[![Kiroween 2026](https://img.shields.io/badge/Kiroween-2026-f0b050?style=for-the-badge)](https://kiroween.devpost.com)
[![Category](https://img.shields.io/badge/Category-Costume%20Contest-8e7fc4?style=for-the-badge)](https://kiroween.devpost.com)
[![Built with Kiro](https://img.shields.io/badge/Built%20with-Kiro-5a3f8a?style=for-the-badge)](https://kiro.dev)

![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232a?logo=react&logoColor=61dafb)
![Vite](https://img.shields.io/badge/Vite-646cff?logo=vite&logoColor=white)
![MCP](https://img.shields.io/badge/Model%20Context%20Protocol-2b2246)
![Tests](https://img.shields.io/badge/tests-83%20passing-7ec87e)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

## 👻 [**Enter the village → the-underground-web-smoky.vercel.app**](https://the-underground-web-smoky.vercel.app)

<!-- Demo video: add your YouTube link here, for example: ### 🎬 [Watch the 3-minute demo](https://youtu.be/...) -->

<img src="docs/assets/screenshot-title.jpg" alt="The Underground title screen" width="100%">

</div>

---

## What is this?

You are a ghost haunting a village, egged on by a small ghost guide called Wisp. Six villagers follow their
daily routines. You can vanish the church bell, snuff every light, or send a hooded stranger into
the square. The villagers who see it become witnesses. Everyone else only hears about it, one
whispered retelling at a time, and **every retelling makes the story a little less certain.**

Your goal each night: make the right rumour travel the right way before dawn. Choose *when* to
strike, because the villagers are never in the same place twice.

<p align="center">
  <img src="docs/assets/screenshot-play.jpg" alt="Night one: the bell rumour spreading between villagers" width="100%">
</p>

Each villager has a look and a voice of their own: Mara the innkeeper with her lantern, Father Edwin,
suspicious Tobias, quiet Wren with her shovel, dramatic Odalys and Alder the night watchman. They turn
grey and flicker when frightened, and every night ends with a line of story. Wisp is hiding something.

## How to play

1. Open the **[live game](https://the-underground-web-smoky.vercel.app)** and press **Enter the village**.
2. Read the night's goal, then press **Begin the haunting**.
3. Spend your limited haunts with the buttons (or keys **1**, **2**, **3**):
   **Blackout** (everyone sees it), **Vanish the Bell** (only whoever is in the church) and
   **Hooded Stranger** (only whoever is in the square).
4. Watch the speech bubbles and the **rumour trail** on the right to see who told whom, and how sure
   they are now. Click any villager for their mood, memories and relationships.
5. **Pause** and **Step** let you line up your scares one tick at a time. Finish faster for more stars.

| Night | Title | Goal |
| --- | --- | --- |
| 1 | The Vanishing Bell | Make 4 villagers know the church bell has vanished |
| 2 | Double Fright | Badly frighten 2 villagers at the same time |
| 3 | Chinese Whispers | Get a villager to hear the bell rumour fourth-hand |
| 4 | The Stranger's Secret | Make all 6 villagers know about the hooded stranger |
| 5 | The Total Haunting | Make all 6 villagers know the bell AND the stranger |

There is also **free play** with unlimited haunts, and `?seed=7` on the address gives you a
different village there. Every night is winnable: the missions are checked by an automated test.

<table>
  <tr>
    <td width="50%"><img src="docs/assets/screenshot-blackout.jpg" alt="Blackout: only the lanterns still glow"></td>
    <td width="50%"><img src="docs/assets/screenshot-result.jpg" alt="Night complete with three stars"></td>
  </tr>
  <tr>
    <td align="center"><sub>Blackout: lights out, villagers gasp</sub></td>
    <td align="center"><sub>Three stars for a fast, tidy haunting</sub></td>
  </tr>
</table>

<p align="center">
  <img src="docs/assets/screenshot-mobile.jpg" alt="The game on a phone" width="320">
</p>

## How a rumour spreads

<p align="center">
  <img src="docs/assets/rumour.svg" alt="A rumour passing from Father Edwin to Mara to Tobias, losing confidence each time" width="100%">
</p>

- **Routines.** Each villager has a day and a night route, and the night watchman patrols every
  place. Routines depend only on the tick, so there is no hidden randomness.
- **Witnesses.** Whoever is standing at the scene when an event happens becomes a witness
  with 100% confidence and a mood change.
- **Gossip.** Each tick, a villager may tell a trusted listener in the same place about news
  they have not heard. The chance depends on how gossipy the speaker is and how much they
  trust the listener. News travels one hop per tick.
- **Fading certainty.** Every retelling multiplies confidence by 0.9.
- **Seeded.** All randomness comes from a seeded generator, so the same seed always
  produces the same village history.

## A game on top of a Kiro-built engine

The simulation engine (`packages/engine`) was built in Kiro and is unchanged by the game. The
game layer in `apps/web/src/game` only *reads* the world: missions, scoring, the ghost guide and
the sound. Sound is synthesised in the browser with the Web Audio API, so there are no audio
files and nothing to license.

## Architecture

```mermaid
flowchart LR
    E["packages/engine<br/>routines · events · gossip<br/>(pure TypeScript, seeded)"]
    W["apps/web<br/>React + Canvas 2D<br/>game layer: missions, ghost, sound"]
    M["apps/mcp-server<br/>5 tools over stdio"]
    T["Vitest + fast-check<br/>unit + property tests"]
    E --> W
    E --> M
    T -. tests .-> E
    M -. used by .-> K(("Kiro and other<br/>AI clients"))
```

## Run it locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev        # builds the engine, then starts the game at http://localhost:5173
npm test           # engine + MCP server + game tests (83)
npm run build      # builds everything (this is also the deploy build)
```

## MCP server

`apps/mcp-server` lets any MCP client poke the village over stdio:

| Tool | What it does |
| --- | --- |
| `list_characters` | Names, jobs, places and moods of everyone |
| `get_character_memory` | What one villager knows, who told them, and how sure they are |
| `trigger_event` | Queue a Blackout, Missing Bell or Stranger Arrives |
| `advance_time` | Run some ticks and return the whispers they produced |
| `get_world_summary` | A short story of the village right now |

It runs its own engine instance, so it is not linked to the browser game.

```bash
npm run build
node apps/mcp-server/dist/index.js
```

<details>
<summary>Kiro workspace config (<code>.kiro/settings/mcp.json</code>)</summary>

On Linux or macOS:

```json
{
  "mcpServers": {
    "underground-world": {
      "command": "node",
      "args": ["apps/mcp-server/dist/index.js"]
    }
  }
}
```

If Kiro runs on Windows but the dependencies were installed inside WSL, launch through WSL
(adjust the paths to your machine):

```json
{
  "mcpServers": {
    "underground-world": {
      "command": "wsl",
      "args": ["/home/<user>/.nvm/versions/node/v20.20.2/bin/node",
               "/mnt/d/underground/apps/mcp-server/dist/index.js"]
    }
  }
}
```

</details>

## Testing

- **Engine:** unit tests plus property-based tests (fast-check) for the rules that must always
  hold: news never teleports, a seed always gives the same history, confidence never rises when
  a rumour is retold, moods and trust stay in range, nobody holds two memories of one event,
  and everyone is always somewhere valid.
- **Routines:** every event has a witness at day and night start times, and news reaches
  several villagers on average.
- **Game:** every night is impossible to win by doing nothing, winnable within its limits, and
  can earn three stars.
- **MCP server:** all five tools, including invalid input.

## Deploying

A static site. On Vercel or Netlify, import the repo and use build command `npm run build` and
output directory `apps/web/dist` (`vercel.json` already contains these).

## Built with Kiro

The project was planned and built in Kiro: steering docs and specs in [`.kiro/`](.kiro), the
engine and its tests, the first version of the web app, and the MCP server. Kiro's credits ran
out before the final polish, so the remaining work (daily routines, the game layer, the redesigned
village canvas, sound, this README and the deployment config) was finished outside Kiro. Everything
done outside Kiro is listed in [`docs/manual-changes.md`](docs/manual-changes.md), and Kiro's own
account of its work is in [`docs/kiro-log.md`](docs/kiro-log.md).

## License

MIT. See [LICENSE](LICENSE).
