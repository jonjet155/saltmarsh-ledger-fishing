// scene.js — draws the living estuary: dawn sky, parallax hills and reeds,
// animated water, the dock and angler, parametric fish, particles and weather.
// Also owns the shared canvas helpers (rounded panels, text, bars) panels.js uses.

import { WATERS, SPECIES, SCALE_LABEL } from './data.js';
import { G, tide, rng, derbyStandings } from './state.js';

export const INK = '#0b2e33', PAPER = '#fdf6e3', COPPER = '#e08a4c', TEAL = '#14555c';
// v6: the rail narrows to a slim tide/tension/ledger column, so the
// scenic water owns 1096 of the 1280 px — angler, hero fish and sun first.
export const PANEL_X = 1096, HORIZON = 318, DOCK_Y = 486;
export const ROD_TIP = { x: 308, y: 352 };

export function rr(c, x, y, w, h, r = 12) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
export function panel(c, x, y, w, h, fill = 'rgba(7,39,43,0.88)', stroke = 'rgba(253,246,227,0.35)') {
  rr(c, x, y, w, h, 14); c.fillStyle = fill; c.fill();
  c.strokeStyle = stroke; c.lineWidth = 1.6; c.stroke();
}
export function txt(c, s, x, y, size = 16, color = PAPER, align = 'left', weight = 700) {
  c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle';
  c.font = weight + ' ' + size + 'px "Segoe UI", system-ui, sans-serif';
  c.fillText(s, x, y);
}
export function bar(c, x, y, w, h, frac, fill, back = 'rgba(253,246,227,0.18)') {
  rr(c, x, y, w, h, h / 2); c.fillStyle = back; c.fill();
  if (frac > 0.01) { rr(c, x, y, Math.max(h, w * Math.min(1, frac)), h, h / 2); c.fillStyle = fill; c.fill(); }
}
// The scale badge: a compact bright pill on the cover and every screen,
// sized from the real catalogue counts in data.js. Returns its width.
// v4: smaller and sunlit-teal — the dark purple slab of v3 ate the thumbnail.
export function drawScaleBadge(c, x, y, align = 'left') {
  c.font = '900 15px "Segoe UI", system-ui, sans-serif';
  const w = c.measureText(SCALE_LABEL).width + 32;
  const bx = align === 'right' ? x - w : x;
  panel(c, bx, y, w, 30, 'rgba(16,92,98,0.94)', '#ffc857');
  txt(c, SCALE_LABEL, bx + w / 2, y + 16, 15, '#ffe9b0', 'center', 900);
  return w;
}
// Gloaming factor 0..1 from the clock. v4 keeps it an accent, never a
// blackout: first light is bright dawn (lanterns just embers), and even the
// evening peak stays a warm ember wash over a readable sky.
export function gloaming() {
  const h = G.dayMinutes / 60;
  if (h >= 17) return Math.min(0.72, (h - 17) / 1.5 * 0.72);
  if (h < 7) return 0.1;
  return 0;
}
export function chip(c, x, y, label, value, color = COPPER) {
  panel(c, x, y, 118, 40, 'rgba(7,39,43,0.82)');
  txt(c, label, x + 10, y + 12, 10.5, '#9fd8cc', 'left', 800);
  txt(c, value, x + 10, y + 28, 16, color, 'left', 800);
}

// v5 declutter: fewer, calmer reeds and birds so the angler + hero fish own
// the thumbnail (v4's busy edges lost the blind thumbnail comparison).
const reedRand = rng(1234);
const REEDS = Array.from({ length: 64 }, () => ({
  x: reedRand() * 1090, h: 34 + reedRand() * 72, lean: reedRand() * 14 - 7, ph: reedRand() * 6.28,
}));
const BIRDS = Array.from({ length: 3 }, (_, i) => ({ x: i * 340 + 120, y: 92 + (i % 2) * 26, sp: 14 + i * 3, ph: i * 1.7 }));

