import fs from 'node:fs';
import path from 'node:path';
import { publicAssetWithCacheBust } from './socialShare';

const THUMB_NAMES = ['thumb.webp', 'thumb.png', 'thumb.jpg'] as const;

/** X / OGP 向け（JPEG・PNG 優先。webp はフォールバック） */
const OG_IMAGE_NAMES = ['og.jpg', 'og.jpeg', 'og.png', 'thumb.jpg', 'thumb.jpeg', 'thumb.png', 'thumb.webp'] as const;

/** ArticleLayout の slug（draft- 付き下書きプレビュー含む）→ guides 用 slug */
export function guideSlugForThumb(articleSlug: string): string {
  return articleSlug.startsWith('draft-') ? articleSlug.slice('draft-'.length) : articleSlug;
}

/** 一覧カード用の共通フォールバック（軽量）。なければフルバナー。 */
export function guideThumbFallback(game: string): string {
  const card = path.join(process.cwd(), 'public', 'games', game, 'banner-card.webp');
  if (fs.existsSync(card)) return `/games/${game}/banner-card.webp`;
  return `/games/${game}/banner.png`;
}

/** 攻略記事一覧用サムネ（public/games/{game}/guides/{slug}/thumb.* → なければ軽量カード） */
export function guideThumbSrc(game: string, slug: string): string {
  const dir = path.join(process.cwd(), 'public', 'games', game, 'guides', slug);
  for (const name of THUMB_NAMES) {
    if (fs.existsSync(path.join(dir, name))) {
      return publicAssetWithCacheBust(`/games/${game}/guides/${slug}/${name}`);
    }
  }
  return publicAssetWithCacheBust(guideThumbFallback(game));
}

/**
 * 記事ページの OGP / X カード用画像。
 * guides/{slug}/og.* または thumb.*（本文サムネと揃える）。画像更新時は ?v= で X のキャッシュを避ける。
 */
export function guideOgImageSrc(game: string, slug: string): string {
  const dir = path.join(process.cwd(), 'public', 'games', game, 'guides', slug);
  for (const name of OG_IMAGE_NAMES) {
    const filePath = path.join(dir, name);
    if (fs.existsSync(filePath)) {
      return publicAssetWithCacheBust(`/games/${game}/guides/${slug}/${name}`);
    }
  }
  return publicAssetWithCacheBust(guideThumbFallback(game));
}