import fs from 'node:fs';
import path from 'node:path';

const THUMB_NAMES = ['thumb.webp', 'thumb.png', 'thumb.jpg'] as const;

/** X / OGP 用（webp 避け・og.jpg 優先。重い thumb.png だとカードが付かないことがある） */
const OG_THUMB_NAMES = ['og.jpg', 'og.png', 'thumb.jpg', 'thumb.png'] as const;

/** ArticleLayout の slug（draft- 付き下書きプレビュー含む）→ guides 用 slug */
export function guideSlugForThumb(articleSlug: string): string {
  return articleSlug.startsWith('draft-') ? articleSlug.slice('draft-'.length) : articleSlug;
}

/** 一覧カード用の共通フォールバック（軽量）。なければフルバナー。 */
function guideThumbFallback(game: string): string {
  const card = path.join(process.cwd(), 'public', 'games', game, 'banner-card.webp');
  if (fs.existsSync(card)) return `/games/${game}/banner-card.webp`;
  return `/games/${game}/banner.png`;
}

/** 攻略記事一覧用サムネ（public/games/{game}/guides/{slug}/thumb.* → なければ軽量カード） */
export function guideThumbSrc(game: string, slug: string): string {
  const dir = path.join(process.cwd(), 'public', 'games', game, 'guides', slug);
  for (const name of THUMB_NAMES) {
    if (fs.existsSync(path.join(dir, name))) {
      return `/games/${game}/guides/${slug}/${name}`;
    }
  }
  return guideThumbFallback(game);
}

/** 記事ページの OGP / X カード用画像（og.jpg → thumb.jpg/png → ゲーム banner.png） */
export function guideOgImageSrc(game: string, slug: string): string {
  const dir = path.join(process.cwd(), 'public', 'games', game, 'guides', slug);
  for (const name of OG_THUMB_NAMES) {
    if (fs.existsSync(path.join(dir, name))) {
      return `/games/${game}/guides/${slug}/${name}`;
    }
  }
  const banner = path.join(process.cwd(), 'public', 'games', game, 'banner.png');
  if (fs.existsSync(banner)) return `/games/${game}/banner.png`;
  return guideThumbFallback(game);
}