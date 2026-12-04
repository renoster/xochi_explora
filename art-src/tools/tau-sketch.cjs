// Hand-drawn layout of a round-leaved sundew rosette, to be painted over with img2img (SDXL alone draws flowers).
const sharp = require('C:/Users/wolfg/OneDrive/Programmieren/Claude_Code/xochi_explora/node_modules/sharp');
const fs = require('fs');
const cx = 512, cy = 640;
let leaves = '';
const N = 11;
for (let k = 0; k < N; k++) {
  const a = (k / N) * Math.PI * 2 + 0.2;
  const len = 150 + (k % 3) * 28;
  const lx = cx + Math.cos(a) * len, ly = cy + Math.sin(a) * len * 0.5 - 18;
  const r = 40 + (k % 2) * 6;
  const back = Math.sin(a) < 0; // leaves at the back are drawn first and darker
  let hairs = '';
  for (let h = 0; h < 26; h++) {
    const b = (h / 26) * Math.PI * 2;
    const x1 = lx + Math.cos(b) * r * 0.55, y1 = ly + Math.sin(b) * r * 0.45;
    const x2 = lx + Math.cos(b) * (r + 16), y2 = ly + Math.sin(b) * (r * 0.8 + 12);
    hairs += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#a3221c" stroke-width="2.2"/><circle cx="${x2}" cy="${y2}" r="4" fill="#f3efe6" stroke="#c9a9a0" stroke-width="0.8"/>`;
  }
  const leaf = `<path d="M${cx} ${cy} L${lx} ${ly}" stroke="#7a8a3a" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="${lx}" cy="${ly}" rx="${r}" ry="${r * 0.78}" fill="${back ? '#9c3a2c' : '#b8452f'}"/>
    <ellipse cx="${lx}" cy="${ly}" rx="${r * 0.55}" ry="${r * 0.4}" fill="#8f9a3e" opacity="0.55"/>${hairs}`;
  leaves = back ? leaf + leaves : leaves + leaf;
}
let moss = '';
for (let i = 0; i < 260; i++) {
  const t = (i * 137.5) % 360 * Math.PI / 180, rr = Math.sqrt((i * 7919) % 1000 / 1000);
  const x = cx + Math.cos(t) * rr * 300, y = cy + 70 + Math.sin(t) * rr * 85;
  moss += `<circle cx="${x}" cy="${y}" r="${7 + (i % 5)}" fill="${['#6e8f35', '#88a640', '#a24a3a', '#5d7a2c', '#9bb04a'][i % 5]}"/>`;
}
const stalk = `<path d="M${cx} ${cy - 10} C${cx + 10} 470 ${cx - 6} 320 ${cx + 8} 200" stroke="#7b6a3a" stroke-width="5" fill="none"/>
  ${[[cx + 8, 200], [cx + 22, 218], [cx - 6, 226], [cx + 26, 246]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#f5f2ea" stroke="#b9b39a"/>`).join('')}`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024" fill="#fff"/>
  <ellipse cx="${cx}" cy="${cy + 80}" rx="320" ry="100" fill="#71913a"/>${moss}${stalk}${leaves}</svg>`;
(async () => {
  await sharp(Buffer.from(svg)).blur(1.2).png().toFile('D:/AI/xochi/out/tau-sketch.png');
  const j = JSON.parse(fs.readFileSync('D:/AI/xochi/jobs/sp-sonnentau2.json'));
  Object.assign(j, { name: 'sp-sonnentau3', template: 'D:/AI/xochi/out/tau-sketch.png', denoise: 0.6, seeds: [1, 2, 3, 4, 5, 6] });
  fs.writeFileSync('D:/AI/xochi/jobs/sp-sonnentau3.json', JSON.stringify(j, null, 2));
  await sharp('D:/AI/xochi/out/tau-sketch.png').resize(400).jpeg().toFile('D:/AI/xochi/out/check-tau.jpg');
})();
