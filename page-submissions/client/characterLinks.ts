const GAME = 'blaze-crown';

export function characterPagePath(slug: string): string {
  return `/games/${GAME}/characters/${slug}/`;
}

export function characterSkillHref(characterSlug: string, skillName: string): string {
  const id = `skill-${skillName.trim()}`;
  return `${characterPagePath(characterSlug)}#${id}`;
}

export function characterThumbSrc(slug: string): string {
  return `/games/${GAME}/characters/${slug}/standing-thumb.png`;
}

export function skillImageSrc(skillName: string): string | undefined {
  if (!skillName.trim()) return undefined;
  return `/games/${GAME}/skills/${skillName.normalize('NFC')}.webp`;
}