// data.js — every catalogue in Saltmarsh Ledger: waters, species, contracts, gear.
// Pure data, no logic. Species art is parametric: body/fin/stripe colours plus
// length, depth, tail and pattern numbers that scene.js turns into a drawn fish.

export const W = 1280, H = 720;
export const RARITY = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
export const RARITY_COLOR = ['#b8d8c8', '#7fd4a8', '#5ec8e8', '#c99af0', '#ffc857'];

export const WATERS = [
  { name: 'Saltmarsh Flats', sub: 'Dawn shallows · tutorial water', depth: [0.8, 3.2], temp: 14.5, current: 0.4,
    sky: ['#f7c98b', '#f2e3b8'], water: ['#2e8f86', '#14555c'], hill: '#5d7d63', unlock: 0,
    note: 'Flood tide pushes sprat onto the flats. Cast short, fish shallow.' },
  { name: 'Copper Channel', sub: 'Fast green water between banks', depth: [2.5, 7.5], temp: 13.1, current: 1.6,
    sky: ['#f4b183', '#f7dfae'], water: ['#1f7a78', '#0d454e'], hill: '#4c6b58', unlock: 2,
    note: 'The ebb rips through here. Heavy lures hold; light bait sweeps away.' },
  { name: 'Heron Reedbed', sub: 'Still pools among tall reeds', depth: [1.2, 4.6], temp: 15.8, current: 0.2,
    sky: ['#f9d976', '#fdeed3'], water: ['#3d9b7a', '#17594d'], hill: '#66855a', unlock: 5,
    note: 'Perch and tench patrol reed edges at first light. Accuracy beats power.' },
  { name: 'Drowned Orchard', sub: 'Sunken apple trees, dark timber', depth: [3.0, 9.0], temp: 12.4, current: 0.7,
    sky: ['#e8a87c', '#f4d8a8'], water: ['#256b6e', '#0b3a44'], hill: '#54684f', unlock: 8,
    note: 'Pike ambush from the branches. Snags punish a slack line.' },
  { name: 'Moonpool Deep', sub: 'Black cold pool below the thermocline', depth: [6.0, 16.0], temp: 9.6, current: 0.5,
    sky: ['#c9a0c8', '#eed9b8'], water: ['#1b5e6b', '#062e3d'], hill: '#3f554e', unlock: 11,
    note: 'Sturgeon and the Glass Eel King live below the thermocline.' },
  { name: 'Gloaming Reach', sub: 'Lantern-lit quay, dusk brackish water', depth: [2.0, 8.5], temp: 13.8, current: 0.9,
    sky: ['#e8734a', '#5b2a63'], water: ['#4a3a5e', '#10283e'], hill: '#3a2c4e', unlock: 13,
    note: 'Quay lanterns draw baitfish at dusk. Fish the light edge, not the glare.' },
  { name: 'Wreckwater Hollow', sub: 'Sunken hull, rust and still black water', depth: [4.0, 12.0], temp: 11.2, current: 0.3,
    sky: ['#c96a4a', '#4a2c58'], water: ['#2e4a52', '#081e2c'], hill: '#33403e', unlock: 15,
    note: 'The hull holds fish like a reef. Every cast risks the wreck — and pays for it.' },
  { name: 'Starfall Estuary', sub: 'The last water, under first stars', depth: [5.0, 18.0], temp: 10.4, current: 1.1,
    sky: ['#f08a4c', '#2c1e5e'], water: ['#2c3a6e', '#06182e'], hill: '#2c2448', unlock: 17,
    note: 'Comet dace rise at starfall. Something older than the ledger moves below.' },
];

// [name, water, rarity, kgMin, kgMax, cmPerKg, coinsPerKg, body, fin, stripe, len, depth, pattern]
const S = (a) => ({ name: a[0], water: a[1], rarity: a[2], kg: [a[3], a[4]], cmKg: a[5], coinKg: a[6],
  body: a[7], fin: a[8], stripe: a[9], len: a[10], deep: a[11], pattern: a[12] });
