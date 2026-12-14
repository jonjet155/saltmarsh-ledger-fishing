// fight.js — the fishing itself: cast flight, bite timing, and the tension fight.
// The fight is read, not mashed: the fish telegraphs surge / rest / dive, and
// reeling into a surge spikes tension toward the line's breaking strain.

import { SPECIES, WATERS, CONTRACTS, REEL_SPEED, FESTIVAL } from './data.js';
import { G, activity, rodStats, baitStats, lineBreakN, say, save, clockLabel, festivalPointsFor, derbyStandings } from './state.js';
import { ROD_TIP, splashAt, coinBurst } from './scene.js';
import { sfx } from './audio.js';

export function startCharge() {
  if (G.phase !== 'idle' && G.phase !== 'landed' && G.phase !== 'snapped') return;
  G.phase = 'charging'; G.power = 0; G.powerDir = 1; G.lastCatch = null;
}
export function releaseCast() {
  if (G.phase !== 'charging') return;
  const rod = rodStats();
  G.castM = Math.round((6 + G.power * (rod.cast - 6)) * 10) / 10;
  const reach = 300 + G.power * 620;                       // pixels across the water
  G.bobber = { x: Math.min(1035, Math.max(G.aim.x, 330 + reach * 0.62)), y: G.aim.y };
  G.lureDepth = Math.round((baitStats().depth + G.power * 1.6) * 10) / 10;
  G.phase = 'flying'; G.flyT = 0;
  G.flyFrom = { x: ROD_TIP.x, y: ROD_TIP.y };
  sfx.cast();
}
export function updateCast(dt) {
  if (G.phase === 'charging') {
    G.power += G.powerDir * dt * 1.15;
    if (G.power >= 1) { G.power = 1; G.powerDir = -1; }
    if (G.power <= 0) { G.power = 0; G.powerDir = 1; }
  } else if (G.phase === 'flying') {
    G.flyT += dt * 1.7;
    const k = Math.min(1, G.flyT);
    G.lure.x = G.flyFrom.x + (G.bobber.x - G.flyFrom.x) * k;
    G.lure.y = G.flyFrom.y + (G.bobber.y - G.flyFrom.y) * k - Math.sin(k * Math.PI) * 150;
    if (k >= 1) {
      G.phase = 'waiting'; G.nibbles = 0;
      G.waitT = (2.2 + Math.random() * 4.5) / (activity() * baitStats().attract);
      splashAt(G.bobber.x, G.bobber.y, 18, 0.7); sfx.plip();
      advanceClock(4);
    }
  } else if (G.phase === 'waiting') {
    G.waitT -= dt;
    if (Math.random() < dt * 0.55 && G.waitT > 0.8) {       // a nibble: bobber dips, ripple rings
      G.nibbles++; splashAt(G.bobber.x, G.bobber.y, 4, 0.35); sfx.nibble();
    }
    if (G.waitT <= 0) {
      G.phase = 'bite'; G.biteT = G.biteWindow;
      splashAt(G.bobber.x, G.bobber.y, 22, 0.9); sfx.bite();
    }
  } else if (G.phase === 'bite') {
    G.biteT -= dt;
    if (G.biteT <= 0) {
      G.phase = 'idle'; say('Too slow — the fish spat the hook. Watch for the !', 3.4);
      advanceClock(3);
    }
  }
}

export function hookSet() {
  if (G.phase !== 'bite') return false;
  const spIdx = rollSpecies(), sp = SPECIES[spIdx];
  const kg = Math.round((sp.kg[0] + Math.pow(Math.random(), 1.6) * (sp.kg[1] - sp.kg[0])) * 100) / 100;
  const cm = Math.round(kg * sp.cmKg + 14 + Math.random() * 8);
  G.fight = {
    sp: spIdx, kg, cm, dist: Math.max(9, G.castM), tension: 34, strain: 0,
    stamina: 55 + kg * 7 + sp.rarity * 9, staminaMax: 55 + kg * 7 + sp.rarity * 9,
    mood: 'rest', moodT: 1.1, jumpT: 0, reeling: false, perfect: G.biteT > G.biteWindow * 0.55,
    cadence: 0, depthM: G.lureDepth,   // reel rhythm (turns/min) + live fish depth (m)
  };
  G.phase = 'fight'; sfx.hook(); splashAt(G.bobber.x, G.bobber.y, 34, 1.2);
  say((G.fight.perfect ? 'Perfect hook set! ' : 'Hooked! ') + 'Read the fish: reel on rest, ease on surge.', 3.6);
  return true;
}

