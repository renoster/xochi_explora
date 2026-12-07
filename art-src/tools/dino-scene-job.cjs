// The painted "Dino-Zeit" scene: a Mesozoic landscape without animals (the dinosaurs are separate cut-outs).
// Left: forest of tree ferns, cycads and monkey-puzzle conifers; middle: open fern plain where the big ones stand;
// back: a smoking volcano; right: the warm shallow lagoon with small islands (like Solnhofen in Bavaria) and a beach.
// node art-src/tools/dino-scene-job.cjs -> D:/AI/xochi/jobs/dn-scene.json
const fs = require('fs');
const plate = 'classic natural history illustration, 19th century scientific nature plate, precise fine ink linework with delicate watercolor wash, accurate detail, realistic proportions';
const neg = 'photo, photorealistic, 3d render, cgi, vector art, cartoon, anime, impressionist, loose brushstrokes, abstract, blurry, sepia, aged paper stains, text, letters, labels, caption, title, plate number, margin, watermark, signature, frame, border, people, boats, buildings, houses, animals, dinosaurs, birds, fish, low quality, neon, grass lawn, flowers, palm trees with coconuts, lava flow, fire, horse, deer, cattle, rider, dense forest in the foreground';
// round 2 (dn-scene2): the dinosaurs need open ground, so trees only frame the left and right edges
const round2 = process.argv[2] === '2' || process.argv[2] === '3';
const job = {
  name: round2 ? 'dn-scene2' : 'dn-scene', template: null, out: 'D:/AI/xochi/out',
  prompt: round2
    ? `${plate}, calm bright warm natural colors, wide panoramic view of a prehistoric Jurassic valley on a sunny day, a wide open flat sunlit meadow of low green ferns and horsetails filling the whole lower half of the picture, a few tall tree ferns and cycads on the far left edge, a tall araucaria monkey-puzzle conifer on the far right edge, a calm turquoise lagoon with small low islands and a pale sandy shore in the middle distance on the right, a blue volcano with a thin white plume of steam far away on the horizon, low green hills, soft white clouds in a light blue sky, highly detailed, sharp focus`
    : `${plate}, calm bright natural colors, wide panoramic view of a prehistoric Jurassic landscape on a sunny day, a dense forest of tall tree ferns, cycads and araucaria monkey-puzzle conifers on the whole left third, a wide open flat plain covered with low green ferns and horsetails in the middle, a distant blue volcano with a thin plume of white steam on the horizon, a calm warm shallow turquoise lagoon with small low islands on the right side, a pale sandy beach curving along the lagoon in the lower right, soft white clouds in a light blue sky, a sandy path at the bottom left, highly detailed, sharp focus`,
  negative: neg, width: 1344, height: 832, seeds: [101, 202, 303, 404, 505, 606, 707, 808],
  steps: 32, cfg: 6.5, denoise: 1, control: 0, vae: 'sdxl-vae-fp16-fix.safetensors'
};
// round 3 (dn-scene3): img2img over the drawn DinoBg (screenshot D:/AI/xochi/dn-template.png), so the open
// fern plain in front stays free for the dinosaurs
if (process.argv[2] === '3') Object.assign(job, { name: 'dn-scene3', template: 'D:/AI/xochi/dn-template.png', denoise: 0.72, prompt: job.prompt });
fs.writeFileSync(`D:/AI/xochi/jobs/${job.name}.json`, JSON.stringify(job, null, 2));
console.log(job.name);
