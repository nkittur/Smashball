-- One row per bracket: its own sandwiches, its own judging, its own winners. mw_sandwiches.round is the bracket id.
create table if not exists mw_brackets (
  id int primary key,
  name text not null check (char_length(name) between 1 and 40),
  phase text not null default 'open' check (phase in ('open','closed'))
);
insert into mw_brackets (id, name) values (1, 'Bracket 1') on conflict do nothing;

create table if not exists mw_photos (
  id uuid primary key default gen_random_uuid(),
  data text not null
);

create table if not exists mw_sandwiches (
  id uuid primary key default gen_random_uuid(),
  round int not null,
  name text not null check (char_length(name) between 1 and 60),
  maker text not null check (char_length(maker) between 1 and 40),
  contents text not null default '' check (char_length(contents) <= 240),
  photo_id uuid references mw_photos(id) on delete set null,
  owner text not null,
  created_at timestamptz not null default now()
);
create index if not exists mw_sandwiches_round on mw_sandwiches (round, created_at);

create table if not exists mw_ratings (
  sandwich_id uuid not null references mw_sandwiches(id) on delete cascade,
  voter text not null,
  looks int not null check (looks between 1 and 10),
  taste int not null check (taste between 1 and 10),
  build int not null check (build between 1 and 10),
  nerve int not null check (nerve between 1 and 10),
  mom int not null check (mom between 1 and 10),
  updated_at timestamptz not null default now(),
  primary key (sandwich_id, voter)
);

create table if not exists mw_players (
  voter text primary key,
  name text not null check (char_length(name) between 1 and 40),
  eggs int not null default 0 check (eggs between 0 and 14)
);

-- Only the server (service role) may touch these. RLS on + no policies = locked.
alter table mw_brackets enable row level security;
alter table mw_photos enable row level security;
alter table mw_sandwiches enable row level security;
alter table mw_ratings enable row level security;
alter table mw_players enable row level security;
grant all on mw_brackets, mw_photos, mw_sandwiches, mw_ratings, mw_players to service_role;

-- Minigame high scores: one row per device per game, best score only. They outlive rounds.
create table if not exists mw_scores (
  game text not null,
  voter text not null references mw_players(voter) on delete cascade,
  score int not null check (score > 0),
  at timestamptz not null default now(),
  primary key (game, voter)
);
alter table mw_scores enable row level security;
grant all on mw_scores to service_role;

create or replace view mw_top with (security_invoker = true) as
  select * from (
    select s.game, s.voter, p.name, s.score,
           row_number() over (partition by s.game order by s.score desc, s.at) as place
    from mw_scores s join mw_players p using (voter)
  ) t where place <= 10;
revoke all on mw_top from anon, authenticated;
grant select on mw_top to service_role;

-- Comments on sandwiches. They go when the sandwich goes.
create table if not exists mw_comments (
  id uuid primary key default gen_random_uuid(),
  sandwich_id uuid not null references mw_sandwiches(id) on delete cascade,
  voter text not null references mw_players(voter) on delete cascade,
  body text not null check (char_length(body) between 1 and 240),
  at timestamptz not null default now()
);
create index if not exists mw_comments_sandwich on mw_comments (sandwich_id, at);
alter table mw_comments enable row level security;
grant all on mw_comments to service_role;
