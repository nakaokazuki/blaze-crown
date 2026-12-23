#!/usr/bin/env node
/** 横長 hp-rank 画像の視覚重心 → object-position 用パーセント */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const game = 'blaze-crown';
const publicRoot = path.join(root, 'public/games', game, 'characters');
const outFile = path.join(
  root,
  'content/games',
  game,
  'data',
  'hp-rank-portrait-focus.yaml',
);

const slugs = fs.readdirSync(publicRoot).filter((name) => {
  return fs.existsSync(path.join(publicRoot, name, 'hp-rank-portrait.png'));
});

const focus = {};

for (const slug of slugs) {
  const file = path.join(publicRoot, slug, 'hp-rank-portrait.png');
  const { data, info } = await sharp(file)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  let sumX = 0;
  let sumY = 0;
  let count = 0;
  const { width, height, channels } = info;

  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      const i = (y * width + x) * channels;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];
      if (a < 24) continue;
      if (r > 248 && g > 248 && b > 248) continue;
      sumX += x;
      sumY += y;
      count += 1;
    }
  }

  if (count === 0) {
    focus[slug] = '72% 46%';
    continue;
  }

  const cx = sumX / count / width;
  const cy = sumY / count / height;
  const px = Math.round(Math.min(92, Math.max(38, cx * 100)));
  const py = Math.round(Math.min(72, Math.max(32, cy * 100)));
  focus[slug] = `${px}% ${py}%`;
}

const yaml =
  `# 自動生成: node scripts/compute-hp-rank-portrait-focus.mjs\n` +
  `focus:\n` +
  Object.entries(focus)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([slug, pos]) => `  ${slug}: ${pos}`)
    .join('\n') +
  '\n';

fs.writeFileSync(outFile, yaml);
console.log(`Wrote ${Object.keys(focus).length} focus positions → ${path.relative(root, outFile)}`);