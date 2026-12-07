// Round map island for the dinosaur place: a circle cut from the painted scene, with the Brachiosaurus in it
// so the place reads as "dinosaurs" at a glance. node art-src/tools/dino-isle.cjs -> D:/AI/xochi/out/isle-dinos-scene.png
const sharp = require('sharp');
const S = 1024;
(async () => {
  const bg = await sharp('D:/AI/xochi/out/dn-hires-1.png').extract({ left: 560, top: 98, width: 1150, height: 1150 }).resize(S, S).toBuffer();
  const dino = await sharp('D:/AI/xochi/out/dn-brachiosaurus-c-22-cutout.png').trim().resize({ height: 620 }).toBuffer();
  const circle = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}"><circle cx="512" cy="512" r="500" fill="#fff"/></svg>`);
  await sharp(bg).composite([{ input: dino, left: 90, top: 330 }, { input: circle, blend: 'dest-in' }]).png().toFile('D:/AI/xochi/out/isle-dinos-scene.png');
  console.log('D:/AI/xochi/out/isle-dinos-scene.png');
})();