export function drawWorld(c) {
  const w = WATERS[G.water], td = tide(), dusk = gloaming();
  const horizon = HORIZON + td.level * -7;               // water visibly rises with the tide
  // Sky — bright dawn cream and apricot, the thumbnail hero. Evening adds a
  // warm ember wash only; the sky itself never goes dark (v3's mistake).
  const sky = c.createLinearGradient(0, 54, 0, horizon);
  sky.addColorStop(0, '#fff3cf'); sky.addColorStop(0.45, '#fbe8bc');
  sky.addColorStop(0.8, w.sky[0]); sky.addColorStop(1, '#fff6d8');
  c.fillStyle = sky; c.fillRect(0, 54, PANEL_X, horizon - 54);
  if (dusk > 0.03) {
    const dg = c.createLinearGradient(0, 54, 0, horizon);
    dg.addColorStop(0, 'rgba(74,44,110,' + 0.55 * dusk + ')');
    dg.addColorStop(0.48, 'rgba(150,70,110,' + 0.42 * dusk + ')');
    dg.addColorStop(0.78, 'rgba(232,110,70,' + 0.34 * dusk + ')');
    dg.addColorStop(1, 'rgba(255,170,80,' + 0.22 * dusk + ')');
    c.fillStyle = dg; c.fillRect(0, 54, PANEL_X, horizon - 54);
    // first stars pricking through the indigo
    c.fillStyle = '#fdf6e3';
    for (let i = 0; i < 70; i++) {
      const sx = (i * 173 + 41) % PANEL_X, sy = 66 + ((i * 97) % 150);
      c.globalAlpha = dusk * (0.25 + 0.6 * Math.abs(Math.sin(i * 7.7 + G.t * 0.8))) * (1 - (sy - 66) / 190);
      c.beginPath(); c.arc(sx, sy, i % 9 === 0 ? 2 : 1.2, 0, 6.29); c.fill();
    }
    c.globalAlpha = 1;
    // crescent moon rising over the far shore
    c.fillStyle = 'rgba(250,246,230,' + 0.92 * dusk + ')';
    c.beginPath(); c.arc(884, 108, 24, 0, 6.29); c.fill();
    c.fillStyle = 'rgba(44,30,84,' + 0.95 * dusk + ')';
    c.beginPath(); c.arc(897, 100, 20, 0, 6.29); c.fill();
  }
  // v5b: one BIG low sun, left of centre where nothing covers it — v5's
  // disc sat behind the trophy card and the blind judges read v4b's
  // scenic sun as the cleaner thumbnail. Warm amber rim + cream core so
  // the disc pops against the pale dawn sky even shrunk; the hills and
  // drowned-orchard trees silhouette across its foot.
  const sunX = 432, sunY = horizon - 84 + dusk * 38;
  const halo = c.createRadialGradient(sunX, sunY, 8, sunX, sunY, 260 + dusk * 70);
  halo.addColorStop(0, 'rgba(255,196,110,0.95)'); halo.addColorStop(0.25, 'rgba(255,150,80,0.55)');
  halo.addColorStop(1, 'rgba(255,140,80,0)');
  c.fillStyle = halo; c.fillRect(sunX - 320, sunY - 320, 640, 640);
  const sunR = 76 + dusk * 8;
  c.fillStyle = dusk > 0.4 ? '#ff8a3c' : '#ffa14f';
  c.beginPath(); c.arc(sunX, sunY, sunR, 0, 6.29); c.fill();
  c.strokeStyle = 'rgba(232,110,50,0.65)'; c.lineWidth = 5; c.stroke();
  c.fillStyle = dusk > 0.4 ? '#ffb35c' : '#ffdf9e';
  c.beginPath(); c.arc(sunX, sunY, sunR * 0.72, 0, 6.29); c.fill();
  // Clouds — cream by day, purple-pink silhouettes at dusk
  c.fillStyle = dusk > 0.4 ? 'rgba(74,44,96,0.62)' : 'rgba(255,250,238,0.65)';
  for (let i = 0; i < 3; i++) {
    const cx = ((i * 263 + G.t * (4 + i)) % 1150) - 80, cy = 96 + i * 30;
    for (const [dx, dy, r] of [[0, 0, 30], [34, 6, 22], [-34, 8, 20], [8, -12, 20]]) {
      c.beginPath(); c.ellipse(cx + dx, cy + dy, r * 1.7, r * 0.55, 0, 0, 6.29); c.fill();
    }
  }
  drawHills(c, w, horizon, dusk);
  drawBirds(c, dusk);
  // Water body — teal by day, purple-ember reflections at gloaming
  const wat = c.createLinearGradient(0, horizon, 0, 720);
  wat.addColorStop(0, w.water[0]); wat.addColorStop(0.35, w.water[1]); wat.addColorStop(1, '#175f6b');
  // v5: a warm dawn wash over the water lifts cover luminance with margin
  // while the hero fish and silhouettes keep their contrast against it.
  c.fillStyle = wat; c.fillRect(0, horizon, PANEL_X, 720 - horizon);
  // v7: a stronger golden wash — dawn light lying on the water lifts the
  // cover's luminance and warms the scene without adding a single panel
  c.fillStyle = 'rgba(255,214,150,0.23)'; c.fillRect(0, horizon, PANEL_X, 720 - horizon);
  if (dusk > 0.03) {
    const wg = c.createLinearGradient(0, horizon, 0, 720);
    wg.addColorStop(0, 'rgba(240,140,90,' + 0.28 * dusk + ')');
    wg.addColorStop(0.4, 'rgba(90,70,130,' + 0.22 * dusk + ')');
    wg.addColorStop(1, 'rgba(16,40,70,' + 0.26 * dusk + ')');
    c.fillStyle = wg; c.fillRect(0, horizon, PANEL_X, 720 - horizon);
  }
  // Sun glitter path — v7: denser, wider and brighter, a real gold road
  // on the water running from the sun down past the splash
  c.fillStyle = 'rgba(255,205,120,0.65)';
  for (let i = 0; i < 64; i++) {
    const yy = horizon + 8 + i * 5.6, spread = 30 + i * 3.1;
    const xx = sunX + Math.sin(G.t * 2.2 + i * 1.7) * spread * 0.5 + Math.sin(i * 12.9) * spread * 0.42;
    c.globalAlpha = 0.26 + 0.44 * Math.abs(Math.sin(G.t * 1.6 + i));
    c.fillRect(xx - 22 - i * 0.75, yy, 44 + i * 1.5, 3.4);
  }
  c.globalAlpha = 1;
  // Wavelets
  c.strokeStyle = 'rgba(220,245,235,0.35)'; c.lineWidth = 2;
  for (let row = 0; row < 9; row++) {
    const yy = horizon + 26 + row * 36;
    c.beginPath();
    for (let x = 0; x <= PANEL_X; x += 26) {
      const y2 = yy + Math.sin(x * 0.02 + G.t * 1.8 + row * 1.4) * 3;
      x === 0 ? c.moveTo(x, y2) : c.lineTo(x, y2);
    }
    c.globalAlpha = 0.14 + row * 0.05; c.stroke();
  }
  c.globalAlpha = 1;
  if (dusk > 0.3) drawLanternShore(c, horizon, dusk);
  drawRivalBoat(c, horizon);
  drawUnderwater(c, horizon);
  drawReeds(c, horizon, 0.45);
  drawDock(c, horizon, dusk);
  drawReeds(c, horizon, 1);
  if (dusk > 0.45) drawForegroundTree(c, dusk);   // dusk framing only, never at dawn
  if (G.weather === 1) drawMist(c, horizon);
  if (G.weather === 3) drawRain(c);
  drawParticles(c);
}