function rollSpecies() {
  const pool = SPECIES.map((s, i) => ({ s, i })).filter((e) => e.s.water === G.water);
  const depthFit = (s) => {
    const mid = (s.kg[0] + s.kg[1]) / 2;
    const want = 0.8 + mid * 0.55;                          // bigger fish hold deeper
    return Math.max(0.25, 1.6 - Math.abs(G.lureDepth - want) * 0.32);
  };
  let total = 0;
  const weights = pool.map((e) => {
    const w = Math.pow(0.42, e.s.rarity) * depthFit(e.s) * activity() * baitStats().attract;
    total += w; return w;
  });
  let roll = Math.random() * total;
  for (let i = 0; i < pool.length; i++) { roll -= weights[i]; if (roll <= 0) return pool[i].i; }
  return pool[0].i;
}

const MOODS = ['surge', 'rest', 'dive', 'rest', 'surge', 'shake'];
export function updateFight(dt, reeling) {
  const f = G.fight; if (!f) return;
  const sp = SPECIES[f.sp];
  f.reeling = reeling;
  f.moodT -= dt;
  if (f.moodT <= 0) {
    f.mood = MOODS[Math.floor(Math.random() * MOODS.length)];
    f.moodT = f.mood === 'rest' ? 1.5 + Math.random() * 1.3 : 1.0 + Math.random() * 1.1;
    if ((f.mood === 'surge' || f.mood === 'shake') && Math.random() < 0.75) {
      f.jumpT = 0.85; splashAt(fishScreenX(), fishScreenY(), 30, 1.1); sfx.splash();
    }
  }
  if (f.jumpT > 0) f.jumpT -= dt;
  const strength = 0.65 + f.kg * 0.16 + sp.rarity * 0.22;
  const rodPower = rodStats().power * REEL_SPEED[G.upgrades.reel];
  const dragGrip = 0.55 + G.drag * 0.9;                     // tight drag: more gain, more tension
  // Cadence: reel rhythm in turns/min. It builds while you crank (faster reel
  // and tighter drag crank hotter) and decays when you ease. The sweet band
  // 60–84/min tires the fish 35% faster; over-cranking past 92 cooks tension.
  const cadenceTarget = reeling ? 48 + G.upgrades.reel * 10 + G.drag * 22 : 0;
  f.cadence += (cadenceTarget - f.cadence) * Math.min(1, dt * (reeling ? 1.8 : 2.2));
  const inBand = f.cadence >= 60 && f.cadence <= 84;
  // Live depth: a diving fish drags the fight down, a surging one rises.
  const depthTarget = G.lureDepth + (f.mood === 'dive' ? 2.2 : f.mood === 'surge' ? 0.6 : 0) + f.kg * 0.04;
  f.depthM += (depthTarget - f.depthM) * Math.min(1, dt * 0.9);
  let dTension = 0, dDist = 0;
  if (f.mood === 'surge') { dDist += 2.6 * strength; dTension += reeling ? 30 * strength * dragGrip : 7 * strength; }
  if (f.mood === 'dive') { dDist += 1.1 * strength; dTension += reeling ? 19 * strength * dragGrip : 3; }
  if (f.mood === 'shake') { dTension += reeling ? 23 * strength * dragGrip : -4; }
  if (f.mood === 'rest') { dTension += reeling ? 9 * dragGrip : -16; }
  if (f.cadence > 92) dTension += 6;                        // over-cranking cooks the line
  if (reeling) {
    const gain = (f.mood === 'rest' ? 4.3 : f.mood === 'dive' ? 0.8 : -0.4) * rodPower * dragGrip;
    dDist -= gain;
    f.stamina -= dt * (f.mood === 'rest' ? 14 : 5.5) * rodPower * (inBand ? 1.35 : 1);
    if (Math.random() < dt * 14) sfx.reel();
  } else {
    dTension -= 15; f.stamina -= dt * 1.1;                  // easing lets it recover a little
    f.stamina = Math.min(f.staminaMax, f.stamina + dt * 0.6);
  }
  if (f.stamina <= 0) { dDist -= dt * 6.5; dTension -= 22; f.mood = 'rest'; }  // beaten fish slides in
  f.tension = Math.max(2, Math.min(118, f.tension + dTension * dt));
  f.dist = Math.max(0, f.dist + dDist * dt);
  f.strain = f.tension / 100 * lineBreakN();
  if (f.tension > 92) { f.overT = (f.overT || 0) + dt; if (Math.random() < dt * 5) sfx.strain(); }
  else f.overT = 0;
  if (f.overT > 0.65 || f.tension >= 117) return snapLine();
  if (f.dist <= 1.6) return landFish();
}

