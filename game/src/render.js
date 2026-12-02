// Sunpatch — render: every pixel the game draws, on one 960x540 canvas.
// Warm cream sky, terracotta beds, leaf greens, sunflower-yellow accent.

import { BAR, CROPS, CROP_ORDER, GRID, PALETTE, TOTAL_DAYS, VIEW } from './config.js';
import { bedPlantAt, bedRect } from './beds.js';
import { drawCrop, isRipe, stageName } from './crops.js';

const FONT = "'Trebuchet MS', 'Segoe UI', Verdana, sans-serif";

/** Round-rect path helper. */
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 600} ${size}px ${FONT}`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

/** Sky, sun, drifting clouds, soft hills. */
function drawSky(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, 440);
  g.addColorStop(0, PALETTE.sky);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const sunX = 912;
  const sunY = 44;
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 201, 60, 0.55)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + state.time * 0.05;
    ctx.beginPath();
    ctx.moveTo(sunX + Math.cos(a) * 33, sunY + Math.sin(a) * 33);
    ctx.lineTo(sunX + Math.cos(a) * 43, sunY + Math.sin(a) * 43);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.cloud;
  for (const [cx, cy, s] of [[150, 52, 1], [330, 34, 0.7], [560, 58, 0.85]]) {
    const drift = ((state.time * 6 + cx * 3) % 1100) - 70;
    ctx.beginPath();
    ctx.ellipse(drift, cy, 34 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(drift + 24 * s, cy + 3, 24 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 150);
  ctx.quadraticCurveTo(240, 108, 480, 146);
  ctx.quadraticCurveTo(720, 178, 960, 138);
  ctx.lineTo(960, 440);
  ctx.lineTo(0, 440);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.hill;
  ctx.beginPath();
  ctx.moveTo(0, 170);
  ctx.quadraticCurveTo(300, 132, 620, 168);
  ctx.quadraticCurveTo(820, 190, 960, 162);
  ctx.lineTo(960, 440);
  ctx.lineTo(0, 440);
  ctx.closePath();
  ctx.fill();
}

function drawBed(ctx, state, bed) {
  const r = bedRect(bed);
  const wob = bed.wiggle > 0 ? Math.sin(bed.wiggle * 30) * 2 : 0;
  ctx.save();
  ctx.translate(wob, 0);
  ctx.fillStyle = PALETTE.bedEdge;
  rr(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.soil;
  rr(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.soilLight;
  for (let i = 0; i < 3; i += 1) {
    const fy = r.y + 16 + i * 24;
    ctx.beginPath();
    ctx.ellipse(r.x + r.w / 2, fy, r.w / 2 - 14, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Damp soil reads darker where the bed was watered.
  if (bed.moisture > 0.55) {
    ctx.fillStyle = 'rgba(90, 45, 20, 0.28)';
    rr(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 8);
    ctx.fill();
  }
  if (bed.crop !== null) {
    const at = bedPlantAt(bed);
    const stageScale = 0.85 + 0.15 * bed.progress;
    drawCrop(ctx, bed.crop, bed.progress, at.x, at.y, state.time, stageScale);
    if (isRipe(bed.progress)) {
      const pulse = 0.6 + 0.4 * Math.sin(state.time * 4);
      ctx.strokeStyle = `rgba(255, 201, 60, ${pulse})`;
      ctx.lineWidth = 3;
      rr(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 9);
      ctx.stroke();
      text(ctx, 'READY', r.x + r.w / 2, r.y + 12, 10, '#fff8e7', 800, 'center');
    } else {
      text(ctx, stageName(bed.progress), r.x + r.w / 2, r.y + 12, 10, 'rgba(255,248,231,0.85)', 700, 'center');
    }
    if (bed.pest) {
      ctx.fillStyle = PALETTE.pest;
      for (const [dx, dy] of [[-14, -30], [-6, -36], [2, -28], [10, -35]]) {
        ctx.beginPath();
        ctx.arc(at.x + dx, at.y + dy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      text(ctx, 'APHIDS! click to clear', r.x + r.w / 2, r.y + r.h - 8, 10, '#fff8e7', 800, 'center');
    }
  } else {
    text(ctx, 'empty bed', r.x + r.w / 2, r.y + r.h / 2, 12, 'rgba(255,248,231,0.55)', 600, 'center');
  }
  ctx.restore();
}

/** Coins purse, day progress, and the 5-day season calendar. */
function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(255, 248, 231, 0.88)';
  rr(ctx, 14, 12, 150, 40, 12);
  ctx.fill();
  drawCoin(ctx, 38, 32, 11);
  text(ctx, `${state.coins}`, 56, 33, 22, PALETTE.ink, 800, 'left');
  text(ctx, 'coins', 56 + ctx.measureText(`${state.coins}`).width + 8, 35, 12, PALETTE.inkSoft, 600, 'left');

  const barX = 330;
  const barW = 300;
  text(ctx, `Day ${state.day} of ${TOTAL_DAYS}`, barX + barW / 2, 24, 14, PALETTE.ink, 800, 'center');
  ctx.fillStyle = 'rgba(74, 50, 38, 0.18)';
  rr(ctx, barX, 36, barW, 10, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.accent;
  rr(ctx, barX, 36, barW * Math.min(1, state.dayTime / state.daySeconds), 10, 5);
  ctx.fill();

  // Season calendar: five suns, one per day, the current one lit.
  const calX = 700;
  text(ctx, 'Season', calX, 22, 12, PALETTE.inkSoft, 700, 'left');
  for (let d = 1; d <= TOTAL_DAYS; d += 1) {
    const cx = calX + 14 + (d - 1) * 34;
    const cy = 38;
    ctx.fillStyle = d < state.day ? PALETTE.leaf : d === state.day ? PALETTE.sun : 'rgba(74,50,38,0.18)';
    ctx.beginPath();
    ctx.arc(cx, cy, 11, 0, Math.PI * 2);
    ctx.fill();
    if (d === state.day) {
      ctx.strokeStyle = '#e8a91c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.stroke();
    }
    text(ctx, `${d}`, cx, cy + 0.5, 11, d === state.day ? PALETTE.ink : '#fff8e7', 800, 'center');
  }
  if (state.weather.raining) {
    text(ctx, 'Rain — every bed is watered', 480, 62, 13, '#3d7ea6', 700, 'center');
  }
}

function drawCoin(ctx, x, y, r) {
  ctx.fillStyle = PALETTE.coin;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8a91c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, r - 2.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#e8a91c';
  ctx.font = `800 ${r + 2}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('¢', x, y + 1);
}

