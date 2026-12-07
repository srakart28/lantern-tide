// The painted harbour: every shape is drawn with canvas paths, from a fixed
// seeded layout, so the same seed always paints the same dusk. Nothing here
// loads a file; the scene is the code.

import { FIELD, PALETTE, PIER_Y, SEED } from './config.js';
import { createRandom } from './random.js';

// Fixed scenery, dealt once from the seed: clouds, stars, wave crests, distant boats.
const rng = createRandom(SEED);
const CLOUDS = [];
for (let i = 0; i < 7; i += 1) {
  CLOUDS.push({ x: 40 + rng() * 1180, y: 40 + rng() * 180, s: 0.7 + rng() * 1.1, a: 0.10 + rng() * 0.12 });
}
const STARS = [];
for (let i = 0; i < 40; i += 1) {
  STARS.push({ x: rng() * FIELD.width, y: rng() * 200, r: 0.6 + rng() * 1.3 });
}
const WAVES = [];
for (let i = 0; i < 26; i += 1) {
  WAVES.push({ x: rng() * FIELD.width, y: 415 + rng() * 210, len: 30 + rng() * 70, ph: rng() * 6.28 });
}
const BOATS = [
  { x: 300, y: 432, s: 1 },
  { x: 560, y: 448, s: 0.8 },
  { x: 830, y: 424, s: 1.15 },
];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawSky(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, 410);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, 412);
  // Stars, faint at dusk.
  ctx.fillStyle = 'rgba(255, 244, 214, 0.7)';
  for (const s of STARS) {
    ctx.globalAlpha = 0.35 + 0.3 * Math.sin(time * 0.6 + s.x);
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, 6.283);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Low sun over the sea.
  const sun = ctx.createRadialGradient(205, 292, 8, 205, 292, 120);
  sun.addColorStop(0, 'rgba(255, 217, 160, 0.95)');
  sun.addColorStop(0.4, 'rgba(255, 190, 120, 0.55)');
  sun.addColorStop(1, 'rgba(255, 190, 120, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(60, 150, 300, 280);
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(205, 292, 42, 0, 6.283);
  ctx.fill();
  // Clouds, drifting almost imperceptibly.
  for (const c of CLOUDS) {
    const cx = ((c.x + time * 2 * c.s) % 1360) - 40;
    ctx.fillStyle = `rgba(255, 205, 175, ${c.a})`;
    ctx.beginPath();
    ctx.ellipse(cx, c.y, 70 * c.s, 14 * c.s, 0, 0, 6.283);
    ctx.ellipse(cx + 34 * c.s, c.y + 6, 48 * c.s, 11 * c.s, 0, 0, 6.283);
    ctx.ellipse(cx - 38 * c.s, c.y + 7, 44 * c.s, 10 * c.s, 0, 0, 6.283);
    ctx.fill();
  }
}

