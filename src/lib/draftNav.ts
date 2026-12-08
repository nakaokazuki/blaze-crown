/** ヘッダーの「下書き一覧」を SSR で出す（astro dev など development ビルド） */
export function showDraftGuidesNavInSsr(): boolean {
  return !import.meta.env.PROD;
}