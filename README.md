# Lantern Tide

![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)
![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/srakart28/lantern-tide/rank.svg)
![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/srakart28/lantern-tide/reward.svg)

An entry for the [make.fun bounty "Make the best point and click game"](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

## The game

A point-and-click adventure in one painted scene: a fishing village harbour
at dusk. Mara, the lighthouse keeper's apprentice, must relight the
lighthouse lamp before the fishing boats come home on the evening tide.

Take the oil can and fill the lamp. Take the flint for a spark. The gull has
stolen the brass key — give it a fish from the tide pool and it drops the
key. Unlock the lighthouse door, fill the lamp, strike the flint, and the
beam sweeps the bay as the boats return.

Pak Tano, the old fisherman mending his net on the pier, remembers what you
have done: his lines change after the fish, after the key, and after the
lamp is lit.

## How to play

- **Click a hotspot** — Mara walks there, then the action answers at once.
  The cursor shows the verb (Take / Talk / Give / Open / Use / Look).
- **Click an inventory item**, then a hotspot, to use it on that hotspot.
- **Esc** closes a dialogue. **H** toggles the hotspot labels.
- **R** restarts once the lamp is lit.

## Play it

Serve `game/` with any static server — no build step, no network requests,
everything is a local file:

```sh
node serve.ts
# open http://localhost:8080
```

Screenshots are deterministic renders of the game's own code
(`?shot=cover|gull|lamp|lit&seed=1`); `?autotest=1` plays the whole puzzle
through the real click pipeline and reports SELFTEST PASS or FAIL.

## Files

- `game/` — the playable game (vanilla canvas 2D, WebAudio synth sounds)
  - `game/src/config.js` — tuning, palette, hotspot geometry
  - `game/src/art.js` — the painted harbour
  - `game/src/state.js` — game state and inventory
  - `game/src/dialogue.js` — every spoken line, including Pak Tano's memory
  - `game/src/puzzles.js` — the puzzle chain and hotspot verbs
  - `game/src/input.js` — mouse, keyboard and the click pipeline
  - `game/src/render.js` — markers, dialogue box, inventory strip, screens
  - `game/src/audio.js` — synthesised sounds, no audio files
  - `game/src/shots.js` — the four deterministic screenshot scenes
  - `game/src/random.js` — seeded RNG
- `main.ts` — the hand-in program (Node 22): copies `game/` and
  `screenshots/` to the output directory and writes `dossier.json`.
- `screenshots/` — four renders of the game.
- `vendor/makefun-game.ts` — the kit's library, copied unchanged.
