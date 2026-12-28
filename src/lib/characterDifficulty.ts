/** キャラページ「使用難易度」（評価セクション先頭） */
export type CharacterDifficultyLevel = '初心者向け' | '中級者向け' | '上級者向け';

export type CharacterDifficulty = {
  level: CharacterDifficultyLevel;
  /** 難易度の理由（プレーンテキスト） */
  reason: string;
};

const BY_SLUG: Record<string, CharacterDifficulty> = {
  lumina: {
    level: '初心者向け',
    reason:
      '陣形を無視して攻撃でき、強い全体スペシャルを持つアタッカー。立ち回りを覚えやすく、終盤まで生き残る構成と相性が良いため。',
  },
  dan: {
    level: '中級者向け',
    reason: 'ダメージを受けるタイミングを読む必要があるため。',
  },
  frei: {
    level: '初心者向け',
    reason:
      'HPが減るほど・味方が倒れるほど強くなる逆転型アタッカー。基本は攻撃を重ねるだけでよく、状況に応じて押し引きを覚えやすいため。',
  },
  tsubaki: {
    level: '中級者向け',
    reason:
      '最速SPDで先手を取れる一方、HPが低く狙われやすい。天照解放までの攻撃回数と配置・スタンの広げ方が勝敗に直結するため。',
  },
  kagetra: {
    level: '中級者向け',
    reason: '瞑想後に複数の技を出すパターンが定番なため相手に読まれやすく、行動前に倒されやすい。',
  },
  murasame: {
    level: '初心者向け',
    reason: '陣形無視のスキルが多く苦手な敵を優先的に処理できる。',
  },
  mira: {
    level: '中級者向け',
    reason: 'ダメージ量が変化するスキルがあるため、倒し切れるか判断しにくい。',
  },
  noel: {
    level: '中級者向け',
    reason: 'ホーリードームの高い回復が強みだが、開放条件がターン終了時エナジー6以上と難しい。',
  },
  leonis: {
    level: '上級者向け',
    reason:
      'ダメージを受けるタイミングを読むことが必要なスキルがある、またエクスカリバーは早押し対決になることが多く、速い判断が求められるため。',
  },
  zaphiel: {
    level: '中級者向け',
    reason:
      '敵のエナジーを奪って動きを縛るタイミングや、コスト6のスコーピオンテイルを撃つまでのエナジー管理が難しいため。',
  },
  alfard: {
    level: '上級者向け',
    reason:
      '召喚キャラが倒されると、アルファルドが活躍しにくいので相手キャラの範囲攻撃の使用タイミングとCT（クールタイム）を考える必要があるため。',
  },
  suzu: {
    level: '中級者向け',
    reason: '相手がスキルを使うタイミングを読む必要があるため。',
  },
  espada: {
    level: '中級者向け',
    reason:
      'シールドを張ることを読むタイミングがあることや、スペシャル開放の際に味方キャラのHP調整が必要なため。',
  },
  fangtian: {
    level: '初心者向け',
    reason: 'クールタイムが少ないスキルが多く、スキルが使う順番が分かりやすいため。',
  },
  kanna: {
    level: '初心者向け',
    reason: '回復対象の判断がしやすいため。',
  },
  lava: {
    level: '中級者向け',
    reason: 'クールタイムが長いスキルが多い。',
  },
  wesen: {
    level: '上級者向け',
    reason: 'SPの解放とスキルの活かし方が難しいため。',
  },
  ayame: {
    level: '中級者向け',
    reason: 'スキルの発動の順番を考える必要がある。',
  },
};

export function getCharacterDifficulty(slug: string): CharacterDifficulty | undefined {
  return BY_SLUG[slug];
}
