import type { CharacterWikiEntry } from './characterWiki';

export type TocItem = { label: string; href: string; children?: TocItem[] };

export function buildCharacterPageToc(characterName: string, wiki?: CharacterWikiEntry): TocItem[] {
  const items: TocItem[] = [
    {
      label: `${characterName}の基本情報`,
      href: '#section-basic-info',
    },
    {
      label: `${characterName}の評価`,
      href: '#section-evaluation',
    },
  ];

  const hasAbilities =
    wiki &&
    (Boolean(wiki.passive) || wiki.skills.length > 0 || Boolean(wiki.special));
  if (hasAbilities) {
    items.push({
      label: `${characterName}の固有パッシブ・スキル`,
      href: '#section-abilities',
    });
  }

  return items;
}
