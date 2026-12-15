"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createInitialGame, createMultiplayerRoomGame, GameMode, GameState, getGameStorageKey, STORAGE_KEY, Tribute, parseGame } from "@/lib/model";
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
  reserved_credits?: number;
}
export interface MentorStrategyRequest {
  id: string;
  user_id: string;
  district: number;
  strategy: "equilibree" | "prudente" | "discrete" | "diplomate" | "opportuniste" | "offensive";
  status?: "en_attente" | "accepte" | "refuse";
  result?: string | null;
  created_at?: string;
}
export interface MentorActionRequest {
  id: string;
  user_id: string;
  district: number;
  action: "use" | "equip" | "unequip";
  payload: Record<string, unknown>;
  status?: "en_attente" | "accepte" | "refuse";
  result?: string | null;
  created_at?: string;
}
export interface SponsorPreview {
  prepared: boolean;
  prepared_at?: string;
  total_votes: number;
  representatives?: Array<{ tribute_id: string; name: string; district: number; votes: number }>;
  favorites: Array<{ tribute_id: string; name: string; district: number; votes: number; percentage: number }>;
}
export interface SponsorDistrictWallet {
  room_id: string;
  district: number;
  balance: number;
  total_received: number;
  total_spent: number;
  sponsors: Array<{ name: string; focus: string; tribute_id: string; allocated_credits: number }>;
  inventory: Array<{ request_id: string; tribute_id: string; gift_id: string; cost: number; status: string }>;
  last_funding_day: number;
}
interface RoomMember {
  user_id: string;
  display_name: string;
  role: "organisateur" | "joueur" | "spectateur";
  mentor_district: number | null;
  tribute: Tribute | null;
  district_representative_vote: string | null;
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
  onMentorStrategyRequest: (request: MentorStrategyRequest) => void;
  onMentorActionRequest: (request: MentorActionRequest) => void;
  onPlayerTribute: (tribute: Tribute) => void;
  onOwnTribute: (tribute: Tribute | null) => void;
  onDistrictWallet: (wallet: SponsorDistrictWallet | null) => void;
  onSponsorsPrepared: (prepared: boolean) => void;
  onCreateTribute: () => void;
}

const SESSION_KEY = "hunger-games-multiplayer:room:v1";

