// The land and the continents as pictures in plate carrée (longitude right, latitude up), drawn once from the
// Natural Earth outlines. Every globe pixel then looks up "land or sea" / "which continent" here.
import land from '../../content/world/land.json';
import continentData from '../../content/world/continents.json';
import { CONTINENTS, type ContinentId } from './continents';
import { MW, MH } from './globeRender';

type Ring = number[][];
export const lx = (lon: number) => ((lon + 180) / 360) * MW;
export const ly = (lat: number) => ((90 - lat) / 180) * MH;

function fillRings(g: CanvasRenderingContext2D, rings: Ring[]) {
  g.beginPath();
  for (const ring of rings) {
    ring.forEach(([lon, lat], i) => (i ? g.lineTo(lx(lon), ly(lat)) : g.moveTo(lx(lon), ly(lat))));
    g.closePath();
  }
  g.fill('evenodd');
}

let mask: Uint8Array | null = null;
/** 1 = land, 0 = sea. */
export function landMask(): Uint8Array {
  if (mask) return mask;
  const c = document.createElement('canvas');
  c.width = MW;
  c.height = MH;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.fillStyle = '#fff';
  for (const ring of (land as { rings: number[][][] }).rings) {
    g.beginPath();
    ring.forEach(([lon, lat], i) => {
      if (i) g.lineTo(lx(lon), ly(lat));
      else g.moveTo(lx(lon), ly(lat));
    });
    g.closePath();
    g.fill();
  }
  const px = g.getImageData(0, 0, MW, MH).data;
  mask = new Uint8Array(MW * MH);
  for (let i = 0; i < mask.length; i++) mask[i] = px[i * 4] > 127 ? 1 : 0;
  return mask;
}

// The continents as a picture of numbers: 0 = sea, i = CONTINENTS[i - 1]. Each continent is drawn alone
// and read back, so the soft edges of one never mix into another's number.
let cmask: Uint8Array | null = null;
export function continentMask(): Uint8Array {
  if (cmask) return cmask;
  const c = document.createElement('canvas');
  c.width = MW;
  c.height = MH;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  const data = continentData as { continents: Record<string, Ring[]>; split: { lon: number; west: ContinentId; east: ContinentId; rings: Ring[] } };
  cmask = new Uint8Array(MW * MH);
  CONTINENTS.forEach((ct, k) => {
    g.clearRect(0, 0, MW, MH);
    g.fillStyle = '#fff';
    fillRings(g, data.continents[ct.id] ?? []);
    // Russia: west of the Urals is Europe, east of them Asia
    const sp = data.split;
    if (ct.id === sp.west || ct.id === sp.east) {
      g.save();
      g.beginPath();
      if (ct.id === sp.west) g.rect(0, 0, lx(sp.lon), MH);
      else g.rect(lx(sp.lon), 0, MW - lx(sp.lon), MH);
      g.clip();
      fillRings(g, sp.rings);
      g.restore();
    }
    const px = g.getImageData(0, 0, MW, MH).data;
    for (let i = 0; i < cmask!.length; i++) if (px[i * 4 + 3] > 127) cmask![i] = k + 1;
  });
  return cmask;
}
