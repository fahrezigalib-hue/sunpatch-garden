// Sunpatch — crops: stage math and per-crop, per-stage canvas drawing.
// Every crop is recognisable at every stage; nothing here loads an asset.

import { CROPS, RIPE_AT, STAGE_EDGES, STAGE_NAMES } from './config.js';

/** Stage index (0..4) for a growth progress of 0..1. */
export function stageFor(progress) {
  let stage = 0;
  for (let i = 0; i < STAGE_EDGES.length; i += 1) {
    if (progress >= STAGE_EDGES[i]) stage = i;
  }
  return stage;
}

export function stageName(progress) {
  return STAGE_NAMES[stageFor(progress)];
}

export function isRipe(progress) {
  return progress >= RIPE_AT;
}

/** Small leaf, drawn at (x, y), pointing up-left or up-right. */
function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.32, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A soft mound of soil where a seed was just planted. */
function seedMound(ctx, x, y) {
  ctx.fillStyle = '#7c4526';
  ctx.beginPath();
  ctx.ellipse(x, y, 13, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a86a42';
  ctx.beginPath();
  ctx.ellipse(x - 3, y - 2, 6, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** A two-leaf sprout, the same silhouette for every crop at stage 1. */
function sprout(ctx, x, y, crop) {
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x, y - 9, x, y - 13);
  ctx.stroke();
  leaf(ctx, x, y - 12, 11, -0.7, crop.leaf);
  leaf(ctx, x, y - 12, 11, 0.7, crop.accent === '#ffc93c' ? crop.leaf : crop.leaf);
}

/**
 * Draw one plant. (x, y) is the soil line under the plant; `sway` is a
 * slow time value for a gentle lean. `scale` grows the plant with its stage.
 */
export function drawCrop(ctx, cropId, progress, x, y, sway, scale) {
  const crop = CROPS[cropId];
  const stage = stageFor(progress);
  const s = scale ?? 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(sway + x * 0.01) * 0.03);
  ctx.scale(s, s);
  if (stage === 0) {
    seedMound(ctx, 0, 0);
  } else if (stage === 1) {
    sprout(ctx, 0, 0, crop);
  } else if (cropId === 'sproutbean') {
    drawSproutbean(ctx, stage);
  } else if (cropId === 'carrot') {
    drawCarrot(ctx, stage);
  } else if (cropId === 'tomato') {
    drawTomato(ctx, stage);
  } else if (cropId === 'pumpkin') {
    drawPumpkin(ctx, stage);
  } else {
    drawSunflower(ctx, stage);
  }
  ctx.restore();
}

function drawSproutbean(ctx, stage) {
  // A curling vine; ripe pods hang in pairs.
  ctx.strokeStyle = '#4f9e4d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-8, -14, -4, -26);
  ctx.quadraticCurveTo(0, -34, 6, -38);
  ctx.stroke();
  leaf(ctx, -4, -18, 13, -0.9, '#5fae57');
  leaf(ctx, -2, -28, 12, 0.8, '#6cbb63');
  if (stage >= 3) {
    ctx.fillStyle = '#fdf6ff';
    for (const [fx, fy] of [[-9, -30], [3, -36]]) {
      ctx.beginPath();
      ctx.arc(fx, fy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (stage >= 4) {
    ctx.fillStyle = '#7cc46a';
    for (const [px, py, rot] of [[-10, -20, 0.5], [6, -24, -0.4]]) {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(0, 0, 3, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

function drawCarrot(ctx, stage) {
  // Feathery tops; at ripe the orange shoulder shows above the soil.
  ctx.strokeStyle = '#3f8f3e';
  ctx.lineWidth = 2;
  for (const [dx, lean] of [[-6, -0.5], [0, 0], [6, 0.5]]) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(dx * 0.5, -12, dx + lean * 8, stage >= 3 ? -30 : -20);
    ctx.stroke();
  }
  leaf(ctx, -5, -16, 12, -0.8, '#57a854');
  leaf(ctx, 5, -16, 12, 0.8, '#4f9e4d');
  if (stage >= 3) {
    leaf(ctx, 0, -24, 13, -0.2, '#6cbb63');
    leaf(ctx, -8, -22, 10, -1.1, '#57a854');
  }
  if (stage >= 4) {
    ctx.fillStyle = '#e8823a';
    ctx.beginPath();
    ctx.moveTo(-7, -2);
    ctx.quadraticCurveTo(0, -12, 7, -2);
    ctx.quadraticCurveTo(0, 4, -7, -2);
    ctx.fill();
    ctx.fillStyle = '#c96a28';
    ctx.fillRect(-2, -4, 4, 2);
  }
}

function drawTomato(ctx, stage) {
  // A round leafy bush; yellow flowers, then red fruit.
  ctx.fillStyle = '#3c7d33';
  ctx.beginPath();
  ctx.arc(-8, -12, 9, 0, Math.PI * 2);
  ctx.arc(6, -14, 10, 0, Math.PI * 2);
  ctx.arc(0, -20, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4c9440';
  ctx.beginPath();
  ctx.arc(-4, -16, 7, 0, Math.PI * 2);
  ctx.arc(8, -10, 6, 0, Math.PI * 2);
  ctx.fill();
  if (stage >= 3) {
    ctx.fillStyle = '#ffe066';
    for (const [fx, fy] of [[-10, -22], [8, -24], [0, -10]]) {
      ctx.beginPath();
      ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (stage >= 4) {
    ctx.fillStyle = '#d94f3d';
    for (const [fx, fy, r] of [[-9, -10, 6], [7, -12, 6.5], [0, -20, 5.5]]) {
      ctx.beginPath();
      ctx.arc(fx, fy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f08370';
      ctx.beginPath();
      ctx.arc(fx - 2, fy - 2, r * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d94f3d';
    }
  }
}

function drawPumpkin(ctx, stage) {
  // Big lobed leaves, then one great orange pumpkin on the soil.
  ctx.fillStyle = '#4a8a3f';
  ctx.beginPath();
  ctx.ellipse(-12, -8, 12, 6, -0.4, 0, Math.PI * 2);
  ctx.ellipse(12, -8, 12, 6, 0.4, 0, Math.PI * 2);
  ctx.ellipse(0, -14, 11, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  if (stage >= 3) {
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(10, -16, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage >= 4) {
    ctx.fillStyle = '#e8862e';
    ctx.beginPath();
    ctx.ellipse(0, -8, 17, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c96a1e';
    ctx.lineWidth = 1.5;
    for (const off of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(off, -19);
      ctx.quadraticCurveTo(off * 1.2, -8, off, 3);
      ctx.stroke();
    }
    ctx.strokeStyle = '#4a8a3f';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -19);
    ctx.quadraticCurveTo(2, -25, 6, -26);
    ctx.stroke();
  }
}

function drawSunflower(ctx, stage) {
  // A tall stalk; the head opens into yellow petals round a brown heart.
  const h = stage >= 4 ? 52 : stage >= 3 ? 44 : 32;
  ctx.strokeStyle = '#4d8a3a';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(3, -h / 2, 0, -h);
  ctx.stroke();
  leaf(ctx, -1, -h * 0.45, 13, -0.9, '#5da24e');
  leaf(ctx, 1, -h * 0.7, 12, 0.9, '#4d8a3a');
  if (stage >= 3) {
    ctx.fillStyle = stage >= 4 ? '#ffc93c' : '#9dbb6a';
    const r = stage >= 4 ? 13 : 7;
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2;
      ctx.save();
      ctx.translate(Math.cos(a) * r * 0.75, -h + Math.sin(a) * r * 0.75);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(r * 0.45, 0, r * 0.5, r * 0.26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.arc(0, -h, r * 0.62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a2e';
    for (const [dx, dy] of [[-3, -3], [3, -2], [0, 3]]) {
      ctx.beginPath();
      ctx.arc(dx, -h + dy, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
