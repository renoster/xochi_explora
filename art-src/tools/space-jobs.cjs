// The painted pictures of the Weltall region (M4 part 1): the starry background, the Sun, the eight planets and
// the Moon as cut-outs, the map island, two button pictures, and the six pictures of the Venus story
// ("Die Maya und die Venus", src/games/Story.svelte). All from words only; nothing copies a real artwork
// (the Maya book is a generic folding book, the library a generic old hall).
// node art-src/tools/space-jobs.cjs -> D:/AI/xochi/jobs/sp-*.json, vn-*.json, space-list.txt
const fs = require('fs');
const plate = 'classic natural history illustration, 19th century scientific plate, precise fine ink linework with delicate watercolor wash, accurate detail';
// "astronomy plate" makes SDXL paint star charts and armillary spheres, so the bodies are asked for like the animals
const astro = 'classic natural history illustration, precise fine ink linework with delicate watercolor wash';
const noChart = ', diagram, chart, star map, constellation lines, orbit lines, armillary sphere, astrolabe, compass, instrument, scale bar, ring around it, halo ring, frame, border, paper margin';
const neg = 'photo, photorealistic, 3d render, cgi, vector art, cartoon, anime, blurry, sepia, aged paper stains, text, letters, labels, caption, title, plate number, margin, watermark, signature, frame, border, low quality, neon, scary, horror';
const base = { template: null, out: 'D:/AI/xochi/out', steps: 32, cfg: 6.5, denoise: 1, control: 0, vae: 'sdxl-vae-fp16-fix.safetensors' };
const scene = (name, prompt, extraNeg = '') => ({
  ...base, name, prompt: `${plate}, ${prompt}, highly detailed, sharp focus`, negative: neg + extraNeg,
  width: 1344, height: 832, seeds: [11, 22, 33, 44, 55, 66]
});
const body = (name, prompt, extraNeg = '') => ({
  ...base, name, steps: 30, cutout: true, width: 1024, height: 1024, seeds: [11, 22, 33, 44],
  prompt: `${astro} of ${prompt}, seen from space, a single perfect round ball, the whole of it visible and centered, isolated on a plain pure white background, no shadow, highly detailed, sharp focus`,
  negative: neg + noChart + ', background scenery, stars, starry sky, black background, space background, several planets, moons around it, spacecraft, astronaut' + extraNeg
});
const jobs = [
  // the region: a calm starry night sky, painted planets go on top of it
  scene('sp-bg', 'delicate watercolor painting of open outer space, deep blue and violet darkness filled edge to edge with countless small white stars, a soft pale band of the Milky Way crossing diagonally, a warm golden glow of sunlight at the far left edge, calm and peaceful', noChart + ', planets, moon, sun disc, earth, landscape, horizon, ground, sea, water, rocks, trees, mountains, clouds, people, comets'),
  body('sp-sonne', 'the Sun as a glowing golden yellow and orange ball of fire with a soft bright corona around it, warm light', ', face, rays as triangles'),
  body('sp-merkur', 'the planet Mercury, grey and brownish rocky surface covered with many round craters'),
  body('sp-venus', 'the planet Venus, wrapped in thick pale creamy yellow swirling clouds, smooth'),
  body('sp-erde', 'the planet Earth, deep saturated blue oceans covering most of the ball, green and brown continents of Europe and Africa, a few thin white clouds', ', white oceans, pale oceans'),
  body('sp-mond', 'the full Moon, pale grey surface with dark grey seas and many round craters'),
  body('sp-mars', 'the planet Mars, rusty red and orange surface with darker patches and a small white polar ice cap'),
  body('sp-jupiter', 'the planet Jupiter, broad horizontal bands in cream, beige, tan and brown, with the oval Great Red Spot storm below the middle'),
  // the ball template ("a single perfect round ball") loses Saturn's rings, so Saturn gets its own words and a wide picture
  { ...body('sp-saturn', ''), width: 1344, height: 768, seeds: [11, 22, 33, 44, 55, 66],
    prompt: `${astro} of the ringed planet Saturn seen from space, a pale golden yellow banded ball surrounded by a very wide flat thin ring in cream and soft brown that sticks out far to the left and right, tilted, the whole planet and the whole ring visible and centered, isolated on a plain pure white background, no shadow, highly detailed, sharp focus`,
    negative: neg + ', diagram, chart, star map, orbit lines, armillary sphere, frame, border, background scenery, stars, black background, several planets, ring cut off, no ring, cropped' },
  { ...body('sp-uranus', 'the planet Uranus, a smooth pale cyan blue green ball with very faint thin rings standing upright'), negative: neg + ', diagram, chart, star map, orbit lines, armillary sphere, frame, border, background scenery, stars, black background, several planets' },
  body('sp-neptun', 'the planet Neptune, a deep blue ball with soft lighter blue bands and one small dark oval storm spot'),
  // map island: a round window into space, like the other painted islands
  { ...body('sp-isle', 'a round vignette window into space: deep blue night sky with stars, the ringed planet Saturn in the middle and the small blue Earth beside it'), negative: neg + ', square, rectangle, frame, landscape' },
  // buttons: "Wer ist größer?" (a balance) and the Venus story (one bright star)
  body('sp-ui-scale', 'an old brass balance scale with two round pans, seen from the front', ', planets, sphere'),
  body('sp-ui-star', 'one single bright white and golden eight-pointed shining star', ', planets, sphere, ball'),
  // the Venus story
  scene('vn-sky', 'a tall Maya step pyramid temple standing in the green jungle of Yucatán at dusk, warm orange and violet evening sky, one single very bright white evening star low in the western sky, calm', ', people, moon, many stars, sun disc, modern buildings'),
  scene('vn-count', 'the round Maya stone observatory tower El Caracol at Chichén Itzá on a wide stone platform in the jungle at twilight, deep blue sky with the first stars and one very bright white star, calm', ', people, moon, modern buildings, telescope'),
  scene('vn-book', 'close view of an ancient Maya folding screen book made of pale bark paper, opened like an accordion across a wooden table, its pages painted with small colorful red, black, blue and yellow figures and rows of dots and bars, warm candle light', ', modern book, letters, latin text, people, hands'),
  scene('vn-dresden', 'interior of a grand old library hall with tall wooden bookshelves full of old books, soft daylight from tall windows, in the middle a glass display case with an old opened folding book inside, calm and quiet', ', people, modern computers, signs'),
  scene('vn-today', 'a calm Bavarian alpine lake at dusk, dark blue mountains, a small white chapel with an onion dome on the shore, the water reflecting the evening glow, one single very bright white evening star low in the sky above the mountains', ', people, moon, many stars, sun disc, boats, city')
];
for (const j of jobs) fs.writeFileSync(`D:/AI/xochi/jobs/${j.name}.json`, JSON.stringify(j, null, 2));
fs.writeFileSync('D:/AI/xochi/jobs/space-list.txt', jobs.map((j) => j.name).join('\n') + '\n');
console.log(jobs.length, 'jobs');
