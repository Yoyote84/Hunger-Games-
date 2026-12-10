"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createInitialGame, createMultiplayerRoomGame, GameMode, GameState, getGameStorageKey, registerPlayerTribute, STORAGE_KEY, Tribute, parseGame } from "@/lib/model";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { normalizePortraitsToSquare } from "@/lib/image";

export interface MultiplayerSession {
  client: SupabaseClient;
  roomId: string;
  code: string;
  role: "organisateur" | "joueur" | "spectateur";
  userId: string;
  mentorDistrict: number | null;
}
export interface SponsorRequest {
  id: string;
  user_id: string;
  district: number;
  action: "cadeau" | "transfert";
  payload: Record<string, unknown>;
  status?: "en_attente" | "accepte" | "refuse";
  result?: string | null;
  created_at?: string;
}
interface RoomMember {
  user_id: string;
  display_name: string;
  role: "organisateur" | "joueur" | "spectateur";
  mentor_district: number | null;
  tribute: Tribute | null;
}
interface ArchivedSimulation {
  id: string;
  simulation_id: string;
  room_name: string;
  winner_tribute_id: string | null;
  winner_name: string | null;
  day_count: number;
  event_count: number;
  tribute_count: number;
  completed_at: string;
}
interface Props {
  active: boolean;
  mode: GameMode;
  game: GameState;
  availableSavedTributes: Tribute[];
  onGameState: (game: GameState) => void;
  onSessionChange: (session: MultiplayerSession | null) => void;
  onMentorDistrict: (district: number | null) => void;
  onSponsorRequest: (request: SponsorRequest) => void;
  onPlayerTribute: (tribute: Tribute) => void;
  onOwnTribute: (tribute: Tribute | null) => void;
  onCreateTribute: () => void;
}

const SESSION_KEY = "hunger-games-multiplayer:room:v1";

