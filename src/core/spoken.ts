// Every sentence the game can speak, in one list grouped for the parents (family voices, spec §4.2).
// It is built from the same content files as the voice generator (scripts/gen-voice.mjs collectLines),
// so a line that has a generated voice file can also be recorded by the family. A unit test keeps both in step.
import type { Bi } from './i18n';
import { regions, species, type Species } from './content';

export interface SpokenLine {
  key: string;
  text: Bi;
  /** What the line is about, shown small beside it (the animal's name). */
  about?: string;
}

export interface SpokenGroup {
  id: string;
  title: Bi;
  lines: SpokenLine[];
}

const lineFiles = import.meta.glob<Record<string, Bi>>('../../content/lines/*.json', { eager: true, import: 'default' });
/** content/lines/<name>.json → its lines, keyed "<name>.<line>". */
const lineFile = (name: string): Record<string, Bi> => lineFiles[`../../content/lines/${name}.json`] ?? {};

/** The family's own hello: free to phrase, only for family members (not for someone speaking as Xochi). */
export const HELLO_KEY = 'family.hello';
export const helloText: Bi = {
  de: 'Hallo, hier ist … ! Viel Spaß beim Entdecken mit Xochi!',
  es: '¡Hola, aquí está … ! ¡Que te diviertas explorando con Xochi!'
};

/** Titles of the line files that are not about a region (games and stories). */
const FILE_TITLES: Record<string, Bi> = {
  xochi: { de: 'Xochi: Begrüßung, Lob & Spiele', es: 'Xochi: saludo, elogios y juegos' },
  story: { de: 'Geschichten', es: 'Cuentos' },
  season: { de: 'Jahreszeiten', es: 'Estaciones' },
  space: { de: 'Weltall-Spiele', es: 'Juegos del espacio' },
  continents: { de: 'Erdteile', es: 'Continentes' },
  flight: { de: 'Familienflug', es: 'Vuelo en familia' },
  maya: { de: 'Maya-Spiele', es: 'Juegos mayas' }
};

/** All spoken lines of one species, in the order they come up in the game. */
function speciesLines(s: Species): SpokenLine[] {
  const about = s.names.de;
  const kid = Object.entries(s.kid).filter((e): e is [string, Bi] => !!e[1]);
  return [...kid.map(([n, t]) => ({ key: `${s.id}.${n}`, text: t, about })), ...s.facts.map((f) => ({ key: f.key, text: { de: f.de, es: f.es }, about }))];
}

let cache: SpokenGroup[] | null = null;

/**
 * Every spoken line, grouped: Xochi's own lines first, then each region with its animals, then the games and
 * stories. Each key appears exactly once.
 */
export function spokenGroups(): SpokenGroup[] {
  if (cache) return cache;
  const groups: SpokenGroup[] = [];
  const fileGroup = (name: string): SpokenGroup => ({
    id: name,
    title: FILE_TITLES[name] ?? { de: name, es: name },
    lines: Object.entries(lineFile(name)).map(([n, t]) => ({ key: `${name}.${n}`, text: t }))
  });
  groups.push(fileGroup('xochi'));
  const placed = new Set<string>();
  for (const r of regions) {
    const ls: SpokenLine[] = Object.entries(r.lines).flatMap(([n, t]) => (t ? [{ key: `${r.id}.${n}`, text: t }] : []));
    // the region's species in scene order, then any others that belong to it
    const ids = [...r.species.map((p) => p.id), ...Object.values(species).filter((s) => s.region === r.id).map((s) => s.id)];
    for (const id of ids) {
      if (placed.has(id) || !species[id]) continue;
      placed.add(id);
      ls.push(...speciesLines(species[id]));
    }
    if (ls.length) groups.push({ id: `region.${r.id}`, title: r.names, lines: ls });
  }
  const rest = Object.values(species).filter((s) => !placed.has(s.id));
  if (rest.length) groups.push({ id: 'other', title: { de: 'Weitere', es: 'Otros' }, lines: rest.flatMap(speciesLines) });
  const files = Object.keys(lineFiles)
    .map((p) => p.split('/').pop()!.replace(/\.json$/, ''))
    .filter((n) => n !== 'xochi');
  const order = Object.keys(FILE_TITLES);
  files.sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99) || a.localeCompare(b));
  for (const n of files) groups.push(fileGroup(n));
  cache = groups;
  return groups;
}

/** key → text of every spoken line (without the family hello). */
export function spokenTexts(): Map<string, Bi> {
  return new Map(spokenGroups().flatMap((g) => g.lines.map((l) => [l.key, l.text] as const)));
}