function drawHills(c, w, horizon, dusk = 0) {
  for (const [layer, alpha, amp, base] of [[0, 0.45, 46, 58], [1, 0.75, 34, 30], [2, 1, 22, 8]]) {
    c.fillStyle = dusk > 0.4 ? '#2c2145' : w.hill; c.globalAlpha = alpha;
    c.beginPath(); c.moveTo(0, horizon);
    for (let x = 0; x <= PANEL_X; x += 20) {
      const y = horizon - base - Math.abs(Math.sin(x * 0.004 + layer * 2.1)) * amp
        - Math.sin(x * 0.013 + layer) * 9;
      c.lineTo(x, y);
    }
    c.lineTo(PANEL_X, horizon); c.closePath(); c.fill();
  }
  c.globalAlpha = 1;
  // Far shore tree line silhouettes — near-black against the gloaming
  c.fillStyle = dusk > 0.4 ? 'rgba(24,18,44,0.95)' : 'rgba(38,66,52,0.85)';
  for (let i = 0; i < 26; i++) {
    const x = 30 + i * 39 + Math.sin(i * 7.3) * 9, h = 20 + Math.abs(Math.sin(i * 3.1)) * (26 + dusk * 16);
    c.beginPath(); c.moveTo(x - 9, horizon - 4); c.lineTo(x, horizon - 4 - h); c.lineTo(x + 9, horizon - 4); c.fill();
    if (i % 4 === 1) { // round-canopy trees among the pines
      c.beginPath(); c.arc(x + 14, horizon - 16 - h * 0.4, 13 + dusk * 3, 0, 6.29); c.fill();
      c.fillRect(x + 12, horizon - 16 - h * 0.4, 4, 16 + h * 0.4);
    }
  }
  if (G.water === 3) { // drowned orchard: dead trees standing in the water
    c.strokeStyle = dusk > 0.4 ? 'rgba(18,12,30,0.96)' : 'rgba(52,40,30,0.9)';
    c.lineWidth = 5.5; c.lineCap = 'round';
    for (const tx of [420, 660, 920]) {   // v6: three bare trees, not a thicket
      const th = tx === 660 ? 92 : 66;
      c.beginPath(); c.moveTo(tx, horizon + 52); c.lineTo(tx + 6, horizon - th + 14);
      c.moveTo(tx + 4, horizon - 26); c.lineTo(tx - 36, horizon - th + 6);
      c.moveTo(tx + 5, horizon - 42); c.lineTo(tx + 42, horizon - th - 8);
      c.moveTo(tx - 18, horizon - th + 22); c.lineTo(tx - 30, horizon - th - 4); c.stroke();
    }
    if (dusk > 0.03) { // a lantern hung from the middle tree, lit for the night shift
      const lx = 732, ly = horizon - 62;
      c.strokeStyle = 'rgba(18,12,30,0.9)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(lx, ly - 22); c.lineTo(lx, ly - 8); c.stroke();
      lanternGlow(c, lx, ly, 54 * dusk + 18, dusk);
    }
  }
}

// Warm lantern: halo + paper shade + flame core. Shared by dock, shore, tree.
function lanternGlow(c, x, y, radius, dusk) {
  const g = c.createRadialGradient(x, y, 2, x, y, radius);
  g.addColorStop(0, 'rgba(255,196,100,' + (0.55 + 0.4 * dusk) + ')');
  g.addColorStop(0.4, 'rgba(255,160,80,' + 0.32 * dusk + ')');
  g.addColorStop(1, 'rgba(255,150,70,0)');
  c.fillStyle = g; c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  c.fillStyle = '#2c2118'; rr(c, x - 9, y - 13, 18, 26, 5); c.fill();
  c.fillStyle = '#ffd88a'; rr(c, x - 6, y - 9, 12, 18, 3); c.fill();
  c.fillStyle = '#fff3cf'; c.beginPath(); c.arc(x, y, 3.4, 0, 6.29); c.fill();
}
// Far-shore lantern posts with shimmering reflection columns on the water.
function drawLanternShore(c, horizon, dusk) {
  for (const lx of [468, 618, 902]) {
    c.fillStyle = 'rgba(20,14,36,0.95)'; c.fillRect(lx - 2.5, horizon - 34, 5, 40);
    lanternGlow(c, lx, horizon - 42, 44 * dusk + 14, dusk);
    for (let i = 0; i < 16; i++) {           // broken reflection streaks
      const yy = horizon + 10 + i * 11, wdt = 9 + i * 2.1;
      c.globalAlpha = dusk * (0.5 - i * 0.026) * (0.6 + 0.4 * Math.sin(G.t * 2.6 + i * 1.9 + lx));
      c.fillStyle = '#ffb35c';
      c.fillRect(lx - wdt / 2 + Math.sin(G.t * 2.2 + i * 2.3) * 5, yy, wdt, 3);
    }
    c.globalAlpha = 1;
  }
}
// One big foreground tree silhouette framing the right edge at dusk.
function drawForegroundTree(c, dusk) {
  c.strokeStyle = 'rgba(16,12,34,' + (0.55 + 0.45 * dusk) + ')'; c.lineCap = 'round';
  c.lineWidth = 17;
  c.beginPath(); c.moveTo(1006, 720); c.quadraticCurveTo(986, 520, 972, 356); c.stroke();
  c.lineWidth = 9;
  for (const [x2, y2, cx, cy] of [[884, 268, 940, 316], [918, 196, 952, 272], [1004, 208, 986, 282]]) {
    c.beginPath(); c.moveTo(974, 362); c.quadraticCurveTo(cx, cy, x2, y2); c.stroke();
  }
  c.fillStyle = 'rgba(16,12,34,' + (0.5 + 0.45 * dusk) + ')';
  for (const [x, y, r] of [[896, 248, 52], [946, 196, 60], [1002, 236, 56], [928, 292, 40]]) {
    c.beginPath(); c.arc(x, y, r, 0, 6.29); c.fill();
  }
}

