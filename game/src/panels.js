// panels.js — every HUD surface over the water: top toolbar, sonar/ledger rail,
// bottom telemetry strip with the tension gauge, aim marker, line and bobber,
// the ON THE LINE card, catch card, message banner, help and pause overlays.

import { W, WATERS, SPECIES, BAITS, CONTRACTS, RARITY, RARITY_COLOR, FESTIVAL } from './data.js';
import { G, tide, clockLabel, phaseLabel, creelTotals, lineBreakN, rodStats, baitStats, derbyStandings, sonarForecast, festivalPointsFor } from './state.js';
import { panel, txt, rr, drawFish, PANEL_X, ROD_TIP, PAPER, COPPER } from './scene.js';
import { fishScreenX, fishScreenY, fishPose, moodAdvice, FISH_WATER_Y } from './fight.js';

export const buttons = [];   // {x,y,w,h,id} rebuilt every frame for mouse hit-testing
export function addButton(x, y, w, h, id) { buttons.push({ x, y, w, h, id }); }

const NAV = [['fish', 'FISH  1'], ['map', 'MAP  2'], ['journal', 'LEDGER  3'], ['shop', 'SHOP  4']];

export function drawToolbar(c) {
  buttons.length = 0;
  c.fillStyle = '#07272b'; c.fillRect(0, 0, W, 54);
  c.fillStyle = COPPER; c.fillRect(0, 54, W, 3);
  txt(c, 'SALTMARSH', 18, 20, 21, PAPER, 'left', 900);
  txt(c, 'LEDGER', 18, 42, 13, COPPER, 'left', 900);
  txt(c, 'festival · trophy derby', 152, 33, 14, '#ffc857', 'left', 800);
  NAV.forEach(([id, label], i) => {
    const x = 398 + i * 112, active = G.screen === id;
    rr(c, x, 9, 104, 36, 9);
    c.fillStyle = active ? COPPER : 'rgba(253,246,227,0.12)'; c.fill();
    txt(c, label, x + 52, 27, 15, active ? '#2c1a0c' : PAPER, 'center', 900);
    addButton(x, 9, 104, 36, 'nav:' + id);
  });
  const td = tide();
  txt(c, '◉ ' + G.coins.toLocaleString() + ' coins', 872, 20, 17, '#ffc857', 'left', 900);
  txt(c, 'caught ' + G.totalCaught + ' · best ' + G.bestKg.toFixed(2) + ' kg', 872, 41, 12.5, '#cfe8dd', 'left', 700);
  txt(c, clockLabel() + '  ' + phaseLabel(), 1064, 20, 16, PAPER, 'left', 900);
  txt(c, td.label + ' · ' + td.metres + ' m', 1064, 41, 12.5, '#9fd8cc', 'left', 700);
  for (const [id, label, x] of [['help', '?', 1212], ['pause', '❚❚', 1244]]) {
    rr(c, x, 10, 30, 34, 8); c.fillStyle = 'rgba(253,246,227,0.14)'; c.fill();
    txt(c, label, x + 15, 27, 15, PAPER, 'center', 900);
    addButton(x, 10, 30, 34, id);
  }
}

// Cover festival banner: sunlit gold pill, dark ink — the season, the day,
// your points and derby rank, all readable at contact-sheet size.
export function drawFestivalBanner(c) {
  const rows = derbyStandings(), you = rows.find((r) => r.you), lead = rows[0];
  const g = c.createLinearGradient(14, 64, 14, 114);
  g.addColorStop(0, '#ffd88a'); g.addColorStop(1, '#f0a84c');
  rr(c, 14, 64, 492, 46, 14); c.fillStyle = g; c.fill();
  c.strokeStyle = '#8a5a1e'; c.lineWidth = 2; c.stroke();
  txt(c, '★ ' + FESTIVAL.name + ' · DAY ' + G.festivalDay + '/' + FESTIVAL.days,
    30, 80, 20, '#4a2c0c', 'left', 900);
  txt(c, FESTIVAL.season, 490, 80, 13, '#6e4210', 'right', 900);
  txt(c, G.festivalPoints.toLocaleString() + ' pts · DERBY #' + you.rank
    + (you.rank === 1 ? ' · you lead!' : ' · ' + lead.name + ' leads by ' + (lead.points - you.points)),
    30, 99, 14, '#6e4210', 'left', 900);
}

// v6 slim rail: tide, tension and the day ledger only — big numbers,
// generous gaps. Sonar forecast, bait choice, weather/season, contracts
// and derby standings moved to the campaign/ledger/shop screens, where
// they have room to be read. The cover is a scene, not a dashboard.
function wrapTxt(c, s, x, y, maxW, size, color, lh = 17) {
  c.font = '900 ' + size + 'px "Segoe UI", system-ui, sans-serif';
  let line = '', yy = y;
  for (const word of s.split(' ')) {
    if (line && c.measureText(line + ' ' + word).width > maxW) {
      txt(c, line, x, yy, size, color, 'left', 900); yy += lh; line = word;
    } else line = line ? line + ' ' + word : word;
  }
  if (line) txt(c, line, x, yy, size, color, 'left', 900);
  return yy;
}

