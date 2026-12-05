// Writes the ComfyUI jobs for the painted Cancún and Los Cabos scenes and their 16 species
// to D:/AI/xochi/jobs/*.json plus D:/AI/xochi/jobs/mx-list.txt. Run them with scripts/ai-paint.mjs (docs/ai-art.md).
const fs = require('fs');
const OUT = 'D:/AI/xochi/out';
const vae = 'sdxl-vae-fp16-fix.safetensors';
const plate = 'classic natural history illustration, 19th century scientific nature plate, precise fine ink linework with delicate watercolor wash, accurate detail, realistic proportions';
const sceneNeg = 'photo, photorealistic, 3d render, cgi, vector art, cartoon, anime, impressionist, loose brushstrokes, abstract, blurry, sepia, aged paper stains, text, letters, labels, caption, title, plate number, margin, watermark, signature, frame, border, people, boats, buildings in the foreground, animals, birds, fish, whales, low quality, neon';
const spNeg = 'photo, photorealistic, 3d render, cartoon, anime, blurry, text, letters, labels, watermark, signature, frame, border, cropped, background scenery, paper texture, aged paper, sepia, low quality, multiple animals';
const iso = 'scientifically accurate, whole subject visible, isolated on a plain pure white background, no shadow, highly detailed, sharp focus';

const scene = (name, what) => ({
  name, template: null, out: OUT, prompt: `${plate}, calm bright natural colors, ${what}, highly detailed, sharp focus`,
  negative: sceneNeg, width: 1344, height: 832, seeds: [101, 202, 303, 404, 505, 606, 707, 808],
  steps: 32, cfg: 6.5, denoise: 1, control: 0, vae
});
const sp = (id, what, neg = '') => ({
  name: `sp-${id}`, template: null, out: OUT, prompt: `${plate}, ${what}, ${iso}`,
  negative: spNeg + (neg ? ', ' + neg : ''), width: 1024, height: 1024, seeds: [11, 22, 33, 44, 55, 66],
  steps: 32, cfg: 6.5, denoise: 1, control: 0, vae, cutout: true
});

