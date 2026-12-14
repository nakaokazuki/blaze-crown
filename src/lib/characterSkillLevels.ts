import fs from 'node:fs';
import path from 'node:path';

export type SkillLevelSegment = { text: string } | { values: string[] };

export type CharacterSkillLevelEntry = {
  passive?: { name: string; lines: SkillLevelSegment[][] };
  skills: { name: string; lines: SkillLevelSegment[][] }[];
  special?: { name: string; lines: SkillLevelSegment[][] };
};

export const DEFAULT_PASSIVE_LEVEL = 2;
export const DEFAULT_SKILL_LEVEL = 3;
export const DEFAULT_SPECIAL_LEVEL = 2;

let cache: Record<string, CharacterSkillLevelEntry> | null = null;

export function loadCharacterSkillLevels(slug: string): CharacterSkillLevelEntry | undefined {
  if (import.meta.env.DEV) cache = null;
  if (!cache) {
    const file = path.join(
      process.cwd(),
      'content/games/blaze-crown/data/character-skill-levels.json',
    );
    cache = JSON.parse(fs.readFileSync(file, 'utf-8')) as Record<string, CharacterSkillLevelEntry>;
  }
  return cache[slug];
}

export function skillLevelValue(values: string[], level: number): string {
  const index = Math.min(Math.max(level, 1), values.length) - 1;
  return values[index] ?? '';
}
