// screens.js — the three full screens behind the toolbar: campaign map with
// 8 waters and 20 contracts, the 48-species journal + day ledger, and the
// shop with 16 gear and saved loadouts. Click targets via panels.buttons.

import { W, WATERS, SPECIES, CONTRACTS, RODS, BAITS, UPGRADES, RARITY, RARITY_COLOR, LOADOUT_NAMES, FESTIVAL, WEATHERS } from './data.js';
import { G, tide, clockLabel, waterUnlocked, creelTotals, derbyStandings, trophyCase, catchOfTheDay, activity, sonarForecast } from './state.js';
import { panel, txt, bar, rr, drawFish, drawScaleBadge, PAPER, COPPER } from './scene.js';
import { addButton, drawSonar, drawBaitChoice } from './panels.js';

// Draw text shrunk just enough to fit maxW — dense grids never truncate a name.
function fitTxt(c, s, x, y, maxW, base, color, align = 'center', weight = 900) {
  let size = base;
  c.font = weight + ' ' + size + 'px "Segoe UI", system-ui, sans-serif';
  while (size > 8 && c.measureText(s).width > maxW) {
    size -= 0.5;
    c.font = weight + ' ' + size + 'px "Segoe UI", system-ui, sans-serif';
  }
  txt(c, s, x, y, size, color, align, weight);
}

function screenBase(c, title, sub) {
  const g = c.createLinearGradient(0, 54, 0, 720);
  g.addColorStop(0, '#17707a'); g.addColorStop(1, '#0c4149');
  c.fillStyle = g; c.fillRect(0, 54, W, 666);
  // faint contour rings like a chart
  c.strokeStyle = 'rgba(94,200,232,0.13)'; c.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    c.beginPath(); c.ellipse(640, 400, 140 + i * 105, 70 + i * 52, 0, 0, 6.29); c.stroke();
  }
  txt(c, title, 36, 92, 37, PAPER, 'left', 900);
  txt(c, sub, 36, 122, 15.5, '#9fd8cc', 'left', 600);
  drawScaleBadge(c, 1244, 112, 'right');
}

// Festival season panel on the map: season, day pips, your points, the
// rival leading the derby, and how points are scored — all live numbers.
function drawFestivalPanel(c) {
  const rows = derbyStandings(), you = rows.find((r) => r.you), lead = rows[0];
  const g = c.createLinearGradient(36, 138, 36, 184);
  g.addColorStop(0, '#ffd88a'); g.addColorStop(1, '#f0a84c');
  rr(c, 36, 138, 1208, 46, 14); c.fillStyle = g; c.fill();
  c.strokeStyle = '#8a5a1e'; c.lineWidth = 2; c.stroke();
  txt(c, '★ ' + FESTIVAL.name + ' — ' + FESTIVAL.season, 56, 161, 21, '#4a2c0c', 'left', 900);
  for (let d = 1; d <= FESTIVAL.days; d++) {          // day pips, today filled dark
    const px = 588 + d * 34;
    c.fillStyle = d === G.festivalDay ? '#4a2c0c' : 'rgba(74,44,12,0.28)';
    c.beginPath(); c.arc(px, 161, 13, 0, 6.29); c.fill();
    txt(c, String(d), px, 162, 13, d === G.festivalDay ? '#ffd88a' : '#6e4210', 'center', 900);
  }
  txt(c, 'DAY ' + G.festivalDay + ' OF ' + FESTIVAL.days, 800, 152, 13, '#6e4210', 'left', 900);
  txt(c, G.festivalPoints.toLocaleString() + ' pts · DERBY #' + you.rank + ' of ' + rows.length
    + (you.rank === 1 ? ' · you lead!' : ' · ' + lead.name + ' ' + lead.points.toLocaleString() + ' leads'),
    800, 172, 15.5, '#4a2c0c', 'left', 900);
}

