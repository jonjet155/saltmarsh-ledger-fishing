// state.js — the one mutable game state, save/load, tide clock and derived numbers.
// Everything else reads G; only fight.js and main.js mutate the fishing phases.

import { WATERS, SPECIES, CONTRACTS, RODS, BAITS, LINE_BREAK_N, WEATHERS, FESTIVAL, RIVALS } from './data.js';

export const G = {
  screen: 'fish',            // fish | map | shop | journal
  phase: 'idle',             // idle | charging | flying | waiting | bite | fight | landed | snapped
  paused: false, help: false, muted: false,
  t: 0,                      // seconds since boot (animation clock)
  dayMinutes: 5 * 60 + 40,   // 05:40 — dawn; the tide clock advances as you fish
  weather: 0,
  water: 0, contract: 0,
  coins: 240, rod: 0, bait: 0,
  ownedRods: [true, false, false, false, false, false],
  ownedBaits: [true, false, false, false, false, false],
  upgrades: { reel: 0, line: 0, sonar: 1, boat: 0 },
  loadouts: [
    { rod: 0, bait: 0 }, { rod: 1, bait: 1 }, { rod: 5, bait: 5 },
  ],
  aim: { x: 640, y: 470 },   // chosen spot on the water
  power: 0, powerDir: 1, castM: 0, lureDepth: 1.2,
  bobber: { x: 640, y: 470 }, lure: { x: 640, y: 470 },
  waitT: 0, biteT: 0, biteWindow: 0.85, nibbles: 0,
  fight: null,               // {species, kg, cm, dist, tension, stamina, mood, moodT, strain, drag}
  lastCatch: null, catchCardT: 0,
  creel: [],                 // today's catches {sp, kg, cm, coins, water, when}
  journal: {},               // species index -> {count, bestKg, bestCm}
  contractsDone: CONTRACTS.map(() => false),
  contractProgress: CONTRACTS.map(() => 0),
  stars: WATERS.map(() => 0),
  totalCaught: 0, bestKg: 0, message: '', messageT: 0,
  festivalDay: 1, festivalPoints: 0,   // Harbour Festival season + derby score
  particles: [], ripples: [], floaters: [],
  drag: 0.55,                // drag setting 0..1 (Q/E)
  shot: 0,                   // screenshot staging mode (?shot=1..4), 0 = normal play
};

export function tide() {
  // One full tide cycle per game day, high water at 08:00 and 20:00.
  const h = G.dayMinutes / 60;
  const level = Math.sin(((h - 5) / 12.4) * Math.PI * 2);   // -1 low .. +1 high
  const rising = Math.cos(((h - 5) / 12.4) * Math.PI * 2) > 0;
  const label = level > 0.72 ? 'High water' : level < -0.72 ? 'Low water'
    : rising ? 'Flood tide ↑' : 'Ebb tide ↓';
  return { level, rising, label, metres: (2.6 + level * 1.9).toFixed(1) };
}
export function clockLabel() {
  const m = Math.floor(G.dayMinutes) % (24 * 60);
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
}
export function phaseLabel() {
  const h = G.dayMinutes / 60;
  return h < 6.5 ? 'First light' : h < 10 ? 'Morning' : h < 15 ? 'Midday'
    : h < 17.5 ? 'Afternoon' : h < 20.5 ? 'Gloaming' : 'Dusk';
}
// How active fish are at a given hour: tide movement + light + weather.
export function activityAt(h) {
  const level = Math.sin(((h - 5) / 12.4) * Math.PI * 2);
  const moving = 1 - Math.abs(level);                       // slack water is dead
  const light = (h < 8 || h > 17.5) ? 1.25 : h > 11 && h < 15 ? 0.7 : 1.0;
  return (0.55 + moving * 0.75) * light * WEATHERS[G.weather].bite;
}
export function activity() { return activityAt(G.dayMinutes / 60); }
// Sonar forecast (v5): scan the next six hours of tide/light/weather for the
// best feeding window, and name the water's prize species + the depth it
// holds at (the same depth preference rollSpecies uses when you hook one).
export function sonarForecast() {
  const pool = SPECIES.map((s, i) => ({ s, i })).filter((e) => e.s.water === G.water);
  const target = pool.reduce((b, e) =>
    (e.s.rarity > b.s.rarity || (e.s.rarity === b.s.rarity && e.s.kg[1] > b.s.kg[1])) ? e : b, pool[0]);
  let bestH = G.dayMinutes / 60, bestA = -1;
  for (let k = 0; k <= 12; k++) {
    const h = (G.dayMinutes / 60 + k * 0.5) % 24, a = activityAt(h);
    if (a > bestA) { bestA = a; bestH = h; }
  }
  const slot = Math.ceil(bestH * 2) / 2;                    // never in the past
  const hh = String(Math.floor(slot) % 24).padStart(2, '0');
  const mm = slot % 1 >= 0.5 ? '30' : '00';
  const midKg = (target.s.kg[0] + target.s.kg[1]) / 2;
  const w = WATERS[G.water];
  const depth = Math.max(w.depth[0], Math.min(w.depth[1], 0.8 + midKg * 0.55));
  return { sp: target.i, name: target.s.name, window: hh + ':' + mm,
    depth: depth.toFixed(1), activity: bestA };
}
export function waterUnlocked(i) {
  return G.contractsDone.filter(Boolean).length >= WATERS[i].unlock;
}
export function rodStats() { return RODS[G.rod]; }
export function baitStats() { return BAITS[G.bait]; }
export function lineBreakN() { return LINE_BREAK_N[G.upgrades.line]; }
export function creelTotals() {
  return {
    count: G.creel.length,
    kg: G.creel.reduce((s, c) => s + c.kg, 0),
    coins: G.creel.reduce((s, c) => s + c.coins, 0),
    best: G.creel.reduce((b, c) => (c.kg > (b ? b.kg : 0) ? c : b), null),
  };
}
export function say(msg, seconds = 3.2) { G.message = msg; G.messageT = seconds; }