export const SPECIES = [
  S(['Marsh Sprat',        0, 0, 0.1, 0.5, 42, 14, '#a8c8b8', '#e8a87c', '#5d8a72', 0.8, 0.32, 'stripe']),
  S(['Copper Minnow',      0, 0, 0.1, 0.6, 40, 16, '#d89a5a', '#8a5a2e', '#f7d9a8', 0.8, 0.34, 'band']),
  S(['Flats Mullet',       0, 1, 0.6, 2.4, 26, 22, '#8fb8a8', '#4c7a66', '#d8ead8', 1.1, 0.38, 'scale']),
  S(['Saltmarsh Bass',     0, 2, 1.2, 5.5, 20, 34, '#6a9a8a', '#2e5a4c', '#e8f0d8', 1.25, 0.42, 'stripe']),
  S(['Dawn Flounder',      0, 1, 0.4, 1.8, 30, 20, '#b89a6a', '#7a5f38', '#e0c898', 1.0, 0.55, 'spot']),
  S(['Channel Chub',       1, 0, 0.5, 2.2, 27, 18, '#9ab8a0', '#5a7a5e', '#e8e0b8', 1.05, 0.4, 'scale']),
  S(['Copper Trout',       1, 2, 0.8, 4.2, 23, 40, '#c47a4a', '#7a3f22', '#f7c98b', 1.2, 0.4, 'spot']),
  S(['Ebb Barbel',         1, 1, 1.0, 5.0, 19, 26, '#a88a5e', '#6b4f2e', '#d8c090', 1.3, 0.36, 'band']),
  S(['Riptide Salmon',     1, 3, 2.5, 9.5, 15, 58, '#d88a7a', '#8a463c', '#f7e0c8', 1.45, 0.42, 'spot']),
  S(['Verdigris Grayling', 1, 2, 0.4, 1.6, 34, 44, '#5ea88f', '#2e6b57', '#b8e8d0', 1.0, 0.46, 'band']),
  S(['Reed Perch',         2, 0, 0.3, 1.9, 30, 20, '#7ab86a', '#3f6b34', '#2e4c28', 1.0, 0.5, 'band']),
  S(['Heron Tench',        2, 1, 0.8, 3.6, 22, 28, '#5a7a4c', '#33482c', '#a8c888', 1.15, 0.48, 'scale']),
  S(['Golden Rudd',        2, 1, 0.2, 1.1, 36, 30, '#e0b84f', '#a87a28', '#fbe8a8', 0.95, 0.5, 'scale']),
  S(['Mirror Carp',        2, 2, 1.5, 8.0, 16, 36, '#b8935a', '#7a5a30', '#ecd9a8', 1.3, 0.55, 'scale']),
  S(['Reedbed Pikelet',    2, 1, 0.7, 3.0, 24, 30, '#6b9455', '#3c5a2e', '#d8e8b0', 1.5, 0.3, 'spot']),
  S(['Orchard Pike',       3, 2, 2.0, 11.0, 13, 46, '#5e8a52', '#2f4c2a', '#e6efb8', 1.7, 0.32, 'spot']),
  S(['Black Bream',        3, 1, 0.6, 2.8, 25, 32, '#4c5e66', '#26333a', '#9ab8c0', 1.05, 0.58, 'band']),
  S(['Cider Eel',          3, 2, 0.5, 2.6, 38, 48, '#7a6a42', '#463a20', '#c8b078', 1.9, 0.2, 'stripe']),
  S(['Sunken Wels',        3, 3, 4.0, 18.0, 10, 62,  '#54626b', '#2c363d', '#a8bcc4', 1.8, 0.4, 'spot']),
  S(['Branch Zander',      3, 2, 1.2, 6.0, 18, 50, '#8a9a7a', '#4c5a42', '#e2e8c8', 1.45, 0.36, 'band']),
  S(['Moonpool Sturgeon',  4, 3, 5.0, 26.0, 8, 80,  '#6e7f8a', '#39454e', '#d5e2e8', 1.9, 0.38, 'scale']),
  S(['Pale Burbot',        4, 2, 1.0, 5.5, 20, 54, '#9a8a72', '#5c4f3a', '#e0d2b0', 1.6, 0.3, 'spot']),
  S(['Aurora Char',        4, 3, 1.5, 7.0, 17, 88, '#3f8a8f', '#1f4c55', '#ffb0c8', 1.3, 0.42, 'spot']),
  S(['Glass Eel King',     4, 4, 3.0, 12.0, 12, 160, '#cfe8e2', '#7ab8ac', '#ffc857', 2.1, 0.22, 'stripe']),
  // v3 expansion: one new face in each old water, six in each new water (48 total, 6 per water)
  S(['Ember Goby',         0, 1, 0.2, 0.9, 36, 26, '#c96a4a', '#7a3a28', '#ffc857', 0.85, 0.4, 'spot']),
  S(['Sluice Dace',        1, 1, 0.3, 1.4, 32, 28, '#a8c8d8', '#4c7a8a', '#f2e3b8', 1.0, 0.36, 'stripe']),
  S(['Velvet Ruffe',       2, 1, 0.2, 1.0, 34, 32, '#7a5a8a', '#46305c', '#c99af0', 0.9, 0.48, 'band']),
  S(['Hollow Perch',       3, 2, 0.9, 4.4, 21, 52, '#8a6a3a', '#4c3a1e', '#2c2110', 1.15, 0.5, 'band']),
  S(['Silver Ling',        4, 2, 1.4, 6.5, 18, 66, '#c8d4dc', '#6e7f8a', '#5ec8e8', 1.7, 0.28, 'stripe']),
  S(['Starless Eel',       4, 3, 1.0, 5.0, 26, 96, '#2c2c4a', '#14142a', '#8a7ad8', 2.0, 0.2, 'stripe']),
  S(['Lantern Goby',       5, 0, 0.1, 0.7, 38, 30, '#e0a84c', '#8a5a28', '#fff3cf', 0.85, 0.38, 'spot']),
  S(['Quay Mullet',        5, 1, 0.7, 3.0, 24, 38, '#9a8ab8', '#54486e', '#e8d8f8', 1.15, 0.4, 'scale']),
  S(['Ember Bass',         5, 2, 1.4, 6.0, 19, 58, '#b85a3a', '#6e3220', '#ffc857', 1.3, 0.44, 'stripe']),
  S(['Velvet Skate',       5, 2, 1.8, 7.5, 15, 64, '#5a4a7a', '#322848', '#c99af0', 1.2, 0.62, 'spot']),
  S(['Copper Conger',      5, 3, 2.5, 10.0, 14, 92, '#a86a3a', '#5e3a1e', '#f0b070', 1.95, 0.24, 'band']),
  S(['Gloaming Pike',      5, 3, 3.0, 13.0, 12, 110, '#6a5a8a', '#3a2f58', '#ffb35c', 1.75, 0.34, 'spot']),
  S(['Hull Minnow',        6, 0, 0.1, 0.6, 40, 34, '#8a9a92', '#46544e', '#d8e2da', 0.8, 0.34, 'stripe']),
  S(['Rust Dace',          6, 1, 0.4, 1.8, 30, 42, '#b87a4a', '#6e4426', '#f7d9a8', 1.05, 0.38, 'scale']),
  S(['Anchor Perch',       6, 1, 0.6, 3.2, 23, 48, '#5e7a6e', '#2e463c', '#1c2c26', 1.1, 0.52, 'band']),
  S(['Bilge Bream',        6, 2, 1.0, 5.0, 20, 62, '#4a5a6e', '#26323e', '#9ab8d8', 1.15, 0.58, 'band']),
  S(['Wreck Zander',       6, 2, 1.6, 7.5, 17, 74, '#7a8a6a', '#42503a', '#e2e8c8', 1.5, 0.38, 'band']),
  S(['Ghost Wels',         6, 3, 5.0, 21.0, 9, 118, '#d8dce2', '#8a94a2', '#5ec8e8', 1.85, 0.42, 'spot']),
  S(['Star Minnow',        7, 0, 0.1, 0.8, 38, 44, '#c8c8f0', '#6a6ab8', '#ffc857', 0.85, 0.36, 'spot']),
  S(['Comet Dace',         7, 1, 0.4, 2.0, 29, 56, '#8ab8e8', '#3a5a8a', '#fff3cf', 1.1, 0.38, 'stripe']),
  S(['Meteor Trout',       7, 2, 1.0, 5.0, 21, 82, '#d87a5a', '#7a3f2c', '#ffe0a8', 1.25, 0.42, 'spot']),
  S(['Aurora Salmon',      7, 3, 3.0, 11.0, 14, 120, '#5ec8b8', '#256b5e', '#ffb0c8', 1.5, 0.44, 'spot']),
  S(['Void Sturgeon',      7, 3, 6.0, 28.0, 8, 140, '#3a3a5e', '#1c1c34', '#8a7ad8', 1.95, 0.4, 'scale']),
  S(['Starfall Leviathan', 7, 4, 8.0, 34.0, 7, 260, '#4a3a7a', '#241a4d', '#ffc857', 2.2, 0.46, 'stripe']),
];