const jobs = [
  scene('cc-scene', 'wide panoramic view of the Mexican Caribbean coast of Yucatan on a sunny day, dense lush green tropical jungle with tall trees, palms and big leaves on the whole left third, the grey stone ruin of a small ancient Maya temple half hidden in the jungle in the middle distance, a calm shallow lagoon with green mangroves in the center, a bright white sand beach curving across the right half, the clear turquoise Caribbean sea with lighter shallow water over the reef filling the lower right corner and the horizon, soft white clouds in a light blue sky, a sandy jungle path at the bottom left'),
  scene('lc-scene', 'wide panoramic view of the coast at Cabo San Lucas in Baja California, Mexico, on a sunny day, rocky golden-brown desert hills with tall cardon cacti and dry shrubs on the whole left third, a natural granite rock arch standing in the sea on the right side, a pale golden sand beach in the middle, flat dark rocks at the waterline on the right, the deep blue Pacific ocean with white surf filling the lower right half and the horizon, a clear light blue sky, a sandy desert path at the bottom left'),
  // Cancún
  sp('ceiba', 'a whole huge ceiba tree (Ceiba pentandra), the sacred tree of the Maya, very tall straight smooth grey trunk with big buttress roots at the base, wide flat umbrella-shaped crown of green leaves high up, roots and the whole crown visible'),
  sp('kolibri', 'a male Mexican sheartail hummingbird (Doricha eliza) hovering in the air, side view, wings blurred up, metallic bronze-green back, shining magenta-purple throat gorget, white belly, long slightly curved black bill, long deeply forked black tail', 'flower, branch'),
  sp('pfauentruthuhn', 'a male ocellated turkey (Meleagris ocellata) standing, side view, iridescent bronze-green and blue body feathers, bare bright blue head with small orange-red warts, tail feathers tipped with blue-bronze eye spots and a gold band, pink legs', 'wild turkey, red wattle, peacock, beard'),
  sp('sacnicte', 'a flowering branch of white frangipani (Plumeria), the Maya flower sac nicte, a cluster of waxy white five-petaled pinwheel flowers with yellow centers, long dark green leathery leaves, thick grey-green stem', 'pink flowers, red flowers, vase, pot'),
  sp('motmot', 'a turquoise-browed motmot (Eumomota superciliosa) perched on a short bare twig, side view, green and olive body with rufous belly and back, a bright turquoise-blue stripe above the eye, black mask, black throat stripe edged with blue, very long tail with bare feather shafts ending in two blue and black racket tips'),
  sp('flamingo', 'an American flamingo (Phoenicopterus ruber) standing, side view, vivid salmon-pink plumage, long curved neck, bent pink and black bill, black flight feathers on the wing edge, long pink legs', 'water, reflection, several birds'),
  sp('walhai', 'a whale shark (Rhincodon typus) swimming, side view, long dark blue-grey body covered with white spots and pale vertical stripes, very wide flat mouth at the front of the broad head, ridges along the back, tall crescent tail, white belly', 'teeth, open jaws with teeth, great white shark, water surface, bubbles'),
  sp('karettschildkroete', 'a hawksbill sea turtle (Eretmochelys imbricata) swimming, three-quarter view from above, beautiful amber-brown tortoiseshell shell with overlapping streaked scutes and a serrated back edge, narrow pointed hawk-like beak, front flippers spread, yellow scales on head and flippers', 'land tortoise, legs with feet, water, bubbles'),
  // Los Cabos
  sp('cardon', 'a whole giant cardon cactus (Pachycereus pringlei) of the Baja California desert, a short thick trunk with many tall thick upright ribbed green columns branching from low down, a few white flowers on top, sandy ground at the base', 'saguaro, pot, flowers everywhere'),
  sp('xantuskolibri', "a male Xantus's hummingbird (Basilinna xantusii) hovering in the air, side view, green back, warm cinnamon-buff belly, black face with a bold white stripe behind the eye, shining emerald throat, straight red bill with a black tip, rufous tail", 'flower, branch'),
  sp('golfina', 'an olive ridley sea turtle (Lepidochelys olivacea) swimming, three-quarter view from above, smooth round heart-shaped olive-grey green shell, grey head with a short beak, front flippers spread', 'land tortoise, legs with feet, water, bubbles'),
  sp('mobula', "a Munk's devil ray (Mobula munkiana) leaping high out of the sea, side three-quarter view in mid air, flat diamond body with pointed wings, purplish grey top, white belly, two small head fins at the front, thin tail, a few water drops", 'sea, waves, splash, manta with white back patches, stingray'),
  sp('buckelwal', 'a humpback whale (Megaptera novaeangliae) breaching, leaping up out of the sea in a high arc, side view, dark grey-black body, very long white pectoral flippers, knobby bumps on the head, long white throat grooves on the belly, splashing white water at the bottom', 'blue sky, horizon, waves everywhere, sperm whale'),
  sp('seeloewe', 'a California sea lion (Zalophus californianus) sitting upright on a flat dark rock, side view, sleek glossy brown body, front flippers propping it up, small ear flaps, long whiskers, pointed dog-like muzzle, head raised', 'seal without ears, walrus, tusks, sea'),
  sp('manta', 'a giant oceanic manta ray (Mobula birostris) gliding, seen from above, very wide black diamond wings, white shoulder patches, two rolled cephalic fins at the front of the wide mouth, short thin tail', 'stingray, sea floor, water surface, bubbles'),
  sp('orca', 'an orca killer whale (Orcinus orca) swimming at the surface, side view, glossy black body, white eye patch, white chin and belly, grey saddle patch behind the very tall triangular dorsal fin, powerful tail flukes', 'dolphin, teeth, open mouth, waves')
];
for (const j of jobs) fs.writeFileSync(`D:/AI/xochi/jobs/${j.name}.json`, JSON.stringify(j, null, 2));
fs.writeFileSync('D:/AI/xochi/jobs/mx-list.txt', jobs.map((j) => j.name).join('\n') + '\n');
console.log(jobs.length, 'jobs,', jobs.reduce((n, j) => n + j.seeds.length, 0), 'pictures');
