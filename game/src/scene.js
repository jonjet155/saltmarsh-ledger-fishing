// scene.js — draws the living estuary: dawn sky, parallax hills and reeds,
// animated water, the dock and angler, parametric fish, particles and weather.
// Also owns the shared canvas helpers (rounded panels, text, bars) panels.js uses.

import { WATERS } from './data.js';
import { G, tide, rng } from './state.js';

export const INK = '#0b2e33', PAPER = '#fdf6e3', COPPER = '#e08a4c', TEAL = '#14555c';
export const PANEL_X = 1004, HORIZON = 318, DOCK_Y = 486;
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
export function chip(c, x, y, label, value, color = COPPER) {
  panel(c, x, y, 118, 40, 'rgba(7,39,43,0.82)');
  txt(c, label, x + 10, y + 12, 10.5, '#9fd8cc', 'left', 800);
  txt(c, value, x + 10, y + 28, 16, color, 'left', 800);
}

const reedRand = rng(1234);
const REEDS = Array.from({ length: 130 }, () => ({
  x: reedRand() * 1000, h: 40 + reedRand() * 95, lean: reedRand() * 14 - 7, ph: reedRand() * 6.28,
}));
const BIRDS = Array.from({ length: 7 }, (_, i) => ({ x: i * 170 + 60, y: 92 + (i % 3) * 34, sp: 14 + i * 3, ph: i * 1.7 }));

export function drawWorld(c) {
  const w = WATERS[G.water], td = tide();
  const horizon = HORIZON + td.level * -7;               // water visibly rises with the tide
  // Sky
  const sky = c.createLinearGradient(0, 54, 0, horizon);
  sky.addColorStop(0, w.sky[1]); sky.addColorStop(0.65, w.sky[0]); sky.addColorStop(1, '#fbe8c0');
  c.fillStyle = sky; c.fillRect(0, 54, PANEL_X, horizon - 54);
  // Sun low over the estuary + halo
  const sunX = 760, sunY = horizon - 66;
  const halo = c.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  halo.addColorStop(0, 'rgba(255,214,140,0.95)'); halo.addColorStop(0.25, 'rgba(255,190,110,0.45)');
  halo.addColorStop(1, 'rgba(255,190,110,0)');
  c.fillStyle = halo; c.fillRect(sunX - 200, sunY - 200, 400, 400);
  c.fillStyle = '#fff3cf'; c.beginPath(); c.arc(sunX, sunY, 34, 0, 6.29); c.fill();
  // Clouds
  c.fillStyle = 'rgba(255,250,238,0.75)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 263 + G.t * (4 + i)) % 1150) - 80, cy = 96 + i * 30;
    for (const [dx, dy, r] of [[0, 0, 30], [34, 6, 22], [-34, 8, 20], [8, -12, 20]]) {
      c.beginPath(); c.ellipse(cx + dx, cy + dy, r * 1.7, r * 0.55, 0, 0, 6.29); c.fill();
    }
  }
  drawHills(c, w, horizon);
  drawBirds(c);
  // Water body
  const wat = c.createLinearGradient(0, horizon, 0, 720);
  wat.addColorStop(0, w.water[0]); wat.addColorStop(0.35, w.water[1]); wat.addColorStop(1, '#06272e');
  c.fillStyle = wat; c.fillRect(0, horizon, PANEL_X, 720 - horizon);
  // Sun glitter path
  c.fillStyle = 'rgba(255,205,120,0.5)';
  for (let i = 0; i < 46; i++) {
    const yy = horizon + 8 + i * 7.4, spread = 26 + i * 3.4;
    const xx = sunX + Math.sin(G.t * 2.2 + i * 1.7) * spread * 0.5 + Math.sin(i * 12.9) * spread * 0.42;
    c.globalAlpha = 0.16 + 0.3 * Math.abs(Math.sin(G.t * 1.6 + i));
    c.fillRect(xx - 14 - i * 0.5, yy, 28 + i, 2.6);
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
  drawUnderwater(c, horizon);
  drawReeds(c, horizon, 0.45);
  drawDock(c, horizon);
  drawReeds(c, horizon, 1);
  if (G.weather === 1) drawMist(c, horizon);
  if (G.weather === 3) drawRain(c);
  drawParticles(c);
}