export function drawSea(ctx, time, lit) {
  const g = ctx.createLinearGradient(0, 400, 0, 648);
  g.addColorStop(0, PALETTE.seaLight);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 400, FIELD.width, 248);
  // Sun glitter on the water.
  ctx.fillStyle = 'rgba(255, 200, 130, 0.35)';
  for (let i = 0; i < 8; i += 1) {
    const w = 60 + 60 * Math.sin(time * 0.5 + i * 1.7);
    ctx.fillRect(205 - w / 2, 420 + i * 26, w, 3);
  }
  // Wave crests.
  ctx.strokeStyle = 'rgba(214, 232, 240, 0.4)';
  ctx.lineWidth = 2;
  for (const w of WAVES) {
    const bob = Math.sin(time * 0.8 + w.ph) * 3;
    ctx.beginPath();
    ctx.moveTo(w.x, w.y + bob);
    ctx.quadraticCurveTo(w.x + w.len / 2, w.y + bob - 4, w.x + w.len, w.y + bob);
    ctx.stroke();
  }
  // The fishing boats, home only when the lamp burns.
  if (lit) {
    for (const b of BOATS) {
      const bob = Math.sin(time * 0.9 + b.x) * 2;
      ctx.fillStyle = '#241f2e';
      ctx.beginPath();
      ctx.moveTo(b.x - 34 * b.s, b.y + bob);
      ctx.lineTo(b.x + 34 * b.s, b.y + bob);
      ctx.lineTo(b.x + 22 * b.s, b.y + 12 * b.s + bob);
      ctx.lineTo(b.x - 22 * b.s, b.y + 12 * b.s + bob);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#241f2e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(b.x, b.y + bob);
      ctx.lineTo(b.x, b.y - 30 * b.s + bob);
      ctx.stroke();
      ctx.fillStyle = 'rgba(243, 230, 200, 0.9)';
      ctx.beginPath();
      ctx.moveTo(b.x, b.y - 28 * b.s + bob);
      ctx.lineTo(b.x + 20 * b.s, b.y - 6 * b.s + bob);
      ctx.lineTo(b.x, b.y - 6 * b.s + bob);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.lampGlass;
      ctx.beginPath();
      ctx.arc(b.x + 8 * b.s, b.y - 4 * b.s + bob, 3, 0, 6.283);
      ctx.fill();
    }
  }
}

function drawRocks(ctx) {
  ctx.fillStyle = PALETTE.rock;
  ctx.beginPath();
  ctx.moveTo(930, 648);
  ctx.lineTo(985, 500);
  ctx.lineTo(1030, 462);
  ctx.lineTo(1150, 462);
  ctx.lineTo(1215, 520);
  ctx.lineTo(1280, 560);
  ctx.lineTo(1280, 648);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.rockDark;
  ctx.beginPath();
  ctx.moveTo(985, 500);
  ctx.lineTo(1030, 462);
  ctx.lineTo(1080, 462);
  ctx.lineTo(1040, 560);
  ctx.lineTo(990, 560);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1150, 462);
  ctx.lineTo(1215, 520);
  ctx.lineTo(1180, 560);
  ctx.lineTo(1120, 520);
  ctx.closePath();
  ctx.fill();
  // Sand at the water's edge, left of the rocks.
  ctx.fillStyle = PALETTE.sand;
  ctx.beginPath();
  ctx.moveTo(0, 648);
  ctx.lineTo(0, 600);
  ctx.quadraticCurveTo(220, 592, 420, 612);
  ctx.quadraticCurveTo(700, 630, 940, 648);
  ctx.closePath();
  ctx.fill();
}