export function fishScreenX() {
  const f = G.fight; if (!f) return G.bobber.x;
  return 330 + Math.min(1, f.dist / 46) * 660;   // v6: wider scenic water
}
export const FISH_WATER_Y = 512;   // the fight's waterline, splash/wake anchor
export function fishScreenY() {
  const f = G.fight;
  const base = FISH_WATER_Y + Math.sin(G.t * 2.1) * 7;
  // a heavy fish porpoises just clear of the surface — it never hovers
  if (f && f.jumpT > 0) return base - Math.sin((0.85 - f.jumpT) / 0.85 * Math.PI) * 94;
  return base;
}
// Leap pose: progress along the arc, body tilt (head up rising, head down
// falling, facing the angler) and spine arch, strongest mid-leap.
export function fishPose() {
  const f = G.fight;
  if (!f || f.jumpT <= 0) return { jumping: false, k: 0, rot: 0, bend: 0 };
  const k = Math.min(1, Math.max(0, (0.85 - f.jumpT) / 0.85));
  return {
    jumping: true, k,
    // v7 drama: a steeper tilt and a much deeper spine arch, so the leap
    // reads as a thrashing curve at thumbnail size, not a floating board
    rot: Math.cos(k * Math.PI) * 0.56,              // + head-up, - head-down
    bend: Math.sin(k * Math.PI) * 27,
  };
}

function snapLine() {
  const sp = SPECIES[G.fight.sp];
  G.phase = 'snapped'; G.fight = null; sfx.snap(); sfx.splash(true);
  say('LINE SNAPPED at ' + lineBreakN() + ' N — the ' + sp.name + ' is gone. Ease off on the surge!', 4.2);
  advanceClock(6); save();
}

