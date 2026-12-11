// Winter scenes: turns a painted summer scene into a rough snow template (meadows white, trees snow-dusted,
// water and rocks greyer), which img2img then repaints as real snow. SDXL alone keeps the green meadows.
//   node art-src/tools/winterize.cjs <in.png> <out.png>
const sharp = require('sharp');
const [, , inFile, outFile] = process.argv;
const SNOW = [238, 242, 248];
const mix = (a, b, t) => Math.round(a + (b - a) * t);

(async () => {
  const { data, info } = await sharp(inFile).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 3) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const l = (max + min) / 510;
    const sat = max === min ? 0 : (max - min) / (255 - Math.abs(max + min - 255));
    let h = 0;
    if (max !== min) {
      if (max === r) h = ((g - b) / (max - min)) % 6;
      else if (max === g) h = (b - r) / (max - min) + 2;
      else h = (r - g) / (max - min) + 4;
      h = (h * 60 + 360) % 360;
    }
    let t = 0;
    const greenish = h >= 45 && h <= 170 && sat > 0.12;
    if (greenish && l > 0.3) t = 0.9; // meadows: snow
    else if (greenish) t = 0.3; // dark spruce: snow-dusted
    else if (h > 170 && h < 260 && sat > 0.15) t = 0.25; // water: paler, icy
    else t = 0.2; // rocks, roofs, sky: a little colder
    const grey = (r + g + b) / 3;
    data[i] = mix(mix(r, grey, 0.4), SNOW[0], t);
    data[i + 1] = mix(mix(g, grey, 0.4), SNOW[1], t);
    data[i + 2] = mix(mix(b, grey, 0.4), SNOW[2], t);
  }
  await sharp(data, { raw: info }).png().toFile(outFile);
  console.log(outFile);
})();