export function drawRightRail(c) {
  const w = WATERS[G.water], td = tide(), tot = creelTotals(), f = G.fight;
  const rail = c.createLinearGradient(PANEL_X, 57, PANEL_X, 720);
  rail.addColorStop(0, '#2e8a92'); rail.addColorStop(1, '#175f6b');
  c.fillStyle = rail; c.fillRect(PANEL_X, 57, W - PANEL_X, 663);
  c.fillStyle = COPPER; c.fillRect(PANEL_X, 57, 3, 663);
  const x = PANEL_X + 16, width = W - PANEL_X - 32;
  const nameParts = w.name.toUpperCase().split(' ');
  txt(c, nameParts[0], x, 82, 20, PAPER, 'left', 900);
  txt(c, nameParts.slice(1).join(' '), x, 105, 20, PAPER, 'left', 900);
  txt(c, w.sub.split(/[·,]/)[0].trim(), x, 126, 11.5, '#bfe8dc', 'left', 700);
  // Tide clock: big clock + phase + metres over a sine curve with a now-marker
  panel(c, x, 140, width, 112, 'rgba(10,64,72,0.55)', 'rgba(253,246,227,0.4)');
  txt(c, 'TIDE CLOCK', x + 12, 156, 11, '#9fd8cc', 'left', 900);
  txt(c, clockLabel(), x + 12, 182, 30, PAPER, 'left', 900);
  txt(c, td.label.toUpperCase(), x + 12, 206, 12.5, '#ffc857', 'left', 900);
  txt(c, td.metres + ' m', x + width - 12, 206, 14, '#5ec8e8', 'right', 900);
  c.strokeStyle = '#5ec8e8'; c.lineWidth = 2.6; c.beginPath();
  for (let i = 0; i <= 48; i++) {
    const h = 4 + i * 0.375, lvl = Math.sin(((h - 5) / 12.4) * Math.PI * 2);
    const px = x + 14 + i * (width - 28) / 48, py = 234 - lvl * 11;
    i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
  }
  c.stroke();
  const nowH = G.dayMinutes / 60, frac = Math.min(1, Math.max(0, (nowH - 4) / 18));
  const mx = x + 14 + frac * (width - 28), my = 234 - td.level * 11;
  c.fillStyle = '#ffc857'; c.beginPath(); c.arc(mx, my, 6, 0, 6.29); c.fill();
  c.strokeStyle = '#2c1a0c'; c.lineWidth = 2; c.stroke();
  // Line tension: the fight in one big number + zoned gauge + advice,
  // with depth/cadence/distance as quiet rows underneath.
  panel(c, x, 268, width, 196, 'rgba(10,64,72,0.55)', 'rgba(253,246,227,0.4)');
  txt(c, 'TENSION', x + 12, 284, 11, '#9fd8cc', 'left', 900);
  txt(c, 'breaks ' + lineBreakN() + ' N', x + width - 12, 284, 11, '#f2d8a8', 'right', 900);
  if (f) {
    txt(c, Math.round(f.strain) + ' N', x + 12, 314, 36,
      f.tension > 88 ? '#ff8a6a' : '#ffc857', 'left', 900);
    const gx = x + 12, gy = 336, gw = width - 24, gh = 16;
    rr(c, gx, gy, gw, gh, 8); c.fillStyle = 'rgba(253,246,227,0.18)'; c.fill();
    c.fillStyle = '#3fae7a'; rr(c, gx + 2, gy + 2, gw * 0.58, gh - 4, 6); c.fill();
    c.fillStyle = '#e0a84c'; c.fillRect(gx + gw * 0.6, gy + 2, gw * 0.24, gh - 4);
    c.fillStyle = '#d8432e'; rr(c, gx + gw * 0.86, gy + 2, gw * 0.13, gh - 4, 6); c.fill();
    const nx = gx + Math.min(1, f.tension / 110) * gw;
    c.fillStyle = '#fff3cf'; c.strokeStyle = '#2c1a0c'; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(nx, gy - 4); c.lineTo(nx - 7, gy - 15); c.lineTo(nx + 7, gy - 15);
    c.closePath(); c.fill(); c.stroke();
    wrapTxt(c, moodAdvice(), x + 12, 368, width - 24, 13.5,
      f.tension > 88 ? '#ff8a6a' : '#ffc857', 17);
    const cad = Math.round(f.cadence || 0);
    const rows = [
      ['FISH DEPTH', (f.depthM || G.lureDepth).toFixed(1) + ' m'],
      ['CADENCE', cad + '/min' + (cad >= 60 && cad <= 84 ? ' ✓' : '')],
      ['DISTANCE', f.dist.toFixed(1) + ' m'],
      ['DRAG Q/E', Math.round(G.drag * 100) + '%'],
    ];
    rows.forEach(([label, value], i) => {
      const ry = 404 + i * 16;
      txt(c, label, x + 12, ry, 10.5, '#9fd8cc', 'left', 900);
      txt(c, value, x + width - 12, ry, 13, PAPER, 'right', 900);
    });
  } else {
    txt(c, 'ready', x + 12, 314, 30, '#7fd4a8', 'left', 900);
    txt(c, 'line breaks ' + lineBreakN() + ' N', x + 12, 346, 13, '#f2d8a8', 'left', 800);
    txt(c, 'drag ' + Math.round(G.drag * 100) + '% · Q/E', x + 12, 368, 13, PAPER, 'left', 800);
    txt(c, rodStats().name, x + 12, 396, 13, COPPER, 'left', 900);
    txt(c, baitStats().name + ' · ' + baitStats().depth.toFixed(1) + ' m', x + 12, 416, 13, PAPER, 'left', 800);
    txt(c, 'B bait · R rod', x + 12, 444, 11.5, '#9fd8cc', 'left', 700);
  }
  // Day ledger summary — catch counted, weighed, priced
  panel(c, x, 480, width, 132, 'rgba(96,54,20,0.72)', 'rgba(255,200,87,0.6)');
  txt(c, "TODAY'S LEDGER", x + 12, 498, 11, '#ffc857', 'left', 900);
  txt(c, tot.count + ' fish', x + 12, 526, 27, PAPER, 'left', 900);
  txt(c, tot.kg.toFixed(2) + ' kg', x + 12, 552, 18, '#f2d8a8', 'left', 900);
  txt(c, tot.coins + ' coins', x + 12, 574, 16, '#ffc857', 'left', 900);
  if (tot.best) wrapTxt(c, 'best ' + SPECIES[tot.best.sp].name + ' '
    + tot.best.kg.toFixed(2) + ' kg', x + 12, 592, width - 24, 11.5, '#cfe8dd', 14);
  txt(c, rodStats().name, x, 640, 12, COPPER, 'left', 800);
  txt(c, 'drag ' + Math.round(G.drag * 100) + '% · B bait · R rod', x, 660, 11, '#bfe8dc', 'left', 700);
  txt(c, '2 map · 3 ledger · 4 shop', x, 680, 11, '#bfe8dc', 'left', 700);
}

