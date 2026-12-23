#!/usr/bin/env node
/**
 * 最新 blazecrown_fankit_* からキャラ・サイト用画像を public へ。
 * standing / cutin / pose→rank-bust / standing-thumb、logo・KV・banner
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { latestFankitRoot } from './lib/fankitRoot.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const game = 'blaze-crown';
const fankit = latestFankitRoot(root);

if (!fankit) {
  console.error('blazecrown_fankit_* が見つかりません');
  process.exit(1);
}

/** ファンキットファイル名のキャラ ID → characters.yaml の slug */
const FANKIT_ID_TO_SLUG = {
  alphard: 'alfard',
  frey: 'frei',
};

const THUMB_SIZE = 220;

function fankitIdFromFilename(file, kind) {
  const re = new RegExp(
    `^blazecrown_([a-z0-9]+)_${kind}_v\\d+\\.png$`,
    'i',
  );
  const m = file.match(re);
  return m?.[1]?.toLowerCase() ?? null;
}

function slugFromFankitId(id) {
  return FANKIT_ID_TO_SLUG[id] ?? id;
}

async function copyPngDir(kind, destName) {
  const dir = path.join(fankit, kind);
  if (!fs.existsSync(dir)) {
    console.warn(`skip (no folder): ${kind}`);
    return 0;
  }
  let n = 0;
  for (const file of fs.readdirSync(dir)) {
    const id = fankitIdFromFilename(file, kind.replace('character_', ''));
    if (!id) continue;
    const slug = slugFromFankitId(id);
    const destDir = path.join(root, 'public/games', game, 'characters', slug);
    fs.mkdirSync(destDir, { recursive: true });
    fs.copyFileSync(path.join(dir, file), path.join(destDir, destName));
    n += 1;
  }
  return n;
}

async function makeStandingThumbs() {
  const charRoot = path.join(root, 'public/games', game, 'characters');
  let n = 0;
  for (const slug of fs.readdirSync(charRoot)) {
    const standing = path.join(charRoot, slug, 'standing.png');
    if (!fs.existsSync(standing)) continue;
    await sharp(standing)
      .resize(THUMB_SIZE, THUMB_SIZE, { fit: 'cover', position: 'top' })
      .png()
      .toFile(path.join(charRoot, slug, 'standing-thumb.png'));
    n += 1;
  }
  return n;
}

async function copySiteAssets() {
  const destGame = path.join(root, 'public/games', game);
  fs.mkdirSync(destGame, { recursive: true });

  const logo = path.join(fankit, 'logo/blazecrown_logo_v1.png');
  if (fs.existsSync(logo)) {
    fs.copyFileSync(logo, path.join(destGame, 'logo.png'));
  }

  const kvDir = path.join(fankit, 'key_visual');
  const kv32 = path.join(kvDir, 'blazecrown_keyvisual_3x2_v2.png');
  const kv11 = path.join(kvDir, 'blazecrown_keyvisual_1x1_v2.png');
  if (fs.existsSync(kv32)) {
    fs.copyFileSync(kv32, path.join(destGame, 'banner.png'));
    await sharp(kv32).resize(640, 360, { fit: 'cover' }).webp({ quality: 82 }).toFile(path.join(destGame, 'banner-card.webp'));
  }
  if (fs.existsSync(kv11)) {
    fs.copyFileSync(kv11, path.join(destGame, 'icon.png'));
  }
}

console.log(`Fankit: ${path.basename(fankit)}`);

const standing = await copyPngDir('character_standing', 'standing.png');
const cutin = await copyPngDir('character_cutin', 'cutin.png');
const pose = await copyPngDir('character_pose', 'rank-bust.png');
const thumbs = await makeStandingThumbs();
await copySiteAssets();

console.log(
  `Characters: standing ${standing}, cutin ${cutin}, pose→rank-bust ${pose}, thumbs ${thumbs}`,
);