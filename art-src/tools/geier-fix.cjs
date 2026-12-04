// Turn sp-bartgeier-11 into a true bearded vulture: slate (not orange) wings, cream head with a black
// eye stripe and beard, rusty neck. Writes out/bartgeier-sketch.png + a head inpaint job.
const sharp = require('C:/Users/wolfg/OneDrive/Programmieren/Claude_Code/xochi_explora/node_modules/sharp');
const fs = require('fs');
const inEll = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
(async () => {
  const { data, info } = await sharp('D:/AI/xochi/out/sp-bartgeier-11.png').removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  for (let y = 0; y < info.height; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3, r = data[i], g = data[i + 1], b = data[i + 2];
    const orange = r > 150 && r - b > 80 && g < r - 30;
    const lum = 0.3 * r + 0.59 * g + 0.11 * b;
    const body = inEll(x, y, 490, 570, 125, 120);
    // orange on the wings -> dark slate
    if (orange && !body) { const v = lum * 0.45; data[i] = v; data[i + 1] = v * 1.02; data[i + 2] = v * 1.08; }
    // head: dark -> cream
    if (inEll(x, y, 600, 485, 78, 62) && lum < 110 && !(x > 625 && y < 475 && x < 690)) {
      data[i] = 236 - lum * 0.3; data[i + 1] = 222 - lum * 0.3; data[i + 2] = 190 - lum * 0.3;
    }
    // white neck/chest patch -> rusty orange
    if (inEll(x, y, 540, 530, 85, 50) && lum > 190) { data[i] = 214; data[i + 1] = 120; data[i + 2] = 58; }
  }
  // black eye stripe and bristle beard on top
  const marks = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024">
    <path d="M585 448 C600 440 625 442 650 458 L646 468 C625 458 603 458 588 462 Z" fill="#161412"/>
    <path d="M640 470 C646 485 646 500 638 514 C632 500 630 486 632 472 Z" fill="#1d1a17"/>
    <circle cx="607" cy="453" r="9" fill="#c8322a"/><circle cx="607" cy="453" r="4.5" fill="#f2d24a"/><circle cx="607" cy="453" r="2.2" fill="#111"/></svg>`;
  await sharp(data, { raw: info }).composite([{ input: Buffer.from(marks) }]).png().toFile('D:/AI/xochi/out/bartgeier-sketch.png');
  await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024"/><ellipse cx="590" cy="495" rx="105" ry="80" fill="#fff"/></svg>`)).png().toFile('D:/AI/xochi/masks/geier-head.png');
  fs.writeFileSync('D:/AI/xochi/jobs/sp-bartgeier3.json', JSON.stringify({
    name: 'sp-bartgeier3', template: 'D:/AI/xochi/out/bartgeier-sketch.png', mask: 'D:/AI/xochi/masks/geier-head.png',
    crop: [440, 380, 320, 240], out: 'D:/AI/xochi/out',
    prompt: 'classic natural history illustration, head of a bearded vulture (Gypaetus barbatus), pale cream feathered head, a black stripe through the eye ending in a black bristle beard under the bill, red eye ring around a pale eye, grey hooked bill, rusty orange neck, precise fine ink linework with delicate watercolor, highly detailed',
    negative: 'black head, bald head, photo, 3d render, cartoon, blurry, text, frame',
    width: 1152, height: 864, seeds: [1, 2, 3, 4], steps: 30, cfg: 6, denoise: 0.5, control: 0,
    vae: 'sdxl-vae-fp16-fix.safetensors', cutout: true
  }, null, 2));
  await sharp('D:/AI/xochi/out/bartgeier-sketch.png').resize(512).jpeg().toFile('D:/AI/xochi/out/check-geier.jpg');
})();
