#!/usr/bin/env node
/** blazecrown_fankit_…/skill の .webp を public/games/blaze-crown/skills/ へ（NFC ファイル名） */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { listFankitRoots } from './lib/fankitRoot.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = listFankitRoots(root)
  .map((kit) => path.join(kit, 'skill'))
  .find((p) => fs.existsSync(p));
if (!srcDir) {
  console.error('fankit の skill フォルダが見つかりません（blazecrown_fankit_*/skill）');
  process.exit(1);
}

const destDir = path.join(root, 'public/games/blaze-crown/skills');
fs.mkdirSync(destDir, { recursive: true });

let copied = 0;
for (const file of fs.readdirSync(srcDir)) {
  if (!file.toLowerCase().endsWith('.webp')) continue;
  const base = file.replace(/\.webp$/i, '').normalize('NFC');
  const destName = `${base}.webp`;
  fs.copyFileSync(path.join(srcDir, file), path.join(destDir, destName));
  copied += 1;
}

console.log(
  `Copied ${copied} skill images (${path.basename(path.dirname(srcDir))}) → ${path.relative(root, destDir)}`,
);