# BLAZE CROWN — 攻略サイト

確定版 v1 スタックで構築した Astro 攻略サイト。

## 開発

```bash
npm install
npm run dev
```

http://localhost:4321 で静的ページを確認できます。コメント・**イベント API** は **Cloudflare Pages Functions**（`/api/guide-notes`, `/api/events/...`）のため、`npm run dev` だけでは読み書きは動きません。

非公式イベント（終了後はページ非公開・旧URLは `/` へリダイレクト）。次回開催時は `src/pages/games/[game]/events/` にページを復活させる。

大会トーナメント: `/games/blaze-crown/tournaments/`（作成者のみ編集・勝敗入力）。DB は `supabase/migrations/20251208120000_tournament.sql` を Supabase に適用。API は `npx wrangler pages dev dist` または本番 Pages Functions。

本番同等の API 確認:

```bash
npm run build
npx wrangler pages dev dist
```

## 環境変数

`.env.example` を `.env` にコピーし、Supabase / Turnstile の値を設定します。Cloudflare Pages のダッシュボードにも同様の変数を登録してください。

## 記事の追加

**編集前に [docs/サイト編集ルール.txt](./docs/サイト編集ルール.txt) を読む。**

下書きは `content/drafts/guides/` → 確認後 `content/games/blaze-crown/guides/` に `.mdx` を置く（フロントマターは [docs/FOLDER_STRUCTURE.md](./docs/FOLDER_STRUCTURE.md) 参照）。

## DB

```bash
supabase db push
```

`supabase/migrations/` の SQL を適用してください。

## ドキュメント

- [docs/サイト編集ルール.txt](./docs/サイト編集ルール.txt) — 編集・記事・AI 作業の必読
- [docs/TECH_STACK.md](./docs/TECH_STACK.md)
- [docs/FOLDER_STRUCTURE.md](./docs/FOLDER_STRUCTURE.md)
- [docs/SEO優先順位.md](./docs/SEO優先順位.md) — 施策一覧・進捗チェック

## デプロイ

Git を **Cloudflare Pages**（Workers ではない）に接続し、ビルドコマンド `npm run build`、出力ディレクトリ `dist` を指定してください。Functions は `functions/` が自動デプロイされます。**Deploy command は空のまま**（`npx wrangler pages deploy ...` は不要）。

ルートの `wrangler.jsonc` は静的ビルド向け（`pages_build_output_dir`）です。**Workers の Git 連携**（Deploy: `npx wrangler deploy` や `npx wrangler pages deploy`）はこのリポジトリ向けではない。ビルド成功後に `Authentication error [10000]` が出る場合は Workers 側の Deploy command / `CLOUDFLARE_API_TOKEN` を見る（詳細は `メモ.txt`）。本番は **Pages** の `blaze-crown` の Success のみ確認すればよい。
