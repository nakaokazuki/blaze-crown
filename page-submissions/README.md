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

## API

- `POST /api/page-submissions` — 提出（Turnstile・レート制限）
- `GET /api/page-submissions` — 一覧（`EVENT_ADMIN_EMAILS` + Google ログイン）
- `GET /api/page-submissions/:id` — 詳細（管理者）
- `PATCH /api/page-submissions/:id` — ステータス更新（管理者）

## 環境変数

既存の Supabase / Turnstile / `EVENT_ADMIN_EMAILS` をそのまま利用します。