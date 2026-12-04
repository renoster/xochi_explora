// node compose.cjs puddle=1 chapel=1 village=2 [moorb=3]   -> out/ob404-composed.png
// Starts from the clean scene (ob404-river-9) and lays each chosen spot in through its softened mask,
// then draws a fine maypole by hand (the model only made a floating stub).
const sharp = require('C:/Users/wolfg/OneDrive/Programmieren/Claude_Code/xochi_explora/node_modules/sharp');
(async () => {
  const layers = [];
  for (const arg of process.argv.slice(2)) {
    const [k, seed] = arg.split('=');
    const file = `D:/AI/xochi/out/spot2-${k}-${seed}.png`;
    const { width, height } = await sharp(file).metadata();
    const alpha = await sharp(`D:/AI/xochi/masks/s2-${k}.png`).greyscale().blur(8).raw().toBuffer();
    const rgb = await sharp(file).removeAlpha().raw().toBuffer();
    layers.push({ input: await sharp(rgb, { raw: { width, height, channels: 3 } }).joinChannel(alpha, { raw: { width, height, channels: 1 } }).png().toBuffer() });
  }
  const bands = Array.from({ length: 9 }, (_, i) => {
    const y = 518 + i * 6.2;
    return `<path d="M708.8 ${y + 2.6} L711.4 ${y} L711.4 ${y + 2.8} L708.8 ${y + 5.4} Z" fill="#3d6fb0"/>`;
  }).join('');
  const pole = `<svg xmlns="http://www.w3.org/2000/svg" width="1344" height="832">
    <rect x="708.8" y="508" width="2.6" height="66" fill="#f1efe8"/>${bands}
    <rect x="711" y="508" width="0.6" height="66" fill="#9aa2a8" opacity="0.6"/>
    <ellipse cx="710.1" cy="512" rx="5" ry="1.6" fill="#476b35"/>
    <path d="M710.1 508 L710.1 502" stroke="#476b35" stroke-width="1.6"/>
    <ellipse cx="710.1" cy="575" rx="5" ry="1.2" fill="#4a5a34" opacity="0.5"/></svg>`;
  layers.push({ input: await sharp(Buffer.from(pole)).blur(0.4).png().toBuffer() });
  await sharp('D:/AI/xochi/out/ob404-river-9.png').composite(layers).png().toFile('D:/AI/xochi/out/ob404-composed.png');
  await sharp('D:/AI/xochi/out/ob404-composed.png').extract({ left: 560, top: 400, width: 600, height: 340 }).resize(1200).jpeg().toFile('D:/AI/xochi/out/check-composed.jpg');
  console.log('out/ob404-composed.png');
})();
