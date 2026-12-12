// Content: every species and region file is complete, bilingual, sourced, and fits the scene.
import { describe, expect, it } from 'vitest';
import { regions, species, speciesOf, sortingOf, homesOf, voicedOf, credited, isPlayable } from '../../src/core/content';
import { sizePairs } from '../../src/games/size';
import { CONTINENTS } from '../../src/core/continents';
import { artBox } from '../../src/species/art';
import { listFiles, readJson } from './helpers';

const all = Object.values(species);
const hasText = (t: unknown) => typeof t === 'string' && t.trim().length > 1;
const bi = (b: any) => hasText(b?.de) && hasText(b?.es);

describe('species files', () => {
  it('has the 75 species: 42 nature (14 per region), 8 dinosaurs, the Sun, 8 planets and the Moon, 5 Erdteile animals and 10 things of the Maya & Azteken', () => {
    expect(all).toHaveLength(75);
    expect(all.filter((s) => s.region === 'maya').map((s) => s.id).sort()).toEqual(
      ['cempasuchil', 'haengematte', 'huipil', 'kakao', 'mais', 'monarchfalter', 'pyramide', 'quetzal', 'vanille', 'xolo']
    );
    expect(all.filter((s) => s.region === 'welt').map((s) => s.id).sort()).toEqual(['faultier', 'giraffe', 'kaenguru', 'kaiserpinguin', 'panda']);
    expect(all.filter((s) => s.region === 'dinos')).toHaveLength(8);
    expect(all.filter((s) => s.region === 'weltall').map((s) => s.id).sort()).toEqual(
      ['erde', 'jupiter', 'mars', 'merkur', 'mond', 'neptun', 'saturn', 'sonne', 'uranus', 'venus']
    );
  });

  it('every file name matches its id', () => {
    for (const f of listFiles('content/species', '.json')) {
      expect(readJson('content/species', f).id, f).toBe(f.replace('.json', ''));
    }
  });

  describe.each(all.map((s) => [s.id, s] as const))('%s', (_id, s) => {
    it('has names in German, Spanish and Latin', () => {
      expect(hasText(s.names.de) && hasText(s.names.es) && hasText(s.names.sci)).toBe(true);
    });
    it('Xochi lines exist in both languages (intro, hint, where)', () => {
      for (const k of ['intro', 'hint', 'where'] as const) expect(bi(s.kid[k]), `kid.${k}`).toBe(true);
    });
    it('has 3 to 6 facts with unique keys, growing stages, both languages', () => {
      expect(s.facts.length).toBeGreaterThanOrEqual(3);
      expect(s.facts.length).toBeLessThanOrEqual(6);
      expect(new Set(s.facts.map((f) => f.key)).size).toBe(s.facts.length);
      for (const f of s.facts) {
        expect(f.key.startsWith(`${s.id}.fact.`), f.key).toBe(true);
        expect(bi(f), f.key).toBe(true);
      }
    });
    it('has an animation and a sound', () => {
      expect(s.anim.length).toBeGreaterThan(0);
      expect(hasText(s.media.sound)).toBe(true);
    });
    it('the parent card is complete in both languages', () => {
      const c = s.parentCard;
      expect(bi(c.profile.size) && bi(c.profile.status)).toBe(true);
      expect(c.facts.length).toBeGreaterThanOrEqual(3);
      for (const f of c.facts) expect(bi(f.hook) && bi(f.deeper), f.key).toBe(true);
      expect(c.talkPrompts.de.length).toBeGreaterThan(0);
      expect(c.talkPrompts.es.length).toBe(c.talkPrompts.de.length);
      expect(bi(c.realWorld)).toBe(true);
    });
    it('is fact-checked: sources with web addresses that back every fact', () => {
      expect(s.factChecked.sources.length).toBeGreaterThan(0);
      expect(s.factChecked.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      for (const src of s.factChecked.sources) {
        expect(src.url, src.title).toMatch(/^https?:\/\//);
        expect(hasText(src.title)).toBe(true);
      }
      const backed = new Set(s.factChecked.sources.flatMap((x) => x.supports ?? []));
      for (const f of s.facts) expect(backed.has(f.key), `no source for ${f.key}`).toBe(true);
    });
    it('is placed in exactly the region it says', () => {
      const homes = regions.filter((r) => r.species.some((p) => p.id === s.id));
      expect(homes.map((r) => r.id)).toEqual([s.region]);
    });
    it('has drawn art with a box', () => {
      expect(artBox[s.id], 'artBox').toBeTruthy();
    });
    it('links to species that exist', () => {
      for (const l of s.links) expect(species[l], `link ${l}`).toBeTruthy();
    });
  });
});

describe('credits', () => {
  it('every real photo and call carries a licence that allows our use', () => {
    for (const s of all) {
      if (s.media.photo) expect(s.media.photoCredit, `${s.id} photo`).toBeTruthy();
      if (s.media.call) expect(s.media.callCredit, `${s.id} call`).toBeTruthy();
      for (const c of [s.media.photoCredit, s.media.callCredit]) {
        if (!c) continue;
        expect(c.license, s.id).not.toMatch(/\bND\b|No ?Deriv|all rights/i);
        expect(c.author && c.source && c.title, s.id).toBeTruthy();
      }
    }
  });
  it('the credits page lists every species that has a credit', () => {
    expect(credited().length).toBe(all.filter((s) => s.media.photoCredit || s.media.callCredit).length);
  });
});

describe('regions', () => {
  it('there are six islands and the Welt of the Erdteile game, in order, all playable, the islands with their lines', () => {
    expect(regions.map((r) => r.id)).toEqual(['oberbayern', 'cancun', 'loscabos', 'dinos', 'weltall', 'maya', 'welt']);
    expect(regions.map((r) => r.order)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(regions.filter((r) => r.onGlobe).map((r) => r.id)).toEqual(['welt']);
    for (const r of regions) {
      expect(isPlayable(r), r.id).toBe(true);
      expect(bi(r.names), r.id).toBe(true);
      if (!r.onGlobe) expect(bi(r.lines.arrive) && bi(r.lines.allFound), r.id).toBe(true);
    }
  });
  it('every Erdteile animal lives on a continent of the game, and every continent has an animal that exists', () => {
    const onGlobe = CONTINENTS.map((c) => c.animal);
    for (const p of regions.find((r) => r.id === 'welt')!.species) expect(onGlobe, p.id).toContain(p.id);
    for (const c of CONTINENTS) expect(c.animal === 'xochi' || !!species[c.animal], c.id).toBe(true);
  });
  it('species positions lie inside the 1600 x 1000 scene', () => {
    for (const r of regions.filter((x) => !x.onGlobe)) {
      for (const p of r.species) {
        expect(species[p.id], `${r.id}/${p.id}`).toBeTruthy();
        expect(p.x).toBeGreaterThanOrEqual(0);
        expect(p.x).toBeLessThanOrEqual(1600);
        expect(p.y).toBeGreaterThan(0);
        expect(p.y).toBeLessThanOrEqual(1100);
        expect(p.scale).toBeGreaterThan(0);
      }
      expect(new Set(r.species.map((p) => p.id)).size, `${r.id} duplicates`).toBe(r.species.length);
    }
  });
});

describe('games built from the content', () => {
  it('"Wer wohnt wo?" has at least 2 homes and 5 animals in every region that plays it (not the Weltall)', () => {
    expect(regions.filter((r) => r.sort === 'none').map((r) => r.id)).toEqual(['weltall', 'maya', 'welt']);
    for (const r of regions.filter((x) => x.sort !== 'none')) {
      const { pool, homes } = sortingOf(r.id);
      expect(homes.length, r.id).toBeGreaterThanOrEqual(2);
      expect(pool.length, r.id).toBeGreaterThanOrEqual(5);
      for (const s of pool) expect(homesOf(s).length).toBeGreaterThan(0);
    }
  });
  it('the dinosaur sorting uses only plants and hunters, and each dino says what it eats', () => {
    const { pool, homes } = sortingOf('dinos');
    expect(homes.sort()).toEqual(['hunters', 'plants']);
    for (const s of pool) expect(bi(s.kid.eats), s.id).toBe(true);
  });
  it('"Wer macht dieses Geräusch?" has enough animals with a call of their own', () => {
    expect(voicedOf('oberbayern').length).toBeGreaterThanOrEqual(2);
    expect(voicedOf('cancun').length).toBeGreaterThanOrEqual(2);
    expect(voicedOf('loscabos').length).toBeGreaterThanOrEqual(2);
  });
  it('"Wer ist größer?": every body has its real radius, and every body meets at least two others', () => {
    const bodies = speciesOf('weltall');
    for (const s of bodies) expect(s.attributes?.radiusKm, s.id).toBeGreaterThan(0);
    const pairs = sizePairs(bodies);
    for (const s of bodies) expect(pairs.filter((p) => p.includes(s)).length, s.id).toBeGreaterThanOrEqual(2);
    const has = (a: string, b: string) => pairs.some((p) => p.some((x) => x.id === a) && p.some((x) => x.id === b));
    expect(has('venus', 'erde')).toBe(false); // 5 % apart: too close to see
    expect(has('uranus', 'neptun')).toBe(false);
    expect(has('sonne', 'erde')).toBe(true);
  });
  it('speciesOf follows the scene order', () => {
    for (const r of regions) expect(speciesOf(r.id).map((s) => s.id)).toEqual(r.species.map((p) => p.id));
  });
});