export function drawMap(c) {
  screenBase(c, 'CAMPAIGN MAP', 'Eight waters, twenty contracts — finish contracts to open deeper water.');
  const td = tide();
  txt(c, clockLabel() + ' · ' + td.label + ' · ' + td.metres + ' m', 1244, 92, 17, '#ffc857', 'right', 900);
  drawFestivalPanel(c);
  // estuary river path winding through all eight waters
  const spots = WATERS.map((_, i) => [112 + i * 152, i % 2 ? 392 : 302]);
  c.strokeStyle = 'rgba(94,200,232,0.5)'; c.lineWidth = 15; c.lineCap = 'round';
  c.beginPath(); c.moveTo(28, 347);
  spots.forEach(([x, y], i) => c.quadraticCurveTo(x - 76, y + (i % 2 ? -45 : 45), x, y));
  c.quadraticCurveTo(1224, 347, 1256, 347); c.stroke();
  c.strokeStyle = 'rgba(220,245,235,0.5)'; c.lineWidth = 3; c.setLineDash([10, 12]);
  c.beginPath(); c.moveTo(28, 347);
  spots.forEach(([x, y], i) => c.quadraticCurveTo(x - 76, y + (i % 2 ? -50 : 50), x, y));
  c.stroke(); c.setLineDash([]);
  WATERS.forEach((w, i) => {
    const [x, y] = spots[i], open = waterUnlocked(i), here = G.water === i;
    // water disc with its own gloaming colours + species count
    const g = c.createLinearGradient(x, y - 54, x, y + 54);
    g.addColorStop(0, open ? w.sky[0] : '#4a5e60'); g.addColorStop(0.45, open ? w.water[0] : '#3a4e50');
    g.addColorStop(1, open ? w.water[1] : '#2a3e42');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, 52, 0, 6.29); c.fill();
    c.strokeStyle = here ? '#ffc857' : open ? COPPER : 'rgba(253,246,227,0.3)';
    c.lineWidth = here ? 5 : 3; c.stroke();
    // reeds + a jumping fish in each open water; lantern dot on dusk waters
    c.strokeStyle = 'rgba(24,20,44,0.9)'; c.lineWidth = 3.2;
    for (let rI = 0; rI < 5; rI++) {
      const rx = x - 40 + rI * 10;
      c.beginPath(); c.moveTo(rx, y + 38); c.quadraticCurveTo(rx + 3, y + 12, rx + 7, y - 4 - (rI % 3) * 7); c.stroke();
    }
    if (open) {
      const sp = SPECIES.find((s) => s.water === i && s.rarity >= 2) || SPECIES[i * 4];
      drawFish(c, sp, x + 10, y - 18 + Math.sin(G.t * 2 + i) * 4, 72, 1, Math.sin(G.t * 6 + i) * 0.3);
      txt(c, '6 species', x, y + 36, 12, '#fff3cf', 'center', 900);
    } else {
      txt(c, '🔒', x, y - 12, 28, PAPER, 'center', 900);
      txt(c, w.unlock + ' contracts', x, y + 20, 12.5, '#cfe8dd', 'center', 800);
      txt(c, '6 species', x, y + 38, 11.5, '#a8c8c0', 'center', 800);
    }
    fitTxt(c, w.name, x, y + 68, 146, 17, open ? PAPER : '#a8c8c0');
    txt(c, '★'.repeat(G.stars[i] || 0) + '☆'.repeat(3 - (G.stars[i] || 0)), x, y + 85, 14.5, '#ffc857', 'center', 900);
    txt(c, w.depth[0].toFixed(1) + '–' + w.depth[1].toFixed(1) + ' m · ' + w.temp.toFixed(1) + '°C',
      x, y + 101, 11.5, '#9fd8cc', 'center', 700);
    if (here) txt(c, '▼ YOU FISH HERE', x, y - 66, 15, '#ffc857', 'center', 900);
    addButton(x - 72, y - 62, 144, 182, 'water:' + i);
  });
  // Bottom proof row (v6): contract ledger left, sonar forecast +
  // season/weather right — the evidence that used to crowd the cover.
  panel(c, 36, 506, 742, 190);
  const doneCount = G.contractsDone.filter(Boolean).length;
  txt(c, 'CONTRACT LEDGER — ' + doneCount + '/' + CONTRACTS.length + ' done · click a water to travel',
    56, 528, 13.5, '#9fd8cc', 'left', 900);
  txt(c, 'stars: contracts + journal', 758, 528, 11.5, '#7fa8a0', 'right', 700);
  CONTRACTS.forEach((ct, i) => {
    const col = i % 5, row = Math.floor(i / 5);
    const x = 56 + col * 146, y = 562 + row * 34;
    const done = G.contractsDone[i], current = G.contract === i;
    if (current) { rr(c, x - 7, y - 15, 140, 32, 8); c.fillStyle = 'rgba(255,200,87,0.2)'; c.fill(); }
    fitTxt(c, (done ? '✓ ' : current ? '▶ ' : '· ') + ct.name, x, y - 6, 134, 12.5,
      done ? '#7fd4a8' : current ? '#ffc857' : PAPER, 'left', 800);
    fitTxt(c, ct.short + ' · ' + ct.pay + 'c', x + 13, y + 9, 122, 10.5, '#9fd8cc', 'left', 600);
  });
  drawSonar(c, 794, 506, 450);
  const wth = WEATHERS[G.weather];
  panel(c, 794, 644, 450, 52, 'rgba(255,216,138,0.95)', '#8a5a1e');
  txt(c, FESTIVAL.season.toUpperCase() + ' · DAY ' + G.festivalDay + '/' + FESTIVAL.days
    + ' · ' + wth.name.toUpperCase(), 810, 660, 13, '#4a2c0c', 'left', 900);
  txt(c, 'wind ' + wth.wind.toFixed(1) + ' kn', 1228, 660, 12, '#6e4210', 'right', 900);
  txt(c, 'fish activity', 810, 681, 11.5, '#6e4210', 'left', 900);
  bar(c, 896, 675, 238, 12, Math.min(1, activity() / 2),
    activity() > 1.1 ? '#2e7a4c' : '#c96a35', 'rgba(74,44,12,0.25)');
  txt(c, activity().toFixed(2) + '×', 1228, 681, 13, '#4a2c0c', 'right', 900);
}

