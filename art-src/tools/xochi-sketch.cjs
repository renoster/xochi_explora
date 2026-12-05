// Renders the drawn Xochi (src/ui/Xochi.svelte) as a still on white: the template for the painted Xochi.
// node art-src/tools/xochi-sketch.cjs  -> D:/AI/xochi/xochi-sketch.png (1024 x 1024)
const fs = require('fs');
const sharp = require('sharp');
const src = fs.readFileSync('src/ui/Xochi.svelte', 'utf8');
let svg = src.slice(src.indexOf('<svg'), src.indexOf('</svg>') + 6)
  .replace(/<ellipse class="mouth-open"[^>]*\/>/, '')
  .replace(/<g class="zzz"[\s\S]*?<\/g>/, '')
  .replace(/class="[^"]*"/g, '').replace(/role="img" aria-label="Xochi"/, '')
  .replace(/#6bbf59/g, '#9a6a3f').replace(/#4c9a3f/g, '#6e4526').replace(/#ffd34d/g, '#c9a24a')
  .replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="630"');
(async () => {
  const fig = await sharp(Buffer.from(svg)).png().toBuffer();
  await sharp({ create: { width: 1024, height: 1024, channels: 3, background: '#ffffff' } })
    .composite([{ input: fig, left: 62, top: 200 }]).png().toFile('D:/AI/xochi/xochi-sketch.png');
})();
