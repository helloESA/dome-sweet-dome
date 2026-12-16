// Dome Sweet Dome — world data: biomes, prop slots, mutation types, levels.
// Plates are generated painterly scenes used identically for panel A and B;
// every difference is a generated prop sprite mutated by code at a slot.

export const BIOMES = [
  { id: 'orchard',  name: 'Coral Orchard',   plate: 'assets/plates/orchard.webp',  accent: '#ff6b57', season: 'Season I · First Thaw', lore: "The first tree planted on the Moon still fruits for whoever waters it." },
  { id: 'mushroom', name: 'Mushroom Hollow', plate: 'assets/plates/mushroom.webp', accent: '#7fe3b1', season: 'Season I · First Thaw', lore: "Spores rode here in a boot tread and never asked permission." },
  { id: 'cactus',   name: 'Cactus Conservatory', plate: 'assets/plates/cactus.webp', accent: '#ffb84d', season: 'Season II · Long Noon', lore: "These cacti store moonlight the way Earth cacti store rain." },
  { id: 'orchid',   name: 'Orchid Observatory',  plate: 'assets/plates/orchid.webp', accent: '#ff8fab', season: 'Season II · Long Noon', lore: "Every orchid here is named after a star the gardener misses." },
  { id: 'pumpkin',  name: 'Pumpkin Patch Dome',  plate: 'assets/plates/pumpkin.webp', accent: '#ff9e4d', season: 'Season III · Harvest Eclipse', lore: "One pumpkin per crew member, carved only when the eclipse allows." },
  { id: 'berry',    name: 'Berry Bramble',   plate: 'assets/plates/berry.webp',    accent: '#b388ff', season: 'Season III · Harvest Eclipse', lore: "The bramble remembers every hand that ever picked from it." },
  { id: 'frost',    name: 'Frostlight Fernery', plate: 'assets/plates/frost.webp', accent: '#8fe3ff', season: 'Season IV · Hard Frostfire', lore: "The ferns only unfurl when nobody is watching the thermometer.", hard: true },
  { id: 'ember',    name: 'Ember Pepper Vault', plate: 'assets/plates/ember.webp', accent: '#ff7a4d', season: 'Season IV · Hard Frostfire', lore: "One pepper from this vault seasons a whole winter of soup.", hard: true },
];

export const TIERS = [
  { id: 'sprout',  name: 'Sprout',  diffs: 6,  seconds: 140, flip: false, zoom: 1 },
  { id: 'bloom',   name: 'Bloom',   diffs: 10, seconds: 130, flip: true,  zoom: 1 },
  { id: 'eclipse', name: 'Eclipse', diffs: 14, seconds: 120, flip: true,  zoom: 1.1 },
];

export const HARD_TIERS = [
  { id: 'frostbite', name: 'Frostbite', diffs: 16, seconds: 110, flip: false, zoom: 1.05 },
  { id: 'wildfire',  name: 'Wildfire',  diffs: 18, seconds: 100, flip: true,  zoom: 1.1 },
  { id: 'eclipse-x', name: 'Eclipse X', diffs: 20, seconds: 90,  flip: true,  zoom: 1.18 },
];

// 24 domes = 8 biomes x 3 tiers across 4 seasons.
// Seasons I-III: 6 x (6+10+14) = 180. Season IV hard: 2 x (16+18+20) = 108.
// Total 288 curated differences.
export const LEVELS = BIOMES.flatMap((biome, bi) =>
  (biome.hard ? HARD_TIERS : TIERS).map((tier, ti) => ({
    index: bi * 3 + ti, biome, tier,
    title: `${biome.name} · ${tier.name}`,
    seed: 1000 + bi * 37 + ti * 101,
  })));

// Prop sprite groups; a swap mutation exchanges two sprites of one group.
export const PROP_GROUPS = {
  fruit: ['fruit-coral', 'fruit-gold'],
  pot:   ['flower-pink', 'flower-yellow', 'orchid-pot', 'sunflower', 'cactus-pot', 'berry-pot'],
  ground:['mushroom-red', 'mushroom-teal', 'pumpkin', 'gourd', 'beehive'],
  tool:  ['can-coral', 'can-mint', 'telescope', 'rover-wheel', 'solar-panel'],
  flag:  ['flag-coral', 'flag-mint'],
  crate: ['crate-star', 'crate-moon'],
  hang:  ['lantern-warm', 'lantern-mint'],
  sign:  ['signpost', 'cat-plush'],
  shelf: ['honey-jar', 'berry-pot', 'orchid-pot'],
};
export const ALL_PROPS = [...new Set(Object.values(PROP_GROUPS).flat())];

