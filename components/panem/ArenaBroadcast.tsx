"use client";

import type { SimulationState, Tribute } from "@/lib/model";
import TacticalArenaMap from "@/components/panem/TacticalArenaMap";

type Props = {
  simulation: SimulationState;
  modeLabel: string;
  phaseLabel: string;
  automaticProgression: boolean;
  paused: boolean;
  canControl: boolean;
  onAdvance: () => void;
  onTogglePause: () => void;
  onBack?: () => void;
  mentorDistrict: number | null;
};

function labelForOutcome(outcome: string): string {
  switch (outcome) {
    case "elimination": return "ÉLIMINATION";
    case "alliance": return "ALLIANCE";
    case "blessure": return "BLESSURE";
    case "soin": return "SOINS DANS L’ARÈNE";
    case "ressource": return "RESSOURCE DÉCOUVERTE";
    case "cadeau_sponsor": return "PARACHUTE DANS L’ARÈNE";
    default: return "ÉVÉNEMENT D’ARÈNE";
  }
}

function initials(tribute: Tribute): string {
  return tribute.name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join("").toUpperCase();
}

export default function ArenaBroadcast({
  simulation,
  modeLabel,
  phaseLabel,
  automaticProgression,
  paused,
  canControl,
  onAdvance,
  onTogglePause,
  onBack,
  mentorDistrict
}: Props) {
  const participants = simulation.participantTributes;
  const participantById = new Map(participants.map((tribute) => [tribute.id, tribute]));
  const livingEntries = simulation.roster.filter((entry) => entry.alive);
  const livingTributes = livingEntries
    .map((entry) => participantById.get(entry.tributeId))
    .filter((tribute): tribute is Tribute => Boolean(tribute));
  const eliminatedCount = simulation.roster.length - livingEntries.length;
  const latestEvent = simulation.events[simulation.events.length - 1];
  const featuredTributes = (latestEvent?.participantIds ?? [])
    .map((id) => participantById.get(id))
    .filter((tribute): tribute is Tribute => Boolean(tribute))
    .slice(0, 3);
  const recentEvents = [...simulation.events].slice(-4).reverse();
  const isLive = simulation.status === "running";
  const winner = simulation.winnerTributeId ? participantById.get(simulation.winnerTributeId) : undefined;

  return (
    <section
      className="arena-broadcast"
      data-biome={simulation.arena.biomeId}
      data-status={simulation.status}
      data-mode={simulation.origin}
      aria-label="Retransmission officielle des Jeux de Panem"
    >
      <header className="arena-broadcast-masthead">
        <div className="arena-broadcast-network">
          <span className="arena-broadcast-seal" aria-hidden="true">HG</span>
          <span>
            <strong>RÉSEAU NATIONAL DE PANEM</strong>
            <small>RETRANSMISSION OFFICIELLE DES JEUX</small>
          </span>
        </div>
        <div className="arena-broadcast-edition">
          <span>{modeLabel}</span>
          <strong>LES JEUX DE LA FAIM</strong>
        </div>
        <div className={"arena-broadcast-signal" + (isLive ? " is-live" : " is-archived")}>
          <i aria-hidden="true" />
          <span>{isLive ? "EN DIRECT" : "ÉDITION TERMINÉE"}</span>
        </div>
      </header>

      <section
        className="arena-broadcast-stage"
        data-biome={simulation.arena.biomeId}
        aria-label="Image principale de la retransmission"
      >
        {simulation.arena.biomeId === "foret_boreale" && (
          <video className="arena-broadcast-footage" autoPlay muted loop playsInline preload="metadata" aria-hidden="true">
            <source src="/media/panem/arena-forest.mp4" type="video/mp4" />
          </video>
        )}
        <div className="arena-broadcast-atmosphere" aria-hidden="true" />
        <div className="arena-broadcast-stage-topline">
          <span>CAMÉRA D’ARÈNE · CANAL 01</span>
          <span>{simulation.arena.biomeName.toUpperCase()} · {simulation.arena.climate.toUpperCase()}</span>
          <span>JOUR {String(simulation.day).padStart(2, "0")}</span>
        </div>

        <div className="arena-broadcast-scene-copy">
          <span className="arena-broadcast-kicker">
            {latestEvent ? "ÉVÉNEMENT " + String(latestEvent.sequence).padStart(2, "0") : "OUVERTURE DE L’ARÈNE"}
            {" · "}{phaseLabel.toUpperCase()}
          </span>
          <h1>
            {simulation.status === "finished"
              ? "LE VAINQUEUR EST CONNU"
              : latestEvent?.title ?? simulation.arena.arenaName}
          </h1>
          <p>
            {simulation.status === "finished"
              ? (winner ? winner.name + " du District " + winner.district + " remporte cette édition." : "L’édition est terminée.")
              : latestEvent?.text ?? simulation.arena.description}
          </p>
          {featuredTributes.length > 0 && (
            <div className="arena-broadcast-featured" aria-label="Tributs concernés par le dernier événement">
              {featuredTributes.map((tribute) => (
                <span className="arena-broadcast-featured-tribute" key={tribute.id}>
                  <span className="arena-broadcast-featured-portrait">
                    {tribute.portrait ? <img src={tribute.portrait} alt="" /> : initials(tribute)}
                  </span>
                  <span>
                    <strong>{tribute.name}</strong>
                    <small>DISTRICT {String(tribute.district).padStart(2, "0")}</small>
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>

        <aside className="arena-broadcast-scorebug" aria-label="Situation des tributs">
          <span className="arena-broadcast-scorebug-label">ENCORE EN JEU</span>
          <strong>{String(livingTributes.length).padStart(2, "0")}</strong>
          <small>SUR {String(simulation.roster.length).padStart(2, "0")}</small>
          <span className="arena-broadcast-scorebug-divider" />
          <span className="arena-broadcast-weather">{simulation.arena.weather.icon} {simulation.arena.weather.label}</span>
          <small>{simulation.arena.weather.temperatureC} °C</small>
        </aside>

        <div className="arena-broadcast-lower-third">
          <div className="arena-broadcast-lower-third-brand">
            <span>HG</span>
            <strong>{latestEvent ? labelForOutcome(latestEvent.outcome) : "OUVERTURE DES JEUX"}</strong>
          </div>
          <p>
            {featuredTributes.length
              ? featuredTributes.map((tribute) => tribute.name).join(" · ")
              : simulation.arena.arenaName + " — " + simulation.arena.biomeName}
          </p>
          <span className="arena-broadcast-lower-third-phase">J{String(simulation.day).padStart(2, "0")} / {phaseLabel.toUpperCase()}</span>
        </div>
      </section>

      <div className="arena-broadcast-scoreline" aria-label="Statistiques de la retransmission">
        <div><strong>{String(livingTributes.length).padStart(2, "0")}</strong><span>TRIBUTS EN VIE</span></div>
        <div><strong>{String(eliminatedCount).padStart(2, "0")}</strong><span>ÉLIMINATIONS</span></div>
        <div><strong>{String(simulation.alliances.length).padStart(2, "0")}</strong><span>ALLIANCES</span></div>
        <div><strong>{String(Math.max(0, simulation.events.length - 1)).padStart(2, "0")}</strong><span>ÉVÉNEMENTS</span></div>
      </div>

      <TacticalArenaMap simulation={simulation} mentorDistrict={mentorDistrict} />

      <div className="arena-broadcast-programme">
        <section className="arena-broadcast-news" aria-label="Journal du direct">
          <header className="arena-broadcast-section-heading">
            <span>FIL DU DIRECT</span>
            <small>{simulation.events.length} TRANSMISSION(S)</small>
          </header>
          {recentEvents.map((entry) => {
            const eventTributes = entry.participantIds
              .map((id) => participantById.get(id)?.name)
              .filter((name): name is string => Boolean(name));
            return (
              <article className={"arena-broadcast-news-item is-" + entry.outcome} key={entry.id}>
                <span className="arena-broadcast-news-index">{String(entry.sequence).padStart(2, "0")}</span>
                <div>
                  <small>JOUR {String(entry.day).padStart(2, "0")} · {labelForOutcome(entry.outcome)}</small>
                  <strong>{entry.title}</strong>
                  <p>{entry.text}</p>
                  {eventTributes.length > 0 && (
                    <span className="arena-broadcast-news-people">{eventTributes.join(" · ")}</span>
                  )}
                </div>
              </article>
            );
          })}
          {recentEvents.length === 0 && (
            <p className="arena-broadcast-empty">La retransmission commence. Les premières images arrivent de l’arène.</p>
          )}
        </section>

        <section className="arena-broadcast-tributes" aria-label="Tributs encore dans l’arène">
          <header className="arena-broadcast-section-heading">
            <span>LES TRIBUTS</span>
            <small>{livingTributes.length} ENCORE EN JEU</small>
          </header>
          <div className="arena-broadcast-tribute-strip">
            {livingTributes.slice(0, 8).map((tribute) => (
              <article className="arena-broadcast-tribute" key={tribute.id}>
                <span className="arena-broadcast-tribute-portrait">
                  {tribute.portrait ? <img src={tribute.portrait} alt="" /> : initials(tribute)}
                </span>
                <strong>{tribute.name}</strong>
                <small>DISTRICT {String(tribute.district).padStart(2, "0")}</small>
              </article>
            ))}
            {livingTributes.length > 8 && (
              <span className="arena-broadcast-tribute-overflow">+{livingTributes.length - 8}</span>
            )}
            {livingTributes.length === 0 && (
              <p className="arena-broadcast-empty">Aucun tribut encore en jeu.</p>
            )}
          </div>
          <div className="arena-broadcast-weather-report">
            <span>CONDITIONS DANS L’ARÈNE</span>
            <strong>{simulation.arena.weather.icon} {simulation.arena.weather.label} · {simulation.arena.weather.temperatureC} °C</strong>
            <small>{simulation.arena.weather.description}</small>
          </div>
        </section>
      </div>

      <footer className="arena-broadcast-control">
        <div className="arena-broadcast-control-status">
          <span className="arena-broadcast-control-label">RÉGIE DE RETRANSMISSION</span>
          <strong>
            {!isLive
              ? "ARCHIVES DE L’ÉDITION"
              : automaticProgression
                ? (paused ? "DIFFUSION EN PAUSE" : "PROGRESSION AUTOMATIQUE")
                : "PROGRESSION MANUELLE"}
          </strong>
        </div>
        {onBack && (
          <button className="arena-broadcast-exit" type="button" onClick={onBack}>QUITTER LE DIRECT</button>
        )}
        {canControl && isLive && (
          <div className="arena-broadcast-control-actions">
            {automaticProgression && (
              <button type="button" className="arena-broadcast-pause" onClick={onTogglePause}>
                {paused ? "REPRENDRE" : "PAUSE"}
              </button>
            )}
            <button type="button" className="arena-broadcast-next" onClick={onAdvance}>
              {automaticProgression ? "RÉVÉLER UN ÉVÉNEMENT" : "ÉVÉNEMENT SUIVANT"} →
            </button>
          </div>
        )}
        {!canControl && isLive && (
          <span className="arena-broadcast-synced">RETRANSMISSION SYNCHRONISÉE</span>
        )}
      </footer>
    </section>
  );
}
