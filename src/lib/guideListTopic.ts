import type { CollectionEntry } from 'astro:content';

export type SidebarListTopic = '攻略' | '入手方法' | 'キャラ評価' | '記録' | 'お知らせ';

/** TOP 記事タブ用（キャラ評価＝キャラページは TOP に出さない） */
export type HubListTopic = Exclude<SidebarListTopic, 'キャラ評価'>;

export const SIDEBAR_LIST_TOPICS: readonly SidebarListTopic[] = [
  '攻略',
  '入手方法',
  'キャラ評価',
  '記録',
  'お知らせ',
] as const;

/** TOP の記事ジャンル（キャラページはキャラ一覧で案内） */
export const HUB_LIST_TOPICS: readonly HubListTopic[] = [
  '攻略',
  '入手方法',
  '記録',
  'お知らせ',
] as const;

/** frontmatter と併用（slug 確定時のフォールバック） */
const SLUG_LIST_TOPIC: Partial<Record<string, SidebarListTopic>> = {
  'collaborators-recruitment': 'お知らせ',
  'past-trophy-ranking-seasons': '記録',
  'beta-ranking-first-place-retrospective': '入手方法',
  'bronze-orb-acquisition-guide': '入手方法',
  'silver-orb-acquisition-guide': '入手方法',
  'gold-orb-acquisition-guide': '入手方法',
  'rainbow-orb-acquisition-guide': '入手方法',
  'skill-card-special-growth-guide': '入手方法',
};

/** 入手方法ジャンル内の表示順（小さいほど上） */
const ACQUISITION_SIDEBAR_ORDER: Record<string, number> = {
  'rainbow-orb-acquisition-guide': 1,
  'gold-orb-acquisition-guide': 2,
  'silver-orb-acquisition-guide': 3,
  'bronze-orb-acquisition-guide': 4,
  'skill-card-special-growth-guide': 5,
  'beta-ranking-first-place-retrospective': 6,
};

export function sidebarTopicSortRank(topic: SidebarListTopic, slug: string): number {
  if (topic === '入手方法') {
    return ACQUISITION_SIDEBAR_ORDER[slug] ?? 100;
  }
  return 0;
}

function asSidebarTopic(value: string | undefined): SidebarListTopic | undefined {
  if (
    value === '攻略' ||
    value === '入手方法' ||
    value === 'キャラ評価' ||
    value === '記録' ||
    value === 'お知らせ'
  ) {
    return value;
  }
  return undefined;
}

export function guideSidebarListTopic(entry: CollectionEntry<'guides'>): SidebarListTopic {
  const fromFrontmatter = asSidebarTopic(entry.data.listTopic);
  if (fromFrontmatter) return fromFrontmatter;
  return SLUG_LIST_TOPIC[entry.id] ?? '攻略';
}

/** TOP タブ用（キャラ評価は TOP 非表示のため攻略へフォールバック） */
export function guideHubListTopic(entry: CollectionEntry<'guides'>): HubListTopic {
  const topic = guideSidebarListTopic(entry);
  return topic === 'キャラ評価' ? '攻略' : topic;
}
