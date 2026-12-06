import fs from 'node:fs';
import path from 'node:path';
import { load as loadYaml } from 'js-yaml';
import { formatProfileValue, type CharacterWikiEntry } from './characterWiki';

export type CharacterStatRankRow = {
  rank: number;
  slug: string;
  name: string;
  roleType?: string;
  /** Wiki 表示の主値（パッシブなし） */
  value: number;
  valueLabel: string;
  href: string;
};

type CharactersFile = {
  characters?: { slug: string; name: string; roleType?: string; published?: boolean }[];
};

type CharacterWikiFile = {
  characters: CharacterWikiEntry[];
};

function parseNumeric(label: string): number | null {
  const match = label.replace(/,/g, '').match(/-?\d+(?:\.\d+)?/);
  if (!match) return null;
  const n = Number(match[0]);
  return Number.isFinite(n) ? n : null;
}

function loadNameMap(game: string): Map<string, { name: string; roleType?: string }> {
  const file = path.join(process.cwd(), 'content', 'games', game, 'data', 'characters.yaml');
  const data = loadYaml(fs.readFileSync(file, 'utf-8')) as CharactersFile;
  return new Map(
    (data.characters ?? []).map((c) => [c.slug, { name: c.name, roleType: c.roleType }]),
  );
}

function loadWikiCharacters(): CharacterWikiEntry[] {
  const file = path.join(process.cwd(), 'content', 'games', 'blaze-crown', 'data', 'character-wiki.json');
  const data = JSON.parse(fs.readFileSync(file, 'utf-8')) as CharacterWikiFile;
  return data.characters;
}

function buildRows(
  game: string,
  statKey: 'HP' | 'SPD',
): Omit<CharacterStatRankRow, 'rank'>[] {
  const names = loadNameMap(game);
  return loadWikiCharacters()
    .map((entry) => {
      const raw = entry.profile?.[statKey];
      if (raw == null) return null;
      const { main } = formatProfileValue(raw);
      const value = parseNumeric(main);
      if (value == null) return null;
      const meta = names.get(entry.slug);
      return {
        slug: entry.slug,
        name: meta?.name ?? entry.slug,
        roleType: meta?.roleType ?? entry.roleType,
        value,
        valueLabel: main,
        href: `/games/${game}/characters/${entry.slug}/`,
      };
    })
    .filter((row): row is Omit<CharacterStatRankRow, 'rank'> => row != null);
}

function assignRanks(
  rows: Omit<CharacterStatRankRow, 'rank'>[],
  getSortValue: (row: Omit<CharacterStatRankRow, 'rank'>) => number,
): CharacterStatRankRow[] {
  const sorted = [...rows].sort((a, b) => {
    const diff = getSortValue(b) - getSortValue(a);
    if (diff !== 0) return diff;
    return a.name.localeCompare(b.name, 'ja');
  });
  let lastValue: number | null = null;
  let lastRank = 0;
  return sorted.map((row, index) => {
    const sortValue = getSortValue(row);
    const rank = lastValue === sortValue ? lastRank : index + 1;
    lastValue = sortValue;
    lastRank = rank;
    return { ...row, rank };
  });
}

/** Wiki 表示値（パッシブなし）の降順ランキング */
export function getCharacterStatRankings(
  game: string,
  statKey: 'HP' | 'SPD',
): CharacterStatRankRow[] {
  return assignRanks(buildRows(game, statKey), (row) => row.value);
}

export function getCharacterStatsNote(): string | undefined {
  const first = loadWikiCharacters()[0];
  return first?.statsNote;
}
