import type { CollectionEntry } from 'astro:content';

export type HubListTopic = '攻略' | '記録' | 'お知らせ';

/** frontmatter と併用（slug 確定時のフォールバック） */
const SLUG_LIST_TOPIC: Partial<Record<string, HubListTopic>> = {
  'collaborators-recruitment': 'お知らせ',
  'past-trophy-ranking-seasons': '記録',
  'beta-ranking-first-place-retrospective': '攻略',
};

export function guideHubListTopic(entry: CollectionEntry<'guides'>): HubListTopic {
  const fromSlug = SLUG_LIST_TOPIC[entry.id];
  if (fromSlug) return fromSlug;
  const value = entry.data.listTopic;
  if (value === '記録' || value === 'お知らせ') return value;
  return '攻略';
}