"use client";

import { useMemo, useState } from "react";
import { getItemProfile } from "@/lib/tribute-state";
import type { Props as WorkspaceProps } from "@/components/pixi/scenes/PixiWorkspaceShared";
import { PanemCommandTile, PanemFileRow, PanemOsPanel, drawPanemOsFrame } from "./PanemOsVisuals";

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
  const [inventoryIndex, setInventoryIndex] = useState(0);
  const selected = ownTributes.find((entry) => entry.tribute.id === selectedTributeId) ?? ownTributes[0] ?? null;
  const inventory = selected?.state?.inventory ?? [];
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
  const margin = mobile ? 12 : 24;
  const innerWidth = safeWidth - margin * 2;

  if (!simulation || simulation.status !== "running") {
    return (
      <pixiContainer>
        <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight, "mentor")} />
        <pixiText
          text="PANEM OS · POSTE DU MENTOR"
          x={margin + 2}
          y={17}
          style={{ fontFamily: "Courier New", fontSize: mobile ? 11 : 17, fontWeight: "bold", fill: 0xffdce4, letterSpacing: 0.7 }}
        />
        <PanemOsPanel
          x={margin}
          y={mobile ? 62 : 76}
          width={innerWidth}
          height={mobile ? 88 : 112}
          title="LIAISON EN ATTENTE · AUCUN DIRECT"
          detail="Le poste du mentor s'active lorsqu'une édition est en cours. Les dossiers et inventaires restent masqués hors de leur contexte autorisé."
          tone="alert"
        />
        <PanemCommandTile
          x={margin}
          y={mobile ? 164 : 204}
          width={innerWidth}
          height={mobile ? 48 : 58}
          code="ÉDITION"
          title="OUVRIR LE BUREAU DES ÉDITIONS"
          detail="Préparer ou reprendre une session."
          tone="burgundy"
          onPress={() => onNavigate("dashboard")}
        />
        <PanemCommandTile
          x={margin}
          y={mobile ? 220 : 270}
          width={innerWidth}
          height={mobile ? 44 : 54}
          code="ARCHIVES"
          title="CONSULTER LES ARCHIVES NATIONALES"
          detail=""
          tone="cyan"
          onPress={() => onNavigate("foundation")}
        />
      </pixiContainer>
    );
  }

  if (!hasDistrictAuthority) {
    return (
      <pixiContainer>
        <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight, "mentor")} />
        <pixiText
          text="PANEM OS · POSTE DU MENTOR"
          x={margin + 2}
          y={17}
          style={{ fontFamily: "Courier New", fontSize: mobile ? 11 : 17, fontWeight: "bold", fill: 0xffdce4, letterSpacing: 0.7 }}
        />
        <PanemOsPanel
          x={margin}
          y={mobile ? 62 : 76}
          width={innerWidth}
          height={mobile ? 112 : 136}
          title="AFFECTATION NON CONFIRMÉE"
          detail="Aucun district n'est actuellement attribué à cette liaison. Les dossiers privés restent masqués tant que le rôle n'est pas confirmé."
          tone="alert"
        />
        <PanemCommandTile
          x={margin}
          y={mobile ? 184 : 224}
          width={innerWidth}
          height={mobile ? 48 : 58}
          code="RÉSEAU"
          title="VÉRIFIER L'AFFECTATION DU MENTOR"
          detail=""
          tone="burgundy"
          onPress={() => onNavigate("multiplayer")}
        />
      </pixiContainer>
    );
  }

  const footerY = safeHeight - (mobile ? 54 : 62);
  const maxRosterRows = mobile
    ? Math.max(1, Math.min(4, Math.floor((safeHeight - 400) / 40)))
    : Math.max(1, Math.min(7, Math.floor((safeHeight - 250) / 44)));
  const roster = ownTributes.slice(0, maxRosterRows);
  const phaseLabel = simulation.phase === "bain_de_sang" ? "BAIN DE SANG"
    : simulation.phase === "jour" ? "JOUR"
      : simulation.phase === "nuit" ? "NUIT"
        : simulation.phase === "ravitaillement" ? "RAVITAILLEMENT"
          : simulation.phase === "finale" ? "FINALE" : "TERMINÉ";
  const itemAction = canUse || canEquip;
  const statusLine = notice || (canControlSimulation
    ? "CONTRÔLE MENTOR AUTORISÉ · TOUTE ACTION EST JOURNALISÉE"
    : "CONSULTATION SEULE · LES COMMANDES SONT LIMITÉES À VOTRE RÔLE");

  if (mobile) {
    const rosterY = 150;
    const rowHeight = 34;
    const rowGap = 4;
    const rosterEnd = rosterY + roster.length * (rowHeight + rowGap);
    const eventY = rosterEnd + 8;
    const eventHeight = Math.max(42, Math.min(76, Math.floor((footerY - eventY - 146) * 0.42)));
    const inventoryY = eventY + eventHeight + 8;
    const inventoryHeight = 54;
    const itemControlsY = Math.min(inventoryY + inventoryHeight + 5, footerY - 34);
    const itemButtonWidth = (innerWidth - 8) / 3;

    return (
      <pixiContainer>
        <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight, "mentor")} />
        <pixiText
          text="PANEM OS · POSTE DU MENTOR"
          x={margin + 2}
          y={16}
          style={{ fontFamily: "Courier New", fontSize: Math.max(9, Math.min(12, innerWidth * 0.035)), fontWeight: "bold", fill: 0xffdce4, letterSpacing: 0.5 }}
        />
        <pixiText
          text={"DISTRICT " + String(district).padStart(2, "0") + " · " + (creative ? "ÉDITION CRÉATIVE" : gameMode.toUpperCase())}
          x={margin + 2}
          y={38}
          style={{ fontFamily: "Courier New", fontSize: 7, fill: 0x59d9f2 }}
        />
        <PanemOsPanel
          x={margin}
          y={58}
          width={innerWidth}
          height={76}
          title={"DIRECT · JOUR " + simulation.day + " · " + phaseLabel}
          detail={simulation.arena.arenaName + " · " + (paused ? "PAUSE" : "TRANSMISSION ACTIVE") + " · " + living + " EN VIE / " + eliminated + " ÉLIMINÉ(S) · MÉTÉO · " + simulation.arena.weather.label}
          tone="alert"
        />
        <pixiText
          text={"INDEX DES TRIBUTS · " + ownTributes.length + " DOSSIER(S) DE VOTRE DISTRICT"}
          x={margin + 2}
          y={rosterY - 13}
          style={{ fontFamily: "Courier New", fontSize: 8, fontWeight: "bold", fill: 0xffd878 }}
        />
        {roster.length ? roster.map((entry, index) => (
          <PanemFileRow
            key={entry.tribute.id}
            profile="mentor"
            x={margin}
            y={rosterY + index * (rowHeight + rowGap)}
            width={innerWidth}
            height={rowHeight}
            code={"D" + String(entry.tribute.district).padStart(2, "0")}
            name={entry.tribute.name}
            metadata={entry.state?.alive ? "EN VIE · DOSSIER ACTIF" : "ÉLIMINÉ · DOSSIER ARCHIVÉ"}
            selected={selected?.tribute.id === entry.tribute.id}
            onPress={() => chooseTribute(entry.tribute.id)}
          />
        )) : (
          <PanemOsPanel
            x={margin}
            y={rosterY}
            width={innerWidth}
            height={48}
            title="AUCUN TRIBUT DU DISTRICT"
            detail="Aucun dossier n'est associé à cette affectation."
          />
        )}
        <PanemOsPanel
          x={margin}
          y={eventY}
          width={innerWidth}
          height={eventHeight}
          title="TRANSMISSIONS DE VOTRE DISTRICT"
          detail={visibleEvents.length
            ? visibleEvents.slice(0, 2).map((event) => "J" + event.day + " · " + event.title + " · " + event.text).join("\n")
            : "Aucune transmission associée à vos tributs dans les derniers événements."}
          tone="cyan"
        />
        <PanemOsPanel
          x={margin}
          y={inventoryY}
          width={innerWidth}
          height={inventoryHeight}
          title={selected ? "INVENTAIRE · " + selected.tribute.name.toUpperCase() : "INVENTAIRE DU DISTRICT"}
          detail={selectedItem
            ? selectedItem.label + " · x" + selectedItem.quantity + " · " + selectedItem.category.toUpperCase()
            : "Aucun objet à consulter pour ce tribut."}
          tone="alert"
        />
        {selectedItem ? (
          <>
            {inventory.length > 1 ? (
              <>
                <PanemCommandTile
                  x={margin}
                  y={itemControlsY}
                  width={itemButtonWidth}
                  height={30}
                  code="SAC"
                  title="PRÉCÉDENT"
                  detail=""
                  tone="cyan"
                  onPress={() => setInventoryIndex((current) => current <= 0 ? inventory.length - 1 : current - 1)}
                />
                <PanemCommandTile
                  x={margin + itemButtonWidth + 4}
                  y={itemControlsY}
                  width={itemButtonWidth}
                  height={30}
                  code="SAC"
                  title="SUIVANT"
                  detail=""
                  tone="cyan"
                  onPress={() => setInventoryIndex((current) => (current + 1) % inventory.length)}
                />
              </>
            ) : null}
            {canCommandInventory && itemAction ? (
              <PanemCommandTile
                x={inventory.length > 1 ? margin + (itemButtonWidth + 4) * 2 : margin}
                y={itemControlsY}
                width={inventory.length > 1 ? itemButtonWidth : innerWidth}
                height={30}
                code="ACTION"
                title={inventoryActionLabel}
                detail=""
                tone="burgundy"
                onPress={() => onMentorInventoryAction(inventoryAction, selected.tribute.id, selectedItem.itemId)}
              />
            ) : null}
          </>
        ) : null}
        {canControlSimulation ? (
          <>
            <PanemCommandTile
              x={margin}
              y={footerY}
              width={(innerWidth - 8) / 3}
              height={40}
              code="RÉGIE"
              title={paused ? "REPRENDRE" : "PAUSE"}
              detail=""
              tone="burgundy"
              onPress={onTogglePause}
            />
            <PanemCommandTile
              x={margin + (innerWidth - 8) / 3 + 4}
              y={footerY}
              width={(innerWidth - 8) / 3}
              height={40}
              code="DIRECT"
              title="ÉVÉNEMENT SUIVANT"
              detail=""
              tone="cyan"
              onPress={onAdvance}
            />
            <PanemCommandTile
              x={margin + 2 * ((innerWidth - 8) / 3 + 4)}
              y={footerY}
              width={(innerWidth - 8) / 3}
              height={40}
              code="MONITEUR"
              title="OBSERVER"
              detail=""
              tone="cyan"
              onPress={() => onOpenMentorMonitor(gameMode === "multijoueur" ? "live" : "observation")}
            />
          </>
        ) : (
          <PanemCommandTile
            x={margin}
            y={footerY}
            width={innerWidth}
            height={40}
            code="MONITEUR"
            title="OBSERVER"
            detail=""
            tone="cyan"
            onPress={() => onOpenMentorMonitor(gameMode === "multijoueur" ? "live" : "observation")}
          />
        )}
        <pixiText
          text={statusLine}
          x={margin + 2}
          y={safeHeight - 8}
          style={{ fontFamily: "Courier New", fontSize: 6, fill: 0xff9bb0 }}
        />
      </pixiContainer>
    );
  }

  const leftWidth = innerWidth * 0.34;
  const centerWidth = innerWidth * 0.32;
  const rightWidth = innerWidth - leftWidth - centerWidth - 16;
  const centerX = margin + leftWidth + 8;
  const rightX = centerX + centerWidth + 8;
  const mainY = 160;
  const listRows = Math.max(1, Math.min(7, Math.floor((footerY - mainY - 48) / 44)));
  const desktopRoster = ownTributes.slice(0, listRows);
  const rowHeight = Math.min(40, Math.max(32, (footerY - mainY - 48) / Math.max(1, desktopRoster.length) - 4));
  const inventoryActionWidth = (rightWidth - 8) / 3;

  return (
    <pixiContainer>
      <pixiGraphics draw={(g) => drawPanemOsFrame(g, safeWidth, safeHeight, "mentor")} />
      <pixiText
        text="PANEM OS  /  POSTE DU MENTOR"
        x={margin + 2}
        y={16}
        style={{ fontFamily: "Courier New", fontSize: 18, fontWeight: "bold", fill: 0xffdce4, letterSpacing: 1.1 }}
      />
      <pixiText
        text={"DISTRICT " + String(district).padStart(2, "0") + " · " + (creative ? "ÉDITION CRÉATIVE" : gameMode.toUpperCase()) + " · LIAISON PRIVÉE"}
        x={margin + 2}
        y={43}
        style={{ fontFamily: "Courier New", fontSize: 9, fill: 0x59d9f2, letterSpacing: 0.45 }}
      />
      <PanemOsPanel
        x={margin}
        y={62}
        width={innerWidth}
        height={78}
        title={"TRANSMISSION · JOUR " + simulation.day + " · " + phaseLabel}
        detail={simulation.arena.arenaName + " · " + (paused ? "PAUSE" : "DIRECT ACTIF") + " · " + living + " TRIBUT(S) EN VIE / " + eliminated + " ÉLIMINÉ(S) · MÉTÉO · " + simulation.arena.weather.label}
        tone="alert"
      />
      <PanemOsPanel
        x={margin}
        y={mainY - 32}
        width={leftWidth}
        height={27}
        title={"INDEX DU DISTRICT · " + ownTributes.length + " DOSSIER(S)"}
        detail=""
      />
      {desktopRoster.map((entry, index) => (
        <PanemFileRow
          key={entry.tribute.id}
          profile="mentor"
          x={margin}
          y={mainY + index * (rowHeight + 4)}
          width={leftWidth}
          height={rowHeight}
          code={"D" + String(entry.tribute.district).padStart(2, "0")}
          name={entry.tribute.name}
          metadata={entry.state?.alive ? "EN VIE" : "ÉLIMINÉ"}
          selected={selected?.tribute.id === entry.tribute.id}
          onPress={() => chooseTribute(entry.tribute.id)}
        />
      ))}
      <PanemOsPanel
        x={centerX}
        y={mainY - 32}
        width={centerWidth}
        height={27}
        title="JOURNAL DES TRANSMISSIONS"
        detail=""
        tone="alert"
      />
      <PanemOsPanel
        x={centerX}
        y={mainY}
        width={centerWidth}
        height={Math.max(120, footerY - mainY - 8)}
        title="ÉVÉNEMENTS LIÉS AU DISTRICT"
        detail={visibleEvents.length
          ? visibleEvents.map((event) => "J" + event.day + " · " + event.title + "\n" + event.text).join("\n\n")
          : "Aucun événement récent ne concerne les tributs de cette affectation."}
        tone="cyan"
      />
      <PanemOsPanel
        x={rightX}
        y={mainY - 32}
        width={rightWidth}
        height={27}
        title="SAC ET ÉQUIPEMENT"
        detail=""
      />
      <PanemOsPanel
        x={rightX}
        y={mainY}
        width={rightWidth}
        height={112}
        title={selected ? selected.tribute.name.toUpperCase() : "AUCUN TRIBUT SÉLECTIONNÉ"}
        detail={selectedItem
          ? "OBJET · " + selectedItem.label + "\nQUANTITÉ · " + selectedItem.quantity + "\nCATÉGORIE · " + selectedItem.category.toUpperCase() + "\nÉQUIPEMENT · " + (itemIsEquipped ? "ÉQUIPÉ" : "NON ÉQUIPÉ")
          : "Aucun objet à consulter pour ce tribut."}
        tone="alert"
      />
      {inventory.length > 1 ? (
        <>
      <PanemCommandTile
        x={rightX}
        y={mainY + 120}
        width={inventoryActionWidth}
        height={36}
        code="SAC"
        title="PRÉCÉDENT"
        detail=""
        tone="cyan"
        onPress={() => { if (inventory.length) setInventoryIndex((current) => current <= 0 ? inventory.length - 1 : current - 1); }}
      />
      <PanemCommandTile
        x={rightX + inventoryActionWidth + 4}
        y={mainY + 120}
        width={inventoryActionWidth}
        height={36}
        code="SAC"
        title="SUIVANT"
        detail=""
        tone="cyan"
        onPress={() => { if (inventory.length) setInventoryIndex((current) => (current + 1) % inventory.length); }}
      />
        </>
      ) : null}
      {canCommandInventory && selectedItem && itemAction ? (
        <PanemCommandTile
          x={rightX + (inventoryActionWidth + 4) * 2}
          y={mainY + 120}
          width={inventoryActionWidth}
          height={36}
          code="ACTION"
          title={inventoryActionLabel}
          detail=""
          tone="burgundy"
          onPress={() => onMentorInventoryAction(inventoryAction, selected.tribute.id, selectedItem.itemId)}
        />
      ) : null}
      <PanemOsPanel
        x={rightX}
        y={mainY + 166}
        width={rightWidth}
        height={Math.max(54, footerY - mainY - 174)}
        title="AUTORISATIONS"
        detail={(canControlSimulation ? "PAUSE ET PROGRESSION AUTORISÉES" : "CONSULTATION SEULE") +
          "\n" + (canCommandInventory ? "GESTION DU SAC AUTORISÉE" : "GESTION DU SAC VERROUILLÉE")}
        tone="cyan"
      />
      {canControlSimulation ? (
        <>
          <PanemCommandTile
            x={margin}
            y={footerY}
            width={(innerWidth - 16) / 3}
            height={44}
            code="RÉGIE"
            title={paused ? "REPRENDRE" : "METTRE EN PAUSE"}
            detail=""
            tone="burgundy"
            onPress={onTogglePause}
          />
          <PanemCommandTile
            x={margin + (innerWidth - 16) / 3 + 8}
            y={footerY}
            width={(innerWidth - 16) / 3}
            height={44}
            code="DIRECT"
            title="ÉVÉNEMENT SUIVANT"
            detail=""
            tone="cyan"
            onPress={onAdvance}
          />
          <PanemCommandTile
            x={margin + 2 * ((innerWidth - 16) / 3 + 8)}
            y={footerY}
            width={(innerWidth - 16) / 3}
            height={44}
            code="MONITEUR"
            title="OUVRIR OBSERVATION"
            detail=""
            tone="cyan"
            onPress={() => onOpenMentorMonitor(gameMode === "multijoueur" ? "live" : "observation")}
          />
        </>
      ) : (
        <PanemCommandTile
          x={margin}
          y={footerY}
          width={innerWidth}
          height={44}
          code="MONITEUR"
          title="OUVRIR OBSERVATION"
          detail=""
          tone="cyan"
          onPress={() => onOpenMentorMonitor(gameMode === "multijoueur" ? "live" : "observation")}
        />
      )}
      <pixiText
        text={statusLine}
        x={margin + 2}
        y={safeHeight - 8}
        style={{ fontFamily: "Courier New", fontSize: 7, fill: 0xff9bb0 }}
      />
    </pixiContainer>
  );
}
