// Writes the ComfyUI jobs for the painted app interface (icons, habitats, map islands, backgrounds)
// to D:/AI/xochi/jobs/ui-*.json. Run them with scripts/ai-paint.mjs (see docs/ai-art.md).
const fs = require('fs');
const OUT = 'D:/AI/xochi/out';
const style = 'classic natural history illustration, precise fine sepia ink linework with delicate soft watercolor washes, calm natural colors';
const iso = 'whole object visible, isolated on a plain pure white background, no shadow, sharp focus';
const neg = 'photo, photorealistic, 3d render, cartoon, anime, vector art, flat colors, clip art, emoji, icon set, blurry, text, letters, numbers, labels, watermark, signature, frame, border, cropped, low quality, multiple copies';
const vae = 'sdxl-vae-fp16-fix.safetensors';
const job = (name, prompt, o = {}) => ({
  name, template: null, out: OUT, prompt, negative: o.negative ?? neg,
  width: o.width ?? 1024, height: o.height ?? 1024, seeds: o.seeds ?? [1, 2, 3, 4],
  steps: 30, cfg: 6.5, denoise: 1, control: 0, vae, cutout: o.cutout ?? true
});
const icon = (name, what) => job(`ui-${name}`, `${style}, ${what}, ${iso}`);
const jobs = [
  icon('map', 'an old folded paper treasure map with a dotted red route and a tiny compass, slightly worn edges'),
  icon('book', "a small explorer's field journal with a worn brown leather cover, a strap and a pressed fern leaf tucked in"),
  icon('puzzle', 'a single wooden jigsaw puzzle piece painted with a green leaf pattern, seen from above'),
  icon('ear', 'a large spiral seashell, a conch shell, seen from the side, pink inside'),
  icon('house', 'a tiny cozy cottage with a red tiled roof, a round door and flowers by the wall, a little tree beside it'),
  icon('lens', 'an antique brass magnifying glass with a wooden handle'),
  icon('star', 'a single five-pointed golden star, painted with warm yellow and ochre watercolor and fine ink outline'),
  // habitats for "who lives where"
  ...[
    ['water', 'a small round vignette of a clear blue pond with water lilies and reeds'],
    ['forest', 'a small round vignette of a green fir and beech forest with moss'],
    ['jungle', 'a small round vignette of a lush tropical jungle with big leaves and a palm'],
    ['mountain', 'a small round vignette of snowy alpine mountains with a green meadow in front'],
    ['desert', 'a small round vignette of a sunny desert with tall cardon cacti and golden sand'],
    ['beach', 'a small round vignette of a tropical beach with white sand, turquoise water and a palm tree'],
    // dinosaurs sort by food: plant eaters and hunters (no meat: a big fossil tooth stands for the hunters; a footprint looked like leaves)
    ['plants', 'a small round vignette of fresh green fern fronds, horsetails and cycad leaves'],
    ['hunters', 'one big curved pointed fossil tyrannosaurus tooth with fine serrated edges, cream and brown, lying on a little patch of sand']
  ].map(([n, w]) => job(`ui-home-${n}`, `${style}, ${w}, soft round edges fading into white, ${iso}`)),
  // islands on the world map
  job('ui-isle-oberbayern', `${style}, a small round green island vignette rising from the sea: snowy Alps peaks, a green meadow, fir trees and a little white chapel with an onion dome, ${iso}`, { seeds: [1, 2, 3, 4, 5, 6] }),
  job('ui-isle-cancun', `${style}, a small round tropical island vignette: white sand beach, turquoise shallow water, coconut palms, green jungle and a small ancient Maya stone pyramid, ${iso}`, { seeds: [1, 2, 3, 4, 5, 6] }),
  job('ui-isle-loscabos', `${style}, a small round desert island vignette: golden rocky cape, a natural stone arch standing in the sea, tall cardon cacti, blue water around, ${iso}`, { seeds: [1, 2, 3, 4, 5, 6] }),
  // backgrounds (no cut-out)
  job('ui-sea', 'antique hand-painted watercolor sea chart, open ocean only, soft turquoise and blue-green watercolor washes, delicate ink wave strokes here and there, a small elegant compass rose in the lower right corner, cream paper visible at the edges, no land, no islands', { width: 1344, height: 832, cutout: false, negative: neg + ', land, island, coast, map labels, ship' }),
  job('ui-paper', 'blank sheet of cream colored cold-press watercolor paper with very subtle soft warm watercolor washes near the edges, empty, nothing painted on it, flat, top view', { width: 1344, height: 832, cutout: false, negative: neg + ', objects, plants, animals, drawing' }),
  job('ui-night', "gentle watercolor painting in the style of a classic children's book, a calm night: deep blue sky with a thin crescent moon and soft little stars above a quiet lake with reeds and dark hills, peaceful, bedtime", { width: 1344, height: 832, cutout: false }),
  job('ui-leather', 'flat top view of an old brown leather book cover, soft worn leather texture with a stitched border, warm brown, empty, nothing on it', { width: 1344, height: 832, cutout: false, negative: neg + ', objects, embossing, title' })
];
for (const j of jobs) fs.writeFileSync(`D:/AI/xochi/jobs/${j.name}.json`, JSON.stringify(j, null, 2));
fs.writeFileSync('D:/AI/xochi/jobs/ui-list.txt', jobs.map((j) => j.name).join('\n') + '\n');
console.log(jobs.length, 'jobs,', jobs.reduce((n, j) => n + j.seeds.length, 0), 'pictures');
