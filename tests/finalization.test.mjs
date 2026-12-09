import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const migrationPath = new URL("../supabase/migrations/20261209010838_step6_finalization_full_tribute_history_security.sql", import.meta.url);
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
