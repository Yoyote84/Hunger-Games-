-- Étape 6/6 — finalisation sécurité, archive et conservation des fiches complètes.
create schema if not exists private;

create index if not exists hg_rooms_owner_id_idx on public.hg_rooms(owner_id);
create index if not exists hg_room_members_user_id_idx on public.hg_room_members(user_id);
create index if not exists hg_sponsor_requests_user_id_idx on public.hg_sponsor_requests(user_id);

create table if not exists public.hg_room_history (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.hg_rooms(id),
  simulation_id text not null,
  room_version bigint not null,
  room_name text not null,
  winner_tribute_id text,
  winner_name text,
  day_count integer not null default 1 check (day_count >= 1),
  event_count integer not null default 0 check (event_count >= 0),
  tribute_count integer not null default 0 check (tribute_count >= 0),
  snapshot jsonb not null,
  completed_at timestamptz not null default now(),
  unique (room_id, simulation_id)
);
create index if not exists hg_room_history_room_completed_idx on public.hg_room_history(room_id, completed_at desc);
alter table public.hg_room_history enable row level security;
drop policy if exists hg_room_history_member_read on public.hg_room_history;
create policy hg_room_history_member_read on public.hg_room_history
  for select to authenticated using (private.is_hg_room_member(room_id));
revoke all on table public.hg_room_history from public, anon, authenticated;
grant usage on schema private to authenticated;
grant select on public.hg_room_history to authenticated;

revoke all on table public.hg_rooms, public.hg_room_members, public.hg_sponsor_requests from public, anon, authenticated;
grant select on public.hg_rooms, public.hg_room_members, public.hg_sponsor_requests to authenticated;

alter function private.is_hg_room_member(uuid) set search_path = pg_catalog, public, auth;
revoke all on function private.is_hg_room_member(uuid) from public, anon;
grant execute on function private.is_hg_room_member(uuid) to authenticated;

do $legacy_helper$
begin
  if to_regprocedure('public.is_hg_room_member(uuid)') is not null then
    execute 'revoke all on function public.is_hg_room_member(uuid) from public, anon, authenticated';
  end if;
end;
$legacy_helper$;

alter function public.create_hg_room(text, jsonb, text) set search_path = pg_catalog, public, auth;
alter function public.join_hg_room(text, text, text) set search_path = pg_catalog, public, auth;
alter function public.update_hg_room_state(uuid, jsonb) set search_path = pg_catalog, public, auth;
alter function public.set_hg_mentor_district(uuid, integer) set search_path = pg_catalog, public, auth;
alter function public.submit_hg_tribute(uuid, jsonb) set search_path = pg_catalog, public, auth;
alter function public.request_hg_sponsor_action(uuid, text, jsonb) set search_path = pg_catalog, public, auth;
alter function public.leave_hg_room(uuid) set search_path = pg_catalog, public, auth;
alter function public.resolve_hg_sponsor_request(uuid, text, text) set search_path = pg_catalog, public, auth;

revoke all on function public.create_hg_room(text, jsonb, text) from public, anon;
revoke all on function public.join_hg_room(text, text, text) from public, anon;
revoke all on function public.update_hg_room_state(uuid, jsonb) from public, anon;
revoke all on function public.set_hg_mentor_district(uuid, integer) from public, anon;
revoke all on function public.submit_hg_tribute(uuid, jsonb) from public, anon;
revoke all on function public.request_hg_sponsor_action(uuid, text, jsonb) from public, anon;
revoke all on function public.leave_hg_room(uuid) from public, anon;
revoke all on function public.resolve_hg_sponsor_request(uuid, text, text) from public, anon;
grant execute on function public.create_hg_room(text, jsonb, text) to authenticated;
grant execute on function public.join_hg_room(text, text, text) to authenticated;
grant execute on function public.update_hg_room_state(uuid, jsonb) to authenticated;
grant execute on function public.set_hg_mentor_district(uuid, integer) to authenticated;
grant execute on function public.submit_hg_tribute(uuid, jsonb) to authenticated;
grant execute on function public.request_hg_sponsor_action(uuid, text, jsonb) to authenticated;
grant execute on function public.leave_hg_room(uuid) to authenticated;
grant execute on function public.resolve_hg_sponsor_request(uuid, text, text) to authenticated;