function formatHistoryTimestamp(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date inconnue"
    : new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default function MultiplayerPanel({ active, mode, game, availableSavedTributes, onGameState, onSessionChange, onMentorDistrict, onSponsorRequest, onMentorStrategyRequest, onMentorActionRequest, onPlayerTribute, onOwnTribute, onDistrictWallet, onSponsorsPrepared, onCreateTribute }: Props) {
  const [client, setClient] = useState<SupabaseClient | null>(null);
  const [userId, setUserId] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [roomName, setRoomName] = useState("Les Jeux de Panem");
  const [roomCodeInput, setRoomCodeInput] = useState("");
  const [selectedSavedTributeId, setSelectedSavedTributeId] = useState("");
  const [selectedRepresentativeId, setSelectedRepresentativeId] = useState("");
  const [session, setSession] = useState<MultiplayerSession | null>(null);
  const [members, setMembers] = useState<RoomMember[]>([]);
  const [sponsorRequests, setSponsorRequests] = useState<SponsorRequest[]>([]);
  const [sponsorPreview, setSponsorPreview] = useState<SponsorPreview | null>(null);
  const [districtWallet, setDistrictWallet] = useState<SponsorDistrictWallet | null>(null);
  const [preparingSponsors, setPreparingSponsors] = useState(false);
  const [roomHistory, setRoomHistory] = useState<ArchivedSimulation[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const lastRemoteState = useRef("");
  const importedTributes = useRef(new Map<string, string>());
  const processedRequests = useRef(new Set<string>());
  const processedStrategyRequests = useRef(new Set<string>());
  const processedMentorActionRequests = useRef(new Set<string>());
  const activeRoomId = session?.roomId ?? null;
  const callbacks = useRef({ onGameState, onSessionChange, onMentorDistrict, onSponsorRequest, onMentorStrategyRequest, onMentorActionRequest, onPlayerTribute, onOwnTribute, onDistrictWallet, onSponsorsPrepared });
  useEffect(() => { callbacks.current = { onGameState, onSessionChange, onMentorDistrict, onSponsorRequest, onMentorStrategyRequest, onMentorActionRequest, onPlayerTribute, onOwnTribute, onDistrictWallet, onSponsorsPrepared }; }, [onGameState, onSessionChange, onMentorDistrict, onSponsorRequest, onMentorStrategyRequest, onMentorActionRequest, onPlayerTribute, onOwnTribute, onDistrictWallet, onSponsorsPrepared]);
  useEffect(() => {
    importedTributes.current.clear();
    processedRequests.current.clear();
    processedStrategyRequests.current.clear();
    processedMentorActionRequests.current.clear();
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

  const refreshDistrictWallet = useCallback(async (supabase: SupabaseClient, roomId: string, district: number | null) => {
    if (!district) {
      setDistrictWallet(null);
      callbacks.current.onDistrictWallet(null);
      return;
    }
    const { data, error } = await supabase.from("hg_district_wallets")
      .select("room_id,district,balance,total_received,total_spent,sponsors,inventory,last_funding_day")
      .eq("room_id", roomId).eq("district", district).maybeSingle();
    if (error) {
      setMessage("Le portefeuille partagé du district n'est pas accessible pour le moment.");
      return;
    }
    const wallet = data as SponsorDistrictWallet | null;
    setDistrictWallet(wallet);
    callbacks.current.onDistrictWallet(wallet);
  }, []);

  const refreshMembers = useCallback(async (supabase: SupabaseClient, roomId: string, owner: boolean) => {
    const { data, error } = await supabase.from("hg_room_members")
      .select("user_id,display_name,role,mentor_district,tribute,district_representative_vote,joined_at")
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
    const isMentor = mine?.role === "joueur" || mine?.role === "organisateur";
    const ownTribute = isMentor && mine?.tribute
      ? await normalizePortraitsToSquare(mine.tribute)
      : null;
    const districtCandidate = isMentor && mine?.mentor_district !== null && mine?.mentor_district !== undefined
      ? Number(mine.mentor_district)
      : null;
    const ownDistrict = districtCandidate !== null && Number.isInteger(districtCandidate) && districtCandidate >= 1 && districtCandidate <= 12
      ? districtCandidate
      : null;
    callbacks.current.onOwnTribute(ownTribute);
    callbacks.current.onMentorDistrict(ownDistrict);
    setSession((current) => current && current.roomId === roomId
      ? { ...current, mentorDistrict: ownDistrict }
      : current);
    await refreshDistrictWallet(supabase, roomId, ownDistrict);

    const { data: requests } = await supabase.from("hg_sponsor_requests")
      .select("id,user_id,district,action,payload,status,result,created_at,reserved_credits")
      .eq("room_id", roomId).order("created_at", { ascending: false }).limit(30);
    const requestRows = (requests ?? []) as SponsorRequest[];
    setSponsorRequests(requestRows);
    if (owner) requestRows.filter((request) => request.status === "en_attente").reverse().forEach((request) => {
      if (!processedRequests.current.has(request.id)) {
        processedRequests.current.add(request.id);
        callbacks.current.onSponsorRequest(request);
      }
    });
    await refreshHistory(supabase, roomId);
  }, [userId, refreshHistory, refreshDistrictWallet]);

  const restoreRoom = useCallback(async (supabase: SupabaseClient, uid: string) => {
    const saved = window.localStorage.getItem(SESSION_KEY);
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved) as { roomId: string; code: string };
      const { data: room, error: roomError } = await supabase.from("hg_rooms").select("id,code,state,owner_id,sponsor_preview").eq("id", parsed.roomId).single();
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
      const restoredPreview = room.sponsor_preview as SponsorPreview | null;
      setSponsorPreview(restoredPreview?.prepared ? restoredPreview : null);
      callbacks.current.onSponsorsPrepared(Boolean(restoredPreview?.prepared));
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
    setSponsorPreview(null);
    setDistrictWallet(null);
    onSponsorsPrepared(false);
    onDistrictWallet(null);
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
    const { data: room, error } = await supabase.from("hg_rooms").select("state,sponsor_preview").eq("id", roomId).single();
    if (error) throw error;
    const next: MultiplayerSession = { client: supabase, roomId, code, role, userId: uid, mentorDistrict };
    setSession(next);
    callbacks.current.onSessionChange(next);
    const joinedGame = await normalizePortraitsToSquare(parseGame(room.state));
    lastRemoteState.current = JSON.stringify(room.state);
    callbacks.current.onGameState(joinedGame);
    callbacks.current.onMentorDistrict(mentorDistrict);
    const preview = room.sponsor_preview as SponsorPreview | null;
    setSponsorPreview(preview?.prepared ? preview : null);
    callbacks.current.onSponsorsPrepared(Boolean(preview?.prepared));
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
      const { data, error } = await client.rpc("join_hg_room", { p_code: roomCodeInput.trim().toUpperCase(), p_display_name: displayName || "Invité", p_role: "joueur" });
      if (error) throw error;
      await activateRoom(client, data as Record<string, unknown>);
    } catch { setMessage("Impossible de rejoindre cette édition. Vérifie le code de transmission."); }
    finally { setBusy(false); }
  }

  useEffect(() => {
    if (!session) return;
    const channel = session.client.channel("hg-room-" + session.roomId)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "hg_rooms", filter: "id=eq." + session.roomId }, (payload) => {
        const nextRoom = payload.new as { state?: unknown; sponsor_preview?: SponsorPreview | null };
        const state = nextRoom.state;
        if (state && JSON.stringify(state) !== lastRemoteState.current) {
          lastRemoteState.current = JSON.stringify(state);
          void normalizePortraitsToSquare(parseGame(state)).then(callbacks.current.onGameState);
        }
        const nextPreview = nextRoom.sponsor_preview ?? null;
        setSponsorPreview(nextPreview?.prepared ? nextPreview : null);
        callbacks.current.onSponsorsPrepared(Boolean(nextPreview?.prepared));
        if (nextPreview?.prepared && session.mentorDistrict) {
          void refreshDistrictWallet(session.client, session.roomId, session.mentorDistrict);
        }
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "hg_room_members", filter: "room_id=eq." + session.roomId }, () => {
        void refreshMembers(session.client, session.roomId, session.role === "organisateur");
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "hg_district_wallets", filter: "room_id=eq." + session.roomId }, (payload) => {
        if (payload.eventType === "DELETE") return;
        const wallet = payload.new as SponsorDistrictWallet;
        setDistrictWallet(wallet);
        callbacks.current.onDistrictWallet(wallet);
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
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "hg_mentor_strategy_requests", filter: "room_id=eq." + session.roomId }, (payload) => {
        const request = payload.new as MentorStrategyRequest;
        if (session.role === "organisateur" && !processedStrategyRequests.current.has(request.id)) {
          processedStrategyRequests.current.add(request.id);
          callbacks.current.onMentorStrategyRequest(request);
        }
      })
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "hg_mentor_action_requests", filter: "room_id=eq." + session.roomId }, (payload) => {
        const request = payload.new as MentorActionRequest;
        if (session.role === "organisateur" && !processedMentorActionRequests.current.has(request.id)) {
          processedMentorActionRequests.current.add(request.id);
          callbacks.current.onMentorActionRequest(request);
        }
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
  }, [session, refreshMembers, refreshDistrictWallet]);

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
    if (!session || !["joueur", "organisateur"].includes(session.role) || busy) return;
    if (game.simulation || sponsorPreview?.prepared) {
      setMessage("Les inscriptions sont fermées : la présentation ou les Jeux ont déjà commencé.");
      return;
    }
    const selected = selectableSavedTributes.find((tribute) => tribute.id === selectedSavedTributeId);
    if (!selected) {
      setMessage("Choisis un tribut dans ta réserve avant de continuer.");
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
      callbacks.current.onMentorDistrict(tribute.district);
      setSession((current) => current && current.roomId === session.roomId ? { ...current, mentorDistrict: tribute.district } : current);
      setSelectedRepresentativeId("");
      setMessage("« " + tribute.name + " » rejoint le District " + tribute.district + ". Tous les mentors choisiront ensuite ensemble le représentant de leur district.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Impossible d'inscrire ce tribut depuis la réserve.");
    } finally {
      setBusy(false);
    }
  }

  async function chooseDistrictRepresentative() {
    if (!session || ownMentorDistrict === null || busy || sponsorPreview?.prepared) return;
    if (!districtCandidates.some((member) => member.tribute?.id === selectedRepresentativeId)) {
      setMessage("Choisis un tribut présent dans ton propre district.");
      return;
    }
    setBusy(true);
    try {
      const { error } = await session.client.rpc("select_hg_district_representative", {
        p_room_id: session.roomId,
        p_tribute_id: selectedRepresentativeId
      });
      if (error) throw error;
      await refreshMembers(session.client, session.roomId, session.role === "organisateur");
      setMessage("Ton vote est enregistré. Le tribut choisi par le plus de mentors représentera ton district.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Impossible d'enregistrer ton vote.");
    } finally {
      setBusy(false);
    }
  }

  async function prepareSponsors() {
    if (!session || session.role !== "organisateur" || busy || preparingSponsors || sponsorPreview?.prepared) return;
    const humanMembers = members.filter((member) => member.role === "joueur" || member.role === "organisateur");
    if (humanMembers.length < 2 || humanMembers.length > 48) {
      setMessage("Une partie doit réunir entre 2 et 48 mentors.");
      return;
    }
    if (humanMembers.some((member) => !member.tribute)) {
      setMessage("Chaque participant doit créer son tribut ou en choisir un dans sa réserve.");
      return;
    }
    if (humanMembers.some((member) => !member.district_representative_vote)) {
      setMessage("Chaque mentor doit choisir le tribut qui représentera son district.");
      return;
    }
    const humanTributes = humanMembers.map((member) => ({
      ...member.tribute!,
      selectedForGame: true
    }));
    if (new Set(humanTributes.map((tribute) => tribute.id)).size !== humanTributes.length) {
      setMessage("Chaque tribut de la partie doit avoir un identifiant unique.");
      return;
    }

    setPreparingSponsors(true);
    setBusy(true);
    try {
      // Aucun tribut artificiel n'est ajouté : le roster provient des participants présents.
      const nextGame: GameState = { ...game, tributes: humanTributes };
      const { error: stateError } = await session.client.rpc("update_hg_room_state", {
        p_room_id: session.roomId,
        p_state: nextGame
      });
      if (stateError) throw stateError;
      lastRemoteState.current = JSON.stringify(nextGame);
      callbacks.current.onGameState(nextGame);

      const { data, error } = await session.client.rpc("prepare_hg_sponsors", {
        p_room_id: session.roomId
      });
      if (error) throw error;
      const preview = data as SponsorPreview;
      if (!preview?.prepared || !Array.isArray(preview.representatives) || !Array.isArray(preview.favorites)) {
        throw new Error("La présentation n'a pas renvoyé les représentants des districts.");
      }
      setSponsorPreview(preview);
      callbacks.current.onSponsorsPrepared(true);
      const own = members.find((member) => member.user_id === session.userId);
      await refreshDistrictWallet(session.client, session.roomId, own?.mentor_district ?? null);
      setMessage("Les représentants sont présentés. Les sponsors ont choisi librement de soutenir certains districts ou de garder leur budget.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "La présentation aux sponsors a échoué.");
    } finally {
      setBusy(false);
      setPreparingSponsors(false);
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
    setSponsorPreview(null); setDistrictWallet(null);
    onSponsorsPrepared(false); onDistrictWallet(null);
    setMessage(wasOrganizer
      ? "Cette édition et ses archives sont conservées sous le code " + session.code + ". Tu peux ouvrir une autre édition ou retrouver cette transmission avec ce code."
      : "Tu as quitté cette session sur cet appareil.");
  }

  const ownMember = session ? members.find((member) => member.user_id === session.userId) : undefined;
  const retiredMultiplayerIds = new Set(game.retiredMultiplayerTributeIds);
  const selectableSavedTributes = availableSavedTributes.filter((tribute) => !retiredMultiplayerIds.has(tribute.id));
  const ownMemberTributeRetired = Boolean(ownMember?.tribute && retiredMultiplayerIds.has(ownMember.tribute.id));
  const ownActiveTribute = ownMember?.tribute && !ownMemberTributeRetired ? ownMember.tribute : null;
  const ownMentorDistrict = ownMember?.mentor_district ?? null;
  const humanMembers = members.filter((member) => member.role === "joueur" || member.role === "organisateur");
  const readyMentorCount = humanMembers.filter((member) => Boolean(member.tribute)).length;
  const allMentorsReady = humanMembers.length >= 2 && readyMentorCount === humanMembers.length;
  const mentorsWithVote = humanMembers.filter((member) => Boolean(member.district_representative_vote)).length;
  const allMentorsVoted = allMentorsReady && mentorsWithVote === humanMembers.length;
  const districtCandidates = humanMembers.filter((member) => member.mentor_district === ownMentorDistrict && Boolean(member.tribute) && !retiredMultiplayerIds.has(member.tribute!.id));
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

  useEffect(() => {
    setSelectedRepresentativeId(ownMember?.district_representative_vote ?? "");
  }, [session?.roomId, ownMember?.district_representative_vote]);

  if (!isSupabaseConfigured()) return <section className="multiplayer-content panem-network-workspace" data-game-screen="multiplayer" hidden={!active}>
    <header className="panem-network-header" aria-label="Réseau personnel Panem">
      <div className="panem-network-device-mark" aria-hidden="true">P</div>
      <div className="panem-network-heading">
        <span>PANEM OS · LIAISON INTERDISTRICT DU CAPITOLE</span>
        <strong>Réseau des mentors · Station Panem</strong>
        <small>Un salon partagé entre les districts, administré par ses participants.</small>
      </div>
      <div className="panem-network-status" data-status="offline">
        <span className="panem-network-status-light" aria-hidden="true" />
        <strong>HORS LIGNE</strong>
        <small>Service indisponible</small>
      </div>
    </header>
    <div className="panem-network-body">
      <section className="panem-network-offline">
        <span className="panem-network-kicker">LIAISON NON ÉTABLIE</span>
        <h2>Le réseau ne répond pas</h2>
        <p>La connexion au service partagé n'est pas configurée sur ce poste. Les dossiers personnels et les éditions locales restent disponibles.</p>
      </section>
    </div>
  </section>;

  return <section className="multiplayer-content panem-network-workspace" data-game-screen="multiplayer" hidden={!active}>
    <header className="panem-network-header" aria-label="Réseau personnel Panem">
      <div className="panem-network-device-mark" aria-hidden="true">P</div>
      <div className="panem-network-heading">
        <span>PANEM OS · LIAISON INTERDISTRICT DU CAPITOLE</span>
        <strong>Réseau des mentors · Station Panem</strong>
        <small>{session ? "Salon partagé · " + members.length + " participant(s) relié(s)" : "Ouvrir un salon privé ou rejoindre une édition existante."}</small>
      </div>
      <div
        className="panem-network-status"
        data-status={session ? "online" : client ? "ready" : isSupabaseConfigured() ? "connecting" : "offline"}
        aria-live="polite"
      >
        <span className="panem-network-status-light" aria-hidden="true" />
        <strong>{session ? "LIAISON ÉTABLIE" : client ? "SERVICE PRÊT" : isSupabaseConfigured() ? "INITIALISATION" : "HORS LIGNE"}</strong>
        <small>
          {session
            ? "Salon actif · " + session.role
            : client
              ? "En attente d'un salon"
              : isSupabaseConfigured()
                ? "Connexion au service sécurisé"
                : "Supabase non configuré"}
        </small>
      </div>
    </header>
    
    <div className="panem-network-body">
    {!session ? <>
      <section className="network-access-board">
 <label className="multiplayer-field">Pseudo<input value={displayName} onChange={(e)=>setDisplayName(e.target.value)} maxLength={32} placeholder="Ton pseudo" /></label>
        <div className="network-control-bank">
          <form className="network-control-module network-open-module" onSubmit={createRoom}><h2>Établir une liaison</h2><label className="multiplayer-field">Nom<input value={roomName} onChange={(e)=>setRoomName(e.target.value)} maxLength={60}/></label><button className="button button-primary" disabled={!client||busy}>Créer le salon</button></form>
          <form className="network-control-module network-join-module" onSubmit={joinRoom}><h2>Rejoindre un salon</h2><label className="multiplayer-field">Code<input value={roomCodeInput} onChange={(e)=>setRoomCodeInput(e.target.value.toUpperCase().slice(0,6))} maxLength={6} placeholder="ABC123"/></label><p className="multiplayer-message">Tu rejoins ce salon en tant que mentor.</p><button className="button button-outline" disabled={!client||busy||roomCodeInput.trim().length!==6}>Rejoindre le salon</button></form>
        </div>
      </section>
    </> : <>
      <section className="network-session-board">
        <div className="network-session-heading"><div className="network-session-identity"><span className="eyebrow">{session.role === "organisateur" && ownMember?.tribute ? "MENTOR" : session.role.toUpperCase()} · SESSION ACTIVE</span><strong className="network-session-code">{session.code}</strong></div><button className="button button-outline" onClick={()=>void navigator.clipboard?.writeText(session.code)}>Copier le code du salon</button></div>
        <div className="multiplayer-room-meta"><span>{members.length} membre(s)</span><span>{game.tributes.filter((tribute) => tribute.selectedForGame && tribute.name.trim()).length} tribut(s)</span></div>
        <div className="network-member-frequency-list">{members.map((member)=><div className="multiplayer-member" key={member.user_id}><span className="multiplayer-member-mark">{member.role==="spectateur"?"S":member.tribute?"M":"O"}</span><div><strong>{member.display_name}</strong><small>{member.role==="spectateur"?"Observateur":member.tribute?"Mentor du District "+member.tribute.district:(member.role==="organisateur"?"Créateur de la partie":"Mentor en attente de tribut")}</small></div>{member.tribute&&<b>{member.tribute.name}{retiredMultiplayerIds.has(member.tribute.id)?" · ÉLIMINÉ":""}</b>}</div>)}</div>
        {sponsorRequests.filter((request)=>request.district===ownMentorDistrict && request.action==="cadeau").length>0 && <div className="multiplayer-requests"><h3>Commandes de colis de ton district</h3>{sponsorRequests.filter((request)=>request.district===ownMentorDistrict && request.action==="cadeau").slice(0,8).map((request)=><div className="multiplayer-request" key={request.id}><strong>Parachute · District {request.district}</strong><small>{request.status==="accepte"?"Livré":request.status==="refuse"?"Refusé":"En attente de livraison"}{request.result?" · "+request.result:""}</small></div>)}</div>}
        <section className="network-access-board multiplayer-preparation-board">
          <div className="multiplayer-history-heading">
            <div><span className="eyebrow">PROTOCOLE DU CAPITOLE · AVANT LE DÉPART</span><h3>Présentation officielle aux sponsors</h3></div>
            <span className="multiplayer-history-count">{readyMentorCount} / {humanMembers.length} mentors</span>
          </div>
          {!sponsorPreview?.prepared ? (
            <>
              {!allMentorsReady ? (
                <p className="multiplayer-message">Chaque participant doit créer son tribut ou en choisir un dans sa réserve. Son tribut rejoint le district indiqué sur sa fiche.</p>
              ) : (
                <>
                  <p className="multiplayer-message">Les tributs sont répartis dans les districts. Chaque mentor vote pour l'un des tributs présents dans son district ; celui qui reçoit le plus de voix représentera le district auprès des sponsors.</p>
                  {ownMentorDistrict !== null && (
                    <div className="multiplayer-representative-vote">
                      <label className="multiplayer-field">Représentant du District {ownMentorDistrict}
                        <select value={selectedRepresentativeId} onChange={(event)=>setSelectedRepresentativeId(event.target.value)} disabled={busy || Boolean(ownMember?.district_representative_vote)}>
                          <option value="">Choisir un tribut de ton district…</option>
                          {districtCandidates.map((member) => <option value={member.tribute!.id} key={member.tribute!.id}>{member.tribute!.name} · {member.display_name}</option>)}
                        </select>
                      </label>
                      <button className="button button-outline" type="button" onClick={()=>void chooseDistrictRepresentative()} disabled={busy || !selectedRepresentativeId || Boolean(ownMember?.district_representative_vote)}>
                        {ownMember?.district_representative_vote ? "Vote enregistré" : "Confirmer mon vote"}
                      </button>
                      <p className="multiplayer-message">{mentorsWithVote} / {humanMembers.length} mentors ont voté.</p>
                    </div>
                  )}
                </>
              )}
              {session.role === "organisateur" ? (
                <button className="button button-primary" type="button" onClick={() => void prepareSponsors()} disabled={!allMentorsVoted || busy || preparingSponsors}>
                  {preparingSponsors ? "Les sponsors délibèrent…" : "Lancer la présentation aux sponsors"}
                </button>
              ) : (
                <p className="multiplayer-message">{!allMentorsReady ? "En attente des tributs de tous les participants." : allMentorsVoted ? "Tous les mentors ont voté. En attente de la présentation aux sponsors." : "En attente des votes des mentors."}</p>
              )}
            </>
          ) : (
            <>
              <p className="multiplayer-message">Les représentants des districts ont été désignés. Les sponsors ont choisi librement de soutenir certains représentants ou de garder leur budget. Les pourcentages représentent les favoris du jury, pas les crédits détenus par les districts.</p>
              <h4>Tributs qui représentent leur district</h4>
              <div className="multiplayer-favorites-list">
                {(sponsorPreview.representatives ?? []).map((representative) => (
                  <div className="multiplayer-favorite" key={representative.tribute_id}>
                    <div className="multiplayer-favorite-heading"><strong>{representative.name}</strong><span>District {representative.district} · {representative.votes} voix</span><b>Représentant</b></div>
                  </div>
                ))}
              </div>
              <h4>Favoris du jury</h4>
              <div className="multiplayer-favorites-list">
                {sponsorPreview.favorites.map((favorite) => (
                  <div className="multiplayer-favorite" key={favorite.tribute_id}>
                    <div className="multiplayer-favorite-heading"><strong>{favorite.name}</strong><span>District {favorite.district}</span><b>{favorite.percentage}%</b></div>
                    <div className="multiplayer-favorite-track"><span style={{ width: Math.max(0, Math.min(100, favorite.percentage)) + "%" }} /></div>
                  </div>
                ))}
              </div>
              {session.role === "organisateur" && <p className="multiplayer-message">La présentation est terminée. Le compte à rebours peut maintenant être lancé depuis la console de l'Arène.</p>}
            </>
          )}
        </section>

        {ownMentorDistrict !== null && districtWallet && (
          <section className="network-access-board multiplayer-district-wallet">
            <div className="multiplayer-history-heading">
              <div><span className="eyebrow">PORTEFEUILLE PRIVÉ DU GROUPE</span><h3>District {ownMentorDistrict}</h3></div>
              <span className="multiplayer-history-count">Partagé entre mentors</span>
            </div>
            <div className="multiplayer-wallet-balance">
              <strong>{districtWallet.balance.toLocaleString("fr-FR")}</strong><span>CRÉDITS DISPONIBLES</span>
            </div>
            <p className="multiplayer-message">Tous les mentors de ton district voient ce même solde, ces mêmes sponsors et le même historique de colis. Les autres districts ne peuvent pas consulter ce portefeuille.</p>
            <div className="multiplayer-wallet-sponsors">
              <h4>Sponsors de votre district</h4>
              {districtWallet.sponsors.length ? districtWallet.sponsors.map((sponsor) => (
                <div className="multiplayer-request" key={sponsor.name}>
                  <strong>{sponsor.name}</strong>
                  <small>{sponsor.focus} · {sponsor.allocated_credits.toLocaleString("fr-FR")} crédits attribués</small>
                </div>
              )) : <p className="multiplayer-message">Aucun sponsor n'a encore choisi ce district.</p>}
            </div>
            {districtWallet.inventory.length > 0 && (
              <div className="multiplayer-wallet-sponsors">
                <h4>Colis commandés par les mentors</h4>
                {districtWallet.inventory.slice(-6).reverse().map((item) => (
                  <div className="multiplayer-request" key={item.request_id}>
                    <strong>{item.gift_id} · {item.cost.toLocaleString("fr-FR")} crédits</strong>
                    <small>{item.status === "livre" ? "Livré" : item.status === "refuse" ? "Refusé" : "En attente"} · Tribut {item.tribute_id}</small>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <section className="multiplayer-history" aria-labelledby="multiplayer-history-title">
          <div className="multiplayer-history-heading">
            <div><span className="eyebrow">ARCHIVES DES ÉDITIONS</span><h3 id="multiplayer-history-title">Historique des éditions</h3></div>
            <span className="multiplayer-history-count">{roomHistory.length} / 30</span>
          </div>
          {roomHistory.length === 0 ? (
            <p className="multiplayer-history-empty">Aucune édition archivée.</p>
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
                  <p className="multiplayer-history-empty">Aucun vainqueur.</p>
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
        {(session.role === "joueur" || session.role === "organisateur") && <div className="multiplayer-tribute-form">
          <h3>{ownActiveTribute ? "Ton tribut inscrit" : "Inscrire ton tribut"}</h3>
          <p className="multiplayer-message">Chaque mentor apporte un tribut créé par lui-même ou choisi dans sa réserve. Le district indiqué sur sa fiche place ce tribut dans le district correspondant.</p>
          {ownActiveTribute && <p className="multiplayer-message" role="status">Ton tribut : <strong>{ownActiveTribute.name}</strong> · District {ownMember?.mentor_district ?? ownActiveTribute.district}.</p>}
          {ownMemberTributeRetired && <p className="multiplayer-message" role="status">Tribut éliminé · conservé dans Commémoration.</p>}
          {sponsorPreview?.prepared ? (
            <p className="multiplayer-message" role="status">Sélection verrouillée après la présentation aux sponsors.</p>
          ) : game.simulation ? (
            <p className="multiplayer-message" role="status">Les inscriptions sont fermées : les Jeux ont déjà commencé.</p>
          ) : (
            <>
              {selectableSavedTributes.length > 0 ? <>
                <label className="multiplayer-field">Tribut dans ta réserve
                  <select value={selectedSavedTributeId} onChange={(event) => setSelectedSavedTributeId(event.target.value)} disabled={busy}>
                    <option value="">Choisir un tribut…</option>
                    {selectableSavedTributes.map((tribute) => <option value={tribute.id} key={tribute.id}>{tribute.name} · District {tribute.district}</option>)}
                  </select>
                </label>
                <button className="button button-outline" type="button" onClick={() => void registerSavedTributeAsPlayer()} disabled={busy || !selectedSavedTributeId}>
                  {ownActiveTribute ? "Remplacer mon tribut" : "Inscrire mon tribut"}
                </button>
              </> : <p className="multiplayer-message">Aucun tribut disponible dans ta réserve.</p>}
              <button className="button button-primary" type="button" onClick={onCreateTribute}>＋ Créer mon tribut</button>
            </>
          )}
        </div>}
        {session.role !== "organisateur" && <button className="text-button multiplayer-leave" onClick={()=>void leaveRoom()}>Quitter le salon</button>}
      </section>
    </>}
    </div>
    {message&&<p className="multiplayer-message panem-network-toast" role="status">{message}</p>}
  </section>;
}
