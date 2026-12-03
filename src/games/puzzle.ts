// Jigsaw geometry for the puzzle game. The picture is 400 x 300 units.
export const PIC_W = 400;
export const PIC_H = 300;

/** Pieces -> [columns, rows] */
export const GRIDS: Record<number, [number, number]> = {
  6: [3, 2],
  9: [3, 3],
  12: [4, 3],
  16: [4, 4],
  20: [5, 4],
  25: [5, 5]
};
export const SIZES = Object.keys(GRIDS).map(Number);

/** Edge signs per piece: [top, right, bottom, left]; 0 = flat border, 1 = tab out, -1 = tab in. */
export type Edges = [number, number, number, number];

export function makeEdges(cols: number, rows: number): Edges[] {
  const sign = () => (Math.random() < 0.5 ? 1 : -1);
  const h = Array.from({ length: rows - 1 }, () => Array.from({ length: cols }, sign)); // below row r
  const v = Array.from({ length: rows }, () => Array.from({ length: cols - 1 }, sign)); // right of col c
  const out: Edges[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      out.push([
        r === 0 ? 0 : -h[r - 1][c],
        c === cols - 1 ? 0 : v[r][c],
        r === rows - 1 ? 0 : h[r][c],
        c === 0 ? 0 : -v[r][c - 1]
      ]);
    }
  }
  return out;
}

/** Outline of one piece; its body spans (0,0)-(w,h), tabs reach up to t beyond. */
export function piecePath(w: number, h: number, t: number, e: Edges): string {
  const sides: [number, number, number, number, number, number, number][] = [
    // start x, y, direction x, y, outward normal x, y, length
    [0, 0, 1, 0, 0, -1, w],
    [w, 0, 0, 1, 1, 0, h],
    [w, h, -1, 0, 0, 1, w],
    [0, h, 0, -1, -1, 0, h]
  ];
  const f = (n: number) => +n.toFixed(2);
  let d = 'M0 0';
  sides.forEach(([px, py, dx, dy, nx, ny, L], i) => {
    const s = e[i];
    const P = (u: number, v: number) => `${f(px + dx * u + nx * v)} ${f(py + dy * u + ny * v)}`;
    if (s === 0) {
      d += ` L${P(L, 0)}`;
      return;
    }
    const k = s * t;
    d +=
      ` L${P(0.38 * L, 0)}` +
      ` C${P(0.4 * L, 0.35 * k)} ${P(0.3 * L, k)} ${P(0.5 * L, k)}` +
      ` C${P(0.7 * L, k)} ${P(0.6 * L, 0.35 * k)} ${P(0.62 * L, 0)}` +
      ` L${P(L, 0)}`;
  });
  return d + ' Z';
}
