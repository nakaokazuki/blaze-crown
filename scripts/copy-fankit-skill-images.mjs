#!/usr/bin/env node
/** blazecrown_fankit_…/skill の .webp を public/games/blaze-crown/skills/ へ（NFC ファイル名） */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fankitDirs = fs
  .readdirSync(root, { withFileTypes: true })
  .filter((d) => d.isDirectory() && /^blazecrown_fankit_/i.test(d.name))
  .map((d) => path.join(root, d.name, 'skill'));

const srcDir = fankitDirs.find((p) => fs.existsSync(p));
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

console.log(`Copied ${copied} skill images → ${path.relative(root, destDir)}`);