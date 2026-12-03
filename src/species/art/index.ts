import type { Component } from 'svelte';
import Alpensalamander from './Alpensalamander.svelte';
import Auerhuhn from './Auerhuhn.svelte';
import Bartgeier from './Bartgeier.svelte';
import Eisvogel from './Eisvogel.svelte';
import Frauenschuh from './Frauenschuh.svelte';
import Gelbbauchunke from './Gelbbauchunke.svelte';
import Sonnentau from './Sonnentau.svelte';

/** Species artwork (SVG <g> drawn around the origin). */
export const art: Record<string, Component> = {
  alpensalamander: Alpensalamander,
  auerhuhn: Auerhuhn,
  bartgeier: Bartgeier,
  eisvogel: Eisvogel,
  frauenschuh: Frauenschuh,
  gelbbauchunke: Gelbbauchunke,
  sonnentau: Sonnentau
};

/** Bounding box of each artwork [x, y, width, height] in its own units (for stickers, cards, hit areas). */
export const artBox: Record<string, [number, number, number, number]> = {
  alpensalamander: [-110, -50, 196, 56],
  auerhuhn: [-115, -160, 195, 164],
  bartgeier: [-116, -98, 204, 170],
  eisvogel: [-64, -98, 162, 100],
  frauenschuh: [-56, -188, 118, 190],
  gelbbauchunke: [-64, -68, 128, 72],
  sonnentau: [-62, -110, 124, 114]
};

/** viewBox that frames an artwork with some padding, square-ish. */
export function frame(id: string, pad = 0.12): string {
  const [x, y, w, h] = artBox[id] ?? [-100, -100, 200, 200];
  const s = Math.max(w, h) * (1 + pad * 2);
  return `${x + w / 2 - s / 2} ${y + h / 2 - s / 2} ${s} ${s}`;
}
