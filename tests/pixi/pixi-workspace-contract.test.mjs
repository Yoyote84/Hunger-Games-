import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const canvas = readFileSync(new URL("../../components/pixi/PixiWorkspaceCanvas.tsx", import.meta.url), "utf8");
const shared = readFileSync(new URL("../../components/pixi/scenes/PixiWorkspaceShared.tsx", import.meta.url), "utf8");
const mobile = readFileSync(new URL("../../components/pixi/scenes/PixiMobileWorkspaceScene.tsx", import.meta.url), "utf8");
const scene = readFileSync(new URL("../../components/pixi/scenes/PixiWorkspaceScene.tsx", import.meta.url), "utf8");
const app = readFileSync(new URL("../../components/HungerGamesApp.tsx", import.meta.url), "utf8");
const multiplayer = readFileSync(new URL("../../components/multiplayer/MultiplayerPanel.tsx", import.meta.url), "utf8");
const mentorCommands = readFileSync(new URL("../../lib/mentors/mentor-commands.ts", import.meta.url), "utf8");

test("le canvas principal délègue ses briques graphiques au module partagé", () => {
  assert.ok(canvas.includes('from "./scenes/PixiWorkspaceScene"'));
  assert.ok(scene.includes('from "./PixiWorkspaceShared"'));
  assert.ok(scene.includes('from "./PixiMobileWorkspaceScene"'));
  for (const component of ["Panel", "CanvasButton", "TributePortrait", "DistrictPoster", "Background"]) {
    assert.ok(!canvas.includes("function " + component + "("), component + " doit avoir un seul propriétaire");
  }
  assert.ok(!canvas.includes("function MobileWorkspaceScene("));
  assert.ok(scene.includes("export default function PixiWorkspaceScene("));
  assert.ok(scene.includes("const { app, isInitialised } = useApplication()"));
});

test("les composants Pixi réutilisables ont un propriétaire unique", () => {
  for (const component of ["Panel", "CanvasButton", "TributePortrait", "DistrictPoster", "Background"]) {
    assert.ok(shared.includes("export function " + component + "("), "export absent : " + component);
  }
  for (const token of [
    "export const palette",
    "export const labels:",
    "export const pageDescriptions:",
    "export const navItems:",
    "export type Props",
    "export type WorkspaceTab"
  ]) assert.ok(shared.includes(token), "contrat partagé absent : " + token);
});

test("la scène mobile est extraite et conserve ses principales rubriques", () => {
  assert.ok(mobile.includes("export function MobileWorkspaceScene("));
  for (const token of [
    "mobileMenuItems",
    "mobileMenuPageCount",
    "mobileArchiveEvents",
    "mobileArchiveDetailOpen",
    "mobileMentorTribute",
    'activeTab === "district-guide"',
    'activeTab === "arena-guide"',
    'activeTab === "sponsors-guide"',
    'activeTab === "memorial"',
    'activeTab === "settings"'
  ]) assert.ok(mobile.includes(token), "élément mobile absent : " + token);
  assert.ok(mobile.includes('from "./PixiWorkspaceShared"'));
});

test("les dimensions et paramètres Pixi du bureau restent inchangés", () => {
  assert.ok(shared.includes("export const W = 800;"));
  assert.ok(shared.includes("export const H = 600;"));
  assert.ok(canvas.includes('preference="webgl"'));
  assert.ok(canvas.includes('powerPreference="high-performance"'));
  assert.ok(canvas.includes("resizeTo={hostRef}"));
  assert.ok(scene.includes("resize"));
});

test("les commandes d'inventaire du mentor sont raccordées au moteur sur PC, mobile et en multijoueur", () => {
  for (const token of ["mentorItemActions", "onMentorInventoryAction", "selectedMentorInventoryItem"]) {
    assert.ok(scene.includes(token), "commande PC absente : " + token);
  }
  for (const token of ["mobileMentorInventoryControls", "onMentorInventoryAction", "selectedMobileMentorItem"]) {
    assert.ok(mobile.includes(token), "commande mobile absente : " + token);
  }
  assert.ok(app.includes("handleMentorInventoryAction"));
  assert.ok(app.includes('request_hg_mentor_action'));
  assert.ok(app.includes('resolve_hg_mentor_action_request'));
  assert.ok(multiplayer.includes('table: "hg_mentor_action_requests"'));
  assert.ok(multiplayer.includes("onMentorActionRequest"));
  assert.ok(mentorCommands.includes("export function useMentorInventoryItem"));
  assert.ok(mentorCommands.includes("export function equipMentorInventoryItem"));
  assert.ok(mentorCommands.includes("export function unequipMentorInventoryItem"));
});