function drawHills(c, w, horizon) {
  for (const [layer, alpha, amp, base] of [[0, 0.45, 46, 58], [1, 0.75, 34, 30], [2, 1, 22, 8]]) {
    c.fillStyle = w.hill; c.globalAlpha = alpha;
    c.beginPath(); c.moveTo(0, horizon);
    for (let x = 0; x <= PANEL_X; x += 20) {
      const y = horizon - base - Math.abs(Math.sin(x * 0.004 + layer * 2.1)) * amp
        - Math.sin(x * 0.013 + layer) * 9;
      c.lineTo(x, y);
    }
    c.lineTo(PANEL_X, horizon); c.closePath(); c.fill();
  }
  c.globalAlpha = 1;
  // Far shore tree line silhouettes
  c.fillStyle = 'rgba(38,66,52,0.85)';
  for (let i = 0; i < 26; i++) {
    const x = 30 + i * 39 + Math.sin(i * 7.3) * 9, h = 20 + Math.abs(Math.sin(i * 3.1)) * 26;
    c.beginPath(); c.moveTo(x - 9, horizon - 4); c.lineTo(x, horizon - 4 - h); c.lineTo(x + 9, horizon - 4); c.fill();
  }
  if (G.water === 3) { // drowned orchard: dead trees standing in the water
    c.strokeStyle = 'rgba(52,40,30,0.9)'; c.lineWidth = 5; c.lineCap = 'round';
    for (const tx of [430, 610, 850]) {
      c.beginPath(); c.moveTo(tx, horizon + 46); c.lineTo(tx + 6, horizon - 52);
      c.moveTo(tx + 4, horizon - 26); c.lineTo(tx - 34, horizon - 58);
      c.moveTo(tx + 5, horizon - 40); c.lineTo(tx + 40, horizon - 74); c.stroke();
    }
  }
  if (G.water === 4) { // moonpool: pale moon still up
    c.fillStyle = 'rgba(250,246,230,0.92)'; c.beginPath(); c.arc(150, 118, 25, 0, 6.29); c.fill();
    c.fillStyle = WATERS[4].sky[1]; c.beginPath(); c.arc(163, 110, 21, 0, 6.29); c.fill();
  }
}

function drawBirds(c) {
  c.strokeStyle = 'rgba(40,60,58,0.8)'; c.lineWidth = 2.6; c.lineCap = 'round';
  for (const b of BIRDS) {
    const x = ((b.x + G.t * b.sp) % 1120) - 60, y = b.y + Math.sin(G.t * 0.9 + b.ph) * 7;
    const flap = Math.sin(G.t * 7 + b.ph) * 6;
    c.beginPath();
    c.moveTo(x - 13, y + flap); c.quadraticCurveTo(x - 5, y - 4, x, y);
    c.quadraticCurveTo(x + 5, y - 4, x + 13, y + flap); c.stroke();
  }
}

function drawUnderwater(c, horizon) {
  // Light shafts + drifting motes + shadow fish cruising below the surface
  c.save(); c.beginPath(); c.rect(0, horizon, PANEL_X, 720 - horizon); c.clip();
  c.fillStyle = 'rgba(255,230,170,0.07)';
  for (let i = 0; i < 5; i++) {
    const x = 180 + i * 190 + Math.sin(G.t * 0.4 + i) * 22;
    c.beginPath(); c.moveTo(x, horizon); c.lineTo(x + 60, horizon);
    c.lineTo(x + 150, 720); c.lineTo(x + 30, 720); c.closePath(); c.fill();
  }
  for (let i = 0; i < 4; i++) {
    const dir = i % 2 ? 1 : -1;
    const x = ((G.t * (16 + i * 6) * dir + i * 330) % 1250 + 1250) % 1250 - 120;
    const y = horizon + 130 + i * 62 + Math.sin(G.t + i * 2) * 10;
    c.fillStyle = 'rgba(4,34,40,0.4)';
    fishPath(c, x, y, 74 + i * 16, 0.36, dir, Math.sin(G.t * 5 + i) * 0.1);
    c.fill();
  }
  c.fillStyle = 'rgba(230,250,240,0.5)';
  for (let i = 0; i < 34; i++) {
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
    if (scale < 1 && r.x > 330 && r.x < 950) continue;      // far bank reeds only at edges
    const h = r.h * scale * (scale < 1 ? 0.55 : 1);
    const y0 = scale < 1 ? horizon + 26 : baseY;
    const sway = Math.sin(G.t * 1.5 + r.ph) * (3 + (G.weather === 2 ? 7 : 0));
    c.strokeStyle = scale < 1 ? 'rgba(70,110,74,0.8)' : 'rgba(52,96,64,0.95)';
    c.lineWidth = 3.4 * scale; c.lineCap = 'round';
    c.beginPath(); c.moveTo(r.x, y0);
    c.quadraticCurveTo(r.x + r.lean * 0.4, y0 - h * 0.6, r.x + r.lean + sway, y0 - h); c.stroke();
    if ((r.ph * 10 | 0) % 3 === 0) {                        // cattail head
      c.fillStyle = '#7a4a28';
      c.beginPath(); c.ellipse(r.x + r.lean + sway, y0 - h - 7, 4.4 * scale, 11 * scale, 0.15, 0, 6.29); c.fill();
    }
  }
}

