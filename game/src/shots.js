// shots.js — deterministic screenshot staging (?shot=1..4).
// Each shot seeds a rich, honest mid-game state (real systems, real numbers)
// so the cover and screens show the campaign at its most complete.

import { G } from './state.js';

function richProgress() {
  G.coins = 1840; G.totalCaught = 47; G.bestKg = 8.42;
  G.dayMinutes = 6 * 60 + 52; G.weather = 1;              // sea mist, flood tide
  G.rod = 3; G.bait = 1;
  G.ownedRods = [true, true, true, true, false];
  G.ownedBaits = [true, true, true, true, false];
  G.upgrades = { reel: 2, line: 2, sonar: 3, boat: 2 };
  G.loadouts = [{ rod: 1, bait: 2 }, { rod: 3, bait: 1 }, { rod: 4, bait: 4 }];
  // Golden Hour (Heron Reedbed) is done; the live contract is Timber Ambush
  // in the Drowned Orchard — the same water, fish and contract on every shot
  G.contractsDone = [true, true, true, true, true, true, true, true, true, false, false, false, false, false];
  G.contractProgress = [3, 4, 1, 5, 9, 1, 6, 1, 14.2, 0, 0, 0, 0, 0];
  G.contract = 9;
  G.stars = [3, 3, 3, 0, 0];
  G.journal = {
    0: { count: 9, bestKg: 0.44, bestCm: 32 }, 1: { count: 7, bestKg: 0.52, bestCm: 31 },
    2: { count: 5, bestKg: 2.1, bestCm: 69 }, 3: { count: 2, bestKg: 4.86, bestCm: 111 },
    4: { count: 3, bestKg: 1.4, bestCm: 56 }, 5: { count: 6, bestKg: 1.9, bestCm: 65 },
    6: { count: 3, bestKg: 3.74, bestCm: 100 }, 7: { count: 4, bestKg: 4.2, bestCm: 94 },
    9: { count: 2, bestKg: 1.31, bestCm: 59 }, 10: { count: 8, bestKg: 1.66, bestCm: 64 },
    11: { count: 4, bestKg: 3.1, bestCm: 82 }, 12: { count: 5, bestKg: 0.94, bestCm: 48 },
    13: { count: 1, bestKg: 6.85, bestCm: 124 }, 14: { count: 3, bestKg: 2.44, bestCm: 73 },
    15: { count: 1, bestKg: 8.42, bestCm: 123 }, 16: { count: 2, bestKg: 2.2, bestCm: 69 },
  };
  G.creel = [
    { sp: 15, kg: 8.42, cm: 123, coins: 452, water: 3, when: '06:31' },
    { sp: 6, kg: 3.74, cm: 100, coins: 179, water: 1, when: '06:12' },
    { sp: 13, kg: 6.85, cm: 124, coins: 296, water: 2, when: '05:58' },
    { sp: 3, kg: 4.86, cm: 111, coins: 198, water: 0, when: '05:47' },
    { sp: 11, kg: 3.1, cm: 82, coins: 104, water: 2, when: '05:39' },
    { sp: 10, kg: 1.66, cm: 64, coins: 40, water: 2, when: '05:31' },
    { sp: 2, kg: 2.1, cm: 69, coins: 55, water: 0, when: '05:24' },
  ];
  G.drag = 0.62;
}

export function stageShot(n) {
  G.shot = n;
  richProgress();
  if (n === 1) {
    // Cover: peak fight in the Drowned Orchard — big pike leaping on a taut line.
    G.screen = 'fish'; G.water = 3; G.phase = 'fight';
    G.aim = { x: 760, y: 470 }; G.castM = 31.5; G.lureDepth = 3.4;
    G.fight = {
      sp: 15, kg: 9.68, cm: 139, dist: 24.6, tension: 91, strain: 71,
      stamina: 38, staminaMax: 100, mood: 'surge', moodT: 2,
      jumpT: 0.85 * 0.68,   // rising third of the leap: head up, tail still shedding water
      reeling: true, perfect: true,
    };
    G.message = 'SURGE — ease off or the 78 N line goes!';
    G.messageT = 99;
    // frozen spray at the splash origin under the tail (~736,522 for the
    // ~202 px hero pike), droplets arcing up the leap path, scaled with the
    // fish — panels.drawWake draws the crown/wake itself
    for (let i = 0; i < 40; i++) {
      const a = -Math.PI / 2 + Math.sin(i * 12.9898) * 1.0;
      const reach = 37 + Math.abs(Math.sin(i * 78.233)) * 102;
      G.particles.push({
        x: 736 + Math.cos(a) * reach * 1.2, y: 522 + Math.sin(a) * reach,
        vx: 0, vy: 0, life: 1.4, r: 2.2 + (i % 4) * 1.0, col: 'rgba(235,250,245,0.95)',
      });
    }
    G.ripples.push({ x: 736, y: 524, r: 117, max: 171, life: 0.85 });
    G.ripples.push({ x: 736, y: 524, r: 66, max: 122, life: 1 });
  } else if (n === 2) {
    G.screen = 'map'; G.water = 3; G.phase = 'idle';   // YOU FISH HERE: Drowned Orchard
  } else if (n === 3) {
    G.screen = 'journal'; G.water = 3; G.phase = 'idle';
  } else if (n === 4) {
    G.screen = 'shop'; G.water = 3; G.phase = 'idle';
  }
}
