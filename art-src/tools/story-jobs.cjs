// The painted pictures of the asteroid story in Dino-Zeit ("Der Stein aus dem Weltall", src/games/Story.svelte),
// plus the comet icon for its button. All from words only. Calm on purpose: no fire, no lava, no animals in danger.
// node art-src/tools/story-jobs.cjs -> D:/AI/xochi/jobs/st-*.json, ui-comet.json
const fs = require('fs');
const plate = 'classic natural history illustration, 19th century scientific nature plate, precise fine ink linework with delicate watercolor wash, accurate detail';
const neg = 'photo, photorealistic, 3d render, cgi, vector art, cartoon, anime, blurry, sepia, aged paper stains, text, letters, labels, caption, title, plate number, margin, watermark, signature, frame, border, people, boats, ships, buildings, houses, city, low quality, neon, fire, flames, lava, explosion, burning, smoke from fire, skull, bones, dead animals, scary, horror';
const scene = (name, prompt, extraNeg = '') => ({
  name, template: null, out: 'D:/AI/xochi/out', prompt: `${plate}, ${prompt}, highly detailed, sharp focus`,
  negative: neg + extraNeg, width: 1344, height: 832, seeds: [11, 22, 33, 44, 55, 66],
  steps: 32, cfg: 6.5, denoise: 1, control: 0, vae: 'sdxl-vae-fp16-fix.safetensors'
});
const jobs = [
  // 2: the stone from space, seen from a calm prehistoric coast at dusk
  scene('st-meteor', 'wide panoramic view of a calm prehistoric tropical sea coast at dusk, low green shore with cycads and tree ferns on the left, calm turquoise sea, a soft orange and violet evening sky with the first stars, one bright white meteor with a long glowing tail high in the sky crossing diagonally, peaceful', ', dinosaurs, animals, birds, moon, planets, many meteors'),
  // 3: where it fell: a tall white cloud far away over the sea, seen from a safe distance
  scene('st-impact', 'wide panoramic view of a calm prehistoric tropical sea seen from a quiet green coast with tree ferns, far away on the distant horizon over the sea a huge tall billowing column of pale grey and white dust cloud rises into a warm sky, the foreground calm and peaceful', ', dinosaurs, animals, birds, mushroom cloud, nuclear, red sky'),
  // 4/5: dust hides the sun: dim, grey, cold, plants droop
  scene('st-dark', 'wide panoramic view of a quiet prehistoric fern valley under a thick grey hazy dusty sky, the sun only a faint pale disk behind the haze, dim cold bluish grey light, drooping brown ferns and bare cycads, a few patches of frost on the ground, still and quiet, muted colors', ', dinosaurs, animals, birds, snow storm, people, night city'),
  // 6: the sun comes back; small feathered ground birds pecking seeds
  scene('st-dawn', 'wide panoramic view of a prehistoric fern valley in the morning as the sun breaks through thinning grey clouds, warm golden sunbeams, fresh young green fern shoots sprouting from the ground, in the foreground three small brown feathered ground birds like quails pecking seeds on the ground, hopeful and gentle', ', dinosaurs, big animals, parrots, chickens, eagle, owl'),
];
const icon = {
  name: 'ui-comet', template: null, out: 'D:/AI/xochi/out',
  prompt: `${plate}, a single small round grey space rock meteor with a soft glowing white and pale yellow tail streaking diagonally, isolated on plain white background, centered, simple`,
  negative: neg + ', planet, moon, sun, landscape, ground, sky background, many stars', width: 1024, height: 1024,
  seeds: [1, 2, 3, 4, 5, 6], steps: 30, cfg: 6.5, denoise: 1, control: 0, cutout: true, vae: 'sdxl-vae-fp16-fix.safetensors'
};
for (const j of [...jobs, icon]) {
  fs.writeFileSync(`D:/AI/xochi/jobs/${j.name}.json`, JSON.stringify(j, null, 2));
  console.log(j.name);
}
