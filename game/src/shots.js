// shots.js — deterministic screenshot staging (?shot=1..4).
// Each shot seeds a rich, honest mid-game state (real systems, real numbers)
// so the cover and screens show the campaign at its most complete.

import { G } from './state.js';

function richProgress() {
  G.coins = 2840; G.totalCaught = 104; G.bestKg = 8.42;
  G.dayMinutes = 6 * 60 + 52; G.weather = 1;              // bright dawn, sea mist, high water
  G.festivalDay = 3; G.festivalPoints = 1248;             // derby #2 — Mara Vane leads by 64
  G.rod = 3; G.bait = 1;
  G.ownedRods = [true, true, true, true, false, false];
  G.ownedBaits = [true, true, true, true, false, false];
  G.upgrades = { reel: 2, line: 2, sonar: 3, boat: 2 };
  G.loadouts = [{ rod: 1, bait: 2 }, { rod: 3, bait: 1 }, { rod: 5, bait: 5 }];
  // Timber Ambush is done (the 8.42 kg pike in today's creel); the live
  // contract is Orchard Haul at 18.4/22 kg — this 9.68 kg pike finishes it.
  // Same water, fish and contract on every shot.
  G.contractsDone = [true, true, true, true, true, true, true, true, true, true,
    false, false, false, false, false, false, false, false, false, false];
  G.contractProgress = [3, 4, 1, 5, 9, 1, 6, 1, 14.2, 1, 18.4, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  G.contract = 10;
  G.stars = [3, 3, 3, 1, 0, 0, 0, 0];
  G.journal = {
    0: { count: 9, bestKg: 0.44, bestCm: 32 }, 1: { count: 7, bestKg: 0.52, bestCm: 31 },
    2: { count: 5, bestKg: 2.1, bestCm: 69 }, 3: { count: 2, bestKg: 4.86, bestCm: 111 },
    4: { count: 3, bestKg: 1.4, bestCm: 56 }, 5: { count: 6, bestKg: 1.9, bestCm: 65 },
    6: { count: 3, bestKg: 3.74, bestCm: 100 }, 7: { count: 4, bestKg: 4.2, bestCm: 94 },
    9: { count: 2, bestKg: 1.31, bestCm: 59 }, 10: { count: 8, bestKg: 1.66, bestCm: 64 },
    11: { count: 4, bestKg: 3.1, bestCm: 82 }, 12: { count: 5, bestKg: 0.94, bestCm: 48 },
    13: { count: 1, bestKg: 6.85, bestCm: 124 }, 14: { count: 3, bestKg: 2.44, bestCm: 73 },
    15: { count: 1, bestKg: 8.42, bestCm: 123 }, 16: { count: 2, bestKg: 2.2, bestCm: 69 },
    8: { count: 1, bestKg: 5.64, bestCm: 99 }, 17: { count: 2, bestKg: 1.92, bestCm: 87 },
    24: { count: 4, bestKg: 0.71, bestCm: 40 }, 25: { count: 3, bestKg: 1.08, bestCm: 49 },
    26: { count: 5, bestKg: 0.83, bestCm: 42 }, 27: { count: 2, bestKg: 3.36, bestCm: 85 },
  };
  G.creel = [
    { sp: 15, kg: 8.42, cm: 123, coins: 527, water: 3, when: '06:41' },
    { sp: 6, kg: 3.74, cm: 100, coins: 203, water: 1, when: '06:28' },
    { sp: 13, kg: 6.85, cm: 124, coins: 335, water: 2, when: '06:12' },
    { sp: 3, kg: 4.86, cm: 111, coins: 225, water: 0, when: '05:57' },
    { sp: 11, kg: 3.1, cm: 82, coins: 102, water: 2, when: '05:44' },
    { sp: 10, kg: 1.66, cm: 64, coins: 33, water: 2, when: '05:31' },
    { sp: 2, kg: 2.1, cm: 69, coins: 55, water: 0, when: '05:18' },
  ];
  G.drag = 0.62;
  G.aim = { x: 820, y: 470 };   // same spot on every shot: sonar reads 7.2 m
}

export function stageShot(n) {
  G.shot = n;
  G.t = 9.6;                       // frozen animation clock: deterministic shots
  richProgress();
  if (n === 1) {
    // Cover: peak fight in the Drowned Orchard — big pike leaping on a taut line.
    G.screen = 'fish'; G.water = 3; G.phase = 'fight';
    G.aim = { x: 820, y: 470 }; G.castM = 31.5; G.lureDepth = 3.4;
    G.fight = {
      sp: 15, kg: 9.68, cm: 139, dist: 24.6, tension: 91, strain: 71,
      stamina: 38, staminaMax: 100, mood: 'surge', moodT: 2,
      jumpT: 0.85 * 0.68,   // rising third of the leap: head up, tail still shedding water
      reeling: true, perfect: true, cadence: 72, depthM: 4.8,
    };
    // v6b cover: mood 'surge' stages the small SURGE pill at the line
    // plus the one-row stamina/contract/bait chip under the trophy card;
    // the scene stays one big scenic moment, no dashboard panels.
    G.message = '';
    G.messageT = 0;
    // frozen spray at the splash origin under the tail (~800,522 for the
    // ~300 px hero pike), droplets arcing up the leap path, scaled with
    // the fish — panels.drawWake draws the crown/wake itself.
    // v7: a taller, wider arc, sun-gold droplets mixed into the white.
    for (let i = 0; i < 68; i++) {
      const a = -Math.PI / 2 + Math.sin(i * 12.9898) * 1.08;
      const reach = 44 + Math.abs(Math.sin(i * 78.233)) * 138;
      G.particles.push({
        x: 800 + Math.cos(a) * reach * 1.25, y: 522 + Math.sin(a) * reach,
        vx: 0, vy: 0, life: 1.4, r: 2.4 + (i % 4) * 1.2,
        col: i % 5 === 0 ? 'rgba(255,205,120,0.95)' : 'rgba(235,250,245,0.95)',
      });
    }
    G.ripples.push({ x: 800, y: 524, r: 146, max: 205, life: 0.85 });
    G.ripples.push({ x: 800, y: 524, r: 84, max: 148, life: 1 });
  } else if (n === 2) {
    G.screen = 'map'; G.water = 3; G.phase = 'idle';   // YOU FISH HERE: Drowned Orchard
  } else if (n === 3) {
    G.screen = 'journal'; G.water = 3; G.phase = 'idle';
  } else if (n === 4) {
    G.screen = 'shop'; G.water = 3; G.phase = 'idle';
  }
}
