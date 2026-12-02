// Sunpatch — input: mouse clicks and keys, mapped to garden actions.
// Hit regions mirror render.js exactly (same constants, same arithmetic).

import { BAR, CROP_ORDER, CROPS } from './config.js';
import { bedAt, clearPest, harvestBed, plantBed, waterBed } from './beds.js';
import { isRipe } from './crops.js';

const SEED_X0 = 16;
const SEED_W = 118;
const SEED_GAP = 8;
const CAN_X = SEED_X0 + CROP_ORDER.length * (SEED_W + SEED_GAP);
const CAN_W = 92;

function seedCardAt(x, y) {
  if (y < BAR.y + 10 || y > BAR.y + 72) return null;
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    const cx = SEED_X0 + i * (SEED_W + SEED_GAP);
    if (x >= cx && x <= cx + SEED_W) return CROP_ORDER[i];
  }
  return null;
}

function canAt(x, y) {
  return x >= CAN_X && x <= CAN_X + CAN_W && y >= BAR.y + 10 && y <= BAR.y + 72;
}

function inRect(x, y, rx, ry, rw, rh) {
  return x >= rx && x <= rx + rw && y >= ry && y <= ry + rh;
}

/**
 * Handle a click at canvas coordinates. Returns an outcome the caller
 * turns into particles and floating text, or null when nothing happened.
 */
export function handleClick(state, x, y) {
  if (state.screen === 'title') {
    if (inRect(x, y, 360, 214, 240, 44)) return { type: 'start' };
    return null;
  }
  if (state.screen === 'dusk') {
    if (inRect(x, y, 380, 300, 200, 44)) return { type: 'next-day' };
    return null;
  }
  if (state.screen === 'over') {
    if (inRect(x, y, 360, 356, 240, 44)) return { type: 'restart' };
    return null;
  }
  if (state.screen !== 'play') return null;

  const seed = seedCardAt(x, y);
  if (seed) {
    state.selected = { kind: 'seed', crop: seed };
    return { type: 'select-seed', crop: seed };
  }
  if (canAt(x, y)) {
    state.selected = { kind: 'can' };
    return { type: 'select-can' };
  }

  const bed = bedAt(state.beds, x, y);
  if (!bed) return null;

  if (bed.pest) {
    clearPest(bed);
    return { type: 'pest', x, y };
  }
  if (bed.crop !== null && isRipe(bed.progress)) {
    const earned = harvestBed(state, bed);
    return { type: 'harvested', x, y, value: earned };
  }
  if (state.selected && state.selected.kind === 'can') {
    if (waterBed(bed)) return { type: 'watered', x, y };
    return { type: 'dry-bed', x, y };
  }
  if (state.selected && state.selected.kind === 'seed') {
    const result = plantBed(state, bed, state.selected.crop);
    if (result === 'ok') return { type: 'planted', x, y, crop: state.selected.crop };
    if (result === 'poor') return { type: 'poor', x, y, crop: state.selected.crop };
    return { type: 'occupied', x, y };
  }
  return null;
}

/** Keys 1–5 pick seeds, W picks the watering can, Esc clears the hand. */
export function handleKey(state, key) {
  if (state.screen !== 'play') return null;
  if (key >= '1' && key <= '5') {
    const crop = CROP_ORDER[Number(key) - 1];
    state.selected = { kind: 'seed', crop };
    return { type: 'select-seed', crop };
  }
  if (key === 'w' || key === 'W') {
    state.selected = { kind: 'can' };
    return { type: 'select-can' };
  }
  if (key === 'Escape') {
    state.selected = null;
    return { type: 'deselect' };
  }
  return null;
}

export { CROPS };
