import fs from 'node:fs';
import path from 'node:path';

/** public 配下の静的画像に更新時刻クエリを付与（OGP・一覧サムネのキャッシュ回避） */
export function publicAssetWithCacheBust(publicPath: string): string {
  const base = publicPath.split('?')[0];
  const relative = base.replace(/^\//, '');
  const filePath = path.join(process.cwd(), 'public', relative);
  if (!fs.existsSync(filePath)) return base;
  const v = Math.floor(fs.statSync(filePath).mtimeMs / 1000);
  return `${base}?v=${v}`;
}

/** OGP / X（Twitter）カード用の絶対 URL */
export function socialImageAbsoluteUrl(site: URL, imagePath: string): string {
  const normalized = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  return new URL(normalized, site).href;
}

/** ゲームハブ・キャラ等のデフォルト OGP 画像（public 配下のパス） */
export function defaultOgImagePath(game: string): string {
  return publicAssetWithCacheBust(`/games/${game}/banner.png`);
}