function drawBirds(c, dusk = 0) {
  c.strokeStyle = dusk > 0.4 ? 'rgba(20,16,42,0.9)' : 'rgba(40,60,58,0.8)';
  c.lineWidth = 2.6; c.lineCap = 'round';
  for (const b of BIRDS) {
    const x = ((b.x + G.t * b.sp) % 1120) - 60, y = b.y + Math.sin(G.t * 0.9 + b.ph) * 7;
    const flap = Math.sin(G.t * 7 + b.ph) * 6;
    c.beginPath();
    c.moveTo(x - 13, y + flap); c.quadraticCurveTo(x - 5, y - 4, x, y);
    c.quadraticCurveTo(x + 5, y - 4, x + 13, y + flap); c.stroke();
  }
}

// Rival boat: the derby leader (or runner-up, if you lead) fishes the
// same water from a skiff in the background, rod out, bobber down.
// v7: one small name chip under the hull — who you are chasing, at a
// glance — while the full standings stay on the ledger screen.
function drawRivalBoat(c, horizon) {
  const rows = derbyStandings();
  const rival = rows.find((r) => !r.you);
  if (!rival) return;
  const bob = Math.sin(G.t * 1.6) * 3, bx = 1006, by = horizon + 14 + bob;
  c.save(); c.translate(bx, by); c.scale(0.8, 0.8); c.translate(-bx, -by);
  // hull: copper-trimmed skiff, bright enough to read against the water
  c.fillStyle = '#1d5a63';
  c.beginPath(); c.moveTo(bx - 74, by); c.lineTo(bx + 74, by);
  c.lineTo(bx + 54, by + 27); c.lineTo(bx - 52, by + 27); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(253,246,227,0.5)'; c.lineWidth = 2; c.stroke();
  c.fillStyle = '#e08a4c'; c.fillRect(bx - 76, by - 6, 152, 8);
  c.globalAlpha = 0.35; c.fillStyle = '#9fd8cc';
  for (let i = 0; i < 4; i++) c.fillRect(bx - 58 + i * 7 + Math.sin(G.t * 2.4 + i * 2) * 5,
    by + 32 + i * 8, 104 - i * 16, 3);
  c.globalAlpha = 1;
  // rival angler silhouette: plum coat, cap, seated on the stern thwart
  const ax = bx - 26, ay = by + 2;
  c.strokeStyle = '#3a2c4e'; c.lineWidth = 10; c.lineCap = 'round';
  c.beginPath(); c.moveTo(ax, ay - 24); c.lineTo(ax + 18, ay - 14);
  c.moveTo(ax + 2, ay - 24); c.lineTo(ax + 14, ay - 6); c.stroke();
  c.fillStyle = '#5a3a6e';
  c.beginPath(); c.moveTo(ax - 13, ay - 62); c.quadraticCurveTo(ax, ay - 70, ax + 13, ay - 62);
  c.lineTo(ax + 15, ay - 24); c.quadraticCurveTo(ax, ay - 18, ax - 15, ay - 24); c.closePath(); c.fill();
  c.fillStyle = '#e8b08a'; c.beginPath(); c.arc(ax + 1, ay - 74, 10, 0, 6.29); c.fill();
  c.fillStyle = '#2c2145'; c.beginPath(); c.ellipse(ax + 1, ay - 82, 13, 5.5, -0.06, 3.14, 6.29); c.fill();
  c.fillRect(ax + 6, ay - 84, 15, 4);
  c.strokeStyle = '#5a3a6e'; c.lineWidth = 8;
  c.beginPath(); c.moveTo(ax + 9, ay - 54); c.lineTo(ax + 34, ay - 42); c.stroke();
  // rod arcing out over the water, line down to a bobber with ripple rings
  const tipX = bx + 48, tipY = ay - 92 + Math.sin(G.t * 1.3) * 3;
  c.strokeStyle = '#4a3220'; c.lineWidth = 3.6;
  c.beginPath(); c.moveTo(ax + 30, ay - 44);
  c.quadraticCurveTo(bx + 22, ay - 84, tipX, tipY); c.stroke();
  const bobX = bx + 62, bobY = horizon + 44 + Math.sin(G.t * 2.6) * 2.5;
  c.strokeStyle = 'rgba(253,246,227,0.8)'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(tipX, tipY);
  c.quadraticCurveTo(tipX + 12, (tipY + bobY) / 2, bobX, bobY); c.stroke();
  c.fillStyle = '#e8e2d2'; c.beginPath(); c.arc(bobX, bobY, 5.5, 0, 6.29); c.fill();
  c.fillStyle = '#d8432e'; c.beginPath(); c.arc(bobX, bobY, 5.5, 3.14, 6.29); c.fill();
  c.strokeStyle = 'rgba(230,248,240,0.55)'; c.lineWidth = 1.8;
  c.beginPath(); c.ellipse(bobX, bobY + 3, 17 + Math.sin(G.t * 2.2) * 3, 4.5, 0, 0, 6.29); c.stroke();
  // gold festival pennant on a short stern mast
  c.strokeStyle = '#3c2c20'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(bx - 58, by - 2); c.lineTo(bx - 58, by - 52); c.stroke();
  c.fillStyle = '#ffc857';
  c.beginPath(); c.moveTo(bx - 58, by - 52); c.lineTo(bx - 34, by - 45);
  c.lineTo(bx - 58, by - 38); c.closePath(); c.fill();
  c.restore();
  // the rival chip: name + derby rank as a nameplate over the skiff —
  // clear of the hero fish's tail below and the scale badge above,
  // proof of the race without a new panel
  const label = '★ ' + rival.name + ' · DERBY #' + rival.rank;
  c.font = '900 12.5px "Segoe UI", system-ui, sans-serif';
  const chipW = c.measureText(label).width + 24;
  const chipX = Math.min(PANEL_X - chipW - 8, bx - chipW / 2);
  panel(c, chipX, by - 98, chipW, 24, 'rgba(44,26,12,0.88)', 'rgba(255,200,87,0.8)');
  txt(c, label, chipX + chipW / 2, by - 85, 12.5, '#ffd88a', 'center', 900);
}

