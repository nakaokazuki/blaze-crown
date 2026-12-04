export type TrophyRankingRow = { rank: number; name: string; trophy: string };

export type TrophySeason = {
  id: string;
  selectLabel: string;
  titleLine: string;
  period: string;
  rankings: TrophyRankingRow[];
};

/** SEASON0（β）の順位データ。将来シーズンを足す場合は別ページまたは配列拡張で対応 */
export const TROPHY_SEASONS: TrophySeason[] = [
  {
    id: '0',
    selectLabel: 'SEASON 0（βテスト）',
    titleLine: 'SEASON 0（βテスト）',
    period: '2026年11月17日（火）〜 2026年12月1日（火）',
    rankings: [
      { rank: 1, name: 'かずま', trophy: '36,747' },
      { rank: 2, name: 'レゲルン＠胡蝶つくも', trophy: '32,115' },
      { rank: 3, name: '一条', trophy: '24,131' },
      { rank: 4, name: 'ソラ', trophy: '20,048' },
      { rank: 5, name: 'No腕★ワカメ咲かせ隊', trophy: '18,887' },
      { rank: 6, name: 'パジャマパーティーズ', trophy: '14,867' },
      { rank: 7, name: 'おが', trophy: '14,019' },
      { rank: 8, name: 'KYOYA@完全究極体セツナ', trophy: '12,032' },
      { rank: 9, name: 'よもき★音咲ゆのん', trophy: '12,011' },
      { rank: 10, name: '朱雀', trophy: '11,603' },
      { rank: 11, name: '金竜幼女@朱雀ナナミ', trophy: '11,352' },
      { rank: 12, name: 'ミスターX', trophy: '11,074' },
      { rank: 13, name: '勝負はこれから', trophy: '9,560' },
      { rank: 14, name: 'LAIN@歌恋憂', trophy: '9,401' },
      { rank: 15, name: '歌恐憂VTuber', trophy: '8,857' },
      { rank: 16, name: 'ともっち＠音咲ゆのん', trophy: '8,801' },
      { rank: 17, name: 'MIKIYA', trophy: '8,683' },
      { rank: 18, name: '@HE5h', trophy: '8,509' },
      { rank: 19, name: 'No腕★コナン★音咲ゆのん', trophy: '8,503' },
      { rank: 20, name: '夏宮らむね', trophy: '8,486' },
      { rank: 21, name: '新世界の神', trophy: '8,310' },
      { rank: 22, name: 'やとNo腕★', trophy: '8,171' },
      { rank: 23, name: '音咲ゆのん＠音咲ゆのん', trophy: '8,142' },
      { rank: 24, name: 'ブレクラのルフィ＠胡蝶つくも', trophy: '8,060' },
      { rank: 25, name: 'あいうえお', trophy: '8,046' },
      { rank: 26, name: 'Meow', trophy: '7,822' },
      { rank: 27, name: 'つくも@胡蝶つくも', trophy: '7,782' },
      { rank: 28, name: 'りーす＠り一すのゲーム配信。', trophy: '7,676' },
      { rank: 29, name: 'Ryo', trophy: '7,543' },
      { rank: 30, name: 'ビィーカー＠胡蝶つくも', trophy: '7,381' },
    ],
  },
];