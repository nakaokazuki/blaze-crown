/** キャラレベルに応じた固有パッシブLv（育成オーブ記事・HP表の想定に準拠）。未解放は 0 */
export function innatePassiveLevelAtCharacterLevel(characterLevel: number): number {
  if (characterLevel < 5) return 0;
  if (characterLevel < 10) return 1;
  if (characterLevel < 15) return 2;
  if (characterLevel < 24) return 3;
  if (characterLevel < 30) return 4;
  return 5;
}