# Saltmarsh Ledger — a tidal fishing campaign

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/jonjet155/saltmarsh-ledger-fishing/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/jonjet155/saltmarsh-ledger-fishing/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)

Entered in [make.fun — Make the best fishing game](https://make.fun/c/best-fishing-game-20261213-1200).

Dawn on a teal-and-copper estuary. Five waters, fourteen contracts, twenty-four
species, and a tide clock that decides when the fish feed. Every catch is
weighed, priced and written into the ledger.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). No network, no build step.

1. **Pick a spot** — move the mouse over the water. Deeper water (to the right)
   holds bigger fish; the sonar rail shows depth, fish marks, temperature and
   current as you upgrade it.
2. **Cast** — hold click / SPACE to charge cast power, release to throw. Your
   rod sets the range; your bait sets the lure depth.
3. **Strike** — nibbles dip the bobber. When the **!** pops, click / SPACE
   inside the shrinking timing bar.
4. **Fight by reading, not mashing** — hold to reel while the fish *rests*;
   release on a *surge* or *dive* or line tension climbs past the breaking
   strain (newtons, on the gauge) and the line snaps. Q/E sets drag: tight
   drag gains line faster and spikes tension harder.
5. **Work the tide** — flood and ebb outfish slack water; dawn and golden hour
   are prime; mist and soft rain wake the fish up. The tide clock and weather
   are always on screen.
6. **Campaign** — 14 contracts across Saltmarsh Flats, Copper Channel, Heron
   Reedbed, Drowned Orchard and Moonpool Deep unlock deeper water and pay
   coins. Stars mark each water's mastery.
7. **Gear** — the shop sells 5 rods, 5 baits and reel / line / sonar / boat
   upgrades, with 3 saved loadouts (Shift+click a slot to save into it).

Keys: `1` fish · `2`/`M` map · `3`/`J` ledger · `4` shop · `B` bait · `R` rod ·
`Q`/`E` drag · arrows aim · `H` help · `P` pause. Progress saves in the browser.

## What's inside

- 24 parametric species, each drawn from its own colours, shape and pattern —
  from Marsh Sprat to the Glass Eel King.
- Engineering readouts: line tension in newtons vs breaking strain, drag %,
  distance in metres, fish stamina, lure depth, sonar depth/temp/current,
  cast metres, and contextual advice ("SURGE — release! Let it run.").
- A day ledger and creel that count every catch, a species journal with
  silhouettes for the ones still out there, and contract progress with stars.
- Synthesised WebAudio only: cast whoosh, bobber plip, bite alarm, reel
  clicks, splash, coin chime, dawn birds. No audio files.
- Source split by job under `game/src/`: `data.js` (catalogues), `state.js`
  (state, tide, save), `audio.js` (synth), `scene.js` (the estuary),
  `panels.js` (HUD), `fight.js` (cast/bite/tension), `screens.js`
  (map/journal/shop), `shots.js` (screenshot staging), `main.js` (loop/input).

## Hand-in

`node main.ts` copies `game/` and `screenshots/` to `MAKEFUN_OUTPUT_DIR`
(or `/output`) and writes `dossier.json` via the vendored make.fun library.

MIT licensed. An original game: its own waters, species, names, art and sounds.
