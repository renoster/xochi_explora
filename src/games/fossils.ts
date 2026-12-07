// Fossil dig (Dino-Zeit): a simple cartoon skeleton for each dinosaur, in the species' own units
// (the painted picture's box, ground at y = 0), cut into four pieces she puts back together.
// Kept free of Svelte so scripts can render it too.

export type Part = 'head' | 'body' | 'tail' | 'legs';
type Pt = [number, number];

/** One drawing element of a piece. */
export type El =
  | { t: 'spine'; pts: Pt[]; r: [number, number]; gap: number } // vertebrae along a line, radius tapering r0 -> r1
  | { t: 'ribs'; a: Pt; b: Pt; n: number; len: [number, number]; w: number } // ribs hanging from the spine a -> b
  | { t: 'bone'; a: Pt; b: Pt; w: number } // a long bone with knobby ends
  | { t: 'line'; d: string; w: number } // a stroked path (toes, horns, feathers)
  | { t: 'shape'; d: string } // a filled bone (skull, hip, plate)
  | { t: 'hole'; c: Pt; r: number }; // eye socket

export interface Piece {
  part: Part;
  els: El[];
}

export interface Fossil {
  id: string;
  /** Outline width in the species' units. */
  ink: number;
  /** The drawn picture looks the other way than the painting (the skeleton follows the painting). */
  drawnFlip?: boolean;
  pieces: Piece[];
}

/** Two legs (or four) from joint lists: hip/shoulder, knee, ankle, toe tip. */
const leg = (pts: Pt[], w: number[]): El[] => pts.slice(1).map((b, i) => ({ t: 'bone', a: pts[i], b, w: w[i] }) as El);

const plate = (x: number, yb: number, yt: number, w: number): El => ({
  t: 'shape',
  d: `M${x - w / 2},${yb} Q${x - w * 0.62},${(yb + yt) / 2} ${x},${yt} Q${x + w * 0.62},${(yb + yt) / 2} ${x + w / 2},${yb} Z`
});