// BAIT CHOICE: the active bait big, its real effect (lure depth +
// attraction multiplier, both wired into bite timing and species rolls),
// and the owned alternatives as chips — B cycles through them.
// v6: shown on the shop screen, not the cover rail.
const BAIT_SHORT = ['Worm', 'Spoon', 'Popper', 'Jig', 'Moth', 'Shad'];
export function drawBaitChoice(c, x, y, width) {
  const bait = baitStats();
  panel(c, x, y, width, 60, 'rgba(44,26,12,0.92)', 'rgba(255,200,87,0.65)');
  txt(c, 'BAIT CHOICE · B', x + 12, y + 14, 10.5, '#ffc857', 'left', 900);
  txt(c, bait.depth.toFixed(1) + ' m · attract ' + bait.attract.toFixed(2) + '×',
    x + width - 12, y + 14, 11.5, '#7fd4a8', 'right', 900);
  txt(c, '● ' + bait.name, x + 12, y + 33, 17.5, PAPER, 'left', 900);
  const owned = BAITS.map((b, i) => i).filter((i) => G.ownedBaits[i]);
  const chipW = Math.min(72, (width - 24) / Math.max(1, owned.length) - 6);
  owned.forEach((i, k) => {
    const cx = x + 12 + k * (chipW + 6);
    rr(c, cx, y + 42, chipW, 15, 7);
    c.fillStyle = i === G.bait ? '#ffc857' : 'rgba(253,246,227,0.16)'; c.fill();
    txt(c, BAIT_SHORT[i], cx + chipW / 2, y + 50, 11, i === G.bait ? '#4a2c0c' : '#cfe8dd', 'center', 900);
  });
}

