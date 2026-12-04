import fs from 'node:fs';
import path from 'node:path';

const THUMB_NAMES = ['thumb.webp', 'thumb.png', 'thumb.jpg'] as const;

/** ArticleLayout の slug（draft- 付き下書きプレビュー含む）→ guides 用 slug */
export function guideSlugForThumb(articleSlug: string): string {
  return articleSlug.startsWith('draft-') ? articleSlug.slice('draft-'.length) : articleSlug;
}

/** 攻略記事一覧用サムネ（public/games/{game}/guides/{slug}/thumb.* → なければバナー） */
export function guideThumbSrc(game: string, slug: string): string {
  const dir = path.join(process.cwd(), 'public', 'games', game, 'guides', slug);
  for (const name of THUMB_NAMES) {
    if (fs.existsSync(path.join(dir, name))) {
      return `/games/${game}/guides/${slug}/${name}`;
    }
  }
  return `/games/${game}/banner.png`;
}