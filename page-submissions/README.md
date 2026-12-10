# ページ提出システム（page-submissions）

サイト運営向けの**原稿作成・プレビュー・提出**と、**管理者による確認**を既存の攻略・コメント・イベント機能と分離したモジュールです。

## URL

| 用途 | パス |
|------|------|
| 作成・プレビュー・提出 | `/page-submissions/` |
| 管理者確認 | `/page-submissions/admin/` |

## ディレクトリ

| パス | 内容 |
|------|------|
| `page-submissions/shared/` | 型・Zod バリデーション（クライアント／サーバー共通） |
| `page-submissions/server/` | Pages Functions から呼ぶ処理 |
| `page-submissions/client/` | React UI・スタイル |
| `functions/api/page-submissions/` | Cloudflare API ルート（薄いラッパー） |
| `src/pages/page-submissions/` | Astro ページ（本モジュール専用） |
| `supabase/migrations/*_page_submissions.sql` | DB |

## ローカル開発

| コマンド | できること |
|----------|------------|
| `npm run dev` | 画面・プレビューのみ。**提出・アップロード API は動かない**（404） |
| `npm run dev:api` | `dist` + `functions/` を Wrangler で起動。**提出まで試せる** |

Functions 用シークレットは `.dev.vars`（git 管理外）に `SUPABASE_SERVICE_ROLE_KEY` / `TURNSTILE_SECRET_KEY` などを置く（本番 Pages と同様）。

本番同等の提出確認は **https://blaze-crown.com/page-submissions/** でも可能。

## API

- `POST /api/page-submissions` — 提出（Turnstile・レート制限）
- `POST /api/page-submissions/upload` — 画像アップロード（Supabase Storage `page-submission-media`）
- `GET /api/page-submissions` — 一覧（`EVENT_ADMIN_EMAILS` + Google ログイン）
- `GET /api/page-submissions/:id` — 詳細（管理者）
- `PATCH /api/page-submissions/:id` — ステータス更新（管理者）

## 環境変数

既存の Supabase / Turnstile / `EVENT_ADMIN_EMAILS` をそのまま利用します。

## 本番（Cloudflare Pages）

ビルド時（`PUBLIC_*`）と Functions（シークレット）に以下が必要です。

| 変数 | 用途 |
|------|------|
| `PUBLIC_SUPABASE_URL` / `PUBLIC_SUPABASE_ANON_KEY` | クライアント・管理ログイン |
| `PUBLIC_TURNSTILE_SITE_KEY` | 提出・アップロード UI |
| `SUPABASE_SERVICE_ROLE_KEY` | **Functions のみ（暗号化）** |
| `TURNSTILE_SECRET_KEY` | **Functions のみ（暗号化）** |
| `EVENT_ADMIN_EMAILS` | 管理画面 API |

Supabase に `20251210160000_page_submissions.sql` と `20251210173000_page_submission_media.sql` を適用済みであること。