export const fossils: Fossil[] = [
  {
    id: 'trex',
    ink: 1.6,
    pieces: [
      {
        part: 'head',
        els: [
          { t: 'spine', pts: [[52, -165], [68, -172], [80, -180]], r: [5.5, 5], gap: 9 },
          { t: 'shape', d: 'M74,-196 Q84,-222 120,-226 Q160,-222 178,-200 L180,-188 Q160,-182 130,-180 L96,-176 Q80,-178 74,-196 Z' },
          { t: 'shape', d: 'M86,-172 L130,-176 L174,-182 Q168,-168 140,-162 L100,-158 Q86,-162 86,-172 Z' },
          { t: 'hole', c: [112, -206], r: 7 },
          { t: 'hole', c: [160, -204], r: 4 },
          { t: 'hole', c: [90, -194], r: 6 }
        ]
      },
      {
        part: 'body',
        els: [
          { t: 'ribs', a: [-30, -168], b: [44, -166], n: 8, len: [62, 52], w: 4 },
          { t: 'spine', pts: [[-40, -166], [-10, -170], [20, -170], [50, -165]], r: [7, 6], gap: 10 },
          { t: 'shape', d: 'M-62,-160 Q-58,-182 -34,-180 Q-14,-176 -18,-158 Q-40,-150 -62,-160 Z' },
          ...leg([[56, -128], [66, -110], [74, -96]], [5, 4]),
          { t: 'line', d: 'M74,-96 l6,8 M74,-96 l-2,10', w: 2.5 }
        ]
      },
      {
        part: 'tail',
        els: [{ t: 'spine', pts: [[-48, -164], [-90, -150], [-140, -136], [-182, -124]], r: [6.5, 2.2], gap: 9 }]
      },
      {
        part: 'legs',
        els: [
          ...leg([[-46, -152], [-62, -86], [-48, -26], [-38, -6]], [10, 8, 5.5]),
          { t: 'line', d: 'M-38,-6 L-20,-3 M-38,-6 L-56,-4', w: 4 },
          ...leg([[-26, -152], [-30, -80], [-16, -20], [0, -6]], [11, 8.5, 6]),
          { t: 'line', d: 'M0,-6 L24,-3 M0,-6 L12,-1', w: 4.5 }
        ]
      }
    ]
  },
  {
    id: 'triceratops',
    ink: 1.2,
    pieces: [
      {
        part: 'head',
        els: [
          { t: 'shape', d: 'M78,-98 C70,-150 40,-166 24,-142 C16,-122 32,-96 54,-84 Z' },
          { t: 'line', d: 'M96,-108 Q108,-130 126,-142 M88,-110 Q96,-136 112,-150', w: 5 },
          { t: 'line', d: 'M110,-96 L116,-114', w: 4 },
          { t: 'shape', d: 'M52,-84 L78,-100 L100,-106 L114,-96 L126,-76 L124,-58 L112,-62 L98,-58 L78,-58 L60,-66 Z' },
          { t: 'hole', c: [98, -82], r: 5 },
          { t: 'hole', c: [44, -128], r: 6 },
          { t: 'hole', c: [56, -112], r: 5 }
        ]
      },
      {
        part: 'body',
        els: [
          { t: 'ribs', a: [-44, -101], b: [40, -94], n: 8, len: [48, 40], w: 3.5 },
          { t: 'spine', pts: [[-56, -100], [-10, -106], [30, -100], [52, -88]], r: [5.5, 5], gap: 8 },
          { t: 'shape', d: 'M-74,-96 Q-70,-114 -48,-112 Q-30,-110 -34,-94 Q-54,-86 -74,-96 Z' },
          { t: 'shape', d: 'M28,-98 Q44,-104 50,-88 Q52,-70 40,-64 Q32,-80 28,-98 Z' }
        ]
      },
      {
        part: 'tail',
        els: [{ t: 'spine', pts: [[-62, -100], [-95, -90], [-128, -80]], r: [5, 2], gap: 7 }]
      },
      {
        part: 'legs',
        els: [
          ...leg([[-62, -94], [-62, -46], [-56, -10], [-48, -2]], [8, 6, 4]),
          ...leg([[36, -82], [34, -46], [38, -10], [46, -2]], [7, 5.5, 4]),
          ...leg([[-44, -94], [-36, -46], [-34, -10], [-24, -2]], [9, 7, 4.5]),
          ...leg([[52, -82], [56, -46], [58, -10], [66, -2]], [8, 6, 4.5])
        ]
      }
    ]
  },
  {
    id: 'stegosaurus',
    ink: 1.2,
    drawnFlip: true,
    pieces: [
      {
        part: 'head',
        els: [
          { t: 'spine', pts: [[-56, -84], [-70, -78], [-84, -76]], r: [4.5, 3.5], gap: 6 },
          { t: 'shape', d: 'M-116,-72 L-104,-80 L-88,-84 L-80,-76 L-86,-68 L-104,-66 Z' },
          { t: 'hole', c: [-94, -76], r: 2.6 }
        ]
      },
      {
        part: 'body',
        els: [
          plate(-62, -96, -114, 12),
          plate(-45, -98, -140, 18),
          plate(-25, -100, -160, 22),
          plate(-3, -102, -170, 24),
          plate(19, -102, -160, 22),
          plate(37, -100, -142, 20),
          plate(54, -96, -120, 16),
          plate(68, -90, -106, 11),
          { t: 'ribs', a: [-40, -94], b: [36, -98], n: 8, len: [46, 50], w: 3.5 },
          { t: 'spine', pts: [[-56, -86], [-20, -98], [20, -100], [52, -92]], r: [5, 5.5], gap: 8 },
          { t: 'shape', d: 'M30,-98 Q36,-112 56,-108 Q72,-100 64,-88 Q46,-84 30,-98 Z' }
        ]
      },
      {
        part: 'tail',
        els: [
          { t: 'spine', pts: [[58, -90], [86, -72], [116, -60]], r: [5, 2.2], gap: 7 },
          { t: 'line', d: 'M98,-66 L106,-90 M108,-62 L122,-82 M100,-62 L114,-44 M108,-60 L124,-46', w: 3.5 }
        ]
      },
      {
        part: 'legs',
        els: [
          ...leg([[-40, -80], [-42, -42], [-40, -8], [-48, -2]], [7, 5.5, 4]),
          ...leg([[44, -88], [42, -46], [44, -8], [34, -2]], [8, 6, 4]),
          ...leg([[-20, -78], [-16, -42], [-12, -8], [-22, -2]], [8, 6, 4.5]),
          ...leg([[60, -88], [65, -46], [62, -8], [52, -2]], [9, 7, 4.5])
        ]
      }
    ]
  },
  {
    id: 'brachiosaurus',
    ink: 2,
    pieces: [
      {
        part: 'head',
        els: [
          { t: 'spine', pts: [[112, -296], [130, -330], [150, -372], [170, -404], [182, -420]], r: [12, 8], gap: 15 },
          { t: 'shape', d: 'M166,-440 L180,-452 L200,-454 L214,-446 L240,-436 L236,-424 L206,-418 L180,-420 L168,-426 Z' },
          { t: 'hole', c: [196, -440], r: 5 },
          { t: 'hole', c: [208, -446], r: 3.5 }
        ]
      },
      {
        part: 'body',
        els: [
          { t: 'ribs', a: [-50, -262], b: [96, -292], n: 9, len: [130, 150], w: 7 },
          { t: 'spine', pts: [[-70, -250], [-20, -276], [50, -292], [112, -298]], r: [13, 14], gap: 18 },
          { t: 'shape', d: 'M-104,-240 Q-98,-272 -60,-270 Q-30,-264 -36,-236 Q-70,-224 -104,-240 Z' },
          { t: 'shape', d: 'M84,-296 Q112,-302 116,-270 Q114,-226 98,-218 Q84,-250 84,-296 Z' }
        ]
      },
      {
        part: 'tail',
        els: [{ t: 'spine', pts: [[-80, -244], [-130, -192], [-190, -140], [-240, -104]], r: [12, 4], gap: 15 }]
      },
      {
        part: 'legs',
        els: [
          ...leg([[-110, -210], [-138, -112], [-148, -26], [-128, -4]], [16, 13, 9]),
          ...leg([[50, -240], [48, -130], [50, -24], [66, -4]], [15, 12, 9]),
          ...leg([[-50, -236], [-40, -120], [-44, -22], [-22, -4]], [20, 15, 10]),
          ...leg([[100, -262], [96, -140], [96, -20], [112, -4]], [18, 14, 10])
        ]
      }
    ]
  },
  {
    id: 'archaeopteryx',
    ink: 0.45,
    pieces: [
      {
        part: 'head',
        els: [
          { t: 'spine', pts: [[18, -35], [22, -42], [27, -47]], r: [1.6, 1.4], gap: 2.4 },
          { t: 'shape', d: 'M24,-50 L30,-56 L40,-57 L56,-52 L42,-48.5 L30,-45 Z' },
          { t: 'line', d: 'M44,-50 l0.8,1.6 M47,-50.4 l0.8,1.6 M50,-51 l0.8,1.4', w: 0.6 },
          { t: 'hole', c: [37, -52.5], r: 2 }
        ]
      },
      {
        part: 'body',
        els: [
          { t: 'line', d: 'M8,-66 Q-2,-56 -6,-46 M0,-70 Q-10,-60 -14,-50 M-8,-74 Q-18,-64 -22,-56 M-16,-77 Q-24,-70 -28,-62 M16,-62 Q8,-52 6,-44', w: 1 },
          { t: 'ribs', a: [-8, -31], b: [14, -34], n: 6, len: [11, 13], w: 1.1 },
          { t: 'spine', pts: [[-10, -30], [4, -33], [18, -35]], r: [1.8, 1.8], gap: 2.6 },
          ...leg([[20, -40], [28, -58], [6, -70], [-28, -82]], [2.6, 2, 1.6]),
          { t: 'line', d: 'M6,-70 l2,-4 M6,-70 l4,-1', w: 0.8 }
        ]
      },
      {
        part: 'tail',
        els: [
          { t: 'line', d: 'M-20,-28 l-6,6 M-28,-26 l-6,6 M-36,-24 l-6,6 M-44,-22 l-6,5 M-22,-29 l-6,-4 M-30,-27 l-6,-4 M-38,-25 l-6,-4 M-46,-23 l-6,-3', w: 0.9 },
          { t: 'spine', pts: [[-12, -30], [-34, -25], [-56, -20]], r: [1.6, 0.8], gap: 2.6 }
        ]
      },
      {
        part: 'legs',
        els: [
          ...leg([[-2, -28], [2, -17], [2, -4], [12, -1]], [2.4, 1.8, 1.2]),
          ...leg([[4, -28], [10, -18], [12, -5], [22, -2]], [2.6, 2, 1.3]),
          { t: 'line', d: 'M12,-5 L4,-3 M2,-4 L-6,-2', w: 1 }
        ]
      }
    ]
  },
  {
    id: 'compsognathus',
    ink: 0.45,
    pieces: [
      {
        part: 'head',
        els: [
          { t: 'spine', pts: [[21, -38], [26, -46], [30, -53]], r: [1.4, 1.3], gap: 2.4 },
          { t: 'shape', d: 'M29,-56 Q34,-62 42,-61 L52,-56 L48,-53 L34,-51 Z' },
          { t: 'hole', c: [40, -57], r: 1.8 }
        ]
      },
      {
        part: 'body',
        els: [
          { t: 'ribs', a: [-6, -37], b: [16, -38], n: 6, len: [10, 12], w: 1 },
          { t: 'spine', pts: [[-10, -36], [5, -38], [21, -39]], r: [1.8, 1.8], gap: 2.6 },
          { t: 'shape', d: 'M-12,-35 Q-10,-41 -3,-40 Q2,-38 0,-34 Q-6,-32 -12,-35 Z' },
          ...leg([[22, -33], [24, -23], [31, -15]], [1.4, 1.2]),
          { t: 'line', d: 'M31,-15 l3,2 M31,-15 l1,3', w: 0.7 }
        ]
      },
      {
        part: 'tail',
        els: [{ t: 'spine', pts: [[-12, -36], [-35, -39], [-53, -40]], r: [1.6, 0.6], gap: 2.6 }]
      },
      {
        part: 'legs',
        els: [
          ...leg([[-4, -33], [0, -14], [2, -3]], [2.4, 1.8]),
          { t: 'line', d: 'M2,-3 L10,-1', w: 1.1 },
          ...leg([[2, -33], [12, -15], [13, -3]], [2.8, 2]),
          { t: 'line', d: 'M13,-3 L22,-1', w: 1.2 }
        ]
      }
    ]
  },
  {
    id: 'coahuilaceratops',
    ink: 1.2,
    pieces: [
      {
        part: 'head',
        els: [
          { t: 'shape', d: 'M86,-106 C76,-160 44,-170 28,-140 C22,-118 40,-98 66,-88 Z' },
          { t: 'line', d: 'M98,-104 Q108,-130 124,-156 M92,-106 Q100,-128 114,-152', w: 5 },
          { t: 'line', d: 'M118,-86 L121,-95', w: 3 },
          { t: 'shape', d: 'M66,-90 L88,-108 L104,-100 L118,-86 L130,-66 L126,-58 L110,-60 L92,-64 L74,-70 Z' },
          { t: 'hole', c: [100, -88], r: 5 },
          { t: 'hole', c: [48, -132], r: 6 },
          { t: 'hole', c: [60, -114], r: 5 }
        ]
      },
      {
        part: 'body',
        els: [
          { t: 'ribs', a: [-48, -99], b: [45, -96], n: 8, len: [46, 40], w: 3.5 },
          { t: 'spine', pts: [[-60, -98], [-10, -104], [35, -100], [66, -88]], r: [5.5, 5], gap: 8 },
          { t: 'shape', d: 'M-78,-94 Q-74,-112 -52,-110 Q-34,-108 -38,-92 Q-58,-84 -78,-94 Z' },
          { t: 'shape', d: 'M32,-98 Q48,-104 54,-88 Q56,-70 44,-64 Q36,-80 32,-98 Z' }
        ]
      },
      {
        part: 'tail',
        els: [{ t: 'spine', pts: [[-66, -96], [-100, -87], [-135, -80]], r: [5, 2], gap: 7 }]
      },
      {
        part: 'legs',
        els: [
          ...leg([[-62, -90], [-60, -45], [-55, -10], [-45, -2]], [8, 6, 4]),
          ...leg([[34, -82], [30, -45], [30, -10], [40, -2]], [7, 5.5, 4]),
          ...leg([[-40, -92], [-28, -45], [-28, -10], [-16, -2]], [9, 7, 4.5]),
          ...leg([[54, -82], [54, -45], [55, -10], [66, -2]], [8, 6, 4.5])
        ]
      }
    ]
  },
  {
    id: 'velafrons',
    ink: 1.4,
    pieces: [
      {
        part: 'head',
        els: [
          { t: 'spine', pts: [[64, -122], [80, -136], [98, -143]], r: [7, 6], gap: 10 },
          { t: 'shape', d: 'M94,-150 Q100,-168 118,-168 Q130,-162 128,-148 L150,-132 L150,-122 L120,-119 L100,-126 Z' },
          { t: 'hole', c: [114, -148], r: 5 },
          { t: 'hole', c: [140, -130], r: 3 }
        ]
      },
      {
        part: 'body',
        els: [
          { t: 'ribs', a: [-50, -144], b: [55, -134], n: 8, len: [70, 60], w: 4.5 },
          { t: 'spine', pts: [[-70, -136], [-20, -150], [30, -148], [64, -124]], r: [8, 7.5], gap: 12 },
          { t: 'shape', d: 'M-94,-130 Q-90,-152 -62,-150 Q-40,-146 -46,-126 Q-70,-118 -94,-130 Z' },
          { t: 'shape', d: 'M50,-132 Q70,-138 74,-118 Q74,-96 62,-88 Q52,-110 50,-132 Z' }
        ]
      },
      {
        part: 'tail',
        els: [{ t: 'spine', pts: [[-76, -132], [-120, -115], [-158, -102]], r: [7, 2.5], gap: 10 }]
      },
      {
        part: 'legs',
        els: [
          ...leg([[-75, -125], [-95, -60], [-100, -15], [-88, -3]], [11, 8.5, 6]),
          ...leg([[52, -110], [56, -60], [60, -10], [70, -2]], [8, 6.5, 5]),
          ...leg([[-50, -128], [-26, -64], [-30, -14], [-10, -2]], [13, 9.5, 6.5]),
          ...leg([[70, -110], [76, -60], [80, -10], [90, -2]], [9, 7, 5])
        ]
      }
    ]
  }
];

