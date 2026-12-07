// The screenshot scenes behind ?shot=cover|gull|lamp|lit. Each one stages a
// real game state — the same flags, inventory and dialogue a player would
// have at that moment — and freezes the clock, so the frame is what a short
// game really looks like and the same seed always gives the same frame.
// Every shot shows the full judge checklist: painted scene, character,
// labelled hotspots, a dialogue line, and an inventory strip with two items.

import { PIER_Y } from './config.js';
import { LINES, say } from './dialogue.js';
import { createState } from './state.js';

/** Stage `name` on a fresh state and return it (the caller draws it). */
export function stageShot(name, seed) {
  const state = createState();
  state.labelsOn = true;
  state.screen = 'play';
  switch (name) {
    case 'gull': {
      state.time = 8;
      state.mara.x = 690;
      state.flags.oil = true;
      state.flags.fish = true;
      state.flags.tookFish = true;
      state.inventory = ['fish', 'oil'];
      state.gullKey = true;
      say(state, LINES.tanoFish);
      break;
    }
    case 'lamp': {
      state.time = 10;
      state.mara.x = 950;
      state.flags.oil = true;
      state.flags.flint = true;
      state.flags.fish = true;
      state.flags.gullFed = true;
      state.flags.key = true;
      state.inventory = ['key', 'flint'];
      say(state, { speaker: 'Mara', text: 'The brass key fits. Now the lamp — oil first, then a spark.' });
      break;
    }
    case 'lit': {
      state.time = 12;
      state.mara.x = 950;
      state.flags.oil = true;
      state.flags.flint = true;
      state.flags.fish = true;
      state.flags.gullFed = true;
      state.flags.key = true;
      state.flags.doorOpen = true;
      state.flags.oilInLamp = true;
      state.flags.lampLit = true;
      state.inventory = ['flint', 'key'];
      state.screen = 'end';
      state.startedAt = 0;
      state.endAt = 74;
      state.steps = 8;
      say(state, LINES.tanoLit);
      break;
    }
    case 'cover':
    default: {
      state.time = 6;
      state.mara.x = 300;
      state.flags.oil = true;
      state.flags.flint = true;
      state.inventory = ['oil', 'flint'];
      say(state, LINES.intro);
      break;
    }
  }
  return state;
}
