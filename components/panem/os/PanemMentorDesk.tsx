"use client";

import { useMemo, useState } from "react";
import { getItemProfile } from "@/lib/tribute-state";
import type { Props as WorkspaceProps } from "@/components/pixi/scenes/PixiWorkspaceShared";
import { PanemCommandTile, PanemOsPanel, drawPanemOsFrame } from "./PanemOsVisuals";

type PanemMentorDeskProps = Pick<
  WorkspaceProps,
  | "game" | "gameMode" | "selectedDistrict" | "mentorDistrict" | "notice" | "paused"
  | "canControlSimulation" | "canControlMentorInventory" | "onMentorInventoryAction"
  | "onNavigate" | "onAdvance" | "onTogglePause" | "onOpenMentorMonitor"
> & {
  width: number;
  height: number;
  creative?: boolean;
};

export default function PanemMentorDesk({
  width, height, game, gameMode, selectedDistrict, mentorDistrict, notice, paused,
  canControlSimulation, canControlMentorInventory, onMentorInventoryAction, onNavigate,
  onAdvance, onTogglePause, onOpenMentorMonitor, creative = false
}: PanemMentorDeskProps) {
  const safeWidth = Math.max(1, width);
  const safeHeight = Math.max(1, height);
  const mobile = safeWidth < 620;
  const simulation = creative ? game.creativeSimulation : game.simulation;
  const district = mentorDistrict ?? simulation?.mentorDistrict ?? selectedDistrict;
  const hasDistrictAuthority = Number.isInteger(district) && district >= 1 && district <= 12;
  const ownTributes = useMemo(() => {
    if (!simulation || !hasDistrictAuthority) return [];
    return simulation.participantTributes
      .filter((tribute) => tribute.district === district)
      .map((tribute) => ({
        tribute,
        state: simulation.roster.find((entry) => entry.tributeId === tribute.id) ?? null
      }))
      .filter((entry) => entry.state !== null);
  }, [simulation, district, hasDistrictAuthority]);
  const [selectedTributeId, setSelectedTributeId] = useState<string | null>(null);
  const selected = ownTributes.find((entry) => entry.tribute.id === selectedTributeId) ?? ownTributes[0] ?? null;
  const inventory = selected?.state?.inventory ?? [];
  const [inventoryIndex, setInventoryIndex] = useState(0);
  const selectedItem = inventory[inventory.length ? inventoryIndex % inventory.length : 0] ?? null;
  const itemProfile = selectedItem ? getItemProfile(selectedItem.itemId, selectedItem.label) : null;
  const equipment = selected?.state?.equipment;
  const itemIsEquipped = Boolean(selectedItem && equipment && (
    equipment.backpackItemId === selectedItem.itemId ||
    equipment.weaponItemId === selectedItem.itemId ||
    equipment.protectionItemId === selectedItem.itemId ||
    (equipment.toolItemIds ?? []).includes(selectedItem.itemId)
  ));
  const canUse = Boolean(selectedItem && (
    ["eau", "nourriture", "medecine"].includes(selectedItem.category) ||
    selectedItem.itemId === "sleep_syrup" ||
    selectedItem.itemId === "fog_ointment"
  ));
  const canEquip = Boolean(itemProfile?.equipmentSlot);
  const inventoryAction = canUse ? "use" : itemIsEquipped ? "unequip" : "equip";
  const inventoryActionLabel = canUse ? "UTILISER" : itemIsEquipped ? "RETIRER" : "ÉQUIPER";
  const canCommandInventory = Boolean(canControlMentorInventory && simulation?.status === "running" && selected?.state?.alive === true);
  const ownTributeIds = new Set(ownTributes.map((entry) => entry.tribute.id));
  const visibleEvents = (simulation?.events ?? [])
    .filter((event) => event.participantIds.some((id) => ownTributeIds.has(id)))
    .slice(-5)
    .reverse();
  const living = ownTributes.filter((entry) => entry.state?.alive).length;
  const eliminated = ownTributes.length - living;

  const chooseTribute = (id: string) => {
    setSelectedTributeId(id);
    setInventoryIndex(0);
  };
  const pageMargin = mobile ? 12 : 24;
  const innerWidth = safeWidth - pageMargin * 2;

  if (!simulation || simulation.status !== "running") {
    return (
      <pixiContainer>
        <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
        <pixiText
          text="PANEM OS · POSTE DU MENTOR"
          x={pageMargin}
          y={17}
          style={{ fontFamily: "Courier New", fontSize: mobile ? 11 : 17, fontWeight: "bold", fill: 0xf0e7d2 }}
        />
        <PanemOsPanel
          x={pageMargin}
          y={mobile ? 78 : 92}
          width={innerWidth}
          height={mobile ? 130 : 170}
          title="AUCUNE ÉDITION EN DIRECT"
          detail="Le poste du mentor est en attente. Préparez une édition ou reprenez une simulation archivée."
        />
        <PanemCommandTile
          x={pageMargin}
          y={mobile ? 220 : 280}
          width={innerWidth}
          height={mobile ? 54 : 66}
          code="01"
          title="OUVRIR LE BUREAU DES ÉDITIONS"
          detail=""
          tone="burgundy"
          onPress={() => onNavigate("dashboard")}
        />
        <PanemCommandTile
          x={pageMargin}
          y={mobile ? 284 : 356}
          width={innerWidth}
          height={mobile ? 54 : 66}
          code="02"
          title="CONSULTER LES ARCHIVES NATIONALES"
          detail=""
          tone="paper"
          onPress={() => onNavigate("foundation")}
        />
      </pixiContainer>
    );
  }

  if (!hasDistrictAuthority) {
    return (
      <pixiContainer>
        <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
        <pixiText
          text="PANEM OS · POSTE DU MENTOR"
          x={pageMargin}
          y={17}
          style={{ fontFamily: "Courier New", fontSize: mobile ? 11 : 17, fontWeight: "bold", fill: 0xf0e7d2 }}
        />
        <PanemOsPanel
          x={pageMargin}
          y={mobile ? 78 : 92}
          width={innerWidth}
          height={mobile ? 126 : 160}
          title="AFFECTATION EN ATTENTE"
          detail="Aucun district n'est actuellement attribué à cette liaison. Les dossiers privés restent masqués tant que le rôle n'est pas confirmé."
        />
        <PanemCommandTile
          x={pageMargin}
          y={mobile ? 218 : 266}
          width={innerWidth}
          height={mobile ? 54 : 64}
          code="RÉSEAU"
          title="VÉRIFIER L'AFFECTATION DU MENTOR"
          detail=""
          tone="burgundy"
          onPress={() => onNavigate("multiplayer")}
        />
      </pixiContainer>
    );
  }

  const headerHeight = mobile ? 68 : 80;
  const top = mobile ? 80 : 92;
  const rosterHeight = mobile ? 128 : 150;
  const eventY = mobile ? 346 : 365;
  const actionY = mobile ? Math.max(eventY + 144, safeHeight - 190) : eventY + 112;
  const tributeCols = mobile ? 2 : 4;
  const tributeGap = 7;
  const tributeWidth = (innerWidth - tributeGap * (tributeCols - 1)) / tributeCols;
  const tributeHeight = mobile ? 42 : 54;
  const phaseLabel = simulation.phase === "bain_de_sang" ? "BLOODBATH"
    : simulation.phase === "jour" ? "JOUR"
      : simulation.phase === "nuit" ? "NUIT"
        : simulation.phase === "ravitaillement" ? "RAVITAILLEMENT"
          : simulation.phase === "finale" ? "FINALE" : "TERMINÉ";
  const itemActionWidth = mobile ? (innerWidth - 8) / 3 : (innerWidth * 0.42 - 16) / 3;
  const inventoryPanelX = mobile ? pageMargin : pageMargin + innerWidth * 0.58 + 8;
  const inventoryPanelWidth = mobile ? innerWidth : innerWidth * 0.42 - 8;
  const eventPanelWidth = mobile ? innerWidth : innerWidth * 0.58;

  return (
    <pixiContainer>
      <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight)} />
      <pixiText
        text="PANEM OS · POSTE DU MENTOR"
        x={pageMargin}
        y={17}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 11 : 17, fontWeight: "bold", fill: 0xf0e7d2, letterSpacing: 0.6 }}
      />
      <pixiText
        text={"DISTRICT " + String(district).padStart(2, "0") + " · " + (creative ? "ÉDITION CRÉATIVE" : gameMode.toUpperCase())}
        x={pageMargin}
        y={headerHeight - 22}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 8 : 10, fill: 0xc9b98f }}
      />
      <PanemOsPanel
        x={pageMargin}
        y={top}
        width={innerWidth * 0.62}
        height={rosterHeight}
        title={"JOUR " + simulation.day + " · " + phaseLabel}
        detail={
          simulation.arena.arenaName +
          "\n" + living + " TRIBUT(S) EN VIE DANS VOTRE DISTRICT · " + eliminated + " ÉLIMINÉ(S)"
        }
      />
      <PanemOsPanel
        x={pageMargin + innerWidth * 0.62 + 8}
        y={top}
        width={innerWidth * 0.38 - 8}
        height={rosterHeight}
        title="ÉTAT DU POSTE"
        detail={
          (paused ? "PAUSE" : "DIRECT ACTIF") +
          "\n" + (canControlSimulation ? "COMMANDE AUTORISÉE" : "CONSULTATION SEULE") +
          "\nMÉTÉO · " + (simulation.arena.weather.label)
        }
        tone="dark"
      />
      <pixiText
        text="DOSSIERS DE VOTRE DISTRICT"
        x={pageMargin + 2}
        y={top + rosterHeight + 12}
        style={{ fontFamily: "Courier New", fontSize: mobile ? 8 : 10, fontWeight: "bold", fill: 0xc9b98f }}
      />
      {ownTributes.slice(0, 4).map((entry, index) => {
        const col = index % tributeCols;
        const row = Math.floor(index / tributeCols);
        return (
          <PanemCommandTile
            key={entry.tribute.id}
            x={pageMargin + col * (tributeWidth + tributeGap)}
            y={top + rosterHeight + 32 + row * (tributeHeight + 6)}
            width={tributeWidth}
            height={tributeHeight}
            code={String(entry.tribute.district).padStart(2, "0")}
            title={entry.tribute.name.toUpperCase()}
            detail={entry.state?.alive ? "EN VIE" : "ÉLIMINÉ"}
            tone={selected?.tribute.id === entry.tribute.id ? "burgundy" : entry.state?.alive ? "paper" : "olive"}
            onPress={() => chooseTribute(entry.tribute.id)}
          />
        );
      })}
      <PanemOsPanel
        x={pageMargin}
        y={eventY}
        width={eventPanelWidth}
        height={mobile ? 74 : 160}
        title="TRANSMISSIONS CONCERNANT VOTRE DISTRICT"
        detail={visibleEvents.length
          ? visibleEvents.slice(0, mobile ? 1 : 4).map((event) => "J" + event.day + " · " + event.text).join("\n")
          : "Aucune transmission associée à vos tributs dans les derniers événements."}
        tone="paper"
      />
      <PanemOsPanel
        x={inventoryPanelX}
        y={mobile ? eventY + 82 : eventY}
        width={inventoryPanelWidth}
        height={mobile ? 58 : 112}
        title={selected ? "SAC DE " + selected.tribute.name.toUpperCase() : "INVENTAIRE DU DISTRICT"}
        detail={selectedItem
          ? selectedItem.label + " · " + selectedItem.quantity + " · " + selectedItem.category.toUpperCase()
          : canControlMentorInventory
            ? "Aucun équipement à consulter pour le moment."
            : "Aucune commande d'inventaire n'est autorisée à ce rôle."}
        tone="dark"
      />
      {selected && selectedItem && (
        <>
          <PanemCommandTile
            x={mobile ? pageMargin : inventoryPanelX}
            y={actionY}
            width={itemActionWidth}
            height={mobile ? 42 : 48}
            code="SAC"
            title="ARTICLE PRÉCÉDENT"
            detail=""
            tone="paper"
            onPress={() => setInventoryIndex((current) => (current <= 0 ? inventory.length - 1 : current - 1))}
          />
          <PanemCommandTile
            x={(mobile ? pageMargin : inventoryPanelX) + itemActionWidth + 4}
            y={actionY}
            width={itemActionWidth}
            height={mobile ? 42 : 48}
            code="SAC"
            title="ARTICLE SUIVANT"
            detail=""
            tone="paper"
            onPress={() => setInventoryIndex((current) => (current + 1) % inventory.length)}
          />
          {canCommandInventory && (canUse || canEquip) ? (
            <PanemCommandTile
              x={(mobile ? pageMargin : inventoryPanelX) + (itemActionWidth + 4) * 2}
              y={actionY}
              width={itemActionWidth}
              height={mobile ? 42 : 48}
              code="ACTION"
              title={inventoryActionLabel}
              detail=""
              tone="burgundy"
              onPress={() => onMentorInventoryAction(inventoryAction, selected.tribute.id, selectedItem.itemId)}
            />
          ) : null}
        </>
      )}
      <PanemCommandTile
        x={pageMargin}
        y={safeHeight - (mobile ? 60 : 70)}
        width={(innerWidth - 12) / 3}
        height={mobile ? 44 : 52}
        code="RÉGIE"
        title={canControlSimulation ? (paused ? "REPRENDRE" : "PAUSE") : "CONSULTATION"}
        detail=""
        tone="burgundy"
        onPress={() => { if (canControlSimulation) onTogglePause(); }}
      />
      <PanemCommandTile
        x={pageMargin + (innerWidth - 12) / 3 + 6}
        y={safeHeight - (mobile ? 60 : 70)}
        width={(innerWidth - 12) / 3}
        height={mobile ? 44 : 52}
        code="DIRECT"
        title="ÉVÉNEMENT SUIVANT"
        detail=""
        tone="olive"
        onPress={() => { if (canControlSimulation) onAdvance(); }}
      />
      <PanemCommandTile
        x={pageMargin + 2 * ((innerWidth - 12) / 3 + 6)}
        y={safeHeight - (mobile ? 60 : 70)}
        width={(innerWidth - 12) / 3}
        height={mobile ? 44 : 52}
        code="MONITEUR"
        title="OBSERVATION & LIN"
        detail=""
        tone="paper"
        onPress={() => onOpenMentorMonitor(gameMode === "multijoueur" ? "live" : "observation")}
      />
      <pixiText
        text={notice || "PANEM OS · TOUTE ACTION EST JOURNALISÉE"}
        x={pageMargin + 2}
        y={safeHeight - 12}
        style={{ fontFamily: "Courier New", fontSize: 8, fill: 0xc9b98f }}
      />
    </pixiContainer>
  );
}