// Slots are normalized panel coordinates (x, y = bottom-center anchor, w = width).
// Plates are composed with clear anchor zones at these places: soil beds along
// the foreground, a shelf upper-right, hooks under the grow-light arc.
export const SLOTS = [
  { id: 'fruit',  group: 'fruit',  x: 0.44, y: 0.44, w: 0.17 },
  { id: 'potL',   group: 'pot',    x: 0.25, y: 0.93, w: 0.14 },
  { id: 'groundC',group: 'ground', x: 0.49, y: 0.97, w: 0.16 },
  { id: 'toolR',  group: 'tool',   x: 0.73, y: 0.94, w: 0.14 },
  { id: 'flag',   group: 'flag',   x: 0.845, y: 0.84, w: 0.11 },
  { id: 'crate',  group: 'crate',  x: 0.925, y: 0.96, w: 0.14 },
  { id: 'hangL',  group: 'hang',   x: 0.635, y: 0.47, w: 0.09 },
  { id: 'potR',   group: 'pot',    x: 0.63, y: 0.94, w: 0.13 },
  { id: 'groundL',group: 'ground', x: 0.11, y: 0.97, w: 0.14 },
  { id: 'sign',   group: 'sign',   x: 0.36, y: 0.95, w: 0.12 },
  { id: 'shelf',  group: 'shelf',  x: 0.915, y: 0.54, w: 0.085 },
  { id: 'hangR',  group: 'hang',   x: 0.70, y: 0.45, w: 0.085 },
  { id: 'hangTopL', group: 'hang', x: 0.20, y: 0.34, w: 0.08 },
  { id: 'fruitTop', group: 'fruit', x: 0.57, y: 0.31, w: 0.13 },
  { id: 'toolL',  group: 'tool',   x: 0.185, y: 0.96, w: 0.12 },
  { id: 'groundR', group: 'ground', x: 0.84, y: 0.97, w: 0.13 },
  { id: 'hangTopR', group: 'hang', x: 0.80, y: 0.32, w: 0.08 },
  { id: 'potC',    group: 'pot',    x: 0.55, y: 0.95, w: 0.11 },
  { id: 'groundMidL', group: 'ground', x: 0.30, y: 0.99, w: 0.12 },
  { id: 'groundMidR', group: 'ground', x: 0.72, y: 0.99, w: 0.12 },
  { id: 'shelfL',  group: 'shelf',  x: 0.08, y: 0.52, w: 0.08 },
  { id: 'fruitL',  group: 'fruit',  x: 0.33, y: 0.38, w: 0.12 },
];

// The 8 mutation types a difference can take.
export const MUTATIONS = ['swap', 'missing', 'extra', 'recolor', 'moved', 'mirrored', 'resized', 'lit'];
export const MUTATION_LABEL = {
  swap: 'Swapped', missing: 'Missing', extra: 'Extra', recolor: 'Recolored',
  moved: 'Moved', mirrored: 'Mirrored', resized: 'Resized', lit: 'Lit up',
};

// Human names for every prop, so each find is logged by name, not just type.
export const PROP_NAME = {
  'fruit-coral': 'Coral fruit', 'fruit-gold': 'Golden fruit',
  'flower-pink': 'Pink bloom', 'flower-yellow': 'Yellow bloom',
  'mushroom-red': 'Red mushroom', 'mushroom-teal': 'Teal mushroom',
  'can-coral': 'Coral watering can', 'can-mint': 'Mint watering can',
  'flag-coral': 'Coral flag', 'flag-mint': 'Mint flag',
  'crate-star': 'Star crate', 'crate-moon': 'Moon crate',
  pumpkin: 'Pumpkin', gourd: 'Gourd',
  'lantern-warm': 'Warm lantern', 'lantern-mint': 'Mint lantern',
  signpost: 'Signpost', telescope: 'Telescope', beehive: 'Beehive',
  'honey-jar': 'Honey jar', 'berry-pot': 'Berry pot', 'cactus-pot': 'Cactus pot',
  'orchid-pot': 'Orchid pot', sunflower: 'Sunflower', 'cat-plush': 'Cat plush',
  'rover-wheel': 'Rover wheel', 'solar-panel': 'Solar panel',
};
export const FIND_VERB = {
  swap: 'swapped species', missing: 'vanished', extra: 'sprouted extra',
  recolor: 'changed colour', moved: 'shifted place', mirrored: 'flipped round',
  resized: 'grew oddly', lit: 'lit up',
};