create or replace function private.archive_hg_room_completion()
returns trigger language plpgsql security definer set search_path = pg_catalog, public, auth
as $archive$
declare
  v_simulation jsonb;
  v_simulation_id text;
  v_winner_id text;
  v_winner_name text;
  v_day_count integer;
  v_event_count integer;
  v_tribute_count integer;
begin
  v_simulation := new.state -> 'simulation';
  if coalesce(v_simulation ->> 'status', '') <> 'finished' then return new; end if;
  v_simulation_id := nullif(v_simulation ->> 'id', '');
  if v_simulation_id is null then return new; end if;
  if coalesce(old.state -> 'simulation' ->> 'status', '') = 'finished'
     and old.state -> 'simulation' ->> 'id' = v_simulation_id then return new; end if;
  v_winner_id := nullif(v_simulation ->> 'winnerTributeId', '');
  select nullif(btrim(t.value ->> 'name'), '') into v_winner_name
    from jsonb_array_elements(coalesce(new.state -> 'tributes', '[]'::jsonb)) as t(value)
   where t.value ->> 'id' = v_winner_id limit 1;
  v_day_count := case
    when coalesce(v_simulation ->> 'day', '') ~ '^[0-9]{1,6}$' then greatest(1, (v_simulation ->> 'day')::integer)
    else 1 end;
  v_event_count := case
    when jsonb_typeof(v_simulation -> 'events') = 'array' then jsonb_array_length(v_simulation -> 'events')
    else 0 end;
  select count(*)::integer into v_tribute_count
    from jsonb_array_elements(coalesce(new.state -> 'tributes', '[]'::jsonb)) as t(value)
   where t.value ->> 'selectedForGame' = 'true' and length(btrim(coalesce(t.value ->> 'name', ''))) > 0;
  insert into public.hg_room_history (
    room_id, simulation_id, room_version, room_name, winner_tribute_id,
    winner_name, day_count, event_count, tribute_count, snapshot
  )
  values (new.id, v_simulation_id, new.version, new.name, v_winner_id,
    v_winner_name, v_day_count, v_event_count, v_tribute_count, new.state)
  on conflict (room_id, simulation_id) do nothing;
  return new;
end;
$archive$;
revoke all on function private.archive_hg_room_completion() from public, anon, authenticated;
drop trigger if exists hg_archive_finished_simulation on public.hg_rooms;
create trigger hg_archive_finished_simulation after update of state on public.hg_rooms
  for each row execute function private.archive_hg_room_completion();

create or replace function public.submit_hg_tribute(p_room_id uuid, p_tribute jsonb)
returns void language plpgsql security definer set search_path = pg_catalog, public, auth
as $tribute$
declare
  v_member public.hg_room_members%rowtype;
  v_state jsonb;
  v_name text;
  v_id text;
  v_pronouns text;
  v_portrait text;
  v_description text;
  v_age integer;
  v_district integer;
  v_stats jsonb;
  v_traits jsonb;
  v_relations jsonb;
  v_tribute jsonb;
