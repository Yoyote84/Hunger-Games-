"use client";

import type { EditionArchiveRecord, MentorStrategyId, RelationshipChange, SimulationEventLog, SimulationState, Tribute } from "@/lib/model";
import { buildEditionChronicle } from "@/lib/edition-archive";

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

function relationshipChangeSummary(
  change: RelationshipChange | undefined,
  tributes: readonly Tribute[]
): string | null {
  if (!change) return null;
  const names = change.memberIds.map((id) =>
    tributes.find((tribute) => tribute.id === id)?.name ?? "Tribut inconnu"
  );
  const signed = (value: number) => (value > 0 ? "+" : "") + String(value);
  const label = ({
    confiance: "CONFIANCE RENFORCÉE",
    solidarite: "SOLIDARITÉ",
    trahison: "TRAHISON",
    agression: "AGRESSION",
    reconciliation: "RÉCONCILIATION"
  } as const)[change.effect];
  return `${names[0]} ↔ ${names[1]} · ${label} · CONFIANCE ${signed(change.trustAfter - change.trustBefore)} · TENSION ${signed(change.tensionAfter - change.tensionBefore)}`;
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
  const visibleEvents = [...simulation.events].reverse().slice(0, 12);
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

function recommendationFor(
  districtEvents: SimulationEventLog[],
  arenaEvents: SimulationEventLog[]
): { strategy: MentorStrategyId; reason: string; confidence: string } {
  const combined = new Map<string, SimulationEventLog>();
  for (const event of [...arenaEvents.slice(-10), ...districtEvents.slice(-5)]) combined.set(event.id, event);
  const recent = [...combined.values()].sort((left, right) => left.sequence - right.sequence).slice(-15);
  const injuries = recent.filter((event) => event.outcome === "blessure").length;
  const conflicts = recent.filter((event) => eventCategory(event) === "AFFRONTEMENT").length;
  const alliances = recent.filter((event) => event.outcome === "alliance" || eventCategory(event) === "COOPÉRATION").length;
  const betrayals = recent.filter((event) => /betrayal|sabotage|rival/.test(event.definitionId)).length;
  const resources = recent.filter((event) => eventCategory(event) === "RESSOURCES").length;
  const confidence = recent.length >= 7 ? "TENDANCE RÉCURRENTE" : recent.length >= 3 ? "TENDANCE À CONFIRMER" : "PEU DE DONNÉES";

  if (injuries >= 2 || (conflicts >= 3 && injuries >= 1)) {
    return { strategy: "prudente", reason: "Les caméras ont retransmis plusieurs blessures ou affrontements dans l’arène. Une doctrine prudente réduit la priorité des initiatives risquées.", confidence };
  }
  if (betrayals >= 1 || (conflicts >= 2 && alliances === 0)) {
    return { strategy: "discrete", reason: "Les images montrent de la méfiance ou des confrontations. Une approche discrète limite l'exposition aux rencontres dangereuses.", confidence };
  }
  if (alliances >= 2 && betrayals === 0) {
    return { strategy: "diplomate", reason: "Les transmissions publiques montrent plusieurs coopérations sans trahison récente. Une doctrine diplomate peut renforcer cette tendance.", confidence };
  }
  if (resources >= 2) {
    return { strategy: "opportuniste", reason: "Les tributs ont souvent saisi des occasions de ravitaillement ou de collecte dans l’arène. Une doctrine opportuniste peut favoriser ces initiatives.", confidence };
  }
  return { strategy: "equilibree", reason: "Les observations ne révèlent pas encore de tendance assez nette. Une doctrine polyvalente laisse les aptitudes et les circonstances guider les décisions.", confidence };
}

export function PanemMentorStrategy({ simulation, mentorDistrict, canChangeStrategy, onChooseStrategy }: StrategyProps) {
  const events = getDistrictEvents(simulation, mentorDistrict);
  const arenaEvents = simulation.events.slice(-10);
  const recommendation = recommendationFor(events, arenaEvents);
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
        <span className="panem-command-counter">{Math.min(15, new Set([...arenaEvents.map((event) => event.id), ...events.slice(-5).map((event) => event.id)]).size)} OBSERVATION(S) ANALYSÉE(S)</span>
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


export function PanemMentorHealth({ simulation, mentorDistrict }: MentorProps) {
  const events = getDistrictEvents(simulation, mentorDistrict)
    .filter((event) => event.outcome === "blessure" || event.outcome === "soin")
    .reverse();
  return (
    <section className="panem-command-view" aria-label="Alertes de santé publiquement observées">
      <header className="panem-command-heading">
        <div><span className="panem-command-eyebrow">SIGNAUX VISIBLES · JOURNAL DES CAMÉRAS</span><h2>SANTÉ · FAITS OBSERVÉS</h2></div>
        <span className="panem-command-counter">{events.length} ALERTE(S)</span>
      </header>
      <div className="panem-command-observation-notice">
        <strong>ÉTAT VISIBLE UNIQUEMENT</strong>
        <p>Cette console relève les blessures et les soins montrés à l'écran. Elle ne donne pas accès aux points de vie, à la douleur, aux besoins, aux diagnostics ni aux blessures cachées.</p>
      </div>
      {events.length === 0 ? <p className="panem-command-empty">Aucune blessure ni intervention médicale publique n'a été retransmise pour ce district.</p> :
        events.map((event) => <article className="panem-command-event" key={event.id}>
          <span className="panem-command-event-sequence">#{String(event.sequence).padStart(2, "0")}</span>
          <div><small>JOUR {event.day} · {event.outcome === "blessure" ? "BLESSURE OBSERVÉE" : "SOINS OBSERVÉS"}</small><strong>{event.title}</strong><p>{event.text}</p></div>
        </article>)}
    </section>
  );
}

export function PanemMentorEquipment({ simulation, mentorDistrict }: MentorProps) {
  const districtTributes = getDistrictTributes(simulation, mentorDistrict);
  const names = new Map(districtTributes.map((tribute) => [tribute.id, tribute.name]));
  const knownIds = new Set(districtTributes.map((tribute) => tribute.id));
  const parcels = simulation.sponsorship.deliveries
    .filter((delivery) => knownIds.has(delivery.tributeId))
    .sort((left, right) => right.day - left.day || right.createdAt.localeCompare(left.createdAt));
  return (
    <section className="panem-command-view" aria-label="Colis sponsor officiellement envoyés">
      <header className="panem-command-heading">
        <div><span className="panem-command-eyebrow">REGISTRE DES MÉCÈNES · TRANSMISSIONS VALIDÉES</span><h2>ÉQUIPE · COLIS ENVOYÉS</h2></div>
        <span className="panem-command-counter">{parcels.length} COLIS</span>
      </header>
      <div className="panem-command-observation-notice">
        <strong>CE QUE LE MENTOR SAIT</strong>
        <p>Seuls les colis officiellement envoyés sont listés. Cela ne révèle pas ce qui reste dans le sac, ce qui a été consommé, perdu, échangé ou équipé par le tribut.</p>
      </div>
      {parcels.length === 0 ? <p className="panem-command-empty">Aucun colis sponsor n'a encore été envoyé à un tribut de ce district.</p> :
        parcels.map((parcel) => <article className="panem-command-event" key={parcel.id}>
          <span className="panem-command-event-sequence">J{String(parcel.day).padStart(2, "0")}</span>
          <div><small>DESTINATAIRE · {names.get(parcel.tributeId) ?? "TRIBUT DU DISTRICT"} · {parcel.mentorName}</small><strong>{parcel.giftName}</strong><p>Colis validé et expédié. Aucun état de possession actuel n'est déduit.</p></div>
        </article>)}
    </section>
  );
}

export function PanemMentorArena({ simulation }: { simulation: SimulationState }) {
  const arena = simulation.arena;
  return (
    <section className="panem-command-view" aria-label="Conditions publiques de l'arène">
      <header className="panem-command-heading">
        <div><span className="panem-command-eyebrow">INFORMATIONS PUBLIQUES · RÉGIE DE L'ARÈNE</span><h2>ARÈNE · CONDITIONS</h2></div>
        <span className="panem-command-counter">JOUR {String(simulation.day).padStart(2, "0")}</span>
      </header>
      <div className="panem-command-current-strategy">
        <span>ENVIRONNEMENT GÉNÉRAL</span><strong>{arena.arenaName} · {arena.biomeName}</strong><p>{arena.description}</p><p>Climat : {arena.climate}. {arena.weatherEnabled ? "Météo : " + arena.weather.label + "." : "Météo dynamique désactivée."}</p>
      </div>
      <section className="panem-command-doctrines">
        <header><strong>DANGERS SIGNALÉS</strong><small>RISQUES DE L'ENVIRONNEMENT</small></header>
        {arena.hazards.map((hazard) => <article className="panem-command-event" key={hazard.id}>
          <span className="panem-command-event-sequence">!</span><div><small>GRAVITÉ · {hazard.severity.toUpperCase()}</small><strong>{hazard.label}</strong><p>{hazard.description}</p></div>
        </article>)}
      </section>
      <section className="panem-command-doctrines">
        <header><strong>RESSOURCES DE L'ARÈNE</strong><small>DISPONIBILITÉ GÉNÉRALE · PAS UN INVENTAIRE</small></header>
        {arena.resources.map((resource) => <article className="panem-command-event" key={resource.id}>
          <span className="panem-command-event-sequence">+</span><div><small>ABONDANCE · {resource.abundance.toUpperCase()}</small><strong>{resource.label}</strong><p>{resource.description}</p></div>
        </article>)}
      </section>
    </section>
  );
}

export function PanemMentorEvents({ simulation }: { simulation: SimulationState }) {
  const events = simulation.customEvents ?? [];
  const phaseNames: Record<string, string> = { bain_de_sang: "BAIN DE SANG", jour: "JOUR", nuit: "NUIT", ravitaillement: "RAVITAILLEMENT", finale: "FINALE" };
  const effectNames: Record<string, string> = { neutre: "NEUTRE", elimination: "ÉLIMINATION", alliance: "ALLIANCE", blessure: "BLESSURE", soin: "SOIN", ressource: "RESSOURCE" };
  return (
    <section className="panem-command-view" aria-label="Événements conditionnels de l'édition">
      <header className="panem-command-heading">
        <div><span className="panem-command-eyebrow">BIBLIOTHÈQUE DE L'ÉDITION · RÈGLES VALIDÉES</span><h2>ÉVÉN. · ÉVÉNEMENTS</h2></div>
        <span className="panem-command-counter">{events.length} PERSONNALISÉ(S)</span>
      </header>
      <div className="panem-command-observation-notice">
        <strong>ÉVÉNEMENTS CONDITIONNELS</strong>
        <p>Cette vue indique les événements personnalisés intégrés à l'édition. Le moteur vérifie leurs conditions avant de les proposer ; aucun script libre n'est exécuté depuis cette console.</p>
      </div>
      {events.length === 0 ? <p className="panem-command-empty">Aucun événement personnalisé n'a été ajouté à cette édition. La bibliothèque narrative standard reste active.</p> :
        events.map((event) => <article className="panem-command-event" key={event.id}>
          <span className="panem-command-event-sequence">×{event.weight}</span>
          <div><small>{phaseNames[event.phase] ?? event.phase.toUpperCase()} · {effectNames[event.effect] ?? event.effect.toUpperCase()}</small><strong>{event.title}</strong><p>{event.template}</p>
            {event.conditions && <p>Conditions : {Object.entries(event.conditions).map(([key, value]) => key + " = " + (Array.isArray(value) ? value.join(", ") : String(value))).join(" · ")}</p>}
          </div>
        </article>)}
    </section>
  );
}

export function PanemMentorJournal({ simulation, mentorDistrict }: MentorProps) {
  const events = getDistrictEvents(simulation, mentorDistrict).slice().reverse();
  return (
    <section className="panem-command-view" aria-label="Journal public de l'édition">
      <header className="panem-command-heading">
        <div><span className="panem-command-eyebrow">CHRONOLOGIE COMPLÈTE · ÉVÉNEMENTS PUBLICS</span><h2>JOURNAL · DISTRICT {mentorDistrict === null ? "—" : String(mentorDistrict).padStart(2, "0")}</h2></div>
        <span className="panem-command-counter">{events.length} ENTRÉE(S)</span>
      </header>
      {events.length === 0 ? <p className="panem-command-empty">Aucun événement public n'est encore associé à ce district.</p> :
        events.map((event) => <article className="panem-command-event" key={event.id}>
          <span className="panem-command-event-sequence">#{String(event.sequence).padStart(2, "0")}</span>
          <div><small>JOUR {event.day} · {event.phase.toUpperCase()} · {outcomeLabel(event)}</small><strong>{event.title}</strong><p>{event.text}</p>
          {relationshipChangeSummary(event.relationshipChange, simulation.participantTributes) && (
            <small className="panem-command-social-change">{relationshipChangeSummary(event.relationshipChange, simulation.participantTributes)}</small>
          )}
        </div>
        </article>)}
    </section>
  );
}

export function PanemMentorArchive({ archives, simulation }: { archives: EditionArchiveRecord[]; simulation: SimulationState }) {
  const entries = [...archives];
  if (simulation.status === "finished" && !entries.some((entry) => entry.id === simulation.id)) {
    entries.push({ id: simulation.id, archivedAt: simulation.updatedAt, simulation });
  }
  entries.sort((left, right) => right.archivedAt.localeCompare(left.archivedAt));
  return (
    <section className="panem-command-view" aria-label="Archives des éditions terminées">
      <header className="panem-command-heading">
        <div><span className="panem-command-eyebrow">ARCHIVES NATIONALES · CHRONIQUES CONSERVÉES</span><h2>ARCH. · ÉDITIONS</h2></div>
        <span className="panem-command-counter">{entries.length} ÉDITION(S)</span>
      </header>
      {entries.length === 0 ? <p className="panem-command-empty">Aucune édition terminée n'est encore archivée sur cet appareil.</p> :
        entries.map((entry) => {
          const chronicle = buildEditionChronicle(entry.simulation);
          return <article className="panem-command-tribute" key={entry.id}>
            <strong>{chronicle.arenaName} · {chronicle.biomeName}</strong>
            <small>CLÔTURÉE LE {new Date(entry.archivedAt).toLocaleString("fr-FR")} · {chronicle.days.length} JOUR(S)</small>
            <p>{chronicle.winnerName ? "Vainqueur : " + chronicle.winnerName : "Édition terminée sans vainqueur enregistré."}</p>
            <p>{chronicle.days.reduce((sum, day) => sum + day.events.length, 0)} événement(s) conservé(s) dans la chronique complète.</p>
            <details className="panem-command-archive-details">
              <summary>OUVRIR LA CHRONIQUE INTÉGRALE</summary>
              {chronicle.days.map((day) => (
                <section key={day.day} className="panem-command-archive-day">
                  <header>JOUR {String(day.day).padStart(2, "0")}</header>
                  {day.events.map((event) => (
                    <article key={event.sequence} className="panem-command-event">
                      <span className="panem-command-event-sequence">#{String(event.sequence).padStart(2, "0")}</span>
                      <div><small>{event.phase.toUpperCase()} · {event.outcome.toUpperCase()}</small><strong>{event.title}</strong><p>{event.text}</p>
                      {relationshipChangeSummary(event.relationshipChange, entry.simulation.participantTributes) && (
                        <small className="panem-command-social-change">{relationshipChangeSummary(event.relationshipChange, entry.simulation.participantTributes)}</small>
                      )}
                    </div>
                    </article>
                  ))}
                </section>
              ))}
              <section className="panem-command-archive-day">
                <header>CLASSEMENT FINAL</header>
                {chronicle.finalStandings.map((standing) => (
                  <p key={standing.tributeId}>D{String(standing.district).padStart(2, "0")} · {standing.name} · {standing.alive ? "EN VIE À LA CLÔTURE" : "ÉLIMINÉ"} · {standing.kills} élimination(s)</p>
                ))}
              </section>
            </details>
          </article>;
        })}
    </section>
  );
}