// --- Harbour Festival / derby ------------------------------------------------
// Points for one landed fish: weight is the base, rarity and a first-ever
// species pay bonuses, so a rare light fish can outscore a common heavy one.
export function festivalPointsFor(kg, rarity, isNew) {
  return Math.round(kg * FESTIVAL.ptsPerKg + rarity * FESTIVAL.ptsPerRarity
    + (isNew ? FESTIVAL.newSpeciesBonus : 0));
}
// Rivals fish on a steady pace from their day-3-morning base; the table is
// deterministic from the festival clock, so it never flickers between screens.
export function derbyStandings() {
  const elapsed = (G.festivalDay - 3) + (G.dayMinutes - 412) / 1440;  // days since day 3, 06:52
  const rows = RIVALS.map((r) => ({
    name: r.name, home: r.home, best: r.best, you: false,
    points: Math.max(0, Math.round(r.base + r.pace * elapsed)),
  }));
  rows.push({ name: 'YOU', home: G.water, best: '', you: true, points: G.festivalPoints });
  rows.sort((a, b) => b.points - a.points);
  rows.forEach((r, i) => { r.rank = i + 1; });
  return rows;
}
export function derbyRank() { return derbyStandings().find((r) => r.you).rank; }
// Trophy case: three honours read straight off the journal and festival score.
export function trophyCase() {
  let heaviest = null;
  for (const [i, rec] of Object.entries(G.journal)) {
    if (!heaviest || rec.bestKg > heaviest.kg) heaviest = { sp: Number(i), kg: rec.bestKg };
  }
  return [
    { label: 'HEAVIEST CATCH', value: heaviest ? SPECIES[heaviest.sp].name + ' ' + heaviest.kg.toFixed(2) + ' kg' : '—' },
    { label: 'SPECIES RECORDED', value: Object.keys(G.journal).length + ' / ' + SPECIES.length },
    { label: 'FESTIVAL DERBY', value: G.festivalPoints.toLocaleString() + ' pts · #' + derbyRank() + ' of ' + (RIVALS.length + 1) },
  ];
}
// Almanac Catch of the Day: today's heaviest creel fish, written up nightly.
export function catchOfTheDay() { return creelTotals().best; }

const SAVE_KEY = 'saltmarsh-ledger-v1';
export function save() {
  if (G.shot) return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      coins: G.coins, rod: G.rod, bait: G.bait, water: G.water, contract: G.contract,
      ownedRods: G.ownedRods, ownedBaits: G.ownedBaits, upgrades: G.upgrades,
      loadouts: G.loadouts, journal: G.journal, contractsDone: G.contractsDone,
      contractProgress: G.contractProgress, stars: G.stars, totalCaught: G.totalCaught,
      bestKg: G.bestKg, dayMinutes: G.dayMinutes, weather: G.weather,
      festivalDay: G.festivalDay, festivalPoints: G.festivalPoints,
    }));
  } catch (e) { /* private mode: play on without a save */ }
}
export function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const s = JSON.parse(raw);
    for (const k of Object.keys(s)) if (k in G) G[k] = s[k];
    // Pad catalogue-length arrays from older saves (v2: 5 waters / 14 contracts / 5+5 gear)
    const pad = (arr, n, fill) => { while (arr.length < n) arr.push(fill); };
    pad(G.ownedRods, RODS.length, false); pad(G.ownedBaits, BAITS.length, false);
    pad(G.contractsDone, CONTRACTS.length, false); pad(G.contractProgress, CONTRACTS.length, 0);
    pad(G.stars, WATERS.length, 0);
    if (G.water >= WATERS.length) G.water = 0;
    if (G.contract >= CONTRACTS.length) G.contract = 0;
  } catch (e) { /* corrupted save: start fresh */ }
}
// Deterministic RNG for screenshot staging and fish rolls that must not flicker.
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
export function speciesOf(i) { return SPECIES[i]; }
