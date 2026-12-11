-- Discussion humaine des salons Panem : Global pour tous les mentors, District pour le même district.
create table if not exists public.hg_room_messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.hg_rooms(id) on delete cascade,
  simulation_id text not null check (char_length(simulation_id) between 1 and 128),
  sender_id uuid not null references auth.users(id) on delete cascade,
  sender_name text not null check (sender_name = btrim(sender_name) and char_length(sender_name) between 1 and 80),
  channel text not null check (channel in ('global', 'district')),
  district integer not null check (district between 1 and 12),
  body text not null check (body = btrim(body) and char_length(body) between 1 and 400),
  created_at timestamptz not null default now()
);

create index if not exists hg_room_messages_room_channel_time_idx
  on public.hg_room_messages(room_id, simulation_id, channel, district, created_at desc);

alter table public.hg_room_messages enable row level security;

revoke all on public.hg_room_messages from public, anon;
grant select on public.hg_room_messages to authenticated;
revoke insert on public.hg_room_messages from public, anon, authenticated;
grant insert (room_id, simulation_id, sender_id, sender_name, channel, district, body)
  on public.hg_room_messages to authenticated;

drop policy if exists hg_room_messages_mentor_read on public.hg_room_messages;
create policy hg_room_messages_mentor_read
  on public.hg_room_messages for select to authenticated
  using (
    exists (
      select 1
      from public.hg_room_members member
      join public.hg_rooms room on room.id = member.room_id
      where member.room_id = hg_room_messages.room_id
        and member.user_id = (select auth.uid())
        and member.role in ('joueur', 'organisateur')
        and member.mentor_district is not null
        and room.state->'simulation'->>'id' = hg_room_messages.simulation_id
        and (
          hg_room_messages.channel = 'global'
          or member.mentor_district = hg_room_messages.district
        )
    )
  );

drop policy if exists hg_room_messages_mentor_insert on public.hg_room_messages;
create policy hg_room_messages_mentor_insert
  on public.hg_room_messages for insert to authenticated
  with check (
    sender_id = (select auth.uid())
    and exists (
      select 1
      from public.hg_room_members member
      join public.hg_rooms room on room.id = member.room_id
      where member.room_id = hg_room_messages.room_id
        and member.user_id = (select auth.uid())
        and member.role in ('joueur', 'organisateur')
        and member.mentor_district = hg_room_messages.district
        and member.display_name = hg_room_messages.sender_name
        and room.state->'simulation'->>'id' = hg_room_messages.simulation_id
    )
  );

create or replace function public.send_hg_room_message(
  p_room_id uuid,
  p_simulation_id text,
  p_channel text,
  p_message text
)
returns jsonb
language plpgsql
security invoker
set search_path = public, pg_temp
as $function$
declare
  v_member public.hg_room_members%rowtype;
  v_message public.hg_room_messages%rowtype;
  v_room_state jsonb;
  v_body text;
begin
  if auth.uid() is null then
    raise exception 'Connexion requise pour participer au canal.';
  end if;
  if p_channel not in ('global', 'district') then
    raise exception 'Canal de discussion invalide.';
  end if;

  select state into v_room_state from public.hg_rooms where id = p_room_id;
  if not found or p_simulation_id is null or v_room_state->'simulation'->>'id' is distinct from p_simulation_id then
    raise exception 'Cette partie ne correspond plus à la salle active.';
  end if;

  select *
    into v_member
  from public.hg_room_members
  where room_id = p_room_id
    and user_id = auth.uid()
  limit 1;

  if not found or v_member.role not in ('joueur', 'organisateur') or v_member.mentor_district is null then
    raise exception 'Seuls les mentors ayant choisi leur district peuvent écrire dans ce salon.';
  end if;

  v_body := btrim(coalesce(p_message, ''));
  if char_length(v_body) < 1 or char_length(v_body) > 400 then
    raise exception 'Un message doit contenir entre 1 et 400 caractères.';
  end if;

  insert into public.hg_room_messages (
    room_id, simulation_id, sender_id, sender_name, channel, district, body
  )
  values (
    p_room_id, p_simulation_id, auth.uid(), v_member.display_name, p_channel, v_member.mentor_district, v_body
  )
  returning * into v_message;

  return jsonb_build_object(
    'id', v_message.id,
    'room_id', v_message.room_id,
    'simulation_id', v_message.simulation_id,
    'sender_id', v_message.sender_id,
    'sender_name', v_message.sender_name,
    'channel', v_message.channel,
    'district', v_message.district,
    'body', v_message.body,
    'created_at', v_message.created_at
  );
end;
$function$;

revoke all on function public.send_hg_room_message(uuid, text, text, text) from public, anon;
grant execute on function public.send_hg_room_message(uuid, text, text, text) to authenticated;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1
       from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'hg_room_messages'
     ) then
    alter publication supabase_realtime add table public.hg_room_messages;
  end if;
end
$$;
