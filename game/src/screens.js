// screens.js — the three full screens behind the toolbar: campaign map with
// 5 waters and 14 contracts, the species journal + day ledger, and the shop
// with rods, baits, upgrades and saved loadouts. Click targets via panels.buttons.

import { W, WATERS, SPECIES, CONTRACTS, RODS, BAITS, UPGRADES, RARITY, RARITY_COLOR, LOADOUT_NAMES } from './data.js';
import { G, tide, clockLabel, waterUnlocked, creelTotals } from './state.js';
import { panel, txt, bar, rr, drawFish, PAPER, COPPER } from './scene.js';
import { addButton } from './panels.js';

function screenBase(c, title, sub) {
  const g = c.createLinearGradient(0, 54, 0, 720);
  g.addColorStop(0, '#0e4048'); g.addColorStop(1, '#07272b');
  c.fillStyle = g; c.fillRect(0, 54, W, 666);
  // faint contour rings like a chart
  c.strokeStyle = 'rgba(94,200,232,0.13)'; c.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    c.beginPath(); c.ellipse(640, 400, 140 + i * 105, 70 + i * 52, 0, 0, 6.29); c.stroke();
  }
  txt(c, title, 36, 92, 37, PAPER, 'left', 900);
  txt(c, sub, 36, 122, 15.5, '#9fd8cc', 'left', 600);
}

export function drawMap(c) {
  screenBase(c, 'CAMPAIGN MAP', 'Five waters, fourteen contracts. Finish contracts to open deeper water — stars mark each water’s mastery.');
  const td = tide();
  txt(c, clockLabel() + ' · ' + td.label + ' · ' + td.metres + ' m', 1244, 92, 17, '#ffc857', 'right', 900);
  // estuary river path winding through the five waters
  const spots = [[190, 286], [420, 402], [640, 278], [862, 402], [1092, 286]];
  c.strokeStyle = 'rgba(94,200,232,0.55)'; c.lineWidth = 16; c.lineCap = 'round';
  c.beginPath(); c.moveTo(60, 380);
  spots.forEach(([x, y], i) => c.quadraticCurveTo(x - 90, y + (i % 2 ? -70 : 70), x, y));
  c.quadraticCurveTo(1180, 360, 1240, 380); c.stroke();
  c.strokeStyle = 'rgba(220,245,235,0.5)'; c.lineWidth = 3; c.setLineDash([10, 12]);
  c.beginPath(); c.moveTo(60, 380);
  spots.forEach(([x, y], i) => c.quadraticCurveTo(x - 90, y + (i % 2 ? -70 : 70), x, y));
  c.stroke(); c.setLineDash([]);
  WATERS.forEach((w, i) => {
    const [x, y] = spots[i], open = waterUnlocked(i), here = G.water === i;
    // water disc with its own dawn colours
    const g = c.createLinearGradient(x, y - 74, x, y + 74);
    g.addColorStop(0, open ? w.sky[0] : '#3a4a4c'); g.addColorStop(0.45, open ? w.water[0] : '#2c3a3c');
    g.addColorStop(1, open ? w.water[1] : '#1d2a2c');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, 74, 0, 6.29); c.fill();
    c.strokeStyle = here ? '#ffc857' : open ? COPPER : 'rgba(253,246,227,0.3)';
    c.lineWidth = here ? 5 : 3; c.stroke();
    // reeds + a jumping fish silhouette in each open water
    c.strokeStyle = 'rgba(30,70,50,0.9)'; c.lineWidth = 3.4;
    for (let rI = 0; rI < 5; rI++) {
      const rx = x - 52 + rI * 13;
      c.beginPath(); c.moveTo(rx, y + 52); c.quadraticCurveTo(rx + 4, y + 16, rx + 9, y - 6 - (rI % 3) * 9); c.stroke();
    }
    if (open) {
      const sp = SPECIES.find((s) => s.water === i && s.rarity >= 2) || SPECIES[i * 4];
      drawFish(c, sp, x + 16, y - 26 + Math.sin(G.t * 2 + i) * 4, 92, 1, Math.sin(G.t * 6 + i) * 0.3);
    } else {
      txt(c, '🔒', x, y - 8, 34, PAPER, 'center', 900);
      txt(c, w.unlock + ' contracts', x, y + 30, 13, '#cfe8dd', 'center', 800);
    }
    txt(c, w.name, x, y + 97, 19.5, open ? PAPER : '#8aa8a2', 'center', 900);
    txt(c, '★'.repeat(G.stars[i]) + '☆'.repeat(3 - G.stars[i]), x, y + 118, 16, '#ffc857', 'center', 900);
    txt(c, w.depth[0].toFixed(1) + '–' + w.depth[1].toFixed(1) + ' m · ' + w.temp.toFixed(1) + '°C · ' + w.current.toFixed(1) + ' kn',
      x, y + 140, 12, '#9fd8cc', 'center', 700);
    if (here) txt(c, '▼ YOU FISH HERE', x, y - 95, 15.5, '#ffc857', 'center', 900);
    addButton(x - 80, y - 84, 160, 190, 'water:' + i);
  });
  // contract ledger strip: all 14, done ticked, current highlighted
  panel(c, 36, 556, 1208, 140);
  txt(c, 'CONTRACT LEDGER — click a water above to travel there', 56, 578, 13, '#9fd8cc', 'left', 900);
  CONTRACTS.forEach((ct, i) => {
    const col = i % 7, row = Math.floor(i / 7);
    const x = 56 + col * 172, y = 606 + row * 44;
    const done = G.contractsDone[i], current = G.contract === i;
    if (current) { rr(c, x - 8, y - 17, 166, 38, 8); c.fillStyle = 'rgba(255,200,87,0.18)'; c.fill(); }
    txt(c, (done ? '✓ ' : current ? '▶ ' : '· ') + ct.name, x, y - 6, 13.5,
      done ? '#7fd4a8' : current ? '#ffc857' : PAPER, 'left', 800);
    txt(c, ct.goal.replace('Land a ', '').replace('Land the ', '').replace('Land ', '') + ' · ' + ct.pay + 'c',
      x + 16, y + 11, 10.5, '#9fd8cc', 'left', 600);
  });
}

