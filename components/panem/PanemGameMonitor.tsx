"use client";

import type { SimulationEventLog, SimulationState, SimulatedTribute, Tribute } from "@/lib/model";
import { getPhaseLabel } from "@/lib/narrative";

type Props = {
  view: "tributes" | "live";
  simulation: SimulationState;
  mentorDistrict: number | null;
  onClose: () => void;
};

function initials(name: string): string {
  return name.trim().split(/\\s+/).slice(0, 2).map((part) => part.charAt(0)).join("").toUpperCase();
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

function LiveArenaView({
  simulation,
  mentorDistrict
}: {
  simulation: SimulationState;
  mentorDistrict: number | null;
}) {
  const peopleById = new Map(simulation.participantTributes.map((tribute) => [tribute.id, tribute]));
  const markers = simulation.roster.map((entry, index) => {
    const tribute = peopleById.get(entry.tributeId);
    return tribute ? { entry, tribute, ...fallbackPosition(tribute.id, index, entry) } : null;
  }).filter((item): item is { entry: SimulatedTribute; tribute: Tribute; x: number; y: number } => item !== null);
  const recentEvents = [...simulation.events].slice(-10).reverse();
  const livingCount = simulation.roster.filter((entry) => entry.alive).length;

  return (
    <section className="panem-game-monitor-content panem-game-monitor-content--live">
      <section className="panem-live-map-panel" aria-label="Carte tactique de l’arène">
        <header className="panem-live-section-heading">
          <span>CARTE DE L’ARÈNE</span>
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
            <path d="M0 130C130 65 205 180 335 128S545 70 660 145 845 190 1000 112V0H0Z" fill="#38523b" opacity=".58" />
            <path d="M0 430C135 385 210 480 340 426S575 360 700 444 885 470 1000 405V560H0Z" fill="#263f2e" opacity=".9" />
            <path d="M-20 305C100 245 170 355 280 300S470 245 565 310 765 360 1020 275" fill="none" stroke="#71865a" strokeWidth="22" opacity=".18" />
            <path d="M80 0C165 110 190 160 145 260S165 430 245 560M790 0C720 110 760 185 835 260S810 440 910 560" fill="none" stroke="#c1b27b" strokeWidth="4" strokeDasharray="12 15" opacity=".25" />
            <circle cx="500" cy="280" r="82" fill="#0a1710" stroke="#b79b64" strokeWidth="3" strokeDasharray="8 8" opacity=".74" />
            <circle cx="500" cy="280" r="12" fill="#d2bd84" opacity=".65" />
            <text x="500" y="252" textAnchor="middle" fill="#d7c89f" fontSize="16" letterSpacing="4">CORNUCOPIA</text>
            {markers.map(({ entry, tribute, x, y }, index) => (
              <g
                className={"panem-game-map-marker" + (mentorDistrict !== null && tribute.district === mentorDistrict ? " is-mentor-district" : "") + (!entry.alive ? " is-eliminated" : "")}
                key={tribute.id}
                transform={"translate(" + (x * 10) + " " + (y * 5.6) + ")"}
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
      <section className="panem-live-feed-panel" aria-label="Journal des Jeux en direct">
        <header className="panem-live-section-heading">
          <span>JOURNAL DU DIRECT</span>
          <small>TRANSMISSION #{String(simulation.sequence).padStart(3, "0")}</small>
        </header>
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
      </section>
    </section>
  );
}

export default function PanemGameMonitor({ view, simulation, mentorDistrict, onClose }: Props) {
  return (
    <section className="panem-game-monitor" data-view={view} aria-label={view === "live" ? "Suivi en direct des Jeux" : "Dossiers des tributs du district"}>
      <header className="panem-game-monitor-topbar">
        <span className="panem-game-monitor-brand"><i /> TERMINAL DE SURVEILLANCE · PANEM</span>
        <button type="button" onClick={onClose} aria-label="Fermer le panneau de suivi">FERMER ×</button>
      </header>
      {view === "live"
        ? <LiveArenaView simulation={simulation} mentorDistrict={mentorDistrict} />
        : <TributeDistrictView simulation={simulation} mentorDistrict={mentorDistrict} />}
    </section>
  );
}
