// Renders the drawn artwork to PNG, as layout / pose templates for AI painting (see docs/ai-art.md).
//   node scripts/render-bg.mjs oberbayern D:/AI/xochi/ob-layout.png 1280     scene background, no species
//   node scripts/render-bg.mjs species:eisvogel D:/AI/xochi/eisvogel.png 1024  one species, square, on white
import { createServer } from 'vite';
import sharp from 'sharp';

const [what = 'oberbayern', out = `${what.replace(':', '-')}.png`, width = '1600'] = process.argv.slice(2);
const names = { oberbayern: 'OberbayernBg', cancun: 'CancunBg', loscabos: 'LosCabosBg' };
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { render } = await vite.ssrLoadModule('svelte/server');
  let svg;
  if (what.startsWith('species:')) {
    const id = what.slice(8);
    const { art, frame } = await vite.ssrLoadModule('/src/species/art/index.ts');
    const { body } = render(art[id]);
    const [x, y, s] = frame(id, 0.08).split(' ').map(Number);
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${s} ${s}" width="1024" height="1024"><rect x="${x}" y="${y}" width="${s}" height="${s}" fill="#fff"/>${body}</svg>`;
  } else {
    const { default: Bg } = await vite.ssrLoadModule(`/src/scenes/bg/${names[what]}.svelte`);
    const { body, head } = render(Bg);
    const style = head.match(/<style[^>]*>[\s\S]*?<\/style>/g)?.join('') ?? '';
    // Animated decorations (butterflies) have no resting place in a still picture.
    const still = body.replace(/<g class="fly[^"]*"[\s\S]*?<\/g>\s*<\/g>/g, '');
    svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="1600" height="1000">${style}${still}</svg>`;
  }
  await sharp(Buffer.from(svg.replace(/<!--[\s\S]*?-->/g, ''))).resize(Number(width)).png().toFile(out);
  console.log(`${out} (${width} px wide)`);
} finally {
  await vite.close();
}
