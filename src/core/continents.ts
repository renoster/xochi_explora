// The seven continents ("Erdteile", Weltall part 2): colour on the globe, where the animal sits, and who lives there.
// Europe and North America show animals Xochi knows already (the ibex, and Xochi herself, an axolotl from Mexico).

export type ContinentId = 'europa' | 'asien' | 'afrika' | 'nordamerika' | 'suedamerika' | 'australien' | 'antarktis';

export interface Continent {
  id: ContinentId;
  /** Paint colour on the globe. */
  color: [number, number, number];
  /** Where its animal stands on the globe (roughly the middle of the land). */
  at: { lat: number; lon: number };
  /** The species that lives here; 'xochi' = Xochi herself. */
  animal: string;
}

export const CONTINENTS: Continent[] = [
  { id: 'europa', color: [214, 139, 192], at: { lat: 52, lon: 22 }, animal: 'steinbock' },
  { id: 'asien', color: [232, 207, 88], at: { lat: 44, lon: 95 }, animal: 'panda' },
  { id: 'afrika', color: [242, 170, 84], at: { lat: 6, lon: 21 }, animal: 'giraffe' },
  { id: 'nordamerika', color: [124, 193, 106], at: { lat: 42, lon: -100 }, animal: 'xochi' },
  { id: 'suedamerika', color: [229, 122, 95], at: { lat: -12, lon: -60 }, animal: 'faultier' },
  { id: 'australien', color: [170, 136, 216], at: { lat: -25, lon: 134 }, animal: 'kaenguru' },
  { id: 'antarktis', color: [236, 242, 248], at: { lat: -78, lon: 20 }, animal: 'kaiserpinguin' }
];

export const continentById = Object.fromEntries(CONTINENTS.map((c) => [c.id, c])) as Record<ContinentId, Continent>;
/** Index in the land mask: 0 = sea, 1… = CONTINENTS[i - 1]. */
export const continentIndex = (id: ContinentId) => CONTINENTS.findIndex((c) => c.id === id) + 1;

/** The view that shows a continent best: its middle in front (the poles only tilted towards us, not straight on). */
export function viewOf(id: ContinentId): { lat0: number; lon0: number } {
  const c = continentById[id];
  return { lat0: Math.max(-55, Math.min(50, c.at.lat)), lon0: c.at.lon };
}
