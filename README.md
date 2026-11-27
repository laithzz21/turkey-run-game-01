# Turkey Run — Escape the Dinner Table

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/laithzz21/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/laithzz21/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Thanksgiving is coming, and you are the dinner. **Turkey Run** is an original 2D
canvas escape game that plays offline in a desktop browser from its own static
files — no network, no build step, no libraries.

You are a turkey sprinting away from the farmhouse. The farmer is right behind
you, gaining on every stumble. Dodge the oven, duck the swinging carving knife,
hop the fences and hay bales, grab corn on the way — and make it 1,200 metres
to the forest gate before he catches you.

## How to play

| Control | Action |
| --- | --- |
| Space / ↑ / W / click | Jump |
| ↓ / S | Duck under the carving knife |
| P | Pause |
| M | Mute |
| R | Run again (on the end screens) |

- **Three lives** (hearts). Every hazard you hit costs one and pulls the farmer
  closer — three stumbles and you are caught.
- **The farmer meter** (top right) shows how close he is. Corn pushes him back.
- **Three stages** grow harder as you run: the farmyard, the barn, then the
  kitchen, where ovens and knives come thick and fast.
- **Score** comes from distance, corn (+50) and golden feathers (+150).

## Run it

```sh
```

Then open http://localhost:8080 — or open `game/index.html` from any static
server. Screenshot states for the entry renders: `?shot=title`,
`?shot=play`, `?shot=caught`, `?shot=escaped`.

## Layout

- `game/index.html` — the page; loads the game as ES modules.
- `game/src/config.js` — tuning numbers and the autumn palette.
- `game/src/random.js` — seeded random numbers for deterministic runs.
- `game/src/audio.js` — all sound, synthesized live with WebAudio.
- `game/src/input.js` — keyboard and mouse input.
- `game/src/world.js` — the run: turkey, farmer, hazards, pickups, collisions.
- `game/src/render.js` — all the canvas art: farm, kitchen, turkey, farmer, HUD.
- `game/src/shots.js` — the staged screenshot states.
- `game/src/main.js` — the game loop and state machine.
- `main.ts` — the entry program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` (Node 22, standard library only).
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `screenshots/` — real renders of this game's own code.

## License

MIT — see [LICENSE](LICENSE).
