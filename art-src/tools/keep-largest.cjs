// Keeps only the largest connected blob of a cut-out PNG (removes stray bits like the caterpillar next to the Apollo butterfly).
// node art-src/tools/keep-largest.cjs in.png out.png
const sharp = require('C:/Users/wolfg/OneDrive/Programmieren/Claude_Code/xochi_explora/node_modules/sharp');
(async () => {
  const { data, info } = await sharp(process.argv[2]).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info, n = w * h, lab = new Int32Array(n), sizes = [0];
  const on = (i) => data[i * 4 + 3] > 40;
  let next = 1;
  for (let s = 0; s < n; s++) {
    if (lab[s] || !on(s)) continue;
    let size = 0; const st = [s]; lab[s] = next;
    while (st.length) {
      const i = st.pop(); size++;
      const x = i % w, y = (i / w) | 0;
      for (const j of [x > 0 && i - 1, x < w - 1 && i + 1, y > 0 && i - w, y < h - 1 && i + w]) {
        if (j !== false && !lab[j] && on(j)) { lab[j] = next; st.push(j); }
      }
    }
    sizes[next++] = size;
  }
  let best = 1; for (let k = 1; k < next; k++) if (sizes[k] > sizes[best]) best = k;
  for (let i = 0; i < n; i++) if (lab[i] !== best) data[i * 4 + 3] = 0;
  await sharp(data, { raw: { width: w, height: h, channels: 4 } }).png().toFile(process.argv[3]);
  console.log('blobs', next - 1, 'kept', sizes[best]);
})();
