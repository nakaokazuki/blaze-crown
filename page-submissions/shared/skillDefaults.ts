import type { PageSubmissionSkillCardRef } from './types';

/** スキルカードブロックに載せられる枚数の上限 */
export const MAX_SKILL_CARDS = 3;

/** 新規ブロックの初期スキル（1枚） */
export const SAMPLE_SKILL_CARD_REFS: Omit<PageSubmissionSkillCardRef, 'id'>[] = [
  { characterSlug: 'lumina', skillName: 'フォーチュンカード' },
];
