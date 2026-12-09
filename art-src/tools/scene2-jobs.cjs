// Second screens for Oberbayern and Cancún (the bonus species do not fit on the first screen): same watercolour plate look as the first scenes.
// node art-src/tools/scene2-jobs.cjs  -> D:/AI/xochi/jobs/s2-<id>.json
const fs = require('fs');
const base = { template: null, out: 'D:/AI/xochi/out', width: 1344, height: 832, seeds: [1, 2, 3, 4, 5, 6], steps: 30, cfg: 5.5, denoise: 1, control: 0, vae: 'sdxl-vae-fp16-fix.safetensors' };
const neg = 'photo, photorealistic, 3d render, cartoon, blurry, text, letters, watermark, frame, border, people, animals, birds, butterflies, low quality, boats, buildings, ruins, pyramid';
const jobs = [
  { name: 's2-oberbayern', prompt: 'classic 19th century natural history landscape painting of the Bavarian Alps high meadow, precise fine ink linework with delicate watercolor wash, steep green alpine meadow with grey limestone rocks and boulders in the foreground, a few small spruce trees and dwarf pines, high snowy rocky peaks in the background, blue sky with soft white clouds, a small clear mountain stream, wide open empty foreground for animals, calm bright natural colors, highly detailed, sharp focus', negative: neg },
  { name: 's2-cancun', prompt: 'classic 19th century natural history landscape painting of the Yucatan jungle, precise fine ink linework with delicate watercolor wash, a round cenote, a clear turquoise-blue sinkhole pool inside a limestone cave opening with hanging tree roots and vines, lush green tropical jungle trees around it, flat limestone rock edge and open jungle floor in the foreground, soft light shafts, wide open empty foreground for animals, calm bright natural colors, highly detailed, sharp focus', negative: neg + ', ocean, beach, sea' }
];
for (const j of jobs) fs.writeFileSync(`D:/AI/xochi/jobs/${j.name}.json`, JSON.stringify({ ...base, ...j }, null, 2));
fs.writeFileSync('D:/AI/xochi/jobs/s2-list.txt', jobs.map((j) => j.name).join('\n') + '\n');
