import type { PageSubmissionFormationGrid } from './types';

/** 初心者記事（ダン・ルミナ・フレイ）と同じ配置 */
export const DEFAULT_STARTER_FORMATION: PageSubmissionFormationGrid = [
  [null, null, 'dan'],
  [null, 'lumina', 'frei'],
  [null, null, null],
];

export const DEFAULT_STARTER_CHIP_SLUGS = ['dan', 'lumina', 'frei'] as const;

export const DEFAULT_FORMATION_SIDE_LABEL = '敵側';