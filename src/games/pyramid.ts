// The pyramid of the "Pyramide bauen" game in scene units (1600 x 1000): nine terraces like El Castillo at
// Chichén Itzá, each narrower than the one below, and the temple on top. Maya numbers: a dot is one, a bar five.

export const TERRACES = 9;
export const CX = 860;
export const GROUND = 900;
export const STAIR_W = 120;
const H = 50;
const W0 = 980;
const SHRINK = 84;

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Terrace i (0 = the bottom one). */
export function terrace(i: number): Box {
  const w = W0 - i * SHRINK;
  return { x: CX - w / 2, y: GROUND - (i + 1) * H, w, h: H };
}

/** The temple on the top terrace. */
export const TEMPLE: Box = (() => {
  const w = 210;
  const h = 110;
  return { x: CX - w / 2, y: GROUND - TERRACES * H - h, w, h };
})();

/** A number from 1 to 19 as Maya bars (five each) and dots (one each). */
export function mayaDigits(n: number): { bars: number[]; dots: number } {
  if (!Number.isInteger(n) || n < 0 || n > 19) throw new Error(`no single Maya digit: ${n}`);
  const bars = Math.floor(n / 5);
  return { bars: Array.from({ length: bars }, (_, i) => i), dots: n % 5 };
}