function drawDock(c, horizon) {
  // Timber dock from the left bank, crates, lantern, creel basket, the angler.
  c.fillStyle = '#6b4a30';
  for (let i = 0; i < 6; i++) c.fillRect(0, DOCK_Y + i * 3, 268 - i * 6, 7);
  c.fillStyle = '#54382a';
  for (const px of [36, 128, 228]) c.fillRect(px, DOCK_Y + 14, 13, 120);
  c.fillStyle = 'rgba(255,220,160,0.16)';
  c.fillRect(0, DOCK_Y, 268, 4);
  // crates + bucket + coiled rope
  c.fillStyle = '#8a6238'; rr(c, 26, DOCK_Y - 42, 52, 42, 4); c.fill();
  c.strokeStyle = '#5e4024'; c.lineWidth = 3; c.strokeRect(30, DOCK_Y - 38, 44, 34);
  c.fillStyle = '#a8763e'; rr(c, 44, DOCK_Y - 74, 44, 34, 4); c.fill(); c.strokeRect(47, DOCK_Y - 71, 38, 28);
  c.fillStyle = '#3f6b74'; c.beginPath();
  c.moveTo(96, DOCK_Y - 30); c.lineTo(128, DOCK_Y - 30); c.lineTo(123, DOCK_Y); c.lineTo(101, DOCK_Y); c.closePath(); c.fill();
  c.strokeStyle = '#c8a86a'; c.lineWidth = 4;
  c.beginPath(); c.ellipse(150, DOCK_Y - 4, 20, 6, 0, 0, 6.29); c.stroke();
  c.beginPath(); c.ellipse(150, DOCK_Y - 9, 14, 4.5, 0, 0, 6.29); c.stroke();
  // lantern post with warm glow (still lit at dawn)
  c.fillStyle = '#3c2c20'; c.fillRect(246, DOCK_Y - 118, 7, 118);
  const glow = c.createRadialGradient(250, DOCK_Y - 128, 4, 250, DOCK_Y - 128, 62);
  glow.addColorStop(0, 'rgba(255,190,100,0.75)'); glow.addColorStop(1, 'rgba(255,190,100,0)');
  c.fillStyle = glow; c.fillRect(186, DOCK_Y - 192, 128, 128);
  c.fillStyle = '#2c2118'; rr(c, 238, DOCK_Y - 146, 25, 34, 5); c.fill();
  c.fillStyle = '#ffd88a'; rr(c, 243, DOCK_Y - 141, 15, 24, 3); c.fill();
  drawAngler(c);
  // reflection shimmer under the dock
  c.fillStyle = 'rgba(20,60,64,0.35)';
  for (let i = 0; i < 7; i++) c.fillRect(8 + Math.sin(G.t * 2 + i * 2) * 7, DOCK_Y + 34 + i * 15, 240 - i * 22, 5);
}

function drawAngler(c) {
  const x = 196, y = DOCK_Y;                       // feet on the dock
  const lean = G.phase === 'fight' && G.fight ? -0.1 - Math.min(1, G.fight.tension / 92) * 0.13
    : G.phase === 'charging' ? 0.1 : Math.sin(G.t * 1.2) * 0.02;
  c.save(); c.translate(x, y); c.rotate(lean);
  // legs + boots
  c.strokeStyle = '#37474f'; c.lineWidth = 13; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-4, -52); c.lineTo(-12, -4); c.moveTo(8, -52); c.lineTo(18, -4); c.stroke();
  c.fillStyle = '#263238'; rr(c, -24, -10, 24, 10, 4); c.fill(); rr(c, 8, -10, 24, 10, 4); c.fill();
  // copper oilskin coat
  c.fillStyle = '#c96a35';
  c.beginPath(); c.moveTo(-17, -118); c.quadraticCurveTo(0, -128, 17, -118);
  c.lineTo(21, -48); c.quadraticCurveTo(0, -40, -21, -48); c.closePath(); c.fill();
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
  const bend = load ? load * 62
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
