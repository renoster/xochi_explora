import type { Component } from 'svelte';
import Painted from '../Painted.svelte';
import { paintedSpecies } from '../painted';
import Alpensalamander from './Alpensalamander.svelte';
import Auerhuhn from './Auerhuhn.svelte';
import Bartgeier from './Bartgeier.svelte';
import Eisvogel from './Eisvogel.svelte';
import Frauenschuh from './Frauenschuh.svelte';
import Gelbbauchunke from './Gelbbauchunke.svelte';
import Sonnentau from './Sonnentau.svelte';
import Walhai from './Walhai.svelte';
import Karettschildkroete from './Karettschildkroete.svelte';
import Pfauentruthuhn from './Pfauentruthuhn.svelte';
import Motmot from './Motmot.svelte';
import Flamingo from './Flamingo.svelte';
import Ceiba from './Ceiba.svelte';
import Sacnicte from './Sacnicte.svelte';
import Kolibri from './Kolibri.svelte';
import Buckelwal from './Buckelwal.svelte';
import Seeloewe from './Seeloewe.svelte';
import Mobula from './Mobula.svelte';
import Golfina from './Golfina.svelte';
import Cardon from './Cardon.svelte';
import Xantuskolibri from './Xantuskolibri.svelte';
import Manta from './Manta.svelte';
import Orca from './Orca.svelte';
import Drawn from './Drawn.svelte';
import Planet, { planetBox, planetR } from './Planet.svelte';
import drawn from './drawn.json';

const drawnPics = drawn as unknown as Record<string, { src: string; box: [number, number, number, number] }>;

/** Species artwork (SVG <g> drawn around the origin). */
export const art: Record<string, Component> = {
  alpensalamander: Alpensalamander,
  auerhuhn: Auerhuhn,
  bartgeier: Bartgeier,
  eisvogel: Eisvogel,
  frauenschuh: Frauenschuh,
  gelbbauchunke: Gelbbauchunke,
  sonnentau: Sonnentau,
  walhai: Walhai,
  karettschildkroete: Karettschildkroete,
  pfauentruthuhn: Pfauentruthuhn,
  motmot: Motmot,
  flamingo: Flamingo,
  ceiba: Ceiba,
  sacnicte: Sacnicte,
  kolibri: Kolibri,
  buckelwal: Buckelwal,
  seeloewe: Seeloewe,
  mobula: Mobula,
  golfina: Golfina,
  cardon: Cardon,
  xantuskolibri: Xantuskolibri,
  manta: Manta,
  orca: Orca,
  ...Object.fromEntries(Object.keys(drawnPics).map((id) => [id, Drawn])),
  ...Object.fromEntries(Object.keys(planetR).map((id) => [id, Planet]))
};

/** Bounding box of each artwork [x, y, width, height] in its own units (for stickers, cards, hit areas). */
export const artBox: Record<string, [number, number, number, number]> = {
  alpensalamander: [-110, -50, 196, 56],
  auerhuhn: [-115, -160, 195, 164],
  bartgeier: [-116, -98, 204, 170],
  eisvogel: [-64, -98, 162, 100],
  frauenschuh: [-56, -188, 118, 190],
  gelbbauchunke: [-64, -68, 128, 72],
  sonnentau: [-62, -110, 124, 114],
  walhai: [-164, -74, 320, 132],
  karettschildkroete: [-94, -88, 204, 176],
  pfauentruthuhn: [-102, -140, 178, 144],
  motmot: [-30, -94, 82, 236],
  flamingo: [-62, -258, 134, 262],
  ceiba: [-224, -574, 448, 576],
  sacnicte: [-118, -228, 230, 230],
  kolibri: [-52, -34, 108, 68],
  buckelwal: [-96, -232, 206, 258],
  seeloewe: [-94, -160, 170, 162],
  mobula: [-100, -56, 170, 120],
  golfina: [-142, -66, 232, 132],
  cardon: [-150, -440, 300, 442],
  xantuskolibri: [-46, -34, 98, 60],
  manta: [-122, -78, 222, 156],
  orca: [-154, -102, 290, 168],
  ...Object.fromEntries(Object.entries(drawnPics).map(([id, d]) => [id, d.box])),
  ...Object.fromEntries(Object.keys(planetR).map((id) => [id, planetBox(id)]))
};

/**
 * The artwork to show for a species: its painting when painted art is on and one exists
 * (render it as <Art id={sp.id} />; the drawn components ignore the id), otherwise the drawing.
 */
export const artOf = (id: string): Component<{ id: string }> | undefined =>
  (paintedSpecies(id) ? Painted : art[id]) as Component<{ id: string }> | undefined;

/** The box of whichever artwork artOf() gives. */
export const boxOf = (id: string): [number, number, number, number] =>
  paintedSpecies(id)?.box ?? artBox[id] ?? [-80, -120, 160, 120];

/** viewBox that frames an artwork with some padding, square-ish. */
export function frame(id: string, pad = 0.12): string {
  const [x, y, w, h] = boxOf(id);
  const s = Math.max(w, h) * (1 + pad * 2);
  return `${x + w / 2 - s / 2} ${y + h / 2 - s / 2} ${s} ${s}`;
}
