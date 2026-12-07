// Puzzle geometry: the jigsaw pieces fit together, every size works.
import { describe, expect, it } from 'vitest';
import { GRIDS, PIC_H, PIC_W, SIZES, makeEdges, piecePath } from '../../src/games/puzzle';

describe('grids', () => {
  it('offers 6 to 25 pieces and every grid multiplies out', () => {
    expect(SIZES).toEqual([6, 9, 12, 16, 20, 25]);
    for (const [n, [c, r]] of Object.entries(GRIDS)) expect(c * r).toBe(+n);
  });
  it('every grid has cells that divide the picture into a sensible size', () => {
    for (const [c, r] of Object.values(GRIDS)) {
      expect(PIC_W / c).toBeGreaterThan(50);
      expect(PIC_H / r).toBeGreaterThan(50);
    }
  });
});

describe.each(SIZES)('%i pieces', (n) => {
  const [cols, rows] = GRIDS[n];
  // the edges are random: check many boards
  const boards = Array.from({ length: 40 }, () => makeEdges(cols, rows));

  it('makes one piece per cell', () => {
    for (const b of boards) expect(b).toHaveLength(n);
  });
  it('the outer border is flat', () => {
    for (const b of boards)
      b.forEach((e, i) => {
        const [r, c] = [Math.floor(i / cols), i % cols];
        if (r === 0) expect(e[0]).toBe(0);
        if (c === cols - 1) expect(e[1]).toBe(0);
        if (r === rows - 1) expect(e[2]).toBe(0);
        if (c === 0) expect(e[3]).toBe(0);
      });
  });
  it('neighbours fit: a tab out meets a tab in', () => {
    for (const b of boards)
      b.forEach((e, i) => {
        const [r, c] = [Math.floor(i / cols), i % cols];
        if (c < cols - 1) expect(e[1] + b[i + 1][3], `right of ${i}`).toBe(0);
        if (r < rows - 1) expect(e[2] + b[i + cols][0], `below ${i}`).toBe(0);
        if (c < cols - 1) expect(Math.abs(e[1])).toBe(1);
      });
  });
});

describe('piecePath', () => {
  const w = 100;
  const h = 80;
  const t = 14;
  it('is a closed path with finite numbers', () => {
    for (const e of [[0, 0, 0, 0], [1, 1, 1, 1], [-1, -1, -1, -1], [1, -1, 1, -1]] as const) {
      const d = piecePath(w, h, t, [...e]);
      expect(d.startsWith('M0 0')).toBe(true);
      expect(d.endsWith('Z')).toBe(true);
      const nums = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
      expect(nums.every(Number.isFinite)).toBe(true);
    }
  });
  it('a flat piece is a plain rectangle', () => {
    expect(piecePath(w, h, t, [0, 0, 0, 0])).toBe('M0 0 L100 0 L100 80 L0 80 L0 0 Z');
  });
  it('tabs reach out by at most t beyond the body', () => {
    const nums = piecePath(w, h, t, [1, 1, 1, 1]).match(/-?\d+(\.\d+)?/g)!.map(Number);
    const xs = nums.filter((_, i) => i % 2 === 0);
    const ys = nums.filter((_, i) => i % 2 === 1);
    expect(Math.min(...xs)).toBeGreaterThanOrEqual(-t - 0.01);
    expect(Math.max(...xs)).toBeLessThanOrEqual(w + t + 0.01);
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(-t - 0.01);
    expect(Math.max(...ys)).toBeLessThanOrEqual(h + t + 0.01);
  });
});
