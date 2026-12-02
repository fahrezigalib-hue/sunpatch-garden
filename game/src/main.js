// Sunpatch — main: game state, the loop, and the wiring between modules.
// A cozy grid gardening game: plant, water, harvest across five days.

import { DAY_SECONDS, START_COINS, TOTAL_DAYS, VIEW, mulberry32 } from './config.js';
import { createBeds, updateBeds } from './beds.js';
import { createWeather, newDayWeather, updateWeather } from './weather.js';
import { render } from './render.js';
import { handleClick, handleKey } from './input.js';
import { paintShot, shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

/** Fresh run state. */
export function createState(seed) {
  return {
    screen: 'title',
    time: 0,
    day: 1,
    dayTime: 0,
    daySeconds: DAY_SECONDS,
    coins: START_COINS,
    earnedTotal: 0,
    earnedToday: 0,
    bestDay: { day: 1, earned: 0 },
    harvests: { total: 0, today: 0, perCrop: {} },
    beds: createBeds(),
    weather: createWeather(mulberry32(seed || 20261201)),
    selected: { kind: 'seed', crop: 'sproutbean' },
    particles: [],
    messages: [],
    mouse: { x: 0, y: 0, inside: false },
  };
}

let state = createState(20261201);

/** Keep the 960x540 canvas fitted inside the window, letterboxed. */
function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
  canvas.style.left = `${Math.floor((window.innerWidth - VIEW.width * scale) / 2)}px`;
  canvas.style.top = `${Math.floor((window.innerHeight - VIEW.height * scale) / 2)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function addMessage(text, x, y) {
  state.messages.push({ text, x, y, life: 1 });
}

function burst(x, y, kind, n) {
  for (let i = 0; i < n; i += 1) {
    state.particles.push({
      kind,
      x,
      y,
      vx: (Math.random() - 0.5) * 160,
      vy: -40 - Math.random() * 120,
      r: 2 + Math.random() * 3,
      life: 0.7 + Math.random() * 0.4,
    });
  }
}

function coinFlight(x, y) {
  for (let i = 0; i < 6; i += 1) {
    state.particles.push({
      kind: 'coin',
      x: x + (Math.random() - 0.5) * 30,
      y: y + (Math.random() - 0.5) * 10,
      vx: (38 - x) / 60 + (Math.random() - 0.5) * 40,
      vy: (32 - y) / 60 + (Math.random() - 0.5) * 40,
      r: 8,
      life: 0.9,
    });
  }
}

/** Turn a click/key outcome into feedback the player can see. */
function applyOutcome(outcome) {
  if (!outcome) return;
  if (outcome.type === 'start') {
    state.screen = 'play';
  } else if (outcome.type === 'next-day') {
    if (state.day >= TOTAL_DAYS) {
      state.screen = 'over';
    } else {
      state.day += 1;
      state.dayTime = 0;
      state.earnedToday = 0;
      state.harvests.today = 0;
      newDayWeather(state.weather);
      state.screen = 'play';
    }
  } else if (outcome.type === 'restart') {
    state = createState(20261201 + Date.now() % 1000);
    state.screen = 'play';
  } else if (outcome.type === 'planted') {
    burst(outcome.x, outcome.y, 'leaf', 8);
    addMessage('Planted!', outcome.x, outcome.y - 40);
  } else if (outcome.type === 'watered') {
    burst(outcome.x, outcome.y, 'water', 12);
  } else if (outcome.type === 'harvested') {
    coinFlight(outcome.x, outcome.y);
    addMessage(`+¢${outcome.value}`, outcome.x, outcome.y - 40);
  } else if (outcome.type === 'pest') {
    burst(outcome.x, outcome.y, 'leaf', 6);
    addMessage('Aphids cleared!', outcome.x, outcome.y - 40);
  } else if (outcome.type === 'poor') {
    addMessage('Not enough coins', outcome.x, outcome.y - 40);
  } else if (outcome.type === 'occupied') {
    addMessage('Already planted', outcome.x, outcome.y - 40);
  } else if (outcome.type === 'dry-bed') {
    addMessage('Nothing to water here', outcome.x, outcome.y - 40);
  }
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

canvas.addEventListener('click', (event) => {
  const p = canvasPoint(event);
  applyOutcome(handleClick(state, p.x, p.y));
});
canvas.addEventListener('mousemove', (event) => {
  const p = canvasPoint(event);
  state.mouse = { x: p.x, y: p.y, inside: true };
});
canvas.addEventListener('mouseleave', () => {
  state.mouse.inside = false;
});
window.addEventListener('keydown', (event) => {
  if (event.key === ' ' || event.key.startsWith('Arrow')) event.preventDefault();
  applyOutcome(handleKey(state, event.key));
});

/** One tick: clock, weather, growth, particles, day end. */
export function tick(dt) {
  state.time += dt;
  if (state.screen !== 'play') {
    updateParticles(dt);
    return;
  }
  state.dayTime += dt;
  updateWeather(state, dt);
  updateBeds(state, dt);
  updateParticles(dt);
  if (state.dayTime >= state.daySeconds) {
    state.dayTime = state.daySeconds;
    if (state.earnedToday > state.bestDay.earned) {
      state.bestDay = { day: state.day, earned: state.earnedToday };
    }
    state.screen = 'dusk';
  }
}

function updateParticles(dt) {
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 260 * dt;
    p.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const m of state.messages) {
    m.y -= 22 * dt;
    m.life -= dt * 0.8;
  }
  state.messages = state.messages.filter((m) => m.life > 0);
}

// Test hook for the scripted play check: state plus the same actions a
// player drives through clicks and keys.
window.__sunpatch = {
  state: () => state,
  click: (x, y) => applyOutcome(handleClick(state, x, y)),
  key: (k) => applyOutcome(handleKey(state, k)),
  tick: (dt) => tick(dt),
  start: () => {
    state.screen = 'play';
  },
};

// The ?shot= protocol: stage the scene, paint twice, flag readiness.
const { shot, seed } = shotFromUrl();
if (shot) {
  paintShot(ctx, state, shot, seed);
} else {
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    tick(dt);
    render(ctx, state);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
