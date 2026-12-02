// Sunpatch — beds: the 4x3 grid, planting, watering, harvest, pests.
// A bed holds at most one plant; moisture and pests decide whether it grows.

import { CROPS, GRID, RIPE_AT } from './config.js';
import { isRipe } from './crops.js';

/** Fresh beds: 12 empty plots in row-major order. */
export function createBeds() {
  const beds = [];
  for (let row = 0; row < GRID.rows; row += 1) {
    for (let col = 0; col < GRID.cols; col += 1) {
      beds.push({
        row,
        col,
        crop: null,
        progress: 0,
        moisture: 0.6,
        pest: false,
        wiggle: 0,
      });
    }
  }
  return beds;
}

/** Pixel rect of a bed, in canvas coordinates. */
export function bedRect(bed) {
  return {
    x: GRID.x + bed.col * (GRID.bedW + GRID.gapX),
    y: GRID.y + bed.row * (GRID.bedH + GRID.gapY),
    w: GRID.bedW,
    h: GRID.bedH,
  };
}

/** Centre of the soil line where the plant stands. */
export function bedPlantAt(bed) {
  const r = bedRect(bed);
  return { x: r.x + r.w / 2, y: r.y + r.h - 14 };
}

/** Bed under a canvas point, or null. */
export function bedAt(beds, x, y) {
  for (const bed of beds) {
    const r = bedRect(bed);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return bed;
  }
  return null;
}

/** Plant a seed. Returns 'ok', 'occupied', or 'poor'. */
export function plantBed(state, bed, cropId) {
  if (bed.crop !== null) return 'occupied';
  const crop = CROPS[cropId];
  if (state.coins < crop.cost) return 'poor';
  state.coins -= crop.cost;
  bed.crop = cropId;
  bed.progress = 0;
  bed.moisture = Math.max(bed.moisture, 0.5);
  bed.pest = false;
  return 'ok';
}

/** Water a planted bed. Returns true when it did something. */
export function waterBed(bed) {
  if (bed.crop === null) return false;
  bed.moisture = 1;
  return true;
}

/** Harvest a ripe plant. Returns the coins earned, or 0. */
export function harvestBed(state, bed) {
  if (bed.crop === null || !isRipe(bed.progress)) return 0;
  const crop = CROPS[bed.crop];
  state.coins += crop.sell;
  state.earnedTotal += crop.sell;
  state.earnedToday += crop.sell;
  state.harvests.total += 1;
  state.harvests.today += 1;
  state.harvests.perCrop[bed.crop] = (state.harvests.perCrop[bed.crop] || 0) + 1;
  const sold = crop.sell;
  bed.crop = null;
  bed.progress = 0;
  bed.pest = false;
  bed.moisture = 0.4;
  return sold;
}

/** Click an aphid away. Returns true when a pest was removed. */
export function clearPest(bed) {
  if (!bed.pest) return false;
  bed.pest = false;
  return true;
}

/**
 * Advance growth. A plant grows only while its soil is damp and no aphid
 * sits on it; moisture dries out over about 30 seconds.
 */
export function updateBeds(state, dt) {
  for (const bed of state.beds) {
    if (bed.wiggle > 0) bed.wiggle = Math.max(0, bed.wiggle - dt);
    if (bed.crop === null) continue;
    bed.moisture = Math.max(0, bed.moisture - dt / 30);
    if (bed.pest) continue;
    if (bed.moisture <= 0) continue;
    const crop = CROPS[bed.crop];
    bed.progress = Math.min(1, bed.progress + dt / crop.grow);
  }
}

/** Count beds holding a plant at each stage, for the play-shot staging. */
export function plantedCount(beds) {
  return beds.filter((b) => b.crop !== null).length;
}

export { RIPE_AT };
