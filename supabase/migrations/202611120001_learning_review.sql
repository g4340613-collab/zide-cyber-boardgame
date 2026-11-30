-- Add educational round snapshots without granting the browser verified-result authority.
begin;
create or replace function public.save_learning_record(
 p_request_id uuid, p_mode text, p_player_count integer, p_seat integer,
 p_appearance text, p_self_role text, p_duration_seconds integer,
 p_event_ids text[], p_demo_actions integer, p_rounds jsonb
) returns uuid language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); mid uuid; m public.matches; r jsonb; c jsonb; k text; eid text;
 n integer:=0; summary jsonb; old_summary jsonb; old_events text[];
begin
 if u is null then raise exception 'Authentication required' using errcode='42501'; end if;
 if p_rounds is null or jsonb_typeof(p_rounds)<>'array' or jsonb_array_length(p_rounds)>200 or octet_length(p_rounds::text)>300000
 then raise exception 'Invalid learning rounds' using errcode='22023'; end if;
 if p_duration_seconds is null or p_duration_seconds not between 0 and 86400 or p_seat is null or p_player_count is null or p_seat>=p_player_count
 then raise exception 'Invalid session' using errcode='22023'; end if;
 -- Serialize overlapping auto-save/retry requests for the same account and match.
 perform pg_advisory_xact_lock(hashtextextended(u::text || p_request_id::text,0));
 select * into m from public.matches where created_by=u and client_request_id=p_request_id for update;
 if not found then
  mid=public.save_prototype_record(p_request_id,p_mode,p_player_count,p_seat,p_appearance,p_self_role,p_duration_seconds,p_event_ids,p_demo_actions);
 else
  mid=m.id;
  if not m.is_test or m.verification_status<>'unverified' or m.mode is distinct from p_mode or m.player_count is distinct from p_player_count
   or not exists(select 1 from public.match_players p join private.prototype_self_roles s on s.match_id=p.match_id and s.player_id=p.player_id where p.match_id=mid and p.player_id=u and p.seat=p_seat and p.appearance_id=p_appearance and s.self_role=p_self_role)
   or (select event_asset_ids from public.match_rounds where match_id=mid and round_index=0) is distinct from p_event_ids
  then raise exception 'Session identity mismatch' using errcode='22023'; end if;
 end if;
 for r in select value from jsonb_array_elements(p_rounds) loop
  n=n+1;
  if jsonb_typeof(r)<>'object' or (r->>'round') is distinct from n::text or r->>'event' is null
   or (r->>'event') !~ '^event_0(0[1-9]|[1-3][0-9]|4[0-5])$'
   or r->>'reason' is null or r->>'reason' not in ('defended','infected','first_shortage','response_complete','response_shortage')
   or (p_mode='game1' and r->>'reason' not in ('defended','infected'))
   or (p_mode='game2' and r->>'reason' in ('defended','infected'))
  then raise exception 'Invalid round' using errcode='22023'; end if;
  summary=jsonb_build_object('kind','learning_review','notice','本機模擬回顧，未經伺服器驗證','reason',r->>'reason');
  if p_mode='game2' then
   if r->>'first_team' is null or r->>'first_team' not in ('security','hacker') then raise exception 'Invalid first team' using errcode='22023'; end if;
   summary=summary || jsonb_build_object('first_team',r->>'first_team');
  end if;
  foreach k in array (case when p_mode='game1' then array['defense'] else array['first','response'] end) loop
   c=r->k;
   if c is null or jsonb_typeof(c)<>'object' then raise exception 'Invalid coverage' using errcode='22023'; end if;
   -- An empty response means the first team failed and there was no response phase.
   if c='{}'::jsonb and k='response' and r->>'reason'='first_shortage' then continue; end if;
   if jsonb_typeof(c->'required') is distinct from 'array' or jsonb_typeof(c->'missing') is distinct from 'array' or jsonb_typeof(c->'substituted') is distinct from 'array'
   then raise exception 'Invalid card requirements' using errcode='22023'; end if;
   if jsonb_array_length(c->'required')>24 or jsonb_array_length(c->'missing')>24 or jsonb_array_length(c->'substituted')>24
   then raise exception 'Too many requirements' using errcode='22023'; end if;
   for eid in select value from jsonb_array_elements_text((c->'required') || (c->'missing') || (c->'substituted')) loop
    if eid is null or eid !~ '^(defense|attack)_0(0[1-9]|1[0-2])$' then raise exception 'Invalid technical card' using errcode='22023'; end if;
   end loop;
   summary=summary || jsonb_build_object(k,jsonb_build_object('required',c->'required','missing',c->'missing','substituted',c->'substituted'));
  end loop;
  -- Only allowlisted, bounded fields survive. No hands, identities, client HTML, scores or winners.
  select public_summary,event_asset_ids into old_summary,old_events from public.match_rounds where match_id=mid and round_index=n;
  if found then
   if old_summary is distinct from summary or old_events is distinct from array[r->>'event'] then raise exception 'Settled round cannot change' using errcode='22023'; end if;
  else
   insert into public.match_rounds(match_id,round_index,event_asset_ids,first_team,public_summary)
   values(mid,n,array[r->>'event'],case when p_mode='game2' then r->>'first_team' else null end,summary);
  end if;
 end loop;
 update public.matches set prototype_duration_seconds=greatest(prototype_duration_seconds,p_duration_seconds) where id=mid;
 return mid;
end $$;
revoke all on function public.save_learning_record(uuid,text,integer,integer,text,text,integer,text[],integer,jsonb) from public,anon,authenticated;
grant execute on function public.save_learning_record(uuid,text,integer,integer,text,text,integer,text[],integer,jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
