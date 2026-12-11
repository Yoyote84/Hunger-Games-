create or replace function private.ensure_hg_district_wallets()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
begin
  if coalesce(new.sponsor_preview ->> 'prepared', 'false') = 'true'
     and coalesce(old.sponsor_preview ->> 'prepared', 'false') <> 'true' then
    insert into public.hg_district_wallets (
      room_id, district, balance, total_received, total_spent,
      sponsors, inventory, last_funding_day
    )
    select new.id, district_number, 0, 0, 0, '[]'::jsonb, '[]'::jsonb, 1
    from generate_series(1,12) as district_number
    on conflict (room_id, district) do nothing;
  end if;
  return new;
end;
$function$;

drop trigger if exists hg_rooms_ensure_district_wallets on public.hg_rooms;
create trigger hg_rooms_ensure_district_wallets
after update of sponsor_preview on public.hg_rooms
for each row execute function private.ensure_hg_district_wallets();

-- Backfill les salons dont la présentation au jury est déjà faite.
insert into public.hg_district_wallets (
  room_id, district, balance, total_received, total_spent,
  sponsors, inventory, last_funding_day
)
select r.id, district_number, 0, 0, 0, '[]'::jsonb, '[]'::jsonb, 1
from public.hg_rooms r
cross join generate_series(1,12) as district_number
where coalesce(r.sponsor_preview ->> 'prepared', 'false') = 'true'
on conflict (room_id, district) do nothing;
