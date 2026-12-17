-- Wynn Studio: one leaderboard table for every game (used by images/leaderboard.js).
-- Run once in Supabase: Dashboard → SQL Editor → New query → paste all of this → Run.
-- Running it again is safe.

create table if not exists public.game_scores (
  id bigint generated always as identity primary key,
  game text not null check (game ~ '^[a-z0-9-]{1,40}$'),
  name text not null check (char_length(trim(name)) between 1 and 16),
  score bigint not null check (score between 1 and 1000000000000),
  lower_is_better boolean not null default false,   -- true for times: the smallest wins
  created_at timestamptz not null default now()
);

create index if not exists game_scores_game_score on public.game_scores (game, score);

alter table public.game_scores enable row level security;

-- Anyone can read the leaderboards and add a score; nobody can change or delete one.
-- (To remove a rude name or fake score, delete its row in the Table Editor.)
drop policy if exists "read scores" on public.game_scores;
create policy "read scores" on public.game_scores for select to anon, authenticated using (true);
drop policy if exists "add score" on public.game_scores;
create policy "add score" on public.game_scores for insert to anon, authenticated with check (true);

-- Top scores per game, best score per name only.
-- p_game null = every game (the home page), per_game = how many rows each.
create or replace function public.top_scores(p_game text default null, per_game int default 10)
returns table (game text, name text, score bigint)
language sql stable
as $$
  with best as (
    select distinct on (s.game, lower(trim(s.name)))
      s.game, trim(s.name) as name, s.score, s.lower_is_better, s.created_at
    from public.game_scores s
    where p_game is null or s.game = p_game
    order by s.game, lower(trim(s.name)),
      case when s.lower_is_better then s.score else -s.score end, s.created_at
  ), ranked as (
    select b.*, row_number() over (
      partition by b.game
      order by case when b.lower_is_better then b.score else -b.score end, b.created_at
    ) as place
    from best b
  )
  select r.game, r.name, r.score
  from ranked r
  where r.place <= least(greatest(per_game, 1), 50)
  order by r.game, r.place;
$$;

grant execute on function public.top_scores(text, int) to anon, authenticated;
