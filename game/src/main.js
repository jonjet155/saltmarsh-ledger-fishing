// main.js — boot, the frame loop, and all keyboard/mouse input.
// Routes clicks to toolbar/screens, hold-to-cast and hold-to-reel to fight.js,
// and renders: world + HUD on the fish screen, full screens otherwise.

import { W, H, RODS, BAITS, UPGRADES, WATERS } from './data.js';
import { G, load, save, say, waterUnlocked } from './state.js';
import { drawWorld, drawScaleBadge, PANEL_X } from './scene.js';
import {
  buttons, drawToolbar, drawRightRail, drawLineAndBobber, drawBottomHud,
  drawCatchCard, drawMessage, drawOverlays, drawFestivalBanner,
} from './panels.js';
import { drawMap, drawJournal, drawShop } from './screens.js';
import { startCharge, releaseCast, updateCast, hookSet, updateFight } from './fight.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const c = canvas.getContext('2d');
const keys = new Set();
let mouseDown = false, spaceDown = false;

const shotParam = new URLSearchParams(location.search).get('shot');
if (shotParam) stageShot(Math.max(1, Math.min(4, parseInt(shotParam, 10) || 1)));
else load();

function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
}

function pressAction() {
  sfx.unlock();
  if (G.screen !== 'fish' || G.paused || G.help) return;
  if (G.phase === 'bite') hookSet();
  else if (G.phase === 'idle' || G.phase === 'landed' || G.phase === 'snapped') startCharge();
}
function releaseAction() {
  if (G.screen === 'fish' && G.phase === 'charging') releaseCast();
}

canvas.addEventListener('mousemove', (e) => {
  const p = toGame(e);
  if (G.screen === 'fish') {
    G.aim.x = Math.max(345, Math.min(1040, p.x));
    G.aim.y = Math.max(392, Math.min(592, p.y));
  }
});
canvas.addEventListener('mousedown', (e) => {
  const p = toGame(e);
  sfx.unlock();
  const hit = [...buttons].reverse().find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (hit) { handleButton(hit.id, e.shiftKey); return; }
  mouseDown = true; pressAction();
});
window.addEventListener('mouseup', () => { if (mouseDown) releaseAction(); mouseDown = false; });
canvas.addEventListener('touchstart', (e) => { e.preventDefault(); mouseDown = true; pressAction(); }, { passive: false });
canvas.addEventListener('touchend', (e) => { e.preventDefault(); releaseAction(); mouseDown = false; }, { passive: false });

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  keys.add(k); sfx.unlock();
  if (k === ' ' || k === 'enter') { e.preventDefault(); spaceDown = true; pressAction(); }
  else if (k === '1') setScreen('fish');
  else if (k === '2' || k === 'm') setScreen('map');
  else if (k === '3' || k === 'j') setScreen('journal');
  else if (k === '4') setScreen('shop');
  else if (k === 'h' || k === '?') G.help = !G.help;
  else if (k === 'p' || k === 'escape') { if (G.help) G.help = false; else G.paused = !G.paused; }
  else if (k === 'b') cycleBait();
  else if (k === 'r') cycleRod();
  else if (k === 'q') setDrag(G.drag - 0.08);
  else if (k === 'e') setDrag(G.drag + 0.08);
  else if (k === 'arrowleft') G.aim.x = Math.max(345, G.aim.x - 26);
  else if (k === 'arrowright') G.aim.x = Math.min(1040, G.aim.x + 26);
  else if (k === 'arrowup') G.aim.y = Math.max(392, G.aim.y - 18);
  else if (k === 'arrowdown') G.aim.y = Math.min(592, G.aim.y + 18);
});
window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  keys.delete(k);
  if (k === ' ' || k === 'enter') { spaceDown = false; releaseAction(); }
});

function setScreen(s) { G.screen = s; sfx.ui(); }
function setDrag(v) {
  G.drag = Math.max(0.1, Math.min(1, Math.round(v * 100) / 100));
  say('Drag set to ' + Math.round(G.drag * 100) + '%', 1.4);
}
function cycleBait() {
  for (let i = 1; i <= BAITS.length; i++) {
    const n = (G.bait + i) % BAITS.length;
    if (G.ownedBaits[n]) { G.bait = n; say('Bait: ' + BAITS[n].name + ' (' + BAITS[n].depth.toFixed(1) + ' m)', 2); sfx.ui(); save(); return; }
  }
}
function cycleRod() {
  for (let i = 1; i <= RODS.length; i++) {
    const n = (G.rod + i) % RODS.length;
    if (G.ownedRods[n]) { G.rod = n; say('Rod: ' + RODS[n].name + ' (cast ' + RODS[n].cast + ' m)', 2); sfx.ui(); save(); return; }
  }
}

