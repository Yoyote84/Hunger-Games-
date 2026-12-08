"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { GameState, Tribute, createId, emptyTribute, parseGame } from "@/lib/model";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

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
interface Props {
  active: boolean;
  game: GameState;
  onGameState: (game: GameState) => void;
  onSessionChange: (session: MultiplayerSession | null) => void;
  onMentorDistrict: (district: number | null) => void;
  onSponsorRequest: (request: SponsorRequest) => void;
  onPlayerTribute: (tribute: Tribute) => void;
}

const SESSION_KEY = "hunger-games-multiplayer:room:v1";

export default function MultiplayerPanel({ active, game, onGameState, onSessionChange, onMentorDistrict, onSponsorRequest, onPlayerTribute }: Props) {
  const [client, setClient] = useState<SupabaseClient | null>(null);
  const [userId, setUserId] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [roomName, setRoomName] = useState("Les Jeux de Panem");
  const [roomCodeInput, setRoomCodeInput] = useState("");
  const [joinRole, setJoinRole] = useState<"joueur" | "spectateur">("joueur");
  const [session, setSession] = useState<MultiplayerSession | null>(null);
  const [members, setMembers] = useState<RoomMember[]>([]);
  const [sponsorRequests, setSponsorRequests] = useState<SponsorRequest[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [tributeName, setTributeName] = useState("");
  const [tributeAge, setTributeAge] = useState("18");
  const [tributeDistrict, setTributeDistrict] = useState("12");
  const lastRemoteState = useRef("");
  const importedTributes = useRef(new Set<string>());
  const processedRequests = useRef(new Set<string>());
  const activeRoomId = session?.roomId ?? null;
  const callbacks = useRef({ onGameState, onSessionChange, onMentorDistrict, onSponsorRequest, onPlayerTribute });
  useEffect(() => { callbacks.current = { onGameState, onSessionChange, onMentorDistrict, onSponsorRequest, onPlayerTribute }; }, [onGameState, onSessionChange, onMentorDistrict, onSponsorRequest, onPlayerTribute]);
  useEffect(() => { importedTributes.current.clear(); processedRequests.current.clear(); }, [activeRoomId]);

  const refreshMembers = useCallback(async (supabase: SupabaseClient, roomId: string, owner: boolean) => {
    const { data, error } = await supabase.from("hg_room_members")
      .select("user_id,display_name,role,mentor_district,tribute,joined_at")
      .eq("room_id", roomId).order("joined_at", { ascending: true });
    if (error) { setMessage("Impossible de charger les participants : " + error.message); return; }
    const rows = (data ?? []) as RoomMember[];
    setMembers(rows);
    if (owner) rows.forEach((member) => {
      if (member.tribute && !importedTributes.current.has(member.user_id)) {
        importedTributes.current.add(member.user_id);
        callbacks.current.onPlayerTribute(member.tribute);
      }
    });
    const mine = rows.find((member) => member.user_id === userId);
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
  }, [userId]);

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
      lastRemoteState.current = JSON.stringify(room.state);
      callbacks.current.onGameState(parseGame(room.state));
      callbacks.current.onMentorDistrict(member.mentor_district);
      await refreshMembers(supabase, room.id, restored.role === "organisateur");
    } catch { window.localStorage.removeItem(SESSION_KEY); }
  }, [refreshMembers]);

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
        if (!cancelled) setMessage(error instanceof Error ? error.message : "Connexion au service multijoueur impossible.");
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
    lastRemoteState.current = JSON.stringify(room.state);
    callbacks.current.onGameState(parseGame(room.state));
    callbacks.current.onMentorDistrict(mentorDistrict);
    window.localStorage.setItem(SESSION_KEY, JSON.stringify({ roomId, code }));
    await refreshMembers(supabase, roomId, role === "organisateur");
    setMessage(role === "organisateur" ? "Partie créée. Partage ce code aux autres joueurs." : "Tu as rejoint la partie.");
  }, [refreshMembers, userId]);

  async function createRoom(event: FormEvent) {
    event.preventDefault();
    if (!client || busy) return;
    setBusy(true);
    try {
      const { data, error } = await client.rpc("create_hg_room", { p_name: roomName, p_state: game, p_display_name: displayName || "Organisateur" });
      if (error) throw error;
      await activateRoom(client, data as Record<string, unknown>);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Création de la partie impossible."); }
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
    } catch (error) { setMessage(error instanceof Error ? error.message : "Impossible de rejoindre cette partie."); }
    finally { setBusy(false); }
  }

  useEffect(() => {
    if (!session) return;
    const channel = session.client.channel("hg-room-" + session.roomId)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "hg_rooms", filter: "id=eq." + session.roomId }, (payload) => {
        const state = (payload.new as { state?: unknown }).state;
        if (state && JSON.stringify(state) !== lastRemoteState.current) {
          lastRemoteState.current = JSON.stringify(state);
          callbacks.current.onGameState(parseGame(state));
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
      .subscribe((status) => {
        if (status === "SUBSCRIBED") setMessage("Connecté à la partie en direct.");
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") setMessage("Connexion temps réel interrompue. Vérifie la configuration Realtime de Supabase.");
      });
    return () => { void session.client.removeChannel(channel); };
  }, [session, refreshMembers]);

  useEffect(() => {
    if (!session || session.role !== "organisateur") return;
    const serialized = JSON.stringify(game);
    if (!serialized || serialized === lastRemoteState.current) return;
    const timer = window.setTimeout(async () => {
      const { error } = await session.client.rpc("update_hg_room_state", { p_room_id: session.roomId, p_state: game });
      if (error) setMessage("Synchronisation impossible : " + error.message);
      else lastRemoteState.current = serialized;
    }, 500);
    return () => window.clearTimeout(timer);
  }, [game, session]);

  async function submitTribute(event: FormEvent) {
    event.preventDefault();
    if (!session || session.role !== "joueur" || !tributeName.trim()) return;
    const tribute = { ...emptyTribute(Number(tributeDistrict)), id: createId(), name: tributeName.trim().slice(0,48), age: Math.max(10,Math.min(99,Number(tributeAge)||18)), district: Number(tributeDistrict), selectedForGame: true };
    const { error } = await session.client.rpc("submit_hg_tribute", { p_room_id: session.roomId, p_tribute: tribute });
    if (error) { setMessage(error.message); return; }
    setMessage("Ton tribut a été transmis à l'organisateur. Il apparaîtra dans les inscriptions.");
    setTributeName("");
  }

  async function leaveRoom() {
    if (!session) return;
    const { error } = await session.client.rpc("leave_hg_room", { p_room_id: session.roomId });
    if (error) { setMessage(error.message); return; }
    window.localStorage.removeItem(SESSION_KEY);
    setSession(null); setMembers([]); onSessionChange(null); onMentorDistrict(null);
    setMessage("Tu as quitté cette session sur cet appareil.");
  }

  if (!isSupabaseConfigured()) return <section className="panel-card multiplayer-card" hidden={!active}>
    <span className="eyebrow">ÉTAPE 5 · CONNEXION MULTIJOUEUR</span><h2>Le Capitole attend sa liaison.</h2>
    <p>Le code multijoueur est intégré, mais Supabase n'est pas encore configuré sur l'hébergement.</p>
    <p>Ajoute <code>NEXT_PUBLIC_SUPABASE_URL</code> et <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> dans les variables d'environnement de Vercel, puis exécute la migration SQL fournie dans <code>supabase/migrations</code>.</p>
  </section>;

  return <section className="content multiplayer-content" hidden={!active}>
    <div className="page-heading"><div><div className="eyebrow">ÉTAPE 5 / 6 · PARTIES PARTAGÉES</div><h1>Les Jeux <em>en direct.</em></h1><p>Crée une partie, partage son code et retrouve les autres participants sur la même simulation.</p></div></div>
    {!session ? <>
      <section className="panel-card multiplayer-card">
        <span className="eyebrow">IDENTITÉ DU JOUEUR</span><label className="multiplayer-field">Nom affiché<input value={displayName} onChange={(e)=>setDisplayName(e.target.value)} maxLength={32} placeholder="Ton pseudo" /></label>
        <div className="multiplayer-actions">
          <form onSubmit={createRoom}><h2>Créer une partie</h2><label className="multiplayer-field">Nom de la partie<input value={roomName} onChange={(e)=>setRoomName(e.target.value)} maxLength={60}/></label><button className="button button-primary" disabled={!client||busy}>Créer et obtenir un code</button></form>
          <form onSubmit={joinRoom}><h2>Rejoindre une partie</h2><label className="multiplayer-field">Code à 6 caractères<input value={roomCodeInput} onChange={(e)=>setRoomCodeInput(e.target.value.toUpperCase().slice(0,6))} maxLength={6} placeholder="ABC123"/></label><label className="multiplayer-field">Accès<select value={joinRole} onChange={(e)=>setJoinRole(e.target.value as "joueur"|"spectateur")}><option value="joueur">Joueur / mentor</option><option value="spectateur">Spectateur</option></select></label><button className="button button-outline" disabled={!client||busy||roomCodeInput.trim().length!==6}>Rejoindre</button></form>
        </div>
      </section>
    </> : <>
      <section className="panel-card multiplayer-room-card">
        <div className="multiplayer-room-heading"><div><span className="eyebrow">CODE DE LA PARTIE · {session.role.toUpperCase()}</span><h2>{session.code}</h2><p>Partage ce code pour réunir les participants dans la même arène.</p></div><button className="button button-outline" onClick={()=>void navigator.clipboard?.writeText(session.code)}>Copier le code</button></div>
        <div className="multiplayer-room-meta"><span>{members.length} participant(s) connecté(s)</span><span>{session.role==="organisateur"?"Tu contrôles le déroulement des Jeux.":session.role==="joueur"?"Tu participes comme mentor.":"Tu observes la simulation."}</span></div>
        <div className="multiplayer-member-list">{members.map((member)=><div className="multiplayer-member" key={member.user_id}><span className="multiplayer-member-mark">{member.role==="organisateur"?"O":member.role==="joueur"?"M":"S"}</span><div><strong>{member.display_name}</strong><small>{member.role==="organisateur"?"Organisateur":member.role==="joueur"?"Joueur / mentor":"Spectateur"}{member.mentor_district?" · Mentor du District "+member.mentor_district:""}</small></div>{member.tribute&&<b>{member.tribute.name}</b>}</div>)}</div>
        {sponsorRequests.filter((request)=>session.role==="organisateur"||request.user_id===session.userId).length>0 && <div className="multiplayer-requests"><h3>Demandes de sponsors</h3>{sponsorRequests.filter((request)=>session.role==="organisateur"||request.user_id===session.userId).slice(0,5).map((request)=><div className="multiplayer-request" key={request.id}><strong>{request.action==="cadeau"?"Parachute demandé":"Transfert demandé"} · District {request.district}</strong><small>{request.status==="accepte"?"Validé":request.status==="refuse"?"Refusé":"En attente de l'organisateur"}{request.result?" · "+request.result:""}</small></div>)}</div>}
        {session.role==="joueur" && !members.find(m=>m.user_id===session.userId)?.tribute && <form className="multiplayer-tribute-form" onSubmit={submitTribute}><h3>Inscrire ton tribut</h3><div className="multiplayer-form-grid"><label className="multiplayer-field">Nom du tribut<input value={tributeName} onChange={e=>setTributeName(e.target.value)} maxLength={48} required/></label><label className="multiplayer-field">Âge<input type="number" min="10" max="99" value={tributeAge} onChange={e=>setTributeAge(e.target.value)}/></label><label className="multiplayer-field">District<select value={tributeDistrict} onChange={e=>setTributeDistrict(e.target.value)}>{Array.from({length:12},(_,i)=><option key={i+1} value={i+1}>District {i+1}</option>)}</select></label></div><button className="button button-primary">Envoyer mon tribut à l'organisateur</button></form>}
        {session.role !== "organisateur" && <button className="text-button multiplayer-leave" onClick={()=>void leaveRoom()}>Quitter cette partie sur cet appareil</button>}
        {session.role === "organisateur" && <p className="multiplayer-message">En tant qu'organisateur, garde cet onglet ouvert pour contrôler la simulation et traiter les demandes de sponsors.</p>}
      </section>
    </>}
    {message&&<p className="multiplayer-message" role="status">{message}</p>}
  </section>;
}
