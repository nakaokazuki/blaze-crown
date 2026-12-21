import { getCollection } from 'astro:content';
import { loadCharacters, type Character } from './characters';
import { SEO_HOME_TITLE } from './constants';
import { guideSidebarListTopic, type SidebarListTopic } from './guideListTopic';
import { characterPath, guidePath } from './paths';

/** Search Console クリック数順（2026-12-21時点） */
const POPULAR_RANK_HREFS = [
  '/games/blaze-crown/guides/character-tier-list/',
  '/',
  '/games/blaze-crown/guides/character-hp-spd-ranking/',
  '/games/blaze-crown/guides/beginner-early-priority-three/',
  '/games/blaze-crown/guides/bronze-orb-acquisition-guide/',
  '/games/blaze-crown/guides/reroll-needed/',
  '/games/blaze-crown/guides/character-acquisition-guide/',
  '/games/blaze-crown/characters/ayame/',
  '/games/blaze-crown/characters/lava/',
  '/games/blaze-crown/guides/billing-recommendations/',
] as const;

export type GuideListItem = {
  slug: string;
  title: string;
  href: string;
  publishedAt: Date;
  updatedAt: Date;
  description?: string;
  listTopic: SidebarListTopic;
};

function toListItem(g: Awaited<ReturnType<typeof getCollection<'guides'>>>[number]): GuideListItem {
  return {
    slug: g.id,
    title: g.data.title,
    href: guidePath(g.data.game, g.id),
    publishedAt: g.data.publishedAt,
    updatedAt: g.data.updatedAt,
    description: g.data.description,
    listTopic: guideSidebarListTopic(g),
  };
}

function characterToListItem(game: string, c: Character): GuideListItem {
  const title = `${c.name}の評価と性能`;
  const publishedAt = new Date(c.availableFrom);
  return {
    slug: `character-${c.slug}`,
    title,
    href: characterPath(game, c.slug),
    publishedAt,
    updatedAt: publishedAt,
    description: c.detail,
    listTopic: 'キャラ評価',
  };
}

function publishedCharacterItems(game: string): GuideListItem[] {
  return loadCharacters(game)
    .filter((c) => c.published)
    .map((c) => characterToListItem(game, c));
}

/** 攻略記事一覧用：攻略 MDX ＋ 公開キャラ個別ページ（公開日の新しい順。更新日は並びに使わない） */
export async function getGuidesSortedByUpdate(game?: string): Promise<GuideListItem[]> {
  const guides = await getCollection('guides');
  const guideItems = guides.filter((g) => !game || g.data.game === game).map(toListItem);
  const charItems = game ? publishedCharacterItems(game) : [];
  return [...guideItems, ...charItems].sort(
    (a, b) => b.publishedAt.valueOf() - a.publishedAt.valueOf(),
  );
}

function homeListItem(): GuideListItem {
  const publishedAt = new Date('2026-12-14');
  return {
    slug: 'home',
    title: SEO_HOME_TITLE,
    href: '/',
    publishedAt,
    updatedAt: publishedAt,
    listTopic: '攻略',
  };
}

/** 人気記事サイドバー用：Search Console のクリック数順で上位 N 件 */
export async function getPopularGuides(game?: string, limit = 10): Promise<GuideListItem[]> {
  const guides = await getCollection('guides');
  const guideItems = guides.filter((g) => !game || g.data.game === game).map(toListItem);
  const charItems = game ? publishedCharacterItems(game) : [];
  const allItems = [homeListItem(), ...guideItems, ...charItems];
  const byHref = new Map(allItems.map((item) => [item.href, item]));
  return POPULAR_RANK_HREFS.map((href) => byHref.get(href)).filter(
    (item): item is GuideListItem => item != null,
  ).slice(0, limit);
}