// 20 contracts: catch count / weight / species targets that unlock waters and pay coins.
// `short` is the map-strip label; `need` is a species index for kind:'species'.
export const CONTRACTS = [
  { name: 'First Light',        water: 0, goal: 'Land 3 fish',              short: '3 fish',          need: 3,  kind: 'count',   pay: 60 },
  { name: 'Flats Basket',       water: 0, goal: 'Creel 4.0 kg total',       short: '4.0 kg',          need: 4,  kind: 'weight',  pay: 90 },
  { name: 'Bass at Dawn',       water: 0, goal: 'Land a Saltmarsh Bass',    short: 'Saltmarsh Bass',  need: 3,  kind: 'species', pay: 140 },
  { name: 'Into the Channel',   water: 1, goal: 'Land 5 fish',              short: '5 fish',          need: 5,  kind: 'count',   pay: 150 },
  { name: 'Copper Standard',    water: 1, goal: 'Creel 9.0 kg total',       short: '9.0 kg',          need: 9,  kind: 'weight',  pay: 200 },
  { name: 'Trout Ledger',       water: 1, goal: 'Land a Copper Trout',      short: 'Copper Trout',    need: 6,  kind: 'species', pay: 260 },
  { name: 'Reedbed Patience',   water: 2, goal: 'Land 6 fish',              short: '6 fish',          need: 6,  kind: 'count',   pay: 240 },
  { name: 'Mirror, Mirror',     water: 2, goal: 'Land a Mirror Carp',       short: 'Mirror Carp',     need: 13, kind: 'species', pay: 380 },
  { name: 'Golden Hour',        water: 2, goal: 'Creel 14.0 kg total',      short: '14.0 kg',         need: 14, kind: 'weight',  pay: 340 },
  { name: 'Timber Ambush',      water: 3, goal: 'Land an Orchard Pike',     short: 'Orchard Pike',    need: 15, kind: 'species', pay: 520 },
  { name: 'Orchard Haul',       water: 3, goal: 'Creel 22.0 kg total',      short: '22.0 kg',         need: 22, kind: 'weight',  pay: 480 },
  { name: 'The Deep Ledger',    water: 4, goal: 'Land 8 fish',              short: '8 fish',          need: 8,  kind: 'count',   pay: 650 },
  { name: 'Sturgeon Oath',      water: 4, goal: 'Land a Moonpool Sturgeon', short: 'Moonpool Sturgeon', need: 20, kind: 'species', pay: 900 },
  { name: 'The Glass King',     water: 4, goal: 'Land the Glass Eel King',  short: 'Glass Eel King',  need: 23, kind: 'species', pay: 2000 },
  { name: 'Lantern Watch',      water: 5, goal: 'Land 8 fish',              short: '8 fish',          need: 8,  kind: 'count',   pay: 750 },
  { name: 'Gloaming Pike',      water: 5, goal: 'Land a Gloaming Pike',     short: 'Gloaming Pike',   need: 35, kind: 'species', pay: 1100 },
  { name: 'Wreck Haul',         water: 6, goal: 'Creel 30.0 kg total',      short: '30.0 kg',         need: 30, kind: 'weight',  pay: 950 },
  { name: 'The Hull Ghost',     water: 6, goal: 'Land a Ghost Wels',        short: 'Ghost Wels',      need: 41, kind: 'species', pay: 1400 },
  { name: 'Starfall Ledger',    water: 7, goal: 'Land 10 fish',             short: '10 fish',         need: 10, kind: 'count',   pay: 1200 },
  { name: 'The Leviathan',      water: 7, goal: 'Land the Starfall Leviathan', short: 'Starfall Leviathan', need: 47, kind: 'species', pay: 3000 },
];