/** Seed cards, watering can, and the harvest inventory along the bottom. */
function drawBar(ctx, state) {
  ctx.fillStyle = 'rgba(255, 248, 231, 0.92)';
  ctx.fillRect(0, BAR.y, VIEW.width, BAR.height);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, BAR.y, VIEW.width, 2);

  let x = 16;
  CROP_ORDER.forEach((cropId, i) => {
    const crop = CROPS[cropId];
    const w = 118;
    const selected = state.selected && state.selected.kind === 'seed' && state.selected.crop === cropId;
    const afford = state.coins >= crop.cost;
    ctx.fillStyle = selected ? '#ffe9a8' : '#ffffff';
    rr(ctx, x, BAR.y + 10, w, 62, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.accent : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, x, BAR.y + 10, w, 62, 10);
    ctx.stroke();
    drawCrop(ctx, cropId, 1, x + 24, BAR.y + 58, state.time, 0.62);
    ctx.globalAlpha = afford ? 1 : 0.45;
    text(ctx, crop.name, x + 44, BAR.y + 26, 13, PALETTE.ink, 800, 'left');
    text(ctx, `¢${crop.cost} · ${crop.grow}s`, x + 44, BAR.y + 44, 10, PALETTE.inkSoft, 600, 'left');
    text(ctx, `sells ¢${crop.sell} · [${i + 1}]`, x + 44, BAR.y + 60, 10, PALETTE.inkSoft, 700, 'left');
    ctx.globalAlpha = 1;
    x += w + 8;
  });

  // Watering can tool.
  const canX = x;
  const canSelected = state.selected && state.selected.kind === 'can';
  ctx.fillStyle = canSelected ? '#d6ecff' : '#ffffff';
  rr(ctx, canX, BAR.y + 10, 92, 62, 10);
  ctx.fill();
  ctx.strokeStyle = canSelected ? PALETTE.water : PALETTE.panelEdge;
  ctx.lineWidth = canSelected ? 3 : 1.5;
  rr(ctx, canX, BAR.y + 10, 92, 62, 10);
  ctx.stroke();
  drawCan(ctx, canX + 46, BAR.y + 34, 1);
  text(ctx, 'Water [W]', canX + 46, BAR.y + 60, 11, PALETTE.ink, 700, 'center');
  x = canX + 100;

  // Harvest inventory: what the season has paid for so far.
  text(ctx, 'Harvest', x + 8, BAR.y + 24, 12, PALETTE.inkSoft, 700, 'left');
  let ix = x + 8;
  for (const cropId of CROP_ORDER) {
    const n = state.harvests.perCrop[cropId] || 0;
    if (n === 0) continue;
    drawCrop(ctx, cropId, 1, ix + 10, BAR.y + 56, state.time, 0.5);
    text(ctx, `×${n}`, ix + 22, BAR.y + 56, 12, PALETTE.ink, 800, 'left');
    ix += 52;
  }
  if (state.harvests.total === 0) {
    text(ctx, 'nothing yet — plant a seed!', x + 8, BAR.y + 52, 12, PALETTE.inkSoft, 600, 'left');
  }
}

