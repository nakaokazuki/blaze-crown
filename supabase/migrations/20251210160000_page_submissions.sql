create type public.page_submission_status as enum ('pending', 'reviewed', 'rejected');

create table public.page_submissions (
  id uuid primary key default gen_random_uuid(),
  status public.page_submission_status not null default 'pending',
  submitter_name text not null check (char_length(submitter_name) <= 64),
  submitter_email text not null check (char_length(submitter_email) <= 254),
  document jsonb not null,
  reviewer_note text check (reviewer_note is null or char_length(reviewer_note) <= 2000),
  ip_hash text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index page_submissions_status_created_idx on public.page_submissions (status, created_at desc);
create index page_submissions_ip_hash_created_idx on public.page_submissions (ip_hash, created_at desc)
  where ip_hash is not null;

alter table public.page_submissions enable row level security;

grant select, insert, update, delete on table public.page_submissions to service_role;