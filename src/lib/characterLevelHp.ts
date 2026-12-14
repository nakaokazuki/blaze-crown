export type CharacterLevelHp = {
  level: number;
  hp: number;
  hpWithPassive: number;
};

/** 公式Wiki（リリース版）のルミナ。キャラLv.1〜30 */
const LUMINA_HP = [
  430, 447, 464, 482, 516, 533, 550, 568, 585, 602, 645, 667, 688, 710, 731, 753, 774, 796, 817, 839,
  903, 946, 989, 1032, 1075, 1118, 1161, 1204, 1247, 1290,
] as const;

const LUMINA_HP_WITH_PASSIVE = [
  430, 447, 464, 482, 526, 543, 560, 578, 595, 612, 655, 677, 698, 720, 751, 773, 794, 816, 837, 869,
  933, 976, 1019, 1062, 1115, 1158, 1201, 1244, 1287, 1340,
] as const;

const LEVEL_HP_BY_SLUG: Record<string, CharacterLevelHp[]> = {
  lumina: LUMINA_HP.map((hp, index) => ({
    level: index + 1,
    hp,
    hpWithPassive: LUMINA_HP_WITH_PASSIVE[index],
  })),
};

export function getCharacterLevelHp(slug: string): CharacterLevelHp[] | undefined {
  return LEVEL_HP_BY_SLUG[slug];
}
