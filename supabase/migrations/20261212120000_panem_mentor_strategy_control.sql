-- Doctrine stratégique des mentors : aucune commande individuelle n'est transmise aux tributs.
create table if not exists public.hg_mentor_strategy_requests (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.hg_rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  district integer not null check (district between 1 and 12),
  strategy text not null check (strategy in ('equilibree', 'prudente', 'discrete', 'diplomate', 'opportuniste', 'offensive')),
  status text not null default 'en_attente' check (status in ('en_attente', 'accepte', 'refuse')),
  result text not null default '',
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

alter table public.hg_mentor_strategy_requests enable row level security;

drop policy if exists hg_mentor_strategy_requests_member_read on public.hg_mentor_strategy_requests;
create policy hg_mentor_strategy_requests_member_read
  on public.hg_mentor_strategy_requests for select to authenticated
  using (private.can_read_hg_sponsor_request(room_id, district));

grant select on public.hg_mentor_strategy_requests to authenticated;

create or replace function private.request_hg_mentor_strategy(p_room_id uuid, p_strategy text)
returns uuid
language plpgsql security definer
set search_path = pg_catalog, public, auth
as $function$
declare
  v_member public.hg_room_members%rowtype;
  v_state jsonb;
  v_request_id uuid;
begin
  if auth.uid() is null then raise exception 'Connexion requise.'; end if;
  if p_strategy not in ('equilibree', 'prudente', 'discrete', 'diplomate', 'opportuniste', 'offensive') then
    raise exception 'Doctrine stratégique inconnue.';
  end if;

  select * into v_member
  from public.hg_room_members
  where room_id = p_room_id and user_id = auth.uid()
  for update;

  if not found or v_member.role not in ('joueur', 'organisateur') or v_member.mentor_district is null then
    raise exception 'Seul un mentor inscrit dans un district peut modifier sa doctrine.';
  end if;
  if v_member.tribute is null or coalesce(v_member.tribute ->> 'district', '') !~ '^(?:[1-9]|1[0-2])$'
    or (v_member.tribute ->> 'district')::integer <> v_member.mentor_district then
    raise exception 'Le district du mentor ne correspond pas au tribut inscrit.';
  end if;

  select state into v_state
  from public.hg_rooms
  where id = p_room_id;
  if not found or v_state #>> '{simulation,status}' <> 'running' then
    raise exception 'La doctrine stratégique ne peut être modifiée que pendant les Jeux.';
  end if;

  if not exists (
    select 1
    from jsonb_array_elements(coalesce(v_state #> '{simulation,participantTributes}', '[]'::jsonb)) as t(value)
    join jsonb_array_elements(coalesce(v_state #> '{simulation,roster}', '[]'::jsonb)) as r(value)
      on r.value ->> 'tributeId' = t.value ->> 'id'
    where coalesce(t.value ->> 'district', '') ~ '^(?:[1-9]|1[0-2])$'
      and (t.value ->> 'district')::integer = v_member.mentor_district
      and coalesce((r.value ->> 'alive')::boolean, false)
  ) then
    raise exception 'Aucun tribut vivant de ton district ne peut bénéficier de cette doctrine.';
  end if;

  insert into public.hg_mentor_strategy_requests(room_id, user_id, district, strategy)
  values (p_room_id, auth.uid(), v_member.mentor_district, p_strategy)
  returning id into v_request_id;

  return v_request_id;
end;
$function$;

create or replace function private.resolve_hg_mentor_strategy_request(
  p_request_id uuid,
  p_status text,
  p_result text
)
returns void
language plpgsql security definer
set search_path = pg_catalog, public, auth
as $function$
declare
  v_request public.hg_mentor_strategy_requests%rowtype;
begin
  if auth.uid() is null then raise exception 'Connexion requise.'; end if;
  if p_status not in ('accepte', 'refuse') then raise exception 'Résultat invalide.'; end if;

  select q.* into v_request
  from public.hg_mentor_strategy_requests q
  join public.hg_rooms r on r.id = q.room_id
  where q.id = p_request_id and r.owner_id = auth.uid()
  for update of q;

  if not found then raise exception 'Demande introuvable ou non autorisée.'; end if;
  if v_request.status <> 'en_attente' then return; end if;

  update public.hg_mentor_strategy_requests
  set status = p_status,
      result = left(coalesce(p_result, ''), 300),
      resolved_at = now()
  where id = p_request_id;
end;
$function$;

revoke all on function private.request_hg_mentor_strategy(uuid, text) from public, anon, authenticated;
revoke all on function private.resolve_hg_mentor_strategy_request(uuid, text, text) from public, anon, authenticated;
grant usage on schema private to authenticated;
grant execute on function private.request_hg_mentor_strategy(uuid, text) to authenticated;
grant execute on function private.resolve_hg_mentor_strategy_request(uuid, text, text) to authenticated;

create or replace function public.request_hg_mentor_strategy(p_room_id uuid, p_strategy text)
returns uuid
language sql security invoker
set search_path = pg_catalog
as $wrapper$
  select private.request_hg_mentor_strategy(p_room_id, p_strategy);
$wrapper$;

create or replace function public.resolve_hg_mentor_strategy_request(p_request_id uuid, p_status text, p_result text)
returns void
language sql security invoker
set search_path = pg_catalog
as $wrapper$
  select private.resolve_hg_mentor_strategy_request(p_request_id, p_status, p_result);
$wrapper$;

revoke all on function public.request_hg_mentor_strategy(uuid, text) from public, anon;
revoke all on function public.resolve_hg_mentor_strategy_request(uuid, text, text) from public, anon;
grant execute on function public.request_hg_mentor_strategy(uuid, text) to authenticated;
grant execute on function public.resolve_hg_mentor_strategy_request(uuid, text, text) to authenticated;

do $$
begin
  alter publication supabase_realtime add table public.hg_mentor_strategy_requests;
exception when duplicate_object then null; when undefined_object then null;
end
$$;
