-- Étape de présentation des sponsors : vote pour un représentant par district.
-- Cette migration est additive et conserve les inscriptions, portefeuilles et archives existants.

-- Un vote par mentor ; le vote est irréversible dans cette phase.
alter table public.hg_room_members
  add column if not exists district_representative_vote text;

create or replace function private.select_hg_district_representative(p_room_id uuid, p_tribute_id text)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public, auth
as $function$
declare
  v_member public.hg_room_members%rowtype;
  v_preview jsonb;
  v_state jsonb;
  v_tribute_id text := left(btrim(coalesce(p_tribute_id, '')), 100);
begin
  if auth.uid() is null then raise exception 'Connexion mentor requise.'; end if;
  if v_tribute_id = '' then raise exception 'Choisis un tribut représentant.'; end if;

  select * into v_member
  from public.hg_room_members
  where room_id = p_room_id and user_id = auth.uid()
  for update;

  if not found or v_member.role not in ('joueur', 'organisateur') then
    raise exception 'Seuls les mentors de la partie peuvent voter.';
  end if;
  if v_member.mentor_district is null then
    raise exception 'Ton tribut doit d''abord être inscrit et placé dans un district.';
  end if;

  select state, sponsor_preview into v_state, v_preview
  from public.hg_rooms where id = p_room_id;
  if not found then raise exception 'Partie introuvable.'; end if;
  if v_state -> 'simulation' is not null and v_state -> 'simulation' <> 'null'::jsonb then
    raise exception 'Le vote des représentants est fermé après le début des Jeux.';
  end if;
  if coalesce(v_preview ->> 'prepared', 'false') = 'true' then
    raise exception 'Les représentants et les choix des sponsors sont déjà verrouillés.';
  end if;

  if v_member.district_representative_vote is not null then
    if v_member.district_representative_vote = v_tribute_id then return; end if;
    raise exception 'Ton vote est déjà enregistré et ne peut plus être modifié.';
  end if;

  if not exists (
    select 1
    from public.hg_room_members candidate
    where candidate.room_id = p_room_id
      and candidate.role in ('joueur', 'organisateur')
      and candidate.mentor_district = v_member.mentor_district
      and candidate.tribute ->> 'id' = v_tribute_id
  ) then
    raise exception 'Tu peux choisir uniquement un tribut présent dans ton propre district.';
  end if;

  update public.hg_room_members
  set district_representative_vote = v_tribute_id
  where id = v_member.id;
end;
$function$;

-- Un gagnant par district ; random() départage les égalités.
create or replace function private.get_hg_district_representatives(p_room_id uuid)
returns jsonb
language sql
volatile
security definer
set search_path = pg_catalog, public
as $function$
  with candidates as (
    select
      candidate.mentor_district as district,
      candidate.tribute,
      count(voter.user_id)::integer as votes
    from public.hg_room_members candidate
    left join public.hg_room_members voter
      on voter.room_id = candidate.room_id
      and voter.role in ('joueur', 'organisateur')
      and voter.mentor_district = candidate.mentor_district
      and voter.district_representative_vote = candidate.tribute ->> 'id'
    where candidate.room_id = p_room_id
      and candidate.role in ('joueur', 'organisateur')
      and candidate.tribute is not null
    group by candidate.mentor_district, candidate.tribute
  ),
  ranked as (
    select
      district, tribute, votes,
      row_number() over (partition by district order by votes desc, random()) as position
    from candidates
  )
  select coalesce(
    jsonb_agg(jsonb_build_object('district', district, 'tribute', tribute, 'votes', votes) order by district),
    '[]'::jsonb
  )
  from ranked
  where position = 1;
$function$;


create or replace function private.prepare_hg_sponsors(p_room_id uuid)
returns jsonb
language plpgsql security definer
set search_path = pg_catalog, public, auth
as $function$
declare
  v_room public.hg_rooms%rowtype;
  v_tributes jsonb;
  v_all_tributes jsonb;
  v_representatives jsonb;
  v_representative_summary jsonb;
  v_human_count integer;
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
    and (m.tribute is null or m.district_representative_vote is null);
  if v_missing > 0 then
    raise exception 'Chaque mentor doit inscrire son tribut et voter pour le représentant de son district.';
  end if;

  v_all_tributes := v_room.state -> 'tributes';
  if jsonb_typeof(v_all_tributes) <> 'array' then
    raise exception 'Le registre partagé des tributs est introuvable.';
  end if;

  select count(*) into v_human_count
  from public.hg_room_members m
  where m.room_id = p_room_id and m.role in ('joueur', 'organisateur');
  v_actual := jsonb_array_length(v_all_tributes);
  if v_human_count < 2 or v_human_count > 48 or v_actual <> v_human_count then
    raise exception 'Le registre doit contenir exactement les % tributs apportés par les mentors (actuellement %).', v_human_count, v_actual;
  end if;

  select count(*) into v_duplicate_count
  from (
    select value ->> 'id' as tribute_id
    from jsonb_array_elements(v_all_tributes)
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
        select 1 from jsonb_array_elements(v_all_tributes) t
        where t ->> 'id' = m.tribute ->> 'id'
          and (t ->> 'district')::integer = m.mentor_district
      )
  ) then raise exception 'Le tribut de chaque mentor doit être présent dans le registre du jeu et dans son district.'; end if;

  v_representatives := private.get_hg_district_representatives(p_room_id);
  select coalesce(
    jsonb_agg(value -> 'tribute' order by (value ->> 'district')::integer),
    '[]'::jsonb
  ) into v_tributes
  from jsonb_array_elements(v_representatives) as representatives(value);
  if jsonb_array_length(v_tributes) = 0 then
    raise exception 'Aucun district ne possède de représentant.';
  end if;

  select coalesce(
    jsonb_agg(jsonb_build_object(
      'tribute_id', value -> 'tribute' ->> 'id',
      'name', value -> 'tribute' ->> 'name',
      'district', (value ->> 'district')::integer,
      'votes', (value ->> 'votes')::integer
    ) order by (value ->> 'district')::integer),
    '[]'::jsonb
  ) into v_representative_summary
  from jsonb_array_elements(v_representatives) as representatives(value);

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
    -- Certains sponsors gardent leur budget : ils peuvent refuser de soutenir un représentant.
    if random() < 0.30 then
      continue;
    end if;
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
    'representatives', coalesce(v_representative_summary, '[]'::jsonb),
    'favorites', coalesce(v_favorites, '[]'::jsonb)
  );
  update public.hg_rooms
  set sponsor_preview = v_preview, version = version + 1, updated_at = now()
  where id = p_room_id;

  return v_preview;
end;
$function$;



create or replace function public.select_hg_district_representative(p_room_id uuid, p_tribute_id text)
returns void
language sql
security invoker
set search_path = pg_catalog
as $wrapper$
  select private.select_hg_district_representative(p_room_id, p_tribute_id);
$wrapper$;

grant usage on schema private to authenticated;
revoke all on function public.select_hg_district_representative(uuid, text) from public, anon;
grant execute on function public.select_hg_district_representative(uuid, text) to authenticated;
revoke all on function private.select_hg_district_representative(uuid, text) from public, anon, authenticated;
grant execute on function private.select_hg_district_representative(uuid, text) to authenticated;
revoke all on function private.get_hg_district_representatives(uuid) from public, anon, authenticated;

