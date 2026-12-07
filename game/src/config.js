// Lantern Tide — every tuning number, colour and piece of text in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** Fixed seed: the same seed always paints the same harbour. */
export const SEED = 1;

/** Mara's walking speed, in pixels per second. */
export const WALK_SPEED = 430;

/** Mara's feet rest on the pier deck at this y. */
export const PIER_Y = 528;

/** Inventory strip geometry (bottom bar). */
export const INVENTORY = { x: 24, y: 650, slot: 64, gap: 10, height: 58 };

/** Dialogue box geometry (above the inventory strip). */
export const DIALOGUE = { x: 40, y: 508, width: 1200, height: 128 };

export const PALETTE = {
  skyTop: '#2b2350',
  skyMid: '#7a4a6e',
  skyLow: '#e08a4e',
  sun: '#ffd9a0',
  seaDeep: '#274b63',
  seaLight: '#4d7d99',
  sand: '#8a6f4d',
  rock: '#4a4450',
  rockDark: '#35303c',
  pierWood: '#7a5a3c',
  pierWoodDark: '#5d432c',
  pierPost: '#4c3624',
  lighthouseCream: '#f3e6c8',
  lighthouseRed: '#b34a3f',
  lampGlass: '#ffe9a8',
  lampDark: '#3a3345',
  beam: 'rgba(255, 230, 150, 0.28)',
  gullWhite: '#f4f2ea',
  gullGrey: '#9aa0a8',
  maraCloak: '#2e7f7a',
  maraCloakDark: '#20605c',
  maraHair: '#3a2a1e',
  maraSkin: '#e8b98d',
  tanoShirt: '#c8b06a',
  tanoHat: '#6b4f2a',
  tanoBeard: '#d8d2c4',
  panel: 'rgba(16, 14, 28, 0.88)',
  panelEdge: '#c8a86a',
  text: '#f2ead8',
  muted: '#b8ac96',
  labelBg: 'rgba(16, 14, 28, 0.82)',
  labelText: '#ffe9a8',
  marker: '#ffd76a',
  slotBg: 'rgba(255, 255, 255, 0.08)',
  slotEdge: '#8a7a5a',
  slotSelected: '#ffd76a',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** The four items, in the order they enter the strip. */
export const ITEMS = {
  oil: { name: 'Oil can', short: 'Oil' },
  flint: { name: 'Flint box', short: 'Flint' },
  fish: { name: 'Fresh fish', short: 'Fish' },
  key: { name: 'Brass key', short: 'Key' },
};

/** Hotspot rectangles in scene coordinates, with the x Mara walks to. */
export const HOTSPOTS = [
  { id: 'oil', name: 'Oil can', x: 118, y: 452, w: 74, h: 58, walkX: 170 },
  { id: 'flint', name: 'Flint box', x: 858, y: 484, w: 66, h: 54, walkX: 890 },
  { id: 'pool', name: 'Tide pool', x: 84, y: 582, w: 186, h: 58, walkX: 180 },
  { id: 'gull', name: 'Gull', x: 724, y: 292, w: 88, h: 68, walkX: 700 },
  { id: 'tano', name: 'Pak Tano', x: 396, y: 424, w: 82, h: 104, walkX: 330 },
  { id: 'door', name: 'Lighthouse door', x: 1002, y: 466, w: 78, h: 94, walkX: 960 },
  { id: 'lamp', name: 'Lamp room', x: 1020, y: 82, w: 100, h: 90, walkX: 960 },
  { id: 'boat', name: 'Rowboat', x: 572, y: 534, w: 132, h: 66, walkX: 600 },
  { id: 'rope', name: 'Rope coil', x: 688, y: 546, w: 66, h: 46, walkX: 700 },
];
