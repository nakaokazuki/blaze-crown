#!/usr/bin/env node
/** gigafile 内 png（ファイル名またはサイズ照合）→ public/.../hp-rank-portrait.png */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { load as loadYaml } from 'js-yaml';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const game = 'blaze-crown';
const mapFile = path.join(
  root,
  'content/games',
  game,
  'data',
  'hp-rank-portrait-sources.yaml',
);
const sizeMapFile = path.join(
  root,
  'content/games',
  game,
  'data',
  'hp-rank-portrait-correct-slugs.yaml',
);

const { gigafileDir, filePattern = '{slug}.png' } = loadYaml(
  fs.readFileSync(mapFile, 'utf-8'),
);
const { sizeToSlug = {} } = loadYaml(fs.readFileSync(sizeMapFile, 'utf-8'));
const srcRoot = path.join(root, gigafileDir);

if (!fs.existsSync(srcRoot)) {
  console.error(`ソースフォルダがありません: ${srcRoot}`);
  process.exit(1);
}

/** size → 最初に見つかったファイルパス */
const fileBySize = new Map();
for (const name of fs.readdirSync(srcRoot)) {
  if (!name.toLowerCase().endsWith('.png')) continue;
  const full = path.join(srcRoot, name);
  const size = String(fs.statSync(full).size);
  if (!fileBySize.has(size)) fileBySize.set(size, full);
}

function resolveSource(slug) {
  const byName = path.join(srcRoot, filePattern.replace('{slug}', slug));
  if (fs.existsSync(byName)) {
    const size = String(fs.statSync(byName).size);
    const expectedSlug = sizeToSlug[size];
    if (!expectedSlug || expectedSlug === slug) return byName;
  }
  for (const [size, expectedSlug] of Object.entries(sizeToSlug)) {
    if (expectedSlug !== slug) continue;
    const fromSize = fileBySize.get(size);
    if (fromSize) return fromSize;
  }
  if (fs.existsSync(byName)) return byName;
  return null;
}

let copied = 0;
let skipped = 0;

for (const slug of Object.values(sizeToSlug)) {
  const src = resolveSource(slug);
  const destDir = path.join(root, 'public/games', game, 'characters', slug);
  const dest = path.join(destDir, 'hp-rank-portrait.png');

  if (!src) {
    console.warn(`skip (no source): ${slug}`);
    skipped += 1;
    continue;
  }

  fs.mkdirSync(destDir, { recursive: true });
  fs.copyFileSync(src, dest);
  copied += 1;
}

console.log(`HP rank portraits: copied ${copied}, skipped ${skipped}`);