// The painted pictures of the Maya & Azteken island (M5): the scene, ten cut-outs (things, plants and animals),
// the pictures of the word game ("Wörter von früher"), the cacao steps, the pyramid game's plaza and the five
// pictures of the story "Xólotl und der Axolotl". All from words only; nothing copies a real artwork, no deity
// is painted (Xólotl appears as the Xolo dog named after him), no people.
// node art-src/tools/maya-jobs.cjs -> D:/AI/xochi/jobs/my-*.json, maya-list.txt
const fs = require('fs');
const plate = 'classic natural history illustration, 19th century scientific plate, precise fine ink linework with delicate watercolor wash, accurate detail';
const neg = 'photo, photorealistic, 3d render, cgi, vector art, cartoon, anime, blurry, sepia, aged paper stains, text, letters, labels, caption, title, plate number, margin, watermark, signature, frame, border, low quality, neon, scary, horror, blood, weapon, skull';
const base = { template: null, out: 'D:/AI/xochi/out', steps: 32, cfg: 6.5, denoise: 1, control: 0, vae: 'sdxl-vae-fp16-fix.safetensors' };
const scene = (name, prompt, extraNeg = '', seeds = [11, 22, 33, 44, 55, 66]) => ({
  ...base, name, prompt: `${plate}, ${prompt}, highly detailed, sharp focus`, negative: neg + extraNeg,
  width: 1344, height: 832, seeds
});
const cut = (name, prompt, extraNeg = '', size = [1024, 1024], seeds = [11, 22, 33, 44, 55, 66]) => ({
  ...base, name, cutout: true, width: size[0], height: size[1], seeds,
  prompt: `${plate} of ${prompt}, the whole of it visible and centered, isolated on a plain pure white background, no shadow, highly detailed, sharp focus`,
  negative: neg + ', background scenery, landscape, ground, cropped, cut off, several, people, person, hands' + extraNeg
});
const noPeople = ', people, person, figure, tourists, modern buildings, cars, signs';
const jobs = [
  // the island scene: a village clearing in Yucatán today, the old pyramid behind it
  scene('my-scene', 'a sunny village clearing in the green lowland jungle of Yucatán, Mexico: two small oval Maya houses with white walls and tall steep palm-thatched roofs on the left, a small field of tall green corn plants, a big shady tree, flowering bushes, and in the background above the jungle an old grey Maya stone step pyramid with a staircase, blue sky with soft white clouds, calm and friendly, wide open grassy ground in the front', noPeople, [11, 22, 33, 44, 55, 66, 77, 88]),
  // the ten things to discover
  cut('my-kakao', 'a young cacao tree, Theobroma cacao, a short trunk and branches with large glossy green leaves, several ripe oval ribbed yellow and orange-red cacao pods growing directly out of the trunk and thick branches', ', chocolate, cup'),
  cut('my-mais', 'one tall green corn plant, maize, with long arching leaves, a tassel on top and two ears of corn, beside it three open corn cobs with colourful kernels in blue, deep red and yellow', ', field, many plants'),
  cut('my-vanille', 'a climbing vanilla orchid vine, Vanilla planifolia, a green stem with thick oval leaves, a few waxy pale yellow-green orchid flowers and a bunch of long thin green vanilla pods hanging down', ', vase, pot'),
  cut('my-cempasuchil', 'a Mexican marigold plant, Tagetes erecta, cempasúchil, a bushy green plant with many large round bright orange pompom flowers', ', vase, pot, skull, candle'),
  cut('my-monarch', 'a monarch butterfly, Danaus plexippus, wings spread wide, bright orange wings with black veins and a black border with small white dots, seen from above', ', caterpillar, several butterflies, flowers'),
  cut('my-quetzal', 'a male resplendent quetzal bird, Pharomachrus mocinno, shining emerald green head, back and wings, a bright crimson red belly, a small rounded green crest, and two extremely long flowing green tail feathers hanging far below, perched on a short branch', ', parrot, hummingbird, several birds'),
  cut('my-xolo', 'a Xoloitzcuintle, the hairless Mexican dog, slender and elegant, smooth hairless dark grey slate coloured skin, large upright bat-like ears, long thin tail, standing in side view, friendly calm face', ', fur, fluffy, collar, leash, several dogs'),
  cut('my-haengematte', 'a colourful hand woven Yucatán hammock of fine cotton strings with bright stripes in red, yellow, turquoise and pink, hanging in a gentle curve between two short upright wooden posts', ', person in it, trees, palm trees, beach', [1344, 832]),
  cut('my-huipil', 'a traditional white cotton huipil blouse from Yucatán laid out flat seen from the front, a simple wide square shape with a square neckline, the neckline and the lower hem richly embroidered with bright colourful flowers in red, pink, yellow and green', ', person, model, mannequin, hanger, body, face'),
  cut('my-pyramide', 'the great Maya step pyramid of Chichén Itzá, El Castillo, nine stepped square terraces of grey limestone, one wide staircase running straight up the front middle with stone serpent heads at its foot, a small square stone temple with a doorway on the very top', ', jungle, trees, grass, people, sky', [1344, 1024]),
  // "Wörter von früher": the Nahuatl words she already knows
  cut('my-wd-schokolade', 'a bar of dark brown chocolate, partly unwrapped, with two broken off squares beside it', ', cup, wrapper text, brand, logo'),
  cut('my-wd-tomate', 'three ripe round red tomatoes on a green vine with small leaves'),
  cut('my-wd-avocado', 'one whole dark green avocado and one avocado cut in half beside it showing the pale green flesh and the big round brown seed'),
  cut('my-wd-kojote', 'a coyote, Canis latrans, standing in side view, grey-brown and tawny fur, pointed upright ears, bushy tail with a black tip, friendly', ', wolf howling, teeth, fangs, several animals'),
  cut('my-wd-chili', 'three fresh chili peppers, a red one and two green ones, glossy, with green stems'),
  // "Vom Kakao zur Schokolade": the steps (the tree is my-kakao)
  cut('my-kk-frucht', 'one ripe yellow-orange cacao pod cut open lengthwise, showing many cacao beans in soft white pulp inside, beside it the other half'),
  cut('my-kk-bohnen', 'a small heap of dried brown cacao beans lying on a round woven palm-leaf mat', ', cup, chocolate bar, sacks'),
  cut('my-kk-trinken', 'a round earthenware clay cup full of hot chocolate drink with a thick light brown foam on top, beside it a few cacao beans', ', mug handle, saucer, spoon, logo'),
  cut('my-kk-pod', 'one single ripe oval ribbed orange-yellow cacao pod, whole, with a short stem', ', open, cut, beans, leaves'),
  // the pyramid game: an empty plaza in the jungle (the pyramid is built by her, in the app)
  scene('my-py-bg', 'a wide flat empty grassy plaza in a clearing of the green lowland jungle of Yucatán, the jungle trees standing all around at the back, a big open blue sky with a few soft white clouds, calm, nothing in the middle', noPeople + ', pyramid, temple, ruins, buildings, stones, walls, houses'),
  // the story "Xólotl und der Axolotl"
  scene('my-xo-sun', 'a wide high valley at dawn with two big ancient stepped pyramids far away and a long straight avenue between them, mountains around, the round sun resting exactly on the horizon, soft pink and gold morning light, calm', noPeople + ', moon'),
  scene('my-xo-mais', 'a field of tall green corn plants with long leaves and tassels under a blue sky, mountains far away, calm summer light', noPeople + ', houses, tractor'),
  scene('my-xo-agave', 'a dry hillside field with many big blue-green agave maguey plants with thick pointed leaves, mountains, a clear blue sky, calm', noPeople + ', houses, cactus with arms'),
  scene('my-xo-lake', 'a calm wide lake with reeds and water lilies in the high valley of Mexico long ago, snowy volcanoes in the far distance, early morning mist on the water, peaceful', noPeople + ', boats, city'),
  scene('my-xo-today', 'the canals of Xochimilco in Mexico City, calm green water, colourful painted flat wooden boats with flower arches moored at the bank, green gardens with tall slim willow trees and flowers along the canal, sunny and cheerful', ', people, person, tourists, cars, signs, letters, names on boats')
];
// Round 2: the cacao steps came out as papayas and oranges, and the drink in European porcelain cups.
jobs.push(
  cut('my-kk2-frucht', 'one ripe cacao pod, Theobroma cacao, cut in half lengthwise: a thick ribbed yellow-orange husk, and inside many pale almond-shaped cacao beans packed in rows and covered with soft white pulp', ', papaya, orange, citrus, mango, melon, black seeds, several fruits, leaves'),
  // the first Teotihuacan came out as smooth pointed Egyptian pyramids
  scene('my-xo2-sun', 'a wide high valley in central Mexico at dawn, far away two huge ancient Mesoamerican stepped pyramids with flat tops, built of several wide terraces like big stone steps, a long straight avenue between them, green and golden hills and mountains around, the round sun resting exactly on the horizon, soft pink and gold morning light, calm', noPeople + ', moon, Egypt, Egyptian, Giza, smooth pyramid, pointed pyramid, sand desert, camels, sphinx'),
  cut('my-kk2-trinken', 'a simple round brown earthenware clay bowl without handles, rustic, filled to the brim with dark hot chocolate drink with a thick light brown foam on top', ', porcelain, china, saucer, handle, teacup, mug, latte art, heart, spoon, pattern, blue')
);
for (const j of jobs) fs.writeFileSync(`D:/AI/xochi/jobs/${j.name}.json`, JSON.stringify(j, null, 2));
fs.writeFileSync('D:/AI/xochi/jobs/maya-list.txt', jobs.map((j) => j.name).join('\n') + '\n');
console.log(jobs.length, 'jobs');
