// Fossil dig: the board layout holds every dinosaur, and the sand code does what it says.
import { describe, expect, it } from 'vitest';
import { centre, digLayout, shuffledSlots, type Box } from '../../src/games/digLayout';
import { CLEAR_AT, brushRadius, clearSpot, clearedFraction, paintSand, rub } from '../../src/games/sand';
import { fossils, pieceBox } from '../../src/games/fossils';
import { readJson } from './helpers';

const painted = readJson('content/painted.json');
const inside = (a: Box, b: Box, tol = 0.001) => a[0] >= b[0] - tol && a[1] >= b[1] - tol && a[0] + a[2] <= b[0] + b[2] + tol && a[1] + a[3] <= b[1] + b[3] + tol;
const overlap = (a: Box, b: Box) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];

describe('shuffledSlots', () => {
  it('is always a permutation of the four waiting places', () => {
    for (let i = 0; i < 200; i++) expect([...shuffledSlots()].sort()).toEqual([0, 1, 2, 3]);
  });
  it('really mixes them up', () => {
    const seen = new Set(Array.from({ length: 200 }, () => shuffledSlots().join('')));
    expect(seen.size).toBeGreaterThan(10);
  });
  it('follows the random numbers it is given', () => {
    expect(shuffledSlots(() => 0.5)).toEqual([0, 1, 2, 3]);
  });
});

describe.each(fossils.map((f) => [f.id, f] as const))('%s board layout', (id, f) => {
  const box = painted.species[id].box as Box;
  const pb = f.pieces.map(pieceBox);

  describe.each([[[0, 1, 2, 3]], [[3, 2, 1, 0]], [[2, 0, 3, 1]]])('slots %j', (order) => {
    const lay = digLayout(box, pb, order);

    it('the stone slab surrounds the whole dinosaur', () => {
      expect(inside(box, lay.slab)).toBe(true);
    });
    it('every scattered piece shrinks to fit its waiting place and lies inside the picture', () => {
      lay.rest.forEach((r, i) => {
        expect(r.scale, `piece ${i}`).toBeGreaterThan(0.15);
        expect(r.scale).toBeLessThanOrEqual(1);
        const [cx, cy] = centre(pb[i]);
        const c: [number, number] = [cx + r.off[0], cy + r.off[1]];
        const w = pb[i][2] * r.scale;
        const h = pb[i][3] * r.scale;
        expect(inside([c[0] - w / 2, c[1] - h / 2, w, h], lay.vb), `piece ${i} inside the view`).toBe(true);
      });
    });
    it('scattered pieces lie beside the slab, not on top of the place where they belong', () => {
      lay.rest.forEach((r, i) => {
        const [cx, cy] = centre(pb[i]);
        const c = [cx + r.off[0], cy + r.off[1]];
        const onSlab = c[0] > lay.slab[0] && c[0] < lay.slab[0] + lay.slab[2];
        expect(onSlab, `piece ${i} centre ${c}`).toBe(false);
      });
    });
    it('no two scattered pieces cover each other', () => {
      const boxes = lay.rest.map((r, i): Box => {
        const [cx, cy] = centre(pb[i]);
        const w = pb[i][2] * r.scale;
        const h = pb[i][3] * r.scale;
        return [cx + r.off[0] - w / 2, cy + r.off[1] - h / 2, w, h];
      });
      boxes.forEach((a, i) => boxes.forEach((b, j) => i < j && expect(overlap(a, b), `pieces ${i} and ${j}`).toBe(false)));
    });
    it('the view holds the slab and all the waiting places', () => {
      expect(inside(lay.slab, lay.vb)).toBe(true);
    });
    it('has 14 pebbles in the slab, always the same ones', () => {
      expect(lay.pebbles).toHaveLength(14);
      expect(digLayout(box, pb, order).pebbles).toEqual(lay.pebbles);
      for (const p of lay.pebbles) expect(inside([p.x, p.y, 0, 0], lay.slab)).toBe(true);
    });
  });
});

// ---------- sand ----------
/** A canvas context that only remembers what was drawn. */
function fakeCtx(alphaOf: (i: number) => number = () => 255, len = 4 * 120) {
  const calls: string[] = [];
  const ctx: any = new Proxy({ globalCompositeOperation: '', globalAlpha: 1, lineWidth: 0 } as Record<string, unknown>, {
    get: (o, k: string) => (k in o ? o[k] : (...a: unknown[]) => void calls.push(`${k}(${a.map((x) => (typeof x === 'number' ? +x.toFixed(2) : x)).join(',')})`)),
    set: (o, k: string, v) => ((o[k] = v), true)
  });
  ctx.getImageData = () => ({ data: Uint8ClampedArray.from({ length: len }, (_, i) => (i % 4 === 3 ? alphaOf(Math.floor(i / 4)) : 0)) });
  return { ctx: ctx as CanvasRenderingContext2D, calls };
}

describe('sand', () => {
  it('a dig is done when a little more than half the sand is gone', () => {
    expect(CLEAR_AT).toBeGreaterThan(0.4);
    expect(CLEAR_AT).toBeLessThan(0.7);
  });
  it('the brush is never smaller than a finger', () => {
    expect(brushRadius(100)).toBe(28);
    expect(brushRadius(2000)).toBe(120);
  });
  it('paintSand covers the whole canvas first and speckles it', () => {
    const { ctx, calls } = fakeCtx();
    paintSand(ctx, 300, 200);
    expect(calls[0]).toBe('fillRect(0,0,300,200)');
    expect(calls.filter((c) => c.startsWith('arc')).length).toBe(Math.ceil((300 * 200) / 90));
    expect(calls.filter((c) => c.startsWith('ellipse')).length).toBe(26);
    expect((ctx as any).globalAlpha).toBe(1);
  });
  it('rubbing and spots take sand away (destination-out), never paint it', () => {
    const { ctx } = fakeCtx();
    rub(ctx, [1, 1], [20, 20], 30);
    expect(ctx.globalCompositeOperation).toBe('destination-out');
    expect(ctx.lineWidth).toBe(60);
    clearSpot(ctx, 5, 5, 10);
    expect(ctx.globalCompositeOperation).toBe('destination-out');
  });
  it('clearedFraction: all sand = 0, nothing left = 1, half = 0.5', () => {
    expect(clearedFraction(fakeCtx(() => 255).ctx, 10, 12)).toBe(0);
    expect(clearedFraction(fakeCtx(() => 0).ctx, 10, 12)).toBe(1);
    const half = clearedFraction(fakeCtx((i) => (Math.floor(i / 12) % 2 ? 0 : 255), 4 * 240).ctx, 10, 24);
    expect(half).toBeGreaterThan(0.4);
    expect(half).toBeLessThan(0.6);
  });
  it('an empty canvas counts as 0', () => {
    expect(clearedFraction(fakeCtx(() => 0, 0).ctx, 0, 0)).toBe(0);
  });
});
