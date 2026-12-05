// Shared by scripts/paint-export.mjs and scripts/xochi-export.mjs.
import sharp from 'sharp';

/** Make paper-white pixels connected to the transparent outside transparent, and drop faint alpha.
 *  trim false: keep the full canvas (for layers that must stay on top of each other). */
export async function clean(file, flip, trim = true) {
  let img = sharp(file).ensureAlpha();
  if (flip) img = img.flop();
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const { width: W, height: H } = info;
  const a = (i) => data[i * 4 + 3];
  const paper = (i) => Math.min(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]) > 212;
  const seen = new Uint8Array(W * H);
  const queue = [];
  for (let i = 0; i < W * H; i++) if (a(i) < 24) { seen[i] = 1; queue.push(i); }
  while (queue.length) {
    const i = queue.pop();
    const x = i % W, y = (i - x) / W;
    for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1]) {
      if (j < 0 || seen[j]) continue;
      if (a(j) < 24 || paper(j)) { seen[j] = 1; queue.push(j); }
    }
  }
  for (let i = 0; i < W * H; i++) if (seen[i]) data[i * 4 + 3] = 0;
  if (!trim) return sharp(data, { raw: info }).png().toBuffer();
  // trim to the picture
  return sharp(await sharp(data, { raw: info }).png().toBuffer()).trim({ threshold: 0 }).png().toBuffer();
}
