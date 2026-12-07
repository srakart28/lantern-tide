// The puzzle chain: what each hotspot does, what verb it answers with, and when
// it is visible. A click walks Mara to the hotspot's walkX, then act() runs.
// Using a held item on a hotspot goes through the same act() with that item.

import { HOTSPOTS } from './config.js';
import { LINES, say, tanoLine } from './dialogue.js';
import { dropItem, hasItem, takeItem } from './state.js';
import { sfx } from './audio.js';

const byId = {};
for (const h of HOTSPOTS) byId[h.id] = h;

/** The hotspot whose rectangle holds (x, y), or null. */
export function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

/** The verb the cursor shows for this hotspot right now. */
export function verbFor(state, hotspot) {
  const f = state.flags;
  switch (hotspot.id) {
    case 'oil': return f.oil ? 'Look' : 'Take';
    case 'flint': return f.flint ? 'Look' : 'Take';
    case 'pool': return f.fish ? 'Look' : 'Take';
    case 'gull': return hasItem(state, 'fish') || state.selected === 'fish' ? 'Give' : 'Look';
    case 'tano': return 'Talk';
    case 'door': return f.doorOpen ? 'Look' : 'Open';
    case 'lamp': return 'Use';
    case 'boat':
    case 'rope': return 'Look';
    default: return 'Look';
  }
}

/** Whether the hotspot still matters enough to mark on the scene. */
export function isLive(state, hotspot) {
  const f = state.flags;
  if (hotspot.id === 'oil' && f.oil) return false;
  if (hotspot.id === 'flint' && f.flint) return false;
  if (hotspot.id === 'pool' && f.fish) return false;
  if (hotspot.id === 'gull' && f.gullFed && f.key) return false;
  return true;
}

/**
 * Run a hotspot's action. `item` is the inventory item used on it, or null for a
 * plain click. Returns true when the action answered (so the click is spent).
 */
export function act(state, hotspot, item) {
  const f = state.flags;
  state.selected = null;
  switch (hotspot.id) {
    case 'oil': {
      if (f.oil) { say(state, { speaker: 'Mara', text: 'Empty crates now. The oil is in my pack.' }); return true; }
      f.oil = true;
      state.steps += 1;
      takeItem(state, 'oil');
      sfx('take');
      say(state, LINES.oilTake);
      return true;
    }
    case 'flint': {
      if (f.flint) { say(state, { speaker: 'Mara', text: 'Just the empty box, and the smell of the sea.' }); return true; }
      f.flint = true;
      state.steps += 1;
      takeItem(state, 'flint');
      sfx('take');
      say(state, LINES.flintTake);
      return true;
    }
    case 'pool': {
      if (f.fish) { say(state, LINES.poolEmpty); return true; }
      f.fish = true;
      f.tookFish = true;
      state.steps += 1;
      takeItem(state, 'fish');
      sfx('take');
      say(state, LINES.fishTake);
      return true;
    }
    case 'gull': {
      if (f.gullFed) {
        if (!f.key) {
          f.key = true;
          state.steps += 1;
          takeItem(state, 'key');
          sfx('take');
          say(state, LINES.keyTake);
        } else {
          say(state, { speaker: 'Mara', text: 'The gull is busy with its fish, far too happy to steal anything.' });
        }
        return true;
      }
      if (item === 'fish' || hasItem(state, 'fish')) {
        f.gullFed = true;
        state.steps += 1;
        dropItem(state, 'fish');
        sfx('gull');
        say(state, LINES.gullFed);
      } else {
        sfx('squawk');
        say(state, LINES.gullHungry);
      }
      return true;
    }
    case 'tano': {
      f.talked += 1;
      sfx('talk');
      say(state, tanoLine(state));
      return true;
    }
    case 'door': {
      if (f.doorOpen) { say(state, LINES.doorLook); return true; }
      if (item === 'key' || hasItem(state, 'key')) {
        f.doorOpen = true;
        state.steps += 1;
        sfx('unlock');
        say(state, LINES.doorOpen);
      } else {
        sfx('locked');
        say(state, LINES.doorLocked);
      }
      return true;
    }
    case 'lamp': {
      if (f.lampLit) { say(state, { speaker: 'Mara', text: 'The lamp burns bright. The boats can see us now.' }); return true; }
      if (!f.doorOpen) { say(state, LINES.lampLocked); return true; }
      if (!f.oilInLamp) {
        if (item === 'oil' || hasItem(state, 'oil')) {
          f.oilInLamp = true;
          state.steps += 1;
          dropItem(state, 'oil');
          sfx('pour');
          say(state, LINES.lampFilled);
        } else {
          say(state, LINES.lampDry);
        }
        return true;
      }
      if (item === 'flint' || hasItem(state, 'flint')) {
        f.lampLit = true;
        state.steps += 1;
        state.endAt = state.time;
        state.screen = 'end';
        sfx('lit');
        say(state, LINES.lampLit);
      } else {
        say(state, LINES.lampNoSpark);
      }
      return true;
    }
    case 'boat': {
      say(state, LINES.boatLook);
      return true;
    }
    case 'rope': {
      say(state, LINES.ropeLook);
      return true;
    }
    default:
      return false;
  }
}

/** The hotspot's label, with its verb, for the marker above it. */
export function labelFor(state, hotspot) {
  return `${verbFor(state, hotspot)} ${hotspot.name}`;
}