export function drawJournal(c) {
  screenBase(c, 'SPECIES JOURNAL & DAY LEDGER',
    'Every fish written up — trophy case, almanac and derby standings below.');
  const found = Object.keys(G.journal).length;
  txt(c, found + ' / ' + SPECIES.length + ' species recorded', 1244, 92, 23, '#ffc857', 'right', 900);
  // 48 species grid: one column per water, six slots each, rarity top-to-bottom
  const byWater = WATERS.map((_, wi) => SPECIES.map((s, i) => i)
    .filter((i) => SPECIES[i].water === wi)
    .sort((a, b) => SPECIES[a].rarity - SPECIES[b].rarity || a - b));
  byWater.forEach((list, wi) => {
    const x = 36 + wi * 112, w = 106;
    const got = list.filter((i) => G.journal[i]).length;
    fitTxt(c, WATERS[wi].name, x + w / 2, 166, w, 11.5, wi === G.water ? '#ffc857' : '#9fd8cc');
    txt(c, got + '/6 recorded', x + w / 2, 182, 10, '#7fa8a0', 'center', 800);
    list.forEach((i, row) => {
      const sp = SPECIES[i], y = 192 + row * 59, h = 54;
      const rec = G.journal[i];
      panel(c, x, y, w, h, rec ? 'rgba(14,66,74,0.96)' : 'rgba(7,32,36,0.9)',
        rec ? RARITY_COLOR[sp.rarity] : 'rgba(253,246,227,0.18)');
      // v7: recorded species fill their cell in their own colours and
      // silhouette — long eel, deep bream, banded perch — over a soft
      // rarity glow, so the grid reads as a collection, not a grey table.
      // Size is capped by cell width and body depth, never by habit.
      const spF = 0.7 + sp.len * 0.27;
      const fishL0 = Math.min(78, 90 / spF, 31 / (spF * sp.deep));
      if (rec) {
        c.save(); c.globalAlpha = 0.2; c.fillStyle = RARITY_COLOR[sp.rarity];
        c.beginPath(); c.ellipse(x + w / 2, y + 17, 44, 15, 0, 0, 6.29); c.fill(); c.restore();
        drawFish(c, sp, x + w / 2, y + 17, fishL0, 1, Math.sin(G.t * 3 + i) * 0.12);
        fitTxt(c, sp.name, x + w / 2, y + 37, w - 8, 11, PAPER);
        txt(c, '×' + rec.count + ' · best ' + rec.bestKg.toFixed(2) + ' kg', x + w / 2, y + 49, 9.5,
          RARITY_COLOR[sp.rarity], 'center', 800);
      } else {
        drawFish(c, { ...sp, body: '#1d4048', fin: '#143038', stripe: '#1d4048' }, x + w / 2, y + 17, fishL0, 1, 0, 0.9);
        txt(c, '???', x + w / 2, y + 37, 12, '#7fa8a0', 'center', 900);
        txt(c, RARITY[sp.rarity], x + w / 2, y + 49, 9.5, '#5e8880', 'center', 700);
      }
    });
  });
  // day ledger + creel contents, counted
  const tot = creelTotals();
  const lx = 964;
  panel(c, lx, 162, 280, 379, 'rgba(110,62,22,0.92)', 'rgba(255,200,87,0.6)');
  txt(c, "TODAY'S LEDGER", lx + 18, 184, 14, '#ffc857', 'left', 900);
  // headline numbers sized to survive a contact-sheet thumbnail
  txt(c, tot.count + ' fish landed', lx + 18, 214, 31, PAPER, 'left', 900);
  txt(c, tot.kg.toFixed(2) + ' kg total weight', lx + 18, 246, 22, '#f2d8a8', 'left', 900);
  txt(c, tot.coins + ' coins earned', lx + 18, 274, 22, '#ffc857', 'left', 900);
  txt(c, tot.best ? 'best: ' + SPECIES[tot.best.sp].name : 'best: —', lx + 18, 300, 15, PAPER, 'left', 800);
  if (tot.best) txt(c, tot.best.kg.toFixed(2) + ' kg · ' + tot.best.cm + ' cm at ' + tot.best.when, lx + 18, 320, 13, '#9fd8cc', 'left', 700);
  c.fillStyle = 'rgba(255,200,87,0.4)'; c.fillRect(lx + 18, 336, 244, 2);
  txt(c, 'IN THE CREEL', lx + 18, 350, 12, '#9fd8cc', 'left', 900);
  G.creel.slice(0, 7).forEach((e, i) => {
    const y = 366 + i * 20;
    drawFish(c, SPECIES[e.sp], lx + 40, y, 50, 1, 0);
    txt(c, SPECIES[e.sp].name, lx + 76, y, 12.5, PAPER, 'left', 800);
    txt(c, e.kg.toFixed(2) + ' kg · ' + e.coins + 'c', lx + 262, y, 12, '#ffc857', 'right', 800);
  });
  if (!G.creel.length) txt(c, 'Empty. The tide is waiting.', lx + 18, 370, 13.5, '#9fd8cc', 'left', 600);
  // season + weather footer: the festival clock behind today's numbers
  c.fillStyle = 'rgba(255,200,87,0.4)'; c.fillRect(lx + 18, 498, 244, 2);
  txt(c, FESTIVAL.season + ' · Day ' + G.festivalDay + '/' + FESTIVAL.days, lx + 18, 512, 12.5, '#ffd88a', 'left', 900);
  txt(c, WEATHERS[G.weather].name + ' · fish activity ' + activity().toFixed(2) + '×', lx + 18, 529, 11.5, '#9fd8cc', 'left', 800);
  // Bottom strip: trophy case · almanac Catch of the Day · derby standings.
  // Every number is read off the live journal / creel / festival score.
  panel(c, 36, 550, 1208, 156, 'rgba(12,64,72,0.96)', 'rgba(255,200,87,0.5)');
  // v7: the trophy case sits in its own gold-lit cabinet — warm tint,
  // gold frame, bigger cups — the honours shelf, not three more rows
  rr(c, 46, 558, 352, 140, 12);
  const cab = c.createLinearGradient(46, 558, 46, 698);
  cab.addColorStop(0, 'rgba(255,200,87,0.2)'); cab.addColorStop(1, 'rgba(255,170,70,0.07)');
  c.fillStyle = cab; c.fill();
  c.strokeStyle = 'rgba(255,200,87,0.75)'; c.lineWidth = 2; c.stroke();
  txt(c, '★ TROPHY CASE', 62, 576, 16.5, '#ffd88a', 'left', 900);
  trophyCase().forEach((t, i) => {
    const y = 606 + i * 34;
    txt(c, '🏆', 62, y, 24, '#ffc857', 'left', 900);
    txt(c, t.label, 98, y - 9, 10.5, '#cfe8dd', 'left', 900);
    fitTxt(c, t.value, 98, y + 10, 292, 18, PAPER, 'left');
  });
  c.fillStyle = 'rgba(255,200,87,0.35)'; c.fillRect(408, 566, 2, 124);
  txt(c, '★ ALMANAC · CATCH OF THE DAY', 428, 572, 15, '#ffc857', 'left', 900);
  const cod = catchOfTheDay();
  if (cod) {
    drawFish(c, SPECIES[cod.sp], 506, 624, 152, 1, Math.sin(G.t * 3) * 0.12);
    txt(c, SPECIES[cod.sp].name, 600, 604, 24, PAPER, 'left', 900);
    txt(c, cod.kg.toFixed(2) + ' kg · ' + cod.cm + ' cm', 600, 630, 18, '#ffc857', 'left', 900);
    txt(c, WATERS[cod.water].name + ' · ' + cod.when + ' · personal best', 600, 652, 13, '#cfe8dd', 'left', 700);
    const lead = derbyStandings()[0];
    txt(c, 'Day ' + G.festivalDay + ' entry — ' + (lead.you ? 'you hold the derby lead.'
      : lead.name + "'s " + lead.best + ' is the mark to beat.'), 428, 688, 13, '#9fd8cc', 'left', 700);
  } else {
    txt(c, 'No catch written up yet today.', 428, 610, 15, '#cfe8dd', 'left', 700);
  }
  c.fillStyle = 'rgba(255,200,87,0.35)'; c.fillRect(842, 566, 2, 124);
  txt(c, 'DERBY STANDINGS — ' + FESTIVAL.name, 862, 572, 15, '#ffc857', 'left', 900);
  derbyStandings().forEach((r, i) => {
    const y = 594 + i * 18.5;
    if (r.you) { rr(c, 856, y - 9, 372, 18, 6); c.fillStyle = 'rgba(255,216,138,0.95)'; c.fill(); }
    txt(c, r.rank + '.  ' + r.name, 866, y, 14, r.you ? '#4a2c0c' : PAPER, 'left', 900);
    txt(c, r.points.toLocaleString() + ' pts', 1218, y, 14, r.you ? '#4a2c0c' : '#ffc857', 'right', 900);
  });
}

