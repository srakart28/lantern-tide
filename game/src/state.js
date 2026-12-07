// The game's state: one plain object, created fresh by createState() and mutated
// only through the small helpers below. Nothing here touches the canvas.

import { PIER_Y } from './config.js';

/** A fresh game: Mara on the pier, lamp dark, nothing collected yet. */
export function createState() {
  return {
    screen: 'title', // 'title' | 'play' | 'end'
    time: 0, // seconds since boot, drives the beam and the waves
    mara: { x: 210, y: PIER_Y, dir: 1, walking: false, targetX: null, bob: 0 },
    inventory: [], // item ids, in collection order
    selected: null, // the item id the player picked from the strip, or null
    flags: {
      oil: false, // oil can taken
      flint: false, // flint box taken
      fish: false, // fish taken from the tide pool
      gullFed: false, // the gull got the fish and dropped the key
      key: false, // brass key taken
      doorOpen: false, // lighthouse door unlocked
      oilInLamp: false, // lamp filled with oil
      lampLit: false, // lamp burning: the ending
      talked: 0, // how many times Pak Tano has been talked to
      tookFish: false, // Pak Tano noticed the fish
    },
    dialogue: null, // { speaker, text } or null
    hover: null, // hotspot id under the mouse, or null
    mouse: { x: -1, y: -1 },
    pending: null, // { hotspot, item } action to run when Mara arrives
    labelsOn: true,
    steps: 0, // puzzle actions taken, shown on the end screen
    startedAt: 0, // time the play screen began
    endAt: 0, // time the lamp was lit
    gullKey: false, // the gull is visibly holding the brass key (shot staging)
  };
}

/** Does the strip hold this item? */
export function hasItem(state, item) {
  return state.inventory.includes(item);
}

/** Take an item into the strip (once). Steps are counted in puzzles.js, once
 * per puzzle action, so taking and using stay one step each. */
export function takeItem(state, item) {
  if (!hasItem(state, item)) state.inventory.push(item);
}

/** Spend an item out of the strip. */
export function dropItem(state, item) {
  const at = state.inventory.indexOf(item);
  if (at !== -1) state.inventory.splice(at, 1);
  if (state.selected === item) state.selected = null;
}

/** The puzzle is done when the lamp burns. */
export function isWon(state) {
  return state.flags.lampLit;
}

/** Seconds of play so far, for the end screen. */
export function playSeconds(state) {
  const end = state.endAt > 0 ? state.endAt : state.time;
  return Math.max(0, Math.round(end - state.startedAt));
}
