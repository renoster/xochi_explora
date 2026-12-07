// Fossil dig: where everything sits on the board, in the dinosaur's own units (ground at y = 0).
// A stone slab around the dinosaur, and four waiting places, two on each side of it, where the tumbled bones lie
// shrunk to fit. Kept free of Svelte so it can be tested.

export type Box = [number, number, number, number];
export type Pt = [number, number];

export const centre = (b: Box): Pt => [b[0] + b[2] / 2, b[1] + b[3] / 2];

export interface DigLayout {
  /** The stone slab around the dinosaur. */
  slab: Box;
  /** The box of each piece where it belongs. */
  pb: Box[];
  /** Where each piece lies when scattered: the move from its place, and the size it is shrunk to. */
  rest: { off: Pt; scale: number }[];
  /** The longer side of the dinosaur. */
  size: number;
  /** What the picture shows: slab and waiting places, with a margin. */
  vb: Box;
  /** A few pebbles in the stone, always the same ones. */
  pebbles: { x: number; y: number; r: number }[];
}

/** `box` is the painted dinosaur, `pb` its pieces' boxes, `slotOrder` which waiting place each piece takes. */
export function digLayout(box: Box, pb: Box[], slotOrder: number[]): DigLayout {
  const size = Math.max(box[2], box[3]);
  const pad = size * 0.07;
  const slab: Box = [box[0] - pad, box[1] - pad, box[2] + 2 * pad, box[3] + 2 * pad];
  const colW = Math.max(slab[2] * 0.3, slab[3] * 0.42);
  const gap = slab[2] * 0.03;
  const slotH = slab[3] * 0.55; // a little taller than half the slab: the pieces may stick out above and below
  const slots: Box[] = [
    [slab[0] - gap - colW, slab[1] + slab[3] / 2 - slotH, colW, slotH],
    [slab[0] - gap - colW, slab[1] + slab[3] / 2, colW, slotH],
    [slab[0] + slab[2] + gap, slab[1] + slab[3] / 2 - slotH, colW, slotH],
    [slab[0] + slab[2] + gap, slab[1] + slab[3] / 2, colW, slotH]
  ];
  const rest = pb.map((b, i) => {
    const s = slots[slotOrder[i] % 4];
    const scale = Math.min(1, (0.9 * s[2]) / b[2], (0.9 * s[3]) / b[3]);
    const [cx, cy] = centre(b);
    return { off: [s[0] + s[2] / 2 - cx, s[1] + s[3] / 2 - cy] as Pt, scale };
  });
  const all: Box = [slab[0] - gap - colW, slab[1] + slab[3] / 2 - slotH, slab[2] + 2 * (gap + colW), 2 * slotH];
  const m = Math.max(all[2], all[3]) * 0.03;
  const pebbles = Array.from({ length: 14 }, (_, k) => ({
    x: slab[0] + slab[2] * ((k * 0.618 + 0.11) % 1),
    y: slab[1] + slab[3] * ((k * 0.377 + 0.23) % 1),
    r: size * (0.006 + ((k * 7) % 5) * 0.003)
  }));
  return { slab, pb, rest, size, vb: [all[0] - m, all[1] - m, all[2] + 2 * m, all[3] + 2 * m], pebbles };
}

/** Fisher-free shuffle of the four waiting places. */
export function shuffledSlots(rnd: () => number = Math.random): number[] {
  return [0, 1, 2, 3].map((v) => [rnd(), v] as const).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
}
