// Sound, synthesised live with WebAudio: no audio files, no network. Every sound
// is a short oscillator blip; if the browser has no audio (headless runs), the
// calls are no-ops and the game plays on silently.

let ctx = null;

function audio() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  } catch {
    return null;
  }
}

/** One blip: a sine/triangle tone that slides from `from` to `to` over `dur`. */
function blip(from, to, dur, type, when, gain) {
  const ac = audio();
  if (!ac) return;
  try {
    if (ac.state === 'suspended') void ac.resume();
    const t0 = ac.currentTime + (when || 0);
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(from, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + dur);
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(gain || 0.08, t0 + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp);
    amp.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch {
    // Audio is decoration: a failure here must never stop the game.
  }
}

/** Named sounds, one per game event. */
export function sfx(name) {
  switch (name) {
    case 'click': blip(660, 520, 0.06, 'triangle', 0, 0.05); break;
    case 'take': blip(520, 780, 0.12, 'sine', 0, 0.08); blip(780, 1040, 0.1, 'sine', 0.09, 0.06); break;
    case 'talk': blip(300, 360, 0.09, 'sine', 0, 0.05); blip(360, 300, 0.09, 'sine', 0.1, 0.05); break;
    case 'squawk': blip(1400, 900, 0.08, 'square', 0, 0.04); blip(1200, 800, 0.08, 'square', 0.09, 0.04); break;
    case 'gull': blip(900, 1400, 0.14, 'sine', 0, 0.07); blip(1400, 700, 0.16, 'sine', 0.12, 0.06); break;
    case 'locked': blip(180, 140, 0.12, 'square', 0, 0.05); break;
    case 'unlock': blip(440, 660, 0.1, 'triangle', 0, 0.07); blip(660, 880, 0.12, 'triangle', 0.09, 0.07); break;
    case 'pour': blip(300, 180, 0.3, 'sine', 0, 0.05); break;
    case 'lit': blip(392, 392, 0.12, 'triangle', 0, 0.08); blip(523, 523, 0.12, 'triangle', 0.12, 0.08); blip(659, 659, 0.2, 'triangle', 0.24, 0.08); break;
    default: break;
  }
}