// SONAR FORECAST panel — v6 lives on the campaign map (and a summary
// strip in the shop), not on the cover rail.
export function drawSonar(c, x, y, width) {
  const w = WATERS[G.water], lvl = G.upgrades.sonar;
  panel(c, x, y, width, 130, 'rgba(8,52,62,0.92)', 'rgba(94,200,232,0.55)');
  txt(c, 'SONAR FORECAST · ' + w.name.toUpperCase(), x + 12, y + 16, 11, '#5ec8e8', 'left', 900);
  const depthHere = (w.depth[0] + Math.min(1, Math.max(0, (G.aim.x - 330) / 700)) * (w.depth[1] - w.depth[0])).toFixed(1);
  txt(c, lvl >= 1 ? depthHere + ' m' : '— m', x + width - 12, y + 18, 21, PAPER, 'right', 900);
  // cone + bottom profile
  c.strokeStyle = 'rgba(94,200,232,0.35)'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(x + width / 2, y + 28); c.lineTo(x + 26, y + 88);
  c.moveTo(x + width / 2, y + 28); c.lineTo(x + width - 26, y + 88); c.stroke();
  c.strokeStyle = '#c98a4c'; c.lineWidth = 3; c.beginPath();
  for (let i = 0; i <= 20; i++) {
    const px = x + 18 + i * (width - 36) / 20;
    const py = y + 80 + Math.sin(i * 1.35 + G.water * 3) * 7 + i * 0.4;
    i === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
  }
  c.stroke();
  if (lvl >= 2) { // fish marks: arches that drift with the tide
    const td = tide();
    for (let i = 0; i < 4; i++) {   // v5b: four calm marks, not six
      const mx = x + 34 + ((i * 58 + G.t * (3 + td.level * 4)) % (width - 60));
      const my = y + 42 + (i % 3) * 16 + Math.sin(G.t * 1.4 + i * 2) * 3;
      c.strokeStyle = i === 2 ? '#ffc857' : '#7fd4a8'; c.lineWidth = 2.6;
      c.beginPath(); c.arc(mx, my, 8, 3.5, 5.9); c.stroke();
    }
  } else {
    txt(c, 'upgrade sonar to see fish marks', x + width / 2, y + 58, 12, '#7fa8a0', 'center', 700);
  }
  // Forecast line: best feeding window in the next 6 h + prize species/depth
  const fc = sonarForecast();
  txt(c, lvl >= 2 ? 'Best ' + fc.window + ' · ' + fc.name + ' at ' + fc.depth + ' m'
    : 'forecast needs a chirp unit', x + 12, y + 104, 12.5, '#ffd88a', 'left', 900);
  txt(c, lvl >= 2 ? 'temp ' + w.temp.toFixed(1) + '°C' : 'temp —', x + 12, y + 121, 11.5, '#cfe8dd', 'left', 800);
  txt(c, lvl >= 3 ? 'current ' + w.current.toFixed(1) + ' kn' : 'current —', x + width - 12, y + 121, 11.5, '#cfe8dd', 'right', 800);
}

export function drawLineAndBobber(c) {
  const tip = G.rodTipNow || ROD_TIP;
  if (G.phase === 'idle' || G.phase === 'landed' || G.phase === 'snapped') {
    drawAim(c);
    c.strokeStyle = 'rgba(253,246,227,0.75)'; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(tip.x, tip.y);
    c.quadraticCurveTo(tip.x + 26, tip.y + 74, tip.x + 8, tip.y + 118 + Math.sin(G.t * 2) * 3); c.stroke();
    bobber(c, tip.x + 8, tip.y + 122 + Math.sin(G.t * 2) * 3);
    return;
  }
  if (G.phase === 'charging') {
    drawAim(c);
    c.strokeStyle = 'rgba(253,246,227,0.85)'; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(tip.x, tip.y);
    c.quadraticCurveTo(tip.x - 40 - G.power * 60, tip.y + 30, tip.x - 70 - G.power * 90, tip.y + 96); c.stroke();
    bobber(c, tip.x - 70 - G.power * 90, tip.y + 100);
    // power meter arc by the rod
    panel(c, 330, 250, 210, 58);
    txt(c, 'CAST POWER', 346, 268, 11, '#9fd8cc', 'left', 900);
    bar(c, 346, 282, 178, 14, G.power, G.power > 0.85 ? '#ff7a5c' : '#ffc857');
    txt(c, Math.round(6 + G.power * (rodStats().cast - 6)) + ' m', 524, 268, 15, PAPER, 'right', 900);
    return;
  }
  if (G.phase === 'flying') {
    c.strokeStyle = 'rgba(253,246,227,0.9)'; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(tip.x, tip.y);
    c.quadraticCurveTo((tip.x + G.lure.x) / 2, Math.min(tip.y, G.lure.y) - 40, G.lure.x, G.lure.y); c.stroke();
    bobber(c, G.lure.x, G.lure.y);
    return;
  }
  if (G.phase === 'waiting' || G.phase === 'bite') {
    const dip = G.phase === 'bite' ? 13 + Math.sin(G.t * 26) * 4 : Math.sin(G.t * 2.4) * 3;
    c.strokeStyle = 'rgba(253,246,227,0.85)'; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(tip.x, tip.y);
    c.quadraticCurveTo((tip.x + G.bobber.x) / 2, Math.max(tip.y, G.bobber.y) - 26, G.bobber.x, G.bobber.y + dip); c.stroke();
    bobber(c, G.bobber.x, G.bobber.y + dip);
    if (G.phase === 'bite') {
      const bx = G.bobber.x, by = G.bobber.y - 64 + Math.sin(G.t * 10) * 4;
      c.fillStyle = '#ffcf3f'; c.strokeStyle = '#7a3f10'; c.lineWidth = 3;
      c.beginPath(); c.arc(bx, by, 27, 0, 6.29); c.fill(); c.stroke();
      txt(c, '!', bx, by + 1, 38, '#7a3f10', 'center', 900);
      bar(c, bx - 44, by + 36, 88, 9, G.biteT / G.biteWindow, '#ff7a5c');
      txt(c, 'STRIKE!  SPACE / CLICK', bx, by + 58, 15, '#fff3cf', 'center', 900);
    } else {
      txt(c, 'lure ' + G.lureDepth.toFixed(1) + ' m · cast ' + G.castM.toFixed(1) + ' m',
        G.bobber.x, G.bobber.y - 34, 13, 'rgba(253,246,227,0.92)', 'center', 800);
    }
    return;
  }
  if (G.phase === 'fight' && G.fight) drawFight(c, tip);
}

