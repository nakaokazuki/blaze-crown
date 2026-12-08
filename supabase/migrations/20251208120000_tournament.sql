create type public.tournament_status as enum ('draft', 'locked', 'finished');

create table public.tournaments (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (char_length(slug) between 8 and 64),
  game_slug text not null default 'blaze-crown',
  creator_user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  image_path text,
  status public.tournament_status not null default 'draft',
  bracket_size smallint check (bracket_size is null or bracket_size in (8, 16, 32)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index tournaments_game_idx on public.tournaments (game_slug, created_at desc);
create index tournaments_creator_idx on public.tournaments (creator_user_id, created_at desc);

create table public.tournament_participants (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  seed_order int not null check (seed_order >= 0),
  display_name text not null check (char_length(display_name) between 1 and 32),
  unique (tournament_id, seed_order),
  unique (tournament_id, display_name)
);

create index tournament_participants_tournament_idx on public.tournament_participants (tournament_id, seed_order);

create table public.tournament_matches (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  round smallint not null check (round >= 1),
  position smallint not null check (position >= 0),
  participant_a_id uuid references public.tournament_participants (id) on delete set null,
  participant_b_id uuid references public.tournament_participants (id) on delete set null,
  winner_participant_id uuid references public.tournament_participants (id) on delete set null,
  unique (tournament_id, round, position)
);

create index tournament_matches_tournament_idx on public.tournament_matches (tournament_id, round, position);

alter table public.tournaments enable row level security;
alter table public.tournament_participants enable row level security;
alter table public.tournament_matches enable row level security;

grant select, insert, update, delete on table public.tournaments to service_role;
grant select, insert, update, delete on table public.tournament_participants to service_role;
grant select, insert, update, delete on table public.tournament_matches to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'tournament-images',
  'tournament-images',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;