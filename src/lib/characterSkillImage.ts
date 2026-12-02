/** 公式ファンキット skill/*.webp（public/games/blaze-crown/skills/） */
const SKILL_IMAGE_BASE = '/games/blaze-crown/skills';

export function getSkillImageSrc(skillName: string | undefined): string | undefined {
  if (!skillName?.trim()) return undefined;
  const normalized = skillName.normalize('NFC');
  return `${SKILL_IMAGE_BASE}/${normalized}.webp`;
}