// Boot and the one loop: input is read every frame, Mara walks in fixed
// 1/60 s steps, and the renderer paints what is there. The game moves
// between three screens: title, play and end.
//
// ?seed=N fixes the scenery. ?shot=cover|gull|lamp|lit (with &seed=N) stages
// that scene instead of running the loop and paints it at once, so a
// screenshot is a deterministic render of the real game.
// ?autotest=1 plays the whole puzzle through the real click pipeline and
// writes SELFTEST PASS (or the failure) into the title and #selftest.

import { FIELD, HOTSPOTS } from './config.js';
import { attachInput, beginPlay, freshState, stepWalk } from './input.js';
import { draw } from './render.js';
import { createState, hasItem } from './state.js';
import { hush } from './dialogue.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 1;
const autotest = params.get('autotest') === '1';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const selftest = document.getElementById('selftest');
const ctx = canvas.getContext('2d');

const game = {
  state: createState(),
  start() {
    beginPlay(this.state);
    status.textContent = 'Playing. Light the lighthouse lamp.';
  },
  restart() {
    this.state = freshState(this.state);
    beginPlay(this.state);
    status.textContent = 'Playing again. Light the lighthouse lamp.';
  },
};

const input = attachInput(canvas, game);

function centre(id) {
  const h = HOTSPOTS.find((x) => x.id === id);
  return { x: h.x + h.w / 2, y: h.y + h.h / 2 };
}

/** The full puzzle, played through the same clicks a player makes. */
function runAutotest() {
  const failures = [];
  const check = (ok, what) => {
    if (!ok) failures.push(what);
  };
  try {
    // One tap: click through any open dialogue, then click the point.
    const tap = (x, y) => {
      if (game.state.dialogue) hush(game.state);
      input.clickAt(x, y, true);
    };
    const tapHotspot = (id) => {
      const c = centre(id);
      tap(c.x, c.y);
    };

    tap(640, 300); // title screen: click to begin
    check(game.state.screen === 'play', 'title click did not start play');
    check(game.state.dialogue !== null, 'no opening dialogue');

    tapHotspot('oil');
    check(hasItem(game.state, 'oil'), 'oil can not taken');
    tapHotspot('flint');
    check(hasItem(game.state, 'flint'), 'flint box not taken');
    tapHotspot('pool');
    check(hasItem(game.state, 'fish'), 'fish not taken');
    tapHotspot('gull');
    check(game.state.flags.gullFed, 'gull did not take the fish');
    check(!hasItem(game.state, 'fish'), 'fish still held after feeding the gull');
    tapHotspot('gull');
    check(hasItem(game.state, 'key'), 'brass key not taken from the gull');
    tapHotspot('door');
    check(game.state.flags.doorOpen, 'lighthouse door did not open');
    tapHotspot('lamp');
    check(game.state.flags.oilInLamp, 'lamp not filled with oil');
    check(!hasItem(game.state, 'oil'), 'oil can still held after filling the lamp');
    tapHotspot('lamp');
    check(game.state.flags.lampLit, 'lamp did not light');
    check(game.state.screen === 'end', 'end screen did not open');
    check(game.state.inventory.length >= 2, 'inventory strip holds fewer than 2 items at the end');
    check(game.state.steps >= 7, 'step count too low');
  } catch (err) {
    failures.push(`threw ${err.message}`);
  }
  const result = failures.length === 0 ? 'SELFTEST PASS' : `SELFTEST FAIL: ${failures.join('; ')}`;
  document.title = result;
  if (selftest) selftest.textContent = result;
  return result;
}

if (shot) {
  game.state = stageShot(shot, seed);
  draw(ctx, game.state);
  window.__shotReady = true;
  // One more paint on the next frame, in case the first landed before layout.
  requestAnimationFrame(() => {
    draw(ctx, game.state);
    window.__shotReady = true;
  });
} else {
  let last = performance.now();
  const MAX_FRAME = 0.25;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    game.state.time += dt;
    if (game.state.screen === 'play') stepWalk(game.state, dt);
    draw(ctx, game.state);
  }
  status.textContent = 'Lantern Tide. Click to begin.';
  if (autotest) {
    // Play the test on the first frame, then keep painting the end screen.
    requestAnimationFrame(() => {
      game.state.time = 12;
      runAutotest();
    });
  }
  requestAnimationFrame(frame);
}