begin
  if auth.uid() is null then raise exception 'Connexion invité requise.'; end if;
  if jsonb_typeof(p_tribute) <> 'object' or octet_length(p_tribute::text) > 2097152 then
    raise exception 'Fiche de tribut invalide ou trop volumineuse.';
  end if;
  select * into v_member from public.hg_room_members where room_id = p_room_id and user_id = auth.uid() for update;
  if not found or v_member.role <> 'joueur' then raise exception 'Seuls les joueurs peuvent inscrire un tribut.'; end if;
  select state into v_state from public.hg_rooms where id = p_room_id for update;
  if not found then raise exception 'Partie introuvable.'; end if;
  if v_state -> 'simulation' is not null and v_state -> 'simulation' <> 'null'::jsonb then
    raise exception 'Les inscriptions sont fermées : les Jeux ont commencé.';
  end if;
  v_id := left(btrim(coalesce(p_tribute ->> 'id', '')), 100);
  v_name := left(btrim(coalesce(p_tribute ->> 'name', '')), 48);
  v_pronouns := left(btrim(coalesce(p_tribute ->> 'pronouns', 'il/elle')), 32);
  v_portrait := coalesce(p_tribute ->> 'portrait', '');
  v_description := coalesce(p_tribute ->> 'description', '');
  if length(v_id) < 1 then raise exception 'Identifiant du personnage manquant.'; end if;
  if length(v_name) < 2 then raise exception 'Le nom du tribut doit contenir au moins deux caractères.'; end if;
  if coalesce(p_tribute ->> 'age', '') !~ '^[0-9]{1,2}$' then raise exception 'Âge du tribut invalide.'; end if;
  v_age := (p_tribute ->> 'age')::integer;
  if v_age < 10 or v_age > 99 then raise exception 'Âge du tribut invalide.'; end if;
  if coalesce(p_tribute ->> 'district', '') !~ '^[0-9]{1,2}$' then raise exception 'District du tribut invalide.'; end if;
  v_district := (p_tribute ->> 'district')::integer;
  if v_district < 1 or v_district > 12 then raise exception 'District du tribut invalide.'; end if;
  if length(v_portrait) > 1572864 then raise exception 'Le portrait dépasse la taille maximale autorisée.'; end if;
  if length(v_description) > 1200 then raise exception 'La description dépasse 1 200 caractères.'; end if;
  if jsonb_typeof(p_tribute -> 'stats') <> 'object' then raise exception 'Les statistiques du tribut sont invalides.'; end if;
  if coalesce(p_tribute -> 'stats' ->> 'force', '') !~ '^(0|[1-9]|10)$'
     or coalesce(p_tribute -> 'stats' ->> 'agilite', '') !~ '^(0|[1-9]|10)$'
     or coalesce(p_tribute -> 'stats' ->> 'intelligence', '') !~ '^(0|[1-9]|10)$'
     or coalesce(p_tribute -> 'stats' ->> 'survie', '') !~ '^(0|[1-9]|10)$'
     or coalesce(p_tribute -> 'stats' ->> 'charisme', '') !~ '^(0|[1-9]|10)$'
     or coalesce(p_tribute -> 'stats' ->> 'discretion', '') !~ '^(0|[1-9]|10)$' then
    raise exception 'Chaque statistique doit être comprise entre 0 et 10.';
  end if;
  v_stats := jsonb_build_object(
    'force', (p_tribute -> 'stats' ->> 'force')::integer,
    'agilite', (p_tribute -> 'stats' ->> 'agilite')::integer,
    'intelligence', (p_tribute -> 'stats' ->> 'intelligence')::integer,
    'survie', (p_tribute -> 'stats' ->> 'survie')::integer,
    'charisme', (p_tribute -> 'stats' ->> 'charisme')::integer,
    'discretion', (p_tribute -> 'stats' ->> 'discretion')::integer
  );
  v_traits := coalesce(p_tribute -> 'traits', '[]'::jsonb);
  if jsonb_typeof(v_traits) <> 'array' or jsonb_array_length(v_traits) > 3 then
    raise exception 'Un tribut peut posséder au maximum trois traits.';
  end if;
  if exists (select 1 from jsonb_array_elements(v_traits) as trait(value)
    where jsonb_typeof(trait.value) <> 'string' or length(trait.value #>> '{}') > 40) then
    raise exception 'Un trait doit être un texte de 40 caractères maximum.';
  end if;
  v_relations := coalesce(p_tribute -> 'relations', '[]'::jsonb);
  if jsonb_typeof(v_relations) <> 'array' or jsonb_array_length(v_relations) > 48 then
    raise exception 'La liste des relations est invalide.';
  end if;
  if exists (select 1 from jsonb_array_elements(v_relations) as relation(value)
    where jsonb_typeof(relation.value) <> 'object'
      or length(btrim(coalesce(relation.value ->> 'targetId', ''))) < 1
      or length(coalesce(relation.value ->> 'targetId', '')) > 100
      or coalesce(relation.value ->> 'type', '') not in ('alliance', 'amitie', 'rivalite', 'famille')) then
    raise exception 'Une relation du tribut est invalide.';
  end if;
  v_tribute := jsonb_build_object(
    'id', v_id, 'selectedForGame', true, 'name', v_name, 'age', v_age, 'district', v_district,
    'pronouns', v_pronouns, 'portrait', v_portrait, 'description', v_description,
    'stats', v_stats, 'traits', v_traits, 'relations', v_relations
  );
  update public.hg_room_members set tribute = v_tribute where id = v_member.id;
end;
$tribute$;
revoke all on function public.submit_hg_tribute(uuid, jsonb) from public, anon;
grant execute on function public.submit_hg_tribute(uuid, jsonb) to authenticated;

do $publication$
begin
  alter publication supabase_realtime add table public.hg_room_history;
exception when duplicate_object then null;
when undefined_object then null;
end;
$publication$;
