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
    reason:
      '低コスト技を連打し、陣形を無視して攻められるアタッカー。鬼神乱舞の解放タイミングを意識すれば、基本の攻撃ルートで戦いやすいため。',
  },
  noel: {
    level: '中級者向け',
    reason: 'ホーリードームの高い回復が強みだが、開放条件がターン終了時エナジー6以上と難しい。',
  },
  leonis: {
    level: '上級者向け',
    reason:
      '長いクールタイムの技とロイヤルヒールを使い分ける万能役。技の撃ちどきと前衛の立て直しが複雑で、判断ミスが目立ちやすいため。',
  },
  zaphiel: {
    level: '上級者向け',
    reason:
      '敵のエナジーを奪って動きを縛る妨害役。重いスペシャル解放までに無駄打ちせず貯める管理と、狙い撃ちの優先度判断が難しいため。',
  },
  alfard: {
    level: '上級者向け',
    reason:
      '召喚キャラが倒されると、アルファルドが活躍しにくいので相手キャラの範囲攻撃の使用タイミングとCT（クールタイム）を考える必要があるため。',
  },
  suzu: {
    level: '初心者向け',
    reason:
      '招き猫の召喚や祈りレベルを重ねて戦う召喚型。基本の流れが分かりやすく、中央配置の軽減なども意識しやすいため。',
  },
  espada: {
    level: '中級者向け',
    reason:
      'シールドを張ることを読むタイミングがあることや、スペシャル開放の際に味方キャラのHP調整が必要なため。',
  },
  fangtian: {
    level: '中級者向け',
    reason:
      '強力な攻撃手段を持つアタッカー。与ダメージや状態異常への耐性を活かしつつ、撃ちどきと立ち位置を合わせて火力を通す判断が必要なため。',
  },
};

export function getCharacterDifficulty(slug: string): CharacterDifficulty | undefined {
  return BY_SLUG[slug];
}