function bobber(c, x, y) {
  c.fillStyle = '#e8e2d2'; c.beginPath(); c.arc(x, y, 9, 0, 6.29); c.fill();
  c.fillStyle = '#d8432e'; c.beginPath(); c.arc(x, y, 9, 3.14, 6.29); c.fill();
  c.fillStyle = '#2c2118'; c.fillRect(x - 1.6, y - 19, 3.2, 11);
  c.fillStyle = '#ffc857'; c.beginPath(); c.arc(x, y - 20, 3.6, 0, 6.29); c.fill();
}
function drawAim(c) {
  const { x, y } = G.aim;
  c.strokeStyle = 'rgba(255,200,87,0.95)'; c.lineWidth = 2.6;
  c.beginPath(); c.ellipse(x, y, 34 + Math.sin(G.t * 4) * 4, 12, 0, 0, 6.29); c.stroke();
  c.beginPath(); c.ellipse(x, y, 15, 5.5, 0, 0, 6.29); c.stroke();
  c.beginPath(); c.moveTo(x, y - 30); c.lineTo(x, y - 15); c.moveTo(x, y + 15); c.lineTo(x, y + 30); c.stroke();
  const w = WATERS[G.water];
  const depth = (w.depth[0] + Math.min(1, Math.max(0, (x - 330) / 700)) * (w.depth[1] - w.depth[0])).toFixed(1);
  panel(c, x - 86, y - 76, 172, 38, 'rgba(7,39,43,0.85)');
  txt(c, 'spot depth ' + depth + ' m', x, y - 57, 14, PAPER, 'center', 900);
}

