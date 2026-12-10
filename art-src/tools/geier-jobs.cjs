// The painted pictures of the Bartgeier story in Oberbayern ("Der Bartgeier kommt zurück", src/games/Story.svelte),
// plus the feather icon for its button. All from words only. Calm on purpose: no hunters, no guns, no traps.
// SDXL cannot paint a bearded vulture (asked for one it paints songbirds and crows), so all pictures are without
// vultures; Story.svelte flies the species painting itself over them. Picks: empty 22 (past), 44 (sky without
// vultures), 33 (learning to fly), 55 (today); chick 11; niche2 55; icon feather 1.
// node art-src/tools/geier-jobs.cjs -> D:/AI/xochi/jobs/gy-*.json, ui-feather.json, geier-list.txt
const fs = require('fs');
const plate = 'classic natural history illustration, 19th century scientific nature plate, precise fine ink linework with delicate watercolor wash, accurate detail';
const neg = 'photo, photorealistic, 3d render, cgi, vector art, cartoon, anime, blurry, sepia, aged paper stains, text, letters, labels, caption, title, plate number, margin, watermark, signature, frame, border, low quality, neon, blood, skull, dead animal, carcass, scary, horror, people, hunters, guns, buildings, cars';
const alps = 'wide panoramic view of the Bavarian Alps near Berchtesgaden, steep grey limestone peaks with patches of snow, green alpine meadows and dark spruce forest in the valley';
const scene = (name, prompt, extraNeg = '') => ({
  name, template: null, out: 'D:/AI/xochi/out', prompt: `${plate}, ${prompt}, highly detailed, sharp focus`,
  negative: neg + extraNeg, width: 1344, height: 832, seeds: [11, 22, 33, 44, 55, 66],
  steps: 32, cfg: 6.5, denoise: 1, control: 0, vae: 'sdxl-vae-fp16-fix.safetensors'
});
const jobs = [
  // 2, 3, 6 and 7: the empty sky over the mountains (dimmed on page 3, sunny on page 7 with the animals in front)
  scene('gy-empty', `${alps}, wide empty clear sky, quiet and calm, soft morning light`, ', birds, animals, clouds of birds'),
  // 4: a fluffy chick in a nest, raised with care
  scene('gy-chick', 'close view of a large nest of sticks and wool on a rock ledge, one fluffy pale grey downy bearded vulture chick sitting in the nest, big dark eyes, cute and gentle, warm soft light, rock wall behind', ', adult birds, eggs, many chicks, eagle'),
  // 5: the rock niche in the Klausbachtal, with an empty nest; two vultures fly towards it
  scene('gy-niche2', 'a large shallow cave niche in a steep limestone cliff high above a green forested alpine valley, a large empty nest of branches and wool inside the niche, a small grey stone ledge in front, wide view down into the valley, calm', ', orange birds, adult birds, eagle, owl, birds, bird, crow, raven, animals'),
];
const icon = {
  name: 'ui-feather', template: null, out: 'D:/AI/xochi/out',
  prompt: `${plate}, a single long bird feather, dark grey and rusty orange, diagonal, isolated on plain white background, centered, simple`,
  negative: neg + ', bird, many feathers, quill pen, ink pot, background scenery', width: 1024, height: 1024,
  seeds: [1, 2, 3, 4, 5, 6], steps: 30, cfg: 6.5, denoise: 1, control: 0, cutout: true, vae: 'sdxl-vae-fp16-fix.safetensors'
};
for (const j of [...jobs, icon]) fs.writeFileSync(`D:/AI/xochi/jobs/${j.name}.json`, JSON.stringify(j, null, 2));
fs.writeFileSync('D:/AI/xochi/jobs/geier-list.txt', [...jobs, icon].map((j) => j.name).join('\n') + '\n');
console.log(jobs.length + 1, 'jobs');
