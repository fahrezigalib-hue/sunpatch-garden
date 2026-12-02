// Sunpatch — shots: the ?shot=start|play|end scenes.
// Each stages the real game state (no fake pixels), paints twice, and sets
// window.__shotReady so the screenshot runner knows the frame is settled.

import { CROP_ORDER, DAY_SECONDS, TOTAL_DAYS, mulberry32 } from './config.js';
import { bedPlantAt } from './beds.js';
import { render } from './render.js';

/** Read ?shot= and ?seed= from the page URL. */
export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return {
    shot: params.get('shot') || '',
    seed: Number(params.get('seed') || '1') || 1,
  };
}

/** Put the state into the named scene. Returns true when a shot was staged. */
export function stageShot(state, shot, seed) {
  const rng = mulberry32(seed * 7919 + 13);
  if (shot === 'start') {
    state.screen = 'title';
    state.day = 1;
    state.dayTime = 0;
    state.coins = 40;
    state.selected = { kind: 'seed', crop: 'sunflower' };
    return true;
  }
  if (shot === 'play') {
    // Day 2, mid-day: beds at mixed stages, coins in the purse, the
    // watering can in hand over a thirsty bed.
    state.screen = 'play';
    state.day = 2;
    state.dayTime = DAY_SECONDS * 0.45;
    state.coins = 87;
    state.earnedTotal = 64;
    state.earnedToday = 31;
    state.harvests.total = 7;
    state.harvests.today = 3;
    state.harvests.perCrop = { sproutbean: 3, carrot: 2, tomato: 2 };
    const plan = [
      ['sproutbean', 0.95], ['carrot', 0.55], ['tomato', 0.3], ['sunflower', 0.75],
      ['carrot', 1.0], ['pumpkin', 0.15], ['tomato', 0.92], ['sproutbean', 0.4],
      ['sunflower', 0.5], ['pumpkin', 0.62], ['carrot', 0.8], ['tomato', 0.22],
    ];
    state.beds.forEach((bed, i) => {
      const [crop, progress] = plan[i];
      bed.crop = crop;
      bed.progress = progress;
      bed.moisture = 0.35 + rng() * 0.6;
      bed.pest = false;
    });
    state.beds[5].pest = true;
    state.selected = { kind: 'can' };
    const thirsty = bedPlantAt(state.beds[1]);
    state.mouse = { x: thirsty.x, y: thirsty.y - 30, inside: true };
    state.weather.raining = false;
    return true;
  }
  if (shot === 'end') {
    // The season is over: final panel with a real final tally.
    state.screen = 'over';
    state.day = TOTAL_DAYS;
    state.dayTime = DAY_SECONDS;
    state.coins = 214;
    state.earnedTotal = 318;
    state.earnedToday = 52;
    state.harvests.total = 23;
    state.harvests.today = 5;
    state.harvests.perCrop = { sproutbean: 7, carrot: 6, tomato: 5, pumpkin: 2, sunflower: 3 };
    state.bestDay = { day: 3, earned: 78 };
    const plan = [
      ['sunflower', 1.0], ['pumpkin', 0.95], ['tomato', 1.0], ['carrot', 0.6],
      ['sproutbean', 1.0], ['tomato', 0.7], ['sunflower', 0.9], ['pumpkin', 0.4],
      ['carrot', 1.0], ['sproutbean', 0.5], ['tomato', 0.95], ['sunflower', 0.65],
    ];
    state.beds.forEach((bed, i) => {
      const [crop, progress] = plan[i];
      bed.crop = crop;
      bed.progress = progress;
      bed.moisture = 0.5;
      bed.pest = false;
    });
    state.selected = null;
    state.mouse = { x: 480, y: 379, inside: true };
    return true;
  }
  return false;
}

/**
 * Stage a shot and paint it twice, then flag readiness. The double paint
 * settles any one-frame state (hover, pulse) before the screenshot lands.
 */
export function paintShot(ctx, state, shot, seed) {
  if (!stageShot(state, shot, seed)) return false;
  render(ctx, state);
  render(ctx, state);
  window.__shotReady = true;
  return true;
}

export { CROP_ORDER };
