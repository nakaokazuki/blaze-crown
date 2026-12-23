export type CharacterLevelHp = {
  level: number;
  hp: number;
  hpWithPassive?: number;
};

/** 公式Wiki（リリース版）のキャラLv.1〜30のHP */
const LUMINA_HP = [
    430, 447, 464, 482, 516, 533, 550, 568, 585, 602,
    645, 667, 688, 710, 731, 753, 774, 796, 817, 839,
    903, 946, 989, 1032, 1075, 1118, 1161, 1204, 1247, 1290,
] as const;
const LUMINA_HP_WITH_PASSIVE = [
    430, 447, 464, 482, 526, 543, 560, 578, 595, 612,
    655, 677, 698, 720, 751, 773, 794, 816, 837, 869,
    933, 976, 1019, 1062, 1115, 1158, 1201, 1244, 1287, 1340,
] as const;
const DAN_HP = [
    540, 562, 583, 605, 648, 670, 691, 713, 734, 756,
    810, 837, 864, 891, 918, 945, 972, 999, 1026, 1053,
    1134, 1188, 1242, 1296, 1350, 1404, 1458, 1512, 1566, 1620,
] as const;
const FREI_HP = [
    380, 395, 410, 426, 456, 471, 486, 502, 517, 532,
    570, 589, 608, 627, 646, 665, 684, 703, 722, 741,
    798, 836, 874, 912, 950, 988, 1026, 1064, 1102, 1140,
] as const;
const TSUBAKI_HP = [
    390, 406, 421, 437, 468, 484, 499, 515, 530, 546,
    585, 605, 624, 644, 663, 683, 702, 722, 741, 761,
    819, 858, 897, 936, 975, 1014, 1053, 1092, 1131, 1170,
] as const;
const KAGETRA_HP = [
    520, 541, 562, 582, 624, 645, 666, 686, 707, 728,
    780, 806, 832, 858, 884, 910, 936, 962, 988, 1014,
    1092, 1144, 1196, 1248, 1300, 1352, 1404, 1456, 1508, 1560,
] as const;
const MURASAME_HP = [
    490, 510, 529, 549, 588, 608, 627, 647, 666, 686,
    735, 760, 784, 809, 833, 858, 882, 907, 931, 956,
    1029, 1078, 1127, 1176, 1225, 1274, 1323, 1372, 1421, 1470,
] as const;
const NOEL_HP = [
    520, 541, 562, 582, 624, 645, 666, 686, 707, 728,
    780, 806, 832, 858, 884, 910, 936, 962, 988, 1014,
    1092, 1144, 1196, 1248, 1300, 1352, 1404, 1456, 1508, 1560,
] as const;
const LEONIS_HP = [
    450, 468, 486, 504, 540, 558, 576, 594, 612, 630,
    675, 698, 720, 743, 765, 788, 810, 833, 855, 878,
    945, 990, 1035, 1080, 1125, 1170, 1215, 1260, 1305, 1350,
] as const;
const LEONIS_HP_WITH_PASSIVE = [
    450, 468, 486, 504, 560, 578, 596, 614, 632, 650,
    695, 718, 740, 763, 795, 818, 840, 863, 885, 918,
    985, 1030, 1075, 1120, 1175, 1220, 1265, 1310, 1355, 1410,
] as const;
const ZAPHIEL_HP = [
    490, 510, 529, 549, 588, 608, 627, 647, 666, 686,
    735, 760, 784, 809, 833, 858, 882, 907, 931, 956,
    1029, 1078, 1127, 1176, 1225, 1274, 1323, 1372, 1421, 1470,
] as const;
const ALFARD_HP = [
    500, 520, 540, 560, 600, 620, 640, 660, 680, 700,
    750, 775, 800, 825, 850, 875, 900, 925, 950, 975,
    1050, 1100, 1150, 1200, 1250, 1300, 1350, 1400, 1450, 1500,
] as const;
const SUZU_HP = [
    420, 437, 454, 470, 504, 521, 538, 554, 571, 588,
    630, 651, 672, 693, 714, 735, 756, 777, 798, 819,
    882, 924, 966, 1008, 1050, 1092, 1134, 1176, 1218, 1260,
] as const;
const ESPADA_HP = [
    490, 510, 529, 549, 588, 608, 627, 647, 666, 686,
    735, 760, 784, 809, 833, 858, 882, 907, 931, 956,
    1029, 1078, 1127, 1176, 1225, 1274, 1323, 1372, 1421, 1470,
] as const;
const FANGTIAN_HP = [
    450, 468, 486, 504, 540, 558, 576, 594, 612, 630,
    675, 698, 720, 743, 765, 788, 810, 833, 855, 878,
    945, 990, 1035, 1080, 1125, 1170, 1215, 1260, 1305, 1350,
] as const;
const LAVA_HP = [
    420, 437, 454, 470, 504, 521, 538, 554, 571, 588,
    630, 651, 672, 693, 714, 735, 756, 777, 798, 819,
    882, 924, 966, 1008, 1050, 1092, 1134, 1176, 1218, 1260,
] as const;
const MIRA_HP = [
    390, 406, 421, 437, 468, 484, 499, 515, 530, 546,
    585, 605, 624, 644, 663, 683, 702, 722, 741, 761,
    819, 858, 897, 936, 975, 1014, 1053, 1092, 1131, 1170,
] as const;
const KANNA_HP = [
    410, 426, 443, 459, 492, 508, 525, 541, 558, 574,
    615, 636, 656, 677, 697, 718, 738, 759, 779, 800,
    861, 902, 943, 984, 1025, 1066, 1107, 1148, 1189, 1230,
] as const;
const WESEN_HP = [
    550, 572, 594, 616, 660, 682, 704, 726, 748, 770,
    825, 853, 880, 908, 935, 963, 990, 1018, 1045, 1073,
    1155, 1210, 1265, 1320, 1375, 1430, 1485, 1540, 1595, 1650,
] as const;
const WESEN_HP_WITH_PASSIVE = [
    550, 572, 594, 616, 690, 712, 734, 756, 778, 800,
    855, 883, 910, 938, 995, 1023, 1050, 1078, 1105, 1163,
    1245, 1300, 1355, 1410, 1495, 1550, 1605, 1660, 1715, 1800,
] as const;
const AYAME_HP = [
    470, 489, 508, 526, 564, 583, 602, 620, 639, 658,
    705, 729, 752, 776, 799, 823, 846, 870, 893, 917,
    987, 1034, 1081, 1128, 1175, 1222, 1269, 1316, 1363, 1410,
] as const;
const LEVEL_HP_BY_SLUG: Record<string, CharacterLevelHp[]> = {
  lumina: LUMINA_HP.map((hp, index) => ({
    level: index + 1,
    hp,
    hpWithPassive: LUMINA_HP_WITH_PASSIVE[index],
  })),
  dan: DAN_HP.map((hp, index) => ({
    level: index + 1,
    hp,
  })),
  frei: FREI_HP.map((hp, index) => ({
    level: index + 1,
    hp,
  })),
  tsubaki: TSUBAKI_HP.map((hp, index) => ({
    level: index + 1,
    hp,
  })),
  kagetra: KAGETRA_HP.map((hp, index) => ({
    level: index + 1,
    hp,
  })),
  murasame: MURASAME_HP.map((hp, index) => ({
    level: index + 1,
    hp,
  })),
  noel: NOEL_HP.map((hp, index) => ({
    level: index + 1,
    hp,
  })),
  leonis: LEONIS_HP.map((hp, index) => ({
    level: index + 1,
    hp,
    hpWithPassive: LEONIS_HP_WITH_PASSIVE[index],
  })),
  zaphiel: ZAPHIEL_HP.map((hp, index) => ({
    level: index + 1,
    hp,
  })),
  alfard: ALFARD_HP.map((hp, index) => ({
    level: index + 1,
    hp,
  })),
  suzu: SUZU_HP.map((hp, index) => ({
    level: index + 1,
    hp,
  })),
  espada: ESPADA_HP.map((hp, index) => ({
    level: index + 1,
    hp,
  })),
  fangtian: FANGTIAN_HP.map((hp, index) => ({
    level: index + 1,
    hp,
  })),
  lava: LAVA_HP.map((hp, index) => ({
    level: index + 1,
    hp,
  })),
  mira: MIRA_HP.map((hp, index) => ({
    level: index + 1,
    hp,
  })),
  kanna: KANNA_HP.map((hp, index) => ({
    level: index + 1,
    hp,
  })),
  wesen: WESEN_HP.map((hp, index) => ({
    level: index + 1,
    hp,
    hpWithPassive: WESEN_HP_WITH_PASSIVE[index],
  })),
  ayame: AYAME_HP.map((hp, index) => ({
    level: index + 1,
    hp,
  })),
};

export function getCharacterLevelHp(slug: string): CharacterLevelHp[] | undefined {
  return LEVEL_HP_BY_SLUG[slug];
}

/** レベル別HP表があるキャラの、指定レベル時のHP（基本情報の要約表示用） */
export function getCharacterHpAtLevel(
  slug: string,
  level: number,
): Pick<CharacterLevelHp, 'hp' | 'hpWithPassive'> | undefined {
  const row = getCharacterLevelHp(slug)?.find((r) => r.level === level);
  if (!row) return undefined;
  return { hp: row.hp, hpWithPassive: row.hpWithPassive };
}
