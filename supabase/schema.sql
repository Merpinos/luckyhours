-- Lucky Hours: live play-chip casino night
-- Run once in Supabase SQL Editor. Never expose the service_role key in the browser.

create extension if not exists pgcrypto;

create table if not exists public.players (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 20),
  balance integer not null default 1000 check (balance >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.table_presence (
  player_id uuid primary key references public.players(id) on delete cascade,
  table_id text not null check (table_id in ('auto-roulette', 'lucky-coin', 'high-card', 'dice-duel')),
  updated_at timestamptz not null default now()
);

alter table public.table_presence drop constraint if exists table_presence_table_id_check;
alter table public.table_presence add constraint table_presence_table_id_check
  check (table_id in ('auto-roulette', 'lucky-coin', 'high-card', 'dice-duel'));

create table if not exists public.roulette_rounds (
  id bigserial primary key,
  player_id uuid not null references public.players(id) on delete cascade,
  display_name text not null,
  winning_number integer not null check (winning_number between 0 and 36),
  total_bet integer not null check (total_bet > 0),
  total_payout integer not null check (total_payout >= 0),
  net_delta integer not null,
  created_at timestamptz not null default now()
);

alter table public.players enable row level security;
alter table public.table_presence enable row level security;
alter table public.roulette_rounds enable row level security;

drop policy if exists "players are visible to authenticated players" on public.players;
create policy "players are visible to authenticated players"
  on public.players for select to authenticated using (true);

drop policy if exists "players can view live table seats" on public.table_presence;
create policy "players can view live table seats"
  on public.table_presence for select to authenticated using (true);

drop policy if exists "players can view live roulette rounds" on public.roulette_rounds;
create policy "players can view live roulette rounds"
  on public.roulette_rounds for select to authenticated using (true);

revoke all on public.players from anon, authenticated;
grant select on public.players to authenticated;
revoke all on public.table_presence from anon, authenticated;
grant select on public.table_presence to authenticated;
revoke all on public.roulette_rounds from anon, authenticated;
grant select on public.roulette_rounds to authenticated;

create or replace function public.register_player(p_display_name text)
returns public.players
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_player public.players;
  v_name text := regexp_replace(trim(coalesce(p_display_name, '')), '\s+', ' ', 'g');
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if char_length(v_name) < 2 or char_length(v_name) > 20 then
    raise exception 'Name must be 2–20 characters';
  end if;

  insert into public.players(id, display_name)
  values (auth.uid(), v_name)
  on conflict (id) do nothing;

  select * into v_player from public.players where id = auth.uid();
  return v_player;
end;
$$;

create or replace function public.join_game_table(p_table_id text)
returns integer
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_count integer;
  v_max_seats integer;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if p_table_id not in ('auto-roulette', 'lucky-coin', 'high-card', 'dice-duel') then
    raise exception 'Unknown table';
  end if;

  perform pg_advisory_xact_lock(hashtext(p_table_id));

  delete from public.table_presence
    where updated_at < now() - interval '90 seconds';

  if not exists (select 1 from public.players where id = auth.uid()) then
    raise exception 'Create your player profile first';
  end if;

  v_max_seats := case when p_table_id = 'auto-roulette' then 23 else 5 end;

  select count(*) into v_count from public.table_presence
    where table_id = p_table_id and player_id <> auth.uid();
  if v_count >= v_max_seats then raise exception 'This table is full'; end if;

  insert into public.table_presence(player_id, table_id, updated_at)
  values (auth.uid(), p_table_id, now())
  on conflict (player_id) do update set table_id = excluded.table_id, updated_at = now();

  return v_count + 1;
end;
$$;

create or replace function public.heartbeat_game_table()
returns void
language sql
security definer
set search_path = public, auth, pg_temp
as $$
  update public.table_presence set updated_at = now() where player_id = auth.uid();
$$;

create or replace function public.leave_game_table()
returns void
language sql
security definer
set search_path = public, auth, pg_temp
as $$
  delete from public.table_presence where player_id = auth.uid();
$$;

create or replace function public.play_table_game(p_table_id text, p_stake integer, p_choice text)
returns jsonb
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_player public.players;
  v_roll integer;
  v_player_card integer;
  v_dealer_card integer;
  v_won boolean := false;
  v_push boolean := false;
  v_result text;
  v_delta integer;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if p_stake is null or p_stake < 10 or p_stake > 500 then
    raise exception 'Choose a stake between 10 and 500 chips';
  end if;

  select * into v_player from public.players where id = auth.uid() for update;
  if not found then raise exception 'Create your player profile first'; end if;
  if not exists (select 1 from public.table_presence where player_id = auth.uid() and table_id = p_table_id) then
    raise exception 'Join this table before playing';
  end if;
  if v_player.balance < p_stake then raise exception 'Not enough chips for that stake'; end if;

  if p_table_id = 'lucky-coin' then
    if p_choice not in ('heads', 'tails') then raise exception 'Pick heads or tails'; end if;
    v_result := case when random() < 0.5 then 'heads' else 'tails' end;
    v_won := (p_choice = v_result);
  elsif p_table_id = 'high-card' then
    if p_choice not in ('higher', 'lower') then raise exception 'Pick higher or lower'; end if;
    v_player_card := 1 + floor(random() * 13)::integer;
    v_dealer_card := 1 + floor(random() * 13)::integer;
    v_push := v_player_card = v_dealer_card;
    v_won := (p_choice = 'higher' and v_player_card > v_dealer_card)
      or (p_choice = 'lower' and v_player_card < v_dealer_card);
    v_result := 'You drew ' || v_player_card || ' · Dealer drew ' || v_dealer_card;
  elsif p_table_id = 'dice-duel' then
    if p_choice not in ('over', 'under') then raise exception 'Pick over or under 7'; end if;
    v_roll := 2 + floor(random() * 6)::integer + floor(random() * 6)::integer;
    v_push := v_roll = 7;
    v_won := (p_choice = 'over' and v_roll > 7) or (p_choice = 'under' and v_roll < 7);
    v_result := 'The dice total is ' || v_roll;
  else
    raise exception 'Unknown table';
  end if;

  v_delta := case when v_push then 0 when v_won then p_stake else -p_stake end;
  update public.players set balance = balance + v_delta, updated_at = now()
    where id = auth.uid() returning * into v_player;

  return jsonb_build_object(
    'won', v_won,
    'push', v_push,
    'result', v_result,
    'balance', v_player.balance,
    'delta', v_delta,
    'stake', p_stake
  );
end;
$$;

create or replace function public.play_roulette(p_bets jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_player public.players;
  v_bet_key text;
  v_bet_val text;
  v_stake integer;
  v_num integer;
  v_total_bet integer := 0;
  v_total_payout integer := 0;
  v_winning_number integer;
  v_is_red boolean;
  v_color text;
  v_red_nums constant integer[] := array[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if p_bets is null or jsonb_typeof(p_bets) <> 'object' then
    raise exception 'Place at least one bet before spinning';
  end if;

  select * into v_player from public.players where id = auth.uid() for update;
  if not found then raise exception 'Create your player profile first'; end if;
  if not exists (select 1 from public.table_presence where player_id = auth.uid() and table_id = 'auto-roulette') then
    raise exception 'Join the Auto-Roulette table before spinning';
  end if;

  for v_bet_key, v_bet_val in select key, value #>> '{}' from jsonb_each(p_bets)
  loop
    if v_bet_val is null or v_bet_val !~ '^\d+$' then
      raise exception 'Invalid stake amount';
    end if;
    v_stake := v_bet_val::integer;
    if v_stake < 10 or v_stake > 5000 then
      raise exception 'Each bet spot must be between 10 and 5,000 chips';
    end if;

    if v_bet_key ~ '^straight:\d{1,2}$' then
      v_num := split_part(v_bet_key, ':', 2)::integer;
      if v_num < 0 or v_num > 36 then raise exception 'Invalid roulette number'; end if;
    elsif v_bet_key not in ('red', 'black', 'even', 'odd', 'low', 'high', 'dozen:1', 'dozen:2', 'dozen:3', 'col:1', 'col:2', 'col:3') then
      raise exception 'Unknown roulette bet type: %', v_bet_key;
    end if;

    v_total_bet := v_total_bet + v_stake;
  end loop;

  if v_total_bet < 10 or v_total_bet > 5000 then
    raise exception 'Total bet per spin must be between 10 and 5,000 chips';
  end if;
  if v_player.balance < v_total_bet then
    raise exception 'Not enough chips for that total bet';
  end if;

  v_winning_number := floor(random() * 37)::integer;
  v_is_red := v_winning_number = any(v_red_nums);
  v_color := case when v_winning_number = 0 then 'green' when v_is_red then 'red' else 'black' end;

  for v_bet_key, v_bet_val in select key, value #>> '{}' from jsonb_each(p_bets)
  loop
    v_stake := v_bet_val::integer;
    if v_bet_key ~ '^straight:\d{1,2}$' then
      if split_part(v_bet_key, ':', 2)::integer = v_winning_number then
        v_total_payout := v_total_payout + (v_stake * 36);
      end if;
    elsif v_bet_key = 'red' and v_winning_number > 0 and v_is_red then
      v_total_payout := v_total_payout + (v_stake * 2);
    elsif v_bet_key = 'black' and v_winning_number > 0 and not v_is_red then
      v_total_payout := v_total_payout + (v_stake * 2);
    elsif v_bet_key = 'even' and v_winning_number > 0 and (v_winning_number % 2) = 0 then
      v_total_payout := v_total_payout + (v_stake * 2);
    elsif v_bet_key = 'odd' and v_winning_number > 0 and (v_winning_number % 2) = 1 then
      v_total_payout := v_total_payout + (v_stake * 2);
    elsif v_bet_key = 'low' and v_winning_number between 1 and 18 then
      v_total_payout := v_total_payout + (v_stake * 2);
    elsif v_bet_key = 'high' and v_winning_number between 19 and 36 then
      v_total_payout := v_total_payout + (v_stake * 2);
    elsif v_bet_key = 'dozen:1' and v_winning_number between 1 and 12 then
      v_total_payout := v_total_payout + (v_stake * 3);
    elsif v_bet_key = 'dozen:2' and v_winning_number between 13 and 24 then
      v_total_payout := v_total_payout + (v_stake * 3);
    elsif v_bet_key = 'dozen:3' and v_winning_number between 25 and 36 then
      v_total_payout := v_total_payout + (v_stake * 3);
    elsif v_bet_key = 'col:1' and v_winning_number > 0 and (v_winning_number % 3) = 1 then
      v_total_payout := v_total_payout + (v_stake * 3);
    elsif v_bet_key = 'col:2' and v_winning_number > 0 and (v_winning_number % 3) = 2 then
      v_total_payout := v_total_payout + (v_stake * 3);
    elsif v_bet_key = 'col:3' and v_winning_number > 0 and (v_winning_number % 3) = 0 then
      v_total_payout := v_total_payout + (v_stake * 3);
    end if;
  end loop;

  update public.players
    set balance = balance - v_total_bet + v_total_payout, updated_at = now()
    where id = auth.uid()
    returning * into v_player;

  insert into public.roulette_rounds(player_id, display_name, winning_number, total_bet, total_payout, net_delta)
  values (auth.uid(), v_player.display_name, v_winning_number, v_total_bet, v_total_payout, v_total_payout - v_total_bet);

  return jsonb_build_object(
    'winning_number', v_winning_number,
    'color', v_color,
    'total_bet', v_total_bet,
    'total_payout', v_total_payout,
    'delta', v_total_payout - v_total_bet,
    'balance', v_player.balance
  );
end;
$$;

revoke all on function public.register_player(text) from public;
revoke all on function public.join_game_table(text) from public;
revoke all on function public.heartbeat_game_table() from public;
revoke all on function public.leave_game_table() from public;
revoke all on function public.play_table_game(text, integer, text) from public;
revoke all on function public.play_roulette(jsonb) from public;
grant execute on function public.register_player(text) to authenticated;
grant execute on function public.join_game_table(text) to authenticated;
grant execute on function public.heartbeat_game_table() to authenticated;
grant execute on function public.leave_game_table() to authenticated;
grant execute on function public.play_table_game(text, integer, text) to authenticated;
grant execute on function public.play_roulette(jsonb) to authenticated;

-- Publish live tables so connected browsers receive shared updates.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'players'
  ) then alter publication supabase_realtime add table public.players; end if;
  if not exists (
    select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'table_presence'
  ) then alter publication supabase_realtime add table public.table_presence; end if;
  if not exists (
    select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'roulette_rounds'
  ) then alter publication supabase_realtime add table public.roulette_rounds; end if;
end $$;