export const fossilById = (id: string) => fossils.find((f) => f.id === id);

// ---------- drawing ----------
/** A drawing primitive: a stroked path, a filled path or a circle. */
export type Prim =
  | { k: 'stroke'; d: string; w: number }
  | { k: 'fill'; d: string }
  | { k: 'dot'; c: Pt; r: number }
  | { k: 'hole'; c: Pt; r: number };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const f = (n: number) => Math.round(n * 10) / 10;

/** Points every `gap` units along a polyline, with the fraction of the way along. */
function along(pts: Pt[], gap: number): { p: Pt; t: number }[] {
  const seg = pts.slice(1).map((b, i) => Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1]));
  const total = seg.reduce((s, x) => s + x, 0);
  const out: { p: Pt; t: number }[] = [];
  for (let s = 0; s <= total + 0.01; s += gap) {
    let rest = s;
    let i = 0;
    while (i < seg.length - 1 && rest > seg[i]) rest -= seg[i++];
    const u = seg[i] ? Math.min(1, rest / seg[i]) : 0;
    out.push({ p: [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)], t: total ? s / total : 0 });
  }
  return out;
}

export function prims(els: El[]): Prim[] {
  const out: Prim[] = [];
  for (const e of els) {
    if (e.t === 'spine') {
      out.push({ k: 'stroke', d: 'M' + e.pts.map((p) => `${p[0]},${p[1]}`).join(' L'), w: Math.min(...e.r) * 0.9 });
      for (const { p, t } of along(e.pts, e.gap)) out.push({ k: 'dot', c: p, r: f(lerp(e.r[0], e.r[1], t)) });
    } else if (e.t === 'ribs') {
      for (let i = 0; i < e.n; i++) {
        const u = e.n > 1 ? i / (e.n - 1) : 0;
        const x = lerp(e.a[0], e.b[0], u);
        const y = lerp(e.a[1], e.b[1], u);
        const l = lerp(e.len[0], e.len[1], u);
        out.push({ k: 'stroke', d: `M${f(x)},${f(y)} Q${f(x + l * 0.3)},${f(y + l * 0.45)} ${f(x - l * 0.08)},${f(y + l)}`, w: e.w });
      }
    } else if (e.t === 'bone') {
      out.push({ k: 'stroke', d: `M${e.a[0]},${e.a[1]} L${e.b[0]},${e.b[1]}`, w: e.w });
      const dx = e.b[0] - e.a[0];
      const dy = e.b[1] - e.a[1];
      const n = Math.hypot(dx, dy) || 1;
      const [px, py] = [(-dy / n) * e.w * 0.32, (dx / n) * e.w * 0.32];
      for (const q of [e.a, e.b]) {
        out.push({ k: 'dot', c: [f(q[0] + px), f(q[1] + py)], r: f(e.w * 0.6) });
        out.push({ k: 'dot', c: [f(q[0] - px), f(q[1] - py)], r: f(e.w * 0.6) });
      }
    } else if (e.t === 'line') out.push({ k: 'stroke', d: e.d, w: e.w });
    else if (e.t === 'shape') out.push({ k: 'fill', d: e.d });
    else out.push({ k: 'hole', c: e.c, r: e.r });
  }
  return out;
}

