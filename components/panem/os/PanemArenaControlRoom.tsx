"use client";

import { useMemo } from "react";
import type { Props as WorkspaceProps } from "@/components/pixi/scenes/PixiWorkspaceShared";
import { PanemCommandTile, PanemOsPanel, drawPanemOsFrame } from "./PanemOsVisuals";

type PanemArenaControlRoomProps = Pick<
  WorkspaceProps,
  | "game" | "gameMode" | "mentorDistrict" | "notice" | "paused" | "canControlSimulation"
  | "onNavigate" | "onOpenArena" | "onAdvance" | "onTogglePause" | "onToggleAutomatic"
  | "onCycleEventInterval" | "onToggleWeather"
> & {
  width: number;
  height: number;
  creative?: boolean;
};

const phaseLabels: Record<string, string> = {
  bain_de_sang: "Bain de sang",
  jour: "Phase de jour",
  nuit: "Phase de nuit",
  ravitaillement: "Ravitaillement",
  finale: "Finale",
  terminee: "Jeux terminés"
};

export default function PanemArenaControlRoom({
  width, height, game, gameMode, mentorDistrict, notice, paused, canControlSimulation,
  onNavigate, onOpenArena, onAdvance, onTogglePause, onToggleAutomatic,
  onCycleEventInterval, onToggleWeather, creative = false
}: PanemArenaControlRoomProps) {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const mobile = safeWidth < 620;
  const simulation = creative ? game.creativeSimulation : game.simulation;
  const margin = mobile ? 12 : 24;
  const innerWidth = safeWidth - margin * 2;
  const effectiveMentorDistrict = mentorDistrict ?? simulation?.mentorDistrict ?? null;
  const districtIsKnown = Number.isInteger(effectiveMentorDistrict) && (effectiveMentorDistrict ?? 0) >= 1 && (effectiveMentorDistrict ?? 0) <= 12;
  const participantIds = useMemo(() => new Set(
    simulation?.participantTributes
      .filter((tribute) => canControlSimulation || (districtIsKnown && tribute.district === effectiveMentorDistrict))
      .map((tribute) => tribute.id) ?? []
  ), [simulation?.participantTributes, canControlSimulation, districtIsKnown, effectiveMentorDistrict]);
  const visibleTributes = useMemo(
    () => simulation?.participantTributes.filter((tribute) => participantIds.has(tribute.id)) ?? [],
    [simulation?.participantTributes, participantIds]
  );
  const visibleRoster = useMemo(
    () => simulation?.roster.filter((entry) => participantIds.has(entry.tributeId)) ?? [],
    [simulation?.roster, participantIds]
  );
  const visibleEvents = useMemo(
    () => (simulation?.events ?? [])
      .filter((event) => canControlSimulation || event.participantIds.some((id) => participantIds.has(id)))
      .slice(-5)
      .reverse(),
    [simulation?.events, canControlSimulation, participantIds]
  );
  const livingCount = visibleRoster.filter((entry) => entry.alive).length;
  const eliminatedCount = visibleRoster.length - livingCount;
  const finished = simulation?.status === "finished";
  const active = simulation?.status === "running";
  const winner = simulation?.participantTributes.find((tribute) => tribute.id === simulation?.winnerTributeId);
  const phaseLabel = simulation ? (phaseLabels[simulation.phase] ?? simulation.phase) : "En attente";
  const eventInterval = game.settings.eventIntervalSeconds;
  const weatherEnabled = game.settings.weather;
  const automatic = game.settings.automaticProgression;
  const intervalLabel = eventInterval + " s";

  const eventText = visibleEvents.length
    ? visibleEvents.slice(0, mobile ? 2 : 4).map((event) =>
        "J" + event.day + " · " + event.title.toUpperCase() + "\n" + event.text
      ).join("\n\n")
    : "Aucune transmission disponible dans votre périmètre d'accès.";

  const rosterText = visibleRoster.length
    ? visibleRoster.slice(0, mobile ? 4 : 8).map((entry) => {
        const tribute = visibleTributes.find((candidate) => candidate.id === entry.tributeId);
        return (tribute?.name ?? "Dossier inconnu") + " · " + (entry.alive ? "EN JEU" : "ÉLIMINÉ");
      }).join("\n")
    : "Aucun dossier visible. Vérifiez l'affectation du district ou ouvrez le réseau des mentors.";

  if (!active && !finished) {
    return (
      <pixiContainer>
        <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
        <pixiText
          text="PANEM OS · RÉGIE CENTRALE DES ARÈNES"
          x={margin + 2}
          y={17}
          style={{ fontFamily: "Courier New", fontSize: mobile ? 10 : 17, fontWeight: "bold", fill: 0xf0e7d2 }}
        />
        <PanemOsPanel
          x={margin}
          y={mobile ? 72 : 94}
          width={innerWidth}
          height={mobile ? 118 : 156}
          title="AUCUN DIRECT EN COURS"
          detail="La régie est prête à ouvrir une nouvelle édition. Constituez les dossiers, choisissez le mode et préparez l'arène avant le compte à rebours."
        />
        <PanemCommandTile
          x={margin}
          y={mobile ? 204 : 266}
          width={innerWidth}
          height={mobile ? 54 : 62}
          code="DÉPART"
          title="OUVRIR LA PRÉPARATION DE L'ARÈNE"
          detail=""
          tone="burgundy"
          onPress={onOpenArena}
        />
        <PanemCommandTile
          x={margin}
          y={mobile ? 266 : 338}
          width={innerWidth}
          height={mobile ? 48 : 56}
          code="ÉDITION"
          title="RETOURNER AU BUREAU DES ÉDITIONS"
          detail=""
          tone="paper"
          onPress={() => onNavigate("dashboard")}
        />
        <PanemCommandTile
          x={margin}
          y={mobile ? 322 : 404}
          width={innerWidth}
          height={mobile ? 48 : 56}
          code="REGISTRE"
          title="CONSULTER LES TRIBUTS"
          detail=""
          tone="olive"
          onPress={() => onNavigate("districts")}
        />
      </pixiContainer>
    );
  }

  if (!canControlSimulation && gameMode === "multijoueur" && !districtIsKnown) {
    return (
      <pixiContainer>
        <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
        <pixiText
          text="PANEM OS · RÉGIE DES ARÈNES"
          x={margin + 2}
          y={17}
          style={{ fontFamily: "Courier New", fontSize: mobile ? 10 : 17, fontWeight: "bold", fill: 0xf0e7d2 }}
        />
        <PanemOsPanel
          x={margin}
          y={mobile ? 70 : 94}
          width={innerWidth}
          height={mobile ? 126 : 160}
          title="ACCÈS PUBLIC · AFFECTATION NON CONFIRMÉE"
          detail="Cette liaison n'est pas affectée à un district mentor. Les dossiers privés et les transmissions ciblées restent masqués."
          tone="paper"
        />
        <PanemCommandTile
          x={margin}
          y={mobile ? 208 : 266}
          width={innerWidth}
          height={mobile ? 54 : 62}
          code="RÉSEAU"
          title="VÉRIFIER LE RÉSEAU DES MENTORS"
          detail=""
          tone="burgundy"
          onPress={() => onNavigate("multiplayer")}
        />
      </pixiContainer>
    );
  }

  const rosterTop = mobile ? 208 : 198;
  const controlsTop = mobile ? safeHeight - 160 : safeHeight - 184;
  const statusY = mobile ? 70 : 82;
  const statusHeight = mobile ? 104 : 118;
  const leftWidth = mobile ? innerWidth : innerWidth * 0.48;
  const rightWidth = mobile ? innerWidth : innerWidth - leftWidth - 10;
  const rightX = mobile ? margin : margin + leftWidth + 10;
  const eventsY = mobile ? 330 : rosterTop;
  const eventsHeight = mobile
    ? Math.max(72, controlsTop - eventsY - (finished ? 58 : 8))
    : Math.max(120, controlsTop - rosterTop - (finished ? 70 : 8));

  return (
    <pixiContainer>
      <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
      <pixiText
        text={mobile ? "PANEM OS · RÉGIE DES ARÈNES" : "PANEM OS  /  RÉGIE CENTRALE DES ARÈNES"}
        x={margin + 2}
        y={17}
        style={{ fontFamily: "Courier New", fontSize: mobile ? Math.max(9, Math.min(12, innerWidth * 0.035)) : 17, fontWeight: "bold", fill: 0xf0e7d2, letterSpacing: 0.7 }}
      />
      <pixiText
        text={"DIRECT · " + (creative ? "ÉDITION CRÉATIVE" : gameMode.toUpperCase()) + " · " + (canControlSimulation ? "CONTRÔLE CENTRAL" : "ACCÈS MENTOR")}
        x={margin + 2}
        y={mobile ? 42 : 46}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 7 : 10, fill: 0xc9b98f }}
      />

      {mobile ? (
        <PanemOsPanel
          x={margin}
          y={statusY}
          width={innerWidth}
          height={statusHeight}
          title={simulation?.arena.arenaName.toUpperCase() ?? "DIRECT"}
          detail={
            "J" + simulation?.day + " · " + phaseLabel.toUpperCase() +
            " · " + simulation?.arena.biomeName + "\n" +
            (canControlSimulation ? "TRIBUTS · " + visibleRoster.length : "VOTRE DISTRICT · " + visibleRoster.length) +
            " · EN JEU · " + livingCount + " · ÉLIMINÉS · " + eliminatedCount
          }
          tone="paper"
        />
      ) : (
        <>
          <PanemOsPanel
            x={margin}
            y={statusY}
            width={leftWidth}
            height={statusHeight}
            title={simulation?.arena.arenaName.toUpperCase() ?? "DIRECT"}
            detail={
              "JOUR " + simulation?.day + " · " + phaseLabel.toUpperCase() +
              "\n" + simulation?.arena.biomeName + " · " + simulation?.arena.weather.label +
              "\n" + (simulation?.arena.weather.temperatureC ?? 0) + " °C"
            }
          />
          <PanemOsPanel
            x={rightX}
            y={statusY}
            width={rightWidth}
            height={statusHeight}
            title={canControlSimulation ? "ÉTAT DU DIRECT" : "VOTRE PÉRIMÈTRE"}
            detail={
              "TRIBUTS · " + visibleRoster.length +
              "\nEN JEU · " + livingCount +
              "\nÉLIMINÉS · " + eliminatedCount
            }
            tone="dark"
          />
        </>
      )}

      <PanemOsPanel      <PanemOsPanel
        x={margin}
        y={rosterTop}
        width={leftWidth}
        height={mobile ? 112 : eventsHeight}
        title={canControlSimulation ? "TABLEAU DES TRIBUTS" : "TRIBUTS DE VOTRE DISTRICT"}
        detail={rosterText}
        tone="paper"
      />
      <PanemOsPanel
        x={rightX}
        y={eventsY}
        width={rightWidth}
        height={eventsHeight}
        title={canControlSimulation ? "JOURNAL DU DIRECT" : "TRANSMISSIONS AUTORISÉES"}
        detail={eventText}
        tone="dark"
      />

      {finished ? (
        <PanemOsPanel
          x={margin}
          y={mobile ? controlsTop - 50 : controlsTop - 58}
          width={innerWidth}
          height={46}
          title="ÉDITION CLÔTURÉE"
          detail={"VICTORIEUX · " + (winner?.name ?? "NON RENSEIGNÉ") + " · DOSSIER PRÊT POUR LES ARCHIVES"}
          tone="paper"
        />
      ) : null}

      {active && canControlSimulation ? (
        <>
          <PanemCommandTile
            x={margin}
            y={controlsTop}
            width={mobile ? (innerWidth - 6) / 2 : (innerWidth - 18) / 4}
            height={mobile ? 40 : 54}
            code="RÉGIE"
            title={paused ? "REPRENDRE" : "PAUSE"}
            detail=""
            tone="burgundy"
            onPress={onTogglePause}
          />
          <PanemCommandTile
            x={mobile ? margin + (innerWidth - 6) / 2 + 6 : margin + (innerWidth - 18) / 4 + 6}
            y={controlsTop}
            width={mobile ? (innerWidth - 6) / 2 : (innerWidth - 18) / 4}
            height={mobile ? 40 : 54}
            code="ÉVÉNEMENT"
            title="AVANCER"
            detail=""
            tone="olive"
            onPress={onAdvance}
          />
          {!mobile ? (
            <>
              <PanemCommandTile
                x={margin + 2 * ((innerWidth - 18) / 4 + 6)}
                y={controlsTop}
                width={(innerWidth - 18) / 4}
                height={54}
                code="AUTOMATIQUE"
                title={automatic ? "PROGRESSION ON" : "PROGRESSION OFF"}
                detail=""
                tone="paper"
                onPress={onToggleAutomatic}
              />
              <PanemCommandTile
                x={margin + 3 * ((innerWidth - 18) / 4 + 6)}
                y={controlsTop}
                width={(innerWidth - 18) / 4}
                height={54}
                code="INTERVALLE"
                title={intervalLabel}
                detail=""
                tone="paper"
                onPress={onCycleEventInterval}
              />
            </>
          ) : null}
        </>
      ) : null}

      {active && canControlSimulation && mobile ? (
        <>
          <PanemCommandTile
            x={margin}
            y={controlsTop + 46}
            width={(innerWidth - 12) / 3}
            height={36}
            code="AUTOMATIQUE"
            title={automatic ? "ON" : "OFF"}
            detail=""
            tone="paper"
            onPress={onToggleAutomatic}
          />
          <PanemCommandTile
            x={margin + (innerWidth - 12) / 3 + 6}
            y={controlsTop + 46}
            width={(innerWidth - 12) / 3}
            height={36}
            code="INTERVALLE"
            title={intervalLabel}
            detail=""
            tone="paper"
            onPress={onCycleEventInterval}
          />
          <PanemCommandTile
            x={margin + 2 * ((innerWidth - 12) / 3 + 6)}
            y={controlsTop + 46}
            width={(innerWidth - 12) / 3}
            height={36}
            code="MÉTÉO"
            title={weatherEnabled ? "ON" : "OFF"}
            detail=""
            tone="paper"
            onPress={onToggleWeather}
          />
        </>
      ) : null}

      <PanemCommandTile
        x={margin}
        y={safeHeight - (mobile ? 60 : 70)}
        width={(innerWidth - 10) / 3}
        height={mobile ? 42 : 50}
        code="MENTOR"
        title="POSTE DU MENTOR"
        detail=""
        tone="paper"
        onPress={() => onNavigate("mentor")}
      />
      <PanemCommandTile
        x={margin + (innerWidth - 10) / 3 + 5}
        y={safeHeight - (mobile ? 60 : 70)}
        width={(innerWidth - 10) / 3}
        height={mobile ? 42 : 50}
        code="SPONSORS"
        title="BUREAU"
        detail=""
        tone="paper"
        onPress={() => onNavigate("sponsors-guide")}
      />
      <PanemCommandTile
        x={margin + 2 * ((innerWidth - 10) / 3 + 5)}
        y={safeHeight - (mobile ? 60 : 70)}
        width={(innerWidth - 10) / 3}
        height={mobile ? 42 : 50}
        code="ATLAS"
        title="ARÈNES"
        detail=""
        tone="paper"
        onPress={() => onNavigate("arena-guide")}
      />
      {active && canControlSimulation && !mobile ? (
        <PanemCommandTile
          x={margin}
          y={safeHeight - 126}
          width={innerWidth}
          height={38}
          code="CLIMAT"
          title={weatherEnabled ? "MÉTÉO ACTIVE" : "MÉTÉO NEUTRALISÉE"}
          detail=""
          tone="burgundy"
          onPress={onToggleWeather}
        />
      ) : null}
      <pixiText
        text={notice || "PANEM OS · JOURNAL OFFICIEL DE LA RÉGIE"}
        x={margin + 2}
        y={safeHeight - 12}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 6 : 8, fill: 0xc9b98f }}
      />
    </pixiContainer>
  );
}
