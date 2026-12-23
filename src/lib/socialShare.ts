/** OGP / X（Twitter）カード用の絶対 URL */
export function socialImageAbsoluteUrl(site: URL, imagePath: string): string {
  const normalized = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  return new URL(normalized, site).href;
}

/** ゲームハブ・キャラ等のデフォルト OGP 画像（public 配下のパス） */
export function defaultOgImagePath(game: string): string {
  return `/games/${game}/banner.png`;
}