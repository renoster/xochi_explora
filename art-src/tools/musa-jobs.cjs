// The painted pictures of the MUSA story in Cancún ("Das Museum unter Wasser", src/games/Story.svelte),
// plus the coral icon for its button. All from words only, and generic: plain statues of people, no copy
// of a real MUSA artwork. Calm on purpose: no broken corals in close-up, nothing creepy about the statues.
// node art-src/tools/musa-jobs.cjs -> D:/AI/xochi/jobs/mu-*.json, ui-coral.json, musa-list.txt
const fs = require('fs');
const plate = 'classic natural history illustration, 19th century scientific nature plate, precise fine ink linework with delicate watercolor wash, accurate detail';
const neg = 'photo, photorealistic, 3d render, cgi, vector art, cartoon, anime, blurry, sepia, aged paper stains, text, letters, labels, caption, title, plate number, margin, watermark, signature, frame, border, low quality, neon, blood, skull, dead fish, scary, creepy, horror, zombie, ghost, dark, sharks with teeth';
const sea = 'wide panoramic underwater view in the clear turquoise Caribbean sea off Cancún, white sandy seabed, soft sunbeams from the surface';
const statues = 'rows of life-size simple statues of ordinary people standing calmly on the sand, plain grey stone';
const scene = (name, prompt, extraNeg = '') => ({
  name, template: null, out: 'D:/AI/xochi/out', prompt: `${plate}, ${prompt}, highly detailed, sharp focus`,
  negative: neg + extraNeg, width: 1344, height: 832, seeds: [11, 22, 33, 44, 55, 66],
  steps: 32, cfg: 6.5, denoise: 1, control: 0, vae: 'sdxl-vae-fp16-fix.safetensors'
});
// with a layout sketch (art-src/tools/musa-sketch.cjs): SDXL alone paints beaches full of people, never statues
const sketched = (name, template, prompt, extraNeg = '') => ({
  ...scene(name, prompt, extraNeg), template, control: 0.65, controlEnd: 0.6, seeds: [101, 202, 303, 404, 505, 606]
});
const jobs = [
  // 2: the natural reef, loved by very many visitors: snorkelers float above it
  scene('mu-crowd', `${sea}, a colorful natural coral reef with elkhorn corals, brain corals and sea fans, many snorkelers in a crowd floating at the water surface above the reef seen from below, many legs and fins`, ', statues, sharks, whales'),
  // 3: the idea: statues made on land, in a sunny workshop yard
  scene('mu-workshop', `sunny open workshop courtyard in Mexico, ${statues}, made of light grey cement, freshly made, buckets and simple tools, palm trees and blue sky`, ', water, fish, workers, painters, people'),
  // 4: the statues on the sea floor, still bare
  scene('mu-bare', `${sea}, ${statues}, clean bare grey cement, nothing growing on them yet, a few small fish swimming by`, ', corals on statues, divers, snorkelers'),
  // 5: first algae and small corals grow on them, the first little fish move in
  scene('mu-grow', `${sea}, ${statues}, covered with a thin layer of green algae and the first small round coral colonies and sponges, small groups of little yellow and blue fish around them`, ', divers, snorkelers'),
  // 6 and 7: today: a new reef, the statues overgrown with colorful corals, full of fish
  scene('mu-reef', `${sea}, ${statues}, completely overgrown with colorful corals, purple sea fans, orange and yellow sponges, schools of bright reef fish swimming around them, a lively new reef, cheerful`, ', divers, snorkelers'),
  // the same, drawn after the layout sketches: one crowd of statues, first bare, then growing, then a reef
  sketched('mu2-workshop', 'D:/AI/xochi/sk-musa-yard.png', `sunny open workshop courtyard in Mexico, ${statues}, made of light grey cement, freshly finished sculptures, palm trees and blue sky`, ', water, fish, living people, workers'),
  sketched('mu2-bare', 'D:/AI/xochi/sk-musa-sea.png', `underwater sculpture park, ${sea}, ${statues}, clean bare grey cement sculptures under water, nothing growing on them yet`, ', living people, divers, snorkelers, corals on statues, beach, sky'),
  sketched('mu2-grow', 'D:/AI/xochi/sk-musa-sea.png', `underwater sculpture park, ${sea}, ${statues}, grey cement sculptures under water partly covered with green algae and the first small round corals and sponges, small groups of little yellow and blue fish`, ', living people, divers, snorkelers, beach, sky'),
  sketched('mu2-reef', 'D:/AI/xochi/sk-musa-sea.png', `underwater sculpture park, ${sea}, ${statues}, sculptures under water completely overgrown with colorful corals, purple sea fans, orange and yellow sponges, schools of bright reef fish around them, a lively new reef, cheerful`, ', living people, divers, snorkelers, beach, sky')
];
// the diving mask came out as gas masks; a coral branch says "reef" just as well
const icon = {
  name: 'ui-coral', template: null, out: 'D:/AI/xochi/out',
  prompt: `${plate}, a single small branching coral, bright orange, isolated on plain white background, centered, simple`,
  negative: neg + ', fish, water, rocks, many objects, background scenery', width: 1024, height: 1024,
  seeds: [1, 2, 3, 4, 5, 6], steps: 30, cfg: 6.5, denoise: 1, control: 0, cutout: true, vae: 'sdxl-vae-fp16-fix.safetensors'
};
for (const j of [...jobs, icon]) fs.writeFileSync(`D:/AI/xochi/jobs/${j.name}.json`, JSON.stringify(j, null, 2));
fs.writeFileSync('D:/AI/xochi/jobs/musa-list.txt', [...jobs, icon].map((j) => j.name).join('\n') + '\n');
console.log(jobs.length + 1, 'jobs');
