import fs from 'node:fs';
import path from 'node:path';

/** 更新日時が新しい順 */
export function listFankitRoots(repoRoot) {
  return fs
    .readdirSync(repoRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory() && /^blazecrown_fankit_/i.test(d.name))
    .map((d) => path.join(repoRoot, d.name))
    .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
}

export function latestFankitRoot(repoRoot) {
  const [first] = listFankitRoots(repoRoot);
  return first ?? null;
}