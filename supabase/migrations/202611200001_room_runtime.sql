begin;
create schema if not exists zide_runtime;
revoke all on schema zide_runtime from public, anon, authenticated;
create table if not exists zide_runtime.rooms (
  id uuid primary key,
  code text not null unique,
  owner_id uuid not null,
  touched_at timestamptz not null,
  state jsonb not null
);
create index if not exists zide_rooms_expiry on zide_runtime.rooms(touched_at);
create table if not exists zide_runtime.send_limits (
  player_id uuid primary key,
  recent jsonb not null,
  touched_at timestamptz not null default now()
);
revoke all on all tables in schema zide_runtime from public, anon, authenticated;
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'zide_room_server') then
    create role zide_room_server login noinherit;
  end if;
end $$;
grant usage on schema zide_runtime to zide_room_server;
grant select, insert, update, delete on zide_runtime.rooms, zide_runtime.send_limits to zide_room_server;
create extension if not exists pg_cron;
select cron.schedule('zide-expire-room-state', '*/2 * * * *', $cleanup$
  delete from zide_runtime.rooms where touched_at < now() - interval '2 minutes';
  delete from zide_runtime.send_limits where touched_at < now() - interval '1 minute';
$cleanup$);
commit;