/** The watering can, drawn small for the bar and large at the cursor. */
export function drawCan(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#5aa9e6';
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.lineTo(10, -6);
  ctx.lineTo(12, 8);
  ctx.lineTo(-12, 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3d7ea6';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(10, -2);
  ctx.lineTo(24, -12);
  ctx.lineTo(26, -6);
  ctx.lineTo(12, 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-14, 0, 7, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
}

function drawRain(ctx, state) {
  ctx.strokeStyle = 'rgba(90, 169, 230, 0.5)';
  ctx.lineWidth = 2;
  for (const drop of state.weather.drops) {
    ctx.beginPath();
    ctx.moveTo(drop.x, drop.y);
    ctx.lineTo(drop.x - 4, drop.y + 14);
    ctx.stroke();
  }
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    if (p.kind === 'coin') drawCoin(ctx, p.x, p.y, 8);
    else {
      ctx.fillStyle = p.kind === 'water' ? 'rgba(90,169,230,0.8)' : 'rgba(124,196,106,0.9)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (const m of state.messages) {
    ctx.globalAlpha = Math.max(0, m.life);
    text(ctx, m.text, m.x, m.y, 15, PALETTE.ink, 800, 'center');
    ctx.globalAlpha = 1;
  }
}

/** Cursor tool: the watering can follows the mouse while it is selected. */
function drawCursor(ctx, state) {
  if (!state.mouse.inside || state.screen !== 'play') return;
  if (state.selected && state.selected.kind === 'can') {
    drawCan(ctx, state.mouse.x, state.mouse.y - 8, 1.15);
  } else if (state.selected && state.selected.kind === 'seed') {
    ctx.globalAlpha = 0.85;
    drawCrop(ctx, state.selected.crop, 0.55, state.mouse.x, state.mouse.y, state.time, 0.8);
    ctx.globalAlpha = 1;
  }
}

function drawPanel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(74, 50, 38, 0.35)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 16);
  ctx.stroke();
}

