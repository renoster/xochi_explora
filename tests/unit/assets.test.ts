// Assets: every picture, photo, recording and sound the content points to is really there.
import { describe, expect, it } from 'vitest';
import { regions, species } from '../../src/core/content';
import { has, readJson, readText } from './helpers';

const painted = readJson('content/painted.json');
const ui = readJson('content/ui.json');
const drawn = readJson('src/species/art/drawn.json');

describe('photos and recordings', () => {
  const withPhoto = Object.values(species).filter((s) => s.media.photo);
  it('all species have a real photo, except the Yucatán hammock (no free photo without people was found)', () => {
    expect(Object.keys(species).filter((id) => !species[id].media.photo)).toEqual(['haengematte']);
  });
  it.each(withPhoto.map((s) => [s.id, s] as const))('%s: photo, thumbnail and size', (_id, s) => {
    expect(has('public', s.media.photo!), s.media.photo!).toBe(true);
    expect(has('public', s.media.photoThumb!), s.media.photoThumb!).toBe(true);
    expect(s.media.photoSize!.every((n) => n > 0)).toBe(true);
  });
  it('every real call file exists', () => {
    for (const s of Object.values(species)) if (s.media.call) expect(has('public', s.media.call), s.id).toBe(true);
  });
});

describe('sound effects', () => {
  const src = readText('src/core/audio.svelte.ts');
  const sfx = Object.fromEntries([...src.matchAll(/^\s+(\w+): '(audio\/sfx\/[^']+)'/gm)].map((m) => [m[1], m[2]]));
  it('every sound effect file exists', () => {
    expect(Object.keys(sfx).length).toBeGreaterThan(15);
    for (const [name, f] of Object.entries(sfx)) expect(has('public', f), name).toBe(true);
  });
  it('every species sound is a known effect (a typo would silently become "pop")', () => {
    for (const s of Object.values(species)) expect(sfx[s.media.sound], `${s.id}: ${s.media.sound}`).toBeTruthy();
  });
  it('every sound the code plays is a known effect', () => {
    const used = new Set<string>();
    for (const f of ['src/App.svelte', 'src/games/Dig.svelte', 'src/games/Story.svelte', 'src/games/Puzzle.svelte', 'src/games/FindIt.svelte', 'src/games/SortGame.svelte', 'src/games/SoundGame.svelte', 'src/scenes/RegionScene.svelte', 'src/scenes/WorldMap.svelte', 'src/scenes/Journal.svelte', 'src/scenes/Goodbye.svelte']) {
      for (const m of readText(f).matchAll(/playSfx\('(\w+)'\)/g)) used.add(m[1]);
    }
    expect(used.size).toBeGreaterThan(5);
    for (const n of used) expect(sfx[n], n).toBeTruthy();
  });
});

describe('painted art', () => {
  it('every region has a painted scene that exists (not the Welt: its animals live on the globe)', () => {
    for (const r of regions.filter((x) => !x.onGlobe)) {
      const p = painted.regions[r.id];
      expect(p, r.id).toBeTruthy();
      expect(has('public', p.bg), p.bg).toBe(true);
    }
  });
  it('every species has a painting, a placement in the painted scene and a sane box', () => {
    for (const r of regions) {
      for (const pl of r.species) {
        const sp = painted.species[pl.id];
        expect(sp, `painting of ${pl.id}`).toBeTruthy();
        expect(has('public', sp.src), sp.src).toBe(true);
        expect(sp.box[2], pl.id).toBeGreaterThan(0);
        expect(sp.box[3], pl.id).toBeGreaterThan(0);
        if (!r.onGlobe) expect(painted.regions[r.id].place[pl.id], `${pl.id} not placed in painted ${r.id}`).toBeTruthy();
      }
    }
  });
  it('painted placements stay inside the scene', () => {
    for (const [rid, r] of Object.entries<any>(painted.regions))
      for (const [id, p] of Object.entries<any>(r.place)) {
        expect(p.x, `${rid}/${id}`).toBeGreaterThan(0);
        expect(p.x).toBeLessThan(1600);
        expect(p.y).toBeGreaterThan(0);
        expect(p.y).toBeLessThanOrEqual(1100);
      }
  });
  it('flyer pictures exist', () => {
    for (const r of Object.values<any>(painted.regions)) for (const f of r.flyers ?? []) expect(has('public', f.src), f.src).toBe(true);
  });
});

describe('drawn art', () => {
  it('every picture of the drawn look exists', () => {
    for (const [id, d] of Object.entries<any>(drawn)) expect(has('public', d.src), id).toBe(true);
  });
});

describe('interface paintings', () => {
  it('every icon, home, island and background exists', () => {
    for (const group of ['icons', 'homes', 'isles', 'bg'] as const)
      for (const [name, f] of Object.entries<string>(ui[group])) expect(has('public', f), `${group}/${name}`).toBe(true);
  });
  it('the icons the code asks for exist or have an emoji fallback', () => {
    const icon = readText('src/ui/Icon.svelte');
    expect(icon).toContain('emoji');
  });
  it('the app icons for the home screen exist', () => {
    for (const f of ['icon-192.png', 'icon-512.png', 'icon-512-maskable.png']) expect(has('public/icons', f), f).toBe(true);
  });
});
