import type { BetaDeckFormationRows } from './betaDeckTop5';
import { deckFormationMiddleRow } from './formationGrid';

/** キャラページ「おすすめの編成」は最強構成ランキング記事の GuideStarterCharacterCards と同じ見た目のみ */
export const STRONGEST_COMPOSITION_RANKING_GUIDE_SLUG = 'strongest-composition-ranking';

export type CharacterDeckRecommendation = {
  formation: BetaDeckFormationRows;
  /** 配置キャラ slug → 枠右上のカスタムパッシブのキャラ slug */
  equippedPassives?: Record<string, string>;
  /** 公開攻略記事内の見出し id（# なし） */
  guideHash: string;
  /** 攻略記事ボタンの文言（「を見る」まで含めてよい） */
  guideLinkLabel: string;
};

const RANK1_MURASAME_LEONIS_KANNA: CharacterDeckRecommendation = {
  formation: deckFormationMiddleRow('kanna', 'leonis', 'murasame'),
  equippedPassives: { murasame: 'zaphiel', leonis: 'tsubaki', kanna: 'mira' },
  guideHash: '1位ムラサメレオニスカンナ',
  guideLinkLabel: '最強構成ランキング1位｜ムラサメ・レオニス・カンナを見る',
};

const RANK2_MIRA_LUMINA_MURASAME: CharacterDeckRecommendation = {
  formation: [
    [null, null, null],
    ['mira', 'lumina', 'murasame'],
    [null, null, null],
  ],
  equippedPassives: { mira: 'kanna', lumina: 'suzu', murasame: 'zaphiel' },
  guideHash: '2位ミラルミナムラサメ',
  guideLinkLabel: '最強構成ランキング2位｜ミラ・ルミナ・ムラサメを見る',
};

const RANK3_DAN_MIRA_TSUBAKI: CharacterDeckRecommendation = {
  formation: [
    [null, null, null],
    [null, 'mira', 'dan'],
    ['tsubaki', null, null],
  ],
  equippedPassives: { dan: 'zaphiel', mira: 'suzu', tsubaki: 'murasame' },
  guideHash: '3位ダンミラツバキ',
  guideLinkLabel: '最強構成ランキング3位｜ダン・ミラ・ツバキを見る',
};

/**
 * キャラごとのおすすめ編成（最強構成ランキング 1〜3位）
 * 複数位に登場するキャラはより上位の順位を採用（ムラサメ＝1位、ミラ＝2位）
 * データは content/games/blaze-crown/guides/strongest-composition-ranking.mdx と揃える
 */
const BY_SLUG: Record<string, CharacterDeckRecommendation> = {
  kanna: RANK1_MURASAME_LEONIS_KANNA,
  leonis: RANK1_MURASAME_LEONIS_KANNA,
  murasame: RANK1_MURASAME_LEONIS_KANNA,
  mira: RANK2_MIRA_LUMINA_MURASAME,
  lumina: RANK2_MIRA_LUMINA_MURASAME,
  dan: RANK3_DAN_MIRA_TSUBAKI,
  tsubaki: RANK3_DAN_MIRA_TSUBAKI,
};

export function getDeckGuideLinkLabel(deck: CharacterDeckRecommendation): string {
  return deck.guideLinkLabel;
}

/** 攻略記事ボタン用（末尾に「を見る」がなければ付与） */
export function getDeckGuideLinkButtonLabel(deck: CharacterDeckRecommendation): string {
  const label = getDeckGuideLinkLabel(deck);
  if (!label) return '';
  if (label.endsWith('を見る')) return label;
  return `${label}を見る`;
}

/** キャラページでは1編成のみ（最強構成ランキング由来のみ） */
export function getCharacterDeckRecommendations(slug: string): CharacterDeckRecommendation[] {
  const deck = BY_SLUG[slug];
  return deck ? [deck] : [];
}

export function hasCharacterDeckRecommendation(slug: string): boolean {
  return Boolean(BY_SLUG[slug]);
}