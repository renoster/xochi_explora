// Jobs for the 6 species that bring every region to 14 (Steinbock for Oberbayern; biznaga, blue-footed booby,
// Sally Lightfoot crab, roadrunner and Cortez angelfish for Los Cabos) and the Los Cabos second screen.
// Same plate look as bonus-jobs.cjs; 6 seeds each, from words only.
// node art-src/tools/lc-jobs.cjs  -> D:/AI/xochi/jobs/lc-<id>.json + lc-list.txt
const fs = require('fs');
const vae = 'sdxl-vae-fp16-fix.safetensors';
const plate = 'classic natural history illustration, 19th century scientific nature plate, precise fine ink linework with delicate watercolor wash, accurate detail, realistic proportions';
const spNeg = 'photo, photorealistic, 3d render, cartoon, anime, blurry, text, letters, labels, watermark, signature, frame, border, cropped, background scenery, paper texture, aged paper, sepia, low quality, multiple animals, open mouth, bared teeth, blood, fangs';
const iso = 'scientifically accurate, whole subject visible from head to tail, isolated on a plain pure white background, no shadow, highly detailed, sharp focus';
const sp = (id, what, neg = '') => ({
  name: `lc-${id}`, template: null, out: 'D:/AI/xochi/out', prompt: `${plate}, ${what}, ${iso}`,
  negative: spNeg + (neg ? ', ' + neg : ''), width: 1024, height: 1024, seeds: [11, 22, 33, 44, 55, 66],
  steps: 32, cfg: 6.5, denoise: 1, control: 0, vae, cutout: true
});
const jobs = [
  sp('steinbock', 'a male Alpine ibex (Capra ibex) standing on a grey rock, side view, stocky brown-grey goat body, very long thick backward-curving horns with knobbly ridges on the front, short beard, sturdy legs with hooves, calm face', 'deer, antlers, sheep, ram, curled horns, spiral horns, chamois, two animals'),
  sp('biznaga', 'a single barrel cactus (Ferocactus peninsulae) growing from sandy ground, a fat round green barrel-shaped cactus with deep vertical ribs, many long reddish-grey spines with one hooked spine per cluster, a crown ring of orange-yellow funnel flowers on the very top', 'saguaro, tall columnar cactus, arms, pot, flowerpot, prickly pear, round paddles'),
  sp('blaufusstoelpel', 'a blue-footed booby (Sula nebouxii) standing on a rock, side view, white belly and neck, brown wings and back, long pointed grey-blue beak, pale yellow eye, big bright turquoise-blue webbed feet', 'gull, pelican, duck, penguin, orange feet, red feet, flying'),
  sp('klippenkrabbe', 'a Sally Lightfoot crab (Grapsus grapsus) seen from above at a slight angle, flat round shell bright red and orange with pale blue underside, eight long thin red legs spread out and two short red claws in front, small stalked eyes', 'lobster, shrimp, spider, hermit crab, cooked crab, plate'),
  sp('rennkuckuck', 'a greater roadrunner (Geococcyx californianus) running on the ground, side view, slender streaked brown and white bird, shaggy crest on the head, long straight bill, a small bare blue and orange skin patch behind the eye, long tail held up, long strong legs', 'pheasant, quail, cartoon, chicken, flying, blue body'),
  sp('kaiserfisch', 'a juvenile Cortez angelfish (Pomacanthus zonipectus), side view, tall flat oval body, dark navy-black with bright curved yellow and pale blue bands, small mouth, rounded fins, swimming', 'clownfish, goldfish, shark, coral, water, bubbles, rocks, straight stripes')
];
// Round 2: the ibex came out as grey engravings and the biznaga as whole cactus collections.
const round2 = [
  sp('steinbock', 'a male Alpine ibex (Capra ibex) standing on a grey rock, side view, full color watercolor, warm brown and tan fur with darker brown legs, stocky goat body, long thick backward-curving brown horns with knobbly ridges on the front, short beard, sturdy legs with hooves, calm face', 'deer, antlers, sheep, ram, curled horns, spiral horns, chamois, two animals, monochrome, grayscale, black and white, engraving, pencil drawing'),
  sp('biznaga', 'one single barrel cactus (Ferocactus peninsulae) alone in the center, a fat round green barrel-shaped cactus with deep vertical ribs, many long reddish spines with one hooked spine per cluster, a crown ring of orange-yellow funnel flowers on the very top, a little sandy ground at its base', 'saguaro, tall columnar cactus, arms, pot, flowerpot, prickly pear, round paddles, collection, many cacti, several plants, grid, specimen chart, sheet of studies, seeds, fruits')
].map((j) => ({ ...j, name: j.name.replace('lc-', 'lc2-'), seeds: [101, 202, 303, 404, 505, 606] }));
for (const j of round2) fs.writeFileSync(`D:/AI/xochi/jobs/${j.name}.json`, JSON.stringify(j, null, 2));
const scene = {
  name: 's2-loscabos', template: null, out: 'D:/AI/xochi/out', width: 1344, height: 832, seeds: [1, 2, 3, 4, 5, 6], steps: 30, cfg: 5.5,
  denoise: 1, control: 0, vae,
  prompt: 'classic 19th century natural history landscape painting of the Baja California desert coast near Cabo Pulmo, precise fine ink linework with delicate watercolor wash, a sandy desert slope with tall cardon cacti and low green shrubs on the left, dark brown granite rocks and boulders along a calm bay, a clear turquoise shallow tide pool among the rocks in the foreground, blue sea of Cortez and dry brown mountains in the background, blue sky, wide open empty foreground for animals, calm bright natural colors, highly detailed, sharp focus',
  negative: 'photo, photorealistic, 3d render, cartoon, blurry, text, letters, watermark, frame, border, people, animals, birds, fish, low quality, boats, buildings, houses, palm trees, snow'
};
for (const j of [...jobs, scene]) fs.writeFileSync(`D:/AI/xochi/jobs/${j.name}.json`, JSON.stringify(j, null, 2));
fs.writeFileSync('D:/AI/xochi/jobs/lc-list.txt', [...jobs, scene].map((j) => j.name).join('\n') + '\n');
console.log(jobs.length + 1, 'jobs');
