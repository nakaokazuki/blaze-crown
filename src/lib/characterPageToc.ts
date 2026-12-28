import type { CharacterWikiEntry } from './characterWiki';
import { getCharacterPlayTips } from './characterPlayTips';
import { hasCharacterDeckRecommendation } from './characterDeckRecommendations';
import { getCharacterDifficulty } from './characterDifficulty';

export type TocItem = { label: string; href: string; children?: TocItem[] };

export function buildCharacterPageToc(
  characterName: string,
  wiki?: CharacterWikiEntry,
  slug?: string,
): TocItem[] {
  const items: TocItem[] = [
    {
      label: `${characterName}の性能`,
      href: '#section-basic-info',
    },
  ];

  if (
    slug &&
    (getCharacterPlayTips(slug) ||
      hasCharacterDeckRecommendation(slug) ||
      getCharacterDifficulty(slug))
  ) {
    items.push({
      label: `${characterName}の評価`,
      href: '#section-evaluation',
    });
  }

  const hasAbilities = wiki && (wiki.skills.length > 0 || Boolean(wiki.special));
  if (hasAbilities) {
    items.push({
      label: `${characterName}のスキル`,
      href: '#section-abilities',
    });
  }

  return items;
}
