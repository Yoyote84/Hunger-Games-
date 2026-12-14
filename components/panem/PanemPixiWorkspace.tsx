"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import type { GameMode, GameState, Tribute } from "@/lib/model";
import type { MentorMonitorView, SponsorOfficeControl } from "@/components/panem/os/types";

type WorkspaceTab =
  | "home" | "dashboard" | "rules" | "district-guide" | "arena-guide"
  | "sponsors-guide" | "foundation" | "districts" | "tributes"
  | "simulation" | "mentor" | "multiplayer" | "creative" | "creative-records"
  | "creative-arena" | "creative-simulation" | "memorial" | "settings";

type Props = {
  edition: "pc" | "mobile";
  activeTab: WorkspaceTab;
  game: GameState;
  gameMode: GameMode;
  selectedDistrict: number;
  mentorDistrict: number | null;
  notice: string;
  paused: boolean;
  canControlSimulation: boolean;
  canControlMentorInventory: boolean;
  sponsorOffice: SponsorOfficeControl;
  onOpenMentorMonitor: (view: MentorMonitorView) => void;
  gameSoundEnabled: boolean;
  gameVolume: number;
  onToggleGameSound: () => void;
  onChangeGameVolume: (volume: number) => void;
  onMentorInventoryAction: (action: "use" | "equip" | "unequip", tributeId: string, itemId: string) => void;
  overlay?: ReactNode;
  onNavigate: (tab: WorkspaceTab) => void;
  onBack: () => void;
  onOpenProgram: () => void;
  onSwitchMode: (mode: GameMode, destination?: WorkspaceTab) => void;
  onOpenArena: () => void;
  onSelectDistrict: (district: number) => void;
  onCreateTribute: (district: number) => void;
  onAddCreativeTribute: (district: number) => void;
  onEditTribute: (tribute: Tribute) => void;
  onAdvance: () => void;
  onTogglePause: () => void;
  onResetCreative: () => void;
  onToggleAutomatic: () => void;
  onCycleEventInterval: () => void;
  onToggleWeather: () => void;
};

const PixiWorkspaceCanvas = dynamic(() => import("../pixi/PixiWorkspaceCanvas"), {
  ssr: false,
  loading: () => (
    <div style={{
      width: "100%",
      height: "100%",
      minHeight: 240,
      display: "grid",
      placeItems: "center",
      color: "#e6dcc2",
      background: "#20291f",
      fontFamily: "Georgia, serif"
    }}>
      Préparation de l'interface…
    </div>
  )
});

export default function PanemPixiWorkspace({ overlay, ...props }: Props) {
  return (
    <section
      aria-label="Interface native de PANEM OS"
      data-interface-engine="pixijs"
      data-interface-edition={props.edition}
      style={{
        position: "relative",
        display: "block",
        width: "100%",
        height: "100%",
        minHeight: "100%",
        overflow: "hidden",
        background: "#20291f"
      }}
    >
      <PixiWorkspaceCanvas {...props} />
      {overlay ? (
        <div
          className="panem-pixi-react-overlay"
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 5,
            overflow: "hidden",
            pointerEvents: "none"
          }}
        >
          {overlay}
        </div>
      ) : null}
    </section>
  );
}
