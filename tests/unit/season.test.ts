// Seasonal surprises: which season a date is, what each season changes, and that Xochi tells it once a season.
import { beforeEach, describe, expect, it } from 'vitest';
import { SEASONS, seasonOf, seasons, seasonText } from '../../src/core/season';
import { currentSeason, seasonNews, seasonRegion } from '../../src/core/seasonNow.svelte';
import { settings } from '../../src/core/settings.svelte';
import { progress, resetProgress } from '../../src/core/progress.svelte';
import { has, listFiles, readJson } from './helpers';

const regionIds = listFiles('content/regions', '.json').map((f) => f.replace('.json', ''));
const speciesOfRegion = (r: string) => readJson<{ species: { id: string }[] }>('content/regions', `${r}.json`).species.map((p) => p.id);
const painted = readJson<{ species: Record<string, { src: string }> }>('content/painted.json');

describe('the season of a date', () => {
  it.each([
    ['2026-12-11', 'winter'],
    ['2027-01-15', 'winter'],
    ['2027-02-28', 'winter'],
    ['2027-03-01', 'spring'],
    ['2027-05-31', 'spring'],
    ['2027-06-01', 'summer'],
    ['2027-08-31', 'summer'],
    ['2027-09-01', 'autumn'],
    ['2027-11-02', 'autumn'],
    ['2027-12-01', 'winter']
  ])('%s is %s', (d, s) => {
    expect(seasonOf(new Date(d + 'T12:00:00'))).toBe(s);
  });
  it('parents can pick a season by hand', () => {
    settings.season = 'summer';
    expect(currentSeason()).toBe('summer');
    settings.season = 'auto';
    expect(currentSeason()).toBe(seasonOf(new Date()));
  });
});

describe('what the seasons change', () => {
  it('every season has a surprise', () => {
    for (const s of SEASONS) expect(Object.keys(seasons[s].regions).length + (seasons[s].map ? 1 : 0), s).toBeGreaterThan(0);
  });
  it('the plan: snow and a sleeping marmot in winter, the displaying capercaillie in spring, whale sharks in summer, monarchs in autumn', () => {
    expect(seasons.winter.regions.oberbayern.snow).toBe(true);
    expect(seasons.winter.regions.oberbayern.sleep).toEqual(['murmeltier']);
    expect(seasons.winter.regions.loscabos.extras?.map((e) => e.kind === 'young' && e.of)).toEqual(['buckelwal', 'grauwal']);
    expect(seasons.spring.regions.oberbayern.tap).toHaveProperty('auerhuhn');
    expect(seasons.spring.regions.oberbayern.sing).toEqual(['auerhuhn']);
    expect(seasons.summer.regions.cancun.tap).toHaveProperty('walhai');
    expect(seasons.autumn.map?.monarchs).toBe(true);
  });
  for (const s of SEASONS) {
    for (const [r, sr] of Object.entries(seasons[s].regions)) {
      it(`${s} / ${r}: regions, species, lines and pictures exist`, () => {
        expect(regionIds).toContain(r);
        const ids = speciesOfRegion(r);
        const names = [sr.arrive, ...Object.values(sr.tap ?? {})].filter(Boolean) as string[];
        for (const n of names) expect(seasonText, n).toHaveProperty(n);
        for (const id of [...Object.keys(sr.tap ?? {}), ...(sr.sleep ?? []), ...(sr.sing ?? []), ...Object.keys(sr.art ?? {})]) expect(ids, id).toContain(id);
        for (const e of sr.extras ?? []) {
          if (e.kind === 'young') expect(ids).toContain(e.of);
          else expect(has('public', e.src), e.src).toBe(true);
        }
        for (const bg of [sr.bg, sr.bg2]) if (bg) expect(has('public', bg), bg).toBe(true);
        for (const a of Object.values(sr.art ?? {})) expect(painted.species, a).toHaveProperty(a);
        // a sleeping animal always says why it doesn't move
        for (const id of sr.sleep ?? []) expect(sr.tap, id).toHaveProperty(id);
      });
    }
  }
  it('the painted monarch for the map exists', () => {
    expect(painted.species).toHaveProperty('season-monarch');
  });
  it('every season line has text in both languages and is used', () => {
    const used = new Set(SEASONS.flatMap((s) => [
      seasons[s].map?.line,
      ...Object.values(seasons[s].regions).flatMap((sr) => [sr.arrive, ...Object.values(sr.tap ?? {})])
    ]));
    for (const [n, bi] of Object.entries(seasonText)) {
      expect(bi.de && bi.es, n).toBeTruthy();
      expect(used, n).toContain(n);
    }
  });
});

describe('Xochi tells the season news once a season', () => {
  beforeEach(() => {
    resetProgress();
    Object.assign(settings, { narration: 'de', season: 'winter' });
  });
  it('first visit tells it, the second visit not', () => {
    expect(seasonNews('oberbayern').map((l) => l.key)).toEqual(['season.winterOberbayern']);
    expect(seasonNews('oberbayern')).toEqual([]);
    expect(progress.seasonHeard.oberbayern).toBe('winter');
  });
  it('a new season tells its news again', () => {
    seasonNews('oberbayern');
    settings.season = 'spring';
    expect(seasonNews('oberbayern').map((l) => l.key)).toEqual(['season.springOberbayern']);
  });
  it('places without news this season stay quiet', () => {
    expect(seasonNews('cancun')).toEqual([]);
    expect(seasonNews('map')).toEqual([]);
    settings.season = 'autumn';
    expect(seasonNews('map').map((l) => l.key)).toEqual(['season.autumnMonarchs']);
  });
  it('the region of the season: Oberbayern in winter has snow, Cancún in winter nothing', () => {
    expect(seasonRegion('oberbayern').snow).toBe(true);
    expect(seasonRegion('cancun')).toEqual({});
  });
  it('resetting the progress forgets what was told', () => {
    seasonNews('oberbayern');
    resetProgress();
    expect(progress.seasonHeard).toEqual({});
  });
});