function landFish() {
  const f = G.fight, sp = SPECIES[f.sp];
  const coins = Math.max(3, Math.round(f.kg * sp.coinKg * (1 + sp.rarity * 0.18)));
  const seen = G.journal[f.sp];
  const isNew = !seen, isRecord = seen && f.kg > seen.bestKg;
  G.journal[f.sp] = {
    count: (seen ? seen.count : 0) + 1,
    bestKg: Math.max(seen ? seen.bestKg : 0, f.kg),
    bestCm: Math.max(seen ? seen.bestCm : 0, f.cm),
  };
  // A full journal for this water earns its third mastery star.
  const waterSpecies = SPECIES.map((s, i) => i).filter((i) => SPECIES[i].water === G.water);
  if (waterSpecies.every((i) => G.journal[i])) G.stars[G.water] = 3;
  const entry = { sp: f.sp, kg: f.kg, cm: f.cm, coins, water: G.water, when: clockLabel() };
  G.creel.unshift(entry); G.coins += coins; G.totalCaught++;
  G.bestKg = Math.max(G.bestKg, f.kg);
  // Harbour Festival scoring: points land with the fish, and passing a
  // rival on the derby table is called out by name.
  const rankBefore = derbyStandings().find((r) => r.you).rank;
  const festivalPts = festivalPointsFor(f.kg, sp.rarity, isNew);
  G.festivalPoints += festivalPts;
  const rows = derbyStandings(), rankNow = rows.find((r) => r.you).rank;
  G.lastCatch = { ...entry, isNew, isRecord, festivalPts };
  G.catchCardT = 6; G.phase = 'landed'; G.fight = null;
  splashAt(330, 512, 44, 1.5); coinBurst(330, 440);
  G.floaters.push({ x: 330, y: 408, text: '+' + coins + ' coins', life: 1.6, size: 26 });
  G.floaters.push({ x: 330, y: 376, text: '★ +' + festivalPts + ' festival pts', life: 1.9, size: 22, color: '#ffd88a' });
  if (rankNow < rankBefore) {
    say('DERBY #' + rankNow + ' — you pass ' + rows[rankNow].name + '! '
      + (rankNow === 1 ? 'You lead the Harbour Festival.' : rows[0].name + ' still leads.'), 4.6);
  }
  sfx.splash(true); sfx.coin(); if (isNew || sp.rarity >= 3) sfx.fanfare();
  checkContracts(entry);
  advanceClock(7); save();
}

function checkContracts(entry) {
  const doneBefore = G.contractsDone.filter(Boolean).length;
  // Progress counts toward every open contract of this water.
  CONTRACTS.forEach((ct, i) => {
    if (G.contractsDone[i] || ct.water !== G.water) return;
    if (ct.kind === 'count') G.contractProgress[i] += 1;
    if (ct.kind === 'weight') G.contractProgress[i] = Math.round((G.contractProgress[i] + entry.kg) * 10) / 10;
    if (ct.kind === 'species' && entry.sp === ct.need) G.contractProgress[i] = 1;
    const met = ct.kind === 'species' ? G.contractProgress[i] >= 1 : G.contractProgress[i] >= ct.need;
    if (met) {
      G.contractsDone[i] = true; G.coins += ct.pay;
      G.stars[ct.water] = Math.min(3, G.stars[ct.water] + 1);
      say('CONTRACT COMPLETE: ' + ct.name + '  +' + ct.pay + ' coins', 5);
      sfx.fanfare();
    }
  });
  const doneNow = G.contractsDone.filter(Boolean).length;
  WATERS.forEach((w, i) => {
    if (doneBefore < w.unlock && doneNow >= w.unlock) say('NEW WATER UNLOCKED: ' + w.name + ' — open the campaign map (M)', 5.5);
  });
  const next = CONTRACTS.findIndex((ct, i) => !G.contractsDone[i]);
  if (next >= 0) G.contract = next;
}
export function advanceClock(minutes) {
  G.dayMinutes += minutes;
  if (G.dayMinutes >= 24 * 60) {           // festival day rolls over at midnight
    G.dayMinutes -= 24 * 60;
    G.creel = [];                          // yesterday's ledger is written up
    if (G.festivalDay < FESTIVAL.days) {
      G.festivalDay++;
      say('★ ' + FESTIVAL.name + ' — DAY ' + G.festivalDay + ' of ' + FESTIVAL.days
        + '. Derby standings in the ledger (3).', 5);
    }
  }
  if (Math.random() < 0.16) G.weather = Math.floor(Math.random() * 4);
}
export function moodAdvice() {
  const f = G.fight; if (!f) return '';
  if (f.tension > 88) return 'EASE OFF — line near breaking!';
  if (f.cadence > 92) return 'CADENCE HOT — slow the crank into 60–84/min.';
  if (f.mood === 'surge') return 'SURGE — release! Let it run.';
  if (f.mood === 'dive') return 'DIVE — hold steady, low drag.';
  if (f.mood === 'shake') return 'HEAD-SHAKE — slack kills hooks, keep light tension.';
  return 'RESTING — reel now, steady pressure.';
}
