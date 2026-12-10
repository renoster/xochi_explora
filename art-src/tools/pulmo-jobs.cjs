// The painted pictures of the Cabo Pulmo story in Los Cabos ("Das Meer ruht sich aus", src/games/Story.svelte),
// plus the fish icon for its button. All from words only. Calm on purpose: no nets full of fish, no dead fish.
// node art-src/tools/pulmo-jobs.cjs -> D:/AI/xochi/jobs/pm-*.json, ui-fish.json, pulmo-list.txt
const fs = require('fs');
const plate = 'classic natural history illustration, 19th century scientific nature plate, precise fine ink linework with delicate watercolor wash, accurate detail';
const neg = 'photo, photorealistic, 3d render, cgi, vector art, cartoon, anime, blurry, sepia, aged paper stains, text, letters, labels, caption, title, plate number, margin, watermark, signature, frame, border, low quality, neon, dead fish, bones, skull, blood, fishing net, hooks, scary, horror, divers, people';
const sea = 'wide panoramic underwater view of a shallow coral reef in the Sea of Cortez, golden brown and ochre hard corals on dark rocks, sandy patches, clear turquoise water, soft sunbeams from the surface';
const scene = (name, prompt, extraNeg = '') => ({
  name, template: null, out: 'D:/AI/xochi/out', prompt: `${plate}, ${prompt}, highly detailed, sharp focus`,
  negative: neg + extraNeg, width: 1344, height: 832, seeds: [11, 22, 33, 44, 55, 66],
  steps: 32, cfg: 6.5, denoise: 1, control: 0, vae: 'sdxl-vae-fp16-fix.safetensors'
});
const jobs = [
  // 2: long ago, the reef was full of fish
  scene('pm-full', `${sea}, swarming with very many colorful reef fish, big schools of silver and yellow fish, groupers, angelfish, lively and rich`, ', sharks, whales, turtles'),
  // 3: almost empty: the same reef, quiet, only two small fish
  scene('pm-empty', `${sea}, quiet and almost empty, only two small grey fish, pale washed out colors, still water, a little sad but calm`, ', many fish, schools of fish, sharks, turtles, colorful'),
  // 4: the boats rest on the beach of the little village
  scene('pm-rest', 'wide panoramic view of a quiet sandy beach of a tiny Mexican fishing village in Baja California at morning, three small white wooden fishing boats pulled up and resting on the sand, a few simple low houses with palm roofs, dry desert hills and cardon cacti behind, calm turquoise sea, peaceful', ', fish, nets, big ships, city, hotels, cars'),
  // 5: the small ones come back: young fish among the corals
  scene('pm-small', `${sea}, little groups of small young colorful fish returning among the corals, a few tiny striped yellow and blue juvenile fish, hopeful and gentle`, ', sharks, big fish, turtles, whales'),
  // 6: the big ones come back: groupers, a school of jacks, a sea turtle, a ray
  scene('pm-big', `${sea}, big fish returning, two large spotted groupers, a big silver school of jacks swirling, a green sea turtle swimming, a ray gliding over the sand, majestic and calm`, ', sharks with open mouth, teeth, whales, dolphins'),
];
const icon = {
  name: 'ui-fish', template: null, out: 'D:/AI/xochi/out',
  prompt: `${plate}, a single small round reef fish, side view, bright yellow and dark blue stripes, isolated on plain white background, centered, simple`,
  negative: neg + ', coral, water, bubbles, many fish, background scenery', width: 1024, height: 1024,
  seeds: [1, 2, 3, 4, 5, 6], steps: 30, cfg: 6.5, denoise: 1, control: 0, cutout: true, vae: 'sdxl-vae-fp16-fix.safetensors'
};
for (const j of [...jobs, icon]) fs.writeFileSync(`D:/AI/xochi/jobs/${j.name}.json`, JSON.stringify(j, null, 2));
fs.writeFileSync('D:/AI/xochi/jobs/pulmo-list.txt', [...jobs, icon].map((j) => j.name).join('\n') + '\n');
console.log(jobs.length + 1, 'jobs');