export function drawJournal(c) {
  screenBase(c, 'SPECIES JOURNAL & DAY LEDGER',
    'Every fish you land is written here. Silhouettes are still out there, waiting for the right tide.');
  const found = Object.keys(G.journal).length;
  txt(c, found + ' / 24 species recorded', 1244, 92, 23, '#ffc857', 'right', 900);
  // 24 species grid, 6 x 4
  SPECIES.forEach((sp, i) => {
    const col = i % 6, row = Math.floor(i / 6);
    const x = 36 + col * 152, y = 140 + row * 104, w = 142, h = 94;
    const rec = G.journal[i];
    panel(c, x, y, w, h, rec ? 'rgba(10,49,56,0.94)' : 'rgba(7,32,36,0.9)',
      rec ? RARITY_COLOR[sp.rarity] : 'rgba(253,246,227,0.18)');
    if (rec) {
      drawFish(c, sp, x + w / 2, y + 32, 104, 1, Math.sin(G.t * 3 + i) * 0.12);
      txt(c, sp.name, x + w / 2, y + 62, 12.5, PAPER, 'center', 900);
      txt(c, '×' + rec.count + ' · best ' + rec.bestKg.toFixed(2) + ' kg', x + w / 2, y + 79, 11,
        RARITY_COLOR[sp.rarity], 'center', 800);
    } else {
      drawFish(c, { ...sp, body: '#16323a', fin: '#10262c', stripe: '#16323a' }, x + w / 2, y + 32, 104, 1, 0, 0.9);
      txt(c, '???', x + w / 2, y + 62, 13, '#7fa8a0', 'center', 900);
      txt(c, WATERS[sp.water].name, x + w / 2, y + 79, 10.5, '#5e8880', 'center', 700);
    }
  });
  // day ledger + creel contents, counted
  const tot = creelTotals();
  const lx = 964;
  panel(c, lx, 140, 280, 404, 'rgba(44,26,12,0.92)', 'rgba(255,200,87,0.55)');
  txt(c, "TODAY'S LEDGER", lx + 18, 164, 14, '#ffc857', 'left', 900);
  // headline numbers sized to survive a contact-sheet thumbnail
  txt(c, tot.count + ' fish landed', lx + 18, 196, 31, PAPER, 'left', 900);
  txt(c, tot.kg.toFixed(2) + ' kg total weight', lx + 18, 230, 22, '#f2d8a8', 'left', 900);
  txt(c, tot.coins + ' coins earned', lx + 18, 260, 22, '#ffc857', 'left', 900);
  txt(c, tot.best ? 'best: ' + SPECIES[tot.best.sp].name : 'best: —', lx + 18, 288, 15, PAPER, 'left', 800);
  if (tot.best) txt(c, tot.best.kg.toFixed(2) + ' kg · ' + tot.best.cm + ' cm at ' + tot.best.when, lx + 18, 310, 13, '#9fd8cc', 'left', 700);
  c.fillStyle = 'rgba(255,200,87,0.4)'; c.fillRect(lx + 18, 328, 244, 2);
  txt(c, 'IN THE CREEL', lx + 18, 346, 12, '#9fd8cc', 'left', 900);
  G.creel.slice(0, 7).forEach((e, i) => {
    const y = 370 + i * 24;
    drawFish(c, SPECIES[e.sp], lx + 40, y, 52, 1, 0);
    txt(c, SPECIES[e.sp].name, lx + 76, y, 12.5, PAPER, 'left', 800);
    txt(c, e.kg.toFixed(2) + ' kg · ' + e.coins + 'c', lx + 262, y, 12, '#ffc857', 'right', 800);
  });
  if (!G.creel.length) txt(c, 'Empty. The tide is waiting.', lx + 18, 368, 13.5, '#9fd8cc', 'left', 600);
  panel(c, 36, 566, 1208, 130);
  txt(c, 'FIELD NOTES', 56, 590, 13, '#9fd8cc', 'left', 900);
  const notes = [
    'Moving water feeds: flood and ebb outfish slack by a wide margin. Dawn and golden hour are prime.',
    'Bait depth is a filter — spoon and jig reach the deep, heavy fish; the popper calls surface hunters.',
    'A tight drag (Q/E) gains line fast and breaks it faster. The tension needle never lies.',
  ];
  notes.forEach((n, i) => txt(c, '·  ' + n, 56, 620 + i * 28, 15, PAPER, 'left', 600));
}

