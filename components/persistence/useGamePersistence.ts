"use client";

import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { normalizePortraitsToSquare } from "@/lib/image";
import { getDistrictProfile } from "@/lib/districts";
import { generateTributeBiography } from "@/lib/tribute-biography";
import { catchUpSoloSimulationAfterShutdown } from "@/lib/offline-simulation";
import {
  createInitialGame,
  GameState,
  GameMode,
  MemorialRecord,
  parseGame,
  normalizeSoloGame,
  removeTributesFromSoloRegistry,
  Tribute,
  STORAGE_KEY,
  getGameStorageKey
} from "@/lib/model";
import {
  MULTIPLAYER_MEMORIAL_STORAGE_KEY,
  readRetiredPersonalTributeIds
} from "@/lib/persistence/personal-tribute-storage";

interface UseGamePersistenceOptions {
  edition: "pc" | "mobile";
  game: GameState;
  setGame: Dispatch<SetStateAction<GameState>>;
  gameMode: GameMode;
  multiplayerRoomId?: string | null;
  introEnabled: boolean;
  setIntroEnabled: Dispatch<SetStateAction<boolean>>;
  onNotice: (message: string) => void;
}

function mergeNormalizedGamePortraits(current: GameState, normalized: GameState): GameState {
  const records = [
    ...normalized.tributes, ...normalized.unassignedTributes, ...normalized.creativeTributes,
    ...(normalized.simulation?.participantTributes ?? []),
    ...(normalized.creativeSimulation?.participantTributes ?? []),
    ...normalized.memorial.map((entry) => entry.tribute)
  ];
  const portraits = new Map<string, string>(records.map((tribute): [string, string] => [tribute.id, tribute.portrait]));
  const mergePortrait = (tribute: Tribute): Tribute => {
    const portrait = portraits.get(tribute.id);
    return portrait === undefined ? tribute : { ...tribute, portrait };
  };
  return {
    ...current,
    tributes: current.tributes.map(mergePortrait),
    unassignedTributes: current.unassignedTributes.map(mergePortrait),
    creativeTributes: current.creativeTributes.map(mergePortrait),
    memorial: current.memorial.map((entry) => ({ ...entry, tribute: mergePortrait(entry.tribute) })),
    simulation: current.simulation ? { ...current.simulation, participantTributes: current.simulation.participantTributes.map(mergePortrait) } : null,
    creativeSimulation: current.creativeSimulation ? { ...current.creativeSimulation, participantTributes: current.creativeSimulation.participantTributes.map(mergePortrait) } : null
  };
}

export default function useGamePersistence({
  edition,
  game,
  setGame,
  gameMode,
  multiplayerRoomId,
  introEnabled,
  setIntroEnabled,
  onNotice
}: UseGamePersistenceOptions) {
  const [ready, setReady] = useState(false);
  const [appearanceReady, setAppearanceReady] = useState(false);
  const [soloTributesForMultiplayer, setSoloTributesForMultiplayer] = useState<Tribute[]>([]);
  const [multiplayerMemorial, setMultiplayerMemorial] = useState<MemorialRecord[]>([]);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const restored = removeTributesFromSoloRegistry(
          normalizeSoloGame(parseGame(JSON.parse(stored))),
          readRetiredPersonalTributeIds()
        );
        const addBiographies = (records: Tribute[]) => records.map((tribute) => tribute.biography?.length
          ? tribute
          : { ...tribute, biography: generateTributeBiography(tribute, getDistrictProfile(tribute.district), Math.random, records) });
        const restoredWithBiographies = {
          ...restored,
          tributes: addBiographies(restored.tributes),
          unassignedTributes: addBiographies(restored.unassignedTributes),
          creativeTributes: addBiographies(restored.creativeTributes)
        };
        const resumedGame = catchUpSoloSimulationAfterShutdown(restoredWithBiographies).game;
        const updateSavedSoloTributes = (sourceGame: GameState) => {
          const uniqueSoloTributes = new Map<string, Tribute>();
          [...sourceGame.tributes, ...sourceGame.unassignedTributes]
            .filter((tribute) => tribute.name.trim())
            .forEach((tribute) => uniqueSoloTributes.set(tribute.id, tribute));
          setSoloTributesForMultiplayer(Array.from(uniqueSoloTributes.values()));
        };
        setGame(resumedGame);
        updateSavedSoloTributes(resumedGame);
        void normalizePortraitsToSquare(resumedGame).then((squareGame) => {
          setGame((current) => mergeNormalizedGamePortraits(current, squareGame));
          updateSavedSoloTributes(squareGame);
        }).catch(() => {
          onNotice("Certains portraits sauvegardés n'ont pas pu être normalisés automatiquement.");
        });
      }

      try {
        const savedMultiplayerMemorial = window.localStorage.getItem(MULTIPLAYER_MEMORIAL_STORAGE_KEY);
        if (savedMultiplayerMemorial) {
          const rawRecords = JSON.parse(savedMultiplayerMemorial);
          const normalized = parseGame({
            ...createInitialGame(),
            tributes: [],
            memorial: Array.isArray(rawRecords) ? rawRecords : []
          });
          setMultiplayerMemorial(normalized.memorial);
          void normalizePortraitsToSquare(normalized.memorial).then(setMultiplayerMemorial).catch(() => {
            onNotice("Certains portraits commémoratifs n'ont pas pu être normalisés automatiquement.");
          });
        }
      } catch {
        onNotice("Les commémorations multijoueur n'ont pas pu être lues. Les autres sauvegardes restent intactes.");
      }

      const savedAppearance = window.localStorage.getItem("hunger-games-appearance:v1");
      if (savedAppearance) {
        const appearance = JSON.parse(savedAppearance) as { introEnabled?: boolean };
        if (typeof appearance.introEnabled === "boolean") setIntroEnabled(appearance.introEnabled);
      }
    } catch {
      onNotice("Une sauvegarde locale n'a pas pu etre lue. Les valeurs par defaut sont chargees.");
    }
    setReady(true);
    setAppearanceReady(true);
  }, [edition]);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(MULTIPLAYER_MEMORIAL_STORAGE_KEY, JSON.stringify(multiplayerMemorial));
    } catch {
      onNotice("Impossible de sauvegarder les commémorations multijoueur sur cet appareil.");
    }
  }, [ready, multiplayerMemorial]);

  useEffect(() => {
    if (!ready) return;
    try {
      // En multijoueur, aucune sauvegarde n'est écrite tant qu'aucun salon n'est rejoint.
      const storageKey = getGameStorageKey(gameMode, multiplayerRoomId);
      if (!storageKey) return;
      const keepSoloSimulation = game.simulation?.origin === "solo";
      if (game.settings.autoSave || keepSoloSimulation) window.localStorage.setItem(storageKey, JSON.stringify(game));
      else window.localStorage.removeItem(storageKey);
    } catch {
      onNotice("Stockage local plein : exporte tes tributs pour conserver une copie.");
    }
  }, [game, ready, gameMode, multiplayerRoomId]);

  useEffect(() => {
    if (!appearanceReady) return;
    try {
      window.localStorage.setItem("hunger-games-appearance:v1", JSON.stringify({ introEnabled }));
    } catch {
      onNotice("Impossible de sauvegarder les preferences d'apparence sur cet appareil.");
    }
  }, [appearanceReady, introEnabled]);

  return {
    ready,
    appearanceReady,
    soloTributesForMultiplayer,
    setSoloTributesForMultiplayer,
    multiplayerMemorial,
    setMultiplayerMemorial
  };
}
