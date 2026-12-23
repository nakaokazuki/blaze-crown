#!/usr/bin/env node
/** リポジトリ直下「パッシブ画像/{slug}_passive.webp」→ public/.../characters/{slug}/{slug}_passive.webp */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { load as loadYaml } from 'js-yaml';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const game = 'blaze-crown';
const srcDir = path.join(root, 'パッシブ画像');
const mapFile = path.join(
  root,
  'content/games/blaze-crown/data/character-deck-portraits.yaml',
);

if (!fs.existsSync(srcDir)) {
  console.error(`ソースが見つかりません: ${srcDir}`);
  process.exit(1);
}

const { portraits = {} } = loadYaml(fs.readFileSync(mapFile, 'utf-8'));

let copied = 0;
let skipped = 0;

for (const [slug] of Object.entries(portraits)) {
  const fileName = `${slug}_passive.webp`;
  const src = path.join(srcDir, fileName);
  const destDir = path.join(root, 'public/games', game, 'characters', slug);
  const dest = path.join(destDir, fileName);

  if (!fs.existsSync(src)) {
    console.warn(`skip (no source): ${fileName}`);
    skipped += 1;
    continue;
  }

  fs.mkdirSync(destDir, { recursive: true });
  fs.copyFileSync(src, dest);
  copied += 1;
}

console.log(`Passive portraits: copied ${copied}, skipped ${skipped}`);