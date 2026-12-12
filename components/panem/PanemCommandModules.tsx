"use client";

import type { MentorStrategyId, SimulationEventLog, SimulationState, Tribute } from "@/lib/model";

type MentorProps = {
  simulation: SimulationState;
  mentorDistrict: number | null;
};

type StrategyProps = MentorProps & {
  canChangeStrategy: boolean;
  onChooseStrategy: (strategy: MentorStrategyId) => void;
};

const STRATEGIES: Array<{
  id: MentorStrategyId;
  label: string;
  short: string;
  description: string;
}> = [
  { id: "equilibree", label: "POLYVALENTE", short: "Équilibre", description: "Aucune préférence marquée : les aptitudes, les traits et la situation dominent." },
  { id: "prudente", label: "PRUDENTE", short: "Préserver", description: "Favorise les initiatives de survie et réduit l'inclination aux affrontements." },
  { id: "discrete", label: "DISCRÈTE", short: "Éviter l'exposition", description: "Favorise la dissimulation, la vigilance et les approches indirectes." },
  { id: "diplomate", label: "DIPLOMATE", short: "Coopérer", description: "Favorise les initiatives sociales et les alliances lorsqu'elles sont possibles." },
  { id: "opportuniste", label: "OPPORTUNISTE", short: "Saisir les occasions", description: "Favorise la recherche de ressources et les occasions de ravitaillement." },
  { id: "offensive", label: "OFFENSIVE", short: "Prendre des risques", description: "Favorise les initiatives de confrontation sans garantir leur réussite." }
];

function eventCategory(event: SimulationEventLog): string {
  const id = event.definitionId.toLocaleLowerCase("fr");
  if (/(duel|clash|ambush|attack|betrayal|rival)/.test(id) || event.outcome === "elimination") return "AFFRONTEMENT";
  if (/(pact|shared_fire|family_memory|confession|watch_rescue|morale_pact)/.test(id) || event.outcome === "alliance") return "COOPÉRATION";
  if (/(hide|escape|shelter|watch|tracks|decoy)/.test(id)) return "DISCRÉTION";
  if (/(forage|loot|cache|resource|supply|find_water|find_food)/.test(id) || event.outcome === "ressource") return "RESSOURCES";
  if (/(recovery|first_aid|rescue)/.test(id) || event.outcome === "soin") return "RÉCUPÉRATION";
  if (event.outcome === "blessure") return "DANGER";
  return "AUTRE";
}

function outcomeLabel(event: SimulationEventLog): string {
  switch (event.outcome) {
    case "elimination": return "ÉLIMINATION";
    case "alliance": return "ALLIANCE";
    case "blessure": return "BLESSURE OBSERVÉE";
    case "soin": return "SOINS OBSERVÉS";
    case "ressource": return "RESSOURCE DÉCOUVERTE";
    case "cadeau_sponsor": return "COLIS À L'ÉCRAN";
    default: return "TRANSMISSION";
  }
}

function getDistrictTributes(simulation: SimulationState, district: number | null): Tribute[] {
  if (district === null) return [];
  return simulation.participantTributes
    .filter((tribute) => tribute.district === district)
    .sort((left, right) => left.name.localeCompare(right.name, "fr"));
}

function getDistrictEvents(simulation: SimulationState, district: number | null): SimulationEventLog[] {
  if (district === null) return [];
  const ids = new Set(getDistrictTributes(simulation, district).map((tribute) => tribute.id));
  return simulation.events
    .filter((event) => event.participantIds.some((id) => ids.has(id)) || (event.eliminatedTributeId ? ids.has(event.eliminatedTributeId) : false))
    .sort((left, right) => left.sequence - right.sequence);
}

