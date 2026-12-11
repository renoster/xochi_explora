// "Wer ist größer?": which two bodies may meet. Only pairs that clearly differ in width (at least 1.5 times),
// so a child can see the answer: Venus/Erde (5 % apart) or Uranus/Neptun (3 %) never meet.
export const MIN_RATIO = 1.5;

export function sizePairs<T extends { id: string; attributes?: { radiusKm?: number } }>(pool: T[]): [T, T][] {
  const r = (s: T) => s.attributes?.radiusKm ?? 0;
  const out: [T, T][] = [];
  for (let i = 0; i < pool.length; i++)
    for (let j = i + 1; j < pool.length; j++) {
      const a = r(pool[i]);
      const b = r(pool[j]);
      if (a > 0 && b > 0 && Math.max(a, b) / Math.min(a, b) >= MIN_RATIO) out.push([pool[i], pool[j]]);
    }
  return out;
}
