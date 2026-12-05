// Second round for the species SDXL got wrong from words alone: painted over the hand-drawn sketches from
// mx-sketches.cjs with ControlNet outlines (the same trick as the painted Xochi).
// node art-src/tools/region-jobs2.cjs -> D:/AI/xochi/jobs/sp-*-c.json and mx-list2.txt
const fs = require('fs');
const plate = 'classic natural history illustration, 19th century scientific nature plate, precise fine ink linework with delicate watercolor wash, accurate detail, realistic proportions';
const iso = 'scientifically accurate, whole subject visible, isolated on a plain pure white background, no shadow, highly detailed, sharp focus';
const neg = 'photo, photorealistic, 3d render, cartoon, anime, vector art, flat colors, clip art, blurry, text, letters, labels, watermark, signature, frame, border, cropped, background scenery, paper texture, aged paper, sepia, low quality, multiple animals';
const job = (id, what, extraNeg, control = 0.5) => ({
  name: `sp-${id}-c`, template: `D:/AI/xochi/sk-${id}.png`, out: 'D:/AI/xochi/out',
  prompt: `${plate}, ${what}, ${iso}`, negative: `${neg}, ${extraNeg}`,
  width: 1024, height: 1024, seeds: [11, 22, 33, 44, 55, 66], steps: 32, cfg: 6.5,
  denoise: 1, control, controlEnd: 0.45, vae: 'sdxl-vae-fp16-fix.safetensors', cutout: true
});
const jobs = [
  job('cardon', 'a giant cardon cactus (Pachycereus pringlei) of the Baja California desert, a short woody trunk with five tall thick upright ribbed columns curving up from low elbows like a candelabra, grey-green with fine spines along the ribs, a little sand at the base', 'saguaro arms high up, flowers, pot, eyes, face'),
  job('mobula', "a Munk's devil ray (Mobula munkiana) leaping out of the sea, seen from below, flat diamond body with long pointed wings, white belly, dark purplish grey wing tips, two small curled head fins at the front, long thin whip tail, a few water drops", 'swordfish, bill, beak, fish head, shark, bird'),
  job('manta', 'a giant oceanic manta ray (Mobula birostris) gliding, seen from above, very wide black diamond wings with curved pointed tips, two white shoulder patches behind the head, two rolled cephalic fins beside the wide mouth, short thin tail', 'stingray, bird, bat, swordfish, sea floor'),
  job('walhai', 'a whale shark (Rhincodon typus) swimming towards the viewer, three-quarter front view from slightly above, enormous very wide flat shovel-shaped head, broad straight slit mouth across the whole front edge of the head, tiny eye at the corner of the mouth, long body tapering back to a tall tail with a long upper lobe, first dorsal fin far back, long pointed pectoral fin, two ridges running along the back, dark grey back with a checkerboard pattern of many small white spots and thin pale lines, pale grey belly', 'teeth, pointed snout, round head, bulging forehead, grouper, catfish, whiskers, open jaws, great white shark, dolphin, multiple fish', 0.6),
  job('karettschildkroete', 'a hawksbill sea turtle (Eretmochelys imbricata) swimming, seen from above, narrow head with a pointed hooked hawk-like beak, overlapping shell plates in amber, dark brown and gold tortoiseshell with radiating streaks, saw-toothed rear edge of the shell, two long swept-back front flippers, two short rear flippers, flippers covered in pale scales with dark edges', 'tortoise, land turtle, legs, feet, toes, claws, wings, butterfly, insect, crab'),
  job('buckelwal', 'a humpback whale (Megaptera novaeangliae) breaching, leaping up out of the sea, dark grey-black body, very long white pectoral flippers, knobby bumps on the head, white throat grooves along the belly, white splashing water at the bottom', 'dolphin beak, teeth, orca, shark, sky', 0.45)
];
for (const j of jobs) fs.writeFileSync(`D:/AI/xochi/jobs/${j.name}.json`, JSON.stringify(j, null, 2));
fs.writeFileSync('D:/AI/xochi/jobs/mx-list2.txt', jobs.map((j) => j.name).join('\n') + '\n');
console.log(jobs.length, 'jobs');
