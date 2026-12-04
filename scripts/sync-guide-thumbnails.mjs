/**
 * thumbnail/ に置いた PNG（ファイル名 = 記事 title）を
 * public/games/blaze-crown/guides/{slug}/thumb.png へコピーする。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.join(import.meta.dirname, '..');
const GAME = 'blaze-crown';
const THUMB_DIR = path.join(ROOT, 'thumbnail');
const GUIDES_DIR = path.join(ROOT, 'content', 'games', GAME, 'guides');
const OUT_BASE = path.join(ROOT, 'public', 'games', GAME, 'guides');

function normalize(s) {
  return s.normalize('NFC').trim();
}

function readGuideTitles() {
  /** @type {Map<string, string>} title -> slug */
  const map = new Map();
  if (!fs.existsSync(GUIDES_DIR)) return map;
  for (const name of fs.readdirSync(GUIDES_DIR)) {
    if (!name.endsWith('.mdx')) continue;
    const slug = name.replace(/\.mdx$/, '');
    const raw = fs.readFileSync(path.join(GUIDES_DIR, name), 'utf8');
    const m = raw.match(/^title:\s*(.+)\s*$/m);
    if (m) map.set(normalize(m[1]), slug);
  }
  return map;
}

function main() {
  if (!fs.existsSync(THUMB_DIR)) {
    console.log('thumbnail/ がありません。スキップします。');
    return;
  }

  const titleToSlug = readGuideTitles();
  const files = fs.readdirSync(THUMB_DIR).filter((f) => /\.(png|jpe?g|webp)$/i.test(f));

  if (files.length === 0) {
    console.log('thumbnail/ に画像がありません。');
    return;
  }

  let copied = 0;
  for (const file of files) {
    const base = normalize(file.replace(/\.(png|jpe?g|webp)$/i, ''));
    const slug = titleToSlug.get(base);
    if (!slug) {
      console.warn(`[skip] 記事タイトルと一致しません: ${file}`);
      continue;
    }
    const outDir = path.join(OUT_BASE, slug);
    fs.mkdirSync(outDir, { recursive: true });
    const ext = path.extname(file).toLowerCase();
    const outName = ext === '.webp' ? 'thumb.webp' : ext === '.jpg' || ext === '.jpeg' ? 'thumb.jpg' : 'thumb.png';
    const dest = path.join(outDir, outName);
    fs.copyFileSync(path.join(THUMB_DIR, file), dest);
    console.log(`[ok] ${file} → guides/${slug}/${outName}`);
    copied += 1;
  }

  console.log(`完了: ${copied} 件コピー`);
}

main();