export function drawShop(c) {
  screenBase(c, 'TACKLE SHOP', '16 gear for the festival derby — winner takes ' + FESTIVAL.winnerPrize.toLocaleString() + ' coins.');
  txt(c, '◉ ' + G.coins.toLocaleString() + ' coins', 1244, 92, 27, '#ffc857', 'right', 900);
  txt(c, 'RODS ×6 — range & power', 36, 172, 16.5, '#9fd8cc', 'left', 900);
  RODS.forEach((rod, i) => {
    const x = 36 + i * 148, y = 182, w = 140, h = 126;
    const owned = G.ownedRods[i], equipped = G.rod === i;
    panel(c, x, y, w, h, equipped ? 'rgba(44,26,12,0.95)' : 'rgba(10,49,56,0.94)',
      equipped ? '#ffc857' : 'rgba(253,246,227,0.25)');
    // little rod drawing, bend shows flex; lantern dot on the gloaming rod
    c.strokeStyle = '#c98a4c'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x + 18, y + 60);
    c.quadraticCurveTo(x + 70, y + 26 - rod.flex * 8, x + 122, y + 40); c.stroke();
    c.fillStyle = '#b87333'; c.beginPath(); c.arc(x + 29, y + 56, 8.5, 0, 6.29); c.fill();
    if (i === 5) {
      const gl = c.createRadialGradient(x + 122, y + 40, 2, x + 122, y + 40, 26);
      gl.addColorStop(0, 'rgba(255,200,110,0.9)'); gl.addColorStop(1, 'rgba(255,170,80,0)');
      c.fillStyle = gl; c.fillRect(x + 96, y + 14, 52, 52);
      c.fillStyle = '#ffd88a'; c.beginPath(); c.arc(x + 122, y + 40, 5, 0, 6.29); c.fill();
    }
    fitTxt(c, rod.name, x + 11, y + 78, w - 22, 15, PAPER, 'left');
    txt(c, 'cast ' + rod.cast + 'm · ' + rod.power.toFixed(2) + '× power', x + 11, y + 97, 11.5, '#9fd8cc', 'left', 700);
    txt(c, equipped ? 'EQUIPPED' : owned ? 'click to equip' : rod.price + ' coins',
      x + 11, y + 116, 15.5, equipped ? '#ffc857' : owned ? '#7fd4a8' : '#ffc857', 'left', 900);
    addButton(x, y, w, h, 'rod:' + i);
  });
  txt(c, 'BAITS & LURES ×6 — depth & attraction', 36, 326, 16.5, '#9fd8cc', 'left', 900);
  BAITS.forEach((bait, i) => {
    const x = 36 + i * 148, y = 340, w = 140, h = 116;
    const owned = G.ownedBaits[i], equipped = G.bait === i;
    panel(c, x, y, w, h, equipped ? 'rgba(44,26,12,0.95)' : 'rgba(10,49,56,0.94)',
      equipped ? '#ffc857' : 'rgba(253,246,227,0.25)');
    drawBaitIcon(c, i, x + w / 2, y + 32);
    fitTxt(c, bait.name, x + 11, y + 68, w - 22, 15, PAPER, 'left');
    fitTxt(c, bait.depth.toFixed(1) + 'm deep · attract ' + bait.attract.toFixed(2) + '×',
      x + 11, y + 86, w - 22, 11.5, '#9fd8cc', 'left', 700);
    txt(c, equipped ? 'EQUIPPED' : owned ? 'click to equip' : bait.price + ' coins',
      x + 11, y + 105, 15.5, equipped ? '#ffc857' : owned ? '#7fd4a8' : '#ffc857', 'left', 900);
    addButton(x, y, w, h, 'bait:' + i);
  });
  // upgrades column
  const ux = 936;
  txt(c, 'UPGRADES ×4', ux, 172, 16.5, '#9fd8cc', 'left', 900);
  UPGRADES.forEach((up, i) => {
    const y = 182 + i * 70, lvl = G.upgrades[up.key];
    panel(c, ux, y, 308, 62);
    txt(c, up.name + ' — ' + up.levels[lvl], ux + 14, y + 18, 16, PAPER, 'left', 900);
    txt(c, up.effect[lvl], ux + 14, y + 38, 12.5, '#7fd4a8', 'left', 800);
    for (let p = 0; p < 4; p++) {
      c.fillStyle = p <= lvl ? '#ffc857' : 'rgba(253,246,227,0.2)';
      c.beginPath(); c.arc(ux + 20 + p * 20, y + 54, 5.5, 0, 6.29); c.fill();
    }
    txt(c, lvl >= 3 ? 'MAX' : '▲ ' + up.prices[lvl + 1] + 'c', ux + 294, y + 34, 19,
      lvl >= 3 ? '#7fd4a8' : '#ffc857', 'right', 900);
    addButton(ux, y, 308, 68, 'upgrade:' + up.key);
  });
  // Proof strip (v6): sonar forecast summary, the live bait choice with
  // owned chips, and the derby top three under the festival season.
  panel(c, 36, 466, 1208, 64, 'rgba(8,52,62,0.92)', 'rgba(94,200,232,0.55)');
  const fc = sonarForecast(), wthS = WEATHERS[G.weather];
  txt(c, 'SONAR FORECAST · ' + WATERS[G.water].name.toUpperCase(), 56, 482, 11, '#5ec8e8', 'left', 900);
  txt(c, 'Best ' + fc.window + ' · ' + fc.name + ' at ' + fc.depth + ' m', 56, 502, 15, '#ffd88a', 'left', 900);
  txt(c, 'temp ' + WATERS[G.water].temp.toFixed(1) + '°C · current '
    + WATERS[G.water].current.toFixed(1) + ' kn · activity ' + activity().toFixed(2) + '×',
    56, 520, 11.5, '#cfe8dd', 'left', 800);
  drawBaitChoice(c, 486, 468, 340);
  const shopRows = derbyStandings(), shopYou = shopRows.find((r) => r.you);
  txt(c, 'DERBY STANDINGS — ' + FESTIVAL.name.toUpperCase(), 852, 482, 11, '#ffc857', 'left', 900);
  txt(c, shopRows.slice(0, 3).map((r) => r.rank + '. ' + r.name + ' '
    + r.points.toLocaleString()).join('   '), 852, 502, 14.5, PAPER, 'left', 900);
  txt(c, FESTIVAL.season + ' · Day ' + G.festivalDay + '/' + FESTIVAL.days
    + ' · ' + wthS.name + ' · winner ' + FESTIVAL.winnerPrize.toLocaleString() + 'c',
    852, 520, 11.5, '#9fd8cc', 'left', 800);
  // saved loadouts
  panel(c, 36, 540, 1208, 156, 'rgba(10,49,56,0.94)', COPPER);
  txt(c, 'SAVED LOADOUTS — click to apply · Shift+click saves current rod + bait into the slot', 56, 560, 14, '#9fd8cc', 'left', 900);
  txt(c, '★ DERBY #' + shopYou.rank + ' · ' + G.festivalPoints.toLocaleString() + ' pts', 1224, 560, 15, '#ffc857', 'right', 900);
  LOADOUT_NAMES.forEach((name, i) => {
    const x = 56 + i * 398, y = 576, lo = G.loadouts[i];
    const active = G.rod === lo.rod && G.bait === lo.bait;
    panel(c, x, y, 378, 104, active ? 'rgba(44,26,12,0.95)' : 'rgba(7,39,43,0.9)',
      active ? '#ffc857' : 'rgba(253,246,227,0.3)');
    txt(c, (i + 1) + ' · ' + name, x + 18, y + 27, 21, PAPER, 'left', 900);
    fitTxt(c, RODS[lo.rod].name + '  +  ' + BAITS[lo.bait].name, x + 18, y + 57, 342, 16, '#f2d8a8', 'left', 800);
    txt(c, 'cast ' + RODS[lo.rod].cast + ' m · lure ' + BAITS[lo.bait].depth.toFixed(1) + ' m' +
      (active ? ' · ACTIVE' : ''), x + 18, y + 83, 13, active ? '#ffc857' : '#9fd8cc', 'left', 800);
    addButton(x, y, 378, 104, 'loadout:' + i);
  });
}