export function drawLighthouse(ctx, lit, time) {
  // Tower: cream and red bands, slightly tapered.
  const bands = [PALETTE.lighthouseCream, PALETTE.lighthouseRed, PALETTE.lighthouseCream, PALETTE.lighthouseRed, PALETTE.lighthouseCream];
  let y = 462;
  const bandH = (462 - 186) / bands.length;
  for (let i = 0; i < bands.length; i += 1) {
    const wTop = 96 - i * 2;
    const wBot = 98 - i * 2;
    ctx.fillStyle = bands[i];
    ctx.beginPath();
    ctx.moveTo(1062 - wTop / 2, y - bandH);
    ctx.lineTo(1062 + wTop / 2, y - bandH);
    ctx.lineTo(1062 + wBot / 2, y);
    ctx.lineTo(1062 - wBot / 2, y);
    ctx.closePath();
    ctx.fill();
    y -= bandH;
  }
  // Gallery railing.
  ctx.fillStyle = '#2e2833';
  ctx.fillRect(1006, 178, 112, 8);
  for (let x = 1012; x <= 1106; x += 12) ctx.fillRect(x, 168, 3, 12);
  // Lamp room: glass panes, dark until lit.
  ctx.fillStyle = '#241f2e';
  rr(ctx, 1020, 96, 84, 76, 6);
  ctx.fill();
  ctx.fillStyle = lit ? PALETTE.lampGlass : PALETTE.lampDark;
  rr(ctx, 1028, 104, 68, 60, 4);
  ctx.fill();
  ctx.strokeStyle = '#241f2e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1062, 104);
  ctx.lineTo(1062, 164);
  ctx.moveTo(1028, 134);
  ctx.lineTo(1096, 134);
  ctx.stroke();
  if (lit) {
    const glow = ctx.createRadialGradient(1062, 134, 6, 1062, 134, 130);
    glow.addColorStop(0, 'rgba(255, 233, 168, 0.75)');
    glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(920, 0, 290, 280);
  }
  // Roof.
  ctx.fillStyle = PALETTE.lighthouseRed;
  ctx.beginPath();
  ctx.moveTo(1012, 98);
  ctx.lineTo(1062, 66);
  ctx.lineTo(1112, 98);
  ctx.closePath();
  ctx.fill();
  // Door at the tower's foot.
  ctx.fillStyle = '#3a2c22';
  rr(ctx, 1036, 470, 52, 92, 6);
  ctx.fill();
  ctx.fillStyle = '#54402c';
  rr(ctx, 1040, 474, 44, 84, 4);
  ctx.fill();
  ctx.fillStyle = '#d8b25e';
  ctx.beginPath();
  ctx.arc(1076, 520, 4, 0, 6.283);
  ctx.fill();
  // The beam, sweeping low over the bay when the lamp burns.
  if (lit) {
    const ang = Math.PI + 0.26 + 0.14 * Math.sin(time * 0.35);
    const bx = 1062;
    const by = 134;
    const len = 980;
    const spread = 0.16;
    const grad = ctx.createLinearGradient(bx, by, bx + Math.cos(ang) * len, by + Math.sin(ang) * len);
    grad.addColorStop(0, 'rgba(255, 236, 170, 0.5)');
    grad.addColorStop(1, 'rgba(255, 236, 170, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(ang - spread) * len, by + Math.sin(ang - spread) * len);
    ctx.lineTo(bx + Math.cos(ang + spread) * len, by + Math.sin(ang + spread) * len);
    ctx.closePath();
    ctx.fill();
  }
}

function drawPier(ctx) {
  // Deck planks from the shore out to the lighthouse rocks.
  ctx.fillStyle = PALETTE.pierWoodDark;
  ctx.fillRect(56, 512, 720, 14);
  ctx.fillStyle = PALETTE.pierWood;
  for (let x = 56; x < 776; x += 46) {
    ctx.fillRect(x, 506, 42, 14);
    ctx.fillStyle = PALETTE.pierWoodDark;
    ctx.fillRect(x + 42, 506, 4, 14);
    ctx.fillStyle = PALETTE.pierWood;
  }
  // Posts down into the water.
  ctx.fillStyle = PALETTE.pierPost;
  for (const px of [90, 260, 430, 600, 740]) {
    ctx.fillRect(px, 520, 12, 128);
    ctx.beginPath();
    ctx.arc(px + 6, 520, 9, 0, 6.283);
    ctx.fill();
  }
  // Crates by the oil can, barrel by the flint.
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(102, 500, 44, 44);
  ctx.strokeStyle = '#5d432c';
  ctx.lineWidth = 3;
  ctx.strokeRect(102, 500, 44, 44);
  ctx.beginPath();
  ctx.moveTo(102, 500);
  ctx.lineTo(146, 544);
  ctx.moveTo(146, 500);
  ctx.lineTo(102, 544);
  ctx.stroke();
  ctx.fillStyle = '#6e5232';
  ctx.beginPath();
  ctx.ellipse(884, 512, 26, 10, 0, 0, 6.283);
  ctx.fill();
  ctx.fillRect(858, 512, 52, 46);
  ctx.beginPath();
  ctx.ellipse(884, 558, 26, 10, 0, 0, 6.283);
  ctx.fill();
  ctx.strokeStyle = '#4c3624';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(858, 528);
  ctx.lineTo(910, 528);
  ctx.stroke();
}

function drawTidePool(ctx, hasFish, time) {
  ctx.fillStyle = '#3d6a80';
  ctx.beginPath();
  ctx.ellipse(177, 611, 93, 29, 0, 0, 6.283);
  ctx.fill();
  ctx.fillStyle = '#5d93ad';
  ctx.beginPath();
  ctx.ellipse(177, 608, 78, 22, 0, 0, 6.283);
  ctx.fill();
  ctx.strokeStyle = 'rgba(230, 244, 248, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(177, 611, 86, 25, 0, 0.4, 2.2);
  ctx.stroke();
  if (hasFish) {
    const fx = 177 + Math.sin(time * 1.4) * 14;
    drawFish(ctx, fx, 610, 1, '#d8dde2');
  }
}

export function drawFish(ctx, x, y, s, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, 16 * s, 7 * s, 0, 0, 6.283);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 14 * s, y);
  ctx.lineTo(x - 24 * s, y - 8 * s);
  ctx.lineTo(x - 24 * s, y + 8 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#241f2e';
  ctx.beginPath();
  ctx.arc(x + 8 * s, y - 1 * s, 1.6 * s, 0, 6.283);
  ctx.fill();
}

function drawBoat(ctx) {
  ctx.fillStyle = '#5d3a28';
  ctx.beginPath();
  ctx.moveTo(576, 544);
  ctx.lineTo(700, 544);
  ctx.lineTo(684, 584);
  ctx.lineTo(592, 584);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a4e34';
  ctx.fillRect(584, 544, 108, 8);
  ctx.strokeStyle = '#3a2418';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(600, 544);
  ctx.lineTo(572, 512);
  ctx.moveTo(676, 544);
  ctx.lineTo(700, 514);
  ctx.stroke();
}

function drawRope(ctx) {
  ctx.strokeStyle = '#b89a6a';
  ctx.lineWidth = 6;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(721, 570, 26 - i * 6, 14 - i * 3, 0, 0, 6.283);
    ctx.stroke();
  }
}

function drawOilCan(ctx, x, y) {
  ctx.fillStyle = '#3f5a4a';
  rr(ctx, x, y + 10, 44, 34, 6);
  ctx.fill();
  ctx.fillStyle = '#2c4237';
  ctx.fillRect(x + 8, y, 28, 12);
  ctx.fillStyle = '#c8b06a';
  ctx.beginPath();
  ctx.moveTo(x + 44, y + 16);
  ctx.lineTo(x + 62, y + 4);
  ctx.lineTo(x + 62, y + 12);
  ctx.lineTo(x + 44, y + 26);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2c4237';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x + 22, y + 8, 12, Math.PI, 0);
  ctx.stroke();
}

function drawFlintBox(ctx, x, y) {
  ctx.fillStyle = '#7a5a3c';
  rr(ctx, x, y + 8, 48, 30, 4);
  ctx.fill();
  ctx.fillStyle = '#5d432c';
  rr(ctx, x - 2, y, 52, 12, 4);
  ctx.fill();
  ctx.fillStyle = '#8b93a3';
  ctx.beginPath();
  ctx.moveTo(x + 52, y - 2);
  ctx.lineTo(x + 66, y - 10);
  ctx.lineTo(x + 70, y + 2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 56, y + 6);
  ctx.lineTo(x + 68, y + 0);
  ctx.lineTo(x + 70, y + 10);
  ctx.closePath();
  ctx.fill();
}

function drawKey(ctx, x, y, s) {
  ctx.strokeStyle = '#d8b25e';
  ctx.fillStyle = '#e8c86a';
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.arc(x, y, 7 * s, 0, 6.283);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 6 * s, y + 4 * s);
  ctx.lineTo(x + 24 * s, y + 18 * s);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 18 * s, y + 13 * s);
  ctx.lineTo(x + 24 * s, y + 9 * s);
  ctx.moveTo(x + 22 * s, y + 16 * s);
  ctx.lineTo(x + 28 * s, y + 12 * s);
  ctx.stroke();
}

function drawGull(ctx, fed, keyTaken, gullKey, time) {
  // Post at the pier's end.
  ctx.fillStyle = PALETTE.pierPost;
  ctx.fillRect(758, 356, 14, 120);
  ctx.beginPath();
  ctx.arc(765, 356, 10, 0, 6.283);
  ctx.fill();
  const bob = Math.sin(time * 1.1) * 2;
  const gx = 765;
  const gy = 330 + bob;
  // Tail, body, wing, head.
  ctx.fillStyle = PALETTE.gullGrey;
  ctx.beginPath();
  ctx.moveTo(gx - 18, gy + 4);
  ctx.lineTo(gx - 34, gy - 6);
  ctx.lineTo(gx - 30, gy + 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.gullWhite;
  ctx.beginPath();
  ctx.ellipse(gx, gy, 26, 14, -0.1, 0, 6.283);
  ctx.fill();
  ctx.fillStyle = PALETTE.gullGrey;
  ctx.beginPath();
  ctx.ellipse(gx - 2, gy - 2, 18, 8, -0.35, 0, 6.283);
  ctx.fill();
  ctx.fillStyle = PALETTE.gullWhite;
  ctx.beginPath();
  ctx.arc(gx + 20, gy - 12, 9, 0, 6.283);
  ctx.fill();
  ctx.fillStyle = '#e8862e';
  ctx.beginPath();
  ctx.moveTo(gx + 28, gy - 13);
  ctx.lineTo(gx + 40, gy - 9);
  ctx.lineTo(gx + 28, gy - 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#241f2e';
  ctx.beginPath();
  ctx.arc(gx + 22, gy - 14, 1.8, 0, 6.283);
  ctx.fill();
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(gx - 6, gy + 12);
  ctx.lineTo(gx - 6, gy + 24);
  ctx.moveTo(gx + 4, gy + 12);
  ctx.lineTo(gx + 4, gy + 24);
  ctx.stroke();
  if (gullKey) {
    drawKey(ctx, gx + 34, gy + 6, 0.9);
  } else if (fed && !keyTaken) {
    // The dropped key glints at the post's foot until Mara picks it up.
    const glint = 0.6 + 0.4 * Math.sin(time * 3);
    ctx.fillStyle = `rgba(232, 200, 106, ${glint})`;
    ctx.beginPath();
    ctx.arc(742, 452, 12, 0, 6.283);
    ctx.fill();
    drawKey(ctx, 736, 446, 0.8);
  }
}

export function drawMara(ctx, x, y, dir, walking, time) {
  const bob = walking ? Math.abs(Math.sin(time * 10)) * 3 : Math.sin(time * 1.2) * 1;
  const cy = y - bob;
  ctx.save();
  ctx.translate(x, cy);
  ctx.scale(dir, 1);
  // Boots.
  ctx.fillStyle = '#2a1f16';
  ctx.beginPath();
  ctx.ellipse(-7, -2, 8, 4, 0, 0, 6.283);
  ctx.ellipse(8, -2, 8, 4, 0, 0, 6.283);
  ctx.fill();
  // Cloak.
  ctx.fillStyle = PALETTE.maraCloak;
  ctx.beginPath();
  ctx.moveTo(-13, -62);
  ctx.quadraticCurveTo(-18, -30, -21, -6);
  ctx.lineTo(21, -6);
  ctx.quadraticCurveTo(18, -30, 13, -62);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.maraCloakDark;
  ctx.beginPath();
  ctx.moveTo(-13, -62);
  ctx.lineTo(13, -62);
  ctx.lineTo(10, -48);
  ctx.lineTo(-10, -48);
  ctx.closePath();
  ctx.fill();
  // Belt and satchel.
  ctx.fillStyle = '#c8a86a';
  ctx.fillRect(-14, -34, 28, 4);
  ctx.fillStyle = '#6b4f2a';
  ctx.fillRect(10, -30, 12, 14);
  // Arm reaching forward.
  ctx.strokeStyle = PALETTE.maraSkin;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(8, -54);
  ctx.lineTo(20, -44);
  ctx.stroke();
  // Head, hair, bun.
  ctx.fillStyle = PALETTE.maraSkin;
  ctx.beginPath();
  ctx.arc(2, -72, 11, 0, 6.283);
  ctx.fill();
  ctx.fillStyle = PALETTE.maraHair;
  ctx.beginPath();
  ctx.arc(0, -75, 11, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-10, -80, 5, 0, 6.283);
  ctx.fill();
  ctx.restore();
}

export function drawTano(ctx, x, y, time) {
  const bob = Math.sin(time * 0.9) * 1;
  // Crate he sits on.
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(x - 26, y - 22, 52, 22);
  ctx.strokeStyle = '#5d432c';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 26, y - 22, 52, 22);
  // Legs, stretched out, mending the net.
  ctx.strokeStyle = '#4a3a2c';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 24);
  ctx.lineTo(x - 34, y - 4);
  ctx.moveTo(x + 14, y - 24);
  ctx.lineTo(x + 36, y - 4);
  ctx.stroke();
  // Body: striped shirt.
  ctx.fillStyle = PALETTE.tanoShirt;
  rr(ctx, x - 24, y - 66 + bob, 48, 46, 10);
  ctx.fill();
  ctx.fillStyle = '#a8873f';
  ctx.fillRect(x - 24, y - 52 + bob, 48, 5);
  ctx.fillRect(x - 24, y - 38 + bob, 48, 5);
  // Net across his lap.
  ctx.strokeStyle = 'rgba(220, 220, 210, 0.75)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x - 22 + i * 12, y - 30 + bob);
    ctx.lineTo(x - 10 + i * 12, y - 12);
    ctx.stroke();
  }
  // Head, beard, wide hat.
  ctx.fillStyle = PALETTE.maraSkin;
  ctx.beginPath();
  ctx.arc(x, y - 76 + bob, 12, 0, 6.283);
  ctx.fill();
  ctx.fillStyle = PALETTE.tanoBeard;
  ctx.beginPath();
  ctx.moveTo(x - 11, y - 70 + bob);
  ctx.quadraticCurveTo(x, y - 52 + bob, x + 11, y - 70 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.tanoHat;
  ctx.beginPath();
  ctx.ellipse(x, y - 84 + bob, 24, 6, 0, 0, 6.283);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y - 86 + bob, 11, Math.PI, 0);
  ctx.fill();
}

