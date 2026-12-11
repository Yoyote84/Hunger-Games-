-- Sponsoring multijoueur : mentor dérivé du tribut, portefeuille partagé et privé par district.
alter table public.hg_rooms
  add column if not exists sponsor_preview jsonb not null default '{}'::jsonb;

alter table public.hg_sponsor_requests
  add column if not exists reserved_credits integer not null default 0;

create table if not exists public.hg_district_wallets (
  room_id uuid not null references public.hg_rooms(id) on delete cascade,
  district integer not null check (district between 1 and 12),
  balance integer not null default 0 check (balance >= 0),
  total_received integer not null default 0 check (total_received >= 0),
  total_spent integer not null default 0 check (total_spent >= 0),
  sponsors jsonb not null default '[]'::jsonb check (jsonb_typeof(sponsors) = 'array'),
  inventory jsonb not null default '[]'::jsonb check (jsonb_typeof(inventory) = 'array'),
  last_funding_day integer not null default 1,
  updated_at timestamptz not null default now(),
  primary key (room_id, district)
);

alter table public.hg_district_wallets enable row level security;

create or replace function private.is_hg_district_mentor(p_room_id uuid, p_district integer)
returns boolean
language sql stable security definer
set search_path = pg_catalog, public, auth
as $function$
  select exists (
    select 1
    from public.hg_room_members m
    where m.room_id = p_room_id
      and m.user_id = auth.uid()
      and m.role in ('joueur', 'organisateur')
      and m.mentor_district = p_district
  );
$function$;

create or replace function private.can_read_hg_sponsor_request(p_room_id uuid, p_district integer)
returns boolean
language sql stable security definer
set search_path = pg_catalog, public, auth
as $function$
  select exists (
    select 1 from public.hg_rooms r
    where r.id = p_room_id and r.owner_id = auth.uid()
  ) or private.is_hg_district_mentor(p_room_id, p_district);
$function$;

revoke all on function private.is_hg_district_mentor(uuid, integer) from public, anon;
revoke all on function private.can_read_hg_sponsor_request(uuid, integer) from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_hg_district_mentor(uuid, integer) to authenticated;
grant execute on function private.can_read_hg_sponsor_request(uuid, integer) to authenticated;

drop policy if exists hg_district_wallets_own_district_read on public.hg_district_wallets;
create policy hg_district_wallets_own_district_read
  on public.hg_district_wallets for select to authenticated
  using (private.is_hg_district_mentor(room_id, district));

grant select on public.hg_district_wallets to authenticated;

drop policy if exists hg_sponsor_requests_member_read on public.hg_sponsor_requests;
create policy hg_sponsor_requests_member_read
  on public.hg_sponsor_requests for select to authenticated
  using (private.can_read_hg_sponsor_request(room_id, district));

-- Migration des anciennes inscriptions : le tribut détermine déjà le district du mentor.
update public.hg_room_members
set mentor_district = (tribute ->> 'district')::integer
where tribute is not null
  and coalesce(tribute ->> 'district', '') ~ '^(?:[1-9]|1[0-2])$'
  and role in ('joueur', 'organisateur');

-- Le choix manuel d'un district n'existe plus en multijoueur.
create or replace function private.set_hg_mentor_district(p_room_id uuid, p_district integer)
returns integer
language plpgsql security definer
set search_path = pg_catalog, public, auth
as $function$
begin
  raise exception 'Le district de mentor est automatiquement celui du tribut sélectionné.';
end;
$function$;

-- Chaque compte joueur, organisateur compris, inscrit son propre tribut.
create or replace function private.submit_hg_tribute(p_room_id uuid, p_tribute jsonb)
returns void
language plpgsql security definer
set search_path = pg_catalog, public, auth
as $function$
declare
  v_member public.hg_room_members%rowtype;
  v_state jsonb;
  v_preview jsonb;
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
  v_biography jsonb;
  v_tribute jsonb;
