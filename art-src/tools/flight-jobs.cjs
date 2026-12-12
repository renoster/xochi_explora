// The painted plane of the family flight (M4): seen from straight above (it flies over the globe and turns with its
// course) and from the side (the button picture). Same "classic natural history" plate style as the animals.
// Words only; nothing copies a real artwork, no airline livery or logo.
// node art-src/tools/flight-jobs.cjs -> D:/AI/xochi/jobs/fl-*.json, flight-list.txt
const fs = require('fs');
const plate = 'classic natural history illustration, 19th century scientific plate, precise fine ink linework with delicate watercolor wash';
const neg = 'photo, photorealistic, 3d render, cgi, vector art, cartoon, anime, blurry, sepia, aged paper stains, text, letters, labels, caption, logo, airline name, flag, number, watermark, signature, frame, border, low quality, neon, scary, smoke, fire, crash, military, fighter jet, propeller, several planes, cropped, cut off, background scenery, clouds, sky, ground, airport';
const base = { template: null, out: 'D:/AI/xochi/out', steps: 32, cfg: 6.5, denoise: 1, control: 0, vae: 'sdxl-vae-fp16-fix.safetensors' };
const cut = (name, prompt, size = [1024, 1024], seeds = [11, 22, 33, 44]) => ({
  ...base, name, cutout: true, width: size[0], height: size[1], seeds,
  prompt: `${plate}, ${prompt}, isolated on a plain pure white background, no shadow, highly detailed, sharp focus`,
  negative: neg
});
const jobs = [
  cut('fl-plane-top', 'a white passenger jet airliner seen from directly above, top view plan drawing, symmetric, nose pointing up, long straight fuselage, two swept wings with one engine under each wing, small swept tail wings, plain white with a soft blue stripe, the whole plane visible', [1024, 1024], [11, 22, 33, 44, 55, 66]),
  cut('fl-plane-side', 'a friendly white passenger jet airliner seen from the side, flying, round windows in a row, swept wing with an engine, tail fin, plain white with a soft blue stripe, the whole plane visible', [1216, 832])
];
// Words alone give technical plates or odd planes from above: a shaded outline sketch (ControlNet) fixes the shape.
const sharp = require('C:/Users/wolfg/OneDrive/Programmieren/Claude_Code/xochi_explora/node_modules/sharp');
const ink = '#3a3530';
const P = (d, fill) => `<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="7" stroke-linejoin="round"/>`;
const sketch = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024" fill="#fff"/>
${P('M512 380 L120 610 L120 650 L512 520 L904 650 L904 610 Z', '#e4e8ec')}
${P('M512 800 L360 880 L360 905 L512 870 L664 905 L664 880 Z', '#e4e8ec')}
<ellipse cx="330" cy="545" rx="26" ry="55" fill="#cfd6dd" stroke="${ink}" stroke-width="6"/>
<ellipse cx="694" cy="545" rx="26" ry="55" fill="#cfd6dd" stroke="${ink}" stroke-width="6"/>
${P('M512 80 C548 80 556 140 556 200 L556 800 C556 860 540 935 512 940 C484 935 468 860 468 800 L468 200 C468 140 476 80 512 80 Z', '#f4f6f8')}
<path d="M490 150 Q512 132 534 150" fill="none" stroke="${ink}" stroke-width="6"/>
<path d="M512 230 L512 780" stroke="#7aa6d6" stroke-width="10"/>
</svg>`;
sharp(Buffer.from(sketch)).png().toFile('D:/AI/xochi/sk-fl-plane-top.png');
jobs.push({ ...jobs[0], name: 'fl2-plane-top', template: 'D:/AI/xochi/sk-fl-plane-top.png', control: 0.6, controlEnd: 0.55, seeds: [11, 22, 33, 44] });

for (const j of jobs) fs.writeFileSync(`D:/AI/xochi/jobs/${j.name}.json`, JSON.stringify(j, null, 2));
fs.writeFileSync('D:/AI/xochi/jobs/flight-list.txt', jobs.map((j) => j.name).join('\n') + '\n');
console.log(jobs.length, 'jobs');
