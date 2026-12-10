/** `npm run dev` / `astro preview` など Functions が載らないローカル表示 */
export function isLocalWithoutPagesFunctions(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1';
}

export const LOCAL_API_SETUP_MESSAGE =
  'この URL では提出 API がありません。ターミナルで `npm run dev:api` を実行し、表示されたアドレス（例: http://localhost:8788）で開くか、本番の https://blaze-crown.com/page-submissions/ から提出してください。';

export function apiUnavailableMessage(status: number): string {
  if (status === 404 && isLocalWithoutPagesFunctions()) {
    return LOCAL_API_SETUP_MESSAGE;
  }
  if (status === 404) {
    return '提出 API に接続できません（404）。https://blaze-crown.com/page-submissions/ からお試しください。解決しない場合はデプロイ完了を数分待ってから再度お試しください。';
  }
  return `サーバー応答を読み取れませんでした（HTTP ${status}）。`;
}