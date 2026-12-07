// The frame: the painted scene, then the game's own furniture — hotspot
// markers and labels, the dialogue box, the inventory strip, the title and
// end screens, and the verb label that follows the cursor.

import { DIALOGUE, FIELD, FONT, INVENTORY, ITEMS, PALETTE } from './config.js';
import { drawItemIcon, drawScene } from './art.js';
import { HOTSPOTS } from './config.js';
import { LINES } from './dialogue.js';
import { isLive, labelFor } from './puzzles.js';
import { playSeconds } from './state.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawMarkers(ctx, state) {
  if (!state.labelsOn) return;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const h of HOTSPOTS) {
    if (!isLive(state, h)) continue;
    const cx = h.x + h.w / 2;
    const cy = h.y - 14;
    const pulse = 0.7 + 0.3 * Math.sin(state.time * 3 + h.x);
    // Pulsing dot above the hotspot.
    ctx.fillStyle = PALETTE.marker;
    ctx.globalAlpha = pulse;
    ctx.beginPath();
    ctx.arc(cx, cy - 14, 5, 0, 6.283);
    ctx.fill();
    ctx.globalAlpha = 0.35 * pulse;
    ctx.beginPath();
    ctx.arc(cx, cy - 14, 9, 0, 6.283);
    ctx.fill();
    ctx.globalAlpha = 1;
    // Label pill: verb + name.
    const label = labelFor(state, h);
    ctx.font = `600 15px ${FONT}`;
    const w = ctx.measureText(label).width + 18;
    ctx.fillStyle = PALETTE.labelBg;
    rr(ctx, cx - w / 2, cy - 13, w, 24, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = PALETTE.labelText;
    ctx.fillText(label, cx, cy);
  }
}

function drawDialogue(ctx, state) {
  if (!state.dialogue) return;
  const d = DIALOGUE;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, d.x, d.y, d.width, d.height, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Speaker tab.
  ctx.fillStyle = PALETTE.panelEdge;
  rr(ctx, d.x + 16, d.y - 16, 150, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#241f2e';
  ctx.font = `700 16px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.dialogue.speaker, d.x + 30, d.y - 1);
  // Wrapped text.
  ctx.fillStyle = PALETTE.text;
  ctx.font = `20px ${FONT}`;
  const words = state.dialogue.text.split(' ');
  const maxW = d.width - 56;
  let line = '';
  let ly = d.y + 40;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxW && line !== '') {
      ctx.fillText(line, d.x + 28, ly);
      line = word;
      ly += 28;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, d.x + 28, ly);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `14px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText('click to continue', d.x + d.width - 20, d.y + d.height - 18);
  ctx.textAlign = 'left';
}

function drawInventory(ctx, state) {
  const inv = INVENTORY;
  ctx.fillStyle = 'rgba(12, 10, 22, 0.94)';
  ctx.fillRect(0, 644, FIELD.width, 76);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 644, FIELD.width, 2);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `700 14px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', inv.x, inv.y + inv.height / 2);
  let x = inv.x + 118;
  const ids = Object.keys(ITEMS);
  for (const id of ids) {
    const held = state.inventory.includes(id);
    const selected = state.selected === id;
    ctx.fillStyle = held ? PALETTE.slotBg : 'rgba(255,255,255,0.03)';
    rr(ctx, x, inv.y, inv.slot, inv.height, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.slotSelected : PALETTE.slotEdge;
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    if (held) {
      drawItemIcon(ctx, id, x + inv.slot / 2, inv.y + inv.height / 2 - 4);
      ctx.fillStyle = selected ? PALETTE.slotSelected : PALETTE.text;
      ctx.font = `600 12px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[id].short, x + inv.slot / 2, inv.y + inv.height - 10);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.font = `600 11px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('—', x + inv.slot / 2, inv.y + inv.height / 2);
    }
    x += inv.slot + inv.gap;
  }
  // Steps and the goal, at the strip's right end.
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `15px ${FONT}`;
  ctx.textAlign = 'right';
  const goal = state.flags.lampLit ? 'The lamp burns!' : 'Light the lighthouse lamp';
  ctx.fillText(`${goal}   ·   ${state.steps} steps`, FIELD.width - 24, inv.y + inv.height / 2);
  ctx.textAlign = 'left';
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(10, 8, 20, 0.45)';
  ctx.fillRect(0, 0, FIELD.width, 644);
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, 340, 150, 600, 300, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.labelText;
  ctx.font = `700 58px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('LANTERN TIDE', 640, 240);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `20px ${FONT}`;
  ctx.fillText('A point-and-click tale of one lamp, one gull,', 640, 292);
  ctx.fillText('and the boats coming home on the evening tide.', 640, 320);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `17px ${FONT}`;
  ctx.fillText('Click a hotspot to walk there. Click an item, then a', 640, 366);
  ctx.fillText('hotspot, to use it. H toggles labels · Esc closes dialogue.', 640, 390);
  ctx.fillStyle = PALETTE.labelText;
  ctx.font = `700 22px ${FONT}`;
  const blink = 0.65 + 0.35 * Math.sin(state.time * 3);
  ctx.globalAlpha = blink;
  ctx.fillText('— click to begin —', 640, 428);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawEnd(ctx, state) {
  ctx.fillStyle = 'rgba(10, 8, 20, 0.35)';
  ctx.fillRect(0, 0, FIELD.width, 644);
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, 290, 150, 700, 250, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.labelText;
  ctx.font = `700 46px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(LINES.endTitle, 640, 224);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `19px ${FONT}`;
  ctx.fillText(LINES.endSub, 640, 268);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `18px ${FONT}`;
  ctx.fillText(`Lit in ${playSeconds(state)} seconds, in ${state.steps} steps.`, 640, 310);
  const blink = 0.65 + 0.35 * Math.sin(state.time * 3);
  ctx.globalAlpha = blink;
  ctx.fillStyle = PALETTE.labelText;
  ctx.font = `700 20px ${FONT}`;
  ctx.fillText('Press R or click to play again', 640, 356);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawCursorLabel(ctx, state) {
  if (!state.hover || state.screen !== 'play' || state.dialogue) return;
  const h = HOTSPOTS.find((x) => x.id === state.hover);
  if (!h) return;
  const label = labelFor(state, h);
  ctx.font = `600 15px ${FONT}`;
  const w = ctx.measureText(label).width + 18;
  const x = Math.min(Math.max(state.mouse.x + 16, 8), FIELD.width - w - 8);
  const y = Math.max(state.mouse.y - 30, 8);
  ctx.fillStyle = PALETTE.labelBg;
  rr(ctx, x, y, w, 24, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.marker;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = PALETTE.labelText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + 12);
  ctx.textAlign = 'left';
}

/** Paint one frame: scene, markers, dialogue, inventory, overlays, cursor label. */
export function draw(ctx, state) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawScene(ctx, state);
  if (state.screen === 'play' || state.screen === 'end') drawMarkers(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, state);
  if (state.screen === 'end') drawEnd(ctx, state);
  drawCursorLabel(ctx, state);
}
