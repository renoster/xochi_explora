// Round map island for Maya & Azteken: a circle cut from the painted scene around the pyramid, like the other
// painted islands. node art-src/tools/maya-isle.cjs -> D:/AI/xochi/out/isle-maya-scene.png
const sharp = require('C:/Users/wolfg/OneDrive/Programmieren/Claude_Code/xochi_explora/node_modules/sharp');
const S = 1024;
(async () => {
  const src = 'D:/AI/xochi/out/my-scene-hires-1.png';
  const { width, height } = await sharp(src).metadata();
  // the pyramid stands at about x 0.51, y 0.42 of the scene; take a square around it, a bit below to show the grass
  const side = Math.round(height * 0.82);
  const left = Math.round(width * 0.51 - side / 2);
  const top = Math.round(height * 0.1);
  const bg = await sharp(src).extract({ left, top, width: side, height: side }).resize(S, S).toBuffer();
  const circle = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}"><circle cx="512" cy="512" r="500" fill="#fff"/></svg>`);
  await sharp(bg).composite([{ input: circle, blend: 'dest-in' }]).png().toFile('D:/AI/xochi/out/isle-maya-scene.png');
  console.log('D:/AI/xochi/out/isle-maya-scene.png');
})();
