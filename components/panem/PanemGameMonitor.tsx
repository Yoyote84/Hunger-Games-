"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { MultiplayerSession } from "@/components/MultiplayerPanel";
import type { SimulationEventLog, SimulationState, SimulatedTribute, Tribute } from "@/lib/model";
import { buildMentorOpeningMessages, createMentorEventReaction, createMentorProfiles, createMentorReply } from "@/lib/mentor-dialogue";
import type { MentorChatMessage } from "@/lib/mentor-dialogue";
import { getPhaseLabel } from "@/lib/narrative";

type Props = {
  view: "tributes" | "live";
  simulation: SimulationState | null;
  mentorDistrict: number | null;
  multiplayerSession: MultiplayerSession | null;
  onClose: () => void;
};

function initials(name: string): string {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join("").toUpperCase();
}

function outcomeLabel(outcome: string): string {
  switch (outcome) {
    case "elimination": return "ÉLIMINATION";
    case "alliance": return "ALLIANCE";
    case "blessure": return "BLESSURE";
    case "soin": return "SOINS";
    case "ressource": return "RESSOURCE";
    case "cadeau_sponsor": return "SOUTIEN SPONSOR";
    default: return "ÉVÉNEMENT";
  }
}

function timeLabel(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "--:--"
    : new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(date);
}

function eventInvolves(event: SimulationEventLog, tributeId: string): boolean {
  return event.participantIds.includes(tributeId) || event.eliminatedTributeId === tributeId;
}

