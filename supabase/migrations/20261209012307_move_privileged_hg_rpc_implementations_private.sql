-- Déplacer les implémentations privilégiées hors du schéma exposé.
-- Les signatures RPC publiques restent inchangées pour ne pas modifier le client.
alter function public.create_hg_room(text, jsonb, text) set schema private;
alter function public.join_hg_room(text, text, text) set schema private;
alter function public.update_hg_room_state(uuid, jsonb) set schema private;
alter function public.set_hg_mentor_district(uuid, integer) set schema private;
alter function public.submit_hg_tribute(uuid, jsonb) set schema private;
alter function public.request_hg_sponsor_action(uuid, text, jsonb) set schema private;
alter function public.leave_hg_room(uuid) set schema private;
alter function public.resolve_hg_sponsor_request(uuid, text, text) set schema private;

alter function private.create_hg_room(text, jsonb, text) set search_path = pg_catalog, public, auth;
alter function private.join_hg_room(text, text, text) set search_path = pg_catalog, public, auth;
alter function private.update_hg_room_state(uuid, jsonb) set search_path = pg_catalog, public, auth;
alter function private.set_hg_mentor_district(uuid, integer) set search_path = pg_catalog, public, auth;
alter function private.submit_hg_tribute(uuid, jsonb) set search_path = pg_catalog, public, auth;
alter function private.request_hg_sponsor_action(uuid, text, jsonb) set search_path = pg_catalog, public, auth;
alter function private.leave_hg_room(uuid) set search_path = pg_catalog, public, auth;
alter function private.resolve_hg_sponsor_request(uuid, text, text) set search_path = pg_catalog, public, auth;

revoke all on function private.create_hg_room(text, jsonb, text) from public, anon, authenticated;
revoke all on function private.join_hg_room(text, text, text) from public, anon, authenticated;
revoke all on function private.update_hg_room_state(uuid, jsonb) from public, anon, authenticated;
revoke all on function private.set_hg_mentor_district(uuid, integer) from public, anon, authenticated;
revoke all on function private.submit_hg_tribute(uuid, jsonb) from public, anon, authenticated;
revoke all on function private.request_hg_sponsor_action(uuid, text, jsonb) from public, anon, authenticated;
revoke all on function private.leave_hg_room(uuid) from public, anon, authenticated;
revoke all on function private.resolve_hg_sponsor_request(uuid, text, text) from public, anon, authenticated;

grant usage on schema private to authenticated;
grant execute on function private.create_hg_room(text, jsonb, text) to authenticated;
grant execute on function private.join_hg_room(text, text, text) to authenticated;
grant execute on function private.update_hg_room_state(uuid, jsonb) to authenticated;
grant execute on function private.set_hg_mentor_district(uuid, integer) to authenticated;
grant execute on function private.submit_hg_tribute(uuid, jsonb) to authenticated;
grant execute on function private.request_hg_sponsor_action(uuid, text, jsonb) to authenticated;
grant execute on function private.leave_hg_room(uuid) to authenticated;
grant execute on function private.resolve_hg_sponsor_request(uuid, text, text) to authenticated;

create or replace function public.create_hg_room(p_name text, p_state jsonb, p_display_name text)
returns jsonb language sql security invoker set search_path = pg_catalog
as $wrapper$ select private.create_hg_room(p_name, p_state, p_display_name); $wrapper$;

create or replace function public.join_hg_room(p_code text, p_display_name text, p_role text)
returns jsonb language sql security invoker set search_path = pg_catalog
as $wrapper$ select private.join_hg_room(p_code, p_display_name, p_role); $wrapper$;

create or replace function public.update_hg_room_state(p_room_id uuid, p_state jsonb)
returns bigint language sql security invoker set search_path = pg_catalog
as $wrapper$ select private.update_hg_room_state(p_room_id, p_state); $wrapper$;

create or replace function public.set_hg_mentor_district(p_room_id uuid, p_district integer)
returns integer language sql security invoker set search_path = pg_catalog
as $wrapper$ select private.set_hg_mentor_district(p_room_id, p_district); $wrapper$;

create or replace function public.submit_hg_tribute(p_room_id uuid, p_tribute jsonb)
returns void language sql security invoker set search_path = pg_catalog
as $wrapper$ select private.submit_hg_tribute(p_room_id, p_tribute); $wrapper$;

create or replace function public.request_hg_sponsor_action(p_room_id uuid, p_action text, p_payload jsonb)
returns uuid language sql security invoker set search_path = pg_catalog
as $wrapper$ select private.request_hg_sponsor_action(p_room_id, p_action, p_payload); $wrapper$;

create or replace function public.leave_hg_room(p_room_id uuid)
returns void language sql security invoker set search_path = pg_catalog
as $wrapper$ select private.leave_hg_room(p_room_id); $wrapper$;

create or replace function public.resolve_hg_sponsor_request(p_request_id uuid, p_status text, p_result text)
returns void language sql security invoker set search_path = pg_catalog
as $wrapper$ select private.resolve_hg_sponsor_request(p_request_id, p_status, p_result); $wrapper$;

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
