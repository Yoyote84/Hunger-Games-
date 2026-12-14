-- File d'attente des commandes d'inventaire envoyées par les mentors de district.
-- Cette migration restaure dans Git la version déjà appliquée sur le projet Supabase.
create table if not exists public.hg_mentor_action_requests (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.hg_rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  district integer not null check (district between 1 and 12),
  action text not null check (action in ('use', 'equip', 'unequip')),
  payload jsonb not null default '{}'::jsonb check (jsonb_typeof(payload) = 'object'),
  status text not null default 'en_attente'
    check (status in ('en_attente', 'accepte', 'refuse')),
  result text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index if not exists hg_mentor_action_requests_room_time_idx
  on public.hg_mentor_action_requests(room_id, created_at desc);

create index if not exists hg_mentor_action_requests_room_status_idx
  on public.hg_mentor_action_requests(room_id, status, created_at);

alter table public.hg_mentor_action_requests enable row level security;

drop policy if exists hg_mentor_action_requests_member_read
  on public.hg_mentor_action_requests;

create policy hg_mentor_action_requests_member_read
  on public.hg_mentor_action_requests
  for select
  to authenticated
  using (private.can_read_hg_sponsor_request(room_id, district));

-- Les mentors peuvent lire leur file, mais toute écriture passe par les RPC.
revoke all on table public.hg_mentor_action_requests from public, anon, authenticated;
grant select on table public.hg_mentor_action_requests to authenticated;
grant all on table public.hg_mentor_action_requests to service_role;

create or replace function private.request_hg_mentor_action(
  p_room_id uuid,
  p_action text,
  p_payload jsonb
)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public, auth
as $function$
declare
  v_member public.hg_room_members%rowtype;
  v_state jsonb;
  v_target jsonb;
  v_roster_entry jsonb;
  v_stack jsonb;
  v_equipment jsonb;
  v_tribute_id text;
  v_item_id text;
  v_id uuid;
  v_target_district integer;
  v_category text;
begin
  if auth.uid() is null then
    raise exception 'Connexion invité requise.';
  end if;
  if p_action not in ('use', 'equip', 'unequip') then
    raise exception 'Commande mentor inconnue.';
  end if;
  if jsonb_typeof(p_payload) <> 'object' then
    raise exception 'Données de commande invalides.';
  end if;

  v_tribute_id := left(btrim(coalesce(p_payload ->> 'tribute_id', '')), 100);
  v_item_id := left(btrim(coalesce(p_payload ->> 'item_id', '')), 80);
  if v_tribute_id = '' or v_item_id = '' then
    raise exception 'Tribut et objet doivent être identifiés.';
  end if;

  select * into v_member
  from public.hg_room_members
  where room_id = p_room_id and user_id = auth.uid()
  for update;

  if not found or v_member.role not in ('joueur', 'organisateur') or v_member.mentor_district is null then
    raise exception 'Seuls les mentors ayant choisi leur tribut peuvent donner des ordres.';
  end if;
  if coalesce(v_member.tribute ->> 'district', '') !~ '^(?:[1-9]|1[0-2])$'
     or (v_member.tribute ->> 'district')::integer <> v_member.mentor_district then
    raise exception 'Le district du mentor ne correspond pas au district de son tribut.';
  end if;

  select state into v_state
  from public.hg_rooms
  where id = p_room_id
  for share;

  if not found or v_state #>> '{simulation,status}' <> 'running'
     or v_state #>> '{simulation,origin}' <> 'multijoueur' then
    raise exception 'Les commandes de mentor sont disponibles uniquement pendant les Jeux multijoueurs.';
  end if;

  select value into v_target
  from jsonb_array_elements(coalesce(v_state #> '{simulation,participantTributes}', '[]'::jsonb))
  where value ->> 'id' = v_tribute_id
  limit 1;

  if v_target is null then
    raise exception 'Ce tribut ne figure pas dans l’édition active.';
  end if;

  if coalesce(v_target ->> 'district', '') !~ '^(?:[1-9]|1[0-2])$'
     or (v_target ->> 'district')::integer <> v_member.mentor_district then
    raise exception 'Tu peux intervenir uniquement sur les tributs de ton propre district.';
  end if;

  select value into v_roster_entry
  from jsonb_array_elements(coalesce(v_state #> '{simulation,roster}', '[]'::jsonb))
  where value ->> 'tributeId' = v_tribute_id
  limit 1;

  if v_roster_entry is null or coalesce((v_roster_entry ->> 'alive')::boolean, false) is not true then
    raise exception 'Ce tribut est déjà éliminé.';
  end if;

  select item.value into v_stack
  from jsonb_array_elements(coalesce(v_roster_entry -> 'inventory', '[]'::jsonb)) item(value)
  where item.value ->> 'itemId' = v_item_id
    and coalesce((item.value ->> 'quantity')::integer, 0) > 0
  limit 1;

  if v_stack is null then
    raise exception 'Cet objet ou cette quantité ne figure pas dans l’inventaire du tribut.';
  end if;
  v_category := coalesce(v_stack ->> 'category', 'autre');
  v_equipment := coalesce(v_roster_entry -> 'equipment', '{}'::jsonb);

  if p_action = 'use' then
    if v_category not in ('eau', 'nourriture', 'medecine', 'protection')
       and v_item_id <> 'sleep_syrup' then
      raise exception 'Cet objet ne peut pas être consommé. Il doit être équipé ou conservé.';
    end if;
  elsif p_action = 'equip' then
    if v_item_id not in ('backpack', 'knife', 'golden_trident', 'glass_goblet', 'spile', 'wire_coil', 'matches', 'binoculars') then
      raise exception 'Cet objet ne possède aucun emplacement d’équipement reconnu.';
    end if;
  elsif p_action = 'unequip' then
    if not (
      coalesce(v_equipment ->> 'backpackItemId', '') = v_item_id
      or coalesce(v_equipment ->> 'weaponItemId', '') = v_item_id
      or coalesce(v_equipment ->> 'protectionItemId', '') = v_item_id
      or exists (
        select 1
        from jsonb_array_elements_text(coalesce(v_equipment -> 'toolItemIds', '[]'::jsonb)) equipped(item_id)
        where equipped.item_id = v_item_id
      )
    ) then
      raise exception 'Cet objet n’est pas actuellement équipé.';
    end if;
  end if;

  v_id := gen_random_uuid();
  insert into public.hg_mentor_action_requests(room_id, user_id, district, action, payload)
  values (
    p_room_id,
    auth.uid(),
    v_member.mentor_district,
    p_action,
    jsonb_build_object(
      'tribute_id', v_tribute_id,
      'item_id', v_item_id,
      'item_label', left(coalesce(v_stack ->> 'label', v_item_id), 120)
    )
  )
  returning id into v_id;

  return v_id;
end;
$function$;

create or replace function private.resolve_hg_mentor_action_request(
  p_request_id uuid,
  p_status text,
  p_result text
)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public, auth
as $function$
declare
  v_request public.hg_mentor_action_requests%rowtype;
begin
  if auth.uid() is null then
    raise exception 'Connexion invité requise.';
  end if;
  if p_status not in ('accepte', 'refuse') then
    raise exception 'Résultat de commande invalide.';
  end if;

  select q.* into v_request
  from public.hg_mentor_action_requests q
  join public.hg_rooms r on r.id = q.room_id
  where q.id = p_request_id
    and r.owner_id = auth.uid()
  for update of q;

  if not found then
    raise exception 'Seul l’organisateur peut confirmer une commande mentor.';
  end if;
  if v_request.status <> 'en_attente' then
    return;
  end if;

  update public.hg_mentor_action_requests
  set status = p_status,
      result = left(coalesce(p_result, ''), 300),
      resolved_at = now()
  where id = p_request_id;
end;
$function$;

create or replace function public.request_hg_mentor_action(
  p_room_id uuid,
  p_action text,
  p_payload jsonb
)
returns uuid
language sql
security invoker
set search_path = pg_catalog
as $wrapper$
  select private.request_hg_mentor_action(p_room_id, p_action, p_payload);
$wrapper$;

create or replace function public.resolve_hg_mentor_action_request(
  p_request_id uuid,
  p_status text,
  p_result text
)
returns void
language sql
security invoker
set search_path = pg_catalog
as $wrapper$
  select private.resolve_hg_mentor_action_request(p_request_id, p_status, p_result);
$wrapper$;

grant usage on schema private to authenticated;

revoke all on function private.request_hg_mentor_action(uuid, text, jsonb)
  from public, anon, authenticated;
revoke all on function private.resolve_hg_mentor_action_request(uuid, text, text)
  from public, anon, authenticated;
grant execute on function private.request_hg_mentor_action(uuid, text, jsonb)
  to authenticated;
grant execute on function private.resolve_hg_mentor_action_request(uuid, text, text)
  to authenticated;

revoke all on function public.request_hg_mentor_action(uuid, text, jsonb)
  from public, anon;
revoke all on function public.resolve_hg_mentor_action_request(uuid, text, text)
  from public, anon;
grant execute on function public.request_hg_mentor_action(uuid, text, jsonb)
  to authenticated, service_role;
grant execute on function public.resolve_hg_mentor_action_request(uuid, text, text)
  to authenticated, service_role;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1
       from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'hg_mentor_action_requests'
     ) then
    alter publication supabase_realtime add table public.hg_mentor_action_requests;
  end if;
end
$$;
