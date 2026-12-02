// Sunpatch — configuration: canvas, crops, timing, palette.
// One source of truth; every other module reads from here.

export const VIEW = { width: 960, height: 540 };

export const DAY_SECONDS = 90;
export const TOTAL_DAYS = 5;
export const START_COINS = 40;

// The garden grid: 4 columns x 3 rows of soil beds, the hero of the screen.
export const GRID = {
  cols: 4,
  rows: 3,
  x: 96,
  y: 148,
  bedW: 180,
  bedH: 82,
  gapX: 16,
  gapY: 14,
};

// Bottom seed/tool bar and top HUD geometry.
export const BAR = { y: 446, height: 82 };
export const HUD = { height: 64 };

// Five original crops. cost: coins to plant. grow: seconds of watered
// growth from seed to ripe. sell: coins a ripe harvest pays.
export const CROPS = {
  sproutbean: { name: 'Sproutbean', cost: 4, grow: 20, sell: 9, leaf: '#4f9e4d', accent: '#7cc46a' },
  carrot: { name: 'Carrot', cost: 6, grow: 28, sell: 14, leaf: '#3f8f3e', accent: '#e8823a' },
  tomato: { name: 'Tomato', cost: 8, grow: 38, sell: 20, leaf: '#3c7d33', accent: '#d94f3d' },
  pumpkin: { name: 'Pumpkin', cost: 12, grow: 50, sell: 30, leaf: '#4a8a3f', accent: '#e8862e' },
  sunflower: { name: 'Sunflower', cost: 10, grow: 42, sell: 26, leaf: '#4d8a3a', accent: '#ffc93c' },
};
export const CROP_ORDER = ['sproutbean', 'carrot', 'tomato', 'pumpkin', 'sunflower'];

// Growth stages: seed mound, sprout, leafy, flowering, ripe.
export const STAGE_EDGES = [0, 0.2, 0.45, 0.7, 0.9];
export const STAGE_NAMES = ['Seed', 'Sprout', 'Leafy', 'Flowering', 'Ripe'];
export const RIPE_AT = 0.9;

export const PALETTE = {
  sky: '#fff3d6',
  skyLow: '#ffe9b8',
  sun: '#ffd94d',
  cloud: '#fffdf6',
  hill: '#cfe3a0',
  hillFar: '#e2edc0',
  soil: '#b5653a',
  soilDark: '#96502c',
  soilLight: '#cf8256',
  bedEdge: '#8a4a26',
  leaf: '#4f9e4d',
  leafDark: '#357a35',
  cream: '#fff8e7',
  ink: '#4a3226',
  inkSoft: '#7a5c46',
  accent: '#ffc93c',
  panel: '#fff8e7',
  panelEdge: '#e0c69a',
  coin: '#ffbf2e',
  water: '#5aa9e6',
  pest: '#3a2a22',
};

// Tiny deterministic RNG (mulberry32) so staged shots are reproducible.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
