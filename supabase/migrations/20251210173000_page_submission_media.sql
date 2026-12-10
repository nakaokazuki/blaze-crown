-- ページ提出用画像（公開バケット・プレビュー用に getPublicUrl）
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'page-submission-media',
  'page-submission-media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create table public.page_submission_uploads (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null,
  ip_hash text,
  created_at timestamptz not null default now()
);

create index page_submission_uploads_ip_created_idx on public.page_submission_uploads (ip_hash, created_at desc);

alter table public.page_submission_uploads enable row level security;

grant select, insert, delete on table public.page_submission_uploads to service_role;