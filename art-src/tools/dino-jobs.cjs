// ComfyUI jobs for the eight dinosaurs of "Dino-Zeit", painted like the other species: a natural history plate,
// isolated on white, cut out. Friendly but accurate: current science (T. rex with lips over its teeth, horizontal
// backs and tails, Archaeopteryx with feathered wings and a long feathered tail). Mouths closed, no blood, no fights.
// node art-src/tools/dino-jobs.cjs [sketch]  -> D:/AI/xochi/jobs/dn-<id>.json (+ dn-<id>-c.json over sk-dn-<id>.png) and dn-list.txt
const fs = require('fs');
const plate = 'classic natural history illustration, 19th century scientific paleontology plate, precise fine ink linework with delicate watercolor wash, accurate anatomy, realistic proportions';
const iso = 'scientifically accurate reconstruction, whole animal visible from head to tail tip, side view, standing calmly on all its feet, mouth closed, gentle calm expression, isolated on a plain pure white background, no shadow, highly detailed, sharp focus';
const neg = 'photo, photorealistic, 3d render, toy, plastic, cartoon, anime, vector art, flat colors, clip art, blurry, text, letters, labels, watermark, signature, frame, border, cropped, cut off tail, background scenery, ground, plants, paper texture, aged paper, sepia, low quality, multiple animals, skeleton, bones, open mouth, roaring, fangs, blood, fighting, angry';
const what = {
  trex: ['a Tyrannosaurus rex dinosaur walking calmly, huge deep head with closed mouth and scaly lips covering the teeth, small eye, thick neck, horizontal body and long straight tail held off the ground, tiny two-fingered arms, powerful bird-like hind legs with three big toes, brown and olive scaly skin with darker stripes on the back, pale belly', 'upright tail dragging, godzilla, kangaroo posture, visible teeth, feathers, wings'],
  triceratops: ['a Triceratops dinosaur standing, a huge head with a big solid rounded bony shield frill behind the skull, with small knobs along its edge, two very long brow horns over the eyes pointing forward, one short horn on the nose, a parrot-like beak, heavy barrel body on four sturdy legs, short thick tail, grey-green and khaki scaly skin, pale belly', 'rhinoceros, bull, spikes on the back, wings, feathers, sail, fan, fin, spines on the frill, elephant trunk, curled tail'],
  brachiosaurus: ['a Brachiosaurus sauropod dinosaur standing, very long neck raised steeply upwards like a giraffe, small head with a rounded bump on top of the snout, front legs longer than the hind legs so the back slopes down to the hips, short thick tail, column-like legs, grey-green skin with soft pale stripes', 'diplodocus horizontal neck, long whip tail, spikes, frill, horns, giraffe spots, wings'],
  stegosaurus: ['a Stegosaurus dinosaur standing, two alternating rows of big tall pointed diamond-shaped bony plates along the arched back, four long spikes at the end of the tail, small low head with a beak, short front legs and long hind legs, olive green skin with ochre and rust red plates', 'spikes on the back, sail, frill, horns, ankylosaurus club tail, wings'],
  archaeopteryx: ['an Archaeopteryx, the first bird, standing on the ground with its wings half spread, a crow-sized feathered dinosaur, long feathered wings with three small clawed fingers at the front edge, a long bony tail lined with feathers on both sides, a small head with a short snout and small teeth, feathered legs, mostly black and dark brown feathers with a grey-brown body', 'parrot, crow, modern bird, beak without teeth, fan tail, bat, dragon'],
  compsognathus: ['a Compsognathus, a tiny slender chicken-sized dinosaur, running pose on two long thin hind legs, long slim neck, small pointed head with big eyes, short arms with small claws, very long thin tail held straight out behind, sandy brown scaly skin with darker brown stripes, pale belly', 'feathers, wings, lizard on four legs, big head, kangaroo, crocodile'],
  coahuilaceratops: ['a Coahuilaceratops horned dinosaur from Mexico, like a Triceratops but with extremely long curved brow horns over the eyes, longer than its head, a short nose horn, a solid rounded bony shield frill behind the skull with small spikes along its edge, a parrot-like beak, heavy body on four sturdy legs, short tail, rust orange and sandy brown skin with darker bands, pale belly', 'rhinoceros, bull, buffalo, ram horns curling, spikes on the back, wings, feathers, sail, fan, fin, elephant trunk, curled tail'],
  velafrons: ['a Velafrons duck-billed hadrosaur dinosaur from Mexico, standing on its big hind legs with the smaller front hands resting on the ground, a broad flat duck-like bill, a small rounded fan-shaped bony crest on top of the head, long deep tail held straight out, green and olive scaly skin with pale yellow stripes on the back', 'duck, bird, feathers, wings, horns, frill, spikes, sail']
};
const sketch = process.argv[2] === 'sketch';
const jobs = Object.entries(what).map(([id, [w, n]]) => ({
  name: sketch ? `dn-${id}-c` : `dn-${id}`, template: sketch ? `D:/AI/xochi/sk-dn-${id}.png` : null, out: 'D:/AI/xochi/out',
  prompt: `${plate}, ${w}, ${iso}`, negative: `${neg}, ${n}`,
  width: 1024, height: 1024, seeds: sketch ? [11, 22, 33, 44] : [11, 22, 33, 44], steps: 32, cfg: 6.5,
  denoise: 1, control: sketch ? 0.55 : 0, controlEnd: 0.45, vae: 'sdxl-vae-fp16-fix.safetensors', cutout: true
}));
for (const j of jobs) fs.writeFileSync(`D:/AI/xochi/jobs/${j.name}.json`, JSON.stringify(j, null, 2));
fs.writeFileSync(`D:/AI/xochi/jobs/dn-list${sketch ? '-c' : ''}.txt`, jobs.map((j) => j.name).join('\n') + '\n');
console.log(jobs.length, 'jobs');
