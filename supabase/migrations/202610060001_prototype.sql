-- Additive initial schema. No DROP TABLE / TRUNCATE; originals and existing rows survive.
begin;
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 nickname text not null default '玩家' check (char_length(btrim(nickname)) between 1 and 24),
 nickname_confirmed boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.matches (
 id uuid primary key default gen_random_uuid(),
 created_by uuid not null references auth.users(id), client_request_id uuid not null,
 request_fingerprint text not null,
 mode text not null check (mode in ('game1','game2')),
 rules_version text not null default '2026-10-06-prototype-1',
 player_count smallint not null check (player_count between 4 and 6),
 started_at timestamptz not null default now(), ended_at timestamptz,
 status text not null check (status in ('prototype_incomplete','in_progress','completed','abandoned')),
 is_test boolean not null default true,
 verification_status text not null default 'unverified' check (verification_status in ('unverified','verified')),
 winning_team text check (winning_team in ('security','hacker','insider')),
 prototype_duration_seconds integer check (prototype_duration_seconds between 0 and 86400),
 unique(created_by,client_request_id),
 check ((mode <> 'game1') or player_count = 5),
 check (not is_test or (status = 'prototype_incomplete' and verification_status = 'unverified' and winning_team is null and ended_at is null)),
 check (status <> 'completed' or (ended_at is not null and verification_status = 'verified'))
);
create table if not exists public.match_players (
 match_id uuid not null references public.matches(id) on delete cascade,
 player_id uuid not null references auth.users(id),
 seat smallint not null check (seat between 0 and 5),
 appearance_id text not null check (appearance_id ~ '^char_0[1-6]$'),
 public_role text check (public_role in ('chief','security','hacker')),
 personal_result text check (personal_result in ('win','loss','draw')),
 primary key(match_id,player_id), unique(match_id,seat)
);
create table if not exists public.match_rounds (
 match_id uuid not null references public.matches(id) on delete cascade,
 round_index integer not null check (round_index >= 0),
 event_asset_ids text[] not null,
 first_team text check (first_team in ('security','hacker')),
 public_summary jsonb not null default '{}'::jsonb,
 team_scores jsonb not null default '{}'::jsonb,
 cdm_changes jsonb not null default '{}'::jsonb,
 primary key(match_id,round_index)
);
-- Never exposed via PostgREST; no opponents' roles/hands/anonymous card mappings are stored.
create table if not exists private.prototype_self_roles (
 match_id uuid not null references public.matches(id) on delete cascade,
 player_id uuid not null references auth.users(id), self_role text not null,
 primary key(match_id,player_id)
);
alter table private.prototype_self_roles enable row level security;
revoke all on private.prototype_self_roles from public,anon,authenticated;
create index if not exists matches_history_idx on public.matches(started_at desc,id);
create index if not exists match_players_player_idx on public.match_players(player_id,match_id);

create or replace function private.create_profile() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.profiles(id) values(new.id) on conflict(id) do nothing;
 return new;
end $$;
revoke all on function private.create_profile() from public,anon,authenticated;
drop trigger if exists zide_profile_created on auth.users;
create trigger zide_profile_created after insert on auth.users for each row execute function private.create_profile();

create or replace function public.ensure_profile() returns public.profiles language plpgsql security definer set search_path='' as $$
declare p public.profiles; u uuid := auth.uid();
begin
 if u is null then raise exception 'Authentication required' using errcode='42501'; end if;
 insert into public.profiles(id) values(u) on conflict(id) do nothing;
 select * into p from public.profiles where id=u; return p;
end $$;
create or replace function private.touch_profile() returns trigger language plpgsql set search_path='' as $$
begin new.updated_at=now();return new;end $$;
drop trigger if exists zide_profile_updated on public.profiles;
create trigger zide_profile_updated before update on public.profiles for each row execute function private.touch_profile();
revoke all on function private.touch_profile() from public,anon,authenticated;

create or replace function private.is_participant(mid uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.match_players p where p.match_id=mid and p.player_id=auth.uid());
$$;
revoke all on function private.is_participant(uuid) from public,anon;
grant execute on function private.is_participant(uuid) to authenticated;

alter table public.profiles enable row level security;
alter table public.matches enable row level security;
alter table public.match_players enable row level security;
alter table public.match_rounds enable row level security;
revoke all on public.profiles,public.matches,public.match_players,public.match_rounds from public,anon,authenticated;
grant select on public.profiles,public.matches,public.match_players,public.match_rounds to authenticated;
grant update(nickname,nickname_confirmed) on public.profiles to authenticated;
drop policy if exists profile_self_read on public.profiles;
create policy profile_self_read on public.profiles for select to authenticated using(id=(select auth.uid()));
drop policy if exists profile_self_edit on public.profiles;
create policy profile_self_edit on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
drop policy if exists matches_member_read on public.matches;
create policy matches_member_read on public.matches for select to authenticated using(private.is_participant(id));
drop policy if exists players_member_read on public.match_players;
create policy players_member_read on public.match_players for select to authenticated using(private.is_participant(match_id));
drop policy if exists rounds_member_read on public.match_rounds;
create policy rounds_member_read on public.match_rounds for select to authenticated using(private.is_participant(match_id));

-- One transaction, JWT-derived owner, immutable test classification, no outcome parameters.
create or replace function public.save_prototype_record(
 p_request_id uuid, p_mode text, p_player_count integer, p_seat integer,
 p_appearance text, p_self_role text, p_duration_seconds integer,
 p_event_ids text[], p_demo_actions integer
) returns uuid language plpgsql security definer set search_path='' as $$
declare
 u uuid := auth.uid(); mid uuid; old_hash text; fingerprint text; eid text;