function drawTitle(ctx, state) {
  drawPanel(ctx, 230, 96, 500, 330);
  text(ctx, 'SUNPATCH', 480, 152, 52, PALETTE.ink, 900, 'center');
  text(ctx, 'a cozy little garden', 480, 192, 17, PALETTE.inkSoft, 600, 'center');
  ctx.fillStyle = PALETTE.accent;
  rr(ctx, 360, 214, 240, 44, 12);
  ctx.fill();
  text(ctx, 'Click to start planting', 480, 237, 18, PALETTE.ink, 800, 'center');
  text(ctx, 'Pick a seed below, click a bed to plant it,', 480, 292, 14, PALETTE.ink, 600, 'center');
  text(ctx, 'water with the can [W], harvest when ripe.', 480, 314, 14, PALETTE.ink, 600, 'center');
  text(ctx, 'Rain waters everything. Aphids stunt plants — click them away.', 480, 336, 14, PALETTE.ink, 600, 'center');
  text(ctx, 'Five days. Best garden wins the season.', 480, 368, 14, PALETTE.ink, 600, 'center');
  text(ctx, 'Keys 1–5 seeds · W watering can · click a ripe plant to harvest', 480, 402, 12, PALETTE.inkSoft, 600, 'center');
}

function drawDusk(ctx, state) {
  drawPanel(ctx, 280, 130, 400, 260);
  text(ctx, `Day ${state.day} done`, 480, 172, 30, PALETTE.ink, 900, 'center');
  text(ctx, `Harvested today: ${state.harvests.today}`, 480, 216, 16, PALETTE.ink, 600, 'center');
  text(ctx, `Coins earned today: ¢${state.earnedToday}`, 480, 244, 16, PALETTE.ink, 600, 'center');
  text(ctx, `Coins in purse: ¢${state.coins}`, 480, 272, 16, PALETTE.ink, 600, 'center');
  ctx.fillStyle = PALETTE.accent;
  rr(ctx, 380, 300, 200, 44, 12);
  ctx.fill();
  text(ctx, state.day >= TOTAL_DAYS ? 'See the season' : `Start Day ${state.day + 1}`, 480, 323, 17, PALETTE.ink, 800, 'center');
}

function drawOver(ctx, state) {
  drawPanel(ctx, 230, 96, 500, 330);
  text(ctx, 'Season over!', 480, 148, 40, PALETTE.ink, 900, 'center');
  text(ctx, 'The garden rests. Here is your season:', 480, 188, 16, PALETTE.inkSoft, 600, 'center');
  text(ctx, `Final coins: ¢${state.coins}`, 480, 232, 20, PALETTE.ink, 800, 'center');
  text(ctx, `Total harvests: ${state.harvests.total}`, 480, 264, 20, PALETTE.ink, 800, 'center');
  text(ctx, `Best day: Day ${state.bestDay.day} (¢${state.bestDay.earned})`, 480, 296, 20, PALETTE.ink, 800, 'center');
  text(ctx, `Coins earned all season: ¢${state.earnedTotal}`, 480, 328, 16, PALETTE.inkSoft, 600, 'center');
  ctx.fillStyle = PALETTE.accent;
  rr(ctx, 360, 356, 240, 44, 12);
  ctx.fill();
  text(ctx, 'Plant again', 480, 379, 18, PALETTE.ink, 800, 'center');
}

/** One full frame. */
export function render(ctx, state) {
  drawSky(ctx, state);
  for (const bed of state.beds) drawBed(ctx, state, bed);
  drawHud(ctx, state);
  drawBar(ctx, state);
  if (state.weather.raining) drawRain(ctx, state);
  drawParticles(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, state);
  else if (state.screen === 'dusk') drawDusk(ctx, state);
  else if (state.screen === 'over') drawOver(ctx, state);
  drawCursor(ctx, state);
}
