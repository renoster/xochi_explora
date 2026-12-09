// Second round for the bonus species SDXL got wrong from words alone: same prompts as bonus-jobs.cjs,
// but ControlNet follows the sketches from bonus-sketches.cjs. The spider monkey gets new seeds and a stronger "whole tail" prompt.
// node art-src/tools/bonus-jobs2.cjs  -> D:/AI/xochi/jobs/bn2-<id>.json + bn2-list.txt
const fs = require('fs');
const names = [];
const tweak = {
  manati: { control: 0.6, controlEnd: 0.55, add: ', sea cow, no hind legs, smooth rounded body, one paddle tail' },
  hoehlenfisch: { control: 0.65, controlEnd: 0.6, add: ', blind, no eyes, smooth head' },
  biber: { control: 0.6, controlEnd: 0.55, add: ', beaver with a flat paddle tail' },
  edelweiss: { control: 0.6, controlEnd: 0.55, add: ', woolly white felt star flower' },
  grauwal: { control: 0.6, controlEnd: 0.55, add: ', whale, no fins on the back' },
  hirschkaefer: { control: 0.6, controlEnd: 0.55, add: ', two big curved branched jaws' },
};
for (const [id, t] of Object.entries(tweak)) {
  const j = JSON.parse(fs.readFileSync(`D:/AI/xochi/jobs/bn-${id}.json`, 'utf8'));
  j.name = `bn2-${id}`; j.template = `D:/AI/xochi/sk-bn-${id}.png`; j.control = t.control; j.controlEnd = t.controlEnd;
  j.prompt += t.add; j.seeds = [11, 22, 33, 44, 55, 66];
  fs.writeFileSync(`D:/AI/xochi/jobs/${j.name}.json`, JSON.stringify(j, null, 2)); names.push(j.name);
}
const k = JSON.parse(fs.readFileSync('D:/AI/xochi/jobs/bn-klammeraffe.json', 'utf8'));
k.name = 'bn2-klammeraffe'; k.seeds = [61, 62, 63, 64, 65, 67, 68, 69];
k.prompt = k.prompt.replace('hanging from a thin branch', 'sitting on a thin branch, a bit smaller in the picture so that the whole long tail with its curled tip is completely visible inside the picture');
k.negative += ', cropped tail, tail leaving the picture';
fs.writeFileSync(`D:/AI/xochi/jobs/${k.name}.json`, JSON.stringify(k, null, 2)); names.push(k.name);
fs.writeFileSync('D:/AI/xochi/jobs/bn2-list.txt', names.join('\n') + '\n');
console.log(names.join(' '));