export function PanemMentorObservation({ simulation, mentorDistrict }: MentorProps) {
  const tributes = getDistrictTributes(simulation, mentorDistrict);
  const events = getDistrictEvents(simulation, mentorDistrict);
  const categories = ["AFFRONTEMENT", "COOPÉRATION", "DISCRÉTION", "RESSOURCES", "RÉCUPÉRATION", "DANGER"];
  const counts = categories.map((label) => ({ label, count: events.filter((event) => eventCategory(event) === label).length }));
  const visibleEvents = [...events].reverse().slice(0, 12);
  const rosterById = new Map(simulation.roster.map((entry) => [entry.tributeId, entry]));

  return (
    <section className="panem-command-view panem-command-view--observation" aria-label="Observations publiques du district">
      <header className="panem-command-heading">
        <div>
          <span className="panem-command-eyebrow">RÉSEAU DES CAMÉRAS · INFORMATIONS PUBLIQUES</span>
          <h2>OBSERVATION · DISTRICT {mentorDistrict === null ? "—" : String(mentorDistrict).padStart(2, "0")}</h2>
        </div>
        <span className="panem-command-counter">{events.length} FAIT(S) TRANSMIS</span>
      </header>

      {mentorDistrict === null ? (
        <p className="panem-command-empty">Le district du mentor sera affiché lorsque son tribut sera inscrit.</p>
      ) : (
        <>
          <div className="panem-command-observation-notice">
            <strong>CE QUE LES CAMÉRAS ONT VU</strong>
            <p>Cette console ne révèle ni le sac, ni l'équipement, ni les besoins internes, ni la position exacte des tributs. Elle ne montre que les événements rendus publics par l'arène.</p>
          </div>

          <div className="panem-command-pattern-grid" aria-label="Tendances issues des événements observés">
            {counts.map((item) => (
              <div className="panem-command-pattern" key={item.label}>
                <strong>{String(item.count).padStart(2, "0")}</strong>
                <span>{item.label}</span>
              </div>
            ))}
          </div>

          <section className="panem-command-observed-tributes">
            <header><strong>ACTIVITÉ DES TRIBUTS</strong><small>{tributes.length} INSCRIT(S)</small></header>
            {tributes.length === 0 ? (
              <p className="panem-command-empty">Aucun tribut de ce district n'est rattaché à cette édition.</p>
            ) : (
              <div className="panem-command-tribute-grid">
                {tributes.map((tribute) => {
                  const personalEvents = events.filter((event) => event.participantIds.includes(tribute.id) || event.eliminatedTributeId === tribute.id);
                  const last = personalEvents[personalEvents.length - 1];
                  const entry = rosterById.get(tribute.id);
                  return (
                    <article className="panem-command-tribute" key={tribute.id}>
                      <div className="panem-command-tribute-title">
                        <strong>{tribute.name}</strong>
                        <span className={entry?.alive ? "is-alive" : "is-eliminated"}>{entry?.alive ? "EN JEU" : "ÉLIMINÉ"}</span>
                      </div>
                      <small>{personalEvents.length} TRANSMISSION(S) ASSOCIÉE(S)</small>
                      <p>{last ? last.title + " · " + eventCategory(last) : "Aucune action individuelle retransmise pour le moment."}</p>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <section className="panem-command-event-log">
            <header><strong>DERNIÈRES OBSERVATIONS</strong><small>ORDRE CHRONOLOGIQUE INVERSÉ</small></header>
            {visibleEvents.length === 0 ? (
              <p className="panem-command-empty">Les premières images de l'arène apparaîtront ici.</p>
            ) : visibleEvents.map((event) => (
              <article className={"panem-command-event is-" + event.outcome} key={event.id}>
                <span className="panem-command-event-sequence">#{String(event.sequence).padStart(2, "0")}</span>
                <div>
                  <small>JOUR {event.day} · {outcomeLabel(event)} · {eventCategory(event)}</small>
                  <strong>{event.title}</strong>
                  <p>{event.text}</p>
                </div>
              </article>
            ))}
          </section>
        </>
      )}
    </section>
  );
}

function recommendationFor(events: SimulationEventLog[]): { strategy: MentorStrategyId; reason: string; confidence: string } {
  const recent = events.slice(-10);
  const injuries = recent.filter((event) => event.outcome === "blessure").length;
  const conflicts = recent.filter((event) => eventCategory(event) === "AFFRONTEMENT").length;
  const alliances = recent.filter((event) => event.outcome === "alliance" || eventCategory(event) === "COOPÉRATION").length;
  const betrayals = recent.filter((event) => /betrayal|sabotage|rival/.test(event.definitionId)).length;
  const resources = recent.filter((event) => eventCategory(event) === "RESSOURCES").length;
  const confidence = recent.length >= 7 ? "TENDANCE RÉCURRENTE" : recent.length >= 3 ? "TENDANCE À CONFIRMER" : "PEU DE DONNÉES";

  if (injuries >= 2 || (conflicts >= 3 && injuries >= 1)) {
    return { strategy: "prudente", reason: "Plusieurs blessures ou affrontements ont été retransmis. Une doctrine prudente réduit la priorité des initiatives risquées.", confidence };
  }
  if (betrayals >= 1 || (conflicts >= 2 && alliances === 0)) {
    return { strategy: "discrete", reason: "Les images montrent de la méfiance ou des confrontations. Une approche discrète limite l'exposition aux rencontres dangereuses.", confidence };
  }
  if (alliances >= 2 && betrayals === 0) {
    return { strategy: "diplomate", reason: "Les transmissions montrent plusieurs coopérations sans trahison récente. Une doctrine diplomate peut renforcer cette tendance.", confidence };
  }
  if (resources >= 2) {
    return { strategy: "opportuniste", reason: "Les tributs ont souvent saisi des occasions de ravitaillement ou de collecte. Une doctrine opportuniste peut favoriser ces initiatives.", confidence };
  }
  return { strategy: "equilibree", reason: "Les observations ne révèlent pas encore de tendance assez nette. Une doctrine polyvalente laisse les aptitudes et les circonstances guider les décisions.", confidence };
}

export function PanemMentorStrategy({ simulation, mentorDistrict, canChangeStrategy, onChooseStrategy }: StrategyProps) {
  const events = getDistrictEvents(simulation, mentorDistrict);
  const recommendation = recommendationFor(events);
  const current = mentorDistrict === null ? "equilibree" : simulation.mentorStrategies?.[String(mentorDistrict)] ?? "equilibree";
  const currentProfile = STRATEGIES.find((strategy) => strategy.id === current) ?? STRATEGIES[0];
  const recommendedProfile = STRATEGIES.find((strategy) => strategy.id === recommendation.strategy) ?? STRATEGIES[0];

  return (
    <section className="panem-command-view panem-command-view--strategy" aria-label="Stratégie comportementale du mentor">
      <header className="panem-command-heading">
        <div>
          <span className="panem-command-eyebrow">CELLULE DE PLANIFICATION · CONSEILS FONDÉS SUR LES FAITS</span>
          <h2>STRATÉGIE · DISTRICT {mentorDistrict === null ? "—" : String(mentorDistrict).padStart(2, "0")}</h2>
        </div>
        <span className="panem-command-counter">{events.slice(-10).length} OBSERVATION(S) ANALYSÉE(S)</span>
      </header>

      {mentorDistrict === null ? (
        <p className="panem-command-empty">Le district du mentor sera affiché lorsque son tribut sera inscrit.</p>
      ) : (
        <>
          <div className="panem-command-current-strategy">
            <span>DOCTRINE ACTUELLE</span>
            <strong>{currentProfile.label}</strong>
            <p>{currentProfile.description}</p>
          </div>

          <div className="panem-command-recommendation">
            <div>
              <span>ANALYSE DES DERNIÈRES TRANSMISSIONS</span>
              <strong>CONSEIL : {recommendedProfile.label}</strong>
              <small>{recommendation.confidence} · {events.slice(-10).length} ÉVÉNEMENT(S)</small>
            </div>
            <p>{recommendation.reason}</p>
            <button type="button" disabled={!canChangeStrategy || current === recommendation.strategy || simulation.status !== "running"}
              onClick={() => onChooseStrategy(recommendation.strategy)}>
              ADOPTER CE CONSEIL
            </button>
          </div>

          <section className="panem-command-doctrines">
            <header><strong>CHOISIR UNE DOCTRINE</strong><small>INFLUENCE LIMITÉE · AUCUN ORDRE DIRECT</small></header>
            <div className="panem-command-doctrine-grid">
              {STRATEGIES.map((strategy) => (
                <button type="button" key={strategy.id}
                  className={current === strategy.id ? "is-selected" : ""}
                  aria-pressed={current === strategy.id}
                  disabled={!canChangeStrategy || simulation.status !== "running" || current === strategy.id}
                  onClick={() => onChooseStrategy(strategy.id)}>
                  <strong>{strategy.label}</strong>
                  <span>{strategy.short}</span>
                  {current === strategy.id && <small>EN COURS</small>}
                </button>
              ))}
            </div>
          </section>

          <div className="panem-command-strategy-disclaimer">
            <strong>LE TRIBUT RESTE AUTONOME</strong>
            <p>Tu ne choisis ni sa destination, ni son geste, ni l'objet qu'il utilise. La doctrine ne fait qu'infléchir légèrement les probabilités de certains types d'initiative. Ses aptitudes, ses traits, ses relations, ses besoins et les dangers de l'arène continuent de peser sur chaque décision. Aucun choix ne garantit la victoire.</p>
            {!canChangeStrategy && <small>Cette session est en lecture seule : seuls les mentors du district peuvent changer sa doctrine.</small>}
          </div>
        </>
      )}
    </section>
  );
}
