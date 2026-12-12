"use client";

import { useRef, type ChangeEvent, type FormEvent, type MouseEvent } from "react";
import { STAT_DEFINITIONS, type RelationType, type StatKey, type Tribute } from "@/lib/model";

type DraftFieldKey = "name" | "age" | "district" | "pronouns" | "description" | "traits" | "relations";

interface TributeDossierEditorProps {
  draft: Tribute;
  isPlayer: boolean;
  editorIsExisting: boolean;
  closeOnBackdrop: boolean;
  formError: string;
  traitInput: string;
  relationshipTarget: string;
  relationshipType: RelationType;
  relationshipTributes: Tribute[];
  onClose: () => void;
  onUpdateDraftField: <K extends DraftFieldKey>(key: K, value: Tribute[K]) => void;
  onUpdateParticipation: (selected: boolean) => void;
  onUpdateStatistic: (key: StatKey, value: number) => void;
  onTraitInputChange: (value: string) => void;
  onAddTrait: () => void;
  onRelationshipTargetChange: (value: string) => void;
  onRelationshipTypeChange: (value: RelationType) => void;
  onAddRelationship: () => void;
  onRemoveRelationship: (targetId: string) => void;
  onPortraitSelect: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemovePortrait: () => void;
  onSave: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
}

const RELATION_LABELS: Record<RelationType, string> = {
  alliance: "Alliance",
  amitie: "Amitié",
  rivalite: "Rivalité",
  famille: "Famille"
};