function formatHistoryTimestamp(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date inconnue"
    : new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default function MultiplayerPanel({ active, mode, game, availableSavedTributes, onGameState, onSessionChange, onMentorDistrict, onSponsorRequest, onPlayerTribute, onOwnTribute, onCreateTribute }: Props) {
  const [client, setClient] = useState<SupabaseClient | null>(null);
  const [userId, setUserId] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [roomName, setRoomName] = useState("Les Jeux de Panem");
  const [roomCodeInput, setRoomCodeInput] = useState("");
  const [joinRole, setJoinRole] = useState<"joueur" | "spectateur">("joueur");
  const [selectedSavedTributeId, setSelectedSavedTributeId] = useState("");
  const [session, setSession] = useState<MultiplayerSession | null>(null);
  const [members, setMembers] = useState<RoomMember[]>([]);
  const [sponsorRequests, setSponsorRequests] = useState<SponsorRequest[]>([]);
  const [roomHistory, setRoomHistory] = useState<ArchivedSimulation[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const lastRemoteState = useRef("");
  const importedTributes = useRef(new Map<string, string>());
  const processedRequests = useRef(new Set<string>());
  const activeRoomId = session?.roomId ?? null;
  const callbacks = useRef({ onGameState, onSessionChange, onMentorDistrict, onSponsorRequest, onPlayerTribute, onOwnTribute });
  useEffect(() => { callbacks.current = { onGameState, onSessionChange, onMentorDistrict, onSponsorRequest, onPlayerTribute, onOwnTribute }; }, [onGameState, onSessionChange, onMentorDistrict, onSponsorRequest, onPlayerTribute, onOwnTribute]);
  useEffect(() => {
    importedTributes.current.clear();
    processedRequests.current.clear();
    setSelectedSavedTributeId("");
  }, [activeRoomId]);

  const refreshHistory = useCallback(async (supabase: SupabaseClient, roomId: string) => {
    const { data, error } = await supabase.from("hg_room_history")
      .select("id,simulation_id,room_name,winner_tribute_id,winner_name,day_count,event_count,tribute_count,completed_at")
      .eq("room_id", roomId)
      .order("completed_at", { ascending: false })
      .limit(30);
    if (error) {
      setMessage("Les archives de cette édition ne sont pas accessibles pour le moment.");
      return;
    }
    setRoomHistory((data ?? []) as ArchivedSimulation[]);
  }, []);

  const refreshMembers = useCallback(async (supabase: SupabaseClient, roomId: string, owner: boolean) => {
    const { data, error } = await supabase.from("hg_room_members")
      .select("user_id,display_name,role,mentor_district,tribute,joined_at")
      .eq("room_id", roomId).order("joined_at", { ascending: true });
    if (error) { setMessage("Le registre des citoyens reliés à cette édition est indisponible."); return; }
    const rows = (data ?? []) as RoomMember[];
    setMembers(rows);
    if (owner) {
      for (const member of rows) {
        if (!member.tribute) continue;
        const squareTribute = await normalizePortraitsToSquare(member.tribute);
        const signature = JSON.stringify(squareTribute);
        if (importedTributes.current.get(member.user_id) !== signature) {
          importedTributes.current.set(member.user_id, signature);
          callbacks.current.onPlayerTribute(squareTribute);
        }
      }
    }
    const mine = rows.find((member) => member.user_id === userId);
    const ownTribute = mine?.role === "joueur" && mine.tribute
      ? await normalizePortraitsToSquare(mine.tribute)
      : null;
    callbacks.current.onOwnTribute(ownTribute);
    if (mine?.mentor_district) callbacks.current.onMentorDistrict(mine.mentor_district);
    const { data: requests } = await supabase.from("hg_sponsor_requests")
      .select("id,user_id,district,action,payload,status,result,created_at")
      .eq("room_id", roomId).order("created_at", { ascending: false }).limit(8);
    const requestRows = (requests ?? []) as SponsorRequest[];
    setSponsorRequests(requestRows);
    if (owner) requestRows.filter((request) => request.status === "en_attente").reverse().forEach((request) => {
      if (!processedRequests.current.has(request.id)) {
        processedRequests.current.add(request.id);
        callbacks.current.onSponsorRequest(request);
      }
    });
    await refreshHistory(supabase, roomId);
  }, [userId, refreshHistory]);

  const restoreRoom = useCallback(async (supabase: SupabaseClient, uid: string) => {
    const saved = window.localStorage.getItem(SESSION_KEY);
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved) as { roomId: string; code: string };
      const { data: room, error: roomError } = await supabase.from("hg_rooms").select("id,code,state,owner_id").eq("id", parsed.roomId).single();
      if (roomError || !room) return;
      const { data: member, error: memberError } = await supabase.from("hg_room_members")
        .select("role,mentor_district").eq("room_id", parsed.roomId).eq("user_id", uid).single();
      if (memberError || !member) return;
      const restored: MultiplayerSession = { client: supabase, roomId: room.id, code: room.code, role: member.role, userId: uid, mentorDistrict: member.mentor_district };
      setSession(restored);
      callbacks.current.onSessionChange(restored);
      const restoredGame = await normalizePortraitsToSquare(parseGame(room.state));
      lastRemoteState.current = JSON.stringify(room.state);
      callbacks.current.onGameState(restoredGame);
      callbacks.current.onMentorDistrict(member.mentor_district);
      await refreshMembers(supabase, room.id, restored.role === "organisateur");
    } catch { window.localStorage.removeItem(SESSION_KEY); }
  }, [refreshMembers]);

  useEffect(() => {
    if (mode !== "solo" || !session) return;

    // Le changement de mode détache cet appareil, sans supprimer le membre ni la salle distante.
    try {
      const soloGame = window.localStorage.getItem(STORAGE_KEY);
      const restoredSolo = soloGame ? parseGame(JSON.parse(soloGame)) : createInitialGame();
      void normalizePortraitsToSquare(restoredSolo).then(callbacks.current.onGameState);
    } catch {
      callbacks.current.onGameState(createInitialGame());
    }
    window.localStorage.removeItem(SESSION_KEY);
    const roomStorageKey = getGameStorageKey("multijoueur", session.roomId);
    if (roomStorageKey) window.localStorage.removeItem(roomStorageKey);
    setSession(null);
    setMembers([]);
    setSponsorRequests([]);
    setRoomHistory([]);
    onSessionChange(null);
    onMentorDistrict(null);
    onOwnTribute(null);
    setMessage("Mode solo activé. La salle " + session.code + " et son historique sont conservés ; rejoins-la à nouveau avec son code.");
  }, [mode, session]);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    let cancelled = false;
    const initialize = async () => {
      try {
        const supabase = getSupabaseClient();
        let { data: { session: authSession }, error } = await supabase.auth.getSession();
        if (error) throw error;
        if (!authSession) {
          const result = await supabase.auth.signInAnonymously();
          if (result.error) throw result.error;
          authSession = result.data.session;
        }
        if (!authSession || cancelled) return;
        setClient(supabase);
        setUserId(authSession.user.id);
        await restoreRoom(supabase, authSession.user.id);
      } catch (error) {
        if (!cancelled) setMessage("Le canal national n'est pas accessible pour le moment.");
      }
    };
    void initialize();
    return () => { cancelled = true; };
  }, [restoreRoom]);

  const activateRoom = useCallback(async (supabase: SupabaseClient, result: Record<string, unknown>) => {
    const roomId = String(result.room_id ?? "");
    const code = String(result.code ?? "");
    const role = String(result.role ?? "joueur") as MultiplayerSession["role"];
    const uid = String(result.user_id ?? userId);
    const mentorDistrict = result.mentor_district === null || result.mentor_district === undefined ? null : Number(result.mentor_district);
    if (!roomId || !code) throw new Error("Le serveur n'a pas renvoyé le code de partie.");
    const { data: room, error } = await supabase.from("hg_rooms").select("state").eq("id", roomId).single();
    if (error) throw error;
    const next: MultiplayerSession = { client: supabase, roomId, code, role, userId: uid, mentorDistrict };
    setSession(next);
    callbacks.current.onSessionChange(next);
    const joinedGame = await normalizePortraitsToSquare(parseGame(room.state));
    lastRemoteState.current = JSON.stringify(room.state);
    callbacks.current.onGameState(joinedGame);
    callbacks.current.onMentorDistrict(mentorDistrict);
    window.localStorage.setItem(SESSION_KEY, JSON.stringify({ roomId, code }));
    await refreshMembers(supabase, roomId, role === "organisateur");
    setMessage(role === "organisateur" ? "Édition ouverte. Le code est prêt à être transmis." : "Transmission établie. Tu es relié à cette édition.");
  }, [refreshMembers, userId]);

  async function createRoom(event: FormEvent) {
    event.preventDefault();
    if (!client || busy) return;
    setBusy(true);
    try {
      const initialRoomState = createMultiplayerRoomGame();
      const { data, error } = await client.rpc("create_hg_room", { p_name: roomName, p_state: initialRoomState, p_display_name: displayName || "Organisateur" });
      if (error) throw error;
      await activateRoom(client, data as Record<string, unknown>);
    } catch { setMessage("L'ouverture de cette édition a échoué. Vérifie les informations saisies et réessaie."); }
    finally { setBusy(false); }
  }

  async function joinRoom(event: FormEvent) {
    event.preventDefault();
    if (!client || busy) return;
    setBusy(true);
    try {
      const { data, error } = await client.rpc("join_hg_room", { p_code: roomCodeInput.trim().toUpperCase(), p_display_name: displayName || "Invité", p_role: joinRole });
      if (error) throw error;
      await activateRoom(client, data as Record<string, unknown>);
    } catch { setMessage("Impossible de rejoindre cette édition. Vérifie le code de transmission."); }
    finally { setBusy(false); }
  }

  useEffect(() => {
    if (!session) return;
    const channel = session.client.channel("hg-room-" + session.roomId)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "hg_rooms", filter: "id=eq." + session.roomId }, (payload) => {
        const state = (payload.new as { state?: unknown }).state;
        if (state && JSON.stringify(state) !== lastRemoteState.current) {
          lastRemoteState.current = JSON.stringify(state);
          void normalizePortraitsToSquare(parseGame(state)).then(callbacks.current.onGameState);
        }
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "hg_room_members", filter: "room_id=eq." + session.roomId }, () => {
        void refreshMembers(session.client, session.roomId, session.role === "organisateur");
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "hg_sponsor_requests", filter: "room_id=eq." + session.roomId }, (payload) => {
        const request = payload.new as SponsorRequest;
        setSponsorRequests((current) => [request, ...current.filter((entry) => entry.id !== request.id)].slice(0, 8));
        if (session.role === "organisateur" && !processedRequests.current.has(request.id)) {
          processedRequests.current.add(request.id);
          callbacks.current.onSponsorRequest(request);
        }
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "hg_sponsor_requests", filter: "room_id=eq." + session.roomId }, (payload) => {
        const request = payload.new as SponsorRequest;
        setSponsorRequests((current) => [request, ...current.filter((entry) => entry.id !== request.id)].slice(0, 8));
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "hg_room_history", filter: "room_id=eq." + session.roomId }, (payload) => {
        const archived = payload.new as ArchivedSimulation;
        setRoomHistory((current) => [archived, ...current.filter((entry) => entry.id !== archived.id)]
          .sort((a, b) => Date.parse(b.completed_at) - Date.parse(a.completed_at))
          .slice(0, 30));
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED") setMessage("Liaison Panem établie.");
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") setMessage("Le signal de la transmission est interrompu. La régie tente de rétablir la liaison.");
      });
    return () => { void session.client.removeChannel(channel); };
  }, [session, refreshMembers]);

  useEffect(() => {
    if (!session || session.role !== "organisateur") return;
    const serialized = JSON.stringify(game);
    if (!serialized || serialized === lastRemoteState.current) return;
    const timer = window.setTimeout(async () => {
      const { error } = await session.client.rpc("update_hg_room_state", { p_room_id: session.roomId, p_state: game });
      if (error) setMessage("La mise à jour du direct a échoué. Réessaie dans un instant.");
      else lastRemoteState.current = serialized;
    }, 500);
    return () => window.clearTimeout(timer);
  }, [game, session]);

  async function registerSavedTributeAsPlayer() {
    if (!session || session.role !== "joueur" || busy) return;
    if (game.simulation) {
      setMessage("Les inscriptions sont fermées : les Jeux ont déjà commencé.");
      return;
    }
    const selected = selectableSavedTributes.find((tribute) => tribute.id === selectedSavedTributeId);
    if (!selected) {
      setMessage("Choisis d'abord un personnage dans ton registre Solo.");
      return;
    }
    setBusy(true);
    try {
      const tribute = { ...selected, selectedForGame: true };
      const { error } = await session.client.rpc("submit_hg_tribute", {
        p_room_id: session.roomId,
        p_tribute: tribute
      });
      if (error) throw error;
      callbacks.current.onOwnTribute(tribute);
      setMessage("« " + tribute.name + " » est inscrit dans cette édition. La fiche d'origine reste intacte dans ton registre Solo.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Impossible d'inscrire ce personnage Solo dans l'édition.");
    } finally {
      setBusy(false);
    }
  }

  function addSavedTributeToRoster() {
    if (!session || session.role !== "organisateur") return;
    if (game.simulation) {
      setMessage("Le roster est verrouillé : les Jeux ont déjà commencé.");
      return;
    }
    const selected = selectableSavedTributes.find((tribute) => tribute.id === selectedSavedTributeId);
    if (!selected) {
      setMessage("Choisis d'abord un personnage dans ton registre Solo.");
      return;
    }
    try {
      const next = registerPlayerTribute(game, { ...selected, selectedForGame: true });
      callbacks.current.onGameState(next);
      setMessage("« " + selected.name + " » a été ajouté au roster. La fiche d'origine reste intacte dans ton registre Solo.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Impossible d'ajouter ce personnage au roster.");
    }
  }

  async function leaveRoom() {
    if (!session) return;
    const wasOrganizer = session.role === "organisateur";
    // L'organisateur peut détacher cet appareil sans supprimer son adhésion ni l'historique :
    // il pourra rejoindre le même code plus tard et retrouver son rôle.
    if (!wasOrganizer) {
      const { error } = await session.client.rpc("leave_hg_room", { p_room_id: session.roomId });
      if (error) { setMessage("Impossible de quitter cette édition pour le moment."); return; }
    }

    // Le jeu hors ligne reste isolé de l'état partagé de cette salle.
    try {
      const localGame = window.localStorage.getItem(STORAGE_KEY);
      const restoredSolo = localGame ? parseGame(JSON.parse(localGame)) : createInitialGame();
      callbacks.current.onGameState(await normalizePortraitsToSquare(restoredSolo));
    } catch {
      callbacks.current.onGameState(createInitialGame());
    }
    window.localStorage.removeItem(SESSION_KEY);
    const roomStorageKey = getGameStorageKey("multijoueur", session.roomId);
    if (roomStorageKey) window.localStorage.removeItem(roomStorageKey);
    setSession(null); setMembers([]); setSponsorRequests([]); setRoomHistory([]);
    onSessionChange(null); onMentorDistrict(null); onOwnTribute(null);
    setMessage(wasOrganizer
      ? "Cette édition et ses archives sont conservées sous le code " + session.code + ". Tu peux ouvrir une autre édition ou retrouver cette transmission avec ce code."
      : "Tu as quitté cette session sur cet appareil.");
  }

  const ownMember = session ? members.find((member) => member.user_id === session.userId) : undefined;
  const retiredMultiplayerIds = new Set(game.retiredMultiplayerTributeIds);
  const selectableSavedTributes = availableSavedTributes.filter((tribute) => !retiredMultiplayerIds.has(tribute.id));
  const ownMemberTributeRetired = Boolean(ownMember?.tribute && retiredMultiplayerIds.has(ownMember.tribute.id));
  const ownActiveTribute = ownMember?.tribute && !ownMemberTributeRetired ? ownMember.tribute : null;
  const archiveStats = roomHistory.reduce((totals, record) => ({
    tributeCount: totals.tributeCount + record.tribute_count,
    eventCount: totals.eventCount + record.event_count,
    dayCount: totals.dayCount + record.day_count
  }), { tributeCount: 0, eventCount: 0, dayCount: 0 });
  const winnerTotals = new Map<string, { id: string; name: string; wins: number }>();
  roomHistory.forEach((record) => {
    if (!record.winner_tribute_id || !record.winner_name) return;
    const existing = winnerTotals.get(record.winner_tribute_id);
    if (existing) existing.wins += 1;
    else winnerTotals.set(record.winner_tribute_id, {
      id: record.winner_tribute_id,
      name: record.winner_name,
      wins: 1
    });
  });
  const winnerRanking = Array.from(winnerTotals.values())
    .sort((a, b) => b.wins - a.wins || a.name.localeCompare(b.name, "fr"))
    .slice(0, 5);

  if (!isSupabaseConfigured()) return <section className="content multiplayer-content" hidden={!active}>
    <div className="national-switchboard" aria-label="Réseau national de Panem">
      <video className="national-switchboard-static" src="/media/panem/crt-static.mp4" autoPlay loop muted playsInline preload="metadata" aria-hidden="true" />
      <div className="national-switchboard-brand"><span>SYSTÈME CENTRAL DU CAPITOLE</span><strong>RÉSEAU NATIONAL</strong><small>LIAISON DES DOUZE DISTRICTS</small></div>
      <div className="national-switchboard-core"><span>LIAISON EN ATTENTE</span><strong>PANEM</strong><small>CONNEXION AU RÉSEAU INDISPONIBLE</small></div>
      <div className="national-switchboard-lights"><i /><i /><i /><span>PORT 05</span><b>HORS LIGNE</b></div>
    </div>
    <section className="network-access-board">
      <span className="eyebrow">LIAISON ENTRE DISTRICTS</span><h2>Le réseau de Panem attend sa liaison.</h2>
      <p>La liaison réseau est indisponible sur cette installation. La création et la synchronisation des éditions partagées ne peuvent pas encore être ouvertes depuis ce canal.</p>
    </section>
  </section>;

  return <section className="content multiplayer-content" hidden={!active}>
    <div className="national-switchboard" aria-label="Réseau national de Panem">
      <video className="national-switchboard-static" src="/media/panem/crt-static.mp4" autoPlay loop muted playsInline preload="metadata" aria-hidden="true" />
      <div className="national-switchboard-brand"><span>SYSTÈME CENTRAL DU CAPITOLE</span><strong>RÉSEAU NATIONAL</strong><small>LIAISON DES DOUZE DISTRICTS</small></div>
      <div className="national-switchboard-core"><span>{session ? "CODE DE SESSION" : "LIAISON EN ATTENTE"}</span><strong>{session?.code ?? "PANEM"}</strong><small>{session ? members.length + " membre(s) relié(s)" : "OUVRIR OU REJOINDRE UNE ÉDITION"}</small></div>
      <div className="national-switchboard-lights"><i /><i /><i /><span>PORT 05</span><b>EN LIGNE</b></div>
    </div>
    <header className="network-station-heading"><div><span className="eyebrow">PORT 05 · LIAISONS INTERRÉGIONALES</span><h1>Le réseau <em>national.</em></h1><p>Une liaison commune relie l’organisateur, les tributs, les mentors et les observateurs.</p></div><div className="network-station-seal"><span>05</span><small>RÉSEAU<br />PANEM</small></div></header>
    {!session ? <>
      <section className="network-access-board">
        <span className="eyebrow">IDENTITÉ DU CITOYEN</span><label className="multiplayer-field">Nom de transmission<input value={displayName} onChange={(e)=>setDisplayName(e.target.value)} maxLength={32} placeholder="Ton pseudo" /></label>
        <div className="network-control-bank">
          <form className="network-control-module network-open-module" onSubmit={createRoom}><h2>Ouvrir une édition</h2><label className="multiplayer-field">Nom de l’édition<input value={roomName} onChange={(e)=>setRoomName(e.target.value)} maxLength={60}/></label><button className="button button-primary" disabled={!client||busy}>Émettre le code de transmission</button></form>
          <form className="network-control-module network-join-module" onSubmit={joinRoom}><h2>Rejoindre une édition</h2><label className="multiplayer-field">Code de transmission<input value={roomCodeInput} onChange={(e)=>setRoomCodeInput(e.target.value.toUpperCase().slice(0,6))} maxLength={6} placeholder="ABC123"/></label><label className="multiplayer-field">Statut dans l’édition<select value={joinRole} onChange={(e)=>setJoinRole(e.target.value as "joueur"|"spectateur")}><option value="joueur">Tribut / mentor</option><option value="spectateur">Observateur</option></select></label><button className="button button-outline" disabled={!client||busy||roomCodeInput.trim().length!==6}>Rejoindre</button></form>
        </div>
      </section>
    </> : <>
      <section className="network-session-board">
        <div className="network-session-heading"><div><span className="eyebrow">CODE DE SESSION · {session.role.toUpperCase()}</span><h2>{session.code}</h2><p>Ce code relie les districts à la même arène.</p></div><button className="button button-outline" onClick={()=>void navigator.clipboard?.writeText(session.code)}>Copier le signal</button></div>
        <div className="multiplayer-room-meta"><span>{members.length} citoyen(s) relié(s) au réseau</span><span>{game.tributes.filter((tribute) => tribute.selectedForGame && tribute.name.trim()).length} tribut(s) enregistrés pour l’arène</span><span>{session.role==="organisateur"?"Tu assures la régie de cette édition.":session.role==="joueur"?"Tu présentes ton tribut et participes comme mentor.":"Tu observes la transmission."}</span></div>
        <div className="network-member-frequency-list">{members.map((member)=><div className="multiplayer-member" key={member.user_id}><span className="multiplayer-member-mark">{member.role==="organisateur"?"O":member.role==="joueur"?"M":"S"}</span><div><strong>{member.display_name}</strong><small>{member.role==="organisateur"?"Régie du Capitole":member.role==="joueur"?"Tribut / mentor":"Observateur"}{member.mentor_district?" · Mentor du District "+member.mentor_district:""}</small></div>{member.tribute&&<b>{member.tribute.name}{retiredMultiplayerIds.has(member.tribute.id)?" · ÉLIMINÉ":""}</b>}</div>)}</div>
        {sponsorRequests.filter((request)=>session.role==="organisateur"||request.user_id===session.userId).length>0 && <div className="multiplayer-requests"><h3>Demandes de parachutage</h3>{sponsorRequests.filter((request)=>session.role==="organisateur"||request.user_id===session.userId).slice(0,5).map((request)=><div className="multiplayer-request" key={request.id}><strong>{request.action==="cadeau"?"Parachute demandé":"Transfert demandé"} · District {request.district}</strong><small>{request.status==="accepte"?"Validé":request.status==="refuse"?"Refusé":"En attente de l'organisateur"}{request.result?" · "+request.result:""}</small></div>)}</div>}
        <section className="multiplayer-history" aria-labelledby="multiplayer-history-title">
          <div className="multiplayer-history-heading">
            <div><span className="eyebrow">ARCHIVES DES ÉDITIONS</span><h3 id="multiplayer-history-title">Historique des éditions</h3></div>
            <span className="multiplayer-history-count">{roomHistory.length} / 30</span>
          </div>
          {roomHistory.length === 0 ? (
            <p className="multiplayer-history-empty">Aucune édition terminée pour le moment. Les résultats seront conservés ici après la cérémonie de clôture.</p>
          ) : (
            <>
              <div className="multiplayer-history-stats">
                <div><strong>{roomHistory.length}</strong><small>Éditions archivées</small></div>
                <div><strong>{archiveStats.tributeCount}</strong><small>Inscriptions cumulées</small></div>
                <div><strong>{archiveStats.eventCount}</strong><small>Événements cumulés</small></div>
              </div>
              <section className="multiplayer-winner-ranking" aria-labelledby="multiplayer-winner-ranking-title">
                <h4 id="multiplayer-winner-ranking-title">Palmarès · 30 dernières éditions</h4>
                {winnerRanking.length === 0 ? (
                  <p className="multiplayer-history-empty">Les vainqueurs apparaîtront ici après la première édition archivée.</p>
                ) : (
                  <ol>
                    {winnerRanking.map((winner, index) => (
                      <li key={winner.id}>
                        <span className="multiplayer-ranking-position">{index + 1}</span>
                        <strong>{winner.name}</strong>
                        <small>{winner.wins} victoire(s)</small>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
              <ol className="multiplayer-history-list">
              {roomHistory.map((record) => (
                <li key={record.id}>
                  <article className="multiplayer-history-item">
                    <div className="multiplayer-history-item-top">
                      <strong>{record.room_name}</strong>
                      <time dateTime={record.completed_at}>{formatHistoryTimestamp(record.completed_at)}</time>
                    </div>
                    <p>{record.winner_name ? "Vainqueur : " + record.winner_name : "Aucun vainqueur enregistré"}</p>
                    <small>{record.tribute_count} tribut(s) · {record.day_count} jour(s) · {record.event_count} événement(s)</small>
                  </article>
                </li>
              ))}
              </ol>
            </>
          )}
        </section>
        {session.role === "joueur" && <div className="multiplayer-tribute-form">
          <h3>{ownActiveTribute ? "Ton personnage est inscrit" : "Choisis ton personnage"}</h3>
          <p>Tu peux réutiliser une fiche du registre Solo — personnage du district ou tribut en réserve. Tant qu'il survit, l'original reste dans Solo ; s'il meurt en Multijoueur, il est retiré définitivement des registres et conservé dans Commémoration.</p>
          {ownActiveTribute && <p className="multiplayer-message" role="status">Personnage actuellement inscrit : <strong>{ownActiveTribute.name}</strong>.</p>}
          {ownMemberTributeRetired && <p className="multiplayer-message" role="status">« {ownMember?.tribute?.name} » a été éliminé. Il ne peut plus être réinscrit ; son dossier est conservé dans Commémoration.</p>}
          {game.simulation ? <p className="multiplayer-message" role="status">Les inscriptions sont fermées : les Jeux ont déjà commencé.</p> : <>
            {selectableSavedTributes.length > 0 ? <>
              <label className="multiplayer-field">Personnage enregistré dans Solo
                <select value={selectedSavedTributeId} onChange={(event) => setSelectedSavedTributeId(event.target.value)} disabled={busy}>
                  <option value="">Choisir un personnage…</option>
                  {selectableSavedTributes.map((tribute) => <option value={tribute.id} key={tribute.id}>{tribute.name} · District {tribute.district}</option>)}
                </select>
              </label>
              <button className="button button-outline" type="button" onClick={() => void registerSavedTributeAsPlayer()} disabled={busy || !selectedSavedTributeId}>Inscrire ce personnage Solo</button>
            </> : <p className="multiplayer-message">Aucun personnage n'est encore enregistré dans ton Solo. Tu peux en créer un ci-dessous.</p>}
            <button className="button button-primary" type="button" onClick={onCreateTribute}>{ownActiveTribute ? "Modifier mon personnage" : "Créer un nouveau personnage"}</button>
          </>}
        </div>}
        {session.role === "organisateur" && <div className="multiplayer-tribute-form">
          <h3>Compléter le roster depuis Solo</h3>
          <p>Ajoute à cette édition des personnages de ton registre Solo ou de ta réserve. Leur mort est définitive : le personnage disparaît du roster et de Solo, puis rejoint Commémoration.</p>
          {game.simulation ? <p className="multiplayer-message" role="status">Le roster est verrouillé : les Jeux ont déjà commencé.</p> : selectableSavedTributes.length > 0 ? <>
            <label className="multiplayer-field">Personnage à ajouter
              <select value={selectedSavedTributeId} onChange={(event) => setSelectedSavedTributeId(event.target.value)}>
                <option value="">Choisir un personnage…</option>
                {selectableSavedTributes.map((tribute) => <option value={tribute.id} key={tribute.id}>{tribute.name} · District {tribute.district}</option>)}
              </select>
            </label>
            <button className="button button-outline" type="button" onClick={addSavedTributeToRoster} disabled={!selectedSavedTributeId}>Ajouter au roster de l'édition</button>
          </> : <p className="multiplayer-message">Aucun personnage n'est enregistré dans ton Solo pour le moment.</p>}
          <p className="multiplayer-message">Tu assures la régie de cette édition. Tu peux la mettre de côté sans supprimer la salle ni son historique.</p>
          <button className="button button-outline" onClick={()=>void leaveRoom()}>Interrompre cette liaison (archives conservées)</button>
        </div>}
        {session.role !== "organisateur" && <button className="text-button multiplayer-leave" onClick={()=>void leaveRoom()}>Quitter cette partie sur cet appareil</button>}
      </section>
    </>}
    {message&&<p className="multiplayer-message" role="status">{message}</p>}
  </section>;
}
