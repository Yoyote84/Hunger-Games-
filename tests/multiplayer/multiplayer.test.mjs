import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = async (path) => readFile(new URL(path, import.meta.url), "utf8");
const client = await read("../../components/multiplayer/MultiplayerPanel.tsx");
const monitor = await read("../../components/panem/PanemGameMonitor.tsx");
const page = await read("../../components/HungerGamesApp.tsx");
const persistence = await read("../../components/persistence/useGamePersistence.ts");
const schema = await read("../../supabase/migrations/20261208230735_hunger_games_multiplayer.sql");
const privileged = await read("../../supabase/migrations/20261209012307_move_privileged_hg_rpc_implementations_private.sql");
const history = await read("../../supabase/migrations/20261209010838_step6_finalization_full_tribute_history_security.sql");
const sponsorship = await read("../../supabase/migrations/20261211053715_multiplayer_shared_district_sponsorship.sql");
const model = await read("../../lib/model.ts");
const sponsorLogic = await read("../../lib/simulation/sponsorship.ts");
const narrative = await read("../../lib/simulation/narrative.ts");
const chatMigration = await read("../../supabase/migrations/20261211143948_multiplayer_human_chat.sql");
const strategyMigration = await read("../../supabase/migrations/20261212010255_panem_mentor_strategy_control.sql");
const commandModules = await read("../../components/panem/PanemCommandModules.tsx");

test("les salons séparent membres, rôles, mentors, demandes et portefeuilles", () => {
  for (const table of ["hg_rooms", "hg_room_members", "hg_sponsor_requests"]) {
    assert.match(schema, new RegExp("create table if not exists public\\." + table, "i"));
    assert.match(schema, new RegExp("alter table public\\." + table + " enable row level security", "i"));
  }
  assert.match(schema, /role text not null check \(role in \('organisateur','joueur','spectateur'\)\)/i);
  assert.match(schema, /mentor_district integer check \(mentor_district between 1 and 12\)/i);
  assert.match(schema, /unique\(room_id,user_id\)/i);
  assert.match(sponsorship, /create table if not exists public\.hg_district_wallets/i);
  assert.match(sponsorship, /alter table public\.hg_district_wallets enable row level security/i);
});