function drawFight(c, tip) {
  const f = G.fight, sp = SPECIES[f.sp];
  const fx = fishScreenX(), fy = fishScreenY(), pose = fishPose();
  const wag = Math.sin(G.t * (pose.jumping ? 16 : 7)) * (pose.jumping ? 0.8 : 0.5);
  // hero fish, scaled up so it owns the thumbnail: v6 the 139 cm cover
  // pike draws ~300 px long beside the angler on its leap arc, in the
  // wider scenic water the slim rail freed up. L is capped so a giant
  // sturgeon cannot swallow the right rail.
  const spF = 0.7 + sp.len * 0.27;
  const L = Math.min(405, (100 + f.kg * 4.4) * 1.8 * spF), L0 = L / spF, hgt = L * sp.deep;
  const heroS = L / 165;   // splash/spoon scale, tracks the hero fish
  const waterY = FISH_WATER_Y + 10;
  const rot = pose.jumping ? pose.rot : Math.sin(G.t * 3.1) * 0.05;
  // mouth + tail in screen space, through the same rotation the body gets,
  // so the line, spoon and splash all attach to the fish that is drawn
  const place = (lx, ly) => ({
    x: fx + lx * Math.cos(rot) - ly * Math.sin(rot),
    y: fy + lx * Math.sin(rot) + ly * Math.cos(rot),
  });
  const mouth = place(-L * 0.5, hgt * 0.05);
  const tail = place(L * 0.6, wag * 12 * heroS);
  // shadow on the water under the fish, softer/smaller the higher it leaps,
  // plus broken reflection streaks in the fish's own colours
  const lift = Math.max(0, waterY - fy);
  c.fillStyle = 'rgba(6,40,46,' + Math.max(0.16, 0.42 - lift * 0.0022) + ')';
  c.beginPath(); c.ellipse(fx + 16, waterY + 8, L * (0.52 - lift * 0.0009), 11, 0, 0, 6.29); c.fill();
  c.globalAlpha = 0.35; c.fillStyle = sp.body;
  for (let i = 0; i < 7; i++) {
    const wdt = L * (0.44 - i * 0.045);
    c.fillRect(fx + 14 - wdt / 2 + Math.sin(G.t * 3 + i * 1.9) * 9, waterY + 16 + i * 9, wdt, 3);
  }
  c.globalAlpha = 1;
  drawWake(c, fx, tail, waterY, pose, L);
  // taut line rod-tip -> mouth: near-straight under load, colour warns
  const sag = Math.max(1.5, 40 - f.tension * 0.42);
  c.strokeStyle = f.tension > 88 ? '#ff6a4c' : f.tension > 66 ? '#ffc857' : 'rgba(253,246,227,0.95)';
  c.lineWidth = f.tension > 80 ? 3.8 : 2.6; c.lineCap = 'round';   // v5b: taut line reads shrunk
  c.beginPath(); c.moveTo(tip.x, tip.y);
  c.quadraticCurveTo((tip.x + mouth.x) / 2, (tip.y + mouth.y) / 2 + sag, mouth.x, mouth.y); c.stroke();
  // the copper spoon it took, glinting at the jaw
  c.save(); c.translate(mouth.x - 3, mouth.y + 5); c.rotate(0.7 + Math.sin(G.t * 9) * 0.25);
  c.scale(heroS, heroS);
  const spoon = c.createLinearGradient(-9, 0, 9, 0);
  spoon.addColorStop(0, '#f0b070'); spoon.addColorStop(1, '#a85a28');
  c.fillStyle = spoon; c.beginPath(); c.ellipse(0, 0, 10, 4.6, 0, 0, 6.29); c.fill();
  c.strokeStyle = '#e8d8b0'; c.lineWidth = 1.8;
  c.beginPath(); c.arc(11, 3, 4.4, 0.4, 4.6); c.stroke(); c.restore();
  // spine bend scales with the fish so the arch keeps its proportion
  drawFish(c, sp, fx, fy, L0, -1, wag, 1, rot, pose.bend * heroS);
  if (!pose.jumping) { // half-submerged: waterline over the belly, bow foam at the head
    c.fillStyle = 'rgba(18,84,92,0.42)'; c.fillRect(fx - L * 0.72, fy + hgt * 0.24, L * 1.44, 42);
    c.strokeStyle = 'rgba(235,250,245,0.8)'; c.lineWidth = 2.6;
    c.beginPath(); c.ellipse(mouth.x + 8, waterY, 30, 6.5, 0, 3.3, 6.1); c.stroke();
  }
  // TROPHY CATCH pill (v6 slim): one dark band clear of the leap and
  // the sun — species, weight, what it beats, festival points if landed.
  const cardY = Math.max(122, Math.min(fy, waterY) - 168);
  const pts = festivalPointsFor(f.kg, sp.rarity, !G.journal[f.sp]);
  panel(c, fx - 190, cardY, 380, 62, 'rgba(44,26,12,0.92)', '#ffc857');
  txt(c, '★ ' + sp.name + '  ≈ ' + f.kg.toFixed(2) + ' kg · ' + f.cm + ' cm',
    fx, cardY + 21, 20, PAPER, 'center', 900);
  txt(c, RARITY[sp.rarity] + ' · ' + (f.kg > G.bestKg ? 'beats best ' + G.bestKg.toFixed(2) + ' kg · ' : '')
    + '+' + pts + ' festival pts', fx, cardY + 45, 13.5, '#ffd88a', 'center', 900);
  // v6b proof chip: ONE slim row under the trophy card — fish stamina,
  // live contract progress and the bait on the line. The fight's depth
  // without bringing back the sonar/weather/derby dashboard panels.
  const ct = CONTRACTS[G.contract], prog = G.contractProgress[G.contract] || 0;
  const ctTxt = ct.kind === 'weight' ? prog.toFixed(1) + '/' + ct.need + ' kg'
    : ct.kind === 'count' ? prog + '/' + ct.need + ' fish' : ct.short;
  const chipTxt = 'stamina ' + Math.round(f.stamina / f.staminaMax * 100)
    + '% · contract ' + ctTxt + ' · bait ' + baitStats().name;
  c.font = '900 14px "Segoe UI", system-ui, sans-serif';
  const chipW = c.measureText(chipTxt).width + 36;
  const chipX = Math.max(14, Math.min(PANEL_X - chipW - 14, fx - chipW / 2));
  panel(c, chipX, cardY + 68, chipW, 29, 'rgba(10,64,72,0.92)', 'rgba(255,200,87,0.75)');
  txt(c, chipTxt, chipX + chipW / 2, cardY + 83, 14, '#ffe9b0', 'center', 900);
  // v6b mood pill: the telegraph AT the line, small and loud — the
  // player reads the surge where the line meets the fish, not in a rail.
  const moodPill = { surge: 'SURGE — ease off!', dive: 'DIVE — hold steady!',
    shake: 'HEAD-SHAKE — keep tension!' }[f.mood];
  if (moodPill) {
    c.font = '900 16px "Segoe UI", system-ui, sans-serif';
    const pillW = c.measureText(moodPill).width + 34;
    const pillX = Math.max(14, Math.min(PANEL_X - pillW - 14, mouth.x - pillW / 2 - 105));
    const pillY = Math.min(660, mouth.y + 40);
    panel(c, pillX, pillY, pillW, 32, 'rgba(201,58,38,0.96)', '#ffd88a');
    txt(c, moodPill, pillX + pillW / 2, pillY + 17, 16, '#fff3cf', 'center', 900);
  }
}

