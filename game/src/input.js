// Input: mouse and keyboard, and the one click pipeline every click — a
// player's, a screenshot's, or the self-test's — goes through. A click on a
// hotspot walks Mara there first; the action answers the moment she arrives.

import { FIELD, INVENTORY, ITEMS, WALK_SPEED } from './config.js';
import { LINES, hush, say } from './dialogue.js';
import { act, hotspotAt, verbFor } from './puzzles.js';
import { createState } from './state.js';
import { sfx } from './audio.js';

function toScene(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * FIELD.width,
    y: ((clientY - rect.top) / rect.height) * FIELD.height,
  };
}

/** The inventory slot (item id) at scene point (x, y), or null. */
function slotAt(x, y) {
  const inv = INVENTORY;
  if (y < inv.y || y > inv.y + inv.height) return null;
  let sx = inv.x + 118;
  for (const id of Object.keys(ITEMS)) {
    if (x >= sx && x <= sx + inv.slot) return id;
    sx += inv.slot + inv.gap;
  }
  return null;
}

/**
 * Attach input to the canvas. `game` is the live game object from main.js:
 * { state, start(), restart() }. Returns the shared click pipeline so the
 * self-test can drive the very same clicks a player makes.
 */
export function attachInput(canvas, game) {
  function startIfNeeded() {
    if (game.state.screen === 'title') {
      game.start();
      return true;
    }
    return false;
  }

  /** One click at scene coordinates (x, y); `instant` teleports Mara (self-test). */
  function clickAt(x, y, instant) {
    const state = game.state;
    if (state.screen === 'end') {
      game.restart();
      return;
    }
    if (startIfNeeded()) return;
    if (state.screen !== 'play') return;
    if (state.dialogue) {
      hush(state);
      sfx('click');
      return;
    }
    const slot = slotAt(x, y);
    if (slot) {
      if (state.inventory.includes(slot)) {
        state.selected = state.selected === slot ? null : slot;
        sfx('click');
      }
      return;
    }
    const hotspot = hotspotAt(x, y);
    if (!hotspot) return;
    const item = state.selected;
    sfx('click');
    if (instant) {
      state.mara.x = hotspot.walkX;
      state.mara.dir = hotspot.walkX >= state.mara.x ? 1 : -1;
      act(state, hotspot, item);
      return;
    }
    state.mara.targetX = hotspot.walkX;
    state.mara.walking = true;
    state.pending = { hotspot, item };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toScene(canvas, event.clientX, event.clientY);
    const state = game.state;
    state.mouse = p;
    if (state.screen === 'play' && !state.dialogue) {
      const hotspot = hotspotAt(p.x, p.y);
      state.hover = hotspot ? hotspot.id : null;
      canvas.style.cursor = hotspot ? 'pointer' : 'default';
    } else {
      state.hover = null;
      canvas.style.cursor = 'default';
    }
  });

  canvas.addEventListener('click', (event) => {
    const p = toScene(canvas, event.clientX, event.clientY);
    clickAt(p.x, p.y, false);
  });

  document.addEventListener('keydown', (event) => {
    const state = game.state;
    if (event.key === 'Escape' && state.dialogue) {
      hush(state);
    } else if ((event.key === 'h' || event.key === 'H') && state.screen === 'play') {
      state.labelsOn = !state.labelsOn;
    } else if ((event.key === 'r' || event.key === 'R') && state.screen === 'end') {
      game.restart();
    } else if (event.key === 'Enter' && state.screen === 'title') {
      game.start();
    }
  });

  return { clickAt };
}

/** One walking step: move Mara toward her target, then run the pending action. */
export function stepWalk(state, dt) {
  if (!state.mara.walking || state.mara.targetX === null) return;
  const dx = state.mara.targetX - state.mara.x;
  const step = WALK_SPEED * dt;
  if (Math.abs(dx) <= step) {
    state.mara.x = state.mara.targetX;
    state.mara.walking = false;
    state.mara.targetX = null;
    const pending = state.pending;
    state.pending = null;
    if (pending) act(state, pending.hotspot, pending.item);
    return;
  }
  state.mara.x += Math.sign(dx) * step;
  state.mara.dir = Math.sign(dx);
}

/** Begin play from the title screen, with Pak Tano's opening line. */
export function beginPlay(state) {
  state.screen = 'play';
  state.startedAt = state.time;
  say(state, LINES.intro);
}

/** A fresh state for a new game, keeping the clock running. */
export function freshState(state) {
  const next = createState();
  next.time = state.time;
  return next;
}