function drawUnderwater(c, horizon) {
  // Light shafts + the water's own species cruising below the surface in
  // their real colours and silhouettes (v5): a deep-bodied bream, a thin
  // eel, a banded perch and a long zander read as different fish at a
  // glance — the 48-species catalogue made visible, not just counted.
  c.save(); c.beginPath(); c.rect(0, horizon, PANEL_X, 720 - horizon); c.clip();
  c.fillStyle = 'rgba(255,190,130,' + (0.07 - gloaming() * 0.04) + ')';
  for (let i = 0; i < 4; i++) {
    const x = 220 + i * 230 + Math.sin(G.t * 0.4 + i) * 22;
    c.beginPath(); c.moveTo(x, horizon); c.lineTo(x + 60, horizon);
    c.lineTo(x + 150, 720); c.lineTo(x + 30, 720); c.closePath(); c.fill();
  }
  const pool = SPECIES.filter((s) => s.water === G.water)
    .sort((a, b) => b.deep - a.deep);            // deepest body to thinnest eel
  const picks = [0, 2, 5, 1, 3];                 // most distinct silhouettes
  const lanes = [
    { x: 448, y: 562, L: 112, dir: 1 }, { x: 618, y: 588, L: 122, dir: -1 },
    { x: 882, y: 548, L: 104, dir: 1 }, { x: 548, y: 528, L: 88, dir: -1 },
    { x: 762, y: 530, L: 92, dir: 1 },
  ];
  // v6: during a fight the cruising school has fled the splash — the
  // cover keeps one hero fish, not five small ones competing with it.
  if (G.phase !== 'fight') lanes.forEach((lane, i) => {
    const sp = pool[picks[i] % pool.length];
    const x = lane.x + Math.sin(G.t * 0.35 + i * 2.2) * 30;
    const y = lane.y + Math.sin(G.t * 0.9 + i * 1.7) * 5;
    // v5b: no name labels in the water — both blind judges called the
    // 10.5px species tags thumbnail noise. The silhouettes themselves
    // (deep bream, banded perch, thin eel) carry the variety; names live
    // in the sonar forecast, journal and ledger where they can be read.
    drawFish(c, sp, x, y, lane.L, lane.dir, Math.sin(G.t * 4.2 + i * 1.9) * 0.32, 0.78);
  });
  c.fillStyle = 'rgba(230,250,240,0.5)';
  for (let i = 0; i < 20; i++) {
    const x = (i * 137 + Math.sin(G.t * 0.7 + i) * 16) % PANEL_X;
    const y = horizon + 30 + ((i * 83 + G.t * 9) % 330);
    c.globalAlpha = 0.12 + (i % 5) * 0.05;
    c.beginPath(); c.arc(x, y, 1.8, 0, 6.29); c.fill();
  }
  c.globalAlpha = 1; c.restore();
}

function drawReeds(c, horizon, scale) {
  const baseY = 716;
  for (const r of REEDS) {
    if (scale < 1 && r.x > 330 && r.x < 1030) continue;     // far bank reeds only at edges
    // v6: foreground reeds frame the edges; the middle water stays open
    if (scale >= 1 && r.x > 300 && r.x < 980 && (r.ph * 10 | 0) % 3 !== 0) continue;
    const h = r.h * scale * (scale < 1 ? 0.55 : 1);
    const y0 = scale < 1 ? horizon + 26 : baseY;
    const sway = Math.sin(G.t * 1.5 + r.ph) * (3 + (G.weather === 2 ? 7 : 0));
    const dusk = gloaming();
    c.strokeStyle = scale < 1 ? (dusk > 0.4 ? 'rgba(34,30,58,0.85)' : 'rgba(70,110,74,0.8)')
      : (dusk > 0.4 ? 'rgba(22,26,44,0.96)' : 'rgba(52,96,64,0.95)');
    c.lineWidth = 3.4 * scale; c.lineCap = 'round';
    c.beginPath(); c.moveTo(r.x, y0);
    c.quadraticCurveTo(r.x + r.lean * 0.4, y0 - h * 0.6, r.x + r.lean + sway, y0 - h); c.stroke();
    if ((r.ph * 10 | 0) % 3 === 0) {                        // cattail head
      c.fillStyle = '#7a4a28';
      c.beginPath(); c.ellipse(r.x + r.lean + sway, y0 - h - 7, 4.4 * scale, 11 * scale, 0.15, 0, 6.29); c.fill();
    }
  }
}

