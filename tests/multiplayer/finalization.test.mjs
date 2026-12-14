import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const migrationPath = new URL("../../supabase/migrations/20261209010838_step6_finalization_full_tribute_history_security.sql", import.meta.url);
const sql = await readFile(migrationPath, "utf8");

test("l'historique serveur archive une simulation terminée sans doublon", () => {
  assert.match(sql, /create table if not exists public\.hg_room_history/i);
  assert.match(sql, /unique\s*\(room_id,\s*simulation_id\)/i);
  assert.match(sql, /create trigger hg_archive_finished_simulation/i);
  assert.match(sql, /coalesce\(v_simulation ->> 'status', ''\) <> 'finished'/i);
  assert.match(sql, /on conflict \(room_id, simulation_id\) do nothing/i);
});

test("l'archive est lisible uniquement par les membres via RLS", () => {
  assert.match(sql, /alter table public\.hg_room_history enable row level security/i);
  assert.match(sql, /using \(private\.is_hg_room_member\(room_id\)\)/i);
  assert.match(sql, /revoke all on table public\.hg_room_history from public, anon, authenticated/i);
  assert.match(sql, /grant select on public\.hg_room_history to authenticated/i);
});

test("la fiche multijoueur conserve portrait, statistiques, traits et relations", () => {
  for (const field of ["portrait", "description", "pronouns", "stats", "traits", "relations"]) {
    assert.match(sql, new RegExp("'" + field + "'"));
  }
  assert.match(sql, /1572864/);
  assert.match(sql, /2097152/);
  assert.match(sql, /Chaque statistique doit être comprise entre 0 et 10/);
});

test("les fonctions RPC gardent un search_path explicite et refusent anon", () => {
  assert.match(sql, /set search_path = pg_catalog, public, auth/i);
  assert.match(sql, /revoke all on function public\.submit_hg_tribute\(uuid, jsonb\) from public, anon/i);
  assert.match(sql, /grant execute on function public\.submit_hg_tribute\(uuid, jsonb\) to authenticated/i);
});

const rpcMigrationPath = new URL("../../supabase/migrations/20261209012307_move_privileged_hg_rpc_implementations_private.sql", import.meta.url);
const rpcSql = await readFile(rpcMigrationPath, "utf8");

test("les fonctions privilégiées résident dans private et les RPC publics sont invoker", () => {
  const functions = [
    "create_hg_room", "join_hg_room", "update_hg_room_state", "set_hg_mentor_district",
    "submit_hg_tribute", "request_hg_sponsor_action", "leave_hg_room", "resolve_hg_sponsor_request"
  ];
  for (const name of functions) {
    assert.match(rpcSql, new RegExp("alter function public\\." + name + "\\([^;]+\\) set schema private", "i"));
    assert.match(rpcSql, new RegExp("create or replace function public\\." + name, "i"));
  }
  assert.match(rpcSql, /security invoker/i);
  assert.match(rpcSql, /grant execute on function private\.submit_hg_tribute\(uuid, jsonb\) to authenticated/i);
  assert.match(rpcSql, /revoke all on function private\.submit_hg_tribute\(uuid, jsonb\) from public, anon, authenticated/i);
});
