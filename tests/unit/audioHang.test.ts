// A sound that is replaced by the next one on the same element must still end its promise, even when the browser
// drops the 'pause' event (it clears queued events when the source changes): a game waiting for it would freeze.
import { describe, expect, it, vi } from 'vitest';

class FakeAudio extends EventTarget {
  src = '';
  muted = false;
  currentTime = 0;
  paused = true;
  play() {
    this.paused = false;
    return Promise.resolve();
  }
  pause() {
    this.paused = true; // no 'pause' event: the case that used to hang
  }
}
vi.stubGlobal('Audio', FakeAudio);

describe('audio never waits for ever', () => {
  it('a new effect on a busy element ends the old one', async () => {
    const { playSfx, stopAll } = await import('../../src/core/audio.svelte');
    const first = playSfx('pop');
    // fill all four elements, the fifth reuses the first
    void playSfx('splash');
    void playSfx('sparkle');
    void playSfx('success');
    void playSfx('chirp');
    await expect(first).resolves.toBeUndefined();
    stopAll();
  });

  it('stopAll ends every running sound', async () => {
    const { playSfx, stopAll } = await import('../../src/core/audio.svelte');
    const a = playSfx('pop');
    const b = playSfx('whoosh');
    stopAll();
    await expect(Promise.all([a, b])).resolves.toBeDefined();
  });

  it('a sound that never ends is released by the watchdog', async () => {
    vi.useFakeTimers();
    const { playSfx } = await import('../../src/core/audio.svelte');
    const p = playSfx('hum');
    vi.advanceTimersByTime(31_000);
    await expect(p).resolves.toBeUndefined();
    vi.useRealTimers();
  });
});
