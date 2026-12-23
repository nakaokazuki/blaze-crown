import fs from 'node:fs';
import path from 'node:path';
import { load as loadYaml } from 'js-yaml';

type DeckPortraitFile = {
  portraits?: Record<string, string>;
};

let cache: Map<string, string> | null = null;

function loadDeckPortraitIds(game: string): Map<string, string> {
  if (cache) return cache;
  const file = path.join(
    process.cwd(),
    'content',
    'games',
    game,
    'data',
    'character-deck-portraits.yaml',
  );
  const raw = fs.readFileSync(file, 'utf-8');
  const data = loadYaml(raw) as DeckPortraitFile;
  cache = new Map(Object.entries(data.portraits ?? {}));
  return cache;
}

/** 配置図用デッキ bust（public/.../{slug}_icon.webp）。未定義 slug は undefined */
export function getCharacterDeckPortraitSrc(game: string, slug: string): string | undefined {
  if (!loadDeckPortraitIds(game).has(slug)) return undefined;
  return `/games/${game}/characters/${slug}/${slug}_icon.webp`;
}

/** カスタムパッシブアイコン（public/.../{slug}_passive.webp）。未定義 slug は undefined */
export function getCharacterPassivePortraitSrc(game: string, slug: string): string | undefined {
  if (!loadDeckPortraitIds(game).has(slug)) return undefined;
  return `/games/${game}/characters/${slug}/${slug}_passive.webp`;
}