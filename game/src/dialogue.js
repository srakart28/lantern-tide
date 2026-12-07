// Every line anyone speaks. Pak Tano remembers what Mara has done: his greeting
// changes after the fish is taken, after the gull is fed, and after the lamp is lit.

export const LINES = {
  intro: {
    speaker: 'Pak Tano',
    text: "The lamp's dark, Mara — the boats come home on this tide. Fill it, spark it, and mind the gull.",
  },
  tanoFirst: {
    speaker: 'Pak Tano',
    text: "The lamp's dark, Mara — the boats come home on this tide. Oil's in the can by the crates, flint's by the lighthouse.",
  },
  tanoFish: {
    speaker: 'Pak Tano',
    text: 'A fish from my pool, eh? That gull has had its eye on my catch all day. Give it the fish and it will drop whatever it is hoarding.',
  },
  tanoFed: {
    speaker: 'Pak Tano',
    text: 'Ha! It dropped the brass key — the lighthouse key, it must have stolen it years ago. The door will open now.',
  },
  tanoLit: {
    speaker: 'Pak Tano',
    text: 'You did it, Mara — the tide is lit, and the boats are coming home. Your father would be proud.',
  },
  tanoAgain: {
    speaker: 'Pak Tano',
    text: 'The tide waits for no one, Mara. The lamp first, the stories after.',
  },
  oilTake: { speaker: 'Mara', text: 'Oil can, full and heavy. The lamp drinks this.' },
  flintTake: { speaker: 'Mara', text: 'Flint, dry as bone. One good strike and we have a spark.' },
  fishTake: { speaker: 'Mara', text: 'A fat fish, still flopping. The gull will want this more than me.' },
  gullHungry: { speaker: 'Mara', text: 'The gull eyes my pockets and squawks. It wants food, not company.' },
  gullFed: { speaker: 'Mara', text: 'It snatches the fish — and drops a brass key! The gull was hoarding it all along.' },
  keyTake: { speaker: 'Mara', text: 'A brass key, warm from the gull. This must open the lighthouse door.' },
  doorLocked: { speaker: 'Mara', text: 'Locked tight. A brass keyhole glints in the dusk — I need the key.' },
  doorOpen: { speaker: 'Mara', text: 'The key turns! The door swings open, smelling of salt and old oil.' },
  lampLocked: { speaker: 'Mara', text: 'The lamp room is up there, behind a locked door. Open the door first.' },
  lampDry: { speaker: 'Mara', text: 'The lamp is dry as a bone. It needs oil before any spark will catch.' },
  lampFilled: { speaker: 'Mara', text: 'Oil glugs into the lamp. Now it needs a spark — the flint.' },
  lampNoSpark: { speaker: 'Mara', text: 'The lamp is full of oil, but I have no spark. The flint box, by the lighthouse.' },
  lampLit: { speaker: 'Mara', text: 'The flint strikes — the lamp catches! Light pours over the bay!' },
  poolEmpty: { speaker: 'Mara', text: 'Only ripples now. The tide pool gave up its fish.' },
  boatLook: { speaker: 'Mara', text: 'The rowboat waits, oars shipped. No boat leaves until the lamp burns.' },
  ropeLook: { speaker: 'Mara', text: 'A coil of rope, salt-stiff and smelling of tar. Useful, but not tonight.' },
  lampLook: { speaker: 'Mara', text: 'The lamp room, dark above the rocks. The whole village is waiting on that light.' },
  doorLook: { speaker: 'Mara', text: 'The lighthouse door, iron-bound and locked. The keyhole is shaped like a gull.' },
  endTitle: 'The tide is lit',
  endSub: 'The beam sweeps the bay — and the fishing boats are coming home.',
};

/** Open a dialogue box (one line at a time; a click closes it). */
export function say(state, line) {
  state.dialogue = { speaker: line.speaker, text: line.text };
}

/** Close the dialogue box. */
export function hush(state) {
  state.dialogue = null;
}

/** Pak Tano's line, chosen by what Mara has already done. */
export function tanoLine(state) {
  if (state.flags.lampLit) return LINES.tanoLit;
  if (state.flags.gullFed) return LINES.tanoFed;
  if (state.flags.tookFish) return LINES.tanoFish;
  if (state.flags.talked === 0) return LINES.tanoFirst;
  return LINES.tanoAgain;
}
