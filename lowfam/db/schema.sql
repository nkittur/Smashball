create table if not exists low_players (
  device text primary key,
  id int generated always as identity unique,
  name text not null check (char_length(name) between 1 and 24),
  elf int not null unique,
  seen timestamptz not null default now(),
  joined timestamptz not null default now()
);
-- who: one player id, or two joined with a dash for partner games. Best score only.
create table if not exists low_scores (
  game text not null, who text not null,
  a int not null references low_players(id) on delete cascade,
  b int references low_players(id) on delete cascade,
  score int not null check (score > 0),
  at timestamptz not null default now(),
  primary key (game, who)
);
create table if not exists low_rooms (
  id uuid primary key default gen_random_uuid(),
  game text not null,
  a int not null references low_players(id) on delete cascade,
  b int not null references low_players(id) on delete cascade,
  seed bigint not null,
  status text not null default 'invited' check (status in ('invited','playing','done','left','declined')),
  moves jsonb not null default '[]',
  score int not null default 0,
  next uuid,
  made timestamptz not null default now(),
  started timestamptz
);
create index if not exists low_rooms_people on low_rooms (a, b);
create table if not exists low_secrets (
  id uuid primary key default gen_random_uuid(),
  player int not null references low_players(id) on delete cascade,
  prompt int not null check (prompt >= 0),
  text text not null check (char_length(text) between 1 and 160),
  at timestamptz not null default now()
);
create table if not exists low_guesses (
  secret uuid not null references low_secrets(id) on delete cascade,
  fan int not null references low_players(id) on delete cascade,
  who int not null references low_players(id) on delete cascade,
  primary key (secret, fan)
);
create table if not exists low_dances (
  player int primary key references low_players(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 40),
  data jsonb not null,
  at timestamptz not null default now()
);
create table if not exists low_claps (
  dance int not null references low_dances(player) on delete cascade,
  fan int not null references low_players(id) on delete cascade,
  primary key (dance, fan)
);
-- Two phones can move at the same instant, so moves are appended in the database. Times are the server's.
create or replace function low_move(room uuid, who text, ms jsonb) returns setof low_rooms language sql set search_path = public as $$
  update low_rooms r set moves = r.moves || (select coalesce(jsonb_agg(m || jsonb_build_object('p', who, 't', floor(extract(epoch from clock_timestamp() - r.started) * 1000))), '[]') from jsonb_array_elements(ms) m)
  where r.id = room and r.status = 'playing' and jsonb_array_length(r.moves) < 600 returning r.*;
$$;
-- Only the server may touch these. RLS on with no policies means locked.
do $$ declare t text; begin foreach t in array array['low_players','low_scores','low_rooms','low_secrets','low_guesses','low_dances','low_claps'] loop
  execute format('alter table %I enable row level security', t); execute format('revoke all on %I from anon, authenticated', t); execute format('grant all on %I to service_role', t); end loop; end $$;
revoke all on function low_move(uuid, text, jsonb) from public, anon, authenticated; grant execute on function low_move(uuid, text, jsonb) to service_role;
notify pgrst, 'reload schema';
