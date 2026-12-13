// Xochi's mood while she talks (src/core/talker.svelte.ts), with the audio replaced by a controllable fake.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

let finish: (done: boolean) => void = () => {};
const calls: { keys: string[]; delay?: number }[] = [];
vi.mock('../../src/core/audio.svelte', () => ({
  sayAll: (ls: { key: string }[], opts: { delay?: number } = {}) => {
    calls.push({ keys: ls.map((l) => l.key), delay: opts.delay });
    return new Promise<boolean>((r) => (finish = r));
  }
}));

const { createTalker } = await import('../../src/core/talker.svelte');
const line = (key: string) => ({ key, lang: 'de' as const, text: key });

describe('Xochi talking', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    calls.length = 0;
  });
  afterEach(() => vi.useRealTimers());

  it('talks while speaking and is calm when the lines are said', async () => {
    const t = createTalker();
    expect(t.mood).toBe('idle');
    const p = t.speak([line('a')]);
    expect(t.mood).toBe('talk');
    finish(true);
    expect(await p).toBe(true);
    expect(t.mood).toBe('idle');
  });
  it('stays as she is when something else stopped her (a newer line is talking)', async () => {
    const t = createTalker();
    const p = t.speak([line('a')]);
    finish(false);
    expect(await p).toBe(false);
    expect(t.mood).toBe('talk');
  });
  it('praise: happy the whole time', async () => {
    const t = createTalker();
    const p = t.speak([line('a')], true);
    vi.advanceTimersByTime(3000);
    expect(t.mood).toBe('happy');
    finish(true);
    await p;
    expect(t.mood).toBe('idle');
  });
  it('a discovery: happy first, talking after a moment, and the delay goes to the audio', async () => {
    const t = createTalker();
    const p = t.speak([line('a')], { happyFirst: true, delay: 1500 });
    expect(calls.at(-1)?.delay).toBe(1500);
    expect(t.mood).toBe('happy');
    vi.advanceTimersByTime(1300);
    expect(t.mood).toBe('talk');
    finish(true);
    await p;
    expect(t.mood).toBe('idle');
  });
  it('setting the mood by hand cancels the pending switch to talking', () => {
    const t = createTalker();
    void t.speak([line('a')], { happyFirst: true });
    t.mood = 'idle';
    vi.advanceTimersByTime(2000);
    expect(t.mood).toBe('idle');
  });
});
