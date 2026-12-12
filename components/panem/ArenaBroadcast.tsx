"use client";

import type { SimulationState, Tribute } from "@/lib/model";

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
  mentorDistrict?: number | null;
};

function labelForOutcome(outcome: string): string {
  switch (outcome) {
    case "elimination": return "ÉLIMINATION";
    case "alliance": return "ALLIANCE";
    case "blessure": return "BLESSURE OBSERVÉE";
    case "soin": return "SOINS OBSERVÉS";
    case "ressource": return "RESSOURCE SIGNALÉE";
    case "cadeau_sponsor": return "COLIS LIVRÉ";
    default: return "FAIT PUBLIC";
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
  mentorDistrict = null
}: Props) {
  const participants = simulation.participantTributes;
  const participantById = new Map(participants.map((tribute) => [tribute.id, tribute]));
  const livingEntries = simulation.roster.filter((entry) => entry.alive);
  const eliminatedCount = simulation.roster.length - livingEntries.length;
  const latestEvent = simulation.events[simulation.events.length - 1];
  const recentEvents = [...simulation.events].slice(-7).reverse();
  const isLive = simulation.status === "running";
  const winner = simulation.winnerTributeId ? participantById.get(simulation.winnerTributeId) : undefined;
  const districtTributes = mentorDistrict === null
    ? []
    : participants.filter((tribute) => tribute.district === mentorDistrict);
  const districtTributeIds = new Set(districtTributes.map((tribute) => tribute.id));
  const districtEvents = simulation.events.filter((entry) =>
    entry.participantIds.some((id) => districtTributeIds.has(id))
  ).slice(-6).reverse();

  return (
    <section
      className="arena-broadcast arena-mentor-console"
      data-biome={simulation.arena.biomeId}
      data-status={simulation.status}
      data-mode={simulation.origin}
      aria-label="Cellule de mentorat et suivi public de l'arène"
    >
      <header className="arena-mentor-masthead">
        <div className="arena-mentor-brand">
          <span className="arena-mentor-seal" aria-hidden="true">HG</span>
          <span>
            <strong>CELLULE DU MENTOR</strong>
            <small>LES JEUX DE PANEM · SUIVI DE DISTRICT</small>
          </span>
        </div>
        <div className="arena-mentor-state">
          {modeLabel} · {phaseLabel.toUpperCase()} · {isLive ? "ÉDITION EN COURS" : "ÉDITION CLÔTURÉE"}
        </div>
      </header>

      <section className="arena-mentor-stage" aria-label="Dernière situation publique de l'arène">
        <div className="arena-mentor-stage-visual" data-biome={simulation.arena.biomeId}>
          {simulation.arena.biomeId === "foret_boreale" && (
            <video className="arena-broadcast-footage" autoPlay muted loop playsInline preload="metadata" aria-hidden="true">
              <source src="/media/panem/arena-forest.mp4" type="video/mp4" />
            </video>
          )}
          <div className="arena-mentor-stage-shade" aria-hidden="true" />
          <div className="arena-mentor-stage-copy">
            <small>
              {latestEvent
                ? "DERNIÈRE TRANSMISSION PUBLIQUE · ÉVÉNEMENT " + String(latestEvent.sequence).padStart(2, "0")
                : "OUVERTURE DE L'ARÈNE"}
            </small>
            <h1>
              {simulation.status === "finished"
                ? "L'ÉDITION EST TERMINÉE"
                : latestEvent?.title ?? simulation.arena.arenaName}
            </h1>
            <p>
              {simulation.status === "finished"
                ? (winner ? winner.name + " du District " + winner.district + " est déclaré vainqueur." : "L'édition est clôturée.")
                : latestEvent?.text ?? simulation.arena.description}
            </p>
          </div>
        </div>
        <aside className="arena-mentor-field-note">
          <span>VOTRE DISTRICT</span>
          <strong>{mentorDistrict === null ? "Non sélectionné" : "DISTRICT " + String(mentorDistrict).padStart(2, "0")}</strong>
          <small>
            {mentorDistrict === null
              ? "Le dossier personnel du mentor n'est pas associé à un district."
              : districtTributes.length + " tribut(s) inscrit(s) dans cette édition."}
          </small>
          {winner && <small>VAINQUEUR · {winner.name} · DISTRICT {String(winner.district).padStart(2, "0")}</small>}
        </aside>
      </section>

      <div className="arena-mentor-facts" aria-label="Faits publics de l'édition">
        <div className="arena-mentor-fact"><strong>{String(livingEntries.length).padStart(2, "0")}</strong><span>TRIBUTS ENCORE EN JEU</span></div>
        <div className="arena-mentor-fact"><strong>{String(eliminatedCount).padStart(2, "0")}</strong><span>ÉLIMINATIONS CONSTATÉES</span></div>
        <div className="arena-mentor-fact"><strong>{String(simulation.alliances.length).padStart(2, "0")}</strong><span>ALLIANCES ENREGISTRÉES</span></div>
        <div className="arena-mentor-fact"><strong>{String(Math.max(0, simulation.events.length - 1)).padStart(2, "0")}</strong><span>FAITS CONSIGNÉS</span></div>
      </div>

      <div className="arena-mentor-columns">
        <section className="arena-mentor-section" aria-label="Dossier des tributs du district du mentor">
          <header className="arena-mentor-section-heading">
            <strong>VOS TRIBUTS</strong>
            <small>{mentorDistrict === null ? "DISTRICT NON DÉFINI" : "DISTRICT " + String(mentorDistrict).padStart(2, "0")}</small>
          </header>
          {mentorDistrict === null ? (
            <p className="arena-mentor-empty">Aucun district mentor n'est associé à cette vue. Les événements publics restent consultables à côté.</p>
          ) : districtTributes.length === 0 ? (
            <p className="arena-mentor-empty">Aucun tribut de ce district ne figure dans le roster de cette édition.</p>
          ) : (
            <div className="arena-mentor-tribute-list">
              {districtTributes.map((tribute) => {
                const rosterEntry = simulation.roster.find((entry) => entry.tributeId === tribute.id);
                const isAlive = rosterEntry?.alive ?? null;
                const lastSignal = [...simulation.events].reverse().find((entry) => entry.participantIds.includes(tribute.id));
                return (
                  <article className="arena-mentor-tribute" key={tribute.id}>
                    <span className="arena-mentor-tribute-portrait">
                      {tribute.portrait ? <img src={tribute.portrait} alt="" /> : initials(tribute)}
                    </span>
                    <span>
                      <strong>{tribute.name || "Tribut sans nom"}</strong>
                      <small>{tribute.age} ANS · DISTRICT {String(tribute.district).padStart(2, "0")}</small>
                      <small>{lastSignal ? "DERNIER FAIT PUBLIC · " + lastSignal.title : "AUCUN FAIT PUBLIC INDIVIDUEL CONSIGNÉ"}</small>
                    </span>
                    <span className={"arena-mentor-tribute-status" + (isAlive === false ? " is-out" : "")}>
                      {isAlive === true ? "ENCORE DANS L'ARÈNE" : isAlive === false ? "ÉLIMINÉ" : "STATUT NON CONFIRMÉ"}
                    </span>
                  </article>
                );
              })}
            </div>
          )}
          <div className="arena-mentor-weather">
            <span>CONDITIONS PUBLIQUES</span>
            <strong>{simulation.arena.weather.icon} {simulation.arena.weather.label} · {simulation.arena.weather.temperatureC} °C</strong>
            <p>{simulation.arena.weather.description}</p>
            <p>{simulation.arena.arenaName} · {simulation.arena.biomeName} · {simulation.arena.climate}</p>
          </div>
        </section>

        <section className="arena-mentor-section" aria-label="Journal des événements publics">
          <header className="arena-mentor-section-heading">
            <strong>JOURNAL DES FAITS PUBLICS</strong>
            <small>{simulation.events.length} TRANSMISSION(S)</small>
          </header>
          {recentEvents.length === 0 ? (
            <p className="arena-mentor-empty">Aucun événement n'a encore été consigné.</p>
          ) : recentEvents.map((entry) => {
            const names = entry.participantIds
              .map((id) => participantById.get(id)?.name)
              .filter((name): name is string => Boolean(name));
            return (
              <article className="arena-mentor-event" key={entry.id}>
                <span className="arena-mentor-event-index">{String(entry.sequence).padStart(2, "0")}</span>
                <div>
                  <small>JOUR {String(entry.day).padStart(2, "0")} · {labelForOutcome(entry.outcome)}</small>
                  <strong>{entry.title}</strong>
                  <p>{entry.text}</p>
                  {names.length > 0 && <small>PERSONNES CITÉES · {names.join(" · ")}</small>}
                </div>
              </article>
            );
          })}
        </section>
      </div>

      {mentorDistrict !== null && districtEvents.length > 0 && (
        <section className="arena-mentor-section" aria-label="Faits publics concernant le district du mentor">
          <header className="arena-mentor-section-heading">
            <strong>CHRONOLOGIE DE VOTRE DISTRICT</strong>
            <small>{districtEvents.length} FAIT(S) PUBLIC(S)</small>
          </header>
          {districtEvents.map((entry) => (
            <article className="arena-mentor-event" key={"district-" + entry.id}>
              <span className="arena-mentor-event-index">{String(entry.sequence).padStart(2, "0")}</span>
              <div>
                <small>JOUR {String(entry.day).padStart(2, "0")} · {labelForOutcome(entry.outcome)}</small>
                <strong>{entry.title}</strong>
                <p>{entry.text}</p>
              </div>
            </article>
          ))}
        </section>
      )}

      <footer className="arena-mentor-controls">
        <span className="arena-mentor-controls-status">
          {!isLive
            ? "CONSULTATION DE L'ÉDITION CLÔTURÉE"
            : automaticProgression
              ? (paused ? "PROGRESSION AUTOMATIQUE EN PAUSE" : "PROGRESSION AUTOMATIQUE ACTIVE")
              : "AVANCEMENT MANUEL DE L'ÉDITION"}
        </span>
        {onBack && (
          <button className="button button-outline" type="button" onClick={onBack}>RETOUR AU RÉSEAU</button>
        )}
        {canControl && isLive && (
          <div className="arena-mentor-controls-actions">
            {automaticProgression && (
              <button className="button button-outline" type="button" onClick={onTogglePause}>
                {paused ? "REPRENDRE" : "METTRE EN PAUSE"}
              </button>
            )}
            <button className="button button-primary" type="button" onClick={onAdvance}>
              {automaticProgression ? "RÉVÉLER LE FAIT SUIVANT" : "FAIT SUIVANT"} →
            </button>
          </div>
        )}
        {!canControl && isLive && <span className="arena-broadcast-synced">SESSION SYNCHRONISÉE</span>}
      </footer>

      <p className="arena-mentor-empty" role="note">
        Les informations affichées correspondent aux faits connus et aux transmissions publiques de l'édition. Aucun état de santé chiffré, besoin privé, inventaire caché ni position inconnue n'est supposé.
      </p>
    </section>
  );
}
