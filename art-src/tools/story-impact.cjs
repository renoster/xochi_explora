// Asteroid story, picture 3 ("Plumps! Er fiel ins Meer"): from words alone SDXL painted only a calm coast.
// So a rough pale dust column is drawn onto the horizon of st-impact-44 and the whole picture is gently
// repainted (spots2 method, docs/ai-art.md).
// node art-src/tools/story-impact.cjs -> D:/AI/xochi/st-impact-sketch.png, jobs/st-impact2.json
const fs = require('fs');
const sharp = require('../../node_modules/sharp');
const src = 'D:/AI/xochi/out/st-impact-44.png';
(async () => {
  const { width: W, height: H } = await sharp(src).metadata();
  const cx = W * 0.28, base = H * 0.715; // standing on the horizon, left of the palms
  const puffs = [];
  const add = (x, y, r, c) => puffs.push(`<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(0)}" fill="${c}"/>`);
  // a broad billowing dust bank like a giant thunderhead (not a mushroom): wide at the bottom, round top
  const cols = ['#b9ae9f', '#c8bfb2', '#a99e90', '#d3cbc0'];
  let n = 0;
  for (let row = 0; row < 7; row++) {
    const y = base - row * H * 0.075;
    const half = W * (0.17 - row * 0.018);
    for (let x = cx - half; x <= cx + half; x += W * 0.045) add(x, y - ((n * 37) % 11), W * (0.045 + ((n * 13) % 5) * 0.004), cols[n++ % 4]);
  }
  add(cx, base - H * 0.52, W * 0.06, '#d8d0c4');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><filter id="b"><feGaussianBlur stdDeviation="6"/></filter></defs><g filter="url(#b)" opacity="0.92">${puffs.join('')}</g></svg>`;
  await sharp(src).composite([{ input: Buffer.from(svg) }]).png().toFile('D:/AI/xochi/st-impact-sketch.png');
  const plate = 'classic natural history illustration, 19th century scientific nature plate, precise fine ink linework with delicate watercolor wash, accurate detail';
  const job = {
    name: 'st-impact2', template: 'D:/AI/xochi/st-impact-sketch.png', out: 'D:/AI/xochi/out',
    prompt: `${plate}, wide panoramic view of a calm prehistoric tropical sea from a quiet green coast with palms, far away on the horizon a huge billowing tower of grey and brown dust clouds rises from the sea high into the sky, like a giant thunderstorm cloud, calm water in front, highly detailed, sharp focus`,
    negative: 'photo, photorealistic, 3d render, cartoon, anime, blurry, sepia, text, letters, caption, watermark, signature, frame, border, people, boats, buildings, fire, flames, lava, explosion, red sky, nuclear, dinosaurs, animals',
    width: 1344, height: 832, seeds: [1, 2, 3, 4, 5, 6], steps: 32, cfg: 6.5, denoise: 0.6, control: 0,
    vae: 'sdxl-vae-fp16-fix.safetensors'
  };
  fs.writeFileSync(`D:/AI/xochi/jobs/${job.name}.json`, JSON.stringify(job, null, 2));
  console.log(job.name);
})();
