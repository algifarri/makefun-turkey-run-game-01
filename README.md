# Gobble Run — The Great Thanksgiving Escape

[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/algifarri/makefun-turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/algifarri/makefun-turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

<!-- SPDX-License-Identifier: MIT -->

A complete, original turkey escape game for the
[turkey-run-game-01](https://make.fun/bounty/turkey-run-game-01) bounty on
make.fun. It runs offline in a desktop browser from its own static files —
no network request, no library, just a canvas and synthesised WebAudio.

## The game

You are Gobbles, a turkey who has just realised what Thanksgiving means.
Run 2000 metres from the farmyard, down the barn lane and through the
kitchen to the woods — while the farmer closes in behind you with his
carving fork.

- **Jump** the fences, hay bales, crates, pitchforks, ovens, pots and
  rolling pins (Space / Up / W / click).
- **Duck** under the swinging carving knife (Down / S).
- **Collect** corn (+25) and golden feathers (+100); a rare heart restores
  a life. Mud puddles slow you down and let the farmer gain.
- **Three lives**, and a farmer-proximity bar: every stumble lets him
  catch up. Get caught and it is dinner time; reach 2000 m and you are
  free.
- **Three stages** — Farmyard, Barn Lane, The Kitchen — each faster than
  the last, with a title screen, a HUD (score, distance, lives), caught /
  escaped end screens and a restart.
- **Sound** is synthesised live with WebAudio (gobbles, hops, dings,
  thuds, fanfare). Press M to mute.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Layout

- `game/` — the playable game (`index.html` + ES modules in `game/src/`).
  - `config.js` — tuning numbers; `random.js` — seeded RNG;
    `world.js` — the run: physics, spawning, collisions, stages;
    `render.js` — all canvas art; `audio.js` — synthesised sounds;
    `input.js` — keyboard + mouse; `shots.js` — deterministic
    screenshot scenes; `main.js` — boot and the game loop.
- `screenshots/` — four real renders of the game's own code.
- `main.ts` — copies `game/` + `screenshots/` to `/output` and writes
  `dossier.json` (Node 22, standard library only).
- `vendor/makefun-game.ts` — the make.fun library, copied from the kit
  unchanged.

## License

MIT — see [LICENSE](LICENSE).