function handleButton(id, shift) {
  const [kind, arg] = id.split(':');
  if (kind === 'nav') return setScreen(arg);
  if (id === 'help') { G.help = !G.help; return; }
  if (id === 'pause') { G.paused = !G.paused; return; }
  if (kind === 'water') {
    const i = Number(arg);
    if (!waterUnlocked(i)) { sfx.denied(); say('Locked — finish more contracts first.', 2.6); return; }
    G.water = i; G.phase = 'idle'; G.fight = null; setScreen('fish');
    say('Now fishing: ' + waterName(i), 2.6); save(); return;
  }
  if (kind === 'rod') return buyOrEquip('rod', Number(arg));
  if (kind === 'bait') return buyOrEquip('bait', Number(arg));
  if (kind === 'upgrade') return buyUpgrade(arg);
  if (kind === 'loadout') {
    const i = Number(arg);
    if (shift) {
      G.loadouts[i] = { rod: G.rod, bait: G.bait };
      say('Loadout ' + (i + 1) + ' saved: ' + RODS[G.rod].name + ' + ' + BAITS[G.bait].name, 2.8);
    } else {
      const lo = G.loadouts[i];
      if (!G.ownedRods[lo.rod] || !G.ownedBaits[lo.bait]) {
        sfx.denied(); say('That loadout needs gear you do not own yet.', 2.8); return;
      }
      G.rod = lo.rod; G.bait = lo.bait;
      say('Loadout ' + (i + 1) + ' applied: ' + RODS[G.rod].name + ' + ' + BAITS[G.bait].name, 2.8);
    }
    sfx.buy(); save();
  }
}
function waterName(i) { return WATERS[i].name; }

function buyOrEquip(kind, i) {
  const list = kind === 'rod' ? RODS : BAITS;
  const owned = kind === 'rod' ? G.ownedRods : G.ownedBaits;
  if (!owned[i]) {
    if (G.coins < list[i].price) { sfx.denied(); say('Not enough coins for ' + list[i].name + '.', 2.6); return; }
    G.coins -= list[i].price; owned[i] = true; sfx.buy();
    say('Bought ' + list[i].name + ' — equipped.', 2.8);
  } else sfx.ui();
  if (kind === 'rod') G.rod = i; else G.bait = i;
  save();
}
function buyUpgrade(key) {
  const up = UPGRADES.find((u) => u.key === key);
  const lvl = G.upgrades[key];
  if (lvl >= 3) { say(up.name + ' is already at its best.', 2.2); return; }
  const price = up.prices[lvl + 1];
  if (G.coins < price) { sfx.denied(); say('Not enough coins — ' + up.levels[lvl + 1] + ' costs ' + price + '.', 2.6); return; }
  G.coins -= price; G.upgrades[key] = lvl + 1; sfx.buy();
  say(up.name + ' upgraded: ' + up.levels[lvl + 1] + ' (' + up.effect[lvl + 1] + ')', 3);
  save();
}

function update(dt) {
  if (G.shot) return;              // staged shots hold one frozen pose
  G.t += dt;
  if (G.messageT > 0 && !G.shot) G.messageT -= dt;
  if (G.catchCardT > 0 && !G.shot) G.catchCardT -= dt;
  for (const p of G.particles) {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt;
  }
  G.particles = G.particles.filter((p) => p.life > 0 && p.y < 640);
  for (const r of G.ripples) { r.r += dt * 46; r.life -= dt * 0.8; }
  G.ripples = G.ripples.filter((r) => r.life > 0);
  for (const f of G.floaters) { f.life -= dt; f.y -= dt * 34; }
  G.floaters = G.floaters.filter((f) => f.life > 0);
  if (Math.random() < dt * 0.12 && G.screen === 'fish') sfx.bird();
  if (G.shot) return;                       // staged shots hold their pose
  if (G.screen !== 'fish') return;
  updateCast(dt);
  if (G.phase === 'fight') updateFight(dt, mouseDown || spaceDown);
}

function render() {
  c.clearRect(0, 0, W, H);
  if (G.screen === 'fish') {
    drawWorld(c);
    drawFestivalBanner(c);
    drawScaleBadge(c, PANEL_X - 14, 64, 'right');
    drawLineAndBobber(c);
    drawRightRail(c);
    drawBottomHud(c);
    drawCatchCard(c);
    drawMessage(c);
  } else if (G.screen === 'map') drawMap(c);
  else if (G.screen === 'journal') drawJournal(c);
  else if (G.screen === 'shop') drawShop(c);
  drawToolbar(c);                            // toolbar last: always on top, buttons fresh
  drawOverlays(c);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!G.paused && !G.help) update(dt);
  else G.t += dt * 0.15;
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