begin
 if u is null then raise exception 'Authentication required' using errcode='42501'; end if;
 if p_request_id is null or p_mode is null or p_player_count is null or p_seat is null or p_appearance is null or p_self_role is null or p_duration_seconds is null or p_demo_actions is null
 or p_mode not in ('game1','game2') or p_player_count not between 4 and 6 or (p_mode='game1' and p_player_count<>5)
 or p_seat not between 0 and 5 or p_appearance !~ '^char_0[1-6]$' or p_duration_seconds not between 0 and 86400 or p_demo_actions not between 0 and 1000
 or (p_mode='game1' and p_self_role not in ('chief','insider','engineer')) or (p_mode='game2' and p_self_role not in ('security','hacker'))
 then raise exception 'Invalid prototype setup' using errcode='22023'; end if;
 if p_event_ids is null or cardinality(p_event_ids) <> (case when p_mode='game1' then 1 else 4 end) then raise exception 'Invalid public event count' using errcode='22023'; end if;
 foreach eid in array p_event_ids loop
  if eid is null or eid !~ '^event_0(0[1-9]|[1-3][0-9]|4[0-5])$' then raise exception 'Invalid event asset' using errcode='22023'; end if;
 end loop;
 if (select count(distinct x) from unnest(p_event_ids) x) <> cardinality(p_event_ids) then raise exception 'Duplicate event assets' using errcode='22023'; end if;
 fingerprint=md5(jsonb_build_array(p_mode,p_player_count,p_seat,p_appearance,p_self_role,p_duration_seconds,p_event_ids,p_demo_actions)::text);
 insert into public.matches(created_by,client_request_id,request_fingerprint,mode,player_count,status,is_test,verification_status,prototype_duration_seconds)
 values(u,p_request_id,fingerprint,p_mode,p_player_count,'prototype_incomplete',true,'unverified',p_duration_seconds)
 on conflict(created_by,client_request_id) do nothing returning id into mid;
 if mid is null then
  select id,request_fingerprint into mid,old_hash from public.matches where created_by=u and client_request_id=p_request_id;
  if old_hash<>fingerprint then raise exception 'Idempotency key payload mismatch' using errcode='22023'; end if;
  return mid;
 end if;
 insert into public.match_players(match_id,player_id,seat,appearance_id,public_role)
 values(mid,u,p_seat,p_appearance,case when p_self_role in ('chief','security','hacker') then p_self_role else null end);
 insert into private.prototype_self_roles values(mid,u,p_self_role);
 insert into public.match_rounds(match_id,round_index,event_asset_ids,first_team,public_summary)
 values(mid,0,p_event_ids,case when p_mode='game2' then 'hacker' else null end,jsonb_build_object('kind','prototype_setup','demo_action_count',p_demo_actions,'notice','未執行攻防或勝負結算'));
 return mid;
end $$;

create or replace function public.my_history(p_mode text default null,p_page integer default 0)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); result jsonb; total bigint;
begin
 if u is null then raise exception 'Authentication required' using errcode='42501';end if;
 if p_page is null or p_page<0 or p_page>100000 or (p_mode is not null and p_mode not in ('game1','game2')) then raise exception 'Invalid page or mode' using errcode='22023'; end if;
 select count(*) into total from public.matches m join public.match_players p on p.match_id=m.id and p.player_id=u where p_mode is null or m.mode=p_mode;
 select coalesce(jsonb_agg(row_data order by started_at desc,id desc),'[]'::jsonb) into result from (
  select m.started_at,m.id,jsonb_build_object('id',m.id,'mode',m.mode,'started_at',m.started_at,'ended_at',m.ended_at,'status',m.status,'is_test',m.is_test,'verification_status',m.verification_status,'winning_team',m.winning_team,'duration_seconds',m.prototype_duration_seconds,'self_role',coalesce(s.self_role,p.public_role),'personal_result',p.personal_result,'rounds',(select coalesce(jsonb_agg(to_jsonb(r) order by r.round_index),'[]'::jsonb) from public.match_rounds r where r.match_id=m.id)) row_data
  from public.matches m join public.match_players p on p.match_id=m.id and p.player_id=u left join private.prototype_self_roles s on s.match_id=m.id and s.player_id=u
  where p_mode is null or m.mode=p_mode order by m.started_at desc,m.id desc limit 10 offset p_page*10
 ) q;
 return jsonb_build_object('items',result,'total',total,'page',p_page,'page_size',10);
end $$;

-- A future trusted game server may write verified results. The browser has no such grant.
create or replace function public.finalize_match(p_match_id uuid) returns void language plpgsql set search_path='' as $$
begin raise exception 'Authoritative game server not implemented' using errcode='0A000';end $$;
create or replace function public.my_verified_statistics() returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('completed',count(*),'wins',count(*) filter(where p.personal_result='win'))
 from public.matches m join public.match_players p on p.match_id=m.id and p.player_id=auth.uid()
 where m.status='completed' and not m.is_test and m.verification_status='verified';
$$;
revoke all on function public.ensure_profile(), public.save_prototype_record(uuid,text,integer,integer,text,text,integer,text[],integer), public.my_history(text,integer), public.my_verified_statistics(),public.finalize_match(uuid) from public,anon,authenticated;
grant execute on function public.ensure_profile(), public.save_prototype_record(uuid,text,integer,integer,text,text,integer,text[],integer), public.my_history(text,integer), public.my_verified_statistics() to authenticated;
commit;