/** The box around a piece [x, y, w, h], from its points (good enough for layout). */
export function pieceBox(p: Piece): [number, number, number, number] {
  const xs: number[] = [];
  const ys: number[] = [];
  for (const pr of prims(p.els)) {
    if (pr.k === 'dot' || pr.k === 'hole') {
      xs.push(pr.c[0] - pr.r, pr.c[0] + pr.r);
      ys.push(pr.c[1] - pr.r, pr.c[1] + pr.r);
    } else {
      const nums = (pr.d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
      const rel = /[a-z]/.test(pr.d.replace(/^M/, '')); // relative toe strokes: only their start points count
      for (let i = 0; i + 1 < nums.length; i += 2) {
        if (rel && i % 4 === 2) continue;
        xs.push(nums[i]);
        ys.push(nums[i + 1]);
      }
    }
  }
  const x0 = Math.min(...xs);
  const y0 = Math.min(...ys);
  return [x0, y0, Math.max(...xs) - x0, Math.max(...ys) - y0];
}

export const BONE = '#f4e8cc';
export const INK = '#6b5640';
export const HOLE = '#5a4632';

/** The skeleton as SVG markup (for scripts; the app draws the same primitives in Bones.svelte). */
export function svgOf(els: El[], ink: number, ghost = false): string {
  const ps = prims(els);
  const s: string[] = [];
  const col = ghost ? '#000' : INK;
  for (const p of ps) {
    if (p.k === 'stroke') s.push(`<path d="${p.d}" fill="none" stroke="${col}" stroke-width="${p.w + ink * 2}" stroke-linecap="round" stroke-linejoin="round"/>`);
    else if (p.k === 'fill') s.push(`<path d="${p.d}" fill="${col}" stroke="${col}" stroke-width="${ink * 2}" stroke-linejoin="round"/>`);
    else if (p.k === 'dot') s.push(`<circle cx="${p.c[0]}" cy="${p.c[1]}" r="${p.r + ink}" fill="${col}"/>`);
  }
  if (!ghost)
    for (const p of ps) {
      if (p.k === 'stroke') s.push(`<path d="${p.d}" fill="none" stroke="${BONE}" stroke-width="${p.w}" stroke-linecap="round" stroke-linejoin="round"/>`);
      else if (p.k === 'fill') s.push(`<path d="${p.d}" fill="${BONE}"/>`);
      else if (p.k === 'dot') s.push(`<circle cx="${p.c[0]}" cy="${p.c[1]}" r="${p.r}" fill="${BONE}"/>`);
      else s.push(`<circle cx="${p.c[0]}" cy="${p.c[1]}" r="${p.r}" fill="${HOLE}"/>`);
    }
  return s.join('');
}