/** One item's icon, drawn inside an inventory slot centred at (cx, cy). */
export function drawItemIcon(ctx, item, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  switch (item) {
    case 'oil': drawOilCan(ctx, -30, -18); break;
    case 'flint': drawFlintBox(ctx, -28, -14); break;
    case 'fish': drawFish(ctx, 0, 0, 1.4, '#d8dde2'); break;
    case 'key': drawKey(ctx, -12, -8, 1.2); break;
    default: break;
  }
  ctx.restore();
}

/** The whole harbour, in paint order: sky, sea, rocks, lighthouse, pier, props, people. */
export function drawScene(ctx, state) {
  const lit = state.flags.lampLit;
  drawSky(ctx, state.time);
  drawSea(ctx, state.time, lit);
  drawRocks(ctx);
  drawLighthouse(ctx, lit, state.time);
  drawPier(ctx);
  drawTidePool(ctx, !state.flags.fish, state.time);
  drawBoat(ctx);
  drawRope(ctx);
  if (!state.flags.oil) drawOilCan(ctx, 128, 458);
  if (!state.flags.flint) drawFlintBox(ctx, 858, 484);
  drawGull(ctx, state.flags.gullFed, state.flags.key, state.gullKey, state.time);
  drawTano(ctx, 437, PIER_Y, state.time);
  drawMara(ctx, state.mara.x, state.mara.y, state.mara.dir, state.mara.walking, state.time);
}