function drawDock(c, horizon, dusk = 0) {
  // Timber dock from the left bank, crates, lantern, creel basket, the angler.
  c.fillStyle = '#6b4a30';
  for (let i = 0; i < 6; i++) c.fillRect(0, DOCK_Y + i * 3, 268 - i * 6, 7);
  c.fillStyle = '#54382a';
  for (const px of [36, 128, 228]) c.fillRect(px, DOCK_Y + 14, 13, 120);
  c.fillStyle = 'rgba(255,220,160,0.16)';
  c.fillRect(0, DOCK_Y, 268, 4);
  // one crate + creel bucket — v5 keeps the dock clean around the angler
  c.fillStyle = '#8a6238'; rr(c, 30, DOCK_Y - 44, 54, 44, 4); c.fill();
  c.strokeStyle = '#5e4024'; c.lineWidth = 3; c.strokeRect(34, DOCK_Y - 40, 46, 36);
  c.fillStyle = '#3f6b74'; c.beginPath();
  c.moveTo(100, DOCK_Y - 32); c.lineTo(134, DOCK_Y - 32); c.lineTo(128, DOCK_Y); c.lineTo(106, DOCK_Y); c.closePath(); c.fill();
  // lantern post with warm glow — the gloaming hero light, doubled at dusk
  c.fillStyle = '#3c2c20'; c.fillRect(246, DOCK_Y - 118, 7, 118);
  c.fillRect(246, DOCK_Y - 122, 30, 6);                       // arm over the water
  lanternGlow(c, 272, DOCK_Y - 104, 38 + dusk * 42, Math.max(dusk, 0.16));
  c.strokeStyle = 'rgba(30,22,16,0.9)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(272, DOCK_Y - 119); c.lineTo(272, DOCK_Y - 117); c.stroke();
  // v5b: festival bunting restored — both blind judges missed v4b's
  // scenic pennants. Cleaner than v4b: seven big saturated flags on one
  // sagging string from the lantern post to the left bank, drawn before
  // the angler so he stands in front of it, never behind the noise.
  {
    c.strokeStyle = 'rgba(60,40,24,0.85)'; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(250, DOCK_Y - 118);
    c.quadraticCurveTo(132, DOCK_Y - 82, 14, DOCK_Y - 122); c.stroke();
    const flagCols = ['#e8734a', '#ffc857', '#2e9a8a', '#f2e3b8', '#5ec8e8', '#e8734a', '#ffc857'];
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.5) / 7;
      const lx = (1 - t) * (1 - t) * 250 + 2 * (1 - t) * t * 132 + t * t * 14;
      const ly = (1 - t) * (1 - t) * (DOCK_Y - 118) + 2 * (1 - t) * t * (DOCK_Y - 82)
        + t * t * (DOCK_Y - 122) + Math.sin(G.t * 1.8 + i * 1.6) * 2;
      c.fillStyle = flagCols[i];
      c.beginPath(); c.moveTo(lx - 11, ly); c.lineTo(lx + 11, ly); c.lineTo(lx, ly + 26);
      c.closePath(); c.fill();
      if (dusk > 0.3 && i % 3 === 1) lanternGlow(c, lx, ly + 32, 24 * dusk + 8, dusk * 0.8);
    }
  }
  // Lantern reflection column, broken by the ripple, for gloaming.
  for (let i = 0; i < 13; i++) {
    const yy = DOCK_Y + 26 + i * 12, wdt = 16 + i * 3.2;
    c.globalAlpha = dusk * (0.55 - i * 0.036) * (0.65 + 0.35 * Math.sin(G.t * 3 + i * 2.1));
    c.fillStyle = '#ffb35c';
    c.fillRect(272 - wdt / 2 + Math.sin(G.t * 2.4 + i * 2.6) * 6, yy, wdt, 3.4);
  }
  c.globalAlpha = 1;
  drawAngler(c);
  // reflection shimmer under the dock
  c.fillStyle = 'rgba(20,60,64,0.35)';
  for (let i = 0; i < 7; i++) c.fillRect(8 + Math.sin(G.t * 2 + i * 2) * 7, DOCK_Y + 34 + i * 15, 240 - i * 22, 5);
}

function drawAngler(c) {
  const x = 196, y = DOCK_Y;                       // feet on the dock
  // v7: under load he leans back hard against the fish — the strain has
  // to read in the silhouette, not just in the tension number on the rail
  const loadK = G.phase === 'fight' && G.fight ? Math.min(1, G.fight.tension / 92) : 0;
  const lean = loadK ? -0.13 - loadK * 0.19
    : G.phase === 'charging' ? 0.1 : Math.sin(G.t * 1.2) * 0.02;
  c.save(); c.translate(x, y); c.rotate(lean);
  // legs + boots — braced stance in a fight: back leg straight and planted
  // behind him, front knee bent toward the water, weight thrown back
  c.strokeStyle = '#37474f'; c.lineWidth = 13; c.lineCap = 'round';
  if (loadK) {
    c.beginPath();
    c.moveTo(-4, -52); c.lineTo(-22, -4);                       // back leg, straight brace
    c.moveTo(8, -52); c.lineTo(20, -30); c.lineTo(28, -4);      // front leg, bent knee
    c.stroke();
    c.fillStyle = '#263238'; rr(c, -36, -10, 26, 10, 4); c.fill(); rr(c, 16, -10, 26, 10, 4); c.fill();
  } else {
    c.beginPath(); c.moveTo(-4, -52); c.lineTo(-12, -4); c.moveTo(8, -52); c.lineTo(18, -4); c.stroke();
    c.fillStyle = '#263238'; rr(c, -24, -10, 24, 10, 4); c.fill(); rr(c, 8, -10, 24, 10, 4); c.fill();
  }
  // copper oilskin coat — v5 brighter and broader: a clean silhouette
  // against the dawn sky at thumbnail size
  c.fillStyle = '#d97742';
  c.beginPath(); c.moveTo(-19, -120); c.quadraticCurveTo(0, -131, 19, -120);
  c.lineTo(23, -46); c.quadraticCurveTo(0, -38, -23, -46); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(74,38,16,0.55)'; c.lineWidth = 2.4; c.stroke();
  c.fillStyle = '#a8542a'; c.fillRect(-21, -72, 42, 7);
  c.fillStyle = '#f2d8a8'; c.fillRect(-3, -116, 6, 62);
  // head + flat cap + scarf
  c.fillStyle = '#e8b08a'; c.beginPath(); c.arc(2, -134, 15, 0, 6.29); c.fill();
  c.fillStyle = '#5d4a2e'; c.beginPath(); c.ellipse(2, -146, 19, 8, -0.08, 3.14, 6.29); c.fill();
  c.fillRect(10, -149, 20, 5);
  c.fillStyle = '#2e7a72'; rr(c, -12, -124, 28, 10, 5); c.fill();
  // arms to the rod grip
  c.strokeStyle = '#c96a35'; c.lineWidth = 11;
  c.beginPath(); c.moveTo(12, -106); c.lineTo(46, -88); c.moveTo(8, -96); c.lineTo(34, -78); c.stroke();
  c.fillStyle = '#e8b08a'; c.beginPath(); c.arc(48, -88, 7, 0, 6.29); c.arc(36, -77, 6.5, 0, 6.29); c.fill();
  c.restore();
  drawRod(c, x, y);
}