begin
  if auth.uid() is null then raise exception 'Connexion invité requise.'; end if;
  if jsonb_typeof(p_tribute) <> 'object' or octet_length(p_tribute::text) > 2097152 then
    raise exception 'Fiche de tribut invalide ou trop volumineuse.';
  end if;

  select * into v_member
  from public.hg_room_members
  where room_id = p_room_id and user_id = auth.uid()
  for update;

  if not found or v_member.role not in ('joueur', 'organisateur') then
    raise exception 'Seuls les joueurs et le créateur de la partie peuvent inscrire un tribut.';
  end if;

  select state, sponsor_preview into v_state, v_preview
  from public.hg_rooms where id = p_room_id for update;
  if not found then raise exception 'Partie introuvable.'; end if;
  if v_state -> 'simulation' is not null and v_state -> 'simulation' <> 'null'::jsonb then
    raise exception 'Les inscriptions sont fermées : les Jeux ont commencé.';
  end if;
  if coalesce(v_preview ->> 'prepared', 'false') = 'true' then
    raise exception 'La présentation aux sponsors est terminée : les tributs sont verrouillés.';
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

  if exists (
    select 1 from public.hg_room_members other_member
    where other_member.room_id = p_room_id
      and other_member.user_id <> auth.uid()
      and other_member.tribute ->> 'id' = v_id
  ) then raise exception 'Ce personnage est déjà choisi par un autre joueur.'; end if;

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
  if exists (
    select 1 from jsonb_array_elements(v_traits) as trait(value)
    where jsonb_typeof(trait.value) <> 'string' or length(trait.value #>> '{}') > 40
  ) then raise exception 'Un trait doit être un texte de 40 caractères maximum.'; end if;

  v_relations := coalesce(p_tribute -> 'relations', '[]'::jsonb);
  if jsonb_typeof(v_relations) <> 'array' or jsonb_array_length(v_relations) > 48 then
    raise exception 'La liste des relations est invalide.';
  end if;
  if exists (
    select 1 from jsonb_array_elements(v_relations) as relation(value)
    where jsonb_typeof(relation.value) <> 'object'
      or length(btrim(coalesce(relation.value ->> 'targetId', ''))) < 1
      or length(coalesce(relation.value ->> 'targetId', '')) > 100
      or coalesce(relation.value ->> 'type', '') not in ('alliance', 'amitie', 'rivalite', 'famille')
  ) then raise exception 'Une relation du tribut est invalide.'; end if;

  v_biography := coalesce(p_tribute -> 'biography', '[]'::jsonb);
  if jsonb_typeof(v_biography) <> 'array' then raise exception 'La biographie du tribut est invalide.'; end if;
  if jsonb_array_length(v_biography) > 32 then raise exception 'La biographie contient trop de paragraphes.'; end if;
  if exists (
    select 1 from jsonb_array_elements(v_biography) as paragraph(value)
    where jsonb_typeof(paragraph.value) <> 'string' or length(paragraph.value #>> '{}') > 1600
  ) then raise exception 'Un paragraphe de biographie dépasse 1 600 caractères.'; end if;

  v_tribute := jsonb_build_object(
    'id', v_id, 'selectedForGame', true, 'name', v_name, 'age', v_age,
    'district', v_district, 'pronouns', v_pronouns, 'portrait', v_portrait,
    'description', v_description, 'stats', v_stats, 'traits', v_traits,
    'relations', v_relations, 'biography', v_biography
  );

  update public.hg_room_members
  set tribute = v_tribute, mentor_district = v_district
  where id = v_member.id;
end;
$function$;

-- L'état de l'arène reste partagé, mais les soldes privés ne sont jamais publiés dans hg_rooms.state.
create or replace function private.update_hg_room_state(p_room_id uuid, p_state jsonb)
returns bigint
language plpgsql security definer
set search_path = pg_catalog, public, auth
as $function$
declare
  v_version bigint;
  v_safe_state jsonb;
begin
  if jsonb_typeof(p_state) <> 'object' then raise exception 'État de partie invalide.'; end if;
  if octet_length(p_state::text) > 12582912 then raise exception 'La sauvegarde de la partie dépasse la taille autorisée.'; end if;

  v_safe_state := p_state;
  if v_safe_state -> 'simulation' is not null
     and v_safe_state -> 'simulation' <> 'null'::jsonb
     and v_safe_state #>> '{simulation,origin}' = 'multijoueur' then
    v_safe_state := jsonb_set(v_safe_state, '{simulation,sponsorship,fundsByDistrict}', '{}'::jsonb, true);
    v_safe_state := jsonb_set(v_safe_state, '{simulation,sponsorship,legacyReserve}', 'null'::jsonb, true);
  end if;

  update public.hg_rooms
  set state = v_safe_state, version = version + 1, updated_at = now()
  where id = p_room_id and owner_id = auth.uid()
  returning version into v_version;

  if v_version is null then raise exception 'Seul le créateur de la partie peut publier l’état partagé.'; end if;
  return v_version;
end;
$function$;

-- Les mentors d'un même district lisent le même portefeuille, sans accès aux onze autres.
create or replace function private.prepare_hg_sponsors(p_room_id uuid)
returns jsonb
language plpgsql security definer
set search_path = pg_catalog, public, auth
as $function$
declare
  v_room public.hg_rooms%rowtype;
  v_tributes jsonb;
  v_sponsors jsonb := '[
    {"name":"Maison Aurelius","focus":"Charisme et popularité","min":450,"max":1550,"weights":{"force":0.20,"agilite":0.35,"intelligence":0.40,"survie":0.35,"charisme":1.80,"discretion":0.15},"keywords":["courage","charisme","populaire","scène","public"]},
    {"name":"Fondation Solstice","focus":"Survie et entraide","min":600,"max":1800,"weights":{"force":0.30,"agilite":0.45,"intelligence":0.45,"survie":1.85,"charisme":0.35,"discretion":0.25},"keywords":["entraide","généreux","protéger","survie","famille"]},
    {"name":"Cercle des Inventeurs","focus":"Intelligence et ingéniosité","min":350,"max":1450,"weights":{"force":0.15,"agilite":0.40,"intelligence":1.95,"survie":0.45,"charisme":0.30,"discretion":0.60},"keywords":["inventif","intelligent","stratégie","curieux","mécanique"]},
    {"name":"Maison de Verre","focus":"Histoires et émotions","min":500,"max":2100,"weights":{"force":0.25,"agilite":0.20,"intelligence":0.45,"survie":0.40,"charisme":1.05,"discretion":0.30},"keywords":["histoire","orphelin","famille","courage","sacrifice","espoir"]},
    {"name":"Les Veilleurs","focus":"Discrétion et sang-froid","min":300,"max":1300,"weights":{"force":0.20,"agilite":0.65,"intelligence":0.95,"survie":0.75,"charisme":0.10,"discretion":1.75},"keywords":["discret","patient","observateur","silencieux","prudent"]},
    {"name":"Maison du Trident","focus":"Force et audace","min":700,"max":1900,"weights":{"force":1.90,"agilite":1.15,"intelligence":0.20,"survie":0.45,"charisme":0.55,"discretion":0.10},"keywords":["brave","combat","audacieux","force","défi"]},
    {"name":"Mécènes du Capitole","focus":"Profils complets","min":650,"max":1700,"weights":{"force":0.75,"agilite":0.75,"intelligence":0.75,"survie":0.75,"charisme":0.75,"discretion":0.75},"keywords":["talent","prometteur","polyvalent","déterminé"]},
    {"name":"Compagnie des Moissons","focus":"Détermination et travail","min":250,"max":1150,"weights":{"force":0.65,"agilite":0.65,"intelligence":0.55,"survie":1.10,"charisme":0.30,"discretion":0.45},"keywords":["travail","famille","déterminé","courage","persévérant"]},
    {"name":"Salon des Étoiles","focus":"Présence et spectacle","min":400,"max":1750,"weights":{"force":0.30,"agilite":0.45,"intelligence":0.55,"survie":0.30,"charisme":1.95,"discretion":0.10},"keywords":["spectacle","danse","musique","artiste","drôle"]},
    {"name":"Atelier des Stratèges","focus":"Anticipation et tactique","min":500,"max":1650,"weights":{"force":0.30,"agilite":0.60,"intelligence":1.85,"survie":0.75,"charisme":0.20,"discretion":0.65},"keywords":["stratégie","calculateur","plan","analytique","astucieux"]}
  ]'::jsonb;
  v_sponsor jsonb;
  v_tribute jsonb;
  v_best_tribute jsonb;
  v_score numeric;
  v_best_score numeric;
  v_story text;
  v_keyword text;
  v_budget integer;
  v_best_district integer;
  v_best_id text;
  v_votes integer;
  v_vote integer;
  v_vote_counts jsonb := '{}'::jsonb;
  v_vote_best_id text;
  v_vote_best_score numeric;
  v_vote_score numeric;
  v_preferred_stat text;
  v_favorites jsonb;
  v_preview jsonb;
  v_required integer;
  v_actual integer;
  v_missing integer;
  v_duplicate_count integer;
  v_district integer;
  v_wallet_sponsors jsonb;
begin
  if auth.uid() is null then raise exception 'Connexion invité requise.'; end if;
  select * into v_room from public.hg_rooms where id = p_room_id for update;
  if not found or v_room.owner_id <> auth.uid() then
    raise exception 'Seul le créateur de la partie peut ouvrir la présentation aux sponsors.';
  end if;
  if v_room.state -> 'simulation' is not null and v_room.state -> 'simulation' <> 'null'::jsonb then
    raise exception 'La présentation aux sponsors doit précéder les Jeux.';
  end if;
  if coalesce(v_room.sponsor_preview ->> 'prepared', 'false') = 'true' then
    return v_room.sponsor_preview;
  end if;

  select count(*) into v_missing
  from public.hg_room_members m
  where m.room_id = p_room_id
    and m.role in ('joueur', 'organisateur')
    and m.tribute is null;
  if v_missing > 0 then raise exception 'Chaque joueur, y compris le créateur, doit choisir son tribut avant le jury.'; end if;

  v_tributes := v_room.state -> 'tributes';
  if jsonb_typeof(v_tributes) <> 'array' then raise exception 'Le registre partagé des tributs est introuvable.'; end if;
  v_actual := jsonb_array_length(v_tributes);
  v_required := nullif(v_room.state -> 'settings' ->> 'tributeLimit', '')::integer;
  if v_required is null or v_required < 2 or v_required > 48 then raise exception 'Le nombre de tributs prévu est invalide.'; end if;
  if v_actual <> v_required then
    raise exception 'Le registre doit contenir exactement % tributs avant la présentation aux sponsors (actuellement %).', v_required, v_actual;
  end if;
  select count(*) into v_duplicate_count
  from (
    select value ->> 'id' as tribute_id
    from jsonb_array_elements(v_tributes)
    group by value ->> 'id'
    having count(*) > 1 or value ->> 'id' is null
  ) duplicates;
  if v_duplicate_count > 0 then raise exception 'Chaque tribut doit posséder un identifiant unique.'; end if;

  if exists (
    select 1
    from public.hg_room_members m
    where m.room_id = p_room_id
      and m.role in ('joueur', 'organisateur')
      and not exists (
        select 1 from jsonb_array_elements(v_tributes) t
        where t ->> 'id' = m.tribute ->> 'id'
          and (t ->> 'district')::integer = m.mentor_district
      )
  ) then raise exception 'Le tribut de chaque joueur doit être présent dans le registre du jeu et garder son district.'; end if;

  -- Jury : 100 votes pondérés par des préférences différentes et un bruit aléatoire.
  for v_tribute in select value from jsonb_array_elements(v_tributes) loop
    v_vote_counts := jsonb_set(v_vote_counts, array[v_tribute ->> 'id'], '0'::jsonb, true);
  end loop;

  for v_vote in 1..100 loop
    v_preferred_stat := case (v_vote % 6)
      when 0 then 'force'
      when 1 then 'agilite'
      when 2 then 'intelligence'
      when 3 then 'survie'
      when 4 then 'charisme'
      else 'discretion'
    end;
    v_vote_best_id := null;
    v_vote_best_score := -999999;
    for v_tribute in select value from jsonb_array_elements(v_tributes) loop
      v_vote_score :=
        coalesce((v_tribute -> 'stats' ->> 'force')::numeric, 5) * (0.35 + random() * 0.45) +
        coalesce((v_tribute -> 'stats' ->> 'agilite')::numeric, 5) * (0.35 + random() * 0.45) +
        coalesce((v_tribute -> 'stats' ->> 'intelligence')::numeric, 5) * (0.35 + random() * 0.45) +
        coalesce((v_tribute -> 'stats' ->> 'survie')::numeric, 5) * (0.35 + random() * 0.45) +
        coalesce((v_tribute -> 'stats' ->> 'charisme')::numeric, 5) * (0.35 + random() * 0.45) +
        coalesce((v_tribute -> 'stats' ->> 'discretion')::numeric, 5) * (0.35 + random() * 0.45) +
        coalesce((v_tribute -> 'stats' ->> v_preferred_stat)::numeric, 5) * 1.15 +
        random() * 12;
      v_story := lower(
        coalesce(v_tribute ->> 'description', '') || ' ' ||
        coalesce(v_tribute -> 'biography', '[]'::jsonb)::text || ' ' ||
        coalesce(v_tribute -> 'traits', '[]'::jsonb)::text
      );
      if v_vote % 4 = 0 and v_story ~ '(famille|entraide|sacrifice|espoir|orphelin)' then
        v_vote_score := v_vote_score + 6 + random() * 5;
      elsif v_vote % 4 = 1 and v_story ~ '(courage|brave|défi|audacieux)' then
        v_vote_score := v_vote_score + 6 + random() * 5;
      elsif v_vote % 4 = 2 and v_story ~ '(inventif|curieux|intelligent|stratégie)' then
        v_vote_score := v_vote_score + 6 + random() * 5;
      end if;
      if v_vote_score > v_vote_best_score then
        v_vote_best_score := v_vote_score;
        v_vote_best_id := v_tribute ->> 'id';
      end if;
    end loop;
    v_vote_counts := jsonb_set(
      v_vote_counts,
      array[v_vote_best_id],
      to_jsonb(coalesce((v_vote_counts ->> v_vote_best_id)::integer, 0) + 1),
      true
    );
  end loop;

  select jsonb_agg(
    jsonb_build_object(
      'tribute_id', t ->> 'id',
      'name', t ->> 'name',
      'district', (t ->> 'district')::integer,
      'votes', (v_vote_counts ->> (t ->> 'id'))::integer,
      'percentage', round(((v_vote_counts ->> (t ->> 'id'))::numeric), 1)
    )
    order by (v_vote_counts ->> (t ->> 'id'))::integer desc, t ->> 'name'
  ) into v_favorites
  from jsonb_array_elements(v_tributes) t;

  -- Un portefeuille partagé par district. Chaque mécène choisit son propre favori et verse un montant variable.
  delete from public.hg_district_wallets where room_id = p_room_id;
  insert into public.hg_district_wallets(room_id, district, balance, total_received, total_spent, sponsors, inventory, last_funding_day)
  select p_room_id, (t ->> 'district')::integer, 0, 0, 0, '[]'::jsonb, '[]'::jsonb, 1
  from jsonb_array_elements(v_tributes) t
  group by (t ->> 'district')::integer;

  for v_sponsor in select value from jsonb_array_elements(v_sponsors) loop
    v_best_tribute := null;
    v_best_score := -999999;
    for v_tribute in select value from jsonb_array_elements(v_tributes) loop
      v_score :=
        coalesce((v_tribute -> 'stats' ->> 'force')::numeric, 5) * coalesce((v_sponsor -> 'weights' ->> 'force')::numeric, 0) +
        coalesce((v_tribute -> 'stats' ->> 'agilite')::numeric, 5) * coalesce((v_sponsor -> 'weights' ->> 'agilite')::numeric, 0) +
        coalesce((v_tribute -> 'stats' ->> 'intelligence')::numeric, 5) * coalesce((v_sponsor -> 'weights' ->> 'intelligence')::numeric, 0) +
        coalesce((v_tribute -> 'stats' ->> 'survie')::numeric, 5) * coalesce((v_sponsor -> 'weights' ->> 'survie')::numeric, 0) +
        coalesce((v_tribute -> 'stats' ->> 'charisme')::numeric, 5) * coalesce((v_sponsor -> 'weights' ->> 'charisme')::numeric, 0) +
        coalesce((v_tribute -> 'stats' ->> 'discretion')::numeric, 5) * coalesce((v_sponsor -> 'weights' ->> 'discretion')::numeric, 0) +
        random() * 9;
      v_story := lower(
        coalesce(v_tribute ->> 'description', '') || ' ' ||
        coalesce(v_tribute -> 'biography', '[]'::jsonb)::text || ' ' ||
        coalesce(v_tribute -> 'traits', '[]'::jsonb)::text
      );
      for v_keyword in select jsonb_array_elements_text(v_sponsor -> 'keywords') loop
        if position(lower(v_keyword) in v_story) > 0 then
          v_score := v_score + 2.5 + random() * 2;
        end if;
      end loop;
      if v_score > v_best_score then
        v_best_score := v_score;
        v_best_tribute := v_tribute;
      end if;
    end loop;

    v_best_id := v_best_tribute ->> 'id';
    v_best_district := (v_best_tribute ->> 'district')::integer;
    v_budget := (v_sponsor ->> 'min')::integer +
      floor(random() * ((v_sponsor ->> 'max')::integer - (v_sponsor ->> 'min')::integer + 1))::integer;

    update public.hg_district_wallets
    set balance = balance + v_budget,
        total_received = total_received + v_budget,
        sponsors = sponsors || jsonb_build_array(jsonb_build_object(
          'name', v_sponsor ->> 'name',
          'focus', v_sponsor ->> 'focus',
          'tribute_id', v_best_id,
          'allocated_credits', v_budget
        )),
        updated_at = now()
    where room_id = p_room_id and district = v_best_district;
  end loop;

  v_preview := jsonb_build_object(
    'prepared', true,
    'prepared_at', now(),
    'total_votes', 100,
    'favorites', coalesce(v_favorites, '[]'::jsonb)
  );
  update public.hg_rooms
  set sponsor_preview = v_preview, version = version + 1, updated_at = now()
  where id = p_room_id;

  return v_preview;
end;
$function$;

-- Le serveur débite le portefeuille commun avant de mettre le colis en file d'attente.
create or replace function private.request_hg_sponsor_action(p_room_id uuid, p_action text, p_payload jsonb)
returns uuid
language plpgsql security definer
set search_path = pg_catalog, public, auth
as $function$
declare
  v_member public.hg_room_members%rowtype;
  v_wallet public.hg_district_wallets%rowtype;
  v_state jsonb;
  v_target jsonb;
  v_target_district integer;
  v_day integer;
  v_gift_id text;
  v_base_price integer;
  v_cost integer;
  v_id uuid;
begin
  if auth.uid() is null then raise exception 'Connexion invité requise.'; end if;
  if p_action <> 'cadeau' then raise exception 'Les crédits et les colis ne peuvent pas être transférés vers un autre district.'; end if;

  select * into v_member
  from public.hg_room_members
  where room_id = p_room_id and user_id = auth.uid()
  for update;
  if not found or v_member.role not in ('joueur', 'organisateur') or v_member.mentor_district is null then
    raise exception 'Choisis d’abord ton tribut : son district détermine automatiquement ton équipe de mentors.';
  end if;
  if (v_member.tribute ->> 'district')::integer <> v_member.mentor_district then
    raise exception 'Le district du mentor ne correspond pas au district de son tribut.';
  end if;

  select state into v_state from public.hg_rooms where id = p_room_id;
  if not found or v_state #>> '{simulation,status}' <> 'running' then
    raise exception 'Les sponsors sont disponibles pendant les Jeux.';
  end if;

  v_gift_id := left(btrim(coalesce(p_payload ->> 'gift_id', '')), 80);
  v_target := (
    select value from jsonb_array_elements(v_state #> '{simulation,participantTributes}')
    where value ->> 'id' = p_payload ->> 'tribute_id'
    limit 1
  );
  if v_target is null then raise exception 'Tribut introuvable dans cette édition.'; end if;
  v_target_district := (v_target ->> 'district')::integer;
  if v_target_district <> v_member.mentor_district then
    raise exception 'Tu peux envoyer des colis uniquement aux tributs de ton propre district.';
  end if;
  if not exists (
    select 1 from jsonb_array_elements(v_state #> '{simulation,roster}') r
    where r ->> 'tributeId' = p_payload ->> 'tribute_id'
      and coalesce((r ->> 'alive')::boolean, false)
  ) then raise exception 'Ce tribut est déjà éliminé.'; end if;

  v_day := greatest(1, coalesce((v_state #>> '{simulation,day}')::integer, 1));
  v_base_price := case v_gift_id
    when 'water_bottle' then 250
    when 'apple' then 180
    when 'bread' then 220
    when 'cheese' then 360
    when 'grape_juice' then 420
    when 'district_11_bread' then 720
    when 'district_4_bread' then 720
    when 'district_3_rolls' then 1900
    when 'goat_cheese' then 480
    when 'broth' then 560
    when 'lamb_stew' then 2400
    when 'provision_basket' then 3200
    when 'red_sauce' then 520
    when 'pudding' then 880
    when 'chocolate' then 950
    when 'milk_carafe' then 1100
    when 'glass_goblet' then 300
    when 'burn_ointment' then 1700
    when 'fog_ointment' then 2600
    when 'sleep_syrup' then 1500
    when 'spile' then 1600
    when 'wire_coil' then 1300
    when 'matches' then 650
    when 'binoculars' then 2100
    when 'knife' then 4200
    when 'golden_trident' then 18000
    else null
  end;
  if v_base_price is null then raise exception 'Ce colis ne figure pas dans le catalogue officiel des sponsors.'; end if;
  v_cost := ceil(v_base_price * power(1.28::numeric, v_day - 1))::integer;

  select * into v_wallet
  from public.hg_district_wallets
  where room_id = p_room_id and district = v_member.mentor_district
  for update;
  if not found then raise exception 'Le portefeuille partagé de ton district est indisponible.'; end if;
  if v_wallet.balance < v_cost then
    raise exception 'Le portefeuille commun du District % ne dispose pas de crédits suffisants.', v_member.mentor_district;
  end if;

  v_id := gen_random_uuid();
  insert into public.hg_sponsor_requests(room_id, user_id, district, action, payload, reserved_credits)
  values(p_room_id, auth.uid(), v_member.mentor_district, 'cadeau',
    jsonb_build_object('tribute_id', p_payload ->> 'tribute_id', 'gift_id', v_gift_id, 'cost', v_cost),
    v_cost);

  update public.hg_district_wallets
  set balance = balance - v_cost,
      total_spent = total_spent + v_cost,
      inventory = inventory || jsonb_build_array(jsonb_build_object(
        'request_id', (select id::text from public.hg_sponsor_requests where room_id=p_room_id and user_id=auth.uid() and district=v_member.mentor_district order by created_at desc limit 1),
        'tribute_id', p_payload ->> 'tribute_id',
        'gift_id', v_gift_id,
        'cost', v_cost,
        'status', 'en_attente'
      )),
      updated_at = now()
  where room_id = p_room_id and district = v_member.mentor_district;

  select id into v_id from public.hg_sponsor_requests
  where room_id = p_room_id and user_id = auth.uid()
    and district = v_member.mentor_district and action = 'cadeau'
    and status = 'en_attente'
  order by created_at desc limit 1;
  return v_id;
end;
$function$;

-- Seul le refus par la régie technique rembourse le district : la livraison validée ne repaie pas.
create or replace function private.resolve_hg_sponsor_request(p_request_id uuid, p_status text, p_result text)
returns void
language plpgsql security definer
set search_path = pg_catalog, public, auth
as $function$
declare
  v_request public.hg_sponsor_requests%rowtype;
  v_owner uuid;
  v_inventory jsonb;
begin
  if auth.uid() is null then raise exception 'Connexion invité requise.'; end if;
  if p_status not in ('accepte', 'refuse') then raise exception 'Résultat invalide.'; end if;

  select q.* into v_request
  from public.hg_sponsor_requests q
  join public.hg_rooms r on r.id = q.room_id
  where q.id = p_request_id and r.owner_id = auth.uid()
  for update of q;
  if not found then raise exception 'Demande introuvable ou non autorisée.'; end if;
  if v_request.status <> 'en_attente' then return; end if;

  if p_status = 'refuse' and v_request.reserved_credits > 0 then
    update public.hg_district_wallets
    set balance = balance + v_request.reserved_credits,
        total_spent = greatest(0, total_spent - v_request.reserved_credits),
        updated_at = now()
    where room_id = v_request.room_id and district = v_request.district;
  end if;

  update public.hg_district_wallets w
  set inventory = coalesce((
      select jsonb_agg(
        case when item.value ->> 'request_id' = v_request.id::text
          then item.value || jsonb_build_object('status', case when p_status = 'accepte' then 'livre' else 'refuse' end)
          else item.value
        end
        order by item.ordinality
      )
      from jsonb_array_elements(w.inventory) with ordinality as item(value, ordinality)
    ), '[]'::jsonb),
    updated_at = now()
  where w.room_id = v_request.room_id and w.district = v_request.district;

  update public.hg_sponsor_requests
  set status = p_status, result = left(coalesce(p_result, ''), 300), resolved_at = now()
  where id = p_request_id;
end;
$function$;

create or replace function public.prepare_hg_sponsors(p_room_id uuid)
returns jsonb
language sql security invoker
set search_path = pg_catalog
as $wrapper$
  select private.prepare_hg_sponsors(p_room_id);
$wrapper$;

revoke all on function public.prepare_hg_sponsors(uuid) from public, anon;
grant execute on function public.prepare_hg_sponsors(uuid) to authenticated;

revoke all on function private.prepare_hg_sponsors(uuid) from public, anon, authenticated;
grant execute on function private.prepare_hg_sponsors(uuid) to authenticated;

revoke all on function public.set_hg_mentor_district(uuid, integer) from public, anon;
grant execute on function public.set_hg_mentor_district(uuid, integer) to authenticated;

do $$
begin
  alter publication supabase_realtime add table public.hg_district_wallets;
exception when duplicate_object then null; when undefined_object then null;
end
$$;
