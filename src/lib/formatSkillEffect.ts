/** Wiki 由来でタグ周りに空白が付きやすい語句 */
const WIKI_INLINE_KEYWORDS = [
  '火傷',
  'スタン',
  '感電',
  '凍結',
  'シールド',
  'かばう',
  'クリティカル',
  'バフ効果',
  '祈りレベル',
  'リトルキャノン',
  'ボディガード',
  '見習い海賊',
  'ベテラン海賊',
];

/** スキル／パッシブ／スペシャル効果を表示用の行に整形（「 / 」区切り → 改行、余分な空白を整理） */
export function formatSkillEffectLines(effect: string): string[] {
  return effect
    .split(/\s*\/\s*/)
    .map((line) => normalizeSkillEffectLine(line))
    .filter(Boolean);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeSkillEffectLine(line: string): string {
  let out = line
    .replace(/「\s+/g, '「')
    .replace(/\s+」/g, '」')
    .replace(/、\s+/g, '、')
    .replace(/\s*・\s*/g, '・');

  for (const keyword of WIKI_INLINE_KEYWORDS) {
    const escaped = escapeRegExp(keyword);
    // 数値・読点・開き括弧の直後（例: 810 シールド、、 火傷、「 リトルキャノン）
    out = out.replace(new RegExp(`([0-9０-９%％、「])\\s+${escaped}`, 'g'), `$1${keyword}`);
    // 助詞・接尾の直前（例: シールド を、かばう 状態、クリティカル ダメージ）
    out = out.replace(
      new RegExp(`${escaped}\\s+(?=(を|が|状態|ダメージ|分|」|になる|：|:))`, 'g'),
      keyword,
    );
  }

  return out
    .replace(/残り\s+シールド/g, '残りシールド')
    .replace(/\s+(を|が|は|へ|に|と|で|や|の|×|分|状態|になる)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}
