# Saltmarsh Ledger — a tidal fishing campaign

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/jonjet155/saltmarsh-ledger-fishing/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/jonjet155/saltmarsh-ledger-fishing/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)

Entered in [make.fun — Make the best fishing game](https://make.fun/c/best-fishing-game-20261213-1200).

Bright dawn on a festival estuary. **48 species · 8 waters · 20 contracts ·
16 gear**, a five-day **Harbour Festival** trophy derby against five rival
anglers, and a tide clock that decides when the fish feed. Every catch is
weighed, priced, scored and written into the ledger.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). No network, no build step.

1. **Pick a spot** — move the mouse over the water. Deeper water (to the right)
   holds bigger fish; the **SONAR FORECAST** on the campaign map (summary in
   the shop) shows depth, fish marks, temperature, current, and the best
   feeding window in the next six hours with the water's prize species and
   the depth it holds at. The water's own species cruise visibly under the
   surface in their real colours — a deep bream, a banded perch and a thin
   eel read as different fish at a glance; they flee the splash in a fight.
2. **Cast** — hold click / SPACE to charge cast power, release to throw. Your
   rod sets the range; **BAIT CHOICE** (`B`, panel in the shop) sets lure
   depth and attraction, with the baits you own as chips.
3. **Strike** — nibbles dip the bobber. When the **!** pops, click / SPACE
   inside the shrinking timing bar.
4. **Fight by reading, not mashing** — hold to reel while the fish *rests*;
   release on a *surge* or *dive* or line tension climbs past the breaking
   strain (newtons, on the gauge) and the line snaps. Q/E sets drag: tight
   drag gains line faster and spikes tension harder. Keep reel **cadence**
   in the 60–84/min sweet band to tire the fish fastest — past 92/min the
   line cooks — and watch live **fish depth** as it dives.
5. **Work the tide** — flood and ebb outfish slack water; bright first light
   is prime; mist and soft rain wake the fish up. The slim rail keeps only
   the tide clock, line tension and today's ledger; season, weather and
   fish activity live on the campaign map and ledger, and a lantern ember
   glows as the evening comes on.
6. **Campaign** — 20 contracts across eight waters (Saltmarsh Flats, Copper
   Channel, Heron Reedbed, Drowned Orchard, Moonpool Deep, Gloaming Reach,
   Wreckwater Hollow, Starfall Estuary) unlock deeper water and pay coins.
   Stars mark each water's mastery: contracts plus a full journal page.
7. **Harbour Festival derby** — a five-day First-Light Season runs over the
   campaign. Every landed fish scores festival points (10/kg + rarity bonus
   + 25 for a new species) against five rival anglers — Mara Vane, Tomas
   Reed, Ines Kova, Bram Holt and Sella Marr — who fish on their own daily
   pace. The derby leader fishes beside you from a skiff in the background;
   the cover banner, campaign map, ledger and shop all show your points and
   derby rank (full standings in the ledger, top three in the shop); passing
   a rival is called out by name, and the winner takes 1,500 coins.
8. **Trophy moments** — a fish that beats your best gets a trophy pill on
   the line (weight, record, festival points if landed); the ledger keeps a
   trophy case (heaviest catch, species recorded, festival rank), the full
   derby standings, and an almanac Catch of the Day from today's creel.
9. **Gear** — 16 in the shop: 6 rods, 6 baits and reel / line / sonar / boat
   upgrades, with 3 saved loadouts (Shift+click a slot to save into it).

Keys: `1` fish · `2`/`M` map · `3`/`J` ledger · `4` shop · `B` bait · `R` rod ·
`Q`/`E` drag · arrows aim · `H` help · `P` pause. Progress saves in the browser.

## What's inside

- 48 parametric species (six per water), each drawn from its own colours,
  shape and pattern — from Marsh Sprat to the Starfall Leviathan.
- Engineering readouts, thumbnail-big in a fight: line tension in newtons vs
  breaking strain, tide phase + clock + metres, live fish depth, reel
  cadence with its sweet band, distance, stamina, drag %, sonar
  depth/temp/current, cast metres, and contextual advice
  ("SURGE — release! Let it run.").
- A day ledger and creel that count every catch, a species journal with
  silhouettes for the ones still out there, contract progress with stars,
  a trophy case, an almanac Catch of the Day, and live derby standings
  against five named rival anglers across the five-day Harbour Festival.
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
