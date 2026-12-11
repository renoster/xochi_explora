// The painted animals of the Erdteile game (M4 part 2): sloth, giraffe, panda, kangaroo and emperor penguin as
// cut-outs in the "classic natural history" style of the other species, and the button picture (a school globe).
// Words only; nothing copies a real artwork.
// node art-src/tools/world-jobs.cjs -> D:/AI/xochi/jobs/wd-*.json, world-list.txt
const fs = require('fs');
const plate = 'classic natural history illustration, 19th century scientific plate, precise fine ink linework with delicate watercolor wash, accurate anatomy';
const neg = 'photo, photorealistic, 3d render, cgi, vector art, cartoon, anime, blurry, sepia, aged paper stains, text, letters, labels, caption, title, plate number, margin, watermark, signature, frame, border, low quality, neon, scary, horror, several animals, cropped, cut off';
const base = { template: null, out: 'D:/AI/xochi/out', steps: 32, cfg: 6.5, denoise: 1, control: 0, vae: 'sdxl-vae-fp16-fix.safetensors' };
const cut = (name, prompt, extraNeg = '', size = [1024, 1024]) => ({
  ...base, name, cutout: true, width: size[0], height: size[1], seeds: [11, 22, 33, 44],
  prompt: `${plate}, ${prompt}, the whole animal visible, isolated on a plain pure white background, no shadow, highly detailed, sharp focus`,
  negative: neg + ', background scenery, landscape, ground' + extraNeg
});
const jobs = [
  cut('wd-faultier', 'a friendly brown-throated three-toed sloth hanging upside down from a short horizontal branch by its long curved claws, shaggy greyish brown fur with a greenish tint, dark eye stripe mask and gentle smile, face turned to the viewer', ', monkey, bear'),
  cut('wd-giraffe', 'a whole reticulated giraffe standing, side view with the head turned towards the viewer, long neck, patchy orange brown coat with white lines, small ossicones, long legs', ', several giraffes, trees', [832, 1216]),
  cut('wd-panda', 'a whole giant panda sitting and holding a green bamboo stalk in its paws, black and white fur, black eye patches and ears, friendly face', ', red panda, raccoon'),
  // the first words (with a joey in the pouch) gave deer-like animals: "sitting upright, resting on its tail" is the classic kangaroo pose
  { ...cut('wd-kaenguru2', 'a whole red kangaroo in the classic pose: sitting upright on its very long hind feet, leaning back on its long thick muscular tail that lies on the ground, short front arms held in front of its chest, small head with large upright ears, reddish brown fur with a pale belly, side view', ', deer, antelope, hare, rabbit, dog, two kangaroos, joey'), seeds: [101, 202, 303, 404, 505, 606] },
  cut('wd-kaiserpinguin', 'a whole emperor penguin standing upright, front three-quarter view, black head and back, white belly, bright yellow orange patches on the neck and the side of the head, long slender beak with an orange stripe', ', several penguins, chick, ice, snow', [832, 1216]),
  cut('wd-ui-globe', 'an old school desk globe on a wooden stand with a brass half ring, the globe painted with green and ochre continents and pale blue oceans', ', planets, map, text', [1024, 1024])
];
for (const j of jobs) fs.writeFileSync(`D:/AI/xochi/jobs/${j.name}.json`, JSON.stringify(j, null, 2));
fs.writeFileSync('D:/AI/xochi/jobs/world-list.txt', jobs.map((j) => j.name).join('\n') + '\n');
console.log(jobs.length, 'jobs');