function drawBaitIcon(c, i, x, y) {
  c.save(); c.translate(x, y);
  if (i === 0) { // worm
    c.strokeStyle = '#c96a7a'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-26, 6); c.quadraticCurveTo(-8, -14, 8, 2);
    c.quadraticCurveTo(20, 14, 30, -4); c.stroke();
  } else if (i === 1) { // copper spoon
    const g = c.createLinearGradient(-20, -14, 24, 16);
    g.addColorStop(0, '#f0b070'); g.addColorStop(1, '#a85a28');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 27, 13, 0.5, 0, 6.29); c.fill();
    c.strokeStyle = '#e8d8b0'; c.lineWidth = 3;
    c.beginPath(); c.arc(28, 12, 7, 0.4, 4.4); c.stroke();
  } else if (i === 2) { // popper
    c.fillStyle = '#d8432e'; c.beginPath(); c.ellipse(0, 0, 26, 12, 0, 0, 6.29); c.fill();
    c.fillStyle = '#fdf6e3'; c.beginPath(); c.ellipse(-8, -3, 14, 7, 0, 0, 6.29); c.fill();
    c.strokeStyle = '#7fd4a8'; c.lineWidth = 3;
    for (let s = -1; s <= 1; s++) { c.beginPath(); c.moveTo(24, s * 5); c.lineTo(40, s * 11); c.stroke(); }
  } else if (i === 3) { // deep jig
    c.fillStyle = '#5ec8e8'; c.beginPath();
    c.moveTo(-24, -8); c.lineTo(16, -13); c.lineTo(26, 0); c.lineTo(16, 13); c.lineTo(-24, 8); c.closePath(); c.fill();
    c.fillStyle = '#123'; c.beginPath(); c.arc(14, -4, 3.4, 0, 6.29); c.fill();
    c.strokeStyle = '#e8d8b0'; c.lineWidth = 3;
    c.beginPath(); c.arc(-2, 16, 8, 3.4, 6.8); c.stroke();
  } else if (i === 5) { // lantern glow shad: glowing fish body + lantern core
    const gl = c.createRadialGradient(0, 0, 3, 0, 0, 44);
    gl.addColorStop(0, 'rgba(255,205,110,0.85)'); gl.addColorStop(1, 'rgba(255,170,80,0)');
    c.fillStyle = gl; c.fillRect(-46, -46, 92, 92);
    c.fillStyle = '#e8a84c';
    c.beginPath(); c.ellipse(2, 0, 28, 12, 0, 0, 6.29); c.fill();
    c.beginPath(); c.moveTo(-24, 0); c.lineTo(-40, -13); c.lineTo(-40, 13); c.closePath(); c.fill();
    c.fillStyle = '#fff3cf'; c.beginPath(); c.arc(6, 0, 7, 0, 6.29); c.fill();
    c.fillStyle = '#2c2118'; c.beginPath(); c.arc(20, -4, 3, 0, 6.29); c.fill();
    c.strokeStyle = '#e8d8b0'; c.lineWidth = 3;
    c.beginPath(); c.arc(30, 8, 7, 0.4, 4.4); c.stroke();
  } else { // moon moth fly
    c.fillStyle = 'rgba(240,240,220,0.92)';
    c.beginPath(); c.ellipse(-12, -10, 19, 9, -0.7, 0, 6.29); c.fill();
    c.beginPath(); c.ellipse(12, -10, 19, 9, 0.7, 0, 6.29); c.fill();
    c.fillStyle = '#8a7a5a'; c.beginPath(); c.ellipse(0, 2, 6, 15, 0, 0, 6.29); c.fill();
    c.strokeStyle = '#ffc857'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(0, -12); c.lineTo(-14, -24); c.moveTo(0, -12); c.lineTo(14, -24); c.stroke();
  }
  c.restore();
}
