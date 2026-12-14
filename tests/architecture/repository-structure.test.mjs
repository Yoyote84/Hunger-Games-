import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { execFileSync } from "node:child_process";

const read = (path) => readFileSync(path, "utf8");

test("les domaines canoniques existent à leur emplacement spécialisé", () => {
  const required = [
    "app/styles/panem/hardware.css",
    "app/styles/panem/peripherals.css",
    "app/styles/panem/dossier-editor.css",
    "app/styles/pixi/game-overlays.css",
    "components/pixi/PixiWorkspaceCanvas.tsx",
    "components/pixi/scenes/PixiWorkspaceScene.tsx",
    "components/pixi/scenes/PixiMobileWorkspaceScene.tsx",
    "components/mentors/useMentorDistrict.ts",
    "lib/arenas/arena.ts",
    "lib/archives/edition-archive.ts",
    "lib/mentors/mentor-commands.ts",
    "components/platform/pc/pc-layout.ts",
    "lib/simulation/narrative.ts",
    "lib/tributes/tribute-state.ts",
    "lib/persistence/supabase.ts",
    "supabase/migrations/20261208230735_hunger_games_multiplayer.sql",
    "public/audio/arena/hunger-games-countdown.mp3",
    "public/audio/canon/The_Hunger_Games_Canon.mp3",
    "public/media/Intro/Intro_HungerGames.mp4",
    "public/media/panem/district-12.webp"
  ];
  for (const path of required) assert.ok(existsSync(path), "chemin canonique absent : " + path);
});

test("les anciens emplacements déplacés ne redeviennent pas des implémentations concurrentes", () => {
  const retired = [
    "app/interfaces/panem-hardware.css",
    "app/interfaces/panem-peripheral-ui.css",
    "app/interfaces/panem-dossier-editor.css",
    "app/interfaces/pixi-game-overlays.css",
    "components/panem/PixiWorkspaceCanvas.tsx",
    "components/panem/pixi/PixiWorkspaceScene.tsx",
    "components/panem/pixi/PixiMobileWorkspaceScene.tsx",
    "components/panem/pixi/PixiWorkspaceShared.tsx",
    "components/simulation/useMentorDistrict.ts",
    "lib/simulation/arena.ts",
    "lib/persistence/edition-archive.ts",
    "lib/panem/mentor-commands.ts",
    "tests/narrative.test.mjs",
    "tests/advanced-simulation.test.mjs",
    "PC/pc.module.css"
  ];
  for (const path of retired) assert.equal(existsSync(path), false, "ancien chemin encore présent : " + path);
});

test("les points d'entrée historiques restent de simples façades", () => {
  const facades = [
    ["lib/arena.ts", "./arenas/arena.ts"],
    ["lib/edition-archive.ts", "./archives/edition-archive.ts"],
    ["lib/mentor-commands.ts", "./mentors/mentor-commands.ts"],
    ["components/MultiplayerPanel.tsx", "./multiplayer/MultiplayerPanel"],
    ["components/TributePortraitCropper.tsx", "./tributes/TributePortraitCropper"]
  ];
  for (const [path, target] of facades) {
    const source = read(path);
    assert.ok(source.includes("export"), path + " doit être un export de compatibilité");
    assert.ok(source.includes(target), path + " doit pointer vers " + target);
  }
  assert.ok(read("lib/arena.ts").includes("export * from"));
  assert.ok(read("lib/edition-archive.ts").includes("export * from"));
  assert.ok(read("lib/mentor-commands.ts").includes("export * from"));
});

test("les imports CSS, la scène Pixi et le hook mentor suivent les nouveaux chemins", () => {
  const layout = read("app/layout.tsx");
  for (const path of [
    "./styles/panem/hardware.css",
    "./styles/panem/peripherals.css",
    "./styles/panem/dossier-editor.css",
    "./styles/pixi/game-overlays.css"
  ]) assert.ok(layout.includes(path), "style non chargé : " + path);

  assert.ok(read("components/panem/PanemPixiWorkspace.tsx").includes("../pixi/PixiWorkspaceCanvas"));
  assert.ok(read("components/pixi/PixiWorkspaceCanvas.tsx").includes("./scenes/PixiWorkspaceScene"));
  assert.ok(read("components/HungerGamesApp.tsx").includes("@/components/mentors/useMentorDistrict"));
  assert.ok(read("lib/simulation/narrative.ts").includes("../arenas/arena.ts"));
  assert.ok(read("lib/simulation/offline-simulation.ts").includes("../archives/edition-archive.ts"));
});

test("chaque commande npm de test pointe vers un fichier réellement présent", () => {
  const packageJson = JSON.parse(read("package.json"));
  const commands = Object.entries(packageJson.scripts).filter(([name]) => name.startsWith("test:"));
  assert.ok(commands.some(([name]) => name === "test:structure"));
  for (const [name, command] of commands) {
    const targets = [...command.matchAll(/tests\/[^\s"']+\.mjs/g)].map((match) => match[0]);
    assert.ok(targets.length > 0, name + " ne référence aucun test");
    for (const target of targets) assert.ok(existsSync(target), name + " pointe vers un fichier absent : " + target);
  }
});

test("les URL et médias publics restent dans leurs dossiers historiques", () => {
  const requiredAssets = [
    "public/media/Images fond.jpg",
    "public/media/Intro/Panem.mp4",
    "public/media/Pc verrouillage/Mort.mp4",
    "public/media/panem/arena-forest.mp4",
    "public/media/panem/emblems/district-12-poster.jpg",
    "public/icons/panem-192.png",
    "public/icons/panem-512.png",
    "public/manifest-mobile.webmanifest",
    "public/manifest-pc.webmanifest"
  ];
  for (const path of requiredAssets) assert.ok(existsSync(path), "média déplacé ou absent : " + path);
  assert.ok(read("app/layout.tsx").includes('url: "/icons/panem-192.png"'));
});

test("le catalogue décrit explicitement les domaines et les nouveaux points d'entrée", () => {
  const catalog = read("docs/architecture/FILE_CATALOG.md");
  for (const path of [
    "components/pixi/PixiWorkspaceCanvas.tsx",
    "components/mentors/useMentorDistrict.ts",
    "lib/arenas/arena.ts",
    "lib/archives/edition-archive.ts",
    "lib/mentors/mentor-commands.ts",
    "tests/architecture/repository-structure.test.mjs"
  ]) assert.ok(catalog.includes(path), "chemin absent du catalogue : " + path);
});


test("le catalogue couvre chaque fichier suivi par Git sans entrée périmée", () => {
  const catalog = read("docs/architecture/FILE_CATALOG.md");
  const entries = [...catalog.matchAll(/^\\| `([^`]+)` \\|/gm)].map((match) => match[1]);
  const uniqueEntries = new Set(entries);
  assert.equal(uniqueEntries.size, entries.length, "le catalogue contient des chemins en double");

  const tracked = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
    .split("\\0")
    .filter(Boolean);
  const trackedSet = new Set(tracked);
  const catalogSet = new Set(entries);
  const missing = tracked.filter((path) => !catalogSet.has(path));
  const stale = entries.filter((path) => !trackedSet.has(path));
  assert.deepEqual(missing, [], "fichiers suivis absents du catalogue");
  assert.deepEqual(stale, [], "chemins du catalogue qui ne sont plus suivis");
  assert.match(catalog, new RegExp("énumère individuellement les \\*\\*" + tracked.length + " fichiers"));
});