export default function TributeDossierEditor({
  draft,
  isPlayer,
  editorIsExisting,
  closeOnBackdrop,
  formError,
  traitInput,
  relationshipTarget,
  relationshipType,
  relationshipTributes,
  onClose,
  onUpdateDraftField,
  onUpdateParticipation,
  onUpdateStatistic,
  onTraitInputChange,
  onAddTrait,
  onRelationshipTargetChange,
  onRelationshipTypeChange,
  onAddRelationship,
  onRemoveRelationship,
  onPortraitSelect,
  onRemovePortrait,
  onSave,
  onDelete,
  onDuplicate
}: TributeDossierEditorProps) {
  const portraitInput = useRef<HTMLInputElement>(null);

  function handleBackdrop(event: MouseEvent<HTMLDivElement>) {
    if (closeOnBackdrop && event.target === event.currentTarget) onClose();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave();
  }

  return (
    <div className="panem-dossier-backdrop" onMouseDown={handleBackdrop}>
      <form className="panem-dossier-window" onSubmit={handleSubmit} aria-labelledby="panem-dossier-title">
        <header className="panem-dossier-titlebar">
          <div className="panem-dossier-window-mark" aria-hidden="true">P</div>
          <div className="panem-dossier-title-copy">
            <span>PANEM PC · REGISTRE PERSONNEL</span>
            <strong id="panem-dossier-title">{draft.name || "Nouveau dossier de tribut"}</strong>
          </div>
          <span className="panem-dossier-edition-stamp">{isPlayer ? "INSCRIPTION JOUEUR" : "FICHE INDIVIDUELLE"}</span>
          <button className="panem-dossier-close" type="button" onClick={onClose} aria-label="Fermer le dossier">×</button>
        </header>

        <div className="panem-dossier-toolbar" aria-label="Sections du dossier">
          <span>FICHIER</span><span>IDENTITÉ</span><span>APTITUDES</span><span>RELATIONS</span>
          <span className="panem-dossier-save-state">MODIFICATION LOCALE</span>
        </div>

        <div className="panem-dossier-body">
          <aside className="panem-dossier-sidebar">
            <div className="panem-dossier-portrait-frame">
              {draft.portrait ? <img src={draft.portrait} alt={"Portrait de " + (draft.name || "ce tribut")} /> : (
                <div className="panem-dossier-portrait-placeholder" aria-hidden="true"><span>♙</span><small>PORTRAIT</small></div>
              )}
            </div>
            <button type="button" className="panem-dossier-action panem-dossier-action--primary" onClick={() => portraitInput.current?.click()}>
              CHOISIR UN PORTRAIT
            </button>
            {draft.portrait && <button type="button" className="panem-dossier-text-action" onClick={onRemovePortrait}>Retirer le portrait</button>}
            <input ref={portraitInput} className="panem-dossier-file-input" type="file" accept="image/*" onChange={onPortraitSelect} />
            <div className="panem-dossier-id-card">
              <span>NUMÉRO DE FICHE</span>
              <strong>{draft.id.slice(0, 8).toUpperCase()}</strong>
              <span>STATUT DU DOSSIER</span>
              <strong>{draft.selectedForGame ? "INSCRIT" : "EN RÉSERVE"}</strong>
            </div>
            <div className="panem-dossier-sidebar-note">
              <span>NOTE DU REGISTRE</span>
              <p>Les caractéristiques décrivent le personnage. Elles n'imposent pas ses décisions pendant les Jeux.</p>
            </div>
          </aside>

          <div className="panem-dossier-main">
            <section className="panem-dossier-section" aria-labelledby="panem-dossier-identity">
              <div className="panem-dossier-section-heading">
                <span>01</span><h3 id="panem-dossier-identity">Identité et origine</h3><small>RENSEIGNEMENTS</small>
              </div>
              <div className="panem-dossier-fields">
                <label className="panem-dossier-field panem-dossier-field--wide">Nom complet
                  <input value={draft.name} onChange={(event) => onUpdateDraftField("name", event.target.value)} placeholder="Nom du tribut" maxLength={48} autoFocus />
                </label>
                <label className="panem-dossier-field">Âge
                  <input type="number" min={10} max={99} value={draft.age} onChange={(event) => onUpdateDraftField("age", Math.min(99, Math.max(10, Number(event.target.value) || 10)))} />
                </label>
                <label className="panem-dossier-field">District d'origine
                  <select value={draft.district} onChange={(event) => onUpdateDraftField("district", Number(event.target.value))}>
                    {Array.from({ length: 12 }, (_, index) => <option value={index + 1} key={index}>District {String(index + 1).padStart(2, "0")}</option>)}
                  </select>
                </label>
                <label className="panem-dossier-field panem-dossier-field--wide">Pronoms
                  <input value={draft.pronouns} onChange={(event) => onUpdateDraftField("pronouns", event.target.value)} placeholder="il/elle" maxLength={24} />
                </label>
                <label className="panem-dossier-field panem-dossier-field--wide">Biographie et description
                  <textarea value={draft.description} onChange={(event) => onUpdateDraftField("description", event.target.value)} placeholder="Histoire, apparence, motivations, habitudes…" rows={4} maxLength={600} />
                </label>
                {!isPlayer && (
                  <label className="panem-dossier-participation">
                    <input type="checkbox" checked={draft.selectedForGame} onChange={(event) => onUpdateParticipation(event.target.checked)} />
                    <span><strong>Inscrire ce tribut à la prochaine édition</strong><small>La fiche reste conservée dans votre registre personnel.</small></span>
                  </label>
                )}
              </div>
            </section>

            <section className="panem-dossier-section" aria-labelledby="panem-dossier-aptitudes">
              <div className="panem-dossier-section-heading">
                <span>02</span><h3 id="panem-dossier-aptitudes">Aptitudes observées</h3><small>ÉCHELLE · 0 À 10</small>
              </div>
              <div className="panem-dossier-stat-grid">
                {STAT_DEFINITIONS.map((stat) => (
                  <label className="panem-dossier-stat" key={stat.key}>
                    <span className="panem-dossier-stat-label"><b>{stat.icon}</b>{stat.label}<strong>{draft.stats[stat.key]}</strong></span>
                    <span className="panem-dossier-stat-track"><input type="range" min={0} max={10} value={draft.stats[stat.key]} onChange={(event) => onUpdateStatistic(stat.key, Number(event.target.value))} /></span>
                    <span className="panem-dossier-stat-scale"><i>FAIBLE</i><i>ÉLEVÉ</i></span>
                  </label>
                ))}
              </div>
            </section>

            <section className="panem-dossier-section" aria-labelledby="panem-dossier-traits">
              <div className="panem-dossier-section-heading">
                <span>03</span><h3 id="panem-dossier-traits">Traits de caractère</h3><small>{draft.traits.length} / 3</small>
              </div>
              <div className="panem-dossier-trait-list">
                {draft.traits.length ? draft.traits.map((trait) => (
                  <button type="button" key={trait} onClick={() => onUpdateDraftField("traits", draft.traits.filter((entry) => entry !== trait))} aria-label={"Retirer le trait " + trait}>
                    {trait}<b>×</b>
                  </button>
                )) : <p>Aucun trait enregistré.</p>}
              </div>
              <div className="panem-dossier-inline-add">
                <input value={traitInput} onChange={(event) => onTraitInputChange(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); onAddTrait(); } }} placeholder="Ajouter un trait" maxLength={32} />
                <button type="button" className="panem-dossier-action" onClick={onAddTrait} disabled={draft.traits.length >= 3 || !traitInput.trim()}>AJOUTER</button>
              </div>
            </section>

            <section className="panem-dossier-section" aria-labelledby="panem-dossier-relations">
              <div className="panem-dossier-section-heading">
                <span>04</span><h3 id="panem-dossier-relations">Liens et relations</h3><small>{draft.relations.length} LIEN(S)</small>
              </div>
              <div className="panem-dossier-relations">
                {draft.relations.length ? draft.relations.map((relation) => {
                  const target = relationshipTributes.find((tribute) => tribute.id === relation.targetId);
                  return (
                    <div className="panem-dossier-relation" key={relation.targetId}>
                      <span className="panem-dossier-relation-seal" aria-hidden="true">{relation.type === "famille" ? "⌂" : relation.type === "rivalite" ? "⚑" : relation.type === "amitie" ? "◇" : "↔"}</span>
                      <span><strong>{target?.name || "Tribut sans nom"}</strong><small>{RELATION_LABELS[relation.type]} · District {target?.district ?? "?"}</small></span>
                      <button type="button" onClick={() => onRemoveRelationship(relation.targetId)} aria-label="Supprimer cette relation">×</button>
                    </div>
                  );
                }) : <p className="panem-dossier-empty">Aucune relation déclarée. Les rencontres en arène pourront en créer de nouvelles.</p>}
              </div>
              <div className="panem-dossier-relation-add">
                <select value={relationshipTarget} onChange={(event) => onRelationshipTargetChange(event.target.value)}>
                  <option value="">Choisir un personnage…</option>
                  {relationshipTributes.filter((tribute) => tribute.id !== draft.id && tribute.name.trim() && !draft.relations.some((relation) => relation.targetId === tribute.id)).map((tribute) => (
                    <option key={tribute.id} value={tribute.id}>{tribute.name} · District {tribute.district}</option>
                  ))}
                </select>
                <select value={relationshipType} onChange={(event) => onRelationshipTypeChange(event.target.value as RelationType)}>
                  <option value="alliance">Alliance</option><option value="amitie">Amitié</option><option value="rivalite">Rivalité</option><option value="famille">Famille</option>
                </select>
                <button type="button" className="panem-dossier-action" onClick={onAddRelationship} disabled={!relationshipTarget}>LIER</button>
              </div>
            </section>

            {formError && <p className="panem-dossier-error" role="alert">{formError}</p>}
          </div>
        </div>

        <footer className="panem-dossier-footer">
          <div className="panem-dossier-footer-actions">
            {editorIsExisting && !isPlayer && <button type="button" className="panem-dossier-danger" onClick={onDelete}>SUPPRIMER LA FICHE</button>}
            <button type="button" className="panem-dossier-secondary" onClick={onDuplicate}>DUPLIQUER</button>
          </div>
          <div className="panem-dossier-footer-actions">
            <button type="button" className="panem-dossier-secondary" onClick={onClose}>ANNULER</button>
            <button type="submit" className="panem-dossier-submit">{isPlayer ? "ENREGISTRER ET INSCRIRE" : "ENREGISTRER LA FICHE"} <span aria-hidden="true">→</span></button>
          </div>
        </footer>
      </form>
    </div>
  );
}
