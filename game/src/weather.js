// Sunpatch — weather: rain that waters every bed, and aphid pests.
// Both are scheduled per day from the day's seeded RNG so a staged shot
// can replay the same garden.

import { DAY_SECONDS } from './config.js';

export function createWeather(rng) {
  return {
    rng,
    rainAt: 18 + rng() * 45,
    rainFor: 7 + rng() * 4,
    raining: false,
    rainLeft: 0,
    pestAt: 12 + rng() * 18,
    pestsLeft: 2 + Math.floor(rng() * 2),
    drops: [],
  };
}

/** Start a fresh day's schedule, keeping the same RNG stream. */
export function newDayWeather(weather) {
  const rng = weather.rng;
  weather.rainAt = 18 + rng() * 45;
  weather.rainFor = 7 + rng() * 4;
  weather.raining = false;
  weather.rainLeft = 0;
  weather.pestAt = 12 + rng() * 18;
  weather.pestsLeft = 2 + Math.floor(rng() * 2);
  weather.drops = [];
}

/**
 * Advance weather. Rain soaks every bed to full moisture; aphids land on a
 * random growing plant and stunt it until clicked away.
 */
export function updateWeather(state, dt) {
  const weather = state.weather;
  const dayTime = state.dayTime;
  if (!weather.raining && dayTime >= weather.rainAt && weather.rainFor > 0) {
    weather.raining = true;
    weather.rainLeft = weather.rainFor;
    weather.rainFor = 0;
  }
  if (weather.raining) {
    weather.rainLeft -= dt;
    for (const bed of state.beds) {
      if (bed.crop !== null) bed.moisture = 1;
    }
    for (let i = 0; i < 3; i += 1) {
      weather.drops.push({
        x: Math.random() * 960,
        y: -10,
        speed: 420 + Math.random() * 160,
      });
    }
    if (weather.rainLeft <= 0) weather.raining = false;
  }
  for (const drop of weather.drops) drop.y += drop.speed * dt;
  weather.drops = weather.drops.filter((d) => d.y < 560);

  if (weather.pestsLeft > 0 && dayTime >= weather.pestAt) {
    weather.pestsLeft -= 1;
    weather.pestAt = dayTime + 18 + weather.rng() * 22;
    const growing = state.beds.filter((b) => b.crop !== null && !b.pest && b.progress < 0.9);
    if (growing.length > 0) {
      const pick = growing[Math.floor(weather.rng() * growing.length)];
      pick.pest = true;
    }
  }
}
