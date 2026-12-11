-- Hunger Games Multiplayer — étape 5
create table if not exists public.hg_rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  owner_id uuid not null references auth.users(id) on delete cascade,
  state jsonb not null,
  version bigint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.hg_room_members (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.hg_rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null,
  role text not null check (role in ('organisateur','joueur','spectateur')),
  mentor_district integer check (mentor_district between 1 and 12),
  tribute jsonb,
  joined_at timestamptz not null default now(),
  unique(room_id,user_id)
);
create table if not exists public.hg_sponsor_requests (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.hg_rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  district integer not null check (district between 1 and 12),
  action text not null check (action in ('cadeau','transfert')),
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'en_attente' check (status in ('en_attente','accepte','refuse')),
  result text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index if not exists hg_room_members_room_idx on public.hg_room_members(room_id);
create index if not exists hg_sponsor_requests_room_status_idx on public.hg_sponsor_requests(room_id,status,created_at);

alter table public.hg_rooms enable row level security;
alter table public.hg_room_members enable row level security;
alter table public.hg_sponsor_requests enable row level security;

create or replace function public.is_hg_room_member(p_room_id uuid)
returns boolean language sql stable security definer set search_path=public as $function$
  select exists(select 1 from public.hg_room_members m where m.room_id=p_room_id and m.user_id=auth.uid());
$function$;
revoke all on function public.is_hg_room_member(uuid) from public;
grant execute on function public.is_hg_room_member(uuid) to authenticated;

drop policy if exists hg_rooms_member_read on public.hg_rooms;
create policy hg_rooms_member_read on public.hg_rooms for select to authenticated
using (public.is_hg_room_member(id));
drop policy if exists hg_members_room_read on public.hg_room_members;
create policy hg_members_room_read on public.hg_room_members for select to authenticated
using (public.is_hg_room_member(room_id));
drop policy if exists hg_sponsor_requests_member_read on public.hg_sponsor_requests;
create policy hg_sponsor_requests_member_read on public.hg_sponsor_requests for select to authenticated
using (public.is_hg_room_member(room_id));

create or replace function public.create_hg_room(p_name text,p_state jsonb,p_display_name text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_id uuid; v_code text; v_name text;
begin
  if auth.uid() is null then raise exception 'Connexion invité requise.'; end if;
  v_name := left(trim(coalesce(p_name,'')),60);
  if v_name='' then raise exception 'Donne un nom à la partie.'; end if;
  if jsonb_typeof(p_state) <> 'object' then raise exception 'État de partie invalide.'; end if;
  loop
    v_code := upper(substr(md5(random()::text || clock_timestamp()::text),1,6));
    exit when not exists(select 1 from public.hg_rooms where code=v_code);
  end loop;
  insert into public.hg_rooms(code,name,owner_id,state) values(v_code,v_name,auth.uid(),p_state) returning id into v_id;
  insert into public.hg_room_members(room_id,user_id,display_name,role)
  values(v_id,auth.uid(),left(coalesce(nullif(trim(p_display_name),''),'Organisateur'),32),'organisateur');
  return jsonb_build_object('room_id',v_id,'code',v_code,'role','organisateur','mentor_district',null,'user_id',auth.uid());
end; $$;

create or replace function public.join_hg_room(p_code text,p_display_name text,p_role text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_room public.hg_rooms%rowtype; v_role text; v_actual_role text; v_mentor_district integer;
begin
  if auth.uid() is null then raise exception 'Connexion invité requise.'; end if;
  v_role := case when p_role='spectateur' then 'spectateur' else 'joueur' end;
  select * into v_room from public.hg_rooms where code=upper(trim(p_code));
  if not found then raise exception 'Code de partie introuvable.'; end if;
  insert into public.hg_room_members(room_id,user_id,display_name,role)
  values(v_room.id,auth.uid(),left(coalesce(nullif(trim(p_display_name),''),'Invité'),32),v_role)
  on conflict(room_id,user_id) do update set display_name=excluded.display_name,role=case when hg_room_members.role='organisateur' then 'organisateur' else excluded.role end
  returning role,mentor_district into v_actual_role,v_mentor_district;
  return jsonb_build_object('room_id',v_room.id,'code',v_room.code,'role',v_actual_role,'mentor_district',v_mentor_district,'user_id',auth.uid());
end; $$;

create or replace function public.update_hg_room_state(p_room_id uuid,p_state jsonb)
returns bigint language plpgsql security definer set search_path=public as $$
declare v_version bigint;
begin
  update public.hg_rooms set state=p_state,version=version+1,updated_at=now()
  where id=p_room_id and owner_id=auth.uid()
  returning version into v_version;
  if v_version is null then raise exception 'Seul l’organisateur peut publier l’état de la partie.'; end if;
  return v_version;
end; $$;

create or replace function public.set_hg_mentor_district(p_room_id uuid,p_district integer)
returns integer language plpgsql security definer set search_path=public as $$
declare v_member public.hg_room_members%rowtype; v_state jsonb; v_found boolean;
begin
  if p_district<1 or p_district>12 then raise exception 'District invalide.'; end if;
  select * into v_member from public.hg_room_members where room_id=p_room_id and user_id=auth.uid() for update;
  if not found or v_member.role not in ('joueur','organisateur') then raise exception 'Seuls les joueurs et l’organisateur peuvent devenir mentors.'; end if;
  if v_member.mentor_district is not null then
    if v_member.mentor_district=p_district then return p_district; end if;
    raise exception 'Ton district de mentor est déjà verrouillé pour cette partie.';
  end if;
  select state into v_state from public.hg_rooms where id=p_room_id;
  if v_state->'simulation' is null or v_state->'simulation'='null'::jsonb then raise exception 'La simulation doit être lancée avant le choix du district.'; end if;
  select exists(
    select 1 from jsonb_array_elements(v_state->'simulation'->'roster') r
    join jsonb_array_elements(v_state->'tributes') t on t->>'id'=r->>'tributeId'
    where (t->>'district')::integer=p_district
  ) into v_found;
  if not v_found then raise exception 'Ce district ne possède aucun tribut dans cette partie.'; end if;
  update public.hg_room_members set mentor_district=p_district where id=v_member.id;
  return p_district;
end; $$;

create or replace function public.submit_hg_tribute(p_room_id uuid,p_tribute jsonb)
returns void language plpgsql security definer set search_path=public as $$
declare v_member public.hg_room_members%rowtype; v_started boolean;
begin
  select * into v_member from public.hg_room_members where room_id=p_room_id and user_id=auth.uid() for update;
  if not found or v_member.role<>'joueur' then raise exception 'Seuls les joueurs peuvent inscrire un tribut.'; end if;
  select coalesce(state->'simulation' is not null and state->'simulation'<>'null'::jsonb,false) into v_started from public.hg_rooms where id=p_room_id;
  if v_started then raise exception 'Les inscriptions sont fermées : les Jeux ont commencé.'; end if;
  if length(trim(coalesce(p_tribute->>'name','')))<2 then raise exception 'Le nom du tribut doit contenir au moins deux caractères.'; end if;
  if coalesce((p_tribute->>'district')::integer,0) not between 1 and 12 then raise exception 'District du tribut invalide.'; end if;
  update public.hg_room_members set tribute=p_tribute where id=v_member.id;
end; $$;

create or replace function public.request_hg_sponsor_action(p_room_id uuid,p_action text,p_payload jsonb)
returns uuid language plpgsql security definer set search_path=public as $$
declare v_member public.hg_room_members%rowtype; v_state jsonb; v_alive integer; v_target_district integer; v_id uuid;
begin
  select * into v_member from public.hg_room_members where room_id=p_room_id and user_id=auth.uid();
  if not found or v_member.role not in ('joueur','organisateur') or v_member.mentor_district is null then raise exception 'Choisis ton district de mentor avant cette action.'; end if;
  select state into v_state from public.hg_rooms where id=p_room_id;
  if v_state->'simulation'->>'status'<>'running' then raise exception 'Les sponsors sont fermés.'; end if;
  select count(*) into v_alive from jsonb_array_elements(v_state->'simulation'->'roster') r
    join jsonb_array_elements(v_state->'tributes') t on t->>'id'=r->>'tributeId'
    where (t->>'district')::integer=v_member.mentor_district and (r->>'alive')::boolean;
  if p_action='cadeau' then
    select (t->>'district')::integer into v_target_district
    from jsonb_array_elements(v_state->'tributes') t where t->>'id'=p_payload->>'tribute_id';
    if v_target_district is null then raise exception 'Tribut introuvable.'; end if;
    if not exists(
      select 1 from jsonb_array_elements(v_state->'simulation'->'roster') r
      where r->>'tributeId'=p_payload->>'tribute_id' and (r->>'alive')::boolean
    ) then raise exception 'Ce tribut est déjà éliminé.'; end if;
    if v_alive>0 and v_target_district<>v_member.mentor_district then raise exception 'Tu dois soutenir ton propre district tant qu’il reste un survivant.'; end if;
  elsif p_action='transfert' then
    if v_alive>0 then raise exception 'Tu dois attendre l’élimination de tous les tributs de ton district.'; end if;
    if coalesce((p_payload->>'to_district')::integer,0) not between 1 and 12 or coalesce((p_payload->>'amount')::integer,0)<=0 then raise exception 'Transfert invalide.'; end if;
  else
    raise exception 'Action sponsor inconnue.';
  end if;
  insert into public.hg_sponsor_requests(room_id,user_id,district,action,payload)
  values(p_room_id,auth.uid(),v_member.mentor_district,p_action,p_payload) returning id into v_id;
  return v_id;
end; $$;

create or replace function public.leave_hg_room(p_room_id uuid)
returns void language plpgsql security definer set search_path=public as $function$
declare v_role text;
begin
  select role into v_role from public.hg_room_members where room_id=p_room_id and user_id=auth.uid();
  if not found then return; end if;
  if v_role='organisateur' then raise exception 'L’organisateur ne peut pas quitter la partie active.'; end if;
  delete from public.hg_room_members where room_id=p_room_id and user_id=auth.uid();
end; $function$;

create or replace function public.resolve_hg_sponsor_request(p_request_id uuid,p_status text,p_result text)
returns void language plpgsql security definer set search_path=public as $$
begin
  if p_status not in ('accepte','refuse') then raise exception 'Résultat invalide.'; end if;
  update public.hg_sponsor_requests q set status=p_status,result=left(coalesce(p_result,''),300),resolved_at=now()
  from public.hg_rooms r where q.id=p_request_id and q.room_id=r.id and r.owner_id=auth.uid();
  if not found then raise exception 'Demande introuvable ou non autorisée.'; end if;
end; $$;

grant select on public.hg_rooms,public.hg_room_members,public.hg_sponsor_requests to authenticated;
grant execute on function public.create_hg_room(text,jsonb,text) to authenticated;
grant execute on function public.join_hg_room(text,text,text) to authenticated;
grant execute on function public.update_hg_room_state(uuid,jsonb) to authenticated;
grant execute on function public.set_hg_mentor_district(uuid,integer) to authenticated;
grant execute on function public.submit_hg_tribute(uuid,jsonb) to authenticated;
grant execute on function public.request_hg_sponsor_action(uuid,text,jsonb) to authenticated;
grant execute on function public.leave_hg_room(uuid) to authenticated;
grant execute on function public.resolve_hg_sponsor_request(uuid,text,text) to authenticated;

do $$ begin
  alter publication supabase_realtime add table public.hg_rooms;
exception when duplicate_object then null; when undefined_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.hg_room_members;
exception when duplicate_object then null; when undefined_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.hg_sponsor_requests;
exception when duplicate_object then null; when undefined_object then null; end $$;