// Splash crown, foam rings, V-wake and droplet trail, all anchored where the
// tail left the water — the disturbance belongs to this fish, at this spot.
function drawWake(c, fx, tail, waterY, pose, L) {
  const ox = pose.jumping ? tail.x - L * 0.16 : fx + L * 0.34;   // splash origin
  const s = L / 165;   // crown/droplet scale tracks the hero fish (1.22 on cover)
  // V-wake trailing behind (the fish runs toward the angler, left)
  c.strokeStyle = 'rgba(230,248,240,0.5)'; c.lineWidth = 2.6; c.lineCap = 'round';
  for (const s of [-1, 1]) {
    c.beginPath(); c.moveTo(ox - 8, waterY + 2);
    c.quadraticCurveTo(ox + L * 0.55, waterY + s * 15, ox + L * 1.05, waterY + s * 30); c.stroke();
    c.globalAlpha = 0.55;
    c.beginPath(); c.moveTo(ox + 16, waterY + s * 5);
    c.quadraticCurveTo(ox + L * 0.6, waterY + s * 22, ox + L * 0.95, waterY + s * 40); c.stroke();
    c.globalAlpha = 1;
  }
  // expanding foam rings at the origin — v7: one more bright inner ring
  // so the burst point itself glows against the dawn water
  for (const [rx, a] of [[L * 0.7, 0.26], [L * 0.54, 0.42], [L * 0.38, 0.62], [L * 0.22, 0.9]]) {
    c.strokeStyle = 'rgba(235,250,245,' + a + ')'; c.lineWidth = 3.2;
    c.beginPath(); c.ellipse(ox, waterY + 3, rx, rx * 0.21, 0, 0, 6.29); c.stroke();
  }
  // foam patch + crown spikes where the body burst through — v7: taller,
  // denser crown, the splash stands up instead of lying flat
  c.fillStyle = 'rgba(240,252,248,0.9)';
  c.beginPath(); c.ellipse(ox, waterY + 2, L * 0.34, 8.5 * s, 0, 0, 6.29); c.fill();
  c.strokeStyle = 'rgba(240,252,248,0.8)'; c.lineWidth = 2.9 * s;
  for (let i = 0; i < 13; i++) {
    const a = -Math.PI / 2 + (i / 12 - 0.5) * 2.1 + Math.sin(i * 5.3) * 0.09;
    const len = (20 + Math.abs(Math.sin(i * 2.7)) * 34) * s;
    c.beginPath(); c.moveTo(ox + Math.cos(a) * L * 0.15, waterY);
    c.lineTo(ox + Math.cos(a) * (L * 0.15 + len * 0.72), waterY + Math.sin(a) * len); c.stroke();
  }
  // droplets: a fan off the crown plus a trail arcing from origin to tail,
  // so eye travels water -> spray -> fish in one connected gesture.
  // v7: a wider, higher fan, and every fifth droplet catches the sun gold.
  for (let i = 0; i < 54; i++) {
    const a = -Math.PI / 2 + Math.sin(i * 12.9898) * 1.05;
    const reach = (30 + Math.abs(Math.sin(i * 78.233)) * 92) * s;
    c.fillStyle = i % 5 === 0 ? 'rgba(255,205,120,0.95)' : 'rgba(235,250,245,0.95)';
    c.beginPath();
    c.arc(ox + Math.cos(a) * reach * 1.2, waterY + Math.sin(a) * reach,
      (1.7 + Math.abs(Math.sin(i * 3.7)) * 2.8) * s, 0, 6.29); c.fill();
  }
  if (pose.jumping) {
    c.fillStyle = 'rgba(235,250,245,0.95)';
    for (let i = 0; i < 30; i++) {
      const t = i / 29;
      const x = ox + (tail.x - ox) * t + Math.sin(i * 9.3) * 9;
      const y = waterY + (tail.y - waterY) * t - Math.sin(t * Math.PI) * 16 + Math.cos(i * 7.1) * 7;
      c.globalAlpha = 0.45 + t * 0.55;
      c.beginPath(); c.arc(x, y, (1.6 + Math.abs(Math.sin(i * 4.3)) * 2.4) * s, 0, 6.29); c.fill();
    }
    c.globalAlpha = 1;
  }
}

// v6: no bottom dashboard. During a fight the slim rail carries tension
// + telemetry and the water runs to the bottom edge (splash, reflection,
// reeds). Between fights one quiet hint pill sits bottom-left.
export function drawBottomHud(c) {
  if (G.fight) return;
  const hints = {
    idle: 'Aim with mouse · HOLD click / SPACE to charge, release to cast',
    charging: 'Release to cast — longer casts reach deeper, bigger fish',
    flying: 'Cast away…', waiting: 'Watch the bobber. Nibbles tease; the ! is the real bite',
    bite: 'STRIKE NOW — click or SPACE inside the window!',
    landed: 'Landed! Hold click / SPACE to cast again', snapped: 'Hold click / SPACE to cast again',
  };
  panel(c, 14, 652, 700, 54, 'rgba(10,64,72,0.88)');
  txt(c, hints[G.phase] || '', 30, 670, 15.5, PAPER, 'left', 800);
  txt(c, 'cast ' + rodStats().cast + ' m · lure ' + baitStats().depth.toFixed(1)
    + ' m · line breaks ' + lineBreakN() + ' N · drag ' + Math.round(G.drag * 100) + '%',
    30, 693, 12.5, '#9fd8cc', 'left', 700);
}

