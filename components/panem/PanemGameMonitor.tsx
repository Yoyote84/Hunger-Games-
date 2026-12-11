"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { MultiplayerSession } from "@/components/MultiplayerPanel";
import type { SimulationEventLog, SimulationState, SimulatedTribute, Tribute } from "@/lib/model";
import { buildMentorOpeningMessages, createMentorEventReaction, createMentorProfiles, createMentorReply } from "@/lib/mentor-dialogue";
import type { MentorChatMessage } from "@/lib/mentor-dialogue";
import { getPhaseLabel } from "@/lib/narrative";
import { getArenaTerrainColor } from "@/lib/arena-map";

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

function fallbackPosition(id: string, index: number, entry: SimulatedTribute) {
  const hash = id.split("").reduce((value, character) => value * 31 + character.charCodeAt(0), 7);
  const angle = (index + Math.abs(hash % 13) / 13) * 2.399963;
  return {
    x: Number.isFinite(entry.mapX) ? Math.min(95, Math.max(5, Number(entry.mapX))) : 50 + Math.cos(angle) * 38,
    y: Number.isFinite(entry.mapY) ? Math.min(92, Math.max(8, Number(entry.mapY))) : 50 + Math.sin(angle) * 32
  };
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
  const peopleById = new Map(simulation.participantTributes.map((tribute) => [tribute.id, tribute]));
  const tacticalMap = simulation.arena.tacticalMap;
  const markers = simulation.roster.map((entry, index) => {
    const tribute = peopleById.get(entry.tributeId);
    return tribute ? {
      entry, tribute, ...fallbackPosition(tribute.id, index, entry),
      cellX: Number.isFinite(entry.mapCellX) ? Number(entry.mapCellX) : Math.round((Number(entry.mapX ?? 50) / 100) * (tacticalMap.width - 1)),
      cellY: Number.isFinite(entry.mapCellY) ? Number(entry.mapCellY) : Math.round((Number(entry.mapY ?? 50) / 100) * (tacticalMap.height - 1))
    } : null;
  }).filter((item): item is { entry: SimulatedTribute; tribute: Tribute; x: number; y: number; cellX:number; cellY:number } => item !== null);
  const recentEvents = [...simulation.events].slice(-10).reverse();
  const livingCount = simulation.roster.filter((entry) => entry.alive).length;
  const simulatedChatAvailable = simulation.origin === "solo" || simulation.origin === "creative";
  const mentorProfiles = useMemo(
    () => createMentorProfiles(simulation, mentorDistrict),
    [simulation.id, simulation.origin, mentorDistrict]
  );
  const [feedMode, setFeedMode] = useState<"journal" | "global" | "district">("journal");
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

  const tileWidth = 1000 / tacticalMap.width;
  const tileHeight = 560 / tacticalMap.height;

  return (
    <section className="panem-game-monitor-content panem-game-monitor-content--live">
      <section className="panem-live-map-panel" aria-label="Carte tactique de l’arène">
        <header className="panem-live-section-heading">
          <span>CARTE TACTIQUE · {simulation.arena.biomeName.toLocaleUpperCase("fr")}</span>
          <small>{livingCount}/{simulation.roster.length} EN JEU · J{String(simulation.day).padStart(2, "0")}</small>
        </header>
        <div className="panem-live-map">
          <svg viewBox="0 0 1000 560" role="img" aria-label={"Carte tactique de " + simulation.arena.arenaName}>
            <defs>
              <pattern id="panem-live-map-grid" width="50" height="50" patternUnits="userSpaceOnUse">
                <path d="M50 0H0V50" fill="none" stroke="rgba(196,213,164,.16)" strokeWidth="1" />
              </pattern>
              <radialGradient id="panem-live-map-glow">
                <stop offset="0" stopColor="#879c69" stopOpacity=".24" />
                <stop offset="1" stopColor="#14271b" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="1000" height="560" fill="#12271c" />
            <rect width="1000" height="560" fill="url(#panem-live-map-glow)" />
            <rect width="1000" height="560" fill="url(#panem-live-map-grid)" />
            {tacticalMap.cells.map((cell) => (
              <rect key={cell.x + ":" + cell.y}
                x={cell.x * tileWidth} y={cell.y * tileHeight}
                width={tileWidth + 0.35} height={tileHeight + 0.35}
                fill={getArenaTerrainColor(cell.terrain)}
                opacity={0.78 + cell.elevation / 450}
                stroke="rgba(9,20,13,.34)" strokeWidth="1.2">
                <title>{cell.terrain.replace(/_/g, " ")} · altitude {cell.elevation} · {cell.passable ? "terrain franchissable" : "obstacle infranchissable"}</title>
              </rect>
            ))}
            <rect width="1000" height="560" fill="url(#panem-live-map-grid)" opacity=".38" />
            <circle cx="500" cy="280" r="82" fill="#0a1710" stroke="#b79b64" strokeWidth="3" strokeDasharray="8 8" opacity=".74" />
            <circle cx="500" cy="280" r="12" fill="#d2bd84" opacity=".65" />
            <text x="500" y="252" textAnchor="middle" fill="#d7c89f" fontSize="16" letterSpacing="4">CORNUCOPIA</text>
            {markers.map(({ entry, tribute, x, y, cellX, cellY }, index) => (
              <g
                className={"panem-game-map-marker" + (mentorDistrict !== null && tribute.district === mentorDistrict ? " is-mentor-district" : "") + (!entry.alive ? " is-eliminated" : "")}
                key={tribute.id}
                transform={"translate(" + ((cellX + 0.5) * tileWidth) + " " + ((cellY + 0.5) * tileHeight) + ")"}
                style={{ transitionDelay: ((index % 7) * 90) + "ms" }}
              >
                <title>{tribute.name} · District {tribute.district} · {entry.alive ? "En jeu" : "Éliminé"}</title>
                <circle className="panem-game-map-marker-halo" r="22" />
                <circle className="panem-game-map-marker-dot" r="12" />
                <text x="0" y="4" textAnchor="middle">D{tribute.district}</text>
              </g>
            ))}
            <text x="24" y="32" fill="#c6d6ad" fontSize="14" letterSpacing="3">PANEM · RÉSEAU DE SURVEILLANCE</text>
            <text x="976" y="536" textAnchor="end" fill="#a5b68f" fontSize="12">POSITIONS ACTUALISÉES À CHAQUE ÉVÉNEMENT</text>
          </svg>
        </div>
        <div className="panem-live-map-legend">
          <span><i className="is-mentor-district" /> NOTRE DISTRICT {mentorDistrict === null ? "—" : String(mentorDistrict).padStart(2, "0")}</span>
          <span><i className="is-other-district" /> AUTRES DISTRICTS</span>
          <span><i className="is-eliminated" /> ÉLIMINÉ</span>
        </div>
      </section>
      <section className="panem-live-feed-panel" aria-label="Journal et communications des Jeux">
        <header className="panem-live-section-heading panem-live-feed-heading">
          <div>
            <span>{feedMode === "journal" ? "JOURNAL DU DIRECT" : feedMode === "global" ? "CANAL GLOBAL" : "CANAL DISTRICT"}</span>
            <small>TRANSMISSION #{String(simulation.sequence).padStart(3, "0")}</small>
          </div>
          <nav className="panem-live-feed-tabs" aria-label="Choisir le canal">
            <button type="button" className={feedMode === "journal" ? "is-active" : ""} aria-pressed={feedMode === "journal"} onClick={() => setFeedMode("journal")}>JOURNAL</button>
            <button type="button" className={feedMode === "global" ? "is-active" : ""} aria-pressed={feedMode === "global"} onClick={() => setFeedMode("global")}>GLOBAL</button>
            <button type="button" className={feedMode === "district" ? "is-active" : ""} aria-pressed={feedMode === "district"} onClick={() => setFeedMode("district")}>DISTRICT</button>
          </nav>
        </header>
        {feedMode === "journal" && (
          <div className="panem-live-feed">
            {recentEvents.map((event) => {
              const names = event.participantIds
                .map((id) => peopleById.get(id))
                .filter((tribute): tribute is Tribute => Boolean(tribute));
              return (
                <article className={"panem-live-feed-event is-" + event.outcome} key={event.id}>
                  <span className="panem-live-feed-time">J{String(event.day).padStart(2, "0")} · {timeLabel(event.createdAt)}</span>
                  <div>
                    <strong>{event.title}</strong>
                    {names.length > 0 && <small>{names.map((tribute) => tribute.name + " · D" + tribute.district).join(" / ")}</small>}
                    <p>{event.text}</p>
                  </div>
                  <span className="panem-live-feed-tag">{outcomeLabel(event.outcome)}</span>
                </article>
              );
            })}
          </div>
        )}
        {feedMode === "global" && (
          <div className="panem-live-chat">
            {simulatedChatAvailable ? (
              <>
                <div className="panem-live-chat-disclaimer">MENTORS SIMULÉS · DIALOGUES LOCAUX · AUCUN JOUEUR HUMAIN</div>
                {mentorProfiles.length === 0 ? (
                  <p className="panem-live-chat-empty">Aucun autre district représenté dans cette arène pour le moment.</p>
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
                <form className="panem-live-chat-compose" onSubmit={(event) => {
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
                }}>
                  <label className="panem-live-chat-compose-label" htmlFor="panem-global-chat-input">MESSAGE AU RÉSEAU DES MENTORS</label>
                  <div>
                    <input id="panem-global-chat-input" value={chatDraft} onChange={(event) => setChatDraft(event.target.value)} maxLength={320} placeholder="Écrire un message…" disabled={mentorProfiles.length === 0} />
                    <button type="submit" disabled={!chatDraft.trim() || mentorProfiles.length === 0}>ENVOYER</button>
                  </div>
                </form>
              </>
            ) : (
              <HumanMentorChat session={multiplayerSession} channelName="global" simulationId={simulation.id} />
            )}
          </div>
        )}
        {feedMode === "district" && (
          simulation.origin === "multijoueur" ? (
            <HumanMentorChat session={multiplayerSession} channelName="district" simulationId={simulation.id} />
          ) : (
            <div className="panem-live-chat-unavailable">
              <strong>CANAL DISTRICT NON OUVERT EN LOCAL</strong>
              <p>En Solo et Créatif, les conversations simulées sont réunies dans le canal Global. Le canal District est réservé aux mentors humains d'une même salle multijoueur.</p>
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
      <h2>{view === "live" ? "LIN · LIAISON INSTANTANÉE NATIONALE" : "TRIBUTS · DOSSIERS DE DISTRICT"}</h2>
      <div className="panem-monitor-standby-signal"><i /> SIGNAL EN ATTENTE</div>
      <p>Aucune arène active n'est reliée à ce moniteur. Lancez une partie pour afficher les positions, les événements et les dossiers de tributs.</p>
      <small>TERMINAL DISPONIBLE · SURVEILLANCE EN VEILLE</small>
    </section>
  );
}

export default function PanemGameMonitor({ view, simulation, mentorDistrict, multiplayerSession, onClose }: Props) {
  return (
    <section className="panem-game-monitor" data-view={view} aria-label={view === "live" ? "Liaison instantanée nationale" : "Dossiers des tributs du district"}>
      <header className="panem-game-monitor-topbar">
        <span className="panem-game-monitor-brand"><i /> TERMINAL DE SURVEILLANCE · PANEM</span>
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
