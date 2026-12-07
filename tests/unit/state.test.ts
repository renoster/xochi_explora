// Language, progress, settings, session timer, praise and the switch between painted and drawn art.
import { beforeEach, describe, expect, it } from 'vitest';
import { lines, xochi } from '../../src/core/i18n';
import { settings, otherLang } from '../../src/core/settings.svelte';
import { discover, isFound, progress, resetProgress } from '../../src/core/progress.svelte';
import { restartSession, secondsLeft, session } from '../../src/core/session.svelte';
import { praise } from '../../src/core/praise';
import { paintedHome, paintedRegion, paintedSpecies } from '../../src/species/painted';
import { artOf, boxOf, frame } from '../../src/species/art';

const bi = { de: 'Hallo', es: 'Hola' };

describe('narration (which language Xochi speaks)', () => {
  beforeEach(() => Object.assign(settings, { narration: 'de', primary: 'de' }));

  it('German only', () => {
    expect(lines('k', bi)).toEqual([{ key: 'k', lang: 'de', text: 'Hallo' }]);
  });
  it('Spanish only', () => {
    settings.narration = 'es';
    expect(lines('k', bi)).toEqual([{ key: 'k', lang: 'es', text: 'Hola' }]);
  });
  it('both languages: names in both, facts only in the primary language', () => {
    settings.narration = 'both';
    expect(lines('k', bi, 'both').map((l) => l.lang)).toEqual(['de', 'es']);
    expect(lines('k', bi, 'primary').map((l) => l.lang)).toEqual(['de']);
    settings.primary = 'es';
    expect(lines('k', bi, 'both').map((l) => l.lang)).toEqual(['es', 'de']);
    expect(lines('k', bi).map((l) => l.lang)).toEqual(['es']);
  });
  it('otherLang flips', () => {
    expect([otherLang('de'), otherLang('es')]).toEqual(['es', 'de']);
  });
  it('every Xochi line is bilingual', () => {
    for (const [k, v] of Object.entries(xochi)) expect(v.de && v.es, k).toBeTruthy();
  });
});

describe('settings defaults', () => {
  it('start safe for a 3-year-old', () => {
    expect(settings.puzzlePieces).toBe(6);
    expect(settings.sessionMinutes).toBe(15);
    expect(settings.together).toBe(false);
    expect(settings.audioMode).toBe('playback');
  });
});

describe('progress (what she discovered)', () => {
  beforeEach(resetProgress);

  it('the first tap is a discovery, later taps count up', () => {
    expect(discover('eisvogel')).toEqual({ first: true, tap: 0 });
    expect(discover('eisvogel')).toEqual({ first: false, tap: 1 });
    expect(discover('eisvogel')).toEqual({ first: false, tap: 2 });
    expect(progress.found.eisvogel.taps).toBe(3);
  });
  it('remembers what was found and the last animal', () => {
    expect(isFound('trex')).toBe(false);
    discover('trex');
    discover('kolibri');
    expect(isFound('trex')).toBe(true);
    expect(progress.lastSpecies).toBe('kolibri');
  });
  it('the first discovery is dated', () => {
    discover('manta');
    expect(new Date(progress.found.manta.first).getFullYear()).toBeGreaterThan(2025);
  });
  it('reset forgets everything', () => {
    discover('manta');
    resetProgress();
    expect(Object.keys(progress.found)).toHaveLength(0);
    expect(progress.lastSpecies).toBeNull();
  });
});

describe('session timer', () => {
  it('counts down from the chosen minutes and never goes below 0', () => {
    settings.sessionMinutes = 15;
    restartSession();
    expect(secondsLeft()).toBe(900);
    session.elapsed = 400;
    expect(secondsLeft()).toBe(500);
    session.elapsed = 5000;
    expect(secondsLeft()).toBe(0);
  });
  it('is off when set to 0', () => {
    settings.sessionMinutes = 0;
    expect(secondsLeft()).toBeNull();
    settings.sessionMinutes = 15;
  });
  it('restart clears the warning and the end', () => {
    session.elapsed = 10;
    session.warned = true;
    session.ended = true;
    restartSession();
    expect(session).toMatchObject({ elapsed: 0, warned: false, ended: false });
  });
});

describe('praise', () => {
  it('rotates through different bilingual lines and praises effort, never "smart"', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 6; i++) {
      const l = praise();
      expect(l.length).toBeGreaterThan(0);
      for (const x of l) expect(x.text).not.toMatch(/klug|schlau|inteligente|listo/i);
      seen.add(l[0].key);
    }
    expect(seen.size).toBe(3);
  });
});

describe('painted or drawn art', () => {
  beforeEach(() => (settings.artStyle = 'painted'));

  it('painted: paintings are used', () => {
    expect(paintedSpecies('trex')).toBeTruthy();
    expect(paintedRegion('dinos')?.bg).toMatch(/\.webp$/);
    expect(paintedHome('trex')?.region).toBeTruthy();
    expect(boxOf('trex')).toEqual(paintedSpecies('trex')!.box);
  });
  it('drawn: no paintings, the drawn art and its own box', () => {
    settings.artStyle = 'drawn';
    expect(paintedSpecies('trex')).toBeUndefined();
    expect(paintedRegion('dinos')).toBeUndefined();
    expect(paintedHome('trex')).toBeUndefined();
    expect(artOf('trex')).toBeTruthy();
    expect(boxOf('trex')).not.toEqual([-80, -120, 160, 120]);
  });
  it('an unknown animal gets a safe default box and no art', () => {
    expect(boxOf('does-not-exist')).toEqual([-80, -120, 160, 120]);
    expect(artOf('does-not-exist')).toBeUndefined();
  });
  it('frame() gives a 4-number square viewBox around the art', () => {
    const [x, y, w, h] = frame('manta').split(' ').map(Number);
    expect([x, y, w, h].every(Number.isFinite)).toBe(true);
    expect(w).toBe(h);
    const [bx, by, bw, bh] = boxOf('manta');
    expect(x).toBeLessThan(bx);
    expect(x + w).toBeGreaterThan(bx + bw);
    expect(y).toBeLessThan(by);
    expect(y + h).toBeGreaterThan(by + bh);
  });
});