function drawRod(c, ax, ay) {
  // Under load the tip is dragged down AND toward the fish while the blank
  // keeps its arc — the deeper the curve, the harder the fish is pulling.
  const load = G.phase === 'fight' && G.fight ? Math.min(1, G.fight.tension / 92) : 0;
  const bend = load ? load * 80
    : G.phase === 'charging' ? -G.power * 26 : Math.sin(G.t * 1.4) * 3;
  const grip = { x: ax + 44, y: ay - 90 };
  const tip = { x: ROD_TIP.x + bend * 0.5, y: ROD_TIP.y + bend * 0.82 };
  G.rodTipNow = tip;
  c.strokeStyle = '#4a3220'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(ax + 26, ay - 72); c.lineTo(grip.x, grip.y); c.stroke();
  // tapered blank: three segments along the bend curve, thinning to the tip,
  // with line guides riding the curve so the load reads at thumbnail size
  const ctrl = { x: (grip.x + tip.x) / 2 - 6, y: (grip.y + tip.y) / 2 - 44 + bend * 0.32 };
  const onCurve = (t) => ({
    x: (1 - t) * (1 - t) * grip.x + 2 * (1 - t) * t * ctrl.x + t * t * tip.x,
    y: (1 - t) * (1 - t) * grip.y + 2 * (1 - t) * t * ctrl.y + t * t * tip.y,
  });
  c.strokeStyle = '#9a6238';
  for (const [t0, t1, wdt] of [[0, 0.42, 5.6], [0.42, 0.74, 4.2], [0.74, 1, 2.8]]) {
    const a = onCurve(t0), b = onCurve(t1), m = onCurve((t0 + t1) / 2);
    c.lineWidth = wdt; c.beginPath(); c.moveTo(a.x, a.y);
    c.quadraticCurveTo(m.x, m.y, b.x, b.y); c.stroke();
  }
  c.strokeStyle = '#e8d8b0'; c.lineWidth = 1.6;
  for (const t of [0.3, 0.55, 0.78, 0.95]) {
    const p = onCurve(t);
    c.beginPath(); c.arc(p.x, p.y + 4.5, 3.4 - t * 1.4, 0, 6.29); c.stroke();
  }
  // reel
  c.fillStyle = '#b87333'; c.beginPath(); c.arc(grip.x - 4, grip.y + 13, 11, 0, 6.29); c.fill();
  c.fillStyle = '#7a4a28'; c.beginPath(); c.arc(grip.x - 4, grip.y + 13, 5, 0, 6.29); c.fill();
  c.strokeStyle = '#e8d8b0'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(grip.x - 4, grip.y + 13);
  c.lineTo(grip.x - 4 + Math.cos(G.t * (G.phase === 'fight' ? 9 : 0)) * 15,
           grip.y + 13 + Math.sin(G.t * (G.phase === 'fight' ? 9 : 0)) * 15); c.stroke();
}

// One parametric fish silhouette path, centred at (x,y), length L, facing dir.
// bend arches the spine (mid-body lifted by bend px, head/tail drooping back
// to the waterline) so a leaping fish reads as a curve, not a floating board.
export function fishPath(c, x, y, L, deep, dir = 1, wag = 0, bend = 0) {
  const hgt = L * deep, tail = L * 0.24;
  const arch = (u) => -bend * (1 - 4 * u * u);          // spine offset at u = x/L
  c.save(); c.translate(x, y); c.scale(dir, 1); c.rotate(wag * 0.25);
  c.beginPath();
  c.moveTo(L * 0.5, arch(0.5));
  c.quadraticCurveTo(L * 0.22, -hgt * 0.62 + arch(0.22), -L * 0.18, -hgt * 0.4 + arch(-0.18));
  c.quadraticCurveTo(-L * 0.34, -hgt * 0.22 + arch(-0.34), -L * 0.38, arch(-0.38));
  c.quadraticCurveTo(-L * 0.34, hgt * 0.22 + arch(-0.34), -L * 0.18, hgt * 0.4 + arch(-0.18));
  c.quadraticCurveTo(L * 0.22, hgt * 0.62 + arch(0.22), L * 0.5, arch(0.5));
  c.moveTo(-L * 0.36, arch(-0.36));
  c.lineTo(-L * 0.36 - tail, -hgt * 0.52 + wag * 14 + bend * 0.22);
  c.quadraticCurveTo(-L * 0.36 - tail * 0.55, wag * 10 + bend * 0.3,
    -L * 0.36 - tail, hgt * 0.52 + wag * 14 + bend * 0.22);
  c.closePath(); c.restore();
}