function TributeDistrictView({
  simulation,
  mentorDistrict
}: {
  simulation: SimulationState;
  mentorDistrict: number | null;
}) {
  const peopleById = new Map(simulation.participantTributes.map((tribute) => [tribute.id, tribute]));
  const districtTributes = simulation.roster
    .map((entry) => ({ entry, tribute: peopleById.get(entry.tributeId) }))
    .filter((item): item is { entry: SimulatedTribute; tribute: Tribute } =>
      Boolean(item.tribute && mentorDistrict !== null && item.tribute.district === mentorDistrict)
    )
    .sort((a, b) => a.tribute.name.localeCompare(b.tribute.name, "fr"));

  return (
    <section className="panem-game-monitor-content panem-game-monitor-content--tributes">
      <header className="panem-game-monitor-heading">
        <div>
          <span className="panem-game-monitor-eyebrow">DOSSIERS DE L’ARÈNE</span>
          <h2>TRIBUTS · DISTRICT {mentorDistrict === null ? "—" : String(mentorDistrict).padStart(2, "0")}</h2>
        </div>
        <span className="panem-game-monitor-count">{districtTributes.length} TRIBUT(S)</span>
      </header>
      {mentorDistrict === null ? (
        <p className="panem-game-monitor-empty">Le district mentor n’est pas encore identifié pour cette partie.</p>
      ) : districtTributes.length === 0 ? (
        <p className="panem-game-monitor-empty">Aucun tribut de ce district ne figure dans l’arène.</p>
      ) : (
        <div className="panem-tribute-dossiers">
          {districtTributes.map(({ entry, tribute }) => {
            const history = simulation.events.filter((event) => eventInvolves(event, tribute.id));
            const allianceNames = simulation.alliances
              .filter((alliance) => alliance.memberIds.includes(tribute.id))
              .map((alliance) => peopleById.get(alliance.memberIds.find((id) => id !== tribute.id) ?? "")?.name)
              .filter((name): name is string => Boolean(name));
            const resourceNames = entry.resources
              .map((id) => simulation.arena.resources.find((resource) => resource.id === id)?.label ?? id)
              .filter(Boolean);
            const sponsorNames = simulation.sponsorship.deliveries
              .filter((delivery) => delivery.tributeId === tribute.id)
              .map((delivery) => delivery.giftName);
            return (
              <article className={"panem-tribute-dossier" + (entry.alive ? " is-alive" : " is-eliminated")} key={tribute.id}>
                <header className="panem-tribute-dossier-heading">
                  <span className="panem-tribute-dossier-portrait">
                    {tribute.portrait ? <img src={tribute.portrait} alt="" /> : initials(tribute.name)}
                  </span>
                  <span className="panem-tribute-dossier-name">
                    <strong>{tribute.name}</strong>
                    <small>DISTRICT {String(tribute.district).padStart(2, "0")} · {tribute.age} ANS</small>
                  </span>
                  <span className={"panem-tribute-dossier-status" + (entry.alive ? " is-alive" : " is-eliminated")}>
                    {entry.alive ? "EN JEU" : "ÉLIMINÉ"}
                  </span>
                </header>
                <div className="panem-tribute-dossier-stats">
                  <span><strong>{entry.kills}</strong> ÉLIMINATION(S)</span>
                  <span><strong>{entry.condition === "blesse" ? "BLESSÉ" : "INDENME"}</strong> ÉTAT</span>
                  <span><strong>{history.length}</strong> ÉTAPE(S)</span>
                </div>
                {(resourceNames.length > 0 || sponsorNames.length > 0 || allianceNames.length > 0) && (
                  <div className="panem-tribute-dossier-inventory">
                    {resourceNames.length > 0 && <span>RESSOURCES : {resourceNames.join(" · ")}</span>}
                    {sponsorNames.length > 0 && <span>COLIS : {sponsorNames.join(" · ")}</span>}
                    {allianceNames.length > 0 && <span>ALLIANCE : {allianceNames.join(" · ")}</span>}
                  </div>
                )}
                <ol className="panem-tribute-history">
                  {history.map((event) => (
                    <li className={"is-" + event.outcome} key={event.id}>
                      <span className="panem-tribute-history-sequence">#{String(event.sequence).padStart(2, "0")}</span>
                      <span className="panem-tribute-history-copy">
                        <strong>{event.title}</strong>
                        <small>JOUR {event.day} · {getPhaseLabel(event.phase)} · {outcomeLabel(event.outcome)}</small>
                        <span>{event.text}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

type HumanChatMessage = {
  id: string;
  room_id: string;
  simulation_id: string;
  sender_id: string;
  sender_name: string;
  channel: "global" | "district";
  district: number;
  body: string;
  created_at: string;
};

function HumanMentorChat({
  session,
  channelName,
  simulationId
}: {
  session: MultiplayerSession | null;
  channelName: "global" | "district";
  simulationId: string;
}) {
  const [messages, setMessages] = useState<HumanChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [connection, setConnection] = useState<"connecting" | "connected" | "error" | "unavailable">("connecting");
  const [errorText, setErrorText] = useState("");
  const [sending, setSending] = useState(false);
  const subscribed = useRef(false);
  const initialLoadSucceeded = useRef(false);
  const canChat = Boolean(
    session &&
    (session.role === "joueur" || session.role === "organisateur") &&
    session.mentorDistrict !== null
  );

  useEffect(() => {
    if (!session || !canChat) {
      setMessages([]);
      setConnection("unavailable");
      return;
    }

    let active = true;
    setConnection("connecting");
    setErrorText("");
    subscribed.current = false;
    initialLoadSucceeded.current = false;

    const loadMessages = async () => {
      const { data, error } = await session.client
        .from("hg_room_messages")
        .select("id,room_id,simulation_id,sender_id,sender_name,channel,district,body,created_at")
        .eq("room_id", session.roomId)
        .eq("simulation_id", simulationId)
        .order("created_at", { ascending: true })
        .limit(100);

      if (!active) return;
      if (error) {
        setConnection("error");
        setErrorText("Le canal de discussion n'est pas encore disponible. La migration de la base doit être appliquée.");
        return;
      }
      const loaded = (data ?? []) as HumanChatMessage[];
      setMessages((current) => [...loaded, ...current.filter((entry) => !loaded.some((row) => row.id === entry.id))]
        .sort((left, right) => Date.parse(left.created_at) - Date.parse(right.created_at))
        .slice(-100));
      initialLoadSucceeded.current = true;
      if (subscribed.current) setConnection("connected");
    };

    const realtime = session.client
      .channel("hg-room-chat-" + session.roomId + "-" + session.userId)
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "hg_room_messages",
        filter: "room_id=eq." + session.roomId
      }, (payload) => {
        if (!active) return;
        const incoming = payload.new as HumanChatMessage;
        if (incoming.simulation_id !== simulationId) return;
        setMessages((current) => current.some((entry) => entry.id === incoming.id)
          ? current
          : [...current, incoming].slice(-100));
      })
      .subscribe((status) => {
        if (!active) return;
        if (status === "SUBSCRIBED") {
          subscribed.current = true;
          if (initialLoadSucceeded.current) {
            setConnection("connected");
            setErrorText("");
          }
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
          subscribed.current = false;
          setConnection("error");
          setErrorText("La liaison temps réel du salon est interrompue.");
        }
      });

    void loadMessages();
    return () => {
      active = false;
      void session.client.removeChannel(realtime);
    };
  }, [
    session?.client,
    session?.roomId,
    simulationId,
    session?.userId,
    session?.mentorDistrict,
    session?.role,
    canChat
  ]);

  const visibleMessages = messages.filter((entry) => channelName === "global"
    ? entry.channel === "global"
    : entry.channel === "district" && entry.district === session?.mentorDistrict);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = draft.trim();
    if (!session || !canChat || !body || sending) return;
    setSending(true);
    setErrorText("");
    try {
      const { data, error } = await session.client.rpc("send_hg_room_message", {
        p_room_id: session.roomId,
        p_simulation_id: simulationId,
        p_channel: channelName,
        p_message: body
      });
      if (error) throw error;
      const saved = data as HumanChatMessage | null;
      if (saved?.id) {
        setMessages((current) => current.some((entry) => entry.id === saved.id)
          ? current
          : [...current, saved].slice(-100));
      }
      setDraft("");
    } catch {
      setErrorText("Message non envoyé. Vérifie la connexion du salon et le déploiement de la migration de discussion.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="panem-live-chat">
      <div className="panem-live-chat-disclaimer">
        {channelName === "global" ? "CANAL GLOBAL · MENTORS HUMAINS DE CETTE SALLE" : "CANAL DISTRICT · MENTORS DU DISTRICT " + (session?.mentorDistrict ?? "—")}
        {" · "}
        {connection === "connected" ? "LIAISON ACTIVE" : connection === "connecting" ? "CONNEXION…" : connection === "unavailable" ? "ACCÈS NON DISPONIBLE" : "LIAISON INDISPONIBLE"}
      </div>
      {!canChat ? (
        <div className="panem-live-chat-unavailable">
          <strong>ACCÈS RÉSERVÉ AUX MENTORS</strong>
          <p>Un joueur ou organisateur doit avoir choisi son district dans cette salle pour participer. Les spectateurs ne peuvent pas écrire.</p>
        </div>
      ) : (
        <>
          <div className="panem-live-chat-messages" aria-live="polite">
            {visibleMessages.length === 0 ? (
              <p className="panem-live-chat-empty">Aucun message dans ce canal. Les messages des mentors réels apparaîtront ici.</p>
            ) : visibleMessages.map((entry) => (
              <article className={"panem-live-chat-message" + (entry.sender_id === session?.userId ? " is-player" : "")} key={entry.id}>
                <span className="panem-live-chat-author">
                  {entry.sender_name} · D{String(entry.district).padStart(2, "0")} · {new Date(entry.created_at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                </span>
                <p>{entry.body}</p>
              </article>
            ))}
          </div>
          {errorText && <p className="panem-live-chat-error" role="status">{errorText}</p>}
          <form className="panem-live-chat-compose" onSubmit={sendMessage}>
            <label className="panem-live-chat-compose-label" htmlFor={"panem-human-chat-" + channelName}>MESSAGE AU CANAL HUMAIN</label>
            <div>
              <input
                id={"panem-human-chat-" + channelName}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                maxLength={400}
                placeholder="Écrire un message…"
                disabled={connection !== "connected" || sending}
              />
              <button type="submit" disabled={!draft.trim() || connection !== "connected" || sending}>
                {sending ? "…" : "ENVOYER"}
              </button>
            </div>
          </form>
        </>
      )}
      {errorText && !canChat && <p className="panem-live-chat-error" role="status">{errorText}</p>}
    </div>
  );
}

function LiveArenaView({
  simulation,
  mentorDistrict,
  multiplayerSession
}: {
  simulation: SimulationState;
  mentorDistrict: number | null;
  multiplayerSession: MultiplayerSession | null;
}) {
  const simulatedChatAvailable = simulation.origin === "solo" || simulation.origin === "creative";
  const mentorProfiles = useMemo(
    () => createMentorProfiles(simulation, mentorDistrict),
    [simulation.id, simulation.origin, mentorDistrict]
  );
  const [channel, setChannel] = useState<"global" | "district">("global");
  const [chatDraft, setChatDraft] = useState("");
  const [chatMessages, setChatMessages] = useState<MentorChatMessage[]>(() => buildMentorOpeningMessages(mentorProfiles, simulation));
  const lastReactionSequence = useRef(simulation.sequence);

  useEffect(() => {
    if (!simulatedChatAvailable || mentorProfiles.length === 0) return;
    const latest = simulation.events[simulation.events.length - 1];
    if (!latest || latest.sequence <= lastReactionSequence.current) return;
    lastReactionSequence.current = latest.sequence;
    const reaction = createMentorEventReaction(
      mentorProfiles,
      simulation,
      latest,
      chatMessages.slice(-8).map((entry) => entry.text)
    );
    if (reaction) setChatMessages((current) => [...current, reaction].slice(-60));
  }, [simulation.sequence, simulatedChatAvailable, mentorProfiles, chatMessages, simulation]);

  function sendSimulatedGlobalMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = chatDraft.trim();
    if (!text || mentorProfiles.length === 0) return;
    const playerMessage: MentorChatMessage = {
      id: "player:" + simulation.id + ":" + Date.now(),
      author: "VOUS · MENTOR",
      district: mentorDistrict,
      kind: "player",
      text,
      sequence: simulation.sequence
    };
    const recentTexts = chatMessages.slice(-8).map((entry) => entry.text);
    const reply = createMentorReply(mentorProfiles, text, simulation, chatMessages.length, recentTexts);
    setChatMessages((current) => [...current, playerMessage, ...(reply ? [reply] : [])].slice(-60));
    setChatDraft("");
  }

  return (
    <section className="panem-game-monitor-content panem-game-monitor-content--lin" aria-label="LIN · Messagerie des mentors">
      <header className="panem-lin-heading">
        <div>
          <span>LIN · RÉSEAU DES MENTORS</span>
          <strong>{channel === "global" ? "DISCUSSION GLOBALE" : "DISCUSSION DU DISTRICT " + (mentorDistrict === null ? "—" : String(mentorDistrict).padStart(2, "0"))}</strong>
        </div>
        <nav className="panem-lin-tabs" aria-label="Choisir le salon LIN">
          <button type="button" className={channel === "global" ? "is-active" : ""} aria-pressed={channel === "global"} onClick={() => setChannel("global")}>GLOBAL</button>
          <button type="button" className={channel === "district" ? "is-active" : ""} aria-pressed={channel === "district"} onClick={() => setChannel("district")}>DISTRICT</button>
        </nav>
      </header>

      <section className="panem-lin-chat-window" aria-label={channel === "global" ? "Discussion globale entre mentors" : "Discussion entre mentors du district"}>
        {channel === "global" && (
          simulatedChatAvailable ? (
            <div className="panem-live-chat">
              <div className="panem-live-chat-disclaimer">GLOBAL · MENTORS DES AUTRES DISTRICTS · CONVERSATION LOCALE</div>
              {mentorProfiles.length === 0 ? (
                <p className="panem-live-chat-empty">Aucun autre mentor n’est représenté dans cette partie pour le moment.</p>
              ) : (
                <div className="panem-live-chat-messages" aria-live="polite">
                  {chatMessages.map((entry) => (
                    <article className={"panem-live-chat-message is-" + entry.kind} key={entry.id}>
                      <span className="panem-live-chat-author">
                        {entry.author}{entry.district === null ? "" : " · D" + String(entry.district).padStart(2, "0")}
                      </span>
                      <p>{entry.text}</p>
                    </article>
                  ))}
                </div>
              )}
              <form className="panem-live-chat-compose" onSubmit={sendSimulatedGlobalMessage}>
                <label className="panem-live-chat-compose-label" htmlFor="panem-global-chat-input">MESSAGE AU RÉSEAU DES MENTORS</label>
                <div>
                  <input id="panem-global-chat-input" value={chatDraft} onChange={(event) => setChatDraft(event.target.value)} maxLength={320} placeholder="Écrire un message…" disabled={mentorProfiles.length === 0} />
                  <button type="submit" disabled={!chatDraft.trim() || mentorProfiles.length === 0}>ENVOYER</button>
                </div>
              </form>
            </div>
          ) : (
            <HumanMentorChat session={multiplayerSession} channelName="global" simulationId={simulation.id} />
          )
        )}

        {channel === "district" && (
          simulation.origin === "multijoueur" ? (
            <HumanMentorChat session={multiplayerSession} channelName="district" simulationId={simulation.id} />
          ) : (
            <div className="panem-lin-district-empty">
              <span>CANAL DISTRICT · D{mentorDistrict === null ? "—" : String(mentorDistrict).padStart(2, "0")}</span>
              <strong>DISCUSSION RÉSERVÉE AUX MENTORS DE CE DISTRICT</strong>
              <p>Ce salon ne reçoit que les messages des mentors humains rattachés à ton district. Aucun autre mentor n’est connecté à ce district dans cette partie locale.</p>
            </div>
          )
        )}
      </section>
    </section>
  );
}

function PanemMonitorStandby({ view }: { view: "tributes" | "live" }) {
  return (
    <section className="panem-game-monitor-content panem-monitor-standby">
      <span className="panem-game-monitor-eyebrow">MONITEUR DE L’ARÈNE · PANEM</span>
      <h2>{view === "live" ? "LIN · MESSAGERIE DES MENTORS" : "TRIBUTS · DOSSIERS DE DISTRICT"}</h2>
      <div className="panem-monitor-standby-signal"><i /> SIGNAL EN ATTENTE</div>
      <p>{view === "live" ? "Les salons GLOBAL et DISTRICT seront disponibles dès qu’une partie et un mentor seront connectés." : "Aucune arène active n'est reliée à ce moniteur. Lancez une partie pour afficher les dossiers des tributs de votre district."}</p>
      <small>TERMINAL DISPONIBLE · SURVEILLANCE EN VEILLE</small>
    </section>
  );
}

export default function PanemGameMonitor({ view, simulation, mentorDistrict, multiplayerSession, onClose }: Props) {
  return (
    <section className="panem-game-monitor" data-view={view} aria-label={view === "live" ? "LIN · Messagerie des mentors" : "Dossiers des tributs du district"}>
      <header className="panem-game-monitor-topbar">
        <span className="panem-game-monitor-brand"><i /> {view === "live" ? "LIN · RÉSEAU DES MENTORS" : "DOSSIERS DE TRIBUTS · PANEM"}</span>
        <button type="button" onClick={onClose} aria-label="Fermer le panneau de suivi">FERMER ×</button>
      </header>
      {!simulation
        ? <PanemMonitorStandby view={view} />
        : view === "live"
          ? <LiveArenaView simulation={simulation} mentorDistrict={mentorDistrict} multiplayerSession={multiplayerSession} />
          : <TributeDistrictView simulation={simulation} mentorDistrict={mentorDistrict} />}
    </section>
  );
}
