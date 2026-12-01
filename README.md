# Emberfall Vale

[![make.fun](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![make.fun rank](https://make.fun/badge/best-survival-game-20261130-2200/joninyeleh/best-survival-game-20261130-2200/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![make.fun reward](https://make.fun/badge/best-survival-game-20261130-2200/joninyeleh/best-survival-game-20261130-2200/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)

A complete original 2D survival game that runs offline in a desktop browser
from static files — no build step, no network requests.

## The game

You are a lone survivor in a pine valley. Gather by day, build before dark,
and survive the wolves that hunt after nightfall.

- **A living world with day and night** — a 100-second day cycle: golden
  afternoons, dusky evenings, and dark nights lit only by your campfire.
  Rain sometimes rolls in.
- **Health and hunger** — hunger drains steadily; starve and your health
  follows. Berries restore hunger, and standing near a campfire heals you.
- **A small inventory** — wood, stone and berries, shown at the bottom of
  the screen (press **I** for the backpack with details).
- **Something gathered** — walk close to a pine or oak to chop wood, to a
  boulder to crack stone, to a berry bush to pick berries. Gathering is
  automatic with a visible progress bar.
- **Something built** — spend resources to raise a **campfire** (light +
  healing), a **shelter** (a safe roof), or a **palisade wall**.
- **A threat on screen** — grey wolves with glowing red eyes spawn at
  night and close in. Swing your axe (click or Space) to drive them off.

## How to play

| Input | Action |
|---|---|
| WASD / Arrow keys | Move |
| Walk close to tree / rock / bush | Gather automatically |
| `1` | Build campfire (3 wood, 2 stone) |
| `2` | Build shelter (6 wood, 2 stone) |
| `3` | Build palisade wall (4 wood) |
| `Q` | Eat a berry (+26 hunger, +6 health) |
| `I` | Open / close backpack |
| Click or `Space` | Swing axe at wolves |
| `Enter` | Start |
| `R` | Try again after dying |

## Tips

- A campfire is the cheapest lifesaver: build one before the first night.
- Wolves are faster at night and slower by day — use daylight to gather.
- Eating is a choice: a berry now is hunger later, so keep a few in reserve.

## Files

- `game/index.html` — the page; `game/style.css` — page chrome
- `game/src/main.js` — game loop, input, camera, screenshot scenes
- `game/src/config.js` — tuning constants and build recipes
- `game/src/world.js` — deterministic world generation (seeded)
- `game/src/player.js` — movement, health, hunger, inventory
- `game/src/daynight.js` — day/night cycle and weather
- `game/src/wolves.js` — wolf spawning and hunting AI
- `game/src/crafting.js` — gathering and building
- `game/src/render.js` — all canvas drawing, HUD included
- `game/src/audio.js` — synthesized WebAudio sounds, no audio files
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` (run with `MAKEFUN_OUTPUT_DIR=out`)

## Play locally

Serve `game/` with any static server and open `index.html`, for example:

```sh
node --run serve 2>/dev/null || python3 -m http.server -d game 8080
```

Then open http://localhost:8080 in desktop Chrome.

## License

MIT — see `LICENSE`.