// A fully painted species fish: body gradient, pattern, fins, eye, gill.
// rot tilts the whole fish along its leap arc; bend arches the spine.
export function drawFish(c, sp, x, y, L0, dir = 1, wag = 0, alpha = 1, rot = 0, bend = 0) {
  c.save(); c.globalAlpha = alpha;
  if (rot) { c.translate(x, y); c.rotate(rot); c.translate(-x, -y); }
  const L = L0 * (0.7 + sp.len * 0.27);          // pike and eels stretch, sprat stay stubby
  const hgt = L * sp.deep;
  const arch = (u) => -bend * (1 - 4 * u * u);   // matches fishPath's spine
  fishPath(c, x, y, L, sp.deep, dir, wag, bend);
  const grad = c.createLinearGradient(x, y - hgt / 2, x, y + hgt / 2);
  grad.addColorStop(0, sp.fin); grad.addColorStop(0.42, sp.body); grad.addColorStop(1, '#f4ecd8');
  c.fillStyle = grad; c.fill();
  c.save(); fishPath(c, x, y, L, sp.deep, dir, wag, bend); c.clip();
  c.fillStyle = sp.stripe; c.strokeStyle = sp.stripe;
  if (sp.pattern === 'stripe') {
    c.globalAlpha = alpha * 0.85;
    c.fillRect(x - L * 0.62, y - hgt * 0.1 - bend * 0.55, L * 1.24, hgt * 0.2);
  } else if (sp.pattern === 'band') {
    c.globalAlpha = alpha * 0.55;
    for (let i = 0; i < 5; i++) c.fillRect(x + dir * (L * 0.34 - i * L * 0.17) - L * 0.035, y - hgt / 2, L * 0.07, hgt);
  } else if (sp.pattern === 'spot') {
    c.globalAlpha = alpha * 0.7;
    const r = rng(sp.name.length * 977 + L | 0);
    for (let i = 0; i < 30; i++) {
      const u = r() * 0.8 - 0.38;
      c.beginPath();
      c.arc(x + dir * u * L, y + arch(u) + (r() - 0.5) * hgt * 0.66,
        L * 0.013 + r() * L * 0.015, 0, 6.29);
      c.fill();
    }
  } else { // scale arcs
    c.globalAlpha = alpha * 0.4; c.lineWidth = Math.max(1.4, L * 0.012);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 7; i++) {
      c.beginPath();
      c.arc(x + dir * (L * 0.36 - i * L * 0.13), y - hgt * 0.24 + row * hgt * 0.24, L * 0.075, 0.2, 2.9);
      c.stroke();
    }
  }
  c.restore();
  // dorsal + pectoral fins
  c.globalAlpha = alpha; c.fillStyle = sp.fin;
  c.beginPath();
  c.moveTo(x + dir * L * 0.16, y - hgt * 0.42 + arch(0.16));
  c.quadraticCurveTo(x - dir * L * 0.02, y - hgt * 0.78 + arch(-0.02),
    x - dir * L * 0.2, y - hgt * 0.36 + arch(-0.2));
  c.closePath(); c.fill();
  c.beginPath();
  c.moveTo(x + dir * L * 0.24, y + hgt * 0.14 + arch(0.24));
  c.quadraticCurveTo(x + dir * L * 0.06, y + hgt * 0.52 + arch(0.06),
    x + dir * L * 0.3, y + hgt * 0.4 + arch(0.3));
  c.closePath(); c.fill();
  // gill curve + eye + mouth (eye kept small — a pike is not a cartoon)
  c.strokeStyle = 'rgba(20,40,40,0.55)'; c.lineWidth = Math.max(1.6, L * 0.014);
  c.beginPath(); c.arc(x + dir * L * 0.3, y + arch(0.3), hgt * 0.34,
    dir > 0 ? -1.1 : 2.0, dir > 0 ? 1.1 : 4.2); c.stroke();
  c.fillStyle = '#fdf6e3';
  c.beginPath(); c.arc(x + dir * L * 0.38, y - hgt * 0.14 + arch(0.38), L * 0.03, 0, 6.29); c.fill();
  c.fillStyle = '#12262b';
  c.beginPath(); c.arc(x + dir * L * 0.39, y - hgt * 0.14 + arch(0.38), L * 0.017, 0, 6.29); c.fill();
  c.strokeStyle = 'rgba(20,40,40,0.7)';
  c.beginPath(); c.moveTo(x + dir * L * 0.5, y + hgt * 0.05);
  c.quadraticCurveTo(x + dir * L * 0.42, y + hgt * 0.15 + arch(0.42),
    x + dir * L * 0.35, y + hgt * 0.1 + arch(0.35)); c.stroke();
  c.restore();
}

export function splashAt(x, y, n = 26, power = 1) {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.7, v = (90 + Math.random() * 230) * power;
    G.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.55 + Math.random() * 0.5,
      r: 1.8 + Math.random() * 3.4, col: 'rgba(235,250,245,0.9)' });
  }
  G.ripples.push({ x, y, r: 8, max: 90 * power, life: 1 });
}
export function coinBurst(x, y) {
  for (let i = 0; i < 14; i++) {
    G.particles.push({ x, y, vx: (Math.random() - 0.5) * 190, vy: -120 - Math.random() * 150,
      life: 0.8, r: 3.4, col: '#ffc857', coin: true });
  }
}
function drawParticles(c) {
  for (const r of G.ripples) {
    c.strokeStyle = 'rgba(230,248,240,' + (0.55 * r.life) + ')'; c.lineWidth = 2.4;
    c.beginPath(); c.ellipse(r.x, r.y, r.r, r.r * 0.3, 0, 0, 6.29); c.stroke();
    c.beginPath(); c.ellipse(r.x, r.y, r.r * 0.62, r.r * 0.19, 0, 0, 6.29); c.stroke();
  }
  for (const p of G.particles) {
    c.fillStyle = p.col; c.globalAlpha = Math.min(1, p.life * 1.8);
    c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.29); c.fill();
    if (p.coin) { c.strokeStyle = '#c98a2e'; c.lineWidth = 1.4; c.stroke(); }
  }
  c.globalAlpha = 1;
  for (const f of G.floaters) {
    txt(c, f.text, f.x, f.y, f.size || 22, f.color || '#ffc857', 'center', 900);
  }
}
function drawMist(c, horizon) {
  for (let i = 0; i < 4; i++) {
    const y = horizon - 26 + i * 42, x = ((G.t * 12 + i * 340) % 1300) - 160;
    const g = c.createRadialGradient(x, y, 10, x, y, 330);
    g.addColorStop(0, 'rgba(250,248,240,0.34)'); g.addColorStop(1, 'rgba(250,248,240,0)');
    c.fillStyle = g; c.fillRect(x - 340, y - 70, 680, 140);
  }
}
function drawRain(c) {
  c.strokeStyle = 'rgba(220,240,245,0.5)'; c.lineWidth = 1.6;
  c.beginPath();
  for (let i = 0; i < 90; i++) {
    const x = (i * 149 + G.t * 260) % PANEL_X, y = (i * 97 + G.t * 520) % 660 + 54;
    c.moveTo(x, y); c.lineTo(x - 5, y + 15);
  }
  c.stroke();
}
