// Fossil dig: the skeletons are complete, fit their dinosaur, and the game layout can hold them.
import { describe, expect, it } from 'vitest';
import { fossilById, fossils, pieceBox, prims, svgOf } from '../../src/games/fossils';
import { regions, species } from '../../src/core/content';
import { readJson } from './helpers';

const painted = readJson('content/painted.json');
const dinos = regions.find((r) => r.id === 'dinos')!;

describe('the fossil set', () => {
  it('every dinosaur of Dino-Zeit can be dug up, and nothing else', () => {
    expect(fossils.map((f) => f.id).sort()).toEqual(dinos.species.map((p) => p.id).sort());
    expect(fossils).toHaveLength(8);
  });
  it('ids are unique', () => {
    expect(new Set(fossils.map((f) => f.id)).size).toBe(fossils.length);
  });
  it('every fossil dinosaur has a line about where it was dug up, in both languages', () => {
    for (const f of fossils) {
      const k = species[f.id].kid.fossil;
      expect(k?.de?.length, f.id).toBeGreaterThan(10);
      expect(k?.es?.length, f.id).toBeGreaterThan(10);
    }
  });
  it('fossilById finds them', () => {
    expect(fossilById('trex')?.id).toBe('trex');
    expect(fossilById('eisvogel')).toBeUndefined();
  });
});

describe.each(fossils.map((f) => [f.id, f] as const))('%s skeleton', (id, f) => {
  const box = painted.species[id].box as [number, number, number, number];

  it('is cut into exactly 4 pieces (the dig board has 4 waiting places): head, body, tail, legs', () => {
    expect(f.pieces).toHaveLength(4);
    expect(f.pieces.map((p) => p.part).sort()).toEqual(['body', 'head', 'legs', 'tail']);
  });
  it('has an outline width and drawable bones in every piece', () => {
    expect(f.ink).toBeGreaterThan(0);
    for (const p of f.pieces) {
      expect(p.els.length, p.part).toBeGreaterThan(0);
      expect(prims(p.els).length, p.part).toBeGreaterThan(0);
    }
  });
  it('all numbers in the drawing are finite (no NaN in a path)', () => {
    for (const p of f.pieces) {
      for (const pr of prims(p.els)) {
        const s = JSON.stringify(pr);
        expect(s).not.toMatch(/NaN|Infinity|undefined/);
      }
      expect(svgOf(p.els, f.ink)).not.toMatch(/NaN|Infinity|undefined/);
    }
  });
  it('every piece has a real size, big enough to grab and not the whole dinosaur', () => {
    for (const p of f.pieces) {
      const [, , w, h] = pieceBox(p);
      expect(Number.isFinite(w + h), p.part).toBe(true);
      expect(Math.max(w, h), p.part).toBeGreaterThan(box[3] * 0.12);
      expect(Math.max(w, h), p.part).toBeLessThanOrEqual(Math.max(box[2], box[3]) * 1.05);
    }
  });
  it('the whole skeleton lies on the painted dinosaur (within 12% of its box)', () => {
    const bs = f.pieces.map(pieceBox);
    const x0 = Math.min(...bs.map((b) => b[0]));
    const y0 = Math.min(...bs.map((b) => b[1]));
    const x1 = Math.max(...bs.map((b) => b[0] + b[2]));
    const y1 = Math.max(...bs.map((b) => b[1] + b[3]));
    const mx = box[2] * 0.12;
    const my = box[3] * 0.12;
    expect(x0, 'left').toBeGreaterThanOrEqual(box[0] - mx);
    expect(x1, 'right').toBeLessThanOrEqual(box[0] + box[2] + mx);
    expect(y0, 'top').toBeGreaterThanOrEqual(box[1] - my);
    expect(y1, 'bottom').toBeLessThanOrEqual(box[1] + box[3] + my);
  });
  it('stands on the ground: the lowest point is near y = 0', () => {
    const bottom = Math.max(...f.pieces.map((p) => pieceBox(p)[1] + pieceBox(p)[3]));
    expect(Math.abs(bottom), 'lowest point').toBeLessThanOrEqual(box[3] * 0.1);
  });
  it('the pieces do not hide each other: no piece is swallowed by another', () => {
    const bs = f.pieces.map(pieceBox);
    bs.forEach((a, i) =>
      bs.forEach((b, j) => {
        if (i === j) return;
        const inside = a[0] >= b[0] && a[1] >= b[1] && a[0] + a[2] <= b[0] + b[2] && a[1] + a[3] <= b[1] + b[3];
        expect(inside, `${f.pieces[i].part} inside ${f.pieces[j].part}`).toBe(false);
      })
    );
  });
});

describe('prims', () => {
  it('draws a spine as a stroke plus vertebra dots', () => {
    const p = prims([{ t: 'spine', pts: [[0, 0], [30, 0]], r: [4, 2], gap: 10 }]);
    expect(p[0].k).toBe('stroke');
    expect(p.filter((x) => x.k === 'dot').length).toBeGreaterThanOrEqual(3);
  });
  it('draws a hole as a socket', () => {
    expect(prims([{ t: 'hole', c: [1, 2], r: 3 }])).toEqual([{ k: 'hole', c: [1, 2], r: 3 }]);
  });
  it('ribs: one stroke per rib', () => {
    expect(prims([{ t: 'ribs', a: [0, 0], b: [40, 0], n: 5, len: [30, 20], w: 3 }]).filter((x) => x.k === 'stroke')).toHaveLength(5);
  });
});