// What each find means to the gardener; unlocked in the gallery when found.
export const PROP_LORE = {
  'fruit-coral': 'First fruit of the thaw; eaten only on landing anniversaries.',
  'fruit-gold': 'Said to taste like sunlight remembered through glass.',
  'flower-pink': 'Planted for the crew member who missed spring the most.',
  'flower-yellow': 'Opens only when Earth is visible through the dome.',
  'mushroom-red': 'A warning colour the Moon borrowed from storybooks.',
  'mushroom-teal': 'Glows faintly on the nights the gardener cannot sleep.',
  'can-coral': 'The original watering can, dented by a falling moon rock.',
  'can-mint': 'Reserved for seedlings too small to have names yet.',
  'flag-coral': 'Marks where the first seed was buried, not where anyone landed.',
  'flag-mint': 'Raised when a dome passes its first full season.',
  'crate-star': 'Supplies from Earth, packed by hands that waved goodbye.',
  'crate-moon': 'Harvest crates, stamped with the dome they came from.',
  pumpkin: 'One per crew member; carved only during an eclipse.',
  gourd: 'Hollowed into a rain gauge for weather that never comes.',
  'lantern-warm': 'Lit so the plants can pretend the sun stayed up late.',
  'lantern-mint': 'Its light keeps the frost ferns from dreaming of winter.',
  signpost: 'Points to domes that do not exist yet. Optimism, mostly.',
  telescope: 'For checking whether Earth still looks like home.',
  beehive: 'The bees arrived by accident and stayed by acclamation.',
  'honey-jar': 'Moon honey: darker, slower, and fiercely rationed.',
  'berry-pot': 'Cuttings from the bramble that remembers every hand.',
  'cactus-pot': 'Stores moonlight the way Earth cacti store rain.',
  'orchid-pot': 'Named after a star the gardener misses.',
  sunflower: 'Turns toward the grow-lights and believes it is dawn.',
  'cat-plush': 'The dome cat. Not real, but nobody corrects visitors.',
  'rover-wheel': 'A spare wheel, kept polished for luck.',
  'solar-panel': 'Drinks the long noon and shares it with the roots.',
};

// ---- seeded difference builder (shared by play + menu preview) ----
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const shuffled = (arr, rand) => arr.map((v) => [rand(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

// tier view: Bloom mirrors the dome (astronaut right), Eclipse mirrors + zooms
function viewSlot(slot, tier) {
  const z = tier.zoom || 1;
  let x = 0.5 + (slot.x - 0.5) * z;
  const y = 0.5 + (slot.y - 0.55) * z;
  if (tier.flip) x = 1 - x;
  return { ...slot, x, y, w: slot.w * z };
}

export function buildDiffs(level, seed) {
  const rand = rng(seed);
  const slots = shuffled(SLOTS.map((s) => viewSlot(s, level.tier)), rand);
  const types = shuffled(MUTATIONS, rand);
  const diffs = [], used = new Set();
  slots.slice(0, level.tier.diffs).forEach((slot, i) => {
    used.add(slot.id);
    const group = PROP_GROUPS[slot.group];
    const base = group[Math.floor(rand() * group.length)];
    const other = group.find((p) => p !== base) || base;
    let type = types[i % types.length];
    if (type === 'swap' && other === base) type = 'recolor';
    if (type === 'lit' && slot.group !== 'hang') type = 'recolor';
    const a = { slot, prop: base }, b = { slot, prop: base };
    if (type === 'swap') b.prop = other;
    else if (type === 'missing') b.prop = null;
    else if (type === 'extra') a.prop = null;
    else if (type === 'recolor') b.hue = 65 + Math.floor(rand() * 60);
    else if (type === 'moved') b.dx = (rand() > 0.5 ? 1 : -1) * 0.05;
    else if (type === 'mirrored') b.mirror = true;
    else if (type === 'resized') b.scale = rand() > 0.5 ? 1.38 : 0.68;
    else if (type === 'lit') b.lit = true;
    diffs.push({ slot, type, a, b, found: false });
  });
  // remaining slots hold identical props in both domes (or stay empty)
  const fillers = slots.filter((s) => !used.has(s.id) && rand() > 0.35).map((slot) => {
    const group = PROP_GROUPS[slot.group];
    return { slot, prop: group[Math.floor(rand() * group.length)] };
  });
  return { diffs, fillers };
}

