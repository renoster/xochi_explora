import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const P = (...p: string[]) => join(root, ...p);
export const has = (...p: string[]) => existsSync(P(...p));
export const readJson = <T = any>(...p: string[]): T => JSON.parse(readFileSync(P(...p), 'utf8'));
export const readText = (...p: string[]) => readFileSync(P(...p), 'utf8');
export const listFiles = (dir: string, ext: string) => readdirSync(P(dir)).filter((f) => f.endsWith(ext));

/** All files under dir (relative paths), for scanning the source. */
export function walk(dir: string, exts: string[]): string[] {
  const out: string[] = [];
  for (const e of readdirSync(P(dir), { withFileTypes: true })) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) out.push(...walk(rel, exts));
    else if (exts.some((x) => e.name.endsWith(x))) out.push(rel);
  }
  return out;
}