test("la création et la jonction d'un salon passent par les RPC prévues", () => {
  assert.match(client, /rpc\("create_hg_room"/);
  assert.match(client, /rpc\("join_hg_room"/);
  assert.match(schema, /v_code := upper\(substr\(md5\(random\(\)::text \|\| clock_timestamp\(\)::text\),1,6\)\)/i);
  assert.match(schema, /v_role := case when p_role='spectateur' then 'spectateur' else 'joueur' end/i);
  assert.match(client, /p_role: "joueur"/);
  assert.match(client, /Tu rejoins la partie en tant que mentor/);
});

test("les membres reçoivent le registre, le jury, les sponsors et leur portefeuille en temps réel", () => {
  for (const table of ["hg_rooms", "hg_room_members", "hg_sponsor_requests", "hg_room_history", "hg_district_wallets"]) {
    assert.ok(client.includes('table: "' + table + '"'), "abonnement temps réel absent pour " + table);
  }
  assert.match(client, /sponsor_preview/);
  assert.match(client, /onSponsorsPrepared/);
  assert.match(client, /onDistrictWallet/);
  assert.match(client, /\.subscribe\(\(status\) =>/);
  assert.match(client, /"SUBSCRIBED"/);
  assert.match(client, /"CHANNEL_ERROR" \|\| status === "TIMED_OUT"/);
  assert.match(client, /removeChannel\(channel\)/);
});

test("seul le créateur publie l'état de jeu, sans publier les soldes privés", () => {
  assert.match(client, /if \(!session \|\| session\.role !== "organisateur"\) return;/);
  assert.match(client, /rpc\("update_hg_room_state"/);
  assert.match(schema, /where id=p_room_id and owner_id=auth\.uid\(\)/i);
  assert.match(sponsorship, /fundsByDistrict}', '\{\}'::jsonb, true/i);
  assert.match(sponsorship, /legacyReserve}', 'null'::jsonb, true/i);
});

test("les joueurs apportent leur tribut puis votent pour un représentant de leur district", async () => {
  const phase = await read("../../supabase/migrations/20261211061300_multiplayer_district_representatives.sql");
  assert.match(sponsorship, /set tribute = v_tribute, mentor_district = v_district/i);
  assert.match(client, /rpc\("submit_hg_tribute"/);
  assert.match(client, /rpc\("select_hg_district_representative"/);
  assert.match(client, /district_representative_vote/);
  assert.match(phase, /candidate\.mentor_district = v_member\.mentor_district/i);
  assert.match(phase, /row_number\(\) over \(partition by district order by votes desc, random\(\)\)/i);
});

test("le nombre de tributs multijoueur dépend des participants sans quota fixe ni tributs générés", () => {
  assert.match(client, /const humanTributes = humanMembers\.map/);
  assert.match(client, /tributes: humanTributes/);
  assert.doesNotMatch(client, /generateCreativeRoster/);
  assert.doesNotMatch(client, /game\.settings\.tributeLimit/);
  assert.match(page, /selectedCount >= 2 && selectedCount <= 48/);
  assert.match(page, /participants\.length < 2 \|\| participants\.length > 48/);
});

test("le jury donne des favoris différents selon les profils et un tirage aléatoire", async () => {
  assert.match(sponsorship, /private\.prepare_hg_sponsors/);
  assert.match(sponsorship, /total_votes', 100/i);
  assert.match(sponsorship, /random\(\)/i);
  assert.match(sponsorship, /biography/i);
  assert.match(sponsorship, /'percentage'/i);
  const phase = await read("../../supabase/migrations/20261211061300_multiplayer_district_representatives.sql");
  assert.match(phase, /random\(\) < 0\.30/);
  assert.match(phase, /'representatives', coalesce\(v_representative_summary/);
  assert.match(client, /sponsorPreview\.representatives/);
  assert.match(client, /multiplayer-favorites-list/);
  assert.match(client, /favorite\.percentage/);
  assert.match(page, /LANCER LE COMPTE À REBOURS/);
  assert.match(page, /kind: "multiplayer"/);
});

test("les budgets et sponsors sont propres à chaque district et privés pour les autres", () => {
  assert.match(sponsorship, /private\.is_hg_district_mentor/);
  assert.match(sponsorship, /using \(private\.is_hg_district_mentor\(room_id, district\)\)/i);
  assert.match(sponsorship, /sponsors jsonb not null default '\[\]'/i);
  assert.match(sponsorship, /balance = balance \+ v_budget/i);
  assert.match(sponsorship, /allocated_credits/i);
  assert.match(client, /PORTEFEUILLE PRIVÉ DU GROUPE/);
  assert.match(client, /districtWallet\.balance/);
  assert.match(sponsorLogic, /fundsByDistrict: chargeWallet && mentorFund/);
  assert.match(narrative, /origin === "multijoueur"\s*\? \{ \.\.\.createSponsorshipState/);
  assert.match(narrative, /nextState\.origin === "multijoueur"\s*\?\s*nextState/);
});

test("un district ne peut sponsoriser que ses tributs et les transferts croisés sont bloqués", () => {
  assert.match(sponsorship, /p_action <> 'cadeau'/);
  assert.match(sponsorship, /v_target_district <> v_member\.mentor_district/);
  assert.match(sponsorship, /Tu peux envoyer des colis uniquement aux tributs de ton propre district/i);
  assert.match(page, /Aucun transfert entre districts n'est autorisé/);
  assert.match(page, /chargeWallet: false/);
  assert.match(page, /request_hg_sponsor_action/);
});

test("les achats sont débités une seule fois sous verrou et les refus remboursent le groupe", () => {
  assert.match(sponsorship, /from public\.hg_district_wallets[\s\S]*?for update/i);
  assert.match(sponsorship, /reserved_credits/);
  assert.match(sponsorship, /balance = balance - v_cost/i);
  assert.match(sponsorship, /balance = balance \+ v_request\.reserved_credits/i);
  assert.match(sponsorship, /jsonb_build_array\(jsonb_build_object\(\s*'request_id'/);
  assert.match(client, /Partagé entre mentors/);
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

// Le registre Solo est restauré par useGamePersistence, séparément de la logique d’interface.
test("les joueurs et le créateur peuvent réutiliser les fiches Solo et la mort les archive", () => {
  assert.match(page, /availableSavedTributes=\{soloTributesForMultiplayer\}/);
  assert.match(persistence, /updateSavedSoloTributes\((?:restoredWithBiographies|resumedGame)\)/);
  assert.match(persistence, /sourceGame\.unassignedTributes/);
  assert.match(persistence, /removeTributesFromSoloRegistry/);
  assert.match(page, /retireMultiplayerTributeFromRoster/);
  assert.match(page, /RETIRED_PERSONAL_TRIBUTES_STORAGE_KEY/);
  assert.match(client, /selectableSavedTributes\.map\(\(tribute\)/);
  assert.match(client, /registerSavedTributeAsPlayer/);
  assert.match(client, /retiredMultiplayerIds\.has\(tribute\.id\)/);
  assert.match(client, /Tribut éliminé · conservé dans Commémoration/i);
});


test("les canaux Global et District sont persistants, sécurisés et réservés aux mentors réels", () => {
  assert.match(chatMigration, /create table if not exists public\.hg_room_messages/i);
  assert.match(chatMigration, /alter table public\.hg_room_messages enable row level security/i);
  assert.match(chatMigration, /channel in \('global', 'district'\)/i);
  assert.match(chatMigration, /member\.role in \('joueur', 'organisateur'\)/i);
  assert.match(chatMigration, /member\.mentor_district = hg_room_messages\.district/i);
  assert.match(chatMigration, /sender_id = \(select auth\.uid\(\)\)/i);
  assert.match(chatMigration, /revoke insert on public\.hg_room_messages from public, anon, authenticated/i);
  assert.match(chatMigration, /grant insert \(room_id, simulation_id, sender_id, sender_name, channel, district, body\)/i);
  assert.ok(chatMigration.includes("simulation_id text not null"));
  assert.ok(chatMigration.includes("p_simulation_id text"));
  assert.ok(chatMigration.includes("send_hg_room_message(uuid, text, text, text)"));
  assert.match(chatMigration, /create or replace function public\.send_hg_room_message/i);
  assert.match(chatMigration, /security invoker/i);
  assert.match(chatMigration, /alter publication supabase_realtime add table public\.hg_room_messages/i);
  assert.match(monitor, /table: "hg_room_messages"/);
  assert.match(monitor, /rpc\("send_hg_room_message"/);
  assert.match(page, /multiplayerSession=\{multiplayerSession\}/);
});

test("LIN GLOBAL est réservé au multijoueur et ne simule aucun mentor en Solo ou Créatif", () => {
  assert.ok(monitor.includes('{isMultiplayer && ('));
  assert.ok(monitor.includes('channelName="global"'));
  assert.ok(monitor.includes('simulation.origin === "multijoueur"'));
  assert.doesNotMatch(monitor, /createMentorProfiles|createMentorReply|buildMentorOpeningMessages|MENTORS SIMULÉS/);
  assert.ok(monitor.includes('channelName="district"'));
});


test("OBSERVATION ne divulgue pas le sac ni les paramètres privés du tribut", () => {
  assert.match(monitor, /PanemMentorObservation/);
  assert.doesNotMatch(monitor, /entry\.inventory|entry\.resources|entry\.equipment|entry\.needs|entry\.wounds|entry\.condition/);
  assert.match(commandModules, /Ce que les caméras ont vu/i);
  assert.match(commandModules, /ne révèle ni le sac/i);
  assert.match(commandModules, /simulation\.mentorStrategies/);
  assert.match(commandModules, /export function PanemMentorHealth/);
  assert.match(commandModules, /export function PanemMentorEquipment/);
  assert.match(commandModules, /export function PanemMentorArena/);
  assert.match(commandModules, /export function PanemMentorEvents/);
  assert.match(commandModules, /export function PanemMentorJournal/);
  assert.match(commandModules, /export function PanemMentorArchive/);
  assert.match(commandModules, /sponsorship\.deliveries/);
  assert.doesNotMatch(commandModules, /entry\.inventory|entry\.resources|entry\.equipment|entry\.needs|entry\.wounds/);
});

test("la doctrine est réservée au district du mentor et appliquée par la régie", () => {
  assert.match(strategyMigration, /create table if not exists public\.hg_mentor_strategy_requests/i);
  assert.match(strategyMigration, /enable row level security/i);
  assert.match(strategyMigration, /private\.can_read_hg_sponsor_request\(room_id, district\)/i);
  assert.match(strategyMigration, /v_member\.mentor_district/i);
  assert.match(strategyMigration, /r\.owner_id = auth\.uid\(\)/i);
  assert.match(strategyMigration, /request_hg_mentor_strategy/i);
  assert.match(strategyMigration, /resolve_hg_mentor_strategy_request/i);
  assert.match(strategyMigration, /alter publication supabase_realtime add table public\.hg_mentor_strategy_requests/i);
  assert.match(client, /table: "hg_mentor_strategy_requests"/);
  assert.match(page, /request_hg_mentor_strategy/);
  assert.match(page, /resolve_hg_mentor_strategy_request/);
  assert.match(narrative, /getMentorStrategyAffinity/);
  assert.match(narrative, /mentorStrategies\?\.\[String\(person\.district\)\]/);
});


test("la console de liaison affiche un état Supabase réel et le vocabulaire PANEM OS", () => {
  assert.match(client, /data-status=\{session \? "online" : client \? "ready" : isSupabaseConfigured\(\) \? "connecting" : "offline"\}/);
  assert.match(client, /LIAISON ÉTABLIE/);
  assert.match(client, /INITIALISATION/);
  assert.match(client, /HORS LIGNE/);
  assert.match(client, /PANEM OS · LIAISON INTERDISTRICT DU CAPITOLE/);
  assert.match(client, /Créer le salon/);
  assert.match(client, /Rejoindre le salon/);
  assert.doesNotMatch(client, /<strong>EN LIGNE<\/strong>/);
});