export const RODS = [
  { name: 'Hazel Switch',   cast: 18, power: 1.0, flex: 0.8,  price: 0,    note: 'A cut hazel wand. Honest, short.' },
  { name: 'Copperline 9ft', cast: 26, power: 1.25, flex: 1.0, price: 180,  note: 'Copper-whipped guides, sweet action.' },
  { name: 'Reedmaster 11ft', cast: 34, power: 1.55, flex: 1.2, price: 420,  note: 'Built for reed edges and long drifts.' },
  { name: 'Orchard Pike Rod', cast: 42, power: 1.95, flex: 1.45, price: 850, note: 'Backbone to turn a pike from timber.' },
  { name: 'Moonpool Leviathan', cast: 52, power: 2.5, flex: 1.8, price: 1600, note: 'Forged for sturgeon. Bends like a bow.' },
  { name: 'Gloaming Lantern Rod', cast: 58, power: 2.9, flex: 2.0, price: 2400, note: 'Lantern-lit guides for dusk water.' },
];
export const BAITS = [
  { name: 'Marsh Worm',    depth: 0.6, attract: 1.0,  price: 0,   note: 'Everything eats a worm. Slowly.' },
  { name: 'Copper Spoon',  depth: 1.8, attract: 1.2,  price: 90,  note: 'Flashes on the ebb. Trout approve.' },
  { name: 'Reed Popper',   depth: 0.2, attract: 1.15, price: 160, note: 'Surface fuss for perch and rudd.' },
  { name: 'Deep Jig 40g',  depth: 5.5, attract: 1.35, price: 320, note: 'Holds bottom in the channel rip.' },
  { name: 'Moon Moth Fly', depth: 1.2, attract: 1.6,  price: 600, note: 'Pale wings. The deep fish rise for it.' },
  { name: 'Lantern Glow Shad', depth: 3.2, attract: 1.85, price: 900, note: 'Glows like a quay lantern. Dusk predators cannot leave it.' },
];
export const UPGRADES = [
  { key: 'reel',  name: 'Reel',  levels: ['Wooden spool', 'Brass arbor', 'Sealed drag', 'Tournament drag'],
    effect: ['retrieve 1.0×', 'retrieve 1.2×', 'retrieve 1.45×', 'retrieve 1.75×'], prices: [0, 150, 380, 800] },
  { key: 'line',  name: 'Line',  levels: ['Flax 6 lb', 'Braided 12 lb', 'Copper-core 20 lb', 'Moon-silk 32 lb'],
    effect: ['breaks 38 N', 'breaks 55 N', 'breaks 78 N', 'breaks 110 N'], prices: [0, 140, 360, 760] },
  { key: 'sonar', name: 'Sonar', levels: ['Eyes only', 'Hand sounder', 'Chirp unit', 'Ledger scope'],
    effect: ['marks hidden', 'depth only', 'marks + temp', 'marks, temp, current'], prices: [0, 200, 480, 950] },
  { key: 'boat',  name: 'Boat',  levels: ['Bank only', 'Flat punt', 'Copper skiff', 'Tide runner'],
    effect: ['spots: bank', '+2 spots', '+4 spots', 'all spots + range'], prices: [0, 260, 620, 1200] },
];
// The scale badge, computed from the real catalogues so it can never lie.
export const GEAR_COUNT = RODS.length + BAITS.length + UPGRADES.length;
export const SCALE_LABEL = SPECIES.length + ' SPECIES · ' + WATERS.length + ' WATERS · '
  + CONTRACTS.length + ' CONTRACTS · ' + GEAR_COUNT + ' GEAR';