export function drawCatchCard(c) {
  if (!G.lastCatch || G.catchCardT <= 0) return;
  const lc = G.lastCatch, sp = SPECIES[lc.sp];
  const x = 330, y = 150;
  panel(c, x, y, 344, 216, 'rgba(14,74,82,0.97)', RARITY_COLOR[sp.rarity]);
  txt(c, lc.isNew ? '★ TROPHY CATCH — NEW SPECIES' : lc.isRecord ? '★ TROPHY CATCH — PERSONAL RECORD' : '★ TROPHY CATCH — LANDED',
    x + 172, y + 26, 13, '#ffc857', 'center', 900);
  drawFish(c, sp, x + 172, y + 84, 196, 1, Math.sin(G.t * 6) * 0.18);
  txt(c, sp.name, x + 172, y + 138, 24, PAPER, 'center', 900);
  txt(c, lc.kg.toFixed(2) + ' kg · ' + lc.cm + ' cm · ' + RARITY[sp.rarity] + ' · +' + lc.coins + ' coins',
    x + 172, y + 164, 15, RARITY_COLOR[sp.rarity], 'center', 800);
  if (lc.festivalPts) txt(c, '★ +' + lc.festivalPts + ' festival pts · derby #' + derbyStandings().find((r) => r.you).rank,
    x + 172, y + 190, 15, '#ffc857', 'center', 900);
}

export function drawMessage(c) {
  if (G.messageT <= 0 || !G.message) return;
  c.font = '800 16px "Segoe UI", system-ui, sans-serif';
  const w = Math.min(940, c.measureText(G.message).width + 44);
  panel(c, (PANEL_X - w) / 2, 124, w, 40, 'rgba(74,44,12,0.94)', 'rgba(255,200,87,0.7)');
  txt(c, G.message, PANEL_X / 2, 144, 16, '#fff3cf', 'center', 800);
}

export function drawOverlays(c) {
  if (G.paused) {
    c.fillStyle = 'rgba(4,24,28,0.72)'; c.fillRect(0, 54, W, 666);
    txt(c, 'PAUSED', W / 2, 330, 54, PAPER, 'center', 900);
    txt(c, 'Press P or click ❚❚ to keep fishing', W / 2, 378, 18, '#9fd8cc', 'center', 700);
  }
  if (G.help) {
    c.fillStyle = 'rgba(4,24,28,0.8)'; c.fillRect(0, 54, W, 666);
    panel(c, 290, 110, 700, 520, 'rgba(10,49,56,0.98)', COPPER);
    txt(c, 'HOW TO FISH THE LEDGER', 640, 152, 30, PAPER, 'center', 900);
    const lines = [
      ['1 · Pick a spot', 'Mouse aims on the water. Deeper spots (right) hold bigger fish; sonar shows marks.'],
      ['2 · Cast', 'HOLD click / SPACE to charge power, release to throw. Rod sets your range.'],
      ['3 · Strike', 'Nibbles dip the bobber. When the ! pops, click / SPACE inside the shrinking bar.'],
      ['4 · Fight by reading', 'HOLD to reel while the fish RESTS. RELEASE on SURGE and DIVE or tension'],
      ['', 'climbs past the line’s breaking strain and it snaps. Q/E sets drag: tight drag'],
      ['', 'gains line faster but spikes tension harder. Keep CADENCE in the 60–84/min'],
      ['', 'sweet band to tire it fast; watch FISH DEPTH as it dives.'],
      ['5 · Work the tide', 'Moving water + gloaming + mist or rain = hungry fish. The SONAR FORECAST'],
      ['', 'names the best feeding window, prize species and depth; BAIT CHOICE (B)'],
      ['', 'sets lure depth + attraction. Species cruise visibly under the surface.'],
      ['6 · Campaign', '20 contracts (M) unlock 8 waters, 48 species. The creel pays coins on landing.'],
      ['7 · Festival derby', 'Five festival days: every fish scores pts (weight + rarity). The derby'],
      ['', 'leader fishes beside you in a skiff — outscore Mara Vane and four rivals.'],
      ['8 · Gear', 'Shop (4): 16 gear — 6 rods, 6 baits, reel/line/sonar/boat, 3 saved loadouts.'],
      ['', 'Progress saves automatically in this browser.'],
    ];
    lines.forEach(([a, b], i) => {
      txt(c, a, 340, 186 + i * 30, 15.5, '#ffc857', 'left', 900);
      txt(c, b, 520, 186 + i * 30, 15, PAPER, 'left', 600);
    });
    txt(c, 'Press H or click ? to close', 640, 606, 15, '#9fd8cc', 'center', 800);
  }
}
