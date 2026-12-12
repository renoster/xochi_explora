// The five oceans for the end of the Erdteile-Puzzle: she taps the blue and hears its name.
// Simple borders, good enough for a finger on a globe (not the official IHO limits): the Arctic Ocean north of
// the Arctic Circle (and Hudson Bay), the Southern Ocean south of 58° S, the Indian Ocean between Africa (Cape
// Agulhas, 20° E) and Australia, the Atlantic between the Americas and Europe/Africa, the Pacific everywhere else.

export type OceanId = 'atlantik' | 'pazifik' | 'indik' | 'arktis' | 'suedpolar';

export interface Ocean {
  id: OceanId;
  /** The name shown on the bubble (German / Spanish). */
  label: string;
}

export const OCEANS: Ocean[] = [
  { id: 'pazifik', label: 'Pazifik · Pacífico' },
  { id: 'atlantik', label: 'Atlantik · Atlántico' },
  { id: 'indik', label: 'Indischer Ozean · Océano Índico' },
  { id: 'arktis', label: 'Nordpolarmeer · Océano Ártico' },
  { id: 'suedpolar', label: 'Südpolarmeer · Océano Austral' }
];
export const oceanById = Object.fromEntries(OCEANS.map((o) => [o.id, o])) as Record<OceanId, Ocean>;

const norm = (lon: number) => ((((lon + 180) % 360) + 360) % 360) - 180;

/** The Atlantic side of the Americas, where the two oceans meet at the coasts of Mexico and Central America. */
function atlanticOfAmericas(lat: number, lon: number): boolean {
  if (lon > -70) return true; // east of the Andes and of New England: open Atlantic (checked against Europe/Africa below)
  if (lat >= 23) return lon > -100; // Gulf of Mexico and the US east coast (the Pacific coast is west of -105)
  if (lat >= 17) return lon > -98; // Gulf of Mexico down to Veracruz and Yucatán; the Pacific coast of Mexico is further west
  if (lat >= 15) return lon > -89; // the Caribbean off Belize and Honduras
  if (lat >= 9) return lon > -85.5; // the Caribbean off Nicaragua, Costa Rica and Panama
  return false; // south of Panama the coast west of 70° W is the Pacific (Colombia, Ecuador, Peru, Chile)
}

/** Which ocean a sea point belongs to; null for the Caspian Sea (a lake, no ocean). */
export function oceanAt(lat: number, lon: number): OceanId | null {
  lon = norm(lon);
  if (lon > 46 && lon < 55.5 && lat > 36 && lat < 47.5) return null; // the Caspian Sea
  if (lat > 66.5) return 'arktis';
  if (lat > 51 && lat < 66.5 && lon > -95 && lon < -76) return 'arktis'; // Hudson Bay
  if (lat < -58) return 'suedpolar';
  // the Indian Ocean: east of Cape Agulhas, south of Asia, west of Australia and of the Indonesian islands
  if (lon >= 20 && lon < 100 && lat < 30) return 'indik';
  if (lon >= 100 && lon < 147 && lat < -8) return 'indik';
  // the Atlantic: between the Americas and Europe/Africa, the Mediterranean included
  if (lon < 20 && atlanticOfAmericas(lat, lon)) return 'atlantik';
  if (lon >= 20 && lon < 42 && lat >= 30 && lat < 47) return 'atlantik'; // the eastern Mediterranean and the Black Sea
  if (lon >= 9 && lon < 32 && lat >= 53 && lat <= 66.5) return 'atlantik'; // the Baltic Sea
  return 'pazifik';
}
