import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = async (path) => readFile(new URL(path, import.meta.url), "utf8");
const client = await read("../components/MultiplayerPanel.tsx");
const page = await read("../app/page.tsx");
const schema = await read("../supabase/migrations/20261208000000_multiplayer.sql");
const privileged = await read("../supabase/migrations/20261209012307_move_privileged_hg_rpc_implementations_private.sql");
const history = await read("../supabase/migrations/20261209010838_step6_finalization_full_tribute_history_security.sql");

test("les salons séparent membres, rôles, mentors et demandes de sponsors", () => {
  for (const table of ["hg_rooms", "hg_room_members", "hg_sponsor_requests"]) {
    assert.match(schema, new RegExp("create table if not exists public\\." + table, "i"));
    assert.match(schema, new RegExp("alter table public\\." + table + " enable row level security", "i"));
  }
  assert.match(schema, /role text not null check \(role in \('organisateur','joueur','spectateur'\)\)/i);
  assert.match(schema, /mentor_district integer check \(mentor_district between 1 and 12\)/i);
  assert.match(schema, /unique\(room_id,user_id\)/i);
});

test("la création et la jonction d'un salon passent par les RPC prévues", () => {
  assert.match(client, /rpc\("create_hg_room"/);
  assert.match(client, /rpc\("join_hg_room"/);
  assert.match(schema, /v_code := upper\(substr\(md5\(random\(\)::text \|\| clock_timestamp\(\)::text\),1,6\)\)/i);
  assert.match(schema, /v_role := case when p_role='spectateur' then 'spectateur' else 'joueur' end/i);
  assert.match(client, /p_role: joinRole/);
});

test("les changements du salon, des membres, des sponsors et des archives arrivent en temps réel", () => {
  for (const table of ["hg_rooms", "hg_room_members", "hg_sponsor_requests", "hg_room_history"]) {
    assert.ok(client.includes('table: "' + table + '"'), "abonnement temps réel absent pour " + table);
  }
  assert.match(client, /\.subscribe\(\(status\) =>/);
  assert.match(client, /"SUBSCRIBED"/);
  assert.match(client, /"CHANNEL_ERROR" \|\| status === "TIMED_OUT"/);
  assert.match(client, /removeChannel\(channel\)/);
});

test("seul l'organisateur publie l'état partagé et le serveur contrôle le propriétaire", () => {
  assert.match(client, /if \(!session \|\| session\.role !== "organisateur"\) return;/);
  assert.match(client, /rpc\("update_hg_room_state"/);
  assert.match(schema, /where id=p_room_id and owner_id=auth\.uid\(\)/i);
  assert.match(schema, /Seul l’organisateur peut publier l’état de la partie/i);
});

test("les permissions de mentor, les inscriptions et les sponsors sont vérifiées côté serveur", () => {
  assert.match(schema, /v_member\.role not in \('joueur','organisateur'\)/i);
  assert.match(schema, /v_member\.role<>'joueur'/i);
  assert.match(schema, /request_hg_sponsor_action/i);
  assert.match(schema, /resolve_hg_sponsor_request/i);
  assert.match(client, /processedRequests\.current\.has\(request\.id\)/);
});

test("les RPC privilégiées sont isolées dans private et les archives restent membres seulement", () => {
  for (const name of ["create_hg_room", "join_hg_room", "update_hg_room_state", "set_hg_mentor_district", "submit_hg_tribute", "request_hg_sponsor_action", "leave_hg_room", "resolve_hg_sponsor_request"]) {
    assert.match(privileged, new RegExp("alter function public\\." + name + "\\([^;]+\\) set schema private", "i"));
    assert.match(privileged, new RegExp("create or replace function public\\." + name, "i"));
  }
  assert.match(privileged, /security invoker/i);
  assert.match(history, /create table if not exists public\.hg_room_history/i);
  assert.match(history, /using \(private\.is_hg_room_member\(room_id\)\)/i);
});


test("les joueurs et organisateurs peuvent réutiliser les fiches Solo et la mort les retire des registres", () => {
  assert.match(page, /availableSavedTributes=\{soloTributesForMultiplayer\}/);
  assert.match(page, /updateSavedSoloTributes\((?:restoredWithBiographies|resumedGame)\)/);
  assert.match(page, /sourceGame\.unassignedTributes/);
  assert.match(page, /removeTributesFromSoloRegistry/);
  assert.match(page, /retireMultiplayerTributeFromRoster/);
  assert.match(page, /RETIRED_PERSONAL_TRIBUTES_STORAGE_KEY/);
  assert.match(client, /selectableSavedTributes\.map\(\(tribute\)/);
  assert.match(client, /registerSavedTributeAsPlayer/);
  assert.match(client, /addSavedTributeToRoster/);
  assert.match(client, /retiredMultiplayerIds\.has\(tribute\.id\)/);
  assert.match(client, /registerPlayerTribute\(game, \{ \.\.\.selected, selectedForGame: true \}\)/);
  assert.match(client, /retiré définitivement/i);
});
