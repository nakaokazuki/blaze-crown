/** スキル効果テキストを表示用の行に整形（「 / 」区切り → 改行、余分な空白を整理） */
export function formatSkillEffectLines(effect: string): string[] {
  return effect
    .split(/\s*\/\s*/)
    .map((line) => normalizeSkillEffectLine(line))
    .filter(Boolean);
}

function normalizeSkillEffectLine(line: string): string {
  return line
    .replace(/、\s+/g, '、')
    .replace(/\s*・\s*/g, '・')
    .replace(/\s+(を|が|は|へ|に|と|で|や|の|×)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}
