[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Rebirth-10086/lighthouse-keepers-last-night-makefun/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Rebirth-10086/lighthouse-keepers-last-night-makefun/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# The Lighthouse Keeper's Last Night

A hand-drawn point-and-click adventure, built from scratch in plain HTML,
CSS and JavaScript. No libraries, no network requests, no build step — open
`game/index.html` in a desktop browser and play.

## The story

On the last night before Gull Rock lighthouse is automated, keeper Elias
must relight the great lamp before the mail ship *Meridian* crosses the reef
in the storm. The lamp is dark, its wick is ragged, the rotation gear is
jammed, and the oil is down in the cellar. His apprentice Wren is the only
other soul on the rock — and she remembers everything you do.

## How to play

- **Left-click** a spot on the ground to walk there. Click a person, object
  or doorway and Elias walks over and acts on it.
- **Right-click** anything to look at it.
- **Hover** to see what the smart cursor will do, and what each thing is.
- Pick up items into the **inventory strip** (always visible at the bottom).
  Click an item to select it, then click something else to use it there —
  or click another item to try combining them.
- **Space** (or the magnifier button) highlights every hotspot.
- The keeper's **logbook** in the cottage records the night as it unfolds,
  and can be re-read at any time.

## The puzzles

Every puzzle follows from the story: the cottage key opens the keeper's
cottage; matches from the mantel light your hand lantern; a lit lantern is
the only way into the pitch-dark cellar, where the lamp oil and the wrench
wait; returning Wren's lost sketchbook earns her trimming shears — and her
help at the lamp itself. Oil the lamp, trim the wick, free the jammed gear,
and light the lamp before the ship's horn sounds its last.

## The storm clock

There is no fail timer. The wind rises, the sky darkens and the ship's horn
draws nearer as the night goes on — atmosphere, not a deadline.

## Structure

The game is split into single-purpose files under `game/js/`:

- `main.js` — boot
- `engine.js` — input routing, game loop, script-queue interpreter
- `walker.js` — walk-to-point movement, depth scaling
- `cursor.js` — the smart cursor: target naming and action preview
- `dialogue.js` — the dialogue runner (conditions, flags, choices)
- `inventory.js` — items, selection, combine rules
- `audio.js` — WebAudio synth effects (wind, horn, footsteps); no audio files
- `state.js` — flags, visit counts, inventory, storm level
- `art.js` — the code-drawn SVG scenes and character rigs
- `data/rooms.js` — the four rooms as data
- `data/items.js` — item definitions and refusal lines
- `data/dialogues.js` — every conversation as data
- `data/scripts.js` — cutscene and item-use sequences as command queues

## Running it

Serve `game/` with any static server (for example `node serve.ts` if you
have one, or `python3 -m http.server` inside `game/`) and open
http://localhost:8000 in desktop Chrome. Everything is offline.

## License

MIT — see `LICENSE`.
