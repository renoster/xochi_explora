// Jobs for the 13 bonus species (spec "Bonus / later"), painted alone on white like the other species (docs/ai-art.md):
// 6 seeds each, from words only; the species where SDXL gets the anatomy wrong get a shaded SVG sketch afterwards.
// node art-src/tools/bonus-jobs.cjs  -> D:/AI/xochi/jobs/bn-<id>.json + bn-list.txt
const fs = require('fs');
const vae = 'sdxl-vae-fp16-fix.safetensors';
const plate = 'classic natural history illustration, 19th century scientific nature plate, precise fine ink linework with delicate watercolor wash, accurate detail, realistic proportions';
const spNeg = 'photo, photorealistic, 3d render, cartoon, anime, blurry, text, letters, labels, watermark, signature, frame, border, cropped, background scenery, paper texture, aged paper, sepia, low quality, multiple animals, open mouth, bared teeth, blood, fangs';
const iso = 'scientifically accurate, whole subject visible from head to tail, isolated on a plain pure white background, no shadow, highly detailed, sharp focus';
const sp = (id, what, neg = '') => ({
  name: `bn-${id}`, template: null, out: 'D:/AI/xochi/out', prompt: `${plate}, ${what}, ${iso}`,
  negative: spNeg + (neg ? ', ' + neg : ''), width: 1024, height: 1024, seeds: [11, 22, 33, 44, 55, 66],
  steps: 32, cfg: 6.5, denoise: 1, control: 0, vae, cutout: true
});
const jobs = [
  // Cancún
  sp('jaguar', 'a jaguar (Panthera onca) standing, side view, powerful stocky golden-yellow body covered with black rosettes that have small dots inside, broad head with a closed mouth, calm gentle face, thick short legs, long tail with rings, white belly', 'leopard, thin slim body, spots without rosettes, black panther, walking on two legs'),
  sp('manati', 'a Caribbean manatee (Trichechus manatus), side view, swimming, big plump grey-brown body shaped like a rounded torpedo, two short paddle-like front flippers with small nails, wide flat rounded paddle tail, small eyes, round whiskery snout, wrinkled skin', 'seal, dolphin, whale, hind legs, pointed tail, fish tail, water, bubbles'),
  sp('iguana', 'a green iguana (Iguana iguana) resting on all four feet, side view, green scaly body, row of spines along the back and tail, a big round scale on the cheek, a hanging throat fold called dewlap, long banded tail, long thin toes with claws', 'dragon, wings, crocodile, snake, bared teeth'),
  sp('klammeraffe', "a Geoffroy's spider monkey (Ateles geoffroyi) hanging from a thin branch by its long curling tail, side view, very long thin arms and legs, slim body, light brown to golden fur with a dark head, pale ring around the eyes, calm face, long prehensile tail wrapped around the branch", 'chimpanzee, ape, baboon, several monkeys, jungle'),
  sp('mangrove', 'a whole red mangrove tree (Rhizophora mangle) growing in shallow water, a tangle of tall arching stilt prop roots above the water line, glossy green oval leaves on a rounded crown, a few long pencil-shaped green seedlings hanging from the branches', 'palm, willow, swamp, water, reflection, birds'),
  sp('hoehlenfisch', 'a Mexican blind brotula cavefish (Typhliasina pearsei), side view, small slender elongated pale pinkish-white translucent body about like a little eel-fish, large flat head with no eyes at all, only smooth skin and tiny pores where the eyes would be, one long low fin running along the back and belly and joining the rounded tail, small pelvic fins like thin whiskers under the chin, delicate', 'goldfish, big eyes, colorful, spots, shark, eel with sharp teeth, cave, water, bubbles, rocks, forked tail'),
  // Oberbayern
  sp('biber', 'a Eurasian beaver (Castor fiber) sitting on its hind legs, side view, thick glossy brown fur, round head with small ears, big orange-brown front teeth hidden behind closed lips, small hands holding a green twig, a broad flat scaly paddle-shaped tail', 'rat, otter, muskrat, nutria, round tail, water, tree, wood'),
  sp('hirschkaefer', 'a male stag beetle (Lucanus cervus), side view from slightly above, shiny dark brown chestnut wing cases, black head and thorax, two huge branched antler-like jaws held forward, six jointed legs, short club-shaped antennae', 'ant, cockroach, rhinoceros beetle, wings open, wood, leaf'),
  sp('edelweiss', 'an edelweiss plant (Leontopodium nivale), a small star-shaped flower made of several woolly white-grey felt-like bracts around a few small yellow button flower heads in the middle, silvery woolly narrow leaves, short stem, a bit of rock at the base', 'daisy, sunflower, pink, blue, colorful petals, big flower, vase, mountain'),
  sp('apollofalter', 'an Apollo butterfly (Parnassius apollo) with spread wings, top view, translucent white-cream wings with black spots, two large round red eyespots with white centers on each hind wing, black spots on the forewings, grey fuzzy body, small antennae', 'swallowtail, yellow, orange, monarch, tail extensions, flower, leaf'),
  sp('steinadler', 'a golden eagle (Aquila chrysaetos) perched upright on a rock, side view, large powerful brown bird with golden-yellow feathers on the nape, strong curved dark hooked beak with closed mouth, feathered legs down to the yellow feet, big dark talons, calm sharp eye, broad folded wings', 'bald eagle, white head, vulture, hawk, owl, flying, open wings, snow'),
  sp('murmeltier', 'an Alpine marmot (Marmota marmota) sitting upright on its hind legs, side view, plump round body, thick grey-brown fur with a light rusty-brown belly, small round ears, short snout, small front paws held at its chest, short bushy tail, calm friendly face', 'squirrel, groundhog, beaver, rabbit, rat, bared teeth, grass'),
  // Los Cabos
  sp('grauwal', 'a gray whale (Eschrichtius robustus) swimming at the surface, side view, long slender mottled grey body covered with pale barnacle patches and scars, narrow triangular head with a slightly arched mouth line, small knobby ridges instead of a dorsal fin on the back, broad tail flukes', 'humpback, orca, dolphin, blue whale, long white flippers, water, spray, waves')
];
for (const j of jobs) fs.writeFileSync(`D:/AI/xochi/jobs/${j.name}.json`, JSON.stringify(j, null, 2));
fs.writeFileSync('D:/AI/xochi/jobs/bn-list.txt', jobs.map((j) => j.name).join('\n') + '\n');
console.log(jobs.length, 'jobs');