export const LINE_BREAK_N = [38, 55, 78, 110];
export const REEL_SPEED = [1.0, 1.2, 1.45, 1.75];
export const WEATHERS = [
  { name: 'Clear gloaming', icon: 'sun', bite: 1.0, wind: 0.4 },
  { name: 'Sea mist', icon: 'mist', bite: 1.25, wind: 0.1 },
  { name: 'Copper breeze', icon: 'wind', bite: 0.9, wind: 1.8 },
  { name: 'Soft rain', icon: 'rain', bite: 1.35, wind: 0.7 },
];
export const LOADOUT_NAMES = ['Dawn Drift', 'Channel Rip', 'Deep Ledger'];

// The Harbour Festival: a five-day season layered over the campaign. Every
// landed fish scores festival points (weight + rarity, bonus for a new
// species); five rival anglers fish the same waters on their own pace, and
// the derby table is simply everyone ranked by points. `base` is a rival's
// points on the morning of festival day 3; `pace` is what they add per day.
export const FESTIVAL = {
  name: 'HARBOUR FESTIVAL', season: 'First-Light Season', days: 5,
  ptsPerKg: 10, ptsPerRarity: 15, newSpeciesBonus: 25, winnerPrize: 1500,
};
export const RIVALS = [
  { name: 'Mara Vane',  home: 3, base: 1312, pace: 196, best: 'Mirror Carp 7.90 kg' },
  { name: 'Tomas Reed', home: 1, base: 1196, pace: 172, best: 'Riptide Salmon 6.40 kg' },
  { name: 'Ines Kova',  home: 2, base: 1084, pace: 158, best: 'Mirror Carp 5.85 kg' },
  { name: 'Bram Holt',  home: 0, base: 972,  pace: 141, best: 'Saltmarsh Bass 4.60 kg' },
  { name: 'Sella Marr', home: 4, base: 845,  pace: 126, best: 'Pale Burbot 4.15 kg' },
];