export function drawShop(c) {
  screenBase(c, 'TACKLE SHOP', 'Gear changes the cast, the fight and what you can see. Coins come from the creel and contracts.');
  txt(c, '◉ ' + G.coins.toLocaleString() + ' coins', 1244, 92, 27, '#ffc857', 'right', 900);
  txt(c, 'RODS — range & power', 36, 146, 16.5, '#9fd8cc', 'left', 900);
  RODS.forEach((rod, i) => {
    const x = 36 + i * 178, y = 160, w = 168, h = 150;
    const owned = G.ownedRods[i], equipped = G.rod === i;
    panel(c, x, y, w, h, equipped ? 'rgba(44,26,12,0.95)' : 'rgba(10,49,56,0.94)',
      equipped ? '#ffc857' : 'rgba(253,246,227,0.25)');
    // little rod drawing, bend shows flex
    c.strokeStyle = '#c98a4c'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x + 22, y + 66);
    c.quadraticCurveTo(x + 84, y + 30 - rod.flex * 8, x + 146, y + 44); c.stroke();
    c.fillStyle = '#b87333'; c.beginPath(); c.arc(x + 34, y + 62, 9, 0, 6.29); c.fill();
    txt(c, rod.name, x + 12, y + 88, rod.name.length > 16 ? 14.5 : 16, PAPER, 'left', 900);
    txt(c, 'cast ' + rod.cast + ' m · power ' + rod.power.toFixed(2) + '×', x + 12, y + 108, 12.5, '#9fd8cc', 'left', 700);
    txt(c, equipped ? 'EQUIPPED' : owned ? 'click to equip' : rod.price + ' coins',
      x + 12, y + 132, 16.5, equipped ? '#ffc857' : owned ? '#7fd4a8' : '#ffc857', 'left', 900);
    addButton(x, y, w, h, 'rod:' + i);
  });
  txt(c, 'BAITS & LURES — depth & attraction', 36, 338, 16.5, '#9fd8cc', 'left', 900);
  BAITS.forEach((bait, i) => {
    const x = 36 + i * 178, y = 352, w = 168, h = 132;
    const owned = G.ownedBaits[i], equipped = G.bait === i;
    panel(c, x, y, w, h, equipped ? 'rgba(44,26,12,0.95)' : 'rgba(10,49,56,0.94)',
      equipped ? '#ffc857' : 'rgba(253,246,227,0.25)');
    drawBaitIcon(c, i, x + 42, y + 38);
    txt(c, bait.name, x + 12, y + 76, 16, PAPER, 'left', 900);
    txt(c, 'depth ' + bait.depth.toFixed(1) + ' m · attract ' + bait.attract.toFixed(2) + '×', x + 12, y + 95, 11.5, '#9fd8cc', 'left', 700);
    txt(c, equipped ? 'EQUIPPED' : owned ? 'click to equip' : bait.price + ' coins',
      x + 12, y + 116, 16.5, equipped ? '#ffc857' : owned ? '#7fd4a8' : '#ffc857', 'left', 900);
    addButton(x, y, w, h, 'bait:' + i);
  });
  // upgrades column
  const ux = 936;
  txt(c, 'UPGRADES', ux, 146, 16.5, '#9fd8cc', 'left', 900);
  UPGRADES.forEach((up, i) => {
    const y = 160 + i * 84, lvl = G.upgrades[up.key];
    panel(c, ux, y, 308, 74);
    txt(c, up.name + ' — ' + up.levels[lvl], ux + 14, y + 20, 16, PAPER, 'left', 900);
    txt(c, up.effect[lvl], ux + 14, y + 42, 12.5, '#7fd4a8', 'left', 800);
    for (let p = 0; p < 4; p++) {
      c.fillStyle = p <= lvl ? '#ffc857' : 'rgba(253,246,227,0.2)';
      c.beginPath(); c.arc(ux + 20 + p * 20, y + 60, 6, 0, 6.29); c.fill();
    }
    txt(c, lvl >= 3 ? 'MAX' : '▲ ' + up.prices[lvl + 1] + 'c', ux + 294, y + 38, 19,
      lvl >= 3 ? '#7fd4a8' : '#ffc857', 'right', 900);
    addButton(ux, y, 308, 74, 'upgrade:' + up.key);
  });
  // saved loadouts
  panel(c, 36, 512, 1208, 184, 'rgba(10,49,56,0.94)', COPPER);
  txt(c, 'SAVED LOADOUTS — click to apply · Shift+click saves current rod + bait into the slot', 56, 538, 14, '#9fd8cc', 'left', 900);
  LOADOUT_NAMES.forEach((name, i) => {
    const x = 56 + i * 398, y = 556, lo = G.loadouts[i];
    const active = G.rod === lo.rod && G.bait === lo.bait;
    panel(c, x, y, 378, 112, active ? 'rgba(44,26,12,0.95)' : 'rgba(7,39,43,0.9)',
      active ? '#ffc857' : 'rgba(253,246,227,0.3)');
    txt(c, (i + 1) + ' · ' + name, x + 18, y + 28, 22, PAPER, 'left', 900);
    txt(c, RODS[lo.rod].name + '  +  ' + BAITS[lo.bait].name, x + 18, y + 58, 16.5, '#f2d8a8', 'left', 800);
    txt(c, 'cast ' + RODS[lo.rod].cast + ' m · lure ' + BAITS[lo.bait].depth.toFixed(1) + ' m' +
      (active ? ' · ACTIVE' : ''), x + 18, y + 86, 13, active ? '#ffc857' : '#9fd8cc', 'left', 800);
    addButton(x, y, 378, 112, 'loadout:' + i);